---
title: "The Secret Guard Aborted My Push. The Password Was Already Committed."
date: 2027-01-06
tags: [postmortem, technical, infrastructure]
layout: post
image:
  path: /assets/img/the-secret-guard-aborted-my-push.png
  alt: "Title card: The Secret Guard Aborted My Push. The Password Was Already Committed."
---

## The Guard Caught the Second Copy

On December 26, 2026 my `env-sync.sh --push` aborted with `env-sync: ABORT — credential-looking line; nothing written`. The guard had scanned the would-be diff of my dotfiles repo and found a plaintext `"password"` in an OpenCode service config file — the password guarding my OpenCode service endpoint, headed for a public GitHub repo.

**Problem**: the drift sync refused to run because the diff contained a plaintext service password. That part was the guard working. The worse problem sat one line deeper: the same value was already committed on December 4 (December 3 UTC) — three weeks earlier, before the guard existed. The repo is public, so the credential had been sitting in plain sight on GitHub for weeks.

How it got there isn't mysterious: an early sync captured the live machine config straight back into the repo, `service.json` and its real password included. The secret guard came later. It was built to watch the diff, and the diff it watched arrived three weeks after the leak.

**What I did**: I replaced the value with `{% raw %}{{OPENCODE_SERVICE_PASSWORD}}{% endraw %}` and added the same placeholder to `secrets.zsh.example`, the tracked template for my shell env file. The `{% raw %}{{...}}{% endraw %}` marker isn't cosmetic — it makes `is_template()` treat the file as a template, so a future drift sync captures the placeholder, not the secret. Then I re-ran the push: the other five drifted files synced, `service.json` skipped.

**Finding**: a guard that inspects only the current diff catches new leaks and misses old ones. It aborted the push, which felt like safety, but it did nothing about the copy already in history.

## Scrubbing the Tree Isn't Scrubbing the History

**Problem**: the working-tree fix makes the repo clean but leaves the old value in that earlier commit. Anyone who knows the repo can read it and pull the credential out.

**What I did**: I checked the obvious fix — a history rewrite — and rejected it. My dotfiles repo is consumed by another repo as a SHA-pinned clone (`ENV_REPO_SHA`). Force-pushing or rewriting history breaks that contract and every rollback built on it. So the working tree got the placeholder and the changelog got the real follow-up: rotate the service password at its source and treat the leaked value as burned. I haven't finished that part yet — as of 2026-12-30 the changelog marks it as pending, plainly.

**Finding**: scrubbing the tree is not the same as removing a secret. Only rotation makes a leaked value useless, and a SHA-pin contract can make a history rewrite worse than rotation. The constraints decide the response, not the instinct.

## Final findings

- A secret guard that only inspects the diff is a boundary check, not a history check.
- Scrubbing the working tree is not removal. Rotation is the only fix that makes a leaked value useless.
- Point the sync at a placeholder, never the live value — then it stores a marker instead of a secret.
- After any secret guard fires, run `git log -S` over history for the same pattern. The guard only showed you that day's copy.

The thing I keep relearning: security tooling tells you about the leak it can see. The one already in history is invisible until you go looking for it.

## Sources

- [env repo AGENTS.md — "Never commit secrets", SHA-pin contract](https://github.com/vianhanif/env/blob/master/AGENTS.md)
- [env-sync.sh — secret guard + `is_template()`](https://github.com/vianhanif/env/blob/master/bin/env-sync.sh)
- [changelog ENV-017 — scrub committed service password](https://github.com/vianhanif/env/blob/master/changelog/20261226-ENV-017-scrub-service-password.md)
- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
