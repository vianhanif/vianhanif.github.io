---
layout: page
title: "9router: A 60-Second Timeout That Was Two Retried 30-Second Attempts"
date: 2027-01-15
linked_posts:
  - /posts/the-60-second-timeout-that-was-two-30-second-attempts/
status: draft
---

# Medium Prep

## Content to Copy

Requests to my 9router API — a self-hosted LLM proxy that fans model traffic out to a chain of upstream providers — were failing right around 60 seconds. This is a debugging write-up: what the timeout actually was, why the retry logic made it worse, and the one-condition fix. The logs handed me a clean label — `ttft_timeout`, a time-to-first-token timeout, on the `/v1/responses` endpoint — and I saw a time-to-first-token setting configured below 60 seconds. I assumed the ceiling was simply too tight.

Neither assumption held. Before changing any number I pulled a 48-hour log window and counted. A grep over the gateway's structured request logs showed `ttft_timeout` 40 times, 38 of them on `/v1/responses`. The failures clustered in short windows and landed almost all on `/v1/responses`, and every timeout I could attribute came from one combo — a route that tries several upstream models in order until one answers — sending very large prompts (up to roughly 855k characters of input) to slow upstream models.

That concentration pointed at one specific kind of request hitting a wall, not flaky internet. So I read the executor instead of the config. Each upstream call is wrapped in a timeout using `SUPERVISED_REQUEST_TIMEOUT_MS`, which defaults to 30 seconds. Then a retry check runs, and nearly every error except auth failures was treated as retryable.

The "60-second timeout" was never one 60-second timeout. It was 30 seconds, times two attempts, with the request-level error surfacing only after both expired. The value I had been about to tune was a different knob on a different path.

That retry was worse than useless. A time-to-first-token timeout means the upstream never produced a first byte inside the window. For a fixed model and a fixed payload, that failure is deterministic — retrying the same request against the same slow model just buys a second full window. And the combo router only falls back to the next model after the executor returns an error, so the retry was actively delaying the fallback that would have worked.

I weighed the alternatives before touching code. Raising the attempt timeout to 60 seconds might let a slow model finish (observed ~63s first byte), but the two-attempt worst case climbs to 120 seconds, and it still wouldn't fall back any sooner. Reordering the combo to put a faster model first was a manual data change that could drift. Only fail-fast attacked the actual defect.

The fix was one condition: mark `ttft_timeout` as non-retryable while leaving transient upstream errors retryable. The test that used to assert the request was attempted twice now asserts a single upstream call. It shipped in [PR #22](https://github.com/vianhanif/9router-api/pull/22) and was pinned into the deploy in [PR #68](https://github.com/vianhanif/9router-deploy/pull/68). The deploy went out with the pinned commit and the service came back healthy; the remaining check is whether these failures now surface as a fallback at the first 30-second window instead of the second.

The transferable lessons: the timeout you observe may be the sum of attempts, not a configured value — count attempts before tuning a knob. Retries and fallbacks share one latency budget, and a useless retry steals the next candidate's turn. Classify failures by determinism, not by "it's an error": timeouts can be deterministic too. Retry multipliers belong in worst-case math — raising one attempt window multiplies the total wait, not just one request. And bucket failures over time and group them by route before choosing a fix — a concentration on one route told me more than any single stack trace.

→ Full story: https://vianhanif.link/posts/the-60-second-timeout-that-was-two-30-second-attempts/

## Tags for Medium
9router, router, technical, postmortem

## Publish Timing
→ Blog: January 15, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [PR #22 — fail fast on ttft_timeout](https://github.com/vianhanif/9router-api/pull/22)
- [PR #68 — pin 9router-api to the fail-fast commit](https://github.com/vianhanif/9router-deploy/pull/68)
- [Fail fast on ttft_timeout — changelog](https://github.com/vianhanif/9router-api/blob/master/changelog/20261230-ROUTER-021-ttft-fail-fast.md)
- [Auto-retry guard — the original retry design (changelog)](https://github.com/vianhanif/9router-api/blob/master/changelog/20260814-ROUTER-001-auto-retry-guard.md)
- [9router-api repository](https://github.com/vianhanif/9router-api)
