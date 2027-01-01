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

I gave my private services real HTTPS certificates without opening a public port. Then one service could not stay private.

I run 9router, a small stack of self-hosted services, on one rented cloud server. My private pages used to show a browser warning. The certificate didn't match the private hostnames. I fixed that with my private network (a tailnet) and a Caddy web server. Caddy proved I owned the domain with DNS records, not a public port. Its port bound only to the tailnet address.

The setup looked finished. Then I checked who calls my API. My command-line tools live outside the tailnet. They cannot reach a private address. A private-only API would only work on my own laptop. So the API stayed on its public tunnel. The dashboard and sandbox kept their private certificates. The option I thought was removable was the one my tools needed.

The rule: private networking is per-client. Before you remove a public path, check who still uses it.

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
