---
layout: page
title: "Port 22 Was Shut, CI Had No Key, and the Build Blamed an Optional Dependency"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
status: draft
---

# Medium Prep

## Content to Copy

# Port 22 Was Shut, CI Had No Key, and the Build Blamed an Optional Dependency

On December 28 I hardened my VPS firewall to tailnet-only — a tailnet being Tailscale's private mesh VPN — and immediately broke my own deploy. Then the pull request that fixed the deploy failed again, for a completely unrelated reason that took another PR to pin down. Two failures, two root causes, and each one taught a lesson worth carrying forward.

## Problem one: port 22 stopped answering

Two deploy runs died at the first SSH step with `dial tcp <TENCENT_HOST>:22: i/o timeout`. That timeout was the tell: the packets were silently dropped, not refused. I had set `ufw` to `22/tcp ALLOW 100.64.0.0/10` with `INPUT DROP`, so SSH was open only to the tailnet. GitHub-hosted runners aren't on my tailnet, so their traffic to the public IP vanished. Production stayed on the previous images — nothing user-facing broke — but the pipeline had lost its way in.

**What I did.** I added a `tailscale/github-action@v3` step right after checkout so the runner joins the tailnet before any SSH step, with `authkey: secrets.TS_AUTHKEY` and `tags: tag:ci`. `TENCENT_HOST` now points at the box's tailnet IP; the public IP stays blocked.

**Finding.** A firewall rule is also an auth decision. Closing the door without provisioning the key is a self-lockout, and the difference between `timeout` and `refused` is the whole diagnosis.

## Problem two: an optional dependency that wasn't optional

The required build check then failed at "Build & push 9router" with `Module not found: Can't resolve '@aws-sdk/credential-providers'`. The Dockerfile copies only `package.json` and runs `npm install`. That package sits in 9router's `optionalDependencies` — npm treats those as best-effort. It was absent after a successful `npm install` (`added 544 packages`, no fetch or optional-dependency warning logged), and no fetch error was captured. The same failure had appeared once before — an October run where the same commit built fine eleven minutes later — so it was likely a transient registry or resolution flake. The obvious fix is `npm ci`, which is deterministic, but there was no lockfile upstream to use.

**What I did.** I kept `npm install` but pinned fetch retries and backoff, then added a repair guard that `require.resolve`s the packages the app actually needs and re-installs them `--no-save` if absent — failing loudly at install time instead of as a confusing webpack error later. The build went green.

**Finding.** "Optional" means npm may skip it, not that the build tolerates its absence. If code imports it unconditionally, it's a hard dependency wearing an optional name.

## Final findings

- Firewall changes are auth changes. Onboard the caller before you close the port.
- `timeout` vs `refused` tells you whether the packet was dropped or actively rejected.
- Optional dependencies are best-effort installs, not guarantees — a require-time resolve gate turns a late webpack error into an early, readable one.
- The repair guard is a stopgap: the durable fix is an upstream lockfile, then `npm ci`.

[→ Full story: https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/]

## Tags for Medium
infrastructure, technical, postmortem

## Publish Timing
→ Blog series: 2027-01-09
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall
