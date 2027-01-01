---
title: "go-task-orbit's Ring Buffer: Design, Contracts, Trade-offs"
date: 2027-01-24
tags: [technical, infrastructure]
layout: post
permalink: /posts/go-task-orbit-ring-buffer-design/
image:
  path: /assets/img/go-task-orbit-ring-buffer-design.png
  alt: "Architecture diagram: transport poller → enqueue with overflow policies → bounded ring buffer → dequeue → workers, plus a timer wheel feeding delayed work"
---

`go-task-orbit` is a Go runtime for running background jobs. A transport (SQS, Pub/Sub, Redis, or in-memory) delivers messages. A ring buffer sits between the network poller and a fixed worker pool. It is a queue that reuses its slots, with a fixed maximum size. This post is about that buffer. It covers the architecture I am building, the contracts it exposes, and the reason for each choice. A short version of the design is in the README's [Implementation section](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/README.md#L30). The longer version is in [RING-BUFFER.md](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/RING-BUFFER.md).

![Architecture diagram: transport poller → enqueue with overflow policies → bounded power-of-two ring buffer → batch dequeue → worker pool, with a timer wheel feeding delayed work](/assets/img/go-task-orbit-ring-buffer-design.png)

## The problem: where the queue sits

The pipeline is:

```
Transport → Poller → Ring Buffer / Timer Wheel → Dispatcher → Idempotency → Worker Pool → Ack/Retry/DLQ
```

The transport owns durability and delivery. The ring buffer owns local scheduling. It must stay bounded, so memory does not grow with the backlog. It must work in batches, because one poll can hand over many messages at once. And it must state clearly what happens when producers outrun consumers.

Why not a Go channel? Channels give you one receiver per channel, and backpressure (pushing back on the sender) only by blocking. They also cannot read in batches without extra code on top. [RING-BUFFER.md:36](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/RING-BUFFER.md#L36) lays out that comparison.

## What I did: the architecture

The buffer is in [`ring/buffer.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/buffer.go). Overflow modes are in [`ring/policy.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/policy.go). The runtime wiring is in [`ringq/ringq.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ringq/ringq.go).

**Power-of-two capacity.** `New` rounds the requested size up with `nextPowerOfTwo` (`buffer.go:26-27`, `:38-51`). It stores `mask = capacity - 1`. Every slot access uses `head & mask` instead of modulo.

```go
func New(capacity int, policy OverflowPolicy) *Buffer {
	c := nextPowerOfTwo(capacity)
	b := &Buffer{
		items:    make([]interface{}, c),
		capacity: c,
		mask:     c - 1,
		policy:   policy,
	}
	b.cond = sync.NewCond(&b.mu)
	return b
}
```

*`ring/buffer.go:26-36`*

The trade-off is visible, not hidden. Ask for 3 slots and you get 4. `Cap()` reports the real budget (`:161-163`). I took a slightly larger allocation to make the hot path index cheaper.

**Explicit overflow policies.** `OverflowPolicy` has four values (`policy.go:6-11`):

```go
const (
	Block       OverflowPolicy = iota
	DropNewest
	DropOldest
	Reject
)
```

*`ring/policy.go:5-10`*

`Enqueue` (`buffer.go:52-101`) handles the non-full path. It writes a slot, bumps `head` and `count`, and signals. When the buffer is full, the policy decides:

```go
	switch b.policy {
	case Block:
		for b.count == b.capacity && !b.closed {
			b.cond.Wait()
		}
		if b.closed {
			return ErrBufferFull
		}
		b.items[b.head&b.mask] = item
		b.head++
		b.count++
		atomic.StoreInt64(&b._head, int64(b.head))
		b.cond.Signal()
		return nil
```

*`ring/buffer.go:69-82`*

The other three cases are short. `DropNewest` discards the incoming item (`:84-85`). `DropOldest` overwrites at `head`, advances `tail`, and sheds the oldest slot (`:87-94`). `Reject` returns `ErrBufferFull` (`:96-97`). The pipeline runs with `ring.Block` (`ringq.go:124`). So a slow consumer pushes back on the poller instead of silently losing work by default. The other modes exist for workloads where dropping is the intended behavior. The caller picks the policy at the boundary, not inside a handler.

**Mutex for structure, atomics for observation.** `Buffer` holds one `sync.Mutex` around enqueue and dequeue. It also has a `sync.Cond` for blocked producers (`buffer.go:11-22`):

```go
type Buffer struct {
	mu       sync.Mutex
	cond     *sync.Cond
	items    []interface{}
	head     int
	tail     int
	count    int
	capacity int
	mask     int
	policy   OverflowPolicy
	closed   bool
	_head    int64
	_tail    int64
}
```

*`ring/buffer.go:11-24`*

`head`/`tail` are the mutex-protected truth. `_head`/`_tail` are atomics, published after each slot and index change (`:64`, `:91-92`, `:125`, `:150`). They exist only so `Len()` can compute `head - tail` without the lock:

```go
func (b *Buffer) Len() int {
	head := atomic.LoadInt64(&b._head)
	tail := atomic.LoadInt64(&b._tail)
	return int(head - tail)
}
```

*`ring/buffer.go:155-159`*

That makes queue depth cheap to read for metrics and health checks, and it does not stall producers. I did not chase a lock-free ring. Handlers are I/O-bound. The mutex covers a slot write and an index bump. Simplicity with predictable behavior wins there. The docs-audit cleanup [`e2c4599`](https://github.com/vianhanif/go-task-orbit/commit/e2c4599f88ac4d00b6b6db8a82884eb6966a19b2) was partly about making the prose say exactly this: lock-minimized, not magic. If dispatch ever becomes the bottleneck, the lock-free multi-producer ring is the upgrade path, not the starting point.

**Batch dequeue.** `DequeueBatch(max)` (`buffer.go:130-153`) removes up to `max` items in one lock acquisition. It nils the cleared slots so the buffer does not keep references. Then it broadcasts to wake producers.

```go
	result := make([]interface{}, batchSize)
	for i := 0; i < batchSize; i++ {
		result[i] = b.items[b.tail&b.mask]
		b.items[b.tail&b.mask] = nil
		b.tail++
	}
	b.count -= batchSize
	atomic.StoreInt64(&b._tail, int64(b.tail))
	b.cond.Broadcast()
	return result
```

*`ring/buffer.go:143-152`*

The dispatcher takes 10 at a time in normal operation (`ringq.go:258`). It takes 100 at a time while draining on shutdown (`:249`). Batching amortizes the lock and reduces wakeups per message. Each batch stays short.

**Close.** `Close()` sets `closed` and broadcasts (`buffer.go:165-170`). A blocked producer wakes and returns `ErrBufferFull`. `Enqueue` also checks `closed` first:

```go
func (b *Buffer) Enqueue(item interface{}) error {
	b.mu.Lock()
	defer b.mu.Unlock()

	if b.closed {
		return ErrBufferFull
	}
```

*`ring/buffer.go:52-58`*

One terminal error keeps the state machine small. But telling "full, retry later" apart from "closed, gone" is still on the API fix list. So are surfacing drops and reporting the rounded capacity directly.

**Delayed work is a separate queue.** Messages with `NotBefore > 0` do not enter the ring right away. The poller checks that field and passes the message to the timer wheel:

```go
			if m.NotBefore > 0 {
				r.timerWheel.Insert(m, m.NotBefore)
			} else {
				r.ringBuf.Enqueue(m)
			}
```

*`ringq/ringq.go:214-218`*

The wheel (`internal/timerwheel/wheel.go`) is a map from a unix-second tick to slots (`:16-20`, `:28-39`), on a one-second ticker (`:9`, `:41-47`). Expired batches flow through `runTimer` into `Enqueue` (`ringq.go:224-241`). I chose a map-backed hashed wheel over a fixed slot array. A fixed wheel wraps and caps the maximum delay. The map supports any delay, with memory proportional to pending messages ([changelog](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/changelog/20260531-IO-359-eta-delayed-task-enqueue.md)). The timer integration landed in [`479ec09`](https://github.com/vianhanif/go-task-orbit/commit/479ec09). Nanosecond-precision expiry fixed premature firing in [`20b31be`](https://github.com/vianhanif/go-task-orbit/commit/20b31be). [`7ccfe45`](https://github.com/vianhanif/go-task-orbit/commit/7ccfe45) made local retries respect the backoff delay. Local `Retry` re-enters the ring directly (`ringq.go:331`). `RetryWithDelay` goes back through the transport, so the delay and redelivery stay with the durable layer.

**Shutdown is part of the queue design.** `Run` (`ringq.go:108-202`) stops in a deliberate order. It cancels the dispatcher and waits (`:178-179`). It stops the timer and waits (`:181-182`). Then it shuts the rest down:

```go
	transport.Close()
	pollerWg.Wait()

	pool.StopDispatching()
	pool.Wait()

	ringBuf.Close()

	for _, item := range tw.Drain() {
		if msg, ok := item.(Message); ok {
			ringBuf.Enqueue(msg)
		}
	}
```

*`ringq/ringq.go:184-196`*

The intent is sources before sinks: stop new arrivals, finish accepted work, then release the queue. The current ordering closes the ring *before* that timer-wheel drain. So late delayed messages hit a closed buffer. The drain/close order is the first thing to tighten when the queue API changes land.

## Final findings

- **Bound the queue, not just the workers.** A fixed capacity chosen at creation makes latency, memory, and backpressure predictable. Every later feature (batching, paging, drain) builds on that bound.
- **Put overflow policy in the queue's API.** Block, drop-newest, drop-oldest, and reject are four different product decisions. Make them explicit at `New` instead of letting each caller invent one.
- **Claim the optimization you actually implement.** A short mutex plus a lock-free `Len()` is the honest label. Save lock-free structures for the day a profile asks for them.
- **Give each timing problem its own structure.** Ready work lives in the ring. Future work lives in the timer wheel. Mixing delays into the ring would make capacity a function of time.
- **Shutdown order is a contract.** "Drain the timer into the ring" only works while the ring is still open. The error types and ordering around close deserve the same care as the happy path.

The queue design is stable. The boundary details are still evolving: distinct closed/full errors, visible drops, and explicit drain ordering.

## Sources

- [go-task-orbit — public repo](https://github.com/vianhanif/go-task-orbit) at commit [`37afc4a`](https://github.com/vianhanif/go-task-orbit/commit/37afc4a1e2102b3acc15995a9963ae3486cfcab3)
- [`ring/buffer.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/buffer.go) — `New`/rounding (`:26-27`, `:38-51`), `Enqueue` and overflow switch (`:52-101`), `DequeueBatch` (`:130-153`), `Len()` atomic read (`:155-158`), `Close` (`:165-170`)
- [`ring/policy.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ring/policy.go) — overflow policy values (`:6-11`)
- [`ringq/ringq.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/ringq/ringq.go) — `ring.New(..., ring.Block)` (`:124`), poller `NotBefore` branch (`:214-218`), `runTimer` (`:224-241`), dispatcher batches (`:249`, `:258`), `Run` shutdown order (`:108-202`, drain at `:184-196`)
- [`internal/timerwheel/wheel.go`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/internal/timerwheel/wheel.go) — tick interval (`:9`), map buckets (`:16-20`, `:28-39`), `Start` (`:41-47`)
- [`RING-BUFFER.md`](https://github.com/vianhanif/go-task-orbit/blob/37afc4a1e2102b3acc15995a9963ae3486cfcab3/RING-BUFFER.md) — channel comparison (`:36`), synchronization rationale (`:100-108`)
- Commits: [`e2c4599`](https://github.com/vianhanif/go-task-orbit/commit/e2c4599f88ac4d00b6b6db8a82884eb6966a19b2) (docs audit), [`479ec09`](https://github.com/vianhanif/go-task-orbit/commit/479ec09) (timer wheel + backoff), [`20b31be`](https://github.com/vianhanif/go-task-orbit/commit/20b31be) (expiry precision), [`7ccfe45`](https://github.com/vianhanif/go-task-orbit/commit/7ccfe45) (retry backoff delay)
- [Go `sync` package docs](https://pkg.go.dev/sync) — `Mutex`, `Cond`, `WaitGroup`
