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

My agent sandbox is the one box I demo and never maintain: a single OpenCode container on a Tencent Cloud VPS, serving its web UI through a Cloudflare tunnel, with every model call routed through [9router](https://github.com/vianhanif/9router). For months it just worked. Then one afternoon broke it in three places — and left one thing I haven't solved.

The first was version drift. My desktop app runs OpenCode 2.6.7 (V2); the sandbox ran 1.18.30 (V1). V1→V2 is an intentional breaking change to the server API, so a V2 client cannot attach to a V1 server. What fooled me was the browser: it worked the whole time, because the V1 server was serving its own web UI, and a server can always talk to itself. The fix was small — install `@opencode/cli`, run `opencode serve --hostname 0.0.0.0 --port 4096`, point the in-container TUI at the same server, and pair the desktop app with a one-time `opencode pair` link that expires in five minutes. The lesson: a self-hosted web UI proves nothing about your API clients. ([The client-side half of this story](https://vianhanif.link/posts/opencode-v2-upgrade-decision/).)

The second was a lock that locked out the only clients I wanted. I added Cloudflare Access — an email allowlist — in front of the tunnel, and the CLI and desktop app immediately stopped working while the browser kept loading. Access answers unauthenticated requests with a 302 to an SSO login page; a browser follows it, an API client does not. I had built a door only the wrong visitors could open. I removed Access and kept a simpler perimeter: the token-managed tunnel, no published host ports, and HTTP Basic auth. SSO is browser-shaped; for APIs you want a service token or a WAF/IP rule, never an interactive login.

The third was a rulebook that wasn't mine. `~/.firstmate` looked like a sidecar — something running in the background — the way I'd once assumed a PID file meant a live process ([that trap, in the tunnel post](https://vianhanif.link/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)). It was an 84 MB checkout with 273 scripts and no daemon; its real job was a 51 KB `AGENTS.md`, a tmux working directory, and some dead configs. I replaced it with my own [`vianhanif/agents`](https://github.com/vianhanif/agents) repo, cloned during the image build, its `AGENTS.md` copied to `~/.config/opencode` at boot. The image dropped 84 MB and 273 scripts, and sessions now open in `~/projects`. Then CI failed: the deploy step assumed the repo's default branch was `main`, but it is `master` — a one-line fix, and a reminder that pinning a SHA also pins the ref you resolve it from.

So: test with the real client, treat SSO as browser-only, measure before trusting a "sidecar," and remember that a pinned SHA still resolves a ref.

What I haven't solved is containment, and I'm not going to pretend otherwise. My `permissions` block denies the agent editing `~/.config/**`, `~/.ssh/**`, and the usual env-dump commands (`printenv`, `env`, `cat /proc/*/environ`), but that's a speed bump, not a boundary. The part doing real work is scoped credentials: I dropped the GitLab token and the AWS keys, so the box now holds only a GitHub token and the 9router keys. That's the trade I'm accepting for now — on my own agentic server, not a plan I'm proposing for anyone else's.

One container, one rulebook, 84 MB lighter. I'll take it.

→ Full story: https://vianhanif.link/posts/rebuilding-my-agent-sandbox/

## Tags for Medium
opencode, self-hosted, infrastructure, developer-tools, technical

## Publish Timing
→ Blog: December 31, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall
