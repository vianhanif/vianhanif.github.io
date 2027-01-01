---
layout: page
title: "My Go Ring Buffer's Docs Claimed Lock-Free, and the Code Used a Mutex"
date: 2027-01-24
linked_posts:
  - /posts/go-ring-buffer-docs-claimed-lock-free/
status: draft
---

# Medium Prep

## Content to Copy

I keep a small Go library that runs background jobs. Messages arrive from a source, wait in a fixed-size queue (a ring buffer), and get handled by a pool of workers. The queue is the heart of it, so I wrote careful docs for it — including a section on how it stays fast without locks.

That section was wrong. The docs described producers and consumers coordinating through memory barriers with no locks at all. The audit showed the queue took a plain mutex every time an item was added or removed. Only the "how many items are waiting" read was truly lock-free. The code was doing something reasonable; the docs were describing a different machine.

Then I checked the queue's answers to its callers, and found the same pattern in three places. First, ask for a queue of 3 slots and you get 4 — the size is rounded up to a power of two so the code can use a cheap index trick, and the caller is never told. Second, two of the "what do we do when full" modes drop a message but still return success. Third, a queue that has been closed reports itself as "full", so callers cannot tell "try again later" from "this queue is gone forever". Notably, the library's own shutdown routine closed the queue and then tried to put delayed messages back into it — the same kind of silent drop.

**What I did about it.** I fixed the docs, replacing the lock-free story with what the code actually does. Then I read the return values as contracts and wrote down the changes they still need — the code itself is not fixed yet.

## Final findings

- Read the building blocks, not the prose. A claim like "lock-free" is only true of the lines that actually avoid locks.
- A dropped item must not look like success. If a policy discards work, the caller has to see it.
- A hidden size limit is still a promise. Rounding a queue up to the next power of two is a fine trade — as long as the docs say so.
- Closed and full are different states. Sharing one error means every caller guesses wrong at the worst moment.

[→ Full story: https://vianhanif.link/posts/go-ring-buffer-docs-claimed-lock-free/]

## Tags for Medium
go, concurrency, backend, technical, software-engineering

## Publish Timing
→ Blog series: January 24, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog publish — set canonical URL to https://vianhanif.link/posts/go-ring-buffer-docs-claimed-lock-free/
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [go-task-orbit — public repo](https://github.com/vianhanif/go-task-orbit)
- [Docs audit commit e2c4599](https://github.com/vianhanif/go-task-orbit/commit/e2c4599f88ac4d00b6b6db8a82884eb6966a19b2)
