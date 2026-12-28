---
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
tags: [opencode, 9router, infrastructure, technical, postmortem]
layout: post
image:
  path: /assets/img/rebuilding-my-agent-sandbox.png
  alt: "Title card: Rebuilding My Agent Sandbox — OpenCode V2, a Backfiring Lock, and One Rulebook"
---

My agent sandbox is the piece of infrastructure I demo and never maintain. It sits on a Tencent Cloud VPS, serves OpenCode's web UI through a Cloudflare tunnel, and routes every model call through [9router](https://github.com/vianhanif/9router). For months it just worked. This week, in one afternoon, it taught me three lessons, and left me with one thing I still haven't solved: a server upgrade that broke the client, a security lock that locked out the only client I wanted, and a rulebook that came with 84 MB of baggage.

## The server the new client couldn't see

My desktop app runs OpenCode **2.6.7**. The sandbox ran **1.18.30**, which is V1. OpenCode V1→V2 is an intentional breaking change to both the server API and the clients, so a V2 desktop app cannot attach to a V1 server. The browser had been working the whole time, and that masked the problem: the web UI was served by the V1 server itself, so of course it worked. The client-side half of that story is in [Deciding to Upgrade](/posts/opencode-v2-upgrade-decision/).

The migration was small but fiddly. V2 ships as the npm package `@opencode/cli`; the old `opencode-ai` name stops at 1.19.x ([1.19.6](https://www.npmjs.com/package/opencode-ai) is its last release, while [@opencode/cli](https://www.npmjs.com/package/@opencode/cli) is on 2.6.7). The entrypoint changed, and the in-container tmux TUI now attaches to the same server instead of spawning its own background service:

```bash
opencode serve --hostname 0.0.0.0 --port 4096              # was: opencode web
opencode --server http://127.0.0.1:4096                    # the tmux TUI
opencode pair --url https://opencode.vianhanif.link        # one-time desktop link
```

Auth picked up the V2 `OPENCODE_PASSWORD` field, and pairing links expire after five minutes, so a stale link just fails and needs regenerating.

## The lock that locked me out

While I was in there, I did the responsible thing and put Cloudflare Access in front of the tunnel — an email allowlist on `opencode.vianhanif.link`. Then the desktop app and the CLI stopped working. The browser still loaded.

Access works by redirecting unauthenticated requests to an SSO login page — a 302 to `/cdn-cgi/access/login`. A browser follows that. An API client does not — it gets the 302, ends up at an HTML login, and stalls. I had added a lock that only the wrong visitors had a key to. So I removed Access and kept a simpler perimeter: the token-managed tunnel, no published host ports, and HTTP Basic auth. With it gone, both the desktop app and the CLI attached again. The lesson is blunt: SSO is browser-shaped. If you need a perimeter for API clients, use an Access service token or a WAF/IP rule, not an interactive login app.

## The rulebook that came with baggage

The last discovery was `~/.firstmate`, a checkout I had vendored long ago. I assumed it was a sidecar — something that kept running, the way I'd once assumed a PID file meant a live process in [the tunnel post](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/). It was an **84 MB local checkout with 273 scripts and no daemon** — it only supplied a 51 KB `AGENTS.md`, the tmux working directory, and some dead crew configs. I replaced it with my own [`vianhanif/agents`](https://github.com/vianhanif/agents) repo, cloned during the image build and its `AGENTS.md` copied to `~/.config/opencode` at boot. The image dropped 84 MB and 273 scripts, and sessions now open in `~/projects` instead of a vendor directory.

Then CI failed. The deploy step assumed the pinned repo's default branch was `main`, but `git ls-remote` for `main` returned empty — the repo's default branch is `master`. One line, but a reminder that pinning a SHA also means pinning the ref you resolve it from.

## The part I still haven't solved

The sandbox is smaller now. Containment is the part I still haven't solved. My `permissions` block denies the agent editing `~/.config/**`, `~/.ssh/**`, and the usual env-dump primitives (`printenv`, `env`, `cat /proc/*/environ`). That is a speed bump, not a boundary. The real containment is scoped credentials — I dropped `GITLAB_TOKEN` and the `AWS_*` set so the sandbox only holds `GH_TOKEN` and the 9router keys. Less convenient, and honest about what the sandbox is actually allowed to touch.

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
