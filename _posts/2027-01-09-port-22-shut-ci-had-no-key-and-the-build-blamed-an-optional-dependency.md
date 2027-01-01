---
title: "9router's Deploy Broke Twice: A Firewall That Locked Out My Pipeline, Then a Package the Installer Skipped"
date: 2027-01-09
tags: [infrastructure, technical, postmortem]
layout: post
image:
  path: /assets/img/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency.png
  alt: "Deploy pipeline diagram: git push to a GitHub Actions build job (checkout, join tailnet, build and push, SSH deploy on port 22) to the VPS, highlighting failure 1 at SSH timeout and failure 2 at webpack module-not-found, with both fixes"
---

I run 9router — a self-hosted LLM proxy that routes my AI requests — on a rented cloud server (a VPS), with an automated GitHub Actions pipeline that builds and deploys it whenever I push changes. On December 28 (UTC) I tightened that server's firewall so remote login (SSH) worked only over my private network — a tailnet (Tailscale's private mesh VPN) — instead of the open internet, and immediately broke my own deploy, because GitHub's build machines are not on that network. Then, once I fixed that, the pipeline failed a second time for a completely unrelated reason: the build needed a code library the installer had silently skipped because it was labelled "optional." This is a postmortem of both failures — two root causes in one deploy chain, and two lessons that outlived the fixes.

![Deploy pipeline diagram: push to GitHub Actions, join tailnet, build & push, SSH deploy; failure 1 SSH timeout, failure 2 webpack module not found](/assets/img/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency.png)

## Problem one: port 22 stopped answering

Deploy runs `52369304581` and `52369106117` both died at the first SSH step: `dial tcp <DEPLOY_HOST>:22: i/o timeout`. That timeout was the whole diagnosis. I had set `ufw` to `22/tcp ALLOW 100.64.0.0/10` with `INPUT DROP` — SSH open only to the tailnet. GitHub-hosted runners are not on my tailnet, so their packets to the public IP were dropped, silently. A refused connection means something answered and said no; a timeout means nothing answered at all. Production stayed on the previous images — nothing user-facing broke — but my pipeline had lost its way in.

**What I did.** [PR #66](https://github.com/vianhanif/9router-deploy/pull/66) adds a `tailscale/github-action@v3` step right after checkout — `authkey: secrets.<TAILNET_AUTH_KEY>`, `tags: tag:ci` — so the runner is on the tailnet before any SSH step; I separately set the deploy host secret to the tailnet IP (a manual step outside the PR). The public IP stays blocked.

**Finding.** A firewall rule is also an auth decision. Closing a door is only safe once the caller you still need has a key — and if you didn't provision one, the failure shows up as a hang, not a rejection, because the packet was dropped before anything could say no. That asymmetry is the diagnostic: `timeout` is a drop, `refused` is a decision.

## Problem two: an optional dependency that wasn't optional

Once the login was fixed, the pipeline failed at a different stage: building the app. PR #66's required `build` check failed at "Build & push 9router" (run `52373323143`):

```
Module not found: Can't resolve '@aws-sdk/credential-providers'
> Build failed because of webpack errors
```

The Dockerfile copies only `package.json` and runs `npm install`. `@aws-sdk/credential-providers` sits in 9router's `optionalDependencies` — npm treats those as best-effort, so a missing optional package is not an install failure. The package was absent after a successful install (`added 544 packages`), and nothing failed loudly until webpack tried to resolve it. The same error had appeared twice before in October, with later builds of the same code passing — so it was intermittent, not deterministic; no fetch error was logged, and there was no lockfile to make `npm ci` an option.

**What I did.** [PR #67](https://github.com/vianhanif/9router-deploy/pull/67) pins fetch retries and backoff, then adds a guard that `require.resolve`s a pinned list of load-bearing packages and re-installs them `--no-save` if absent, failing loudly at install time. The build went green.

**Finding.** "Optional" describes how npm installs a package, not whether the build can live without it. The real dependency graph is whatever your code imports — and an optional edge that is actually load-bearing is a gap the installer will never flag for you. An install step that verifies the imports it can't survive without turns a late, confusing webpack error into an early, readable one.

## Final findings

- Firewall changes are auth changes. Provision the caller's access before you close the port — and read the symptom: a hang is a silent drop, a refusal is a decision.
- "Optional" is an install-time claim, not a build-time guarantee. If code imports it unconditionally, it's a hard dependency wearing an optional name.
- Verify at the boundary you control. A require-time resolve gate catches load-bearing gaps the installer won't.

The deploy chain is now merged. The next honest step is committing a `package-lock.json` to 9router — the durable fix the guard only stands in for.

## Sources

- Deploy PR: https://github.com/vianhanif/9router-deploy/pull/66
- Build PR: https://github.com/vianhanif/9router-deploy/pull/67
- npm `optionalDependencies` docs: https://docs.npmjs.com/cli/v11/configuring-npm/package-json#optionaldependencies
- Tailscale GitHub Action: https://github.com/tailscale/github-action
- What is a tailnet: https://tailscale.com/kb/1151/what-is-a-tailnet
