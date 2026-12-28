---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
medium_post: https://medium.com/@vianhanif/[slug]
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I put a security lock on my AI agent sandbox. Then I couldn't get in.

Three problems, three fixes, one afternoon:

1. **My client couldn't see the server.** Desktop app on OpenCode V2, sandbox on V1 — V1→V2 breaks the server API, so the client couldn't attach. The browser worked only because the V1 server was serving its own web UI, which hid the mismatch for months. Fix: migrate the server to `@opencode/cli` and pair the desktop app again. Finding: a self-hosted web UI proves nothing about your API clients — test with the client you actually use.

2. **The lock locked out the only client I wanted.** I added Cloudflare Access as a safety layer, and the CLI + desktop app hung. Access answers unauthenticated requests with a 302 to an SSO login page — browsers follow it, API clients don't. Fix: drop Access, keep the token-managed tunnel, no published ports, Basic auth. Finding: SSO is browser-shaped. For APIs, use a service token or WAF rule, not an interactive login.

3. **The rulebook wasn't mine.** A folder I assumed was a running service was an 84 MB checkout with 273 scripts and no daemon — its real job was one 51 KB rules file. Fix: replace it with my own pinned agents repo. Finding: "sidecar" is an assumption, not a fact — measure it. (And pin the ref, not just the SHA.)

Final findings: test with the real client, SSO won't secure an API, measure before you trust, and scoped credentials beat a permissions block for containment.

#OpenCode #AI #DeveloperTools #SelfHosted #Infrastructure

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/[slug]

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with the final-findings hook
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/[slug]"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
