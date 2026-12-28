---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-mcp-server-isnt-timing-out-your-laptop-is-asleep/
status: draft
---

# Medium Prep

## Content to Copy

My agent sandbox is the piece of infrastructure I demo and never maintain. It is one OpenCode container on a Tencent Cloud VPS, behind a Cloudflare tunnel, routing model calls through 9router. This week it gave me three lessons in a single afternoon.

The first was version drift. My desktop app runs OpenCode 2.6.7; the sandbox ran 1.18.30, which is V1. OpenCode V1→V2 is an intentional breaking change to the server API, so a V2 client cannot attach to a V1 server. The browser had worked the whole time, which fooled me — that web UI was served by the V1 server itself. The fix was small: install `@opencode/cli`, run `opencode serve --hostname 0.0.0.0 --port 4096`, point the in-container TUI at `http://127.0.0.1:4096`, and pair the desktop app with a one-time link from `opencode pair`.

The second was a lock that locked out the only client I wanted. I added Cloudflare Access as an email allowlist, and the CLI and desktop app immediately stopped working. Access works by redirecting unauthenticated requests to an SSO login page. A browser follows that; an API client does not. It gets a 302, ends up staring at HTML, and hangs. I removed Access and kept the simpler perimeter: a token-managed tunnel, no published host ports, and HTTP Basic auth. SSO is browser-shaped. For non-browser clients you want an Access service token or a WAF rule.

The third was a rulebook that was not mine. A folder I assumed was a running service turned out to be an 84 MB checkout with 273 scripts and no daemon. Its real job was supplying a 51 KB `AGENTS.md`, a tmux working directory, and some dead configs. I replaced it with my own pinned agents repository, and the image dropped 84 MB. Then CI failed because that repo's default branch is `master`, not `main` — a one-line fix and a good reminder that pinning a SHA also means knowing which ref you are resolving.

What still is not solved is containment. My permissions block stops the agent editing its own config and the usual env-dump commands, but it is a speed bump, not a boundary. The real containment is scoped credentials: the sandbox now holds only a GitHub token and the 9router keys.

→ Full story: https://vianhanif.link/posts/rebuilding-my-agent-sandbox/

## Tags for Medium
opencode, self-hosted, infrastructure, developer-tools, technical

## Publish Timing
→ Blog: December 31, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall
