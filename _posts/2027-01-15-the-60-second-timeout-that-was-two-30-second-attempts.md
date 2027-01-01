---
title: "9router: A 60-Second Timeout That Was Two Retried 30-Second Attempts"
date: 2027-01-15
tags: [9router, router, technical, postmortem]
layout: post
image:
  path: /assets/img/the-60-second-timeout-that-was-two-30-second-attempts.png
  alt: "Two stacked time segments handing off to a brighter fallback path"
---

**Problem**

Requests to my 9router API — a self-hosted LLM proxy that fans model traffic out to a chain of upstream providers — kept failing right around the 60-second mark. Each failure was a user waiting a full minute for nothing, when a faster upstream model could have answered in seconds. This is a debugging write-up: what the timeout actually was, why the retry logic made it worse, and the one-condition fix. The logs gave me a tidy label — `ttft_timeout`, a time-to-first-token timeout, on the `/v1/responses` endpoint. I checked the config, saw a time-to-first-token ceiling configured below 60 seconds, and did what I usually do — assumed the ceiling was the thing I needed to tune.

It wasn't. Before changing a number I pulled a 48-hour log window and counted. A grep over the gateway's structured request logs showed `ttft_timeout` 40 times, 38 of them on `/v1/responses`. The failures clustered in short windows and landed almost all on `/v1/responses`, and every timeout I could attribute came from one combo — a route that tries several upstream models in order until one answers — sending very large prompts, up to roughly 855k characters of input, to slow upstream models.

That concentration pointed at one specific kind of request hitting a wall, not flaky internet.

**What I did**

I read the executor instead of the config. The supervised executor wraps each upstream call in `executeWithTimeout`, using `SUPERVISED_REQUEST_TIMEOUT_MS`, which defaults to 30 seconds. Then it checks `isRetryableError` and, for anything that isn't an auth failure, tries again.

So the "60-second timeout" was never one 60-second timeout. It was 30 seconds, times two attempts. The request-level error surfaced only after both attempts expired. The configured TTFT value I'd been staring at was a different knob on a different path.

That retry was worse than useless. A TTFT timeout means the upstream never produced a first byte within the window. For a given model and a given payload, a slow first token is deterministic — retrying the same request against the same slow model just buys a second full timeout window. Worse, the combo router only falls back to the next model after the executor returns an error, so the retry was actively delaying the fallback that would have answered in seconds.

I weighed the alternatives before touching code. Raising the attempt timeout to 60 seconds might let a slow model finish (observed ~63s first byte), but the two-attempt worst case climbs to 120 seconds, and it still wouldn't fall back any sooner. Reordering the combo to put a faster model first was a manual data change that could drift. Only fail-fast attacked the actual defect.

The fix was one condition: classify `ttft_timeout` as non-retryable. Transient upstream errors still retry; a deterministic timeout fails fast so the combo router can move to the next candidate immediately. The test that used to assert "attempted twice" now asserts a single upstream call. It shipped as [PR #22](https://github.com/vianhanif/9router-api/pull/22) and was pinned into the deploy in [PR #68](https://github.com/vianhanif/9router-deploy/pull/68). The deploy went out with the pinned commit and the service came back healthy; the remaining check is whether these failures now surface as a fallback at the first 30-second window instead of the second.

**Final findings**

1. The timeout you observe may be the sum of attempts, not a configured value. Count attempts before tuning a knob.
2. Retries and fallbacks share one latency budget. Retrying a deterministic failure steals the next candidate's turn.
3. Classify failures by determinism, not by "it's an error". A timeout can be deterministic (slow model, huge input) or transient (a network blip). Only retry the transient kind.
4. Retry multipliers belong in worst-case math: raising one attempt window multiplies the total wait, not just one request.
5. Bucket failures over time and group them by route before choosing a fix. A concentration on one route told me more than any single stack trace.

**Sources**

- [PR #22 — fail fast on ttft_timeout so the combo router falls back immediately](https://github.com/vianhanif/9router-api/pull/22)
- [PR #68 — pin 9router-api to the fail-fast commit](https://github.com/vianhanif/9router-deploy/pull/68)
- [Fail fast on ttft_timeout — changelog](https://github.com/vianhanif/9router-api/blob/master/changelog/20261230-ROUTER-021-ttft-fail-fast.md)
- [Auto-retry guard — the original retry design (changelog)](https://github.com/vianhanif/9router-api/blob/master/changelog/20260814-ROUTER-001-auto-retry-guard.md)
- [9router-api repository](https://github.com/vianhanif/9router-api)
