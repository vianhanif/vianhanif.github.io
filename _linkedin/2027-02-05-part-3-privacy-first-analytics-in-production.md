---
layout: page
title: "Part 3: Privacy-First Analytics in Production — What Shipped and What the Numbers Say"
date: 2027-02-05
linked_posts:
  - /posts/part-3-privacy-first-analytics-in-production/
  - /posts/part-2-privacy-first-analytics-backend/
  - /posts/part-1-why-i-need-analytics-for-my-personal-blog/
blog_post: https://vianhanif.link/posts/part-3-privacy-first-analytics-in-production/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

A tracker went live on my blog. It counts readers. It cannot name them.

The secret that would link two visits is deleted every night. Here is what shipped, what the first numbers say, and what I had to drop from the plan.

Three details stand out:

- One row per post per day. The only number is unique visitors. No cookies, no stored IP, no referrer, no session.
- The visitor key is 32 random bytes, readable only by its owner, and it is erased at midnight Asia/Jakarta. If the key is missing, the service refuses the write instead of guessing.
- I planned to measure reading depth too. I dropped it. The field is still there in the API and stays at zero.

The numbers are small. Early single-digit counts. So I cannot yet tell you which posts people read to the end. I can only tell you the counting works from page to badge.

That honesty is the useful part. A privacy design gets praised for what it refuses to collect. A small blog gets the rest of its answers late.

#Privacy #Analytics #Go #SQLite #SelfHosted #WebDevelopment

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/part-3-privacy-first-analytics-in-production/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA lives in the first comment only
  - Schedule the comment right after the post goes live
  - Wait 10-15 minutes before replying to comments
