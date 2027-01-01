---
layout: page
title: "My Go Ring Buffer's Docs Claimed Lock-Free, and the Code Used a Mutex"
date: 2027-01-24
linked_posts:
  - /posts/go-ring-buffer-docs-claimed-lock-free/
blog_post: https://vianhanif.link/posts/go-ring-buffer-docs-claimed-lock-free/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I keep a small Go library that runs background jobs: messages arrive from a source, wait in a fixed-size queue, and get handled by a pool of workers. The queue's own documentation described a "lock-free" design, with producers and consumers coordinating through memory barriers.

When I audited the code against the docs, the queue was taking a plain lock to add and remove items. Only the "how many items are waiting" read was actually lock-free. The docs described a clever machine the code never had.

That mismatch turned out to be the smaller problem. The queue's answers told the same kind of story: asking for 3 slots quietly gave you 4; dropping a message because the queue was full came back as success; and "closed for business" was reported as the same error as "full".

The lesson I kept: read the actual building blocks, and make the answers say what really happened. A queue whose size, losses, and shutdown you cannot read from its return values is a bug waiting for a busy day.

#Go #Backend #Concurrency #SoftwareEngineering #TechNotes

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/go-ring-buffer-docs-claimed-lock-free/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/go-ring-buffer-docs-claimed-lock-free/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
