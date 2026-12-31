---
layout: page
title: "Homelab TLS with Tailscale and Caddy — and the Public API I Couldn't Make Private"
date: 2027-01-12
linked_posts:
  - /posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
status: draft
---

# Medium Prep

## Content to Copy

**Problem.** I run 9router — a small stack of Docker services on a single home box — and until this change every service was reached through a Cloudflare Tunnel or through Tailscale's `tailscale serve` on my tailnet (a private mesh network of my own devices). `tailscale serve` owned `:443` and served a certificate that didn't match my private hostnames, so browsers warned on every visit. I wanted real certificates for those private hosts with zero inbound ports open to the public internet.

**What I did.** I added a separate `docker-compose.tailnet.yml` running a `caddy-tailnet` container, serving the dashboard and the opencode sandbox (plus, at first, the API). Stock Caddy has no Cloudflare DNS module, so I built a small custom image. Caddy issues Let's Encrypt certs over DNS-01 (`acme_dns cloudflare`) — proving domain ownership through DNS instead of a file on port 80 — so no inbound port 80 or 443 is needed. The private hostnames point at a `100.x.y.z` CGNAT address (the tailnet IP), unroutable off the tailnet. Before binding Caddy I had to free `:443`: capture `tailscale serve status`, run `tailscale serve reset`, then start Caddy. The port binding is pinned to `${TAILNET_IP}:443`, never `0.0.0.0`. A `caddy-validate` CI workflow builds the image and runs `caddy validate` on both Caddyfiles, because stock Caddy has no Cloudflare DNS module, so `validate` can't load the `acme_dns` provider.

**Finding.** The API was on the tailnet too, reverse-proxying to `9router-api:20127`. The API now had a private door too — everything on real certs. Then I checked who actually calls the API. Warp and other CLI clients don't accept private, CGNAT, or tailnet IPs (the same reasoning recorded in PR #64), so a tailnet-only API is an API only my laptop can reach. I dropped the API vhost from the tailnet and left it on the Cloudflare Tunnel (`9router.vianhanif.link → caddy:80 → 9router-api:20127`), so it stayed dual-homed. Reconciling that surfaced hostname drift: `9routerapi.vianhanif.link` in the sample, `9router.vianhanif.link` in the committed tunnel config, `9router-api.vianhanif.link` as the fix. I picked the hyphenated one, updated the sample, and documented `cloudflared` as required rather than optional.

**Final findings.**
1. Private networking is per-client: a tailnet only helps clients that can join it; CLI agents and CI runners can't dial CGNAT.
2. Bind to the tailnet interface explicitly — never `0.0.0.0` — or you re-expose what you just privatized.
3. Find who already owns a port before claiming it: capture `tailscale serve status`, reset, then cut over.
4. Validate a config with the same image that runs it, or the validator will fail on the module the real image has.
5. The thing you think is optional is often load-bearing for a client you forgot. Read the config before deleting anything.

→ Full story: https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/

## Tags for Medium
tunnel, infrastructure, 9router, technical

## Publish Timing
→ Blog series: January 12, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [PR #61 — tailnet-only custom domains via Caddy DNS-01](https://github.com/vianhanif/9router-deploy/pull/61)
- [PR #64 — document cloudflared as required for the public API path](https://github.com/vianhanif/9router-deploy/pull/64)
- [PR #65 — reconcile live box tailnet API hostname](https://github.com/vianhanif/9router-deploy/pull/65)
- [Full blog post](https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)
- [Caddy — automatic HTTPS with a DNS challenge](https://caddyserver.com/docs/automatic-https#dns-challenge)
- [Caddy DNS provider module: Cloudflare](https://caddyserver.com/docs/modules/dns.providers.cloudflare)
- [Tailscale — what is the 100.x.y.z address range?](https://tailscale.com/kb/1015/100.x-addresses)
- [Tailscale — `tailscale serve`](https://tailscale.com/kb/1312/serve)
