---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
medium_post: https://medium.com/@vianhanif/rebuilding-my-agent-sandbox
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I put a security lock on my AI agent sandbox. Then my own clients couldn't get in.

One afternoon, three problems:

1. **The client couldn't see the server.** Desktop app on OpenCode V2, sandbox on V1 — V1→V2 breaks the server API, so the V2 client couldn't attach. The browser worked the whole time because the V1 server was serving its own web UI; that hid the mismatch for months. Fix: migrate to `@opencode/cli` and re-pair the desktop app. Finding: a self-hosted web UI proves nothing about your API clients — test with the client you actually use.

2. **The lock locked out the clients.** I added Cloudflare Access as an email allowlist and the CLI + desktop app hung, while the browser still loaded. Access answers with a 302 to an SSO login page — browsers follow it, API clients don't. Fix: remove Access, keep the token-managed tunnel, no published ports, Basic auth. Finding: SSO is browser-shaped — for APIs use a service token or WAF/IP rule, never an interactive login.

3. **The rulebook wasn't mine.** A folder I assumed was a running service was an 84 MB checkout with 273 scripts and no daemon; its real job was one 51 KB rules file. Fix: swap it for my own pinned agents repo. Then the image build failed because that repo's default branch is `master`, not `main` — pinning a SHA also pins the ref you resolve it from. Finding: "sidecar" is an assumption, not a fact. Measure it.

And the part I'm not done with: containment. My permissions block stops the agent editing its own config and the usual env-dump commands, but that's a speed bump, not a boundary. The real containment is scoped credentials — I dropped the GitLab token and the AWS keys, so the box holds only a GitHub token and the 9router keys. I'm accepting that as an interim limitation on my own server, not recommending it for anyone else's.

#OpenCode #9router #Infrastructure #Technical #Postmortem

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/rebuilding-my-agent-sandbox

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends on the accepted-limitation hook
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/rebuilding-my-agent-sandbox"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
