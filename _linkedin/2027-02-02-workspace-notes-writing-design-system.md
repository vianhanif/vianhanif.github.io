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

Twenty-one docs in one repo looked like twenty-one different projects. I fixed that with one small design system.

The rules: one set of color tokens, two layout modes, and no build step.

Three details did most of the work:
- The palette is frozen. New docs reuse tokens; they do not add colors.
- Slides and reading docs share the same tokens. One data attribute picks the mode.
- Every HTML file stays self-contained. The wiki shows raw files, so inline CSS is the only safe path.

A short template and a one-page README beat a long style guide.

The same context docs feed my review worker's refs stage. Consistent docs make better review input.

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
