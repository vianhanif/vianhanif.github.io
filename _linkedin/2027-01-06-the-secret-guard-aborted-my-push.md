---
layout: page
title: "The Secret Guard Aborted My Push. The Password Was Already Committed."
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
medium_post: https://medium.com/@vianhanif/the-secret-guard-aborted-my-push
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My dotfiles sync aborted with "credential-looking line; nothing written." The guard caught a plaintext password in the diff. Good.

Then I checked history: the same password was already committed on December 4 (December 3 UTC) — three weeks earlier, before the guard existed. In a public repo.

The problem it caught wasn't the leak. It was the newest copy of a leak that was already live.

Field notes:
- A secret guard that only inspects the diff is a boundary check, not a history check.
- Scrubbing the working tree to a template marker makes the repo clean and leaves the old value in history.
- I couldn't rewrite history — a downstream repo SHA-pins this one, and rewriting breaks that contract.
- So the real fix is rotation at the source. The leaked value has to be treated as burned; the follow-up is still pending (as of 2026-12-30).

The template marker is the part that keeps working: future syncs skip the file instead of capturing the secret back.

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
