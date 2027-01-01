---
layout: page
title: "9router TLS: Tailscale, Caddy, and the Public API I Couldn't Make Private"
date: 2027-01-12
linked_posts:
  - /posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/
status: draft
---

# Medium Prep

## Content to Copy

**Problem.** I run 9router — a small stack of self-hosted services — on one rented cloud server. Two kinds of doors led to them: a public web tunnel, and a private network that only my own devices can join. The private door had a problem of its own — the encryption certificate didn't match the names I typed, so every visit from my own devices triggered a browser warning. Saying "just click through it" works until the day you stop noticing warnings at all. I wanted proper, trusted certificates for my private services — and I didn't want to open a single port to the public internet to get them.

**What I did.** I put the private services behind their own front door that sits inside my private network and nowhere else. It gets real certificates without needing anything exposed to the internet, because it proves I own the domain by writing a record into my domain's DNS settings — the phonebook of the internet — instead of serving a file over a public port. I also wired up an automatic check that catches a broken front-door config before it ships. The result looked great: my dashboard and my coding sandbox had real certificates, the browser warnings vanished, and nothing new was exposed to the internet.

**Finding.** Then I looked at the API — the part of the stack my own tools talk to — and realized it was sitting behind the private door too. That felt tidy: everything private, everything on real certificates. But when I checked who actually calls the API, the answer was my command-line tools and other programs, not a browser. Those live outside my private network, and they can't reach an address that only exists inside it. A private-only API is an API only my own laptop can use. So I took the API back off the private door and left it on the public tunnel it had always used, while the dashboard and sandbox kept their private front door. The thing I had mentally filed as "probably removable" turned out to be the only door my tools could actually walk through. While tidying the config, I also found the API's hostname spelled three different ways across the committed tunnel config, its example file, and the live server; I settled on the hyphenated name and marked the tunnel as required in the docs.

**Final findings.**
1. Privacy is per-user, not per-service: a private network only helps the people and programs that can join it. A tool running elsewhere can't use an address that only exists inside it.
2. "Private" is easy to undo by accident: bind a private-only door to the private network's own address, not to all addresses, or you've quietly re-exposed what you just hid.
3. Before you take over a port, check who already holds it — something else may be using it.
4. Test a config with the exact setup that will run it, not a generic stand-in; otherwise your test fails on a feature the real setup has.
5. The thing you think is optional is often load-bearing for someone you forgot. Check who depends on it before you remove it.

→ Full story: https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/

## Tags for Medium
tunnel, infrastructure, 9router, technical

## Publish Timing
→ Blog series: January 12, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [PR #61 — tailnet-only custom domains with valid TLS (Caddy DNS-01)](https://github.com/vianhanif/9router-deploy/pull/61)
- [PR #63 — parametrize tailnet IP for shareable compose](https://github.com/vianhanif/9router-deploy/pull/63)
- [PR #64 — document cloudflared as required for the public API path](https://github.com/vianhanif/9router-deploy/pull/64)
- [PR #65 — reconcile live box tailnet API hostname](https://github.com/vianhanif/9router-deploy/pull/65)
- [Full blog post](https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)
- [Caddy — automatic HTTPS with a DNS challenge](https://caddyserver.com/docs/automatic-https#dns-challenge)
- [Caddy DNS provider module: Cloudflare](https://caddyserver.com/docs/modules/dns.providers.cloudflare)
- [Tailscale — what is the 100.x.y.z address range?](https://tailscale.com/kb/1015/100.x-addresses)
- [Tailscale — `tailscale serve`](https://tailscale.com/kb/1312/serve)
