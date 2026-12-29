---
layout: page
title: "Tailnet TLS, Caddy, and the Public API I Couldn't Make Private"
date: 2027-01-12
linked_posts:
  - /posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
status: draft
---

# Medium Prep

## Content to Copy

**Problem.** Every 9router service was reached through a Cloudflare Tunnel or through `tailscale serve`, which owned `:443` and served a certificate that didn't match my private hostnames. Browsers warned on every visit. I wanted real certificates for my private hosts with zero inbound ports open to the public internet.

**What I did.** I added a separate `docker-compose.tailnet.yml` running a `caddy-tailnet` container, serving the dashboard and the opencode sandbox (plus, at first, the API). Stock Caddy has no Cloudflare DNS module, so I built a small custom image. Caddy issues Let's Encrypt certs over DNS-01 (`acme_dns cloudflare`) — proving domain ownership through DNS instead of a file on port 80 — so no inbound port 80 or 443 is needed. The private hostnames point at `100.90.85.116`, the Tailscale IP, a CGNAT address that is unroutable off the tailnet. Before binding Caddy I had to free `:443`: capture `tailscale serve status`, run `tailscale serve reset`, then start Caddy. The port binding is pinned to `${TAILNET_IP}:443`, never `0.0.0.0`. A `caddy-validate` CI workflow builds the image and runs `caddy validate` on both Caddyfiles, because stock Caddy's `validate` rejects the `acme_dns` directive.

**Finding.** Two findings came from reading the config instead of assuming. First, I named the dashboard vhost `dashboard.vianhanif.link`, then renamed it to `9router-dashboard.vianhanif.link` — one DNS record recreated, one vhost renamed, for a name I should have gotten right the first time. Second, and bigger: the API was on the tailnet too, reverse-proxying to `9router-api:20127`. Everything private, everything on real certs — until I checked who actually calls the API. Warp and other CLI clients don't accept private, CGNAT, or tailnet IPs (the same reasoning recorded in PR #64), so a tailnet-only API is an API only my laptop can reach. I dropped the API vhost from the tailnet and left it on the Cloudflare Tunnel (`9router-tencent` → `caddy:80` → `9router-api`). Reconciling that surfaced hostname drift: `9routerapi.vianhanif.link` in the sample, `9router.vianhanif.link` in the live tunnel, `9router-api.vianhanif.link` as the fix. I picked the hyphenated one, updated the sample, and documented `cloudflared` as required rather than optional.

**Final findings.**
1. Private networking is per-client: a tailnet only helps clients that can join it; CLI agents and CI runners can't dial CGNAT.
2. Bind to the tailnet interface explicitly — never `0.0.0.0` — or you re-expose what you just privatized.
3. Find who already owns a port before claiming it: capture `tailscale serve status`, reset, then cut over.
4. Use DNS-01 when you have no inbound ports; it's what makes "private with real certs" possible.
5. Validate a config with the same image that runs it, or your validator rejects directives the real one accepts.
6. The thing you think is optional is often load-bearing for a client you forgot. Read the config before deleting anything.
7. One hostname, one spelling — sample configs and live tunnels drift fast.

→ Full story: https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/

## Tags for Medium
tailscale, caddy, cloudflare-tunnel, devops, self-hosting, infrastructure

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
- [PR #62 — rename dashboard vhost](https://github.com/vianhanif/9router-deploy/pull/62)
- [PR #64 — document cloudflared as required for the public API path](https://github.com/vianhanif/9router-deploy/pull/64)
- [PR #65 — reconcile live box tailnet API hostname](https://github.com/vianhanif/9router-deploy/pull/65)
- [changelog/20261229-ROUTER-021-tailnet-caddy-tls.md](https://github.com/vianhanif/9router-deploy/blob/master/changelog/20261229-ROUTER-021-tailnet-caddy-tls.md)
- [Full blog post](https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)
- [Caddy — automatic HTTPS with a DNS challenge](https://caddyserver.com/docs/automatic-https#dns-challenge)
- [Caddy DNS provider module: Cloudflare](https://caddyserver.com/docs/modules/dns.providers.cloudflare)
- [Tailscale — what is the 100.x.y.z address range?](https://tailscale.com/kb/1015/100.x-addresses)
- [Tailscale — `tailscale serve`](https://tailscale.com/kb/1312/serve)
