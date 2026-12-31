---
layout: page
title: "Part 2: A Privacy-First Analytics Backend for My Jekyll Blog"
date: 2027-01-18
linked_posts:
  - /posts/part-2-privacy-first-analytics-backend/
medium_post: https://medium.com/@vianhanif/part-2-a-privacy-first-analytics-backend-for-my-jekyll-blog
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My blog has no server, no database, and no third-party tracker. I still wanted to know which posts get read. So I built a counting service whose privacy model rests on one nightly act: deleting the key.

Teaser one: a hash of an IP address is not anonymous. The key is the difference between a pseudonym and a record — and if the key never expires, you have stored a person.

Teaser two: behind a tunnel, the visitor IP arrives in a header. That header is an assertion by the network, not a fact. Trusting the whole shared Docker subnet meant every container could poison my counts.

Teaser three: a small frontend bug taught me the bigger lesson — one include wrote through its parent's `innerHTML`. Fine on a post page; on a list page it rendered once per card and deleted its neighbours' meta rows.

Key insight: anonymity is a deletion schedule, not a hash function.

#Analytics #Privacy #WebDev #Jekyll #GoLang

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/part-2-a-privacy-first-analytics-backend-for-my-jekyll-blog
