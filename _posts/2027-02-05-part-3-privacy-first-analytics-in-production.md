---
title: "Part 3: Privacy-First Analytics in Production — What Shipped and What the Numbers Say"
date: 2027-02-05
tags: [personal, technical, analytics]
layout: post
image:
  path: /assets/img/part-3-privacy-first-analytics-in-production.png
  alt: "Diagram: a browser beacon on a post page sends POST /a/v to the Go service at analytics.vianhanif.link behind the Cloudflare tunnel; the service hashes the visitor with a 32-byte daily HMAC key erased at rollover, stores only daily per-post unique visitor aggregates in SQLite (avg_depth stays 0), and a public badge reads GET /a/v/{slug} to show the count."
---

Part 1 — [Why My Jekyll Blog Needs Privacy-First Analytics](/posts/part-1-why-i-need-analytics-for-my-personal-blog/) — set the goal. Part 2 — [A Go + SQLite Analytics Beacon for My Jekyll Blog](/posts/part-2-privacy-first-analytics-backend/) — covered the counting design. This post closes the loop. It says what went live, what the early numbers show, and where the result differs from the first plan.

Some terms first. SQLite is a single-file database. An endpoint is one URL path on the service. A badge is the small eye icon and count shown next to a post title. An aggregate is a summary number, not a stored visitor record.

## What shipped

The service is live at `analytics.vianhanif.link`. It is written in Go and stores its data in SQLite. It sits behind the same Cloudflare Tunnel that other things on my site use. The blog turns it on with two lines in `_config.yml`:

```yaml
analytics_beacon:
  enabled: true
  endpoint: "https://analytics.vianhanif.link"
```

The service exposes three routes:

```
POST /a/v           record a visit
GET  /a/v/{slug}    public count
GET  /a/v/health    {"status":"ok"}
```

I checked the health route while writing this post:

```
$ curl https://analytics.vianhanif.link/a/v/health
{"status":"ok"}
```

One visit is hashed, not stored. The service builds an HMAC-SHA256 digest from the visitor IP, the request user agent, and a secret key. An HMAC is a keyed hash: you cannot check a guess without the key. The key is 32 random bytes, written to a `0600` file, and it changes every Asia/Jakarta day. At day rollover the service aggregates the day's digests, deletes the raw digest rows, unlinks the key file, and zeroes the key in memory. If the key is missing, the write fails with `503`. It never falls back to a weaker hash.

Only two tables exist. One holds today's digests. The other holds the daily summary:

```
visit_digest(day, slug, digest)       -- today only, deleted at rollover
daily_histogram(day, slug, unique_visitors, avg_depth)
```

The `avg_depth` column stays at `0`. Scroll depth was dropped, so nothing ever writes to it. The column exists only so the JSON shape stays stable.

The public count is a small badge. It appears on the post page, the home-page cards, the archives list, and the related-post cards. The include owns its own `<span>` element and writes the number with `textContent`. That rewrite fixed the list-page bug from Part 2, where writing through the parent element erased the whole card meta row. If a fetch fails, the badge removes itself. The privacy page says the same thing in plain words: no cookies, no stored IP, no referrers, no sessions, and public aggregate counts.

One small detail stays in the code. The page script still puts `referrer` and `ua` fields in the POST body. The service reads only `slug` from the body. The user agent it hashes comes from the request header (`r.UserAgent()`). Referrers are never stored.

## What the early numbers say

Traffic is very small. At the time of writing, counts are early single-digit numbers. For example:

```
GET /a/v/rebuilding-my-agent-sandbox
{"unique_visitors":2,"avg_depth":0}
```

So I cannot yet say which posts hold readers. That was one question from the old stub, and with this many visits it stays open. A single-digit sample says nothing about reader taste.

What the numbers do show is narrower, and still useful:

1. **The counting logic behaves as designed.** A visit writes one digest per day per slug. A repeat load by the same visitor on the same day hashes to the same digest, so it counts once. Tomorrow brings a new key, so the total grows by day. The tests from Part 2 cover the digest, the key file mode, rollover, and cleanup.
2. **The aggregate answers the real question.** I want "unique visitors per post per day". That is one small table. The public count is the sum of past histograms plus today's pending digests:

```sql
SELECT
  (SELECT COALESCE(SUM(unique_visitors),0) FROM daily_histogram WHERE slug=?1)
+ (SELECT COUNT(*) FROM visit_digest WHERE day=?2 AND slug=?1)
```

3. **Counts work end to end.** A post page fires the beacon. The service stores the digest. Each badge calls `GET /a/v/{slug}` and renders the number. That path runs on the live site today.

## What differs from the original plan

The archived October design promised three data points: unique visitors, average reading depth, and public counts. What shipped is one collected metric, unique visitors. Public counts shipped as the display, not as a metric. The other changes:

| Original plan (Oct 2026) | What shipped |
|---|---|
| `SHA-256(ip + ua + date)` | `HMAC-SHA256(K_day, ip + ua)`, key erased daily |
| Three data points | Unique visitors per post per day |
| Reading depth via scroll heartbeats | Dropped; `avg_depth` always `0` |
| `POST /a/v` returns a session token | `POST /a/v` returns `204`; no token, no session |
| New public service setup | Reuses the existing Cloudflare tunnel |
| Badge replaces the parent element | Badge owns its element and sets `textContent` |
| One stats fetch per page | One `GET` per card; batch endpoint is future work |

## Open items

- **Batch endpoint.** Each card makes its own request. That is fine at this size. If list pages grow, one batch call can replace it.
- **Rate limiting and slug enumeration.** `GET /a/v/{slug}` is open on purpose, but nothing limits requests yet. Anyone can probe slugs.
- **Retention.** Raw digests die every day. Aggregate rows have no deletion policy yet.
- **Scroll depth.** No reading-depth signal exists. Adding it later needs its own privacy design, not a small patch.

None of these block the live setup. They are the edges I can see from here.

**Sources:** [Part 1 — Why My Jekyll Blog Needs Privacy-First Analytics](/posts/part-1-why-i-need-analytics-for-my-personal-blog/) · [Part 2 — A Go + SQLite Analytics Beacon for My Jekyll Blog](/posts/part-2-privacy-first-analytics-backend/) · [privacy page](/privacy/) · [Go `crypto/hmac`](https://pkg.go.dev/crypto/hmac) · [Go `net/http` `Request.UserAgent`](https://pkg.go.dev/net/http#Request.UserAgent) · [`modernc.org/sqlite`](https://pkg.go.dev/modernc.org/sqlite) · [MDN `Document.currentScript`](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript) · [MDN `Request.keepalive`](https://developer.mozilla.org/en-US/docs/Web/API/Request/keepalive)
