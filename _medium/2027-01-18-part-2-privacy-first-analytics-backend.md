---
layout: page
title: "Part 2: A Go + SQLite Analytics Beacon for My Jekyll Blog"
date: 2027-01-18
linked_posts:
  - /posts/part-2-privacy-first-analytics-backend/
status: draft
---

# Medium Prep

## Content to Copy

Part 1 — [Why My Jekyll Blog Needs Privacy-First Analytics](https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/) — set the goal. I wanted to measure readership without surveillance. This post explains how the counting works.

My blog is a static Jekyll site. Jekyll turns Markdown into plain HTML. My site has no server, no database, and no login. That makes it cheap and private. But it leaves nothing on a server to count readers.

A small Go service does the counting. It runs in a container on the VPS I already use. It is published through my existing Cloudflare Tunnel, a proxy that exposes a local service on a public hostname. The service stores its data in SQLite, a single-file database. It exposes three routes. Anonymity depends on one thing: the visitor fingerprint is keyed with a secret I destroy every night.

Scope: the counting backend and the public badge that reads it. No cookies, no scroll depth, no referrers, no sessions.

**Problem**

The obvious design looks anonymous, but it is not. It hashes the visitor's IP address and user agent, then stores the digest. The user agent is the browser's self-reported identity string.

```
unsalted: SHA-256(ip + ua + date)
```

That is easy to guess by brute force. User-agent strings are a small, known set. IP addresses cluster. So anyone holding the table can rebuild the input.

Two more assumptions failed the same way. Behind a proxy, the visitor's IP arrives in a request header. A header is an assertion by the network, not a fact about the visitor.

The reader count is also a Liquid include, a Jekyll template partial. I first reused it on list pages. There, writing through its parent element deleted the surrounding card.

**What I did**

I shipped a Go service with three routes:

```
POST /a/v           record a visit
GET  /a/v/{slug}    public count
GET  /a/v/health    {"status":"ok"}
```

The service uses a keyed hash. This is an HMAC, short for hash-based message authentication code. Its key expires.

```
key file:  0600, owner-read only, random 32 bytes per day
day:       midnight Asia/Jakarta
hash:      HMAC-SHA256(K_day, ip + "\x00" + ua)
```

Only that day's digests sit in the database. Rollover runs at startup and every fifteen minutes. It is idempotent, so running it twice gives the same result. It counts the day's digests into a `daily_histogram` row. Then it deletes the raw `visit_digest` rows. Then it unlinks the key file and zeroes the key in memory.

The public number is the sum of the histograms plus today's pending digests. A missing key is never regenerated. The request fails with `503` instead of falling back to an unsalted hash.

Behind the tunnel, the connection comes from the tunnel process. So the real visitor IP arrives in a forwarded header. The service reads these headers in order:

```
1. CF-Connecting-IP
2. True-Client-IP
3. last X-Forwarded-For hop
```

It trusts these headers only from peers inside a configured range. Out of the box, that range is loopback only.

My tunnel runs in a separate container. So I opened the range to the whole shared Docker bridge subnet. That is wider than needed. Every other container on that network can send the header too. Any one of them could poison the counts.

The correct scope is the single peer that ends the tunnel, found by its address. Not the subnet its neighbours happen to share. I had not shipped that tightening when I wrote this. But the principle is fixed. A forwarded-IP header is an assertion by the network, not a fact about the visitor.

The badge is a self-contained include. The first version wrote the count through the parent element:

```js
document.currentScript.parentElement.innerHTML = ...
```

That is harmless on a single post page. There, the parent is the wrapper placed there for exactly this purpose. On a list page the include renders once per card. There, `innerHTML =` replaced whatever surrounded it, including the whole meta row, date and tags.

The rewrite emits its own badge. It sets `textContent` on the value span only. It removes just that badge if the request fails. It renders on the post page, the home-page cards, the archives list, and the related-post cards. Each badge fetches its own count, so that is one request per card. A batch endpoint is a small change if the lists grow.

Scroll depth, referrers, and sessions are not collected at all. The API still returns this field because the column exists:

```json
{"avg_depth": 0}
```

The collection never did. The only durable data is a daily per-post aggregate: day, slug, unique visitors.

**Final findings**

1. **Anonymity depends on deletion.** Pick a retention window. When it closes, make the data unrecoverable.
2. **Fail closed.** If the key is gone, refuse the write. Do not fall back to a guessable hash.
3. **Forwarded headers are claims.** Trust them only from the peer you control, by address, not by subnet.
4. **A component must own the page element it writes.** Writing through a parent assumes a single instance. Loops expose that.
5. **Store the aggregate, not the event.** "Unique visitors per post per day" answers the question I actually have.

→ Full story: https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/

## Tags for Medium
personal, technical, analytics

## Publish Timing
→ Blog: January 18, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL to https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] Mirror of the blog post; canonical points to the blog post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources
- [Part 1 — Why My Jekyll Blog Needs Privacy-First Analytics](https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/)
- [Reader count display on post lists (PR #14)](https://github.com/vianhanif/vianhanif.github.io/pull/14)
- [Privacy page](https://vianhanif.link/privacy/)
- [Go `crypto/hmac`](https://pkg.go.dev/crypto/hmac)
- [RFC 2104 (HMAC)](https://www.rfc-editor.org/rfc/rfc2104)
- [`X-Forwarded-For` (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For)
- [`Document.currentScript` (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript)
