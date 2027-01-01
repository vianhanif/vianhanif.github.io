---
layout: page
title: "Part 2: A Go + SQLite Analytics Beacon for My Jekyll Blog"
date: 2027-01-18
linked_posts:
  - /posts/part-2-privacy-first-analytics-backend/
blog_post: https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

Your analytics can be private, and still count readers. My blog has no server and no tracking script. Here is how I counted visits anyway.

Three details decide if this works:
- A visitor fingerprint is keyed with a secret I destroy every night.
- A forwarded IP header is trusted from one address only.
- The page badge owns the element it writes.

The first decides whether yesterday's data can be reversed. The second decides whether a neighbour can fake your numbers. The third decides whether reusing the component breaks the page.

Rule I keep: store the aggregate, not the event. Full Go + SQLite build in the post.

#Analytics #Privacy #GoLang #SQLite #Jekyll #SelfHosting

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
