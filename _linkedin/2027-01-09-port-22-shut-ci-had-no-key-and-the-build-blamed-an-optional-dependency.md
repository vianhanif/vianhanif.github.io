---
layout: page
title: "My Deploy Failed Twice: A Firewall Locked Out My Pipeline, Then a Skipped Package Broke the Build"
date: 2027-01-09
linked_posts:
  - /posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
blog_post: https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I run 9router, a small service I host myself that routes my AI requests. It runs on a rented cloud server with an automated deploy pipeline. In December, I tightened the server's security. Remote login now worked only over my private network, a tailnet. A tailnet is a private mesh VPN made by Tailscale.

That change locked my own pipeline out. GitHub's build machines were not on that network.

After I fixed that, the pipeline failed a second time for a different reason. The build needed a code library the installer had skipped. The installer skipped it because it was labelled "optional."

Two failures, two root causes, two lessons that outlived the fixes:

- A firewall rule is also an access decision. Give the systems you rely on a key before you close the door.
- "Optional" describes how the installer treats a package. It does not say whether your app can run without it.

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
