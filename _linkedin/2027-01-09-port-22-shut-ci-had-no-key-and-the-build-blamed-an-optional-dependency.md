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

I locked my own deploy pipeline out of my server. The firewall was not refusing connections — it was silently dropping them.

Here is what the timeout hid. GitHub's build machines were not on my private network (a tailnet, Tailscale's private mesh VPN). After I fixed that, a second failure hit. npm had skipped a package marked "optional" that the build needed.

The post explains how I found both causes. It also covers the install-time guard that now fails early. And it names the one fix I still owe the repo.

Full story in the first comment.

- A firewall rule is also an access decision. Give systems access before you close the port.
- "Optional" describes how npm installs a package. It does not say whether your app can run without it.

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
