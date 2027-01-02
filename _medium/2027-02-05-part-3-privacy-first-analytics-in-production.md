---
layout: page
title: "Part 3: Privacy-First Analytics in Production — What Shipped and What the Numbers Say"
date: 2027-02-05
linked_posts:
  - /posts/part-3-privacy-first-analytics-in-production/
  - /posts/part-2-privacy-first-analytics-backend/
  - /posts/part-1-why-i-need-analytics-for-my-personal-blog/
status: draft
---

# Medium Prep

## Content to Copy

This is the last part of a three-part series. In [Part 1](https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/) I said I wanted to know if anyone reads this blog, without surveillance. In [Part 2](https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/) I described the counting design. This post is the result: what is running now, what the first numbers say, and what changed from my first plan.

Short glossary. SQLite is a single-file database. An endpoint is one URL path on the service. A badge is the small eye icon and number next to a post title. An aggregate is a summary number, not a stored visitor record. An HMAC is a keyed hash. You cannot test a guess without the key.

**What shipped**

The service runs at `analytics.vianhanif.link`. It is a Go program with a SQLite file for data. It sits behind the same Cloudflare Tunnel as the rest of my site. Two lines in the blog config turn it on:

```yaml
analytics_beacon:
  enabled: true
  endpoint: "https://analytics.vianhanif.link"
```

It has three routes:

```
POST /a/v           record a visit
GET  /a/v/{slug}    public count
GET  /a/v/health    {"status":"ok"}
```

I checked the health route while writing: `curl https://analytics.vianhanif.link/a/v/health` returned `{"status":"ok"}`.

One visit is hashed, not stored. The service builds an HMAC-SHA256 digest from the visitor IP, the request user agent, and a secret key. The key is 32 random bytes in a `0600` file, readable only by its owner. The key changes every Asia/Jakarta day. At rollover the service aggregates the day's digests, deletes the raw rows, unlinks the key file, and clears the key in memory. If the key is missing, the write fails with `503`. It never falls back to a weaker hash.

Only two tables exist:

```
visit_digest(day, slug, digest)       -- today only, deleted at rollover
daily_histogram(day, slug, unique_visitors, avg_depth)
```

`avg_depth` stays at `0`. I dropped scroll depth, so nothing writes to that column. It exists only so the JSON shape stays stable.

The public count is a badge on the post page, the home-page cards, the archives list, and the related-post cards. The include owns its own element and writes the number with `textContent`. That rewrite fixed a list-page bug from Part 2, where writing through the parent element erased the whole card meta row. If a request fails, the badge removes itself. The privacy page states the same rules: no cookies, no stored IP, no referrers, no sessions, and public counts.

One small harm check remains in the code. The page script still sends `referrer` and `ua` fields in the POST body. The service reads only `slug` from the body. The user agent it hashes comes from the request header. Referrers are never stored.

**What the early numbers say**

Traffic is very small. At the time of writing, counts are early single-digit numbers. One post returns:

```
GET /a/v/rebuilding-my-agent-sandbox
{"unique_visitors":2,"avg_depth":0}
```

So I cannot yet say which posts hold readers. That was one question from an old stub, and at this size it stays open. Two visits say nothing about reader taste.

What the numbers do show is narrower and still useful.

First, the counting logic behaves as designed. A visit writes one digest per day per slug. A repeat load by the same visitor on the same day hashes to the same digest, so it counts once. Tomorrow brings a new key, so the total grows by day. The tests cover the digest, the key file mode, rollover, and cleanup.

Second, the aggregate answers the real question. I want unique visitors per post per day, so I store one small table. The public count is the sum of past histograms plus today's pending digests:

```sql
SELECT
  (SELECT COALESCE(SUM(unique_visitors),0) FROM daily_histogram WHERE slug=?1)
+ (SELECT COUNT(*) FROM visit_digest WHERE day=?2 AND slug=?1)
```

Third, counts work end to end. A post page fires the beacon. The service stores the digest. Each badge calls `GET /a/v/{slug}` and shows the number. That path runs on the live site now.

**What differs from the original plan**

The archived October design promised three data points: unique visitors, average reading depth, and public counts. The shipped version collects one metric, unique visitors. Public counts shipped as the display, not as a metric. The other changes:

| Original plan (Oct 2026) | What shipped |
|---|---|
| `SHA-256(ip + ua + date)` | `HMAC-SHA256(K_day, ip + ua)`, key erased daily |
| Three data points | Unique visitors per post per day |
| Reading depth via scroll heartbeats | Dropped; `avg_depth` always `0` |
| `POST /a/v` returns a session token | `POST /a/v` returns `204`; no token, no session |
| New public service setup | Reuses the existing Cloudflare tunnel |
| Badge replaces the parent element | Badge owns its element and sets `textContent` |
| One stats fetch per page | One `GET` per card; batch endpoint is future work |

**Open items**

The batch endpoint is future work. Each card makes its own request today. That is fine at this size. If list pages grow, one batch call can replace it.

Rate limiting and slug enumeration are not handled yet. `GET /a/v/{slug}` is open on purpose, but nothing limits requests. Anyone can probe slugs.

Retention is undecided for aggregates. Raw digests die every day. Aggregate rows have no deletion policy yet.

Scroll depth does not exist. Adding a reading-depth signal later needs its own privacy design, not a small patch.

None of these block the live setup. They are the edges I can see from here. A privacy-first service is judged by what it refuses to keep. On a small blog, the rest of the answers arrive late.

[→ Full story: https://vianhanif.link/posts/part-3-privacy-first-analytics-in-production/]

## Tags for Medium
personal, technical, analytics

## Publish Timing
→ Blog series: February 5, 2027 (Parts 1 and 2 preceded it)
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1 (February 6, 2027, 09:00 JKT)

## Notes

- [ ] Post Medium same day as blog publish — set canonical URL to https://vianhanif.link/posts/part-3-privacy-first-analytics-in-production/
- [ ] Schedule LinkedIn via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [Part 1 — Why My Jekyll Blog Needs Privacy-First Analytics](https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/)
- [Part 2 — A Go + SQLite Analytics Beacon for My Jekyll Blog](https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/)
- [Privacy page](https://vianhanif.link/privacy/)
- [Go `crypto/hmac`](https://pkg.go.dev/crypto/hmac)
- [Go `net/http` `Request.UserAgent`](https://pkg.go.dev/net/http#Request.UserAgent)
- [`modernc.org/sqlite`](https://pkg.go.dev/modernc.org/sqlite)
- [MDN `Document.currentScript`](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript)
- [MDN `Request.keepalive`](https://developer.mozilla.org/en-US/docs/Web/API/Request/keepalive)
