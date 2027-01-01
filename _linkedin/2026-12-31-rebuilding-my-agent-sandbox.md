---
layout: page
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

I rebuilt my AI agent sandbox — the demo box I use to show how I run coding agents — and one afternoon three things went wrong. All three were the same mistake: I trusted what looked healthy instead of testing what mattered.

1. **My desktop app couldn't connect, but the browser could.** My desktop app had moved to a newer version of OpenCode while the sandbox was still on the old one — and the two versions don't speak the same language. The browser worked the whole time because the old server was showing its own built-in page, and a server can always talk to itself. Lesson: test with the tool you actually use.

2. **I added a security lock — and it locked out my own tools.** The browser could follow the "please sign in" redirect; the command-line tool and desktop app just saw a login page they couldn't use. Lesson: match the lock to the visitor. Login pages are for people in browsers; machines need a key made for them. The more automated the tool, the earlier it breaks — so the humans keep thinking everything works.

3. **A folder I assumed was a running service was 84 MB of old scripts and no service at all.** Its only real job was one 51 KB rules file. I replaced it with a small, pinned copy of my own rules. Lesson: a label is not a fact. Measure before you keep carrying something.

The part I'm still working on: containment. My permission rules are a speed bump, not a wall — the real fix is giving the sandbox only the credentials it needs. One rulebook, nothing running I can't explain.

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
