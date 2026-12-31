---
layout: post
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Cloudflare Access Lockout, and an 84 MB Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
status: draft
---

# Medium Prep

## Content to Copy

My agent sandbox is the box I demo and never maintain: one OpenCode container on a Tencent Cloud VPS, serving its web UI through a Cloudflare tunnel, every model call routed through [9router](https://github.com/vianhanif/9router). One afternoon, three things broke.

The fixes were forgettable. The lessons weren't — and all three were the same mistake: I trusted what looked healthy instead of testing what mattered.

## Problem 1 — the client couldn't see the server

**Problem.** My desktop app runs OpenCode V2; the sandbox ran V1. V1→V2 is an intentional breaking change to the server API, so a V2 client cannot attach to a V1 server. The browser worked the whole time — the V1 server served its own web UI, and a server can always talk to itself. [Client-side half of this story](https://vianhanif.link/posts/opencode-v2-upgrade-decision/).

**What I did.** Migrated to V2 ([`@opencode/cli`](https://www.npmjs.com/package/@opencode/cli), which replaced `opencode-ai`), pointed the TUI at `opencode serve`, re-paired the desktop app.

**Finding.** A self-hosted web UI proves nothing about your API clients. The browser was the one client that *could not fail*, and I read its success as health. A check only counts when it exercises the client you actually use; anything else measures what the server never gets wrong.

## Problem 2 — the lock locked out the clients

**Problem.** I put Cloudflare Access — an email allowlist — in front of the tunnel. The CLI and desktop app stopped working; the browser kept loading.

**What I did.** Removed Access, kept the token-managed tunnel, no published host ports, HTTP Basic auth.

**Finding.** Access redirects unauthenticated requests to its SSO login page. A browser follows that redirect; an API client stalls on an HTML login it cannot parse. I built a door only the wrong visitors had a key to. Auth has to match the consumer: SSO for humans in browsers, service tokens or WAF/IP rules for machines. The failure mode is inverted: the more automated your client, the worse it breaks, so the humans keep seeing "it works."

## Problem 3 — the rulebook that wasn't mine

**Problem.** `~/.firstmate` was a vendored checkout I assumed was a sidecar — something running, like the PID file I once mistook for a live process ([that trap, in the tunnel post](https://vianhanif.link/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)).

**What I did.** Measured instead of assuming: 84 MB, 273 scripts, no daemon. Its real job was a 51 KB `AGENTS.md`, a tmux working directory, and dead configs. Replaced it with my own pinned [`vianhanif/agents`](https://github.com/vianhanif/agents) repo, cloned at image build, `AGENTS.md` copied into `~/.config/opencode` at boot.

**Finding.** "Sidecar" is a hypothesis, not a process. One command turned an 84 MB assumption into three files worth keeping. Measuring is cheaper than the belief it replaces — if you measure before you keep maintaining the thing.

## Final findings

1. Test with the client you actually use; a server's own web UI only proves it can talk to itself.
2. Match auth to the consumer: SSO for browsers, service tokens or WAF/IP rules for APIs. Automated clients fail first and loudest.
3. Measure before trusting a label — "sidecar" is a hypothesis, not a running process.
4. Containment starts with least privilege: narrow credentials beat a permissions speed bump.

## What I haven't solved

Containment I'm still not done with. My `permissions` block denies editing `~/.config/**`, `~/.ssh/**`, and env-dump primitives (`printenv`, `env`, `cat /proc/*/environ`) — a speed bump, not a boundary. The real work is scoped credentials: I dropped GitLab and AWS, so the box holds only what it needs. One rulebook, nothing running I can't explain.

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

- [OpenCode V1 → V2 migration](https://opencode.ai/v2/docs/migrate-v1)
- [`@opencode/cli`](https://www.npmjs.com/package/@opencode/cli)
- [`opencode-ai`](https://www.npmjs.com/package/opencode-ai)
- [OpenCode CLI](https://opencode.ai/docs/cli)
- [OpenCode web/server](https://opencode.ai/docs/web)
- [Access service tokens](https://developers.cloudflare.com/cloudflare-one/identity/service-tokens/)
- [Access policies](https://developers.cloudflare.com/cloudflare-one/policies/access/)
- [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
- [OpenCode permissions](https://opencode.ai/docs/permissions)
