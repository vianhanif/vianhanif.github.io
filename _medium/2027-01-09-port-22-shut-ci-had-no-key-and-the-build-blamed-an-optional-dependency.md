---
layout: page
title: "9router's Deploy Broke Twice: A Tailnet-Only Firewall, Then an Optional Dependency"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
status: draft
---

# Medium Prep

## Content to Copy

# 9router's Deploy Broke Twice: A Tailnet-Only Firewall, Then an Optional Dependency

I run 9router — a self-hosted LLM routing proxy — on a VPS, deployed by a GitHub Actions pipeline. On December 28 I hardened that server's firewall so SSH was reachable only over a tailnet (Tailscale's private mesh VPN), and immediately broke my own deploy. Then the pull request that fixed the deploy failed again, for a completely unrelated reason: an optional dependency missing from an otherwise successful install. This is a postmortem of both failures — two root causes in one deploy chain, and two lessons that outlived the fixes.

## Problem one: port 22 stopped answering

Two deploy runs died at the first SSH step with `dial tcp <DEPLOY_HOST>:22: i/o timeout`. That timeout was the whole diagnosis: the packets were silently dropped, not refused. I had set `ufw` to `22/tcp ALLOW 100.64.0.0/10` with `INPUT DROP`, so SSH was open only to the tailnet. GitHub-hosted runners aren't on my tailnet, so their traffic to the public IP vanished. Production stayed on the previous images — nothing user-facing broke — but the pipeline had lost its way in.

**What I did.** I added a `tailscale/github-action@v3` step right after checkout so the runner joins the tailnet before any SSH step, with `authkey: secrets.<TAILNET_AUTH_KEY>` and `tags: tag:ci`, and set the deploy host secret to the tailnet IP (a separate manual step); the public IP stays blocked.

**Finding.** A firewall rule is also an auth decision. Closing a door without provisioning the key is a self-lockout, and the symptom tells you which side is wrong: `timeout` is a silent drop, `refused` is a decision.

## Problem two: an optional dependency that wasn't optional

The required build check then failed at "Build & push 9router" with `Module not found: Can't resolve '@aws-sdk/credential-providers'`. The Dockerfile copies only `package.json` and runs `npm install`. That package sits in 9router's `optionalDependencies` — npm treats those as best-effort, so a missing optional package isn't an install failure. It was absent after a successful `npm install` (`added 544 packages`), and nothing failed loudly until webpack tried to resolve it. The same failure had appeared once before — an October run where the same commit built fine eleven minutes later — so it was likely a transient registry/resolution flake; no fetch error was logged, and there was no lockfile upstream to make `npm ci` an option.

**What I did.** I kept `npm install` but pinned fetch retries and backoff, then added a guard that `require.resolve`s a pinned list of load-bearing packages and re-installs them `--no-save` if absent — failing loudly at install time instead of as a confusing webpack error later. The build went green.

**Finding.** "Optional" describes how npm installs a package, not whether the build can live without it. If code imports it unconditionally, it's a hard dependency wearing an optional name.

## Final findings

- Firewall changes are auth changes. Provision the caller's access before you close the port — and read the symptom: a hang is a silent drop, a refusal is a decision.
- "Optional" is an install-time claim, not a build-time guarantee. If code imports it unconditionally, it's a hard dependency wearing an optional name.
- Verify at the boundary you control: a require-time resolve gate catches load-bearing gaps the installer won't.

## Sources

- Deploy PR: https://github.com/vianhanif/9router-deploy/pull/66
- Build PR: https://github.com/vianhanif/9router-deploy/pull/67
- npm `optionalDependencies` docs: https://docs.npmjs.com/cli/v11/configuring-npm/package-json#optionaldependencies
- Tailscale GitHub Action: https://github.com/tailscale/github-action
- What is a tailnet: https://tailscale.com/kb/1151/what-is-a-tailnet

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
