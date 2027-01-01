---
layout: page
title: "Eight Months Building My Own AI Stack: What Held, What Broke, and What I'd Change"
date: 2027-01-21
linked_posts:
  - /posts/eight-months-building-my-own-ai-stack-review/
blog_post: https://vianhanif.link/posts/eight-months-building-my-own-ai-stack-review/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

For eight months I've been writing about one project: replacing a subscription coding tool with a setup I built and own end to end — a routing service that picks the best AI model for each request, a sandboxed workspace where my coding agents run, and a small visitor counter for this blog. Thirty-plus posts later, I went back through the whole record.

The goal I started with was independence: swap any piece for another and nothing else should notice. That bet seems to have held — but the proof is silence, not a test. The swapping talk faded from the later posts. What I kept writing about instead was the setup I had to keep alive.

And many of those stories rhymed. A status file that looked like a running service. A dashboard that worked while the real client couldn't connect. A cloud access rule pointing at the task that fetches a secret instead of the task that actually uses it. A safety check that only scanned today's changes. A door I closed before handing a key to someone who still needed to get in.

Many of them rhymed: I trusted a label, a header, or an assumption instead of checking the fact.

That's the review I wrote — what I said I was optimizing for, what the incidents actually taught, and what I'd do differently. What would you have checked first?

#Engineering #Infrastructure #SelfHosting #DevOps #TechNotes

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/eight-months-building-my-own-ai-stack-review/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends on an open question hook
  - Comment: "Full story → https://vianhanif.link/posts/eight-months-building-my-own-ai-stack-review/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
