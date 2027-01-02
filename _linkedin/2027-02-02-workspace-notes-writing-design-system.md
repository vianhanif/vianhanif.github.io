---
layout: page
title: "workspace-notes' Writing Design System: Tokens, Two Modes, No Build"
date: 2027-02-02
linked_posts:
  - /posts/workspace-notes-writing-design-system/
blog_post: https://vianhanif.link/posts/workspace-notes-writing-design-system/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

Our notes repo grew to about 21 HTML docs. Each new doc brought its own palette, fonts, and spacing. Two pages could look like they came from different teams.

I wrote a small writing design system to stop the drift. Three rules did most of the work:

- One token set, frozen palette. New docs reuse tokens; they do not add new colors. Red means the same thing on every page.
- Two layout modes, one system. Slides and scrolling docs read the same tokens; one data attribute picks the mode.
- Every HTML file stays self-contained. The wiki serves raw files with no build step, so CSS is inlined.

A short template and a one-page README beat a long style guide. Legacy slide decks stay as-is; new docs follow the system.

The same context docs feed my review worker's refs stage. Better-formed docs make better review input.

#SoftwareEngineering #Documentation #DesignSystems #Architecture #TechnicalWriting

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/workspace-notes-writing-design-system/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: comment carries the link
  - Comment: "Full story → https://vianhanif.link/posts/workspace-notes-writing-design-system/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
