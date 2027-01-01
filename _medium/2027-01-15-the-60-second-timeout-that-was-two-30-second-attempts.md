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

Requests to my 9router API — a self-hosted proxy that routes requests across several AI providers — kept failing right around the 60-second mark. Each failure was a person waiting a full minute for nothing. This is a debugging write-up: what the timeout actually was, why the retry logic made it worse, and the one-condition fix. The logs handed me a tidy label — a time-to-first-token timeout — and I saw a setting configured below 60 seconds. I assumed the ceiling was simply too tight.

Neither assumption held. Before changing any number I pulled two days of logs and counted. The same timeout showed up dozens of times, almost all on one type of request, clustered in short bursts. Every failure I could trace came from one route in the system — a path that tries several AI providers in order until one answers — sending unusually large requests to slow models.

That pattern pointed at one specific kind of request hitting a wall, not flaky internet. So I read the code instead of the config. Each call to an AI provider was wrapped in a timeout that defaults to 30 seconds. Then a retry check ran, and nearly every error except a login failure was treated as worth retrying.

The "60-second timeout" was never one 60-second timeout. It was 30 seconds, times two attempts, with the error surfacing only after both expired. The setting I had been about to tune was a different knob on a different path.

That retry was worse than useless. A time-to-first-token timeout means the provider never started answering within the window. For the same request and the same model, that failure is predictable — retrying just bought a second full wait. And the system only moves to the next provider after an attempt fails, so the retry was actively delaying the fallback that would have worked.

I weighed the alternatives before touching code. Raising the wait to 60 seconds might let a slow model finish — one eventual success was seen just past the minute mark — but then the worst case becomes two full minutes, and it still wouldn't move to another provider any sooner. Reordering the route to try a faster model first was a manual data change that could drift. Only stopping the useless retry attacked the real problem.

The fix was one condition: don't retry that specific timeout, while still retrying errors that really are temporary. A test that used to expect two attempts now expects one. It shipped in [PR #22](https://github.com/vianhanif/9router-api/pull/22) and was pinned into the deploy in [PR #68](https://github.com/vianhanif/9router-deploy/pull/68). The deploy went out and the service came back healthy; the remaining check is whether these requests now move to a working provider after the first 30 seconds instead of the second.

The transferable lessons: the wait you see may be several attempts added together, not one configured value — count attempts before tuning a setting. Retries and fallbacks share the same time budget, and a useless retry steals the next option's turn. Classify failures by whether they're predictable, not just by whether they're errors — a timeout can be predictable. Time multipliers belong in worst-case math: making one attempt longer makes the total wait longer, not just one request. And look at when and where failures cluster before choosing a fix — a pattern told me more than any single error message.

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
- [PR #22 — stop retrying timeouts so the router falls back immediately](https://github.com/vianhanif/9router-api/pull/22)
- [PR #68 — pin 9router-api to the fail-fast commit](https://github.com/vianhanif/9router-deploy/pull/68)
- [Fail fast on timeouts — changelog](https://github.com/vianhanif/9router-api/blob/master/changelog/20261230-ROUTER-021-ttft-fail-fast.md)
- [Auto-retry guard — the original retry design (changelog)](https://github.com/vianhanif/9router-api/blob/master/changelog/20260814-ROUTER-001-auto-retry-guard.md)
- [9router-api repository](https://github.com/vianhanif/9router-api)
