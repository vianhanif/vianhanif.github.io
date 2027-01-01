---
title: "9router TLS: Tailscale, Caddy, and the Public API I Couldn't Make Private"
date: 2027-01-12
tags: [tunnel, infrastructure, 9router, technical]
layout: post
permalink: /posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
image:
  path: /assets/img/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private.png
  alt: "Architecture diagram: two access doors to one VPS — a tailnet Caddy serving dashboard and OpenCode sandbox on Let's Encrypt certs bound to 100.x.y.z:443, and a Cloudflare Tunnel reaching caddy:80 → 9router-api:20127 for CLI clients that cannot join a tailnet"
---

9router is my self-hosted LLM (large language model) proxy stack — a Next.js dashboard, the API, and an OpenCode agent sandbox running as Docker containers on one rented VPS (virtual private server). This post covers TLS (the certificates that make HTTPS trusted) for its private hostnames: giving them real certificates with Tailscale and Caddy, without opening a public port — and the one service, the API, that had to stay on the public Cloudflare Tunnel. The lesson outlived the setup: private networking is per-client.

![Architecture diagram: two access doors to one VPS — a tailnet Caddy serving dashboard and OpenCode sandbox on Let's Encrypt certs bound to 100.x.y.z:443, and a Cloudflare Tunnel reaching caddy:80 → 9router-api:20127 for CLI clients that cannot join a tailnet](/assets/img/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private.png)

**Problem**

Until this change, every 9router service was reachable through one of two kinds of doors: a public Cloudflare Tunnel, or a private one. The private door was Tailscale's `tailscale serve` on my tailnet (a private mesh network of my own devices). It owned port `:443` on the server and served a certificate that didn't match my private hostnames, so browsers warned on every visit. Clicking through a warning is easy — until you stop noticing them. I wanted real, trusted certificates for those private hosts without opening a public inbound port.

**What I did**

I added a separate `docker-compose.tailnet.yml` running a `caddy-tailnet` container, serving the dashboard and the OpenCode sandbox (plus, at first, the API). Stock Caddy has no Cloudflare DNS module, so I built a small custom image. Caddy is configured with `acme_dns cloudflare`, which issues Let's Encrypt certs over a DNS-01 challenge — proving domain ownership through DNS records instead of serving a file on port 80.

The private hostnames point at a `100.x.y.z` CGNAT address (carrier-grade NAT — Tailscale's `100.64.0.0/10` range), so they're unroutable off the tailnet. Before binding Caddy, I had to free `:443`: I captured `tailscale serve status`, ran `tailscale serve reset`, then started Caddy. The compose file pins the port binding to `${TAILNET_IP}:443` — never `0.0.0.0`. A `caddy-validate` workflow builds that image and runs `caddy validate` with it on both Caddyfiles — validating with stock Caddy would fail to load the `acme_dns` provider. The result looked tidy: dashboard and sandbox on real certs, browser warnings gone, nothing new exposed.

**Finding**

The API — the part of the stack my own tools talk to — was on the tailnet too: Caddy reverse-proxied it to `9router-api:20127`, so now everything was on real certs. Then I checked who actually calls the API, and the answer was Warp and other CLI (command-line) clients, which don't accept private, CGNAT, or tailnet IPs — the same reasoning I recorded in PR #64. A tailnet-only API is an API only my laptop can reach. So I took it back off the private door: dropped its hostname entry from the tailnet Caddyfile and left it on the Cloudflare Tunnel — the tunnel's `caddy:80` forwards to `9router-api:20127`, the path it had always had. The sandbox stayed tailnet-only; the dashboard kept both doors. The door I'd mentally filed as probably removable turned out to be the one my own tools depended on.

While reconciling that, I found the hostname had already drifted: `cloudflared/config.yml.example` said `9routerapi.vianhanif.link`, the committed tunnel config still said `9router.vianhanif.link`, and the correct spelling was `9router-api.vianhanif.link`. I matched the live box's hyphenated spelling, updated the sample, and documented `cloudflared` as required rather than optional — it is the only door non-browser CLI clients can walk through.

**Final findings**

1. Private networking is per-client. A tailnet only helps clients that can join it; CLI tools and CI runners outside the tailnet can't dial a CGNAT address.
2. Bind to the tailnet interface explicitly — never `0.0.0.0` — or you re-expose what you just privatized.
3. Before claiming a port, find who already owns it. Capture `tailscale serve status`, reset it, then cut over.
4. Validate a config with the same image that runs it, or the validator will fail on the module the real image has.
5. The thing you think is optional is often load-bearing for a client you forgot. Read the config before deleting anything.

**Sources**

- [PR #61 — tailnet-only custom domains with valid TLS (Caddy DNS-01)](https://github.com/vianhanif/9router-deploy/pull/61)
- [PR #63 — parametrize tailnet IP for shareable compose](https://github.com/vianhanif/9router-deploy/pull/63)
- [PR #64 — document cloudflared as required for the public API path](https://github.com/vianhanif/9router-deploy/pull/64)
- [PR #65 — reconcile live box tailnet API hostname](https://github.com/vianhanif/9router-deploy/pull/65)
- [Caddy — automatic HTTPS with a DNS challenge](https://caddyserver.com/docs/automatic-https#dns-challenge)
- [Caddy DNS provider module: Cloudflare](https://caddyserver.com/docs/modules/dns.providers.cloudflare)
- [Tailscale — what is the 100.x.y.z address range?](https://tailscale.com/kb/1015/100.x-addresses)
- [Tailscale — `tailscale serve`](https://tailscale.com/kb/1312/serve)
