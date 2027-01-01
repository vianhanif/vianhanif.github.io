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

9router is my self-hosted LLM (large language model) proxy stack. It runs a Next.js dashboard, the API, and an OpenCode agent sandbox. All three are Docker containers on one rented VPS (virtual private server). This post covers TLS (the certificates that make HTTPS trusted) for its private hostnames. I gave them real certificates with Tailscale and Caddy, without opening a public port. One service, the API, had to stay on the public Cloudflare Tunnel. The main lesson: private networking is per-client.

![Architecture diagram: two access doors to one VPS — a tailnet Caddy serving dashboard and OpenCode sandbox on Let's Encrypt certs bound to 100.x.y.z:443, and a Cloudflare Tunnel reaching caddy:80 → 9router-api:20127 for CLI clients that cannot join a tailnet](/assets/img/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private.png)

**Problem**

Before this change, every 9router service was reachable through one of two doors. One was a public Cloudflare Tunnel. The other was private. The private door was Tailscale's `tailscale serve` on my tailnet (a private mesh network of my own devices). It owned port `:443` on the server. It served a certificate that didn't match my private hostnames, so browsers warned on every visit. Clicking through a warning is easy, until you stop noticing them. I wanted real, trusted certificates for those private hosts, without opening a public inbound port.

**What I did**

I added a separate `docker-compose.tailnet.yml` with a `caddy-tailnet` container. It serves the dashboard and the OpenCode sandbox, plus the API at first. Stock Caddy has no Cloudflare DNS module, so I built a small custom image. The tailnet Caddyfile enables the Cloudflare DNS module:

```caddyfile
{
	email {env.ACME_EMAIL}
	acme_dns cloudflare {env.CF_API_TOKEN}
}
```

This issues Let's Encrypt certs over a DNS-01 challenge. That proves domain ownership through DNS records, not by serving a file on port 80.

The private hostnames point at a `100.x.y.z` CGNAT address. CGNAT is carrier-grade NAT. The range is Tailscale's `100.64.0.0/10`. These addresses cannot be reached outside the tailnet. Before binding Caddy, I had to free `:443`. I captured `tailscale serve status`, ran `tailscale serve reset`, then started Caddy. The compose file binds the ports to the tailnet IP, never `0.0.0.0`:

```yaml
ports:
  - "${TAILNET_IP}:443:443/tcp"
  - "${TAILNET_IP}:443:443/udp"
```

A `caddy-validate` workflow builds that image. It runs `caddy validate` with it on both Caddyfiles. Validating with stock Caddy would fail to load the `acme_dns` provider. The result looked tidy: dashboard and sandbox on real certs, browser warnings gone, nothing new exposed.

**Finding**

The API is the part of the stack my own tools talk to. It was on the tailnet too. Caddy forwarded API requests to `9router-api:20127`, so now everything was on real certs. Then I checked who actually calls the API. The answer was Warp and other CLI (command-line) clients. These don't accept private, CGNAT, or tailnet IPs. This is the same reasoning I recorded in PR #64. A tailnet-only API is an API only my laptop can reach. So I took it back off the private door. I dropped its hostname entry from the tailnet Caddyfile and left it on the Cloudflare Tunnel. The tunnel's `caddy:80` forwards to `9router-api:20127`, the path it always had. The sandbox stayed tailnet-only. The dashboard kept both doors. The door I thought was probably removable turned out to be the one my own tools depended on.

While fixing that, I found the hostname spelled three different ways. `cloudflared/config.yml.example` said `9routerapi.vianhanif.link`. The committed tunnel config still said `9router.vianhanif.link`. The correct spelling was `9router-api.vianhanif.link`. I matched the live server's hyphenated spelling and updated the sample. I documented `cloudflared` as required, not optional. It is the only path non-browser CLI clients can use.

**Final findings**

1. Private networking is per-client. A tailnet only helps clients that can join it. CLI tools and CI runners outside the tailnet cannot reach a CGNAT address.
2. Bind to the tailnet interface explicitly, never `0.0.0.0`. Otherwise you expose the service again.
3. Before claiming a port, find who already owns it. Capture `tailscale serve status`, reset it, then start Caddy.
4. Validate a config with the same image that runs it. Otherwise the validator fails on the module the real image has.
5. The thing you think is optional is often important to a client you forgot. Read the config before deleting anything.

**Sources**

- [PR #61 — tailnet-only custom domains with valid TLS (Caddy DNS-01)](https://github.com/vianhanif/9router-deploy/pull/61)
- [PR #63 — parametrize tailnet IP for shareable compose](https://github.com/vianhanif/9router-deploy/pull/63)
- [PR #64 — document cloudflared as required for the public API path](https://github.com/vianhanif/9router-deploy/pull/64)
- [PR #65 — reconcile live box tailnet API hostname](https://github.com/vianhanif/9router-deploy/pull/65)
- [Caddy — automatic HTTPS with a DNS challenge](https://caddyserver.com/docs/automatic-https#dns-challenge)
- [Caddy DNS provider module: Cloudflare](https://caddyserver.com/docs/modules/dns.providers.cloudflare)
- [Tailscale — what is the 100.x.y.z address range?](https://tailscale.com/kb/1015/100.x-addresses)
- [Tailscale — `tailscale serve`](https://tailscale.com/kb/1312/serve)
