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

My blog has no server, no database, and no third-party tracker. I still wanted to know which posts get read, so I built a small counting service of my own. Its privacy model rests on one nightly act: deleting the key.

The fingerprint that stands in for a visitor is keyed with a secret. A plain hash of an IP address looks anonymous but isn't — anyone holding the table can test guesses until one matches. A key that gets destroyed every day removes that option: once the day's key is gone, yesterday's fingerprints can't be reversed. Anonymity isn't a hash function; it's a deletion schedule.

Two smaller lessons came out of the same work. Behind a tunnel, the visitor's address arrives in a header that the network can assert. Trust the whole shared network and any neighbour can fake the numbers; trust only the one peer that ends the tunnel and the header means something. And a small frontend component that writes through its parent works once, then deletes its neighbours the moment you reuse it in a list.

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
