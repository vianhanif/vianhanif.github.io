---
title: "Tailnet TLS, Caddy, and the Public API I Couldn't Make Private"
date: 2027-01-12
tags: [tunnel, infrastructure, 9router, technical]
layout: post
image:
  path: /assets/img/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private.png
  alt: "A tailnet-only Caddy front door issuing DNS-01 certificates, with a single Cloudflare Tunnel left standing"
---

**Problem**

Every 9router service was reachable one of two ways: through a Cloudflare Tunnel, or through Tailscale's `tailscale serve`, which owned `:443` and served a certificate that didn't match my private hostnames. Browsers warned on every visit. I wanted real, trusted certificates for my private hosts — without opening a single inbound port to the public internet.

**What I did**

I added a separate `docker-compose.tailnet.yml` running a `caddy-tailnet` container, serving the dashboard and the opencode sandbox (plus, at first, the API). Stock Caddy has no Cloudflare DNS module, so I built a small custom image. Caddy is configured with `acme_dns cloudflare`, which issues Let's Encrypt certs over DNS-01 — proving domain ownership through DNS records instead of a file on port 80. No inbound port 80/443 required.

The private hostnames point at `100.90.85.116`, the Tailscale IP. That's a CGNAT address (carrier-grade NAT range), so it's unroutable off the tailnet. Before binding Caddy, I had to free `:443`: I captured `tailscale serve status`, ran `tailscale serve reset`, then started Caddy. The compose file pins the port binding to `${TAILNET_IP}:443` — never `0.0.0.0`. A `caddy-validate` workflow builds the image and runs `caddy validate` on both Caddyfiles, because stock Caddy's `validate` rejects the `acme_dns` directive outright.

**Finding**

Two findings came from reading the config instead of assuming. First, I named the dashboard vhost `dashboard.vianhanif.link`, then realized it should be `9router-dashboard.vianhanif.link`. One DNS record recreated, one vhost renamed — for a name I should have gotten right the first time.

Second, and bigger: the API was on the tailnet too, reverse-proxying to `9router-api:20127`. Everything private, everything on real certs. Then I checked who actually calls the API, and the answer was Warp and other CLI clients, which don't accept private, CGNAT, or tailnet IPs — the same reasoning I recorded in PR #64. A tailnet-only API is an API only my laptop can reach. So I dropped the API vhost from the tailnet and left it on the Cloudflare Tunnel — `9router-tencent` → `caddy:80` → `9router-api`.

While reconciling that, I found the hostname had already drifted: `config.yml.example` said `9routerapi.vianhanif.link`, the live tunnel said `9router.vianhanif.link`, and the fix was `9router-api.vianhanif.link`. Three spellings of one host. I picked the hyphenated one, updated the sample, and documented `cloudflared` as required rather than optional — it is the only door the API's most important clients can walk through.

**Final findings**

1. Private networking is per-client. A tailnet only helps clients that can join it. CLI agents and CI runners can't dial a CGNAT address.
2. Bind to the tailnet interface explicitly — never `0.0.0.0` — or you re-expose what you just privatized.
3. Before claiming a port, find who already owns it. Capture `tailscale serve status`, reset it, then cut over.
4. Use DNS-01 when you have no inbound ports; it's what makes "private with real certs" possible.
5. Validate a config with the same image that runs it, or your validator will reject directives the real one accepts.
6. The thing you think is optional is often load-bearing for a client you forgot. Read the config before deleting anything.
7. One hostname, one spelling. Hyphens or not, decide once — sample configs and live tunnels drift fast.

**Sources**

- [PR #61 — tailnet-only custom domains via Caddy DNS-01](https://github.com/vianhanif/9router-deploy/pull/61)
- [PR #62 — rename dashboard vhost](https://github.com/vianhanif/9router-deploy/pull/62)
- [PR #64 — document cloudflared as required for the public API path](https://github.com/vianhanif/9router-deploy/pull/64)
- [PR #65 — reconcile live box tailnet API hostname](https://github.com/vianhanif/9router-deploy/pull/65)
- [changelog/20261229-ROUTER-021-tailnet-caddy-tls.md](https://github.com/vianhanif/9router-deploy/blob/master/changelog/20261229-ROUTER-021-tailnet-caddy-tls.md)
- [Caddy — automatic HTTPS with a DNS challenge](https://caddyserver.com/docs/automatic-https#dns-challenge)
- [Caddy DNS provider module: Cloudflare](https://caddyserver.com/docs/modules/dns.providers.cloudflare)
- [Tailscale — what is the 100.x.y.z address range?](https://tailscale.com/kb/1015/100.x-addresses)
- [Tailscale — `tailscale serve`](https://tailscale.com/kb/1312/serve)
