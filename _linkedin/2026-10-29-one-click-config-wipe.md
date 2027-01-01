---
layout: page
title: "9router: The Config Button That Silently Rebuilt My OpenCode Config"
date: 2026-10-29
linked_posts:
  - /posts/one-click-config-wipe/
  - /posts/opencode-v2-provider-traps/
blog_post: https://vianhanif.link/posts/one-click-config-wipe/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I run my own AI router, 9router — a self-hosted tool, forked from an open-source project, that sends my model requests to whichever provider I choose. Its dashboard has a "Configure OpenCode" button: it updates OpenCode's config file — the settings the OpenCode CLI and desktop app use, including extra tools and servers, plugins, and custom models — so their model calls go to 9router.

The bug was in how that button read that file. It parsed the config, and when the parse failed for any reason, it quietly carried on with an empty object — then wrote that object back. "I couldn't read your config" became "you have no config". The file ended up holding only the router's own entry; everything else was dropped, and the dashboard said it worked.

It never fired on my machine — my config has no comments, so the parse never failed. I found it while writing a changelog for a different bug in the same button. The ordinary trigger is something perfectly valid: OpenCode configs allow comments and trailing commas, so a real file can defeat a strict parser.

The code was six lines. Read the file. Parse it. If parsing failed, carry on with an empty object. Write that object back. If the file was missing, starting fresh is right. If the file existed but couldn't be read, starting fresh means overwriting it.

The same button already had a reader that handled trailing commas. Two parsers, opposite expectations, and the destructive one won.

Field notes:
- Treating "I couldn't read the file" as "there was no file" is a data-loss bug in waiting.
- The worst failure is silent success: a success response, an "applied" message, and a valid file that is no longer yours.
- A destructive path needs a test harness, not a quick look. Clicking a button and seeing a plausible file proves nothing.

Never write back a document you couldn't read.

#OpenCode #DeveloperTools #Debugging #DataLoss #TechNotes

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/one-click-config-wipe/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/one-click-config-wipe/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
