---
layout: page
title: "My AI Stack Got Boring, and That Was the Goal"
date: 2027-01-21
linked_posts:
  - /posts/my-ai-stack-got-boring/
blog_post: https://vianhanif.link/posts/my-ai-stack-got-boring/
status: draft
---

# Medium Prep

## Content to Copy

Eight months ago I started building my own AI stack. Today it is the least interesting thing I run. It routes my requests, keeps a few containers running, and shows an honest reader count. I almost never write about it. That quiet turned out to be the goal.

I began with a cost and independence argument. When a vendor changed a default on me, my answer was to own the pieces. By July I had a name for the goal. I called it interchangeability. Every layer could be swapped. Nothing else would notice.

Looking back, I got the goal mostly right and my reason mostly wrong. I wrote about interchangeability as if I had tested it. I had not. After that post, I never once swapped the provider layer. Almost nothing I published later was about swapping or cost. The only evidence the bet held is silence. I should say so plainly.

But that silence shows something real. What I kept writing about was never the router. It was the connections between the parts I owned. Each time, a label stood in for a fact.

A status file that looked like a live tunnel and was not. A dashboard that answered while the API client I ship could not connect. A cloud access rule that named the task storing a secret, not the task reading it. A firewall closed before the caller I still needed had a key. A private door I assumed was optional until I checked who used it.

As a list, these look like separate incidents. They were one mistake, repeated. I trusted what a layer said about itself. I did not check what it did for the client that mattered. I once wrote that the reliability of a whole stack is set by its weakest recovery path. That was half right. The weaker spot is the weakest trust assumption in a connection you built yourself. When you own every layer, nobody else owns that gap for you.

Three habits changed how I work. Check with the client you actually ship. A dashboard only proves a server can talk to itself. Give the caller access before you close the door. Measure before you maintain. There was also a quieter change. I stopped asking what should always be running and started asking what deserves to be running at all. The dashboard became optional. My stack is smaller now. Last, I gave it a way to see itself honestly. A private reader counter reports what really happened. It took two more wrong assumptions to get that right.

If I could reorder it, I would do three things. I would treat ownership as an operations duty from day one. I would run the one swap test I still have not run. I would make every new part optional by default. But the goal still holds. The point was never to keep the stack interesting. It was to make it trustworthy enough that I stop thinking about it.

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
