---
layout: page
title: "My AI Stack Got Boring — That Was the Point"
date: 2027-01-21
linked_posts:
  - /posts/my-ai-stack-got-boring/
status: draft
---

# Medium Prep

## Content to Copy

The stack I set out to build eight months ago is now the least interesting thing I run. It routes my requests, keeps a few containers alive, and shows me an honestly measured reader count. I don't write about it most weeks anymore — and that silence, not the activity, is what the project was for. I just didn't know it when I started.

I began with a cost-and-independence argument. When a vendor changed a default on me, my answer was to own the pieces. By July I had a name for the goal: interchangeability — every layer swappable, nothing else noticing.

Looking back, I got the destination roughly right and the reason nearly wrong. I claimed interchangeability as if it were tested. It wasn't: after that post I never once swapped the provider layer, and almost nothing I published afterward was about swapping or cost. The evidence the bet held is silence, not a test, and I should say so plainly.

But the silence points at something real. What I kept writing about was never the router. It was the joins — the places where two pieces of a stack I owned met, and where a label stood in for a fact.

A status file that looked like a live tunnel and wasn't. A dashboard that answered while the API client I actually ship could not connect. A cloud access rule naming the task that stores a secret instead of the task that reads it. A firewall closed before the caller I still needed had a key. A private door I assumed was optional until I checked who dialed it.

Read as a list, they look like separate incidents. They were one mistake, repeated: trusting what a layer claimed about itself instead of checking what it did for the client that mattered. I once wrote that the reliability of a whole stack is set by its weakest recovery path. Half right — the weaker spot is the weakest trust assumption in a join you built yourself. When you own every layer, nobody else owns that gap for you.

What changed in how I work: verify with the client you actually ship (a dashboard only proves a server can talk to itself); provision the caller's access before you close the door; measure before maintaining. And a quieter shift — I stopped asking what should always be running and started asking what deserves to be running at all. The dashboard became optional. The stack is smaller now. Last of all, I gave it a way to observe itself honestly: a privacy-first reader counter that reports what actually happened, which took two more failed assumptions to get right.

If I could reorder it, I'd budget ownership as an operations commitment from day one, run the one swap test I still haven't run, and default every new piece to optional. But the destination holds. The point was never to keep the stack interesting. It was to make it trustworthy enough that I stop thinking about it.

Full story → https://vianhanif.link/posts/my-ai-stack-got-boring/

## Tags for Medium
personal, technical, infrastructure

## Publish Timing
→ Blog: January 21, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL to https://vianhanif.link/posts/my-ai-stack-got-boring/
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] Mirror of the blog post; canonical points to the blog post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources
- [Why I Left GitHub Copilot](https://vianhanif.link/posts/why-i-left-github-copilot/)
- [This Is My ADE](https://vianhanif.link/posts/this-is-my-ade/)
- [Your PID File Is a Lie](https://vianhanif.link/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)
- [When the Dashboard Became Optional](https://vianhanif.link/posts/when-the-dashboard-became-optional/)
- [Rebuilding My Agent Sandbox](https://vianhanif.link/posts/rebuilding-my-agent-sandbox/)
- [Two Wrong IAM Assumptions](https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/)
- [9router's Deploy Broke Twice](https://vianhanif.link/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/)
- [9router TLS](https://vianhanif.link/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)
- [Part 2: A Go + SQLite Analytics Beacon](https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/)
