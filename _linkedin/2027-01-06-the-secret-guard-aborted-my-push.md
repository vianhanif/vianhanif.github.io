---
layout: page
title: "A Secret Guard That Only Sees Today's Diff: Checking Git History for Old Leaks"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
blog_post: https://vianhanif.link/posts/the-secret-guard-aborted-my-push/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I keep my personal setup files (dotfiles) in a repository so I can reuse them across machines. A small script syncs them, and before each push a safety check scans what is about to be saved for anything that looks like a password.

Recently the check did its job: it stopped a push because a real password was written in a file. I replaced it with a blank placeholder and moved on. Then I asked the question the check can't answer: how long had that password been in the project's history? It had been saved there weeks earlier, before the check existed. The check caught the newest copy, not the first.

That gap is the lesson. A check that only looks at new changes is a gate, not a memory. When one fires, look back through history to learn how far the problem goes. And pick the fix from the project's real constraints: rewriting history is the usual instinct, but another project relied on a fixed snapshot of this one, so rewriting would have broken that promise. The right fix was keeping history intact and changing the leaked password at its source.

The outcome is clean: the file holds a placeholder, the repository is private, and the old value is no longer in use. The guard worked on today's change — and taught me to add a history check to the habit.

#Security #DevOps #Dotfiles #Postmortem #TechNotes

---

# Comment (First Comment)

Full story → https://medium.com/@vianhanif/the-secret-guard-aborted-my-push

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://medium.com/@vianhanif/the-secret-guard-aborted-my-push"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
