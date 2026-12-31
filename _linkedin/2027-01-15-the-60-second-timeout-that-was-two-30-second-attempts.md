---
layout: page
title: "9router: A 60-Second Timeout That Was Two Retried 30-Second Attempts"
date: 2027-01-15
linked_posts:
  - /posts/the-60-second-timeout-that-was-two-30-second-attempts/
medium_post: https://medium.com/@vianhanif/the-60-second-timeout-that-was-two-30-second-attempts
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My 9router API — a self-hosted LLM proxy that routes requests across upstream providers — kept failing at the 60-second mark. The logs even gave me a tidy label for it: a time-to-first-token timeout. I checked the config, found a timeout ceiling below 60s, and assumed I just needed to tune that number.

Wrong on both counts. There was no single 60-second timeout. It was a 30-second timeout followed by a retry — two full windows before the fallback could even try.

The executor treated every error except auth failures as retryable, including a slow upstream that never produced a first byte. For a given model and a given payload, that kind of timeout is deterministic. Retrying re-sent the same request to the same slow model and burned another full window. Meanwhile the combo router sat there waiting, ready to fall back to a model that would have answered in seconds.

The fix was one condition: mark that timeout non-retryable, keep retrying the genuinely transient errors. The test went from "attempted twice" to "attempted once." The deploy went out and the service came back healthy; the check now is whether these failures surface as a fallback at the first 30-second window instead of the second.

Field notes:
- The timeout you observe may be the sum of attempts, not a configured value. Count attempts before tuning a knob.
- Retries and fallbacks share one latency budget. A useless retry steals the next candidate's turn.
- Classify failures by determinism, not by "it's an error." Timeouts can be deterministic too.
- Retry multipliers belong in worst-case math: raising one attempt window multiplies the total wait, not just one request.
- Bucket failures over time and group them by route before choosing a fix. A concentration on one route told me more than any stack trace.

Only retry what a second attempt can actually fix.

#9router #SystemDesign #Observability #Debugging #TechNotes

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/the-60-second-timeout-that-was-two-30-second-attempts

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/the-60-second-timeout-that-was-two-30-second-attempts"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
