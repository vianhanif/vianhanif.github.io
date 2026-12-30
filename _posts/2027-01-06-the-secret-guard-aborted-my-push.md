---
title: "The Secret Guard Aborted My Push. The Password Was Already Committed."
date: 2027-01-06
tags: [postmortem, technical, infrastructure]
layout: post
image:
  path: /assets/img/the-secret-guard-aborted-my-push.png
  alt: "Title card: The Secret Guard Aborted My Push. The Password Was Already Committed."
---

## The Guard Saw Today's Diff

On December 26, 2026 my `env-sync.sh --push` aborted with `env-sync: ABORT — credential-looking line; nothing written`. The guard had scanned the would-be diff of my dotfiles repo and found a plaintext service password headed for a public GitHub repo.

That felt like safety. Then I asked the question I should have asked before trusting it: when did this actually leak? The same value was committed on December 4 — three weeks before the abort. The guard was added December 15. It was never going to see a value committed eleven days before it existed. The password had been public the entire time, and the abort only announced the newest copy.

**What I did** next is the boring part, and that is the point. The working-tree fix was one line: swap the value for a placeholder, and mark the file as a template so the sync stores the marker instead of the live config. Then re-run — five files synced, `service.json` skipped. No drama. A string replacement and a re-run does not deserve a section.

## The Response Is Decided by Constraints, Not Reflex

The lesson worth the words sits in what I *almost* did. The tree was clean; the old commit was not, and anyone with the repo could read the credential out of it. My reflex was a history rewrite — the standard answer, the one every guide opens with.

I rejected it, and not on principle. This repo is consumed downstream as a SHA-pinned clone (`ENV_REPO_SHA`), and its whole point is reproducible rollback. Rewriting history breaks the pin, which breaks the thing the repo exists to guarantee. I would have traded one problem for a worse one and called it a fix.

So the changelog got the honest follow-up instead: rotate the service password at the source and treat the leaked value as burned. That part is still pending as of 2026-12-30, and I would rather it read as pending than pretend the placeholder closed it.

**Finding**: the instinct to rewrite history is usually right about severity and usually wrong about cost. Here the constraint inverted the answer — history had to stay, and the secret had to die a different way. You do not get to pick the response from severity alone; you pick it from what the repo is contractually required to keep.

## Final findings

- A guard that inspects only the diff is a boundary check, not a history check. When one fires, run `git log -S` for the same pattern — it is telling you about today, not about last month.
- Clean working tree, still-leaked secret. Deletion from the tip is not deletion from history, and neither is deletion: only rotation makes a value useless.
- When a guard fires, the interesting question is not "what did it catch" but "why didn't it catch this sooner." Age of the leak beats cleverness of the guard.
- Let the repo's contracts choose the remediation. A SHA-pin can make a rewrite more dangerous than the leak it removes.

The habit I am keeping: every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only sees forward is worth having — as long as I stop assuming it looks backward.

## Sources

- [env repo AGENTS.md — "Never commit secrets", SHA-pin contract](https://github.com/vianhanif/env/blob/master/AGENTS.md)
- [env-sync.sh — secret guard + `is_template()`](https://github.com/vianhanif/env/blob/master/bin/env-sync.sh)
- [changelog ENV-017 — scrub committed service password](https://github.com/vianhanif/env/blob/master/changelog/20261226-ENV-017-scrub-service-password.md)
- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
