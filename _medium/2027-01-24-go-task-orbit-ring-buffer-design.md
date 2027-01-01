---
layout: page
title: "go-task-orbit's Ring Buffer: Design, Contracts, Trade-offs"
date: 2027-01-24
linked_posts:
  - /posts/go-task-orbit-ring-buffer-design/
status: draft
---

# Medium Prep

## Content to Copy

I keep a small Go library that runs background jobs: messages arrive from a cloud queue, wait in a fixed-size ring buffer, and get handled by a bounded pool of workers. The ring buffer is the piece I thought about most, because it is the boundary between fast network delivery and limited worker capacity. This is the design and why each piece is the way it is.

**The design.** Messages flow from the transport into the ring buffer (or, if they have a "not before" delay, into a timer wheel first), then through a dispatcher to the worker pool. The buffer is created with a fixed size and an overflow policy. It supports batch reads, so a dispatcher can take ten messages under one lock instead of ten separate trips.

**The choices.** Capacity is rounded up to a power of two. That makes slot lookup a single bitwise AND rather than modulo — ask for 3 slots and you get 4, and the real size is reported back. Overflow is a named policy: block, drop newest, drop oldest, or reject. The pipeline defaults to blocking, so a slow consumer pushes back on the poller rather than silently dropping work. The lock is a plain mutex around add and remove; two atomic counters exist only so queue depth can be read without taking that lock. I chose that over a lock-free structure because handlers are I/O-bound and the lock is held for one slot write and an index bump — simplicity beats cleverness until a profile says otherwise. Delayed work lives in a timer wheel backed by a map of tick to messages, so any delay is supported and memory is proportional to what is waiting, not to a fixed wheel size. Retries either re-enter the ring directly or go back through the transport when they need a delay.

**What is still evolving.** The queue's edge behavior: a closed buffer currently reports the same error as a full one, dropped messages are not counted, and shutdown closes the ring before moving the last delayed messages into it. The design is stable; those boundary details are next.

## Final findings

- Bound the queue first. A fixed capacity chosen at creation is what makes memory and latency predictable.
- Put overflow policy in the queue's API. Block, drop newest, drop oldest, reject are four different product decisions; make the caller choose.
- Claim the optimization you implement. A short mutex with a lock-free depth read is the honest label; lock-free structures wait for a profile that asks for them.
- Give each timing problem its own structure. Ready work in the ring, future work in the timer wheel.
- Shutdown order is a contract. Draining a timer into a closed ring saves nothing.

[→ Full story: https://vianhanif.link/posts/go-task-orbit-ring-buffer-design/]

## Tags for Medium
go, concurrency, backend, technical, software-engineering

## Publish Timing
→ Blog series: January 24, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog publish — set canonical URL to https://vianhanif.link/posts/go-task-orbit-ring-buffer-design/
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [go-task-orbit — public repo](https://github.com/vianhanif/go-task-orbit)
- [RING-BUFFER.md](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/RING-BUFFER.md)
- [ring/buffer.go](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/buffer.go)
- [ringq/ringq.go](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ringq/ringq.go)
- [Timer wheel & backoff commit 479ec09](https://github.com/vianhanif/go-task-orbit/commit/479ec09)
- [Docs audit commit e2c4599](https://github.com/vianhanif/go-task-orbit/commit/e2c4599f88ac4d00b6b6db8a82884eb6966a19b2)
