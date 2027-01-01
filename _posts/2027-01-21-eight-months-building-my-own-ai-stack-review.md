---
title: "Eight Months Building My Own AI Stack: What Held, What Broke, and What I'd Change"
date: 2027-01-21
tags: [personal, technical, infrastructure]
layout: post
image:
  path: /assets/img/eight-months-building-my-own-ai-stack-review.png
  alt: "Thumbnail card: layered translucent planes with glowing nodes, teal on navy"
---

Since May 2026 this blog has followed one project: replacing a subscription AI coding tool with a stack I own — a model router (9router) behind a tunnel, an agent sandbox on a rented server, a deploy pipeline, and a privacy-first reader counter for this static Jekyll blog. Thirty-plus posts later, this is a look back at what I said I was optimizing for, what the incidents taught, and what I would change. It is a review of the published record, not a new build.

**What I said then**

I started from a cost-and-independence argument. [Why I Left GitHub Copilot](/posts/why-i-left-github-copilot/) ended on "Not a better subscription. A different model entirely." By [This Is My ADE](/posts/this-is-my-ade/) the goal had a name: "the real win isn't reliability. It's interchangeability." The operational state lived in one SQLite file, and I wrote then that there were "No external databases. No cloud services" — even though traffic already went through a Cloudflare tunnel. The point was that any layer could be swapped for another without the rest noticing.

**What the evidence shows now**

The interchangeability bet seems to have held — though the evidence is silence, not a test: after the summer, almost nothing I wrote was about swapping providers or cutting cost, and the provider layer became invisible. What I kept writing about instead was the infrastructure I had to own to keep the stack running — and many of those incidents rhymed: trusting a label, a header, or an assumption instead of checking the fact.

A process ID file that looked like a running tunnel ([Your PID File Is a Lie](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)). A dashboard that answered while the client I use could not attach ([Rebuilding My Agent Sandbox](/posts/rebuilding-my-agent-sandbox/)). An IAM trust policy naming the pod that mounts a secret instead of the pod that calls for it ([Two Wrong IAM Assumptions](/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/)). A secret guard that only saw today's diff ([My Dotfiles Secret Guard](/posts/the-secret-guard-aborted-my-push/)). A firewall I closed before provisioning the caller I still needed ([9router's Deploy Broke Twice](/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/)). A tailnet door I assumed was optional until I checked who dialed it ([9router TLS](/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/)).

The earlier line that "the reliability of the whole stack is determined by the weakest recovery path" was half right. The weaker spot is the weakest trust assumption in a seam I built myself — a forwarded header, a mount identity, an installer's "optional" label. When you own every layer, no vendor owns that gap for you.

**What I'd do differently**

I treated owning the stack as a cost win. It is also an operations commitment: every seam is now mine to verify. Two habits would have paid for themselves earlier. Test with the consumer you actually ship — a dashboard only proves a server can talk to itself — not the one that happens to pass. And provision the caller's access before you close the door they walk through.

**Final findings**

1. A label is a claim — a PID file, an "optional" dependency, a trust-policy subject, a forwarded header, a "sidecar" you never checked was running.
2. Verify with the client that matters; a check that can never fail proves nothing.
3. Match auth to the consumer, and provision the caller before you close the port.
4. Measure before trusting a name; one command can turn an assumption into three facts worth keeping.
5. Owning the layer means you inherit every trust boundary in it.

**Sources:** [Why I Left GitHub Copilot](/posts/why-i-left-github-copilot/) · [This Is My ADE](/posts/this-is-my-ade/) · [Your PID File Is a Lie](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/) · [Rebuilding My Agent Sandbox](/posts/rebuilding-my-agent-sandbox/) · [Two Wrong IAM Assumptions](/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/) · [My Dotfiles Secret Guard](/posts/the-secret-guard-aborted-my-push/) · [9router's Deploy Broke Twice](/posts/port-22-shut-ci-had-no-key-and-the-build-blamed-an-optional-dependency/) · [9router TLS](/posts/tailnet-tls-caddy-and-the-public-api-i-couldnt-make-private/) · [Part 2: A Go + SQLite Analytics Beacon](/posts/part-2-privacy-first-analytics-backend/)
