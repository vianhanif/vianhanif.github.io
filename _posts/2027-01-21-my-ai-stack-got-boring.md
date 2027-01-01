---
title: "My AI Stack Got Boring, and That Was the Goal"
date: 2027-01-21
tags: [personal, technical, infrastructure]
layout: post
permalink: /posts/my-ai-stack-got-boring/
image:
  path: /assets/img/my-ai-stack-got-boring.png
  alt: "Thumbnail card: My AI Stack Got Boring, and That Was the Goal"
---

Eight months ago I started building my own AI stack. Today it is the least interesting thing I run. It routes my requests, keeps a few containers running, and shows an honest reader count. I no longer write about it most weeks. That quiet is exactly what the project was for. I just did not know it in May.

I started with a cost and independence argument. [Why I Left GitHub Copilot](/posts/why-i-left-github-copilot/) was about a vendor changing a default on me. My answer was to own each piece. By [This Is My ADE](/posts/this-is-my-ade/) I had named the goal: "the real win isn't reliability. It's interchangeability." I wanted every layer to be easy to replace. Nothing else would need to change. Looking back, I got the goal mostly right. My reason was mostly wrong.

**The word I got wrong**

I wrote about interchangeability as if I had tested it. I had not. After that July post, I never replaced the provider layer even once. Almost nothing I published later was about switching parts or cost. The only evidence for the bet was silence, not a test. I should say that plainly. The swap test I promised is still not run.

But that silence shows something real. What I kept writing about was never the router. It was the connections. These are the places where two parts of my stack met. Each time, a label stood in for a fact.

- A process ID file looked like a live tunnel. It was not. ([Your PID File Is a Lie](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/))
- A web dashboard answered. The API client I actually ship could not connect. ([Rebuilding My Agent Sandbox](/posts/rebuilding-my-agent-sandbox/))
- An IAM trust policy named the pod that mounts a secret. It did not name the pod that asks for it. ([Two Wrong IAM Assumptions](/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/))
- I closed a firewall before I gave a key to the caller I still needed. ([9router's Deploy Broke Twice](/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/))
- I assumed a tailnet door was optional. Then I checked who used it. ([9router TLS](/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/))

As a list, these look like separate incidents. They are not. They are one mistake, repeated. I trusted what a layer said about itself. I did not check what it did for the client that mattered. In July I wrote that "the reliability of the whole stack is determined by the weakest recovery path." That was half right. The weaker spot is the weakest trust assumption in a connection I built myself. A forwarded header is a claim, not a fact. A "sidecar" is a guess, not a process. An installer's "optional" is a promise nobody has to keep. When I own every layer, no vendor owns that gap for me. I made that trade, but I did not fully count its cost.

**What changed in how I work**

Three habits now cost me less than the incidents they prevent.

**Check with the client you actually ship.** A dashboard only proves a server can talk to itself. A test counts only when it uses the client that can fail. That could be the API client, the deploy runner, or the reader's browser. If a check can never fail, it proves nothing.

**Give the caller access before you close the door.** My deploy broke because I locked SSH to my tailnet too early. GitHub's runners had no key yet. Permissions must match the client that uses them. That client needs access before you remove the path it uses.

**Measure before you maintain.** One command showed that an 84 MB vendored checkout was not infrastructure. It held three files worth keeping. That command cost less than the belief it replaced. Run it before you keep carrying the thing.

There is a quieter change underneath, and it matters more. In October I saw that the dashboard had become a service I checked once a week. I made it optional ([When the Dashboard Became Optional](/posts/when-the-dashboard-became-optional/)). That was the turning point. I stopped asking what should always be running. I started asking what deserves to be running at all. My stack is smaller now than it was then. A tool you can turn on is not a service you owe uptime to.

**Where this is going**

My last build closed the loop the project was missing. For months, my stack could not see itself. Now the reader counter in [Part 2](/posts/part-2-privacy-first-analytics-backend/) reports what really happens on this site. It took two more wrong assumptions to get there. A header is not a fact about the visitor. A part must own the page element it writes. The stack now watches itself. It does not only run.

If I could change the order, I would do three things. I would treat ownership as an operations duty from day one. It is not just a cost win. I would run the one swap test I still have not run. I would make every new part optional by default. But the goal still holds. The point of owning the stack was never to keep it interesting. It was to make it trustworthy enough that I stop thinking about it. Trust is built one checked connection at a time.

**Final findings**

1. A label is a claim. Examples: a PID file, an "optional" dependency, a trust-policy subject, a forwarded header, and a "sidecar" you never confirmed was running.
2. Check with the client that matters. A check that can never fail proves nothing.
3. Match permissions to the client. Give the caller access before you close the door.
4. Measure before you trust a name. One command can turn a guess into three files worth keeping.
5. Owning a layer means you also own every place where you decide who to trust inside it. A boring stack is proof you kept that promise.

**Sources:** [Why I Left GitHub Copilot](/posts/why-i-left-github-copilot/) · [This Is My ADE](/posts/this-is-my-ade/) · [Your PID File Is a Lie](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/) · [When the Dashboard Became Optional](/posts/when-the-dashboard-became-optional/) · [Rebuilding My Agent Sandbox](/posts/rebuilding-my-agent-sandbox/) · [Two Wrong IAM Assumptions](/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/) · [9router's Deploy Broke Twice](/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/) · [9router TLS](/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/) · [Part 2: A Go + SQLite Analytics Beacon](/posts/part-2-privacy-first-analytics-backend/)
