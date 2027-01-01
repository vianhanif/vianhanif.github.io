---
title: "A Secret Guard That Only Sees Today's Diff: Checking Git History for Old Leaks"
date: 2027-01-06
tags: [postmortem, technical, infrastructure]
layout: post
image:
  path: /assets/img/the-secret-guard-aborted-my-push.png
  alt: "Title card: A Secret Guard That Only Sees Today's Diff: Checking Git History for Old Leaks"
---

I keep my personal machine configuration (dotfiles) in a Git repository so I can reuse it across machines. A small sync script pushes changes, and a secret guard inspects each diff before anything lands. That guard recently did its job — and in doing so, pointed at a deeper lesson about what a diff-only safety check can and cannot catch.

## The Guard Saw Today's Diff

On December 26, 2026 my `env-sync.sh --push` aborted with `env-sync: ABORT — credential-looking line; nothing written`. The guard had scanned the would-be diff and found a plaintext service password headed for the repository.

That is the outcome you want from a boundary check: the new change never landed. The working-tree fix was quick — I swapped the value for a template placeholder, marking `service.json` as a template so the sync stores the marker instead of the live config, and re-ran. Five files synced, `service.json` skipped.

Then I asked the question the guard is not designed to answer: when did this value actually enter the repository? It was committed on December 4 — three weeks before the abort. The guard was added December 15. It was never going to see a value committed eleven days before it existed. The abort announced the newest copy, not the first.

## A Diff-Only Guard Is a Boundary Check

An aborted push is not proof that a secret is new. A guard that inspects only the diff is a boundary check, not a history check: it guards the door, not the archive. When one fires, check history for the same value — `git log -S'<literal value>'` matches a literal string, while `git log -G '<regex>'` takes a regex; passing a regex to `-S` silently matches nothing. That search tells you whether you caught the first copy or the fourth.

That distinction changed the response. The working tree was clean, but the old commit was not — the value was still readable from the repository's past.

## Let the Repo's Constraints Choose the Fix

The reflex answer is to rewrite history and erase the old commit. I rejected it, and not on principle. This repository is consumed downstream as a SHA-pinned clone, and its purpose includes reproducible rollback. Rewriting history breaks the pin, which breaks the contract the repo exists to keep. The cost would have been worse than the leak.

So the remediation followed the constraint: keep history intact, treat the exposed value as burned, and rotate the service password at the source. The placeholder cleans the working tree; it does nothing for a copy already recorded — only rotation makes the old value useless. The repository is private now, the working tree holds the placeholder, and my live config uses a different credential.

**Finding**: the instinct to rewrite history is usually right about severity and usually wrong about cost. Here the constraint inverted the answer — history had to stay, and the secret had to die a different way. You do not get to pick the response from severity alone; you pick it from what the repo is contractually required to keep.

## Final findings

- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S'<literal value>'` (or `git log -G '<regex>'`) — `-S` takes a literal string, not a pattern — to learn whether it stopped the first copy or a later one.
- Clean tip, historical copy. Deletion from the tip is not deletion from history — and neither makes the value useless; only rotation does.
- When a guard fires, the interesting question is not "what did it catch" but "why didn't it catch this sooner." Age of the leak beats cleverness of the guard.
- Let the repo's contracts choose the remediation. A SHA-pin can make a rewrite more dangerous than the leak it removes.

The habit I am keeping: every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only sees forward is worth having — as long as I stop assuming it looks backward. The guard did its job on today's change; the history check is the habit it taught me to add.

## Sources

- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
