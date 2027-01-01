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

I keep a small Go library that runs background jobs. Messages come in from a cloud queue. They wait in a local ring buffer with a fixed maximum size. Then a bounded worker pool picks them up. I thought hard about the buffer. Not because it is clever, but because it sits between fast network delivery and limited worker capacity.

Three decisions shape it. The capacity is fixed, and it rounds up to a power of two. So slot lookup is one bitwise AND instead of modulo. The real size is reported back. Overflow has a named policy: block, drop newest, drop oldest, or reject. The pipeline defaults to blocking, so a slow consumer pushes back instead of quietly losing work. The lock is also deliberate: a plain mutex around add and remove. Two atomics exist only so a dashboard can read queue depth without waiting.

Delayed work gets its own structure. A timer wheel holds "not before" timestamps and retries. So the ring only holds work that is ready now. That split keeps memory proportional to what is waiting. It also keeps capacity tied to time, not backlog.

The rule I keep: pick the bound, then make every overflow policy say what it does. A bounded queue with no stated policy is just an unbounded queue with a surprise.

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
