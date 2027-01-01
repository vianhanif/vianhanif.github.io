---
title: "Part 2: A Go + SQLite Analytics Beacon for My Jekyll Blog"
date: 2027-01-18
tags: [analytics, technical, personal]
layout: post
image:
  path: /assets/img/part-2-privacy-first-analytics-backend.png
  alt: "Title card: Part 2 — A Go + SQLite Analytics Beacon for My Jekyll Blog"
---

My blog is a static Jekyll site — a generator that turns Markdown files into plain HTML — with no server, no database, and no login. That is cheap and private, but it also means there is nothing sitting on a server to count readers. [Part 1](/posts/part-1-why-i-need-analytics-for-my-personal-blog/) explained why I wanted reader counts without handing that job to a third-party tracker. This post covers the counting itself: a small Go service behind a Cloudflare Tunnel, SQLite on disk, three endpoints, and a privacy model that depends on deleting a key every night.

## A hash of an IP address is not anonymous

The obvious design — hash the visitor's IP address and user agent, store the digest — looks anonymous and isn't. An unsalted `SHA-256(ip + ua + date)` is guessable by brute force: user-agent strings are a small, known set and IP addresses cluster, so anyone holding the table can rebuild the input.

The service I shipped uses a keyed hash — an HMAC — whose key expires. Each day (in the blog's own time zone) gets a random 32-byte key written to a `0600` file, readable only by its owner, and used as `HMAC-SHA256(K_day, ip + "\x00" + ua)`. Only the current day's digests live in the database, and that day's key sits in a file beside it. At rollover the digests are counted into a daily histogram, the raw rows are deleted, and the key is zeroed in memory and unlinked. A missing past-day key is never regenerated — the request fails `503` instead of falling back to an unsalted hash.

**Finding.** Privacy is a lifecycle, not a hash function. "Anonymous" has to mean "cannot be reversed later", and that is a property of destroying the key. A pseudonym you can't delete is a record with extra steps.

## A forwarded header is a claim, not a fact

Behind a Cloudflare Tunnel — the proxy that publishes a local service on a public hostname — the connection arrives from the tunnel process, and the real visitor IP comes in a request header. The service honours that header only from peers inside a configured trusted range, and out of the box it trusts only loopback.

My tunnel runs in a separate container, so I opened the range to the whole shared Docker bridge subnet. That is wider than needed: every other container on that network can send the header too, so any one of them could poison the counts. The correct scope is the single peer that terminates the tunnel, by its address — not the subnet its neighbours happen to share. That tightening is not shipped yet, but the principle is fixed: a forwarded-IP header is an assertion by the network, not a fact about the visitor.

**Finding.** Trust the header from the one peer that terminates the connection, and scope that trust by address, not by subnet.

## A partial that writes through its parent is single-use

The reader count is a Liquid include — a Jekyll template partial — rendered on the post page, the home-page cards, and the archives list. The first version wrote the count through `document.currentScript.parentElement.innerHTML`, which is harmless on a single post page, where the parent is the wrapper placed there for exactly this.

On a list page the include renders once per card, and `innerHTML =` replaced whatever surrounded it — the whole meta row, date and tags included. The rewrite emits its own badge and sets `textContent` on the value span only, then removes just that badge if the request fails. The lesson generalises: a component that writes through its parent is single-instance by construction; reuse it in a loop and it deletes its neighbours.

Each badge fetches its own count — one request per card on home and archives. That is fine at this size; a batch endpoint is a small change if the lists grow. Scroll depth, referrers, and sessions are not collected at all: the only durable data is a daily per-post aggregate — `day, slug, unique_visitors`.

## Final findings

1. **Anonymity is a deletion schedule.** Choose a retention window, then make the data unrecoverable when it closes.
2. **Fail closed.** If the key is gone, refuse the write rather than degrade to a guessable hash.
3. **Forwarded headers are claims.** Trust them only from the peer you control, by address, not by subnet.
4. **A shared component owns its own DOM.** Writing through a parent is a single-instance assumption; loops expose it.
5. **Store the aggregate, not the event.** "Unique visitors per post per day" answers the question I actually have.

**Sources:** [Part 1](/posts/part-1-why-i-need-analytics-for-my-personal-blog/) · [reader count display on post lists (PR #14)](https://github.com/vianhanif/vianhanif.github.io/pull/14) · [privacy page](/privacy/) · [Go `crypto/hmac`](https://pkg.go.dev/crypto/hmac) · [RFC 2104 (HMAC)](https://www.rfc-editor.org/rfc/rfc2104) · [`X-Forwarded-For` (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For) · [`Document.currentScript` (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript)
