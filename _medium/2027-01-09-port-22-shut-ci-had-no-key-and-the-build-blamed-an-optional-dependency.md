---
layout: page
title: "9router's Deploy Broke Twice: A Firewall That Locked Out My Pipeline, Then a Package the Installer Skipped"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
status: draft
---

# Medium Prep

## Content to Copy

# 9router's Deploy Broke Twice: A Firewall That Locked Out My Pipeline, Then a Package the Installer Skipped

I run 9router, a small service I host myself that routes my AI requests, on a rented cloud server. An automated pipeline (GitHub Actions) builds and deploys it whenever I push changes. In December I tightened the server's security so that remote login worked only over my private network — a tailnet, Tailscale's private mesh VPN — instead of the open internet. That immediately broke my own deploy, because the machines GitHub uses to run my pipeline aren't on that private network. Then, once I fixed that, the deploy failed a second time for a completely unrelated reason: the build needed a code library that the installer had silently skipped because it was labelled "optional."

Two failures, two root causes, and two lessons that outlived the fixes.

## Problem one: remote login stopped answering

My deploy died at its very first step — connecting to the server — and the error looked like a timeout, not a rejection. That detail mattered. I had configured the server's firewall to silently ignore anything that wasn't coming from my private network, so GitHub's build machines were dropped before they could even be told "no." A timeout means no one answered; a refusal means someone answered and said no. My users were unaffected — the live site stayed on the last working version — but my pipeline couldn't get in.

**What I did.** I added a step to the pipeline that connects the build machine to my private network before it tries to reach the server, so it can log in through the private route while the public one stays closed. Closing a door is only safe once the caller you still need has a key.

**Finding.** A firewall rule is also an access-control decision. Lock a door without giving the people you rely on a key, and you've locked yourself out — and the symptom (a hang instead of a rejection) tells you which mistake you made.

## Problem two: an optional dependency that wasn't optional

Once the login was fixed, the pipeline failed at a different stage: building the app. It needed a code library that the installer had skipped, because that library was marked "optional" — and npm installs optional libraries on a best-effort basis, so a missing one doesn't fail the install. The install had reported success, and nothing complained until the build actually tried to use the missing piece. The same failure had appeared once before, then vanished on its own minutes later, which pointed at a flaky package download rather than a bug in my code.

**What I did.** I kept the install as-is but made the build verify up front that every piece it can't live without is actually present — re-fetching any that are missing — so it fails early and clearly instead of late and confusingly. The build went green.

**Finding.** "Optional" describes how the installer treats a package, not whether your app can survive without it. If your code needs it unconditionally, it's a required dependency wearing an optional name.

## Final findings

- Firewall changes are access-control changes. Give the systems you depend on a way in before you close the door — and read the symptom: a hang is a silent drop, a refusal is a decision.
- "Optional" is an install-time label, not a build-time guarantee. If your code imports something unconditionally, it's required.
- Verify the things you can't live without at the point you control, so a missing piece fails early instead of deep in the build.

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
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall
