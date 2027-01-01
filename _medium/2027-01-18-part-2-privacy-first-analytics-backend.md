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

Part 1 — [Why My Jekyll Blog Needs Privacy-First Analytics](https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/) — set the goal: measure readership without surveillance. This post is how the counting works.

My blog is a static Jekyll site — a generator that turns Markdown into plain HTML — with no server, no database, and no login. That makes it cheap and private, but it leaves nothing on a server to count readers. The counting is handled by a small Go service in a container on the VPS I already use, published through my existing Cloudflare Tunnel — the proxy that exposes a local service on a public hostname. It stores its data in SQLite (a single-file database), exposes three routes, and treats privacy as a deletion schedule: the visitor fingerprint is keyed with a secret that is destroyed every night. Scope: the counting backend and the public badge that reads it — no cookies, no scroll depth, no referrers, no sessions.

**Problem**

The obvious design — hash the visitor's IP address and user agent (the browser's self-reported identity string), store the digest — looks anonymous and isn't. An unsalted `SHA-256(ip + ua + date)` is guessable by brute force: user-agent strings are a small, known set and IP addresses cluster, so anyone holding the table can rebuild the input.

Two more assumptions failed the same way. Behind a proxy, the visitor's IP arrives in a request header, and a header is an assertion by the network, not a fact about the visitor. And the reader count is a Liquid include — a Jekyll template partial — that I first reused on list pages, where writing through its parent element deleted the surrounding card.

**What I did**

I shipped a Go service with three routes: `POST /a/v` records a visit, `GET /a/v/{slug}` returns the public count, and `GET /a/v/health` answers `{"status":"ok"}`.

The service uses a keyed hash — an HMAC (hash-based message authentication code) — whose key expires. Each day (midnight Asia/Jakarta) gets a random 32-byte key written to a `0600` file readable only by its owner, and used as `HMAC-SHA256(K_day, ip + "\x00" + ua)`. Only that day's digests sit in the database. Rollover runs at startup and every fifteen minutes, and is idempotent: it counts the day's digests into a `daily_histogram` row, deletes the raw `visit_digest` rows, then unlinks the key file and zeroes the key in memory. The public number is the sum of the histograms plus today's pending digests. A missing key is never regenerated — the request fails `503` rather than falling back to an unsalted hash.

Behind the tunnel the connection arrives from the tunnel process, so the real visitor IP comes in a forwarded header. The service honours `CF-Connecting-IP`, then `True-Client-IP`, then the last `X-Forwarded-For` hop, but only from peers inside a configured trusted range; out of the box that range is loopback only.

My tunnel runs in a separate container, so I opened the range to the whole shared Docker bridge subnet. That is wider than needed: every other container on that network can send the header too, so any one of them could poison the counts. The correct scope is the single peer that terminates the tunnel, by its address — not the subnet its neighbours happen to share. That tightening was not shipped when I wrote this, but the principle is fixed: a forwarded-IP header is an assertion by the network, not a fact about the visitor.

The badge is a self-contained include. The first version wrote the count through `document.currentScript.parentElement.innerHTML`, which is harmless on a single post page, where the parent is the wrapper placed there for exactly this. On a list page the include renders once per card, and `innerHTML =` replaced whatever surrounded it — the whole meta row, date and tags included. The rewrite emits its own badge, sets `textContent` on the value span only, and removes just that badge if the request fails. It renders on the post page, the home-page cards, the archives list, and the related-post cards. Each badge fetches its own count — one request per card; a batch endpoint is a small change if the lists grow.

Scroll depth, referrers, and sessions are not collected at all. The API still returns `avg_depth: 0` because the column exists; the collection never did. The only durable data is a daily per-post aggregate: day, slug, unique visitors.

**Final findings**

1. **Anonymity is a deletion schedule.** Choose a retention window, then make the data unrecoverable when it closes.
2. **Fail closed.** If the key is gone, refuse the write rather than degrade to a guessable hash.
3. **Forwarded headers are claims.** Trust them only from the peer you control, by address, not by subnet.
4. **A component must own the page element it writes.** Writing through a parent is a single-instance assumption; loops expose it.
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
