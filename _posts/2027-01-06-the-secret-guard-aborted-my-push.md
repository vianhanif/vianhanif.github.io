---
title: "My Dotfiles Secret Guard Caught Only the Newest Copy of a Leaked Password"
date: 2027-01-06
tags: [postmortem, technical, infrastructure]
layout: post
image:
  path: /assets/img/the-secret-guard-aborted-my-push.png
  alt: "Title card: My Dotfiles Secret Guard Caught Only the Newest Copy of a Leaked Password"
---

I keep my dotfiles in a public GitHub repo so I can reuse my setup on any machine. A small sync script pushes them, and a secret guard inspects each diff before anything lands. This is a postmortem of the gap that guard left: it stopped a live service password from entering a new commit, but the same password was already sitting in the repo's history — readable by anyone. The fix that mattered was rotating it, not rewriting history.

## The Guard Saw Today's Diff

On December 26, 2026 my `env-sync.sh --push` aborted with `env-sync: ABORT — credential-looking line; nothing written`. The guard had scanned the would-be diff of my dotfiles repo and found a plaintext service password headed for a public GitHub repo.

That felt like safety. Then I asked the question I should have asked before trusting it: when did this actually leak? The same value was committed on December 4 — three weeks before the abort. The guard was added December 15. It was never going to see a value committed eleven days before it existed. The password had been public the entire time, and the abort only announced the newest copy.

## The Quick Fix

The boring part is the point: I swapped the value for a template placeholder — marking the file as a template so the sync stores the marker instead of the live config — and re-ran. Five files synced, `service.json` skipped. That cleans what is about to be published; it does not touch what is already published.

## The Part That Mattered

The lesson worth the words sits in what I *almost* did. The tree was clean; the old commit was not, and anyone with the repo could read the credential out of it. My reflex was a history rewrite — the standard answer, the one every guide opens with.

I rejected it, and not on principle. This repo is consumed downstream as a SHA-pinned clone, and its whole point is reproducible rollback. Rewriting history breaks the pin, which breaks the thing the repo exists to guarantee. The cost would have been worse than the leak: I would have traded one problem for a worse one and called it a fix.

So the honest follow-up is the unglamorous one: rotate the service password at the source and treat the leaked value as burned. The placeholder fixes the working tree; it does nothing for the copy already public — rotation is the only remediation that does.

**Finding**: the instinct to rewrite history is usually right about severity and usually wrong about cost. Here the constraint inverted the answer — history had to stay, and the secret had to die a different way. You do not get to pick the response from severity alone; you pick it from what the repo is contractually required to keep.

## Final findings

- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S'<literal value>'` (or `git log -G '<regex>'`) — `-S` takes a literal string, so a regex passed to it is not a pattern match — and it is telling you about today, not about last month.
- Clean working tree, still-leaked secret. Deletion from the tip is not deletion from history — and neither makes the value useless; only rotation does.
- When a guard fires, the interesting question is not "what did it catch" but "why didn't it catch this sooner." Age of the leak beats cleverness of the guard.
- Let the repo's contracts choose the remediation. A SHA-pin can make a rewrite more dangerous than the leak it removes.

The habit I am keeping: every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only sees forward is worth having — as long as I stop assuming it looks backward.

## Sources

- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
