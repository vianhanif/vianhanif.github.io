---
layout: page
title: "9router: One Trailing Comma Wiped My OpenCode Config"
date: 2026-10-29
linked_posts:
  - /posts/one-click-config-wipe/
  - /posts/opencode-v2-provider-traps/
blog_post: https://vianhanif.link/posts/one-click-config-wipe/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I run my own AI router, 9router — a self-hosted tool, forked from an open-source project, that sends my model requests to whichever provider I choose. One of its dashboard buttons writes the config file for my coding agent, OpenCode: the file that holds its extra tools and servers, plugins, and custom models.

That button had a bug that would have wiped the whole file after one click — and reported success.

The code was six lines. Read the config file. Parse it. If parsing failed, carry on with an empty object. Write that object back over the file.

If the file was missing, starting fresh is right. If the file existed but couldn't be parsed, starting fresh means the tool overwrote the real file with a nearly blank one.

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
