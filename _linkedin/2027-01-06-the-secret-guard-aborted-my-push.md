---
layout: page
title: "My Dotfiles Secret Guard Caught Only the Newest Copy of a Leaked Password"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
medium_post: https://medium.com/@vianhanif/the-secret-guard-aborted-my-push
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My public dotfiles repo syncs through a small script with a secret guard that scans each diff before pushing. It aborted with "credential-looking line; nothing written" — the guard caught a plaintext password in the diff. Good.

Then I checked when it actually leaked: the same value was committed on December 4 — three weeks earlier. The guard was added December 15. It was never going to see a value committed before it existed.

The guard didn't catch the leak. It caught the newest copy of one.

Field notes:
- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S'<literal value>'` (or `git log -G '<regex>'`) — `-S` takes a literal string, not a pattern.
- Clean working tree, still-leaked secret. Only rotation makes the value useless; the old commit stays readable either way.
- My reflex was a history rewrite. I rejected it — a downstream repo SHA-pins this one, and rewriting breaks that contract. The constraint chose the response, not the severity.
- So the only real follow-up is rotation at the source — the placeholder fixes the tree, never the copy already public.

Your guard sees tomorrow's diff. History keeps last month's leak.

#Security #DevOps #Dotfiles #Postmortem #TechNotes

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/the-secret-guard-aborted-my-push

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/the-secret-guard-aborted-my-push"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
