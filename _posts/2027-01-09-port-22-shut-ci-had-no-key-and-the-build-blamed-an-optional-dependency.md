---
title: "My Deploy Failed Twice: A Firewall Locked Out My Pipeline, Then a Skipped Package Broke the Build"
date: 2027-01-09
tags: [infrastructure, technical, postmortem]
layout: post
image:
  path: /assets/img/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency.png
  alt: "Deploy pipeline diagram: git push to a GitHub Actions build job (checkout, join tailnet, build and push, SSH deploy on port 22) to the VPS, highlighting failure 1 at SSH timeout and failure 2 at webpack module-not-found, with both fixes"
---

I run 9router, a small LLM proxy that routes my AI requests. I host it on a rented cloud server (a VPS). A GitHub Actions pipeline builds and deploys it every time I push changes.

On December 28 (UTC), I tightened the server firewall. Remote login (SSH) now worked only over my private network, called a tailnet. A tailnet is a private mesh VPN made by Tailscale. This change broke my own deploy right away. GitHub's build machines are not on my tailnet.

Once I fixed that, the pipeline failed a second time for a different reason. The build needed a code library that the installer had skipped. The installer skipped it because the library was marked "optional." This post explains both failures. They had two separate root causes in one deploy chain. They also left two lessons that still apply after the fixes.

![Deploy pipeline diagram: push to GitHub Actions, join tailnet, build & push, SSH deploy; failure 1 SSH timeout, failure 2 webpack module not found](/assets/img/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency.png)

## Problem one: port 22 stopped answering

Deploy runs `52369304581` and `52369106117` both died at the first SSH step. The error was `dial tcp <DEPLOY_HOST>:22: i/o timeout`. That timeout was the whole diagnosis.

The server firewall (`ufw`) was set to drop all inbound traffic, with one exception:

```
22/tcp  ALLOW  100.64.0.0/10    # SSH, tailnet range only
INPUT   DROP
```

So SSH was open only to the tailnet. GitHub-hosted runners are not on my tailnet. Their packets to the public IP were dropped without any reply.

A refused connection means something answered and said no. A timeout means nothing answered at all. Production stayed on the previous images, so users saw no problem. But my pipeline could not get in.

**What I did.** [PR #66](https://github.com/vianhanif/9router-deploy/pull/66) adds a tailnet step to the workflow, right after checkout:

```yaml
# 9router-deploy workflow, after actions/checkout
- uses: tailscale/github-action@v3
  with:
    authkey: ${{ secrets.<TAILNET_AUTH_KEY> }}
    tags: tag:ci
```

The runner joins the tailnet before any SSH step runs.

I also set the deploy host secret to the tailnet IP. That was a manual step outside the PR. The public IP stays blocked.

**Finding.** A firewall rule is also an access decision. Close a port only after the caller you still need can get in. If you did not give that caller access first, the failure shows up as a hang, not a rejection. The packet was dropped before anything could reply. That difference is useful: `timeout` is a drop, and `refused` is a decision.

## Problem two: an optional dependency that wasn't optional

Once the login worked, the pipeline failed at a new stage: building the app. PR #66's required `build` check failed at "Build & push 9router" (run `52373323143`):

```
Module not found: Can't resolve '@aws-sdk/credential-providers'
> Build failed because of webpack errors
```

The Dockerfile copies only `package.json` and runs `npm install`. `@aws-sdk/credential-providers` is listed in 9router's `optionalDependencies`. npm treats those packages as best-effort. A missing optional package does not fail the install.

The install reported success (`added 544 packages`), but the package was absent. Nothing reported an error until webpack tried to resolve it. The same error had appeared twice before, in October. Later builds of the same code passed, so the problem was intermittent, not deterministic. No fetch error was logged. There was also no lockfile, so `npm ci` was not an option.

**What I did.** [PR #67](https://github.com/vianhanif/9router-deploy/pull/67) pins fetch retries and backoff. It also adds a guard that `require.resolve`s a pinned list of key packages. If one is missing, the guard re-installs it with `--no-save`. This fails loudly at install time. The build then passed.

**Finding.** "Optional" describes how npm installs a package. It does not say whether the build can run without it. The real dependency graph is whatever your code imports. If code relies on an optional package, the installer will never warn you. A guard that checks key imports at install time turns a late, confusing webpack error into an early, readable one.

## Final findings

- Firewall changes are auth changes. Give the caller access before you close the port. Then check the error: a hang is a silent drop, and a refusal is a decision.
- "Optional" is an install-time claim, not a build-time guarantee. If code imports it unconditionally, it is a hard dependency, even if labelled optional.
- Verify at the boundary you control. A resolve check catches missing key packages that the installer ignores.

The deploy chain is now merged. The next honest step is to commit a `package-lock.json` to 9router. That is the permanent fix. The guard only helps until it lands.

## Sources

- Deploy PR: https://github.com/vianhanif/9router-deploy/pull/66
- Build PR: https://github.com/vianhanif/9router-deploy/pull/67
- npm `optionalDependencies` docs: https://docs.npmjs.com/cli/v11/configuring-npm/package-json#optionaldependencies
- Tailscale GitHub Action: https://github.com/tailscale/github-action
- What is a tailnet: https://tailscale.com/kb/1151/what-is-a-tailnet
