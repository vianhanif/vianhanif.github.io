---
title: "Part 2: A Privacy-First Analytics Backend for My Jekyll Blog"
date: 2027-01-18
tags: [analytics, technical, personal]
layout: post
image:
  path: /assets/img/part-2-privacy-first-analytics-backend.png
  alt: "Title card: Part 2 — A Privacy-First Analytics Backend for My Jekyll Blog"
---

My blog is a static Jekyll site: no server, no database, no login. [Part 1](/posts/part-1-why-i-need-analytics-for-my-personal-blog/) explained why I wanted reader counts without a third-party tracker. This post covers the counting itself: a small Go service behind a Cloudflare Tunnel, SQLite, three endpoints, and a privacy model that depends on deleting a key every night.

## A hash of an IP address is not anonymous

The obvious design — hash the visitor's IP and user agent, store the digest — looks anonymous and isn't. An unsalted `SHA-256(ip + ua + date)` is guessable by brute force: user-agent strings are a finite known set and IP addresses cluster, so anyone holding the table can rebuild the input.

I used a keyed hash — an HMAC — whose key expires. Each day gets a random 32-byte key in a `0600` file, used as `HMAC-SHA256(K_day, ip + "\x00" + ua)`. Only the current day's digests live in the database; that day's key sits in a file beside it. At rollover the digests are counted into a daily histogram, the raw rows are deleted, and the key is zeroed in memory and unlinked. A missing past-day key is never regenerated — the request fails `503` instead of falling back to an unsalted hash.

**Finding.** Privacy is a lifecycle, not a hash function. "Anonymous" has to mean "cannot be reversed later", and that is a property of destroying the key. A pseudonym you can't delete is a record with extra steps.

## Who is allowed to say who the visitor is

Behind a Cloudflare Tunnel — the proxy that publishes a local service on a public hostname — the connection arrives from the tunnel process, and the real visitor IP comes in a request header. The service honours that header only from peers inside a configured trusted range.

Out of the box the service trusts only loopback. My tunnel runs in a separate container, so I opened the range to the whole shared Docker bridge subnet. That is wider than needed: every other container on that network can send the header too, so any one of them could poison the counts. Naming the tunnel's single address instead of its subnet is the fix, and it is not shipped yet.

**Finding.** A forwarded-IP header is an assertion by the network, not a fact about the visitor. Trust it from the one peer that terminates the connection, not the subnet your services happen to share.

## The include that ate the card

The reader count is a Liquid include — a Jekyll template partial — used on the post page, home cards, and the archives list. The original wrote through `document.currentScript.parentElement.innerHTML`, which was harmless on a single post page: the parent was the stats wrapper, placed there for exactly this.

On a list page the include renders once per card, and `innerHTML =` replaced whatever surrounded it — the whole meta row, date and tags included. The rewrite emits its own badge and sets `textContent` on the value span only, removing just that badge on a failed request. A partial that writes through its parent is single-use by construction: reuse it in a loop and it deletes its neighbours.

Each badge fetches its own count — one request per card on home and archives. Fine at this size; a batch endpoint is a small change if lists grow. Scroll depth, referrers, and sessions are not in the schema at all: the only durable table is `day, slug, unique_visitors`.

## Final findings

1. **Anonymity is a deletion schedule.** Choose a retention window, then make the data unrecoverable when it closes.
2. **Fail closed.** If the key is gone, refuse the write rather than degrade to a guessable hash.
3. **Forwarded headers are claims.** Trust them only from the peer you control, by address, not by subnet.
4. **A shared component owns its own DOM.** Writing through a parent is a single-instance assumption; loops expose it.
5. **Store the aggregate, not the event.** "Unique visitors per post per day" answers the question I actually have.

**Sources:** [Part 1](/posts/part-1-why-i-need-analytics-for-my-personal-blog/) · [reader count display on post lists (PR #14)](https://github.com/vianhanif/vianhanif.github.io/pull/14) · [privacy page](/privacy/) · [Go `crypto/hmac`](https://pkg.go.dev/crypto/hmac) · [RFC 2104 (HMAC)](https://www.rfc-editor.org/rfc/rfc2104) · [`X-Forwarded-For` (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For) · [`Document.currentScript` (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript)
