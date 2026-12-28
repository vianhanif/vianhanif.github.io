---
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
tags: [opencode, 9router, infrastructure, technical, postmortem]
layout: post
image:
  path: /assets/img/rebuilding-my-agent-sandbox.png
  alt: "Title card: Rebuilding My Agent Sandbox — OpenCode V2, a Backfiring Lock, and One Rulebook"
---

My agent sandbox is the piece of infrastructure I demo and never maintain. It sits on a Tencent Cloud VPS, serves OpenCode's web UI through a Cloudflare tunnel, and routes every model call through [9router](https://github.com/vianhanif/9router). For months it just worked.

This week, one afternoon broke it in three places. For each one I'll lay out the problem, what I did, and what I actually learned — then the final findings I walked away with, including the limitation I'm accepting for now.

## Problem 1: the client couldn't see the server

My desktop app runs OpenCode **2.6.7**. The sandbox ran **1.18.30**, which is V1. OpenCode V1→V2 is an intentional breaking change to both the server API and the clients, so a V2 desktop app cannot attach to a V1 server.

What confused me: the browser worked the whole time. That masked the problem — the web UI was served by the V1 server itself, so it could never fail to talk to itself. The client-side half of that story is in [Deciding to Upgrade](/posts/opencode-v2-upgrade-decision/).

**What I did.** Migrated the server to V2. V2 ships as the npm package `@opencode/cli`; the old `opencode-ai` name stops at 1.19.x — [1.19.6](https://www.npmjs.com/package/opencode-ai) is its last release, while [@opencode/cli](https://www.npmjs.com/package/@opencode/cli) is on 2.6.7. The entrypoint changed, and the in-container tmux TUI now attaches to the same server instead of spawning its own background service:

```bash
opencode serve --hostname 0.0.0.0 --port 4096              # was: opencode web
opencode --server http://127.0.0.1:4096                    # the tmux TUI
opencode pair --url https://opencode.vianhanif.link        # one-time desktop link
```

Auth picked up the V2 `OPENCODE_PASSWORD` field. Pairing links expire after five minutes, so a stale link just fails and needs regenerating.

**Finding.** A V1 server served by its own web UI looks healthy while every external V2 client is refused. The web UI proves nothing about API compatibility — always test with the client you actually use.

## Problem 2: the security lock locked out the clients

While I was in there, I did the responsible thing and put Cloudflare Access in front of the tunnel — an email allowlist on `opencode.vianhanif.link`. Then the desktop app and the CLI stopped working. The browser still loaded.

**What I did.** Removed Access and kept a simpler perimeter: the token-managed tunnel, no published host ports, and HTTP Basic auth. Both the desktop app and the CLI attached again.

**Finding.** Access works by redirecting unauthenticated requests to an SSO login page — a 302 to `/cdn-cgi/access/login`. A browser follows that. An API client does not — it gets the 302, ends up at an HTML login, and stalls. I had added a lock that only the wrong visitors had a key to. SSO is browser-shaped: if you need a perimeter for API clients, use an Access service token or a WAF/IP rule, never an interactive login app.

## Problem 3: the rulebook came with 84 MB of baggage

The last discovery was `~/.firstmate`, a checkout I had vendored long ago. I assumed it was a sidecar — something that kept running, the way I'd once assumed a PID file meant a live process in [the tunnel post](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/).

**What I did.** Measured it instead of assuming. `~/.firstmate` was an **84 MB local checkout with 273 scripts and no daemon** — it only supplied a 51 KB `AGENTS.md`, the tmux working directory, and some dead crew configs. I replaced it with my own [`vianhanif/agents`](https://github.com/vianhanif/agents) repo, cloned during the image build and its `AGENTS.md` copied to `~/.config/opencode` at boot. The image dropped 84 MB and 273 scripts, and sessions now open in `~/projects` instead of a vendor directory.

Then CI failed. The deploy step assumed the pinned repo's default branch was `main`, but `git ls-remote` for `main` returned empty — the repo's default branch is `master`. One line to fix.

**Finding.** "Sidecar" is an assumption, not a fact; a directory that ships an `AGENTS.md` and a pile of scripts is not a running service until you prove it is. And pinning a SHA also pins the ref you resolve it from — check the default branch before the pipeline does.

## Final findings

1. **V1→V2 breaks server and client together.** A self-hosted V1 web UI can look fine while every V2 client is locked out; test with the real client.
2. **SSO is browser-shaped.** Cloudflare Access redirects API clients to an HTML login and stalls them. Use service tokens or WAF/IP rules for APIs.
3. **A perimeter is not a boundary by itself.** The tunnel plus Basic auth worked once interactive login was gone.
4. **Measure before you trust a "sidecar."** 84 MB and 273 scripts turned out to be one 51 KB rulebook.
5. **Pinning a SHA still resolves a ref.** CI broke on `main` vs `master`.
6. **Containment is an accepted interim limitation** — narrower credentials, no hard boundary yet; see below.

## The limitation I'm putting on the agentic server for now

The sandbox is smaller now. Containment is the limitation I've chosen to accept in the meantime — a constraint on my own agentic server, not a plan I'm proposing for anyone else's.

Right now the boundary is shallow, and I know it. My `permissions` block denies the agent editing `~/.config/**`, `~/.ssh/**`, and the usual env-dump primitives (`printenv`, `env`, `cat /proc/*/environ`), but I treat that as a speed bump, not a boundary. The part that actually does the work is scoped credentials: I dropped `GITLAB_TOKEN` and the `AWS_*` set, so the sandbox now holds only `GH_TOKEN` and the 9router keys. Less convenient, and honest about what this box is actually allowed to touch.

That's the whole limitation: a narrow credential surface plus a permissions speed bump, and no hard isolation yet. It's not where I want it to end, but it's the trade I'm willing to run with in the meantime.

One container, one rulebook, 84 MB lighter. I'll take it.

## Sources

- [OpenCode V1 → V2 migration guide](https://opencode.ai/v2/docs/migrate-v1)
- [`@opencode/cli` on npm](https://www.npmjs.com/package/@opencode/cli)
- [`opencode-ai` on npm (last release 1.19.6)](https://www.npmjs.com/package/opencode-ai)
- [OpenCode CLI reference](https://opencode.ai/docs/cli)
- [OpenCode web / server documentation](https://opencode.ai/docs/web)
- [Cloudflare Access service tokens](https://developers.cloudflare.com/cloudflare-one/identity/service-tokens/)
- [Cloudflare Access policies and login redirect](https://developers.cloudflare.com/cloudflare-one/policies/access/)
- [OpenCode permissions](https://opencode.ai/docs/permissions)
