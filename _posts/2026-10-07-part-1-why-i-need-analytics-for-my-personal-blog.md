---
title: "Part 1: Why My Jekyll Blog Needs Privacy-First Analytics"
date: 2026-10-07
tags: [personal, technical, analytics]
layout: post
permalink: /posts/part-1-why-i-need-analytics-for-my-personal-blog/
---

This is Part 1 of a series on building privacy-first analytics for my Jekyll blog — a static site generated from Markdown, with no server, no database, and no third-party tracker. The question behind it: I publish stories regularly and have no idea whether anyone reads them. The goal: measure readership without surveillance — no cookies, no personal data (PII), no profiles — and show a public reader count on each post. This post is about why I changed my mind about analytics.

I spent my first few months of blogging writing into the void. Hit publish, share the link, and wait—for nothing. No comments, no emails, no signal that anyone had seen the words. It felt like shouting into an empty hallway.

For a long time, I wore my lack of analytics as a badge of honor. I told myself that a personal blog shouldn't be optimized like a marketing funnel. I didn't want to track people, didn't want the complexity of consent banners, and I certainly didn't want the surveillance culture of Google Analytics. I was using privacy as an excuse for inertia, and deep down, I knew it.

But the silence was its own kind of void.

The turning point was realizing that "analytics" doesn't have to mean surveillance. There's a persistent misunderstanding that understanding your audience requires invasive profiling. It doesn't. You can learn what matters without knowing who is doing the reading.

What if I could measure engagement without a single cookie? A public count of unique visitors per post — no scroll tracking, no identities, nothing stored about who was here. That's the whole metric: how many people read this, not who they are. It is a signal of what resonates.

That is the project I'm starting: a privacy-first analytics system built for my own Jekyll blog. No surveillance, just signal.

Plausible and Umami already show this approach is practical — Plausible with cookie-free analytics, Umami as open-source and self-hosted. I want to see how far I can take it rolling my own on a static site — and make the results public.

The goal isn't to optimize. I don't want to chase trends or write what's popular. What I want is simpler: to let readers see that a story is worth their time. If a post has 50 unique visitors, that's a signal — not to me, but to the next person scrolling the archive. "This one resonated. Maybe it resonates with you too."

My site is accumulating stories about what I build and what breaks. Without any signal, every post in the archive looks the same — a title, a date, silence. But some of those stories genuinely connected with people. I want that visible.

The lesson I'm carrying into the build: decide what you refuse to collect before you decide what to measure. An aggregate count per post is enough to tell whether a story landed; anything that needs a cookie or an identity to exist is a liability, not a feature. If a metric can't survive being deleted every night, it shouldn't be the metric.

If you've blogged, you know the frustration. You write because you have something to say. You stay because someone is listening. Analytics just makes that visible — not as a dashboard I hoard, but as a number on the page that says "this is worth reading."

In this series, I'll walk through the design, the implementation, and the live results. If you were building analytics for your own blog, what metrics would you want to see?

Next: [Part 2 — A Go + SQLite Analytics Beacon for My Jekyll Blog](/posts/part-2-privacy-first-analytics-backend/).

---

**Sources:** [Plausible Analytics privacy policy](https://plausible.io/privacy) (no cookies, no personal data) · [Umami](https://umami.is/) (open-source, self-hosted analytics) · [Part 2 — A Go + SQLite Analytics Beacon for My Jekyll Blog](/posts/part-2-privacy-first-analytics-backend/)
