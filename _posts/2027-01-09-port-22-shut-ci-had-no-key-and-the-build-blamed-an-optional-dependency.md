---
title: "Port 22 Was Shut, CI Had No Key, and the Build Blamed an Optional Dependency"
date: 2027-01-09
tags: [infrastructure, technical, postmortem]
layout: post
image:
  path: /assets/img/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency.png
  alt: "Thumbnail card: closed port and a cut cable, with the post title on a dark gradient"
---

On December 28 I hardened my VPS firewall to tailnet-only — a tailnet being Tailscale's private mesh VPN — and immediately broke my own deploy. Then the pull request that fixed the deploy failed again, for a completely unrelated reason that took another PR to pin down. Two failures, two root causes.

## Problem one: port 22 stopped answering

Deploy runs `52369304581` and `52369106117` both died at the first SSH step (`appleboy/scp-action`, "Sync deploy config"):

```
dial tcp <TENCENT_HOST>:22: i/o timeout
```

That timeout was the tell. I had changed the box's `ufw` to `22/tcp ALLOW 100.64.0.0/10` with `INPUT DROP` — SSH open only to the tailnet. GitHub-hosted runners are not on my tailnet, so their packets to the public IP were dropped. Silent drop, not refuse. Production stayed on the previous images, so nothing user-facing broke; only my pipeline lost its keys.

**What I did.** [PR #66](https://github.com/vianhanif/9router-deploy/pull/66) adds a `tailscale/github-action@v3` step ("Join tailnet") right after checkout — `authkey: secrets.TS_AUTHKEY`, `tags: tag:ci` — so the runner is on the tailnet before any SSH step. `TENCENT_HOST` becomes the box's tailnet IP; the public IP stays blocked.

**Finding.** A firewall rule is also an auth decision. Closing the door without provisioning the key is a self-lockout, and the difference between `timeout` and `refused` is the whole diagnosis.

## Problem two: an optional dependency that wasn't optional

PR #66's required `build` check then failed at "Build & push 9router" (run `52373323143`):

```
Module not found: Can't resolve '@aws-sdk/credential-providers'
> Build failed because of webpack errors
```

The Dockerfile copies only `package.json` and runs `npm install`. `@aws-sdk/credential-providers` sits in 9router's `optionalDependencies` — npm treats those as best-effort. The package was absent after a successful `npm install` (`added 544 packages`, no fetch or optional-dependency warning logged); no fetch error was captured. The same failure had appeared once before (run `39305998228` on 2026-10-20, where the same commit built fine 11 minutes later), so it was likely a transient registry or resolution flake. The obvious fix is `npm ci`, which is deterministic, but it needs a lockfile and `vianhanif/9router` has none on `master` (contents API → 404).

**What I did.** [PR #67](https://github.com/vianhanif/9router-deploy/pull/67) keeps `npm install` but pins fetch retries/backoff, then adds a repair guard that `require.resolve`s `@aws-sdk/credential-providers` and `better-sqlite3` (the native module the runtime also needs) and re-installs them `--no-save` if absent — failing loudly at install time instead of as a confusing webpack error later. The build check went green.

**Finding.** "Optional" means npm may skip it, not that the build tolerates its absence. If code imports it unconditionally, it's a hard dependency wearing an optional name.

## Final findings

- Firewall changes are auth changes. Onboard the caller before you close the port.
- `timeout` vs `refused` tells you whether the packet was dropped or actively rejected; `timeout` on a port you just closed means you closed it in the wrong direction.
- Optional dependencies are best-effort installs, not guarantees — a require-time `require.resolve` gate turns a late webpack error into an early, readable one.
- The repair guard is a stopgap: the durable fix is an upstream lockfile, then `npm ci`.

The deploy chain is now merged (`d9e4c4d4`, `c5202c5a`). The next honest step is committing a `package-lock.json` to 9router.

## Sources

- Deploy PR: https://github.com/vianhanif/9router-deploy/pull/66
- Build PR: https://github.com/vianhanif/9router-deploy/pull/67
- npm `optionalDependencies` docs: https://docs.npmjs.com/cli/v11/configuring-npm/package-json#optionaldependencies
- Tailscale GitHub Action: https://github.com/tailscale/github-action
- What is a tailnet: https://tailscale.com/kb/1151/what-is-a-tailnet
