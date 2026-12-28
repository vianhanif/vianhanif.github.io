---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
medium_post: https://medium.com/@vianhanif/rebuilding-my-agent-sandbox
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I put a security lock on my AI agent sandbox. Then I couldn't get in.

The sandbox is one OpenCode container on a VPS. My desktop app was on V2, the server was on V1, and V1→V2 changes the server API — so the desktop client couldn't attach. The browser worked only because the old server was serving its own web UI. That hid the mismatch for months.

I fixed the version, then added Cloudflare Access for safety. That broke the CLI and the desktop app: Access redirects every request to an SSO login page, and an API client does not know how to log in. It just hangs. I had built a door only the wrong visitors could open.

Last find: a folder I assumed was a service was an 84 MB vendor checkout with 273 scripts, and its only real job was supplying one rules file. I swapped it for my own pinned agents repo. The sandbox got 84 MB smaller and now has exactly one rulebook.

A server upgrade, a lock that backfired, and a rulebook that wasn't mine — all in one afternoon.

#OpenCode #AI #DeveloperTools #SelfHosted #Infrastructure

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/rebuilding-my-agent-sandbox

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with the three-lesson hook
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/rebuilding-my-agent-sandbox"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
