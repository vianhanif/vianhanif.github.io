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

Late December, I flipped my VPS firewall to tailnet-only and broke my own deploy. The first failure was a timeout — `dial tcp <TENCENT_HOST>:22: i/o timeout` — and that word, "timeout" instead of "refused," was the whole diagnosis. I'd set `ufw` to `22/tcp ALLOW 100.64.0.0/10` with `INPUT DROP`. SSH was open only to the tailnet, and GitHub-hosted runners aren't on it, so their packets to the public IP were dropped silently. Production stayed healthy; only my pipeline lost its keys.

I fixed it by joining the runner to the tailnet before any SSH step — `tailscale/github-action@v3` with a `tag:ci` auth key. Clean fix. Then that very pull request's required build check failed: `Module not found: Can't resolve '@aws-sdk/credential-providers'`. The dependency sat in 9router's `optionalDependencies`, which npm treats as best-effort. A fetch hiccup can drop it silently, and there was no lockfile upstream to switch to `npm ci`. So the "optional" package was, in practice, a hard dependency wearing a soft name.

The repair was a `require.resolve` guard that re-installs the deps the app resolves at build or runtime and fails loudly at install time instead of as a confusing webpack error later. What stuck: closing a port is an auth change, and a package marked optional can still be load-bearing.

[→ Full story: https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/]

## Tags for Medium
infrastructure, ci, tailscale, developer-tools, technical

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
