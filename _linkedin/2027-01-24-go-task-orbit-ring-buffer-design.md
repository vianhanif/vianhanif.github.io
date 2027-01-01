---
layout: page
title: "go-task-orbit's Ring Buffer: Design, Contracts, Trade-offs"
date: 2027-01-24
linked_posts:
  - /posts/go-task-orbit-ring-buffer-design/
blog_post: https://vianhanif.link/posts/go-task-orbit-ring-buffer-design/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I keep a small Go library that runs background jobs. Messages come in from a cloud queue, wait in a fixed-size local ring buffer, and get picked up by a bounded worker pool. The buffer is the part I spent the most thought on — not because it is clever, but because it is the boundary between fast network delivery and limited worker capacity.

Three decisions shape it. The capacity is fixed and rounded up to a power of two, so slot lookup is one bitwise AND instead of modulo — and the real size is reported back. Overflow has a named policy: block, drop newest, drop oldest, or reject. The pipeline defaults to blocking, so a slow consumer pushes back instead of quietly losing work. And the lock is deliberate: a plain mutex around add and remove, with two atomics only so a dashboard can read the queue depth without waiting.

Delayed work gets its own structure — a timer wheel for "not before" timestamps and retries — so the ring only ever holds work that is ready now. That split keeps memory proportional to what is waiting and capacity about time, not backlog.

The rule I keep: pick the bound, then make every overflow policy say what it does. A bounded queue without a stated policy is just an unbounded queue with a surprise.

#Go #Backend #Concurrency #SoftwareEngineering #TechNotes

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/go-task-orbit-ring-buffer-design/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/go-task-orbit-ring-buffer-design/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
