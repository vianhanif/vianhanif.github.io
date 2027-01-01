---
layout: page
title: "Part 1: Why My Jekyll Blog Needs Privacy-First Analytics"
date: 2026-10-07
linked_posts:
  - /posts/part-1-why-i-need-analytics-for-my-personal-blog/
status: draft
---

# Medium Prep

## Content to Copy

I've been publishing stories on my blog for a few months now — technical deep-dives, postmortems, reflections on the tools I build and the things that break. Each one goes through the same ritual: write, review, hit publish, share the link, and wait. Usually nothing comes back. No comments, no replies, no signal that anyone actually read the words.

For a long time, I wore that silence as a badge of honor. A personal blog should be for yourself, right? Not a marketing funnel. I didn't want Google Analytics-style surveillance anywhere near my site. No cookies, no trackers, no consent banners. If someone read something and got value from it, that was enough. I didn't need to know.

But the silence got heavy. Not because I wanted validation — because I wanted readers to be able to find what's worth their time. When every post in the archive looks the same (a title, a date, silence), there's no way to tell which stories connected with people. I realized that analytics and surveillance aren't the same thing. You can measure engagement without a single cookie, without knowing who anyone is.

So I'm building it: a privacy-first analytics system for my Jekyll blog — a static site generated from Markdown, with no server, no database, and no third-party tracker. Public reader counts on every post — unique visitors per post, nothing about who they are — not as a dashboard I hoard, but as a number on the page that says "this one resonated." The goal isn't to chase trends. It's to let people know.

The lesson I'm carrying into the build: decide what you refuse to collect before you decide what to measure. An aggregate count per post is enough to tell whether a story landed; anything that needs a cookie or an identity to exist is a liability, not a feature. If a metric can't survive being deleted every night, it shouldn't be the metric.

This is the first post in a series where I design, build, and deploy the system. If you run a personal site and have felt the same tension between wanting signals and protecting privacy, I think you'll find something useful here.

→ Full story: https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/

## Tags for Medium
personal, technical, analytics

## Publish Timing
→ Blog: October 7, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
- [ ] Schedule LinkedIn via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources
- [Plausible Analytics privacy policy](https://plausible.io/privacy) (no cookies, no personal data)
- [Umami](https://umami.is/) (open-source, self-hosted analytics)
- [Part 2 — A Go + SQLite Analytics Beacon for My Jekyll Blog](https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/)
