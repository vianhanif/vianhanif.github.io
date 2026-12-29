---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
status: draft
---

# Medium Prep

## Content to Copy

My agent sandbox is the one box I demo and never maintain: a single OpenCode container on a Tencent Cloud VPS, serving its web UI through a Cloudflare tunnel, with every model call routed through [9router](https://github.com/vianhanif/9router). For months it just worked. Then one afternoon broke it in three places.

## Problem 1 — the client couldn't see the server

**Problem.** My desktop app runs OpenCode 2.6.7 (V2); the sandbox ran 1.18.30 (V1). V1→V2 is an intentional breaking change to the server API, so a V2 client cannot attach to a V1 server. The browser fooled me: it worked the whole time because the V1 server was serving its own web UI, and a server can always talk to itself.

**What I did.** Installed `@opencode/cli` — the old `opencode-ai` package stops at 1.19.x — and moved the entrypoint to `opencode serve --hostname 0.0.0.0 --port 4096`. The in-container TUI now attaches to that server instead of spawning its own. The desktop app paired with a one-time `opencode pair` link, which expires in five minutes. [The client-side half of this story](https://vianhanif.link/posts/opencode-v2-upgrade-decision/).

**Finding.** A self-hosted web UI proves nothing about your API clients. Test with the client you actually use.

## Problem 2 — the lock locked out the clients

**Problem.** I added Cloudflare Access — an email allowlist — in front of the tunnel. The CLI and desktop app immediately stopped working while the browser kept loading.

**What I did.** Removed Access and kept a simpler perimeter: the token-managed tunnel, no published host ports, and HTTP Basic auth. Both clients attached again.

**Finding.** Access answers unauthenticated requests with a 302 to an SSO login page; a browser follows it, an API client does not. I had built a door only the wrong visitors could open. SSO is browser-shaped: for APIs use a service token or a WAF/IP rule, never an interactive login.

## Problem 3 — the rulebook that wasn't mine

**Problem.** `~/.firstmate` looked like a sidecar — something running in the background — the way I'd once assumed a PID file meant a live process ([that trap, in the tunnel post](https://vianhanif.link/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)).

**What I did.** Measured it instead of assuming. It was an 84 MB checkout with 273 scripts and no daemon; its real job was a 51 KB `AGENTS.md`, a tmux working directory, and some dead configs. I replaced it with my own [`vianhanif/agents`](https://github.com/vianhanif/agents) repo, cloned during the image build, its `AGENTS.md` copied to `~/.config/opencode` at boot. The image dropped 84 MB and 273 scripts, and sessions now open in `~/projects`. Then the image build failed: the repo's default branch is `master`, not `main` — a one-line fix.

**Finding.** "Sidecar" is an assumption, not a fact. Measure it. And pinning a SHA still pins the ref you resolve it from.

## Final findings

1. Test with the client you actually use; a server's own web UI proves nothing about its API.
2. Match the auth to the consumer — interactive SSO for browsers, service tokens or WAF/IP rules for APIs.
3. Measure before trusting a label: "sidecar" is a hypothesis, not a process.
4. A pinned commit still resolves a ref; check the default branch your build assumes.
5. Containment starts with least privilege — narrow credentials beat a permissions speed bump.

## What I haven't solved

Containment, and I'm not going to pretend otherwise. My `permissions` block denies the agent editing `~/.config/**`, `~/.ssh/**`, and the usual env-dump commands (`printenv`, `env`, `cat /proc/*/environ`), but that's a speed bump, not a boundary. The part doing real work is scoped credentials: I dropped the GitLab and AWS credentials, so the box now holds only a GitHub token and the 9router keys. That's the trade I'm accepting for now — on my own agentic server, not a plan I'm proposing for anyone else's.

One container, one rulebook, 84 MB lighter. I'll take it.

→ Full story: https://vianhanif.link/posts/rebuilding-my-agent-sandbox/

## Tags for Medium
opencode, 9router, infrastructure, technical, postmortem

## Publish Timing
→ Blog: December 31, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources

- [OpenCode V1 → V2 migration guide](https://opencode.ai/v2/docs/migrate-v1)
- [`@opencode/cli` on npm](https://www.npmjs.com/package/@opencode/cli)
- [`opencode-ai` on npm (last release 1.19.6)](https://www.npmjs.com/package/opencode-ai)
- [OpenCode CLI reference](https://opencode.ai/docs/cli)
- [OpenCode web / server documentation](https://opencode.ai/docs/web)
- [Cloudflare Access service tokens](https://developers.cloudflare.com/cloudflare-one/identity/service-tokens/)
- [Cloudflare Access policies and login redirect](https://developers.cloudflare.com/cloudflare-one/policies/access/)
- [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
- [OpenCode permissions](https://opencode.ai/docs/permissions)
