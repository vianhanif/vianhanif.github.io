---
layout: page
title: "workspace-notes: A Shared Engineering Context That Feeds My Review Worker"
date: 2027-01-30
linked_posts:
  - /posts/workspace-notes-shared-engineering-context/
blog_post: https://vianhanif.link/posts/workspace-notes-shared-engineering-context/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

Most review comments are not about code. They are about missing context. A reviewer rarely knows which other services depend on the changed lines.

I built a small private repo for my team to fix that. It holds one repo index, one service map, and one file of integration contracts. A CI job mirrors it to our Lark wiki so non-engineers can read it too.

Then I wired it into my review worker. Before the review starts, a `refs` stage matches the diff to the context docs. If the change touches an edge between two services, the matching contract loads as review context. The worker reads the diff next to the agreement it must respect.

Three details make it work:
- Contracts are dated and marked when a human verified them.
- House rules (read-only on prod, no secrets in the repo) live in a versioned file.
- Docs are evidence, not orders. The reviewer still owns its verdict.

One index for every service beats a wiki page per team.

#SoftwareEngineering #Architecture #Documentation #CodeReview #DevOps

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/workspace-notes-shared-engineering-context/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends with a rule
  - Comment: "Full story → https://vianhanif.link/posts/workspace-notes-shared-engineering-context/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
