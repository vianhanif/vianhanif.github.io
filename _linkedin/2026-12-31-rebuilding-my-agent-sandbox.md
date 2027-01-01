---
layout: post
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Cloudflare Access Lockout, and an 84 MB Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
blog_post: https://vianhanif.link/posts/rebuilding-my-agent-sandbox/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I put a security lock on my AI agent sandbox. Then my own clients couldn't get in.

One afternoon, three things broke — and all three were the same mistake: I trusted what looked healthy instead of testing what mattered.

1. **The client couldn't see the server.** My desktop app was on OpenCode V2, the sandbox on V1. The browser worked the whole time — because the V1 server served its own web UI, and a server can always talk to itself. Lesson: a self-hosted web UI proves nothing about your API clients. Test with the client you actually use.

2. **The lock locked out the clients.** Cloudflare Access stopped the CLI and desktop app while the browser kept loading. Access redirects unauthenticated requests to an SSO login page — browsers follow, API clients stall on HTML. Lesson: match auth to the consumer. SSO for browsers; service tokens or WAF/IP rules for APIs. Automated clients fail first and loudest.

3. **The rulebook came with 84 MB of baggage.** A folder I assumed was a running sidecar was a vendored checkout with no daemon; its real job was one 51 KB rules file. Lesson: "sidecar" is a hypothesis, not a process. Measure before you keep maintaining it.

And the part I'm not done with: containment. My permissions block is a speed bump, not a boundary — scoped credentials do the real work. One rulebook, nothing running I can't explain.

#OpenCode #9router #Infrastructure #Technical #Postmortem

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/rebuilding-my-agent-sandbox/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends on the accepted-limitation hook
  - Comment: "Full story → https://vianhanif.link/posts/rebuilding-my-agent-sandbox/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
