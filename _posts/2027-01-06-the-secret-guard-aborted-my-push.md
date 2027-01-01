---
title: "My Dotfiles Secret Guard Only Saw Today's Diff: Checking Git History for Old Leaks"
date: 2027-01-06
tags: [postmortem, technical, infrastructure]
layout: post
image:
  path: /assets/img/the-secret-guard-aborted-my-push.png
  alt: "Title card: My Dotfiles Secret Guard Only Saw Today's Diff"
---

I keep my personal machine configuration — my dotfiles — in a Git repository so I can reuse it across machines. A small sync script, `env-sync.sh`, pushes the changes, and before anything lands a secret guard scans the diff for credential-looking lines.

On December 26, 2026 that guard did its job and stopped a push. The part worth writing down is what it could not tell me: the password it blocked had been committed three weeks earlier, before the guard existed. What follows is the abort, the history check, and why the obvious fix was wrong.

## Problem 1: the guard saw today's diff

`env-sync.sh --push` aborted with `env-sync: ABORT — credential-looking line; nothing written`. The guard had scanned the would-be diff and found a plaintext service password — the credential for my local OpenCode service endpoint — in `service.json`, headed for the repository.

That is the outcome you want from a boundary check: the new change never landed.

**What I did.** Replaced the value with the placeholder `{{OPENCODE_SERVICE_PASSWORD}}`, added the same placeholder to `secrets.zsh.example`, and re-ran. The `{{…}}` marker isn't cosmetic: the sync's `is_template()` treats the file as a template, so the push skips it instead of capturing the live config. Five files synced; `service.json` skipped.

**Finding.** A placeholder is a routing rule, not a cleanup. It changes what the next sync captures; it does nothing for a copy already recorded.

## Problem 2: a guard is not a history check

Then the question the guard is not designed to answer: when did this value actually enter the repository? It was committed on December 4 — three weeks before the abort, and eleven days before the guard was added on December 15. The guard was never going to see a value committed before it existed. The abort announced the newest copy, not the first.

**What I did.** Searched history for the value. `git log -S'<literal value>'` takes a literal string — hand it a regex and it searches for that literal text, usually finding nothing; `git log -G '<regex>'` is the pattern form. That search showed the guard had stopped a later copy, not the first.

**Finding.** An aborted push is not proof that a secret is new. A guard that inspects only the diff is a boundary check, not a history check: it guards the door, not the archive.

## Problem 3: the reflex fix would have broken the repo

The working tree was clean; the old commit was not — the value was still in the repository's history.

The reflex answer is to rewrite history and erase the old commit. I rejected it, and not on principle. This repository is consumed downstream as a SHA-pinned clone — SHA meaning commit hash: a downstream consumer checks out one fixed commit, not a moving branch — and its purpose includes reproducible rollback. A rewrite changes every hash after the edit, breaking the pin and the contract the repo exists to keep. The cost would have been worse than the leak.

**What I did.** Kept history intact and treated the exposed value as burned. The repository is private now and the working tree holds the placeholder — but neither retires the old value; only rotating the service password at the source does.

**Finding.** The instinct to rewrite history is usually right about severity and usually wrong about cost. Here the constraint inverted the answer: history had to stay, and the secret had to die a different way. You pick the response from what the repo is contractually required to keep, not from severity alone.

## Final findings

- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S'<literal value>'` (or `git log -G '<regex>'`) to learn whether it stopped the first copy or a later one.
- Clean tip, historical copy. Deletion from the tip is not deletion from history — and neither makes the value useless; only rotation does.
- When a guard fires, the interesting question is not "what did it catch" but "why didn't it catch this sooner." Age of the leak beats cleverness of the guard.
- Let the repo's contracts choose the remediation. A SHA-pin can make a rewrite more dangerous than the leak it removes.
- A template marker is only a routing rule: it decides what the next sync captures, not what the last one already stored.

The habit I am keeping: every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only sees forward is worth having — as long as I stop assuming it looks backward.

## Sources

- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [git-log docs — pickaxe search with `-S` and `-G`](https://git-scm.com/docs/git-log#Documentation/git-log.txt--Sltstringgt)
