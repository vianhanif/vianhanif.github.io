---
layout: page
title: "9router's Deploy Broke Twice: A Tailnet-Only Firewall, Then an Optional Dependency"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
medium_post: https://medium.com/@vianhanif/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I run 9router, a self-hosted LLM routing proxy, on a VPS deployed by a GitHub Actions pipeline. On December 28 I hardened the VPS firewall to accept SSH only over a tailnet — Tailscale's private mesh VPN — and locked my own CI out of the deploy. The fix for that then failed its build on a dependency npm was allowed to skip. Two failures, two root causes, two lessons that outlived the fixes.

I'd set `ufw` to `22/tcp ALLOW 100.64.0.0/10` with `INPUT DROP` — SSH open only to the tailnet. GitHub-hosted runners aren't on my tailnet, so their packets to the public IP got silently dropped. The tell was the error: `dial tcp ...:22: i/o timeout`. Not refused. Dropped.

**What I did:** joined the runner to the tailnet (`tailscale/github-action@v3`, `tag:ci`) before any SSH step, so it reaches the box over the tailnet while the public IP stays closed — because closing a door is only safe once the caller you still need has a key.

Then that PR's required build check failed on `@aws-sdk/credential-providers` — an `optionalDependencies` entry missing after a successful `npm install` (likely a transient registry/resolution flake; no fetch error was logged, and no lockfile to fall back to `npm ci`). I added a `require.resolve` guard that reinstalls the load-bearing deps and fails loudly at install time, not later in the webpack build.

What stuck: a firewall rule is an auth decision; "optional" is an install-time claim, not a build-time guarantee; and the real dependency graph is whatever your code imports.

#AI #DevOps #CI #Tailscale #DeveloperTools

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with a hook
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
