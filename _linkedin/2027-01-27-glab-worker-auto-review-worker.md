---
layout: page
title: "glab-worker: Inside an Auto-Review Worker for GitLab Merge Requests"
date: 2027-01-27
linked_posts:
  - /posts/glab-worker-auto-review-worker/
blog_post: https://vianhanif.link/posts/glab-worker-auto-review-worker/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

My merge request reviews at work used to depend on how much time I had. Now a small Go worker starts the first review from a mention or an assignment.

It reads the MR once, runs a fixed set of review stages, and stops before posting unless policy allows it. I run it for the merge requests I review at work. It never approves or merges code. It writes a draft for a human. My team knows I use automation for reviews, and they have been happy with the results so far. My teammates still use their own tools.

Three details shape the design:
- The review is split into stages with gates. A failed gate blocks the next stage.
- Prior review comments are treated as evidence, not authority. The worker must still form its own verdict.
- Posting is a separate gate. Draft mode writes a local file. Auto mode is a per-target choice.

The next TODO is to make it reusable for other reviewers. I think it is close. The rule I keep: read once, check in order, write only through a gate.

#Go #GitLab #CodeReview #Automation #SoftwareEngineering

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/glab-worker-auto-review-worker/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule
  - Comment: "Full story → https://vianhanif.link/posts/glab-worker-auto-review-worker/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
