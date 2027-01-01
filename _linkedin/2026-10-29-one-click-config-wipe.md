---
layout: page
title: "One Trailing Comma, One Wiped Config: A Data-Loss Bug in 9router's OpenCode Writer"
date: 2026-10-29
linked_posts:
  - /posts/one-click-config-wipe/
  - /posts/opencode-v2-provider-traps/
blog_post: https://vianhanif.link/posts/one-click-config-wipe/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I found a bug that would have wiped my coding agent's setup — its extra tools and servers, plugins, custom models — after one click on a button whose whole job is to save that setup.

The code was six lines. Read the config file. Parse it. If parsing failed, carry on with an empty object. Write that object back over the file.

If the file was missing, starting fresh is right. If the file existed but couldn't be parsed, starting fresh means the tool overwrote the real file with a nearly blank one — and reported success.

The trigger was ordinary: OpenCode configs allow comments and trailing commas, so a perfectly valid file can fail a strict parser. The same feature already had a reader that handled those files. Two parsers, opposite expectations, and the destructive one won.

Field notes:
- Treating "I couldn't read the file" as "there was no file" is a data-loss bug in waiting.
- The worst failure is silent success: a success response, an "applied" message, and a valid but almost-empty file on disk.
- I found it while writing a changelog, not while testing. My own config had no comments, so it never fired on my machine.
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
