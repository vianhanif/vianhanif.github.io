---
layout: page
title: "Part 2: A Privacy-First Analytics Backend for My Jekyll Blog"
date: 2027-01-18
linked_posts:
  - /posts/part-2-privacy-first-analytics-backend/
status: draft
---

# Medium Prep

## Content to Copy

My blog is a static Jekyll site. No application server, no database, no login. Part 1 was about why I wanted reader counts and why I refused a third-party tracker. This is the build: a small Go service behind the existing Cloudflare tunnel, SQLite on disk, three endpoints — write, read, health — and a privacy model that depends on deleting a key every night.

The obvious design — hash the visitor's IP and user agent, store the digest — looks anonymous and isn't. An unsalted `SHA-256(ip + ua + date)` is reversible, because both inputs are guessable: user-agent strings are a small known set, IP addresses cluster. The design I shipped uses `HMAC-SHA256` with a random 32-byte key per day, stored `0600`. At rollover the day's digests are counted into a daily histogram, the raw rows are deleted, and the key is zeroed and unlinked. A missing past-day key fails `503` — never a silent fallback to an unsalted hash. Privacy is a lifecycle: "anonymous" has to mean "cannot be reversed later".

→ Full story: https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/

Two smaller lessons came out of the same work. First, behind a tunnel the visitor IP arrives in a forwarded header, which is an assertion by the network rather than a fact about the visitor: my container deployment trusts the whole shared Docker bridge, so any neighbouring container could inject the header and poison the counts. Naming the tunnel's single address instead is the fix, and it is not shipped yet. Second, the reader-count badge was a Liquid include that wrote through `document.currentScript.parentElement.innerHTML` — harmless on a single post page, destructive on list pages where it renders once per card and replaced each card's whole meta row. The rewrite emits its own badge and sets `textContent` on it only; a reusable component must mutate what it created.

The lesson I keep: I asked "what can I store?" when the better question was "what can I destroy?" Store the aggregate, not the event — `day, slug, unique_visitors` is the only durable table, and I would rather add a feature later than delete a field I should never have collected.

## Tags for Medium
[analytics], [privacy], [web-development], [technical], [self-hosted]

## Publish Timing
→ Blog: 2027-01-18
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall
