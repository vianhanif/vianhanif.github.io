---
layout: page
title: "My Dotfiles Secret Guard Caught Only the Newest Copy of a Leaked Password"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
status: draft
---

# Medium Prep

## Content to Copy

I keep my dotfiles in a public GitHub repo and push them from a small sync script. This is a postmortem of a gap in its secret guard: the guard inspects each diff, and it stopped a password from entering a new commit — but the same password was already in the repo's history, and the fix that mattered was rotating it, not rewriting history.

My dotfiles drift sync refused to run. `env-sync.sh --push` scanned the would-be diff and aborted with `env-sync: ABORT — credential-looking line; nothing written`. A plaintext service password was sitting in a service config file, headed for a public GitHub repo.

That felt like safety. Then I asked when the leak actually started: the same value was committed on December 4 — three weeks before the abort. The guard was added December 15. It was never going to see a value committed eleven days before it existed. The password had been public the whole time, and the abort only announced the newest copy.

**The fix, compressed.** Swapped the value for a template placeholder and re-ran — five files synced, one skipped.

**The lesson that mattered.** The tree was clean; the old commit was not, and anyone with the repo could read the credential out of it. My reflex was a history rewrite. I rejected it: this repo is consumed downstream as a SHA-pinned clone, and rewriting breaks the pin the repo exists to guarantee.

So the honest follow-up is the unglamorous one: rotate the service password at the source and treat the leaked value as burned. The placeholder fixes the working tree; it does nothing for the copy already public — rotation is the only remediation that does.

## Final findings

- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S'<literal value>'` (or `git log -G '<regex>'`) over history for the same value — `-S` takes a literal string, not a pattern.
- Clean working tree, still-leaked secret. Deletion from the tip is not deletion from history — and neither makes the value useless; only rotation does.
- When a guard fires, the interesting question is not "what did it catch" but "why didn't it catch this sooner."
- Let the repo's contracts choose the remediation. A SHA-pin can make a rewrite more dangerous than the leak it removes.

Every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only sees forward is worth having — as long as I stop assuming it looks backward.

→ Full story: https://vianhanif.link/posts/the-secret-guard-aborted-my-push/

## Tags for Medium
postmortem, technical, infrastructure

## Publish Timing
→ Blog series: January 6, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
