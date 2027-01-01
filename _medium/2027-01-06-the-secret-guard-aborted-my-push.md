---
layout: page
title: "My Dotfiles Secret Guard Only Saw Today's Diff: Checking Git History for Old Leaks"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
status: draft
---

# Medium Prep

## Content to Copy

I keep my personal setup files (dotfiles) in a Git repository so I can reuse them across machines. A small script syncs them, and before each push a safety check scans the changes for anything that looks like a password.

On December 26, 2026 that check stopped a push: a real service password was sitting in a config file, headed for the repository. I replaced it with a placeholder and ran the sync again. Five files synced, that one file skipped. The new change was handled.

Then I asked the question the check isn't designed to answer: how long had this password been in the project's history? It had been committed on December 4 — three weeks before the abort, and eleven days before the check itself existed. The check could only see new changes. It caught the newest copy, not the first.

**The lesson.** A check that looks only at what is new is a gate, not a memory. When it fires, look back through history to learn how far the problem goes — `git log -S'<literal value>'` searches for the literal string, `git log -G '<regex>'` takes a pattern. And let the project's real constraints choose the fix: my instinct was to rewrite history, but another project checks this one out at a fixed commit, so a rewrite would have broken that promise. Rewriting would have cost more than it fixed.

**The resolution.** I kept history intact and treated the old value as burned. Changing the password at its source is the remediation that actually retires it; the placeholder only cleans the working tree. The repository is private now, and the working tree holds the placeholder, but neither of those makes the recorded value safe.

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
- [git-log docs — pickaxe search with `-S` and `-G`](https://git-scm.com/docs/git-log#Documentation/git-log.txt--Sltstringgt)
