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

I keep my personal setup files (dotfiles) in a public repository. A small script updates them, and before each push a safety check scans what is about to be saved for anything that looks like a password. It stopped me: a real password was written into a file and was about to become public. Good.

Then I checked how long it had actually been exposed. The same password had been saved in that public repository three weeks earlier — before the safety check existed. It was never going to catch a copy that predated it.

The check didn't catch the leak. It caught the newest copy of one.

What I took away:
- A check that only looks at what is new is a gate, not a memory. When it fires, ask how far back the problem really goes.
- Cleaning the latest version does not clean history. Only changing the leaked password makes the old copy useless.
- My instinct was to rewrite the project's history. I didn't — another project relies on a fixed snapshot of this one, and rewriting would break that promise. The cost, not the panic, chose the fix.
- So the real follow-up was changing the password at the source. The placeholder fixes the file; it never touches the copy already made public.

Your safety check sees tomorrow's change. History keeps last month's leak.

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
