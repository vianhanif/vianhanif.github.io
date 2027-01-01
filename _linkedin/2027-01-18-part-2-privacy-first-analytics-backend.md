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

My blog has no server, no database, and no third-party tracker. I still wanted to know which posts get read. So I built a small counting service of my own. Its privacy depends on one nightly step: deleting the key.

The fingerprint that stands for a visitor is keyed with a secret. A plain hash of an IP address looks anonymous, but it is not. Anyone holding the table can test guesses until one matches. A key destroyed every day removes that option. Once the day's key is gone, yesterday's fingerprints cannot be reversed. Anonymity depends on deletion, not on a hash function.

Two smaller lessons came from the same work. Behind a tunnel, the visitor's address arrives in a header the network can assert. Trust the whole shared network and any neighbour can fake the numbers. Trust only the one peer that ends the tunnel, and the header means something. Also, a small frontend component that writes through its parent works once. Reuse it in a list and it deletes its neighbours.

The rule I keep: store the aggregate, not the event. A daily count per post answers the question without keeping a record of anyone.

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
