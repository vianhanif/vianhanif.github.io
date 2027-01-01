---
title: "My AI Stack Got Boring — That Was the Point"
date: 2027-01-21
tags: [personal, technical, infrastructure]
layout: post
permalink: /posts/my-ai-stack-got-boring/
image:
  path: /assets/img/my-ai-stack-got-boring.png
  alt: "Thumbnail card: My AI Stack Got Boring — That Was the Point"
---

The stack I set out to build eight months ago is now the least interesting thing I run. It routes my requests, keeps a handful of containers alive, and shows me a reader count that is honestly measured. I don't write about it most weeks anymore — and that silence, not the activity, is what the whole project was for. I just didn't know it in May.

I started from a cost-and-independence argument. [Why I Left GitHub Copilot](/posts/why-i-left-github-copilot/) was about a vendor changing a default on me, and my answer was to own the pieces. By [This Is My ADE](/posts/this-is-my-ade/) I'd named the goal: "the real win isn't reliability. It's interchangeability." Every layer swappable, nothing else noticing. Looking back, I got the destination roughly right and the reason nearly wrong.

**What I got wrong was the word I used**

I claimed interchangeability as if it were a tested property. It wasn't. After that July post, I never once actually swapped the provider layer — and almost nothing I published afterward was about swapping or cost. The evidence for the bet holding is silence, not a test. I should say that plainly: the interchangeability I promised is still an unrun experiment.

But the silence points at something real. What I kept writing about was never the router. It was the seams — the places where two pieces of a stack I owned met, and where a label stood in for a fact.

A process ID file that looked like a live tunnel and wasn't ([Your PID File Is a Lie](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)). A web dashboard that answered while the API client I actually ship could not attach ([Rebuilding My Agent Sandbox](/posts/rebuilding-my-agent-sandbox/)). An IAM trust policy naming the pod that mounts a secret instead of the pod that calls for it ([Two Wrong IAM Assumptions](/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/)). A firewall I closed before provisioning the caller I still needed ([9router's Deploy Broke Twice](/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/)). A tailnet door I assumed was optional until I checked who dialed it ([9router TLS](/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)).

Read as a list these look like separate incidents. They aren't. They are one mistake, repeated: I trusted what a layer claimed about itself instead of checking what it did for the client that mattered. In July I wrote that "the reliability of the whole stack is determined by the weakest recovery path." That was half right. The weaker spot is the weakest trust assumption in a seam I built myself. A forwarded header is an assertion, not a fact. A "sidecar" is a hypothesis, not a process. An installer's "optional" is a promise nobody is obligated to keep. When you own every layer, no vendor owns that gap for you — which was the bargain I made and didn't fully price.

**What changed in how I work**

Three habits now cost me less than the incidents they replace.

Verify with the client you actually ship. A dashboard proves a server can talk to itself. The test only counts when it exercises the consumer that fails — the API client, the deploy runner, the reader's browser. If a check can never fail, it measures nothing.

Provision the caller before you close the door. The deploy broke because I tightened SSH to my tailnet before GitHub's runners had a key. Auth has to match the consumer, and the consumer's access has to exist before the thing it walks through goes away.

Measure before you maintain. One command turned an 84 MB vendored checkout I'd been treating as infrastructure into three files worth keeping. Cheaper than the belief it replaced — if you run it before you keep carrying the thing.

There's a quieter growth underneath, and it matters more. In October I noticed the dashboard had grown into a service I checked once a week and I made it optional ([When the Dashboard Became Optional](/posts/when-the-dashboard-became-optional/)). That was the turn: I stopped asking "what should always be running" and started asking "what deserves to be running at all." The stack today is smaller than it was then — a tool you can turn on is not the same as a service you owe uptime to.

**Where this is going**

The last build closed the loop the whole project was missing. For months I owned a stack that couldn't see itself; now the reader counter in [Part 2](/posts/part-2-privacy-first-analytics-backend/) reports what actually happened to this site, and it took two more failed assumptions to land there — a header that isn't a fact about the visitor, and a component that must own the page element it writes. The stack now observes itself instead of just running.

I'd do the ordering differently if I could: treat ownership as an operations commitment from day one, not a cost win that turns into one; run the one interchangeability test I still haven't run instead of claiming it; and default every new piece to optional. But the destination holds. The point of owning the stack was never to keep it interesting. It was to make it trustworthy enough that I stop thinking about it — and trust, it turns out, is built one verified seam at a time.

**Final findings**

1. A label is a claim — a PID file, an "optional" dependency, a trust-policy subject, a forwarded header, a "sidecar" you never confirmed was running.
2. Verify with the client that matters; a check that can never fail proves nothing.
3. Match auth to the consumer, and provision the caller's access before you close the door.
4. Measure before trusting a name; one command can turn an assumption into three facts worth keeping.
5. Owning the layer means inheriting every trust boundary in it — and a boring stack is the evidence you're keeping that promise.

**Sources:** [Why I Left GitHub Copilot](/posts/why-i-left-github-copilot/) · [This Is My ADE](/posts/this-is-my-ade/) · [Your PID File Is a Lie](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/) · [When the Dashboard Became Optional](/posts/when-the-dashboard-became-optional/) · [Rebuilding My Agent Sandbox](/posts/rebuilding-my-agent-sandbox/) · [Two Wrong IAM Assumptions](/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/) · [9router's Deploy Broke Twice](/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/) · [9router TLS](/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/) · [Part 2: A Go + SQLite Analytics Beacon](/posts/part-2-privacy-first-analytics-backend/)
