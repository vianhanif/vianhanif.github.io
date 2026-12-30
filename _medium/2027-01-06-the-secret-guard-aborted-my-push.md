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

My dotfiles drift sync refused to run. `env-sync.sh --push` scanned the would-be diff and aborted with `env-sync: ABORT — credential-looking line; nothing written`. A plaintext `"password"` was sitting in an OpenCode service config file — the password guarding my service endpoint — headed for a public GitHub repo.

That was the guard working. The worse problem sat one line deeper: the same value was already committed on December 4 (December 3 UTC) — three weeks before the push. The guard had been added December 15. It was never going to see a secret from the old commits.

So the leak wasn't new. It had been public for weeks, and the guard catching that day's diff felt like safety while doing nothing about the copy already in history.

**The leak in the diff.** Problem: the sync refused because the diff contained a plaintext password. What I did: replaced the value with `{% raw %}{{OPENCODE_SERVICE_PASSWORD}}{% endraw %}` and added the same placeholder to `secrets.zsh.example`, the tracked template for the shell env file. The marker makes `is_template()` treat the file as a template, so future syncs skip it and capture the placeholder, not the secret. Finding: a guard that inspects only the current diff catches new leaks and misses old ones.

**The leak in history.** Problem: scrubbing the tree leaves the old value readable in an earlier commit. What I did: considered a history rewrite and rejected it — a downstream repo consumes this one as a SHA-pinned clone (`ENV_REPO_SHA`), and rewriting breaks that contract. Finding: the real fix is rotation at the source. Treat the leaked value as burned; the old commit stays reachable, so the value has to be useless. That follow-up is still pending as of 2026-12-30.

## Final findings

- A secret guard that only inspects the diff is a boundary check, not a history check.
- Scrubbing the working tree is not the same as removing a secret. Only rotation makes a leaked value useless.
- Point the sync at a placeholder, never the live value — then it stores a marker instead of a secret.
- A SHA-pin contract can make history rewrite worse than rotation.

The thing I keep relearning: security tooling tells you about the leak it can see. The one already in history is invisible until you go looking for it.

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

