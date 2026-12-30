---
layout: page
title: "The Secret Guard Aborted My Push. The Password Was Already Committed."
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
status: draft
---

# Medium Prep

## Content to Copy

My dotfiles drift sync refused to run. `env-sync.sh --push` scanned the would-be diff and aborted with `env-sync: ABORT — credential-looking line; nothing written`. A plaintext service password was sitting in an OpenCode config file, headed for a public GitHub repo.

That felt like safety. Then I asked when the leak actually started: the same value was committed on December 4 — three weeks before the abort. The guard was added December 15. It was never going to see a value committed eleven days before it existed. The password had been public the whole time, and the abort only announced the newest copy.

**The fix, compressed.** The working-tree fix was one line: swap the value for a placeholder, and mark the file as a template so the sync stores the marker instead of the live config. Re-run — five files synced, one skipped. That part is a string replacement and does not deserve a section.

**The lesson that mattered.** The tree was clean; the old commit was not, and anyone with the repo could read the credential out of it. My reflex was a history rewrite. I rejected it: this repo is consumed downstream as a SHA-pinned clone (`ENV_REPO_SHA`), and rewriting breaks the pin the repo exists to guarantee.

So the changelog got the honest follow-up instead: rotate the service password at the source and treat the leaked value as burned. Still pending as of 2026-12-30.

## Final findings

- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S` over history for the same pattern.
- Clean working tree, still-leaked secret. Deletion from the tip is not deletion from history, and neither makes the value useless — only rotation does.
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
- [env repo AGENTS.md — "Never commit secrets", SHA-pin contract](https://github.com/vianhanif/env/blob/master/AGENTS.md)
- [env-sync.sh — secret guard + `is_template()`](https://github.com/vianhanif/env/blob/master/bin/env-sync.sh)
- [changelog ENV-017 — scrub committed service password](https://github.com/vianhanif/env/blob/master/changelog/20261226-ENV-017-scrub-service-password.md)
