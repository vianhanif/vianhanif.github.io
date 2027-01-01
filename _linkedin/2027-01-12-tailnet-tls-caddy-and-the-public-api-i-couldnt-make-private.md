---
layout: page
title: "9router TLS: Tailscale, Caddy, and the Public API I Couldn't Make Private"
date: 2027-01-12
linked_posts:
  - /posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
blog_post: https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I run 9router, a small stack of self-hosted services on one rented cloud server. Visiting its private pages from my own devices always triggered a browser warning — the encryption certificate didn't match the name I was typing. Annoying, and easy to dismiss, right up until you start ignoring warnings for real.

So I put those private services behind my own private network and gave each one a proper, trusted certificate, without opening a single door to the public internet. It worked. Browsers stopped complaining, and every service looked safely tucked away.

Then I checked who actually uses my API — and that's where the plan broke. My command-line tools live outside that private network. They can't reach an address that only exists inside it. A private-only API is an API only my laptop can use.

So the API stayed on its public tunnel, while the dashboard and sandbox kept their private certificates. The option I'd mentally filed as "probably removable" turned out to be the one my own tools depended on.

The lesson: privacy is per-user, not per-service. Before you close a door, check who still walks through it.

#DevOps #Tailscale #Caddy #Cloudflare #SelfHosting

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story → https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
