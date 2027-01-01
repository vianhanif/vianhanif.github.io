---
layout: page
title: "9router's Deploy Broke Twice: A Firewall That Locked Out My Pipeline, Then a Package the Installer Skipped"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
blog_post: https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I run 9router, a small service I host myself that routes my AI requests, on a rented cloud server with an automated deploy pipeline. In December I tightened the server's security so remote login worked only over my private network (a tailnet, Tailscale's private mesh VPN) — and locked my own pipeline out, because GitHub's build machines weren't on that network.

The fix for that then failed a second time, for a totally unrelated reason: the build needed a code library the installer had silently skipped because it was labelled "optional."

Two failures, two root causes, two lessons that outlived the fixes:

- A firewall rule is also an access decision. Give the systems you rely on a key before you close the door.
- "Optional" describes how the installer treats a package, not whether your app can live without it.

#AI #DevOps #CI #Tailscale #DeveloperTools

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
