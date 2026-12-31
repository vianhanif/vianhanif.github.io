---
layout: page
title: "Homelab TLS with Tailscale and Caddy — and the Public API I Couldn't Make Private"
date: 2027-01-12
linked_posts:
  - /posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
medium_post: https://medium.com/@vianhanif/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My homelab runs 9router, a small stack of Docker services on one box. I fronted its private hosts with real Let's Encrypt certs — no inbound ports, Caddy doing DNS-01 through Cloudflare, reachable only over my Tailscale tailnet (a private mesh network of my own devices). Everything looked tidy: private, encrypted, validated in CI.

Then I checked who actually calls my API. Warp and other CLI clients reject CGNAT and private tailnet IPs. A tailnet-only API is an API only my own laptop can reach.

So I kept the Caddy tailnet front door for the dashboard and the opencode sandbox, and left the API dual-homed on the Cloudflare Tunnel — the one door I'd been treating as optional was the only one non-browser CLI clients could walk through. While reconciling the config I also found the same hostname spelled three different ways across the committed tunnel config and the example file.

What I did: built a tailnet-only Caddy image with the Cloudflare DNS module, bound it explicitly to the tailnet IP (never `0.0.0.0`), added a CI step that validates the configs with the same image, and documented `cloudflared` as required instead of optional.

The lesson: private networking is per-client, and the thing labeled "optional" is often load-bearing. Read the config before deleting a door.

#DevOps #Tailscale #Caddy #Cloudflare #SelfHosting

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule, not a question
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
