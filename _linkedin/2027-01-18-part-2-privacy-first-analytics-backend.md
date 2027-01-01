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

My blog has no server, no database, and no third-party tracker. I still wanted to know which posts get read. So I built a small counting service of my own, and its privacy model rests on one nightly act: deleting the key.

The key is what makes a fingerprint safe. A hashed IP address looks anonymous but isn't — given the key, you can rebuild it. Given a key that gets destroyed every day, you can't. Anonymity isn't a hash function; it's a deletion schedule.

Two more lessons came out of the same work. Behind a tunnel, the visitor's IP arrives in a header that the network can assert — trust the whole shared network and any neighbour can fake the numbers. And a small frontend component that writes through its parent works once, then deletes its neighbours the moment you reuse it on a list.

The rule I keep: store the aggregate, not the event. A daily count per post answers the question without keeping a record of anyone.

#Analytics #Privacy #GoLang #SQLite #Jekyll #SelfHosting

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT (blog publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
