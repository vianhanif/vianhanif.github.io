---
layout: page
title: "Eight Months Building My Own AI Stack: What Held, What Broke, and What I'd Change"
date: 2027-01-21
linked_posts:
  - /posts/eight-months-building-my-own-ai-stack-review/
status: draft
---

# Medium Prep

## Content to Copy

Since May 2026 this blog has followed one project: replacing a subscription AI coding tool with a stack I built and own — a routing service that picks the best AI model for each request, a sandboxed workspace where my coding agents run, and a visitor counter for this static blog. Thirty-plus posts later, this is a look back at what I said I was optimizing for, what the incidents really taught, and what I would change.

I started from a cost-and-independence argument. I wanted my own setup so that any layer could be swapped for another without the rest noticing. By July that goal had a name: the real win wasn't reliability, it was interchangeability.

Here's what the record shows now. The interchangeability bet seems to have held — though the proof is silence, not a test: the swapping talk faded from my writing. After the summer, almost nothing I published was about swapping providers or cutting cost. The provider layer became invisible. What I kept writing about was the infrastructure I had to own to keep it running, and many of those incidents rhymed: trusting a label, a header, or an assumption instead of checking the fact.

A status file that looked like a running service. A dashboard that answered while the client I actually use couldn't connect. A cloud access rule pointing at the task that fetches a secret instead of the task that uses it. A safety check that only scanned today's changes. A network door I assumed was optional until I checked who was still walking through it. The list is long enough to be a pattern.

I had written that the reliability of a system is set by its weakest recovery path. I think the weaker spot is the weakest trust assumption in a seam you built yourself. When you own every layer, nobody else owns that gap for you.

What I'd do differently: treat owning a stack as an operations commitment, not just a cost win. Test with the client you actually ship — a dashboard only proves a server can talk to itself. And hand the caller a key before you close the door.

→ Full story: https://vianhanif.link/posts/eight-months-building-my-own-ai-stack-review/

## Tags for Medium
personal, technical, infrastructure, self-hosting

## Publish Timing
→ Blog: January 21, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL to https://vianhanif.link/posts/eight-months-building-my-own-ai-stack-review/
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] Mirror of the blog post; canonical points to the blog post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources
- [Why I Left GitHub Copilot](https://vianhanif.link/posts/why-i-left-github-copilot/)
- [This Is My ADE](https://vianhanif.link/posts/this-is-my-ade/)
- [Your PID File Is a Lie](https://vianhanif.link/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)
- [Rebuilding My Agent Sandbox](https://vianhanif.link/posts/rebuilding-my-agent-sandbox/)
- [Two Wrong IAM Assumptions](https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/)
- [My Dotfiles Secret Guard](https://vianhanif.link/posts/the-secret-guard-aborted-my-push/)
- [9router's Deploy Broke Twice](https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/)
- [9router TLS](https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)
- [Part 2: A Go + SQLite Analytics Beacon](https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/)
