---
layout: page
title: "My Deploy Failed Twice: A Firewall Locked Out My Pipeline, Then a Skipped Package Broke the Build"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
status: draft
---

# Medium Prep

## Content to Copy

# My Deploy Failed Twice: A Firewall Locked Out My Pipeline, Then a Skipped Package Broke the Build

I run 9router, a small service I host myself that routes my AI requests. It runs on a rented cloud server. An automated pipeline (GitHub Actions) builds and deploys it every time I push changes.

In December, I tightened the server's security. Remote login now worked only over my private network, a tailnet. A tailnet is a private mesh VPN made by Tailscale. I also blocked login from the open internet. That change broke my own deploy right away. The machines GitHub uses to run my pipeline are not on that private network.

Once I fixed that, the pipeline failed a second time for a different reason. The build needed a code library the installer had skipped. The installer skipped it because it was labelled "optional."

Two failures, two root causes, and two lessons that outlived the fixes.

## Problem one: remote login stopped answering

My deploy died at its very first step: connecting to the server. The error looked like a timeout, not a rejection. That detail mattered.

I had set the firewall to silently drop any packet not from my private network. So GitHub's build machines were dropped before they could get a "no." A timeout means no one answered. A refusal means someone answered and said no.

My users were unaffected. The live site stayed on the last working version. But my pipeline could not get in.

**What I did.** I added a step to the pipeline. It connects the build machine to my private network before it tries to reach the server. The build machine can then log in through the private route while the public one stays closed. Closing a door is safe only when the caller you still need has a key.

**Finding.** A firewall rule is also an access decision. If you lock the door without giving your helpers a key, you lock yourself out. The symptom tells you which mistake you made: a hang, not a rejection.

## Problem two: an optional dependency that wasn't optional

Once the login worked, the pipeline failed at a different stage: building the app. The build needed a code library the installer had skipped. The library was marked "optional."

npm installs optional libraries on a best-effort basis. So a missing optional library does not fail the install. The install reported success. Nothing complained until the build tried to use the missing piece.

The same error had appeared twice before, in October. Later builds of the same code passed. So the problem was intermittent, not a bug in my code.

**What I did.** I kept the install as-is. I made the build check up front that every key piece is present. If one is missing, the build fetches it again. Then it fails early and clearly instead of late and confusingly. The build went green.

**Finding.** "Optional" describes how the installer treats a package. It does not say whether your app can run without it. If your code needs it unconditionally, it is a required dependency with an optional name.

## Final findings

- Firewall changes are access-control changes. Give the systems you depend on a way in before you close the door. Then read the symptom: a hang is a silent drop, and a refusal is a decision.
- "Optional" is an install-time label, not a build-time guarantee. If your code imports something unconditionally, it is required.
- Verify the things you can't live without at the point you control. Then a missing piece fails early instead of deep in the build.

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
