---
layout: page
title: "9router: The 60-Second Timeout That Was Two 30-Second Attempts"
date: 2027-01-15
linked_posts:
  - /posts/the-60-second-timeout-that-was-two-30-second-attempts/
blog_post: https://vianhanif.link/posts/the-60-second-timeout-that-was-two-30-second-attempts/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My 9router API — a self-hosted proxy that routes requests across several AI providers — kept failing at the 60-second mark. Each failure was a person waiting a full minute for nothing. The logs even gave me a tidy label for it: a time-to-first-token timeout. I checked the config, found a timeout ceiling below 60 seconds, and assumed I just needed to tune that number.

Wrong on both counts. There was no single 60-second timeout. The system waited 30 seconds, gave up, then tried the exact same request again for another 30 seconds before it would even consider asking a different provider.

The retry logic treated nearly every error as worth retrying, including one that could never succeed on a second try: a slow model that hadn't started answering. For the same request and the same model, the outcome is predictable. Retrying just burned another 30 seconds while faster providers sat there unused, ready to answer in seconds.

The fix was one condition: don't retry that specific timeout, keep retrying the errors that really are temporary. A test that once expected two attempts now expects one. The fix shipped and the service came back healthy; next I'll watch whether these requests now move to a working provider after the first 30 seconds instead of the second.

Why it mattered: those requests were people waiting over a minute for an answer that could have arrived in seconds. The rules I'm taking forward:
- The wait you see may be several attempts added together, not one setting. Count them before tuning.
- A retry and a fallback share the same time budget. A useless retry steals the turn of the option that would have worked.
- Some failures are predictable, not random. Only retry what a second try can actually fix.
- Wait time multiplies: making one attempt longer makes the worst case longer too.
- Look at when and where failures cluster before picking a fix. A pattern told me more than any single error.

Only retry what a second attempt can actually fix.

#9router #SystemDesign #Observability #Debugging #TechNotes

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/the-60-second-timeout-that-was-two-30-second-attempts/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/the-60-second-timeout-that-was-two-30-second-attempts/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
