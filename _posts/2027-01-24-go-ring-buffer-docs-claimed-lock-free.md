---
title: "My Go Ring Buffer's Docs Claimed Lock-Free, and the Code Used a Mutex"
date: 2027-01-24
tags: [technical, infrastructure]
layout: post
permalink: /posts/go-ring-buffer-docs-claimed-lock-free/
image:
  path: /assets/img/go-ring-buffer-docs-claimed-lock-free.png
  alt: "Title card: My Go Ring Buffer's Docs Claimed Lock-Free, and the Code Used a Mutex"
---

Most of my side projects are small by design, so I read their code far less often than I read their docs. A recent audit of go-task-orbit — a small Go library that pulls messages from a transport, buffers them in a fixed-size ring, and runs handlers on a worker pool — taught me to treat documentation as a claim to check, not a description to trust.

The ring buffer was the piece I had documented most confidently. Its docs had a section called "Memory Barrier Strategy": producers publish a payload, then store a sequence counter; consumers load the counter first, then read the payload; "without locks using atomic operations." There was pseudo-code with `StoreFence` and `LoadFence`. It read like a textbook lock-free queue.

It was not the code. `Enqueue` takes `b.mu.Lock()` as its first statement, and `Dequeue` does the same ([`ring/buffer.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/buffer.go), lines 53 and 114). The only lock-free read of the queue is `Len()`, which reads atomic head/tail counters so a sampler can see queue depth without blocking producers or consumers (line 155). That is a reasonable choice: for I/O-bound handlers the mutex is held for a slot write and an index bump, and as the README argues, dispatch cost is small next to handler work. But "lock-free" and "mutex with a lock-free depth read" are different machines. The docs audit commit [`e2c4599`](https://github.com/vianhanif/go-task-orbit/commit/e2c4599f88ac4d00b6b6db8a82884eb6966a19b2) — one of nine overclaims that audit fixed — now describes what the code does: "The ring buffer uses a `sync.Mutex` for enqueue and dequeue operations, with atomic integers for lock-free `Len()` visibility."

Once the prose was corrected, the API had the same problem. Three decisions in the same file are less honest than their signatures suggest:

- **Capacity is rounded.** `New(capacity, policy)` rounds up to the next power of two so indexing can use `& mask` instead of `%` (`:26-27`, `:38`). Ask for 3 slots, get 4. The trick is real, and documented — but a caller sizing "at most three in flight" only discovers the larger budget by calling `Cap()`.
- **Dropped messages return success.** Under `DropNewest` and `DropOldest`, a full buffer returns `nil` (`:84-94`). The caller sees `nil` and moves on while the queue discards the message. A lossy policy is fine — a lossy policy that reports success is not.
- **Closed and full share one error.** `Enqueue` returns `ErrBufferFull` when the buffer is closed (`:56-57`), so callers cannot tell "try again later" from "this queue is gone." The pipeline's own shutdown path shows the cost: it calls `ringBuf.Close()`, then drains delayed messages from the timer wheel and feeds them back through `ringBuf.Enqueue` with the error ignored ([`ringq/ringq.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ringq/ringq.go#L190-L196), lines 190-196). Those messages are dropped at exactly the moment the shutdown was trying to save them.

None of this is exotic concurrency. It is the gap between what the code does and what its surfaces promise — prose in the docs, return values at the boundary.

## Final findings

- **Read the primitives, not the prose.** Any claim like "lock-free" is true only of the lines that call `sync.Mutex` and `atomic.*`. My audit rule became: every performance claim gets a line reference.
- **A dropped item must not look like a success.** `nil` on a dropped message, and `ErrBufferFull` on a closed queue, are contracts that lie to the caller. Make the loss visible, or pick the lossless policy.
- **Hidden capacity is still a contract.** Rounding 3 up to 4 for cheap indexing is a fine trade, as long as the API and docs make it visible. A bounded queue whose size, drop behavior, and liveness cannot be read off its API is a bug waiting for a busy day.

I still use go-task-orbit. The docs now match its code; the return-value fixes are next on the list.

## Sources

- [go-task-orbit — public repo](https://github.com/vianhanif/go-task-orbit) — [README (design notes, I/O-bound workload rationale)](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/README.md)
- [`ring/buffer.go` at `37afc4a`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/buffer.go) — `Enqueue`/`Dequeue` mutex (lines 53, 114), `Len()` atomic read (line 155), `DropNewest`/`DropOldest` returning `nil` (lines 84-94), closed returning `ErrBufferFull` (lines 56-57)
- [`ringq/ringq.go` at `37afc4a`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ringq/ringq.go#L190-L196) — `ringBuf.Close()` followed by the timer-wheel drain
- [Docs audit commit `e2c4599`](https://github.com/vianhanif/go-task-orbit/commit/e2c4599f88ac4d00b6b6db8a82884eb6966a19b2) — replaces the lock-free memory-barrier section with the mutex + atomic `Len()` description
- [Go `sync` package docs](https://pkg.go.dev/sync) — `Mutex`, `Cond`, `WaitGroup`
