---
layout: page
title: "A Secret Guard That Only Sees Today's Diff: Checking Git History for Old Leaks"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
status: draft
---

# Medium Prep

## Content to Copy

I keep my personal setup files (dotfiles) in a repository so I can reuse them across machines. A small script syncs them, and before each push a safety check scans the changes for anything that looks like a password.

Recently the check did its job: a real password was written into a file, and it stopped the push before that file went out. I replaced the password with a blank placeholder and ran the update again. That handled the new change.

Then I asked the question the check isn't designed to answer: how long had this password been in the project's history? It had been saved weeks earlier, before the safety check existed. The check could only see new changes; it caught the newest copy, not the first one.

**The lesson.** A check that looks only at what is new is a gate, not a memory. When it fires, it's worth looking back through the project's history to learn how far the problem goes. And the right fix comes from the project's real constraints, not from panic: my instinct was to rewrite history and erase the old copy, but another project relies on a fixed snapshot of this one, so changing history would break that promise. Rewriting would have cost more than it fixed.

**The resolution.** I kept the history intact, treated the old value as no longer safe, and changed the password at its source. The placeholder cleans the file; changing the password is what makes the old copy useless. The repository is private now, and my live setup no longer uses that value.

## Final findings

- A check that only looks at new changes is a gate, not a memory. When it stops you, check how far back the problem really goes.
- Cleaning the latest version is not cleaning history. Only changing the leaked password makes the old copy useless.
- When a check fires, the useful question is not "what did it catch" but "why didn't it catch this sooner."
- Let real constraints choose the fix. A dependency on a fixed snapshot can make rewriting history more dangerous than the leak it removes.

Every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only looks forward is worth having — as long as I stop assuming it looks back.

→ Full story: https://vianhanif.link/posts/the-secret-guard-aborted-my-push/

## Tags for Medium
postmortem, technical, infrastructure

## Publish Timing
→ Blog series: January 6, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
