---
layout: page
title: "My Dotfiles Secret Guard Only Saw Today's Diff: Checking Git History for Old Leaks"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
blog_post: https://vianhanif.link/posts/the-secret-guard-aborted-my-push/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I keep my computer setup files (dotfiles) in a Git repository so I can reuse them on any machine. A small script syncs them, and before each push a safety check scans the changes for anything that looks like a password.

Last month the check did its job: it stopped a push because a real service password was sitting in a config file. I swapped it for a placeholder and moved on. Then I asked the question the check can't answer: how long had that password been in the project's history? It had been saved there weeks earlier, before the check existed. The check caught the newest copy, not the first.

That gap is the lesson. A check that only looks at new changes is a gate, not a memory. When one fires, look back through history to learn how far the problem goes.

And pick the fix from the project's real constraints. Rewriting history is the usual instinct, but another project checked out this one at a fixed commit, so a rewrite would have broken that promise. The right fix was leaving history alone and changing the leaked password at its source.

The placeholder cleans the file; it does nothing for the copy already recorded. The repository is private now, but only rotation retires the old value — so that is the step I owe the incident.

#Security #DevOps #Git #Postmortem #TechNotes

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/the-secret-guard-aborted-my-push/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/the-secret-guard-aborted-my-push/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
