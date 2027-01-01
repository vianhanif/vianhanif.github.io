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

**Problem.** My blog is a static site — a generator turns plain text files into finished pages — so there is no server and no database. That keeps it cheap and private, but it also means nothing is there to count readers. I wanted to know which posts get read, and I didn't want to hand that job to a third-party tracker.

**What I did.** I built a small counting service of my own, behind the private tunnel that already publishes my blog. Each visitor is turned into a fingerprint using a secret key, and the key is the whole trick: a new random one is made every day and deleted at the end of that day. Once the key is gone, the fingerprint can't be turned back into an IP address, and all the service keeps long-term is a daily count per post — not who visited, just how many.

**Finding.** Two smaller lessons came out of the same work. First, behind a tunnel the visitor's IP address arrives in a forwarded header, which is an assertion by the network rather than a fact — my setup trusts the whole shared container network, so any neighbour could fake the header and poison the counts; trusting exactly the one peer that ends the tunnel is the fix. Second, the badge that shows the count on each card originally wrote through its parent element, harmless on a single page but destructive on a list, where it replaced each card's whole meta row; a reusable component has to own the piece of the page it created.

**Final findings.**
1. Privacy is a deletion schedule: choose how long to keep data, then make it unrecoverable when the time is up.
2. Fail closed: if the key is gone, refuse the write instead of falling back to a weaker, guessable fingerprint.
3. A forwarded header is a claim: trust it only from the peer you control, by address, not by network.
4. A shared component owns its own piece of the page; writing through a parent breaks the moment you reuse it in a loop.
5. Store the aggregate, not the event: a daily visitor count per post answers the question without keeping a record of anyone.

→ Full story: https://vianhanif.link/posts/part-2-privacy-first-analytics-backend/

## Tags for Medium
analytics, technical, personal

## Publish Timing
→ Blog: 2027-01-18
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (blog publish day + 1)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources
- [Part 1 — Why My Jekyll Blog Needs Privacy-First Analytics](https://vianhanif.link/posts/part-1-why-i-need-analytics-for-my-personal-blog/)
- [Reader count display on post lists (PR #14)](https://github.com/vianhanif/vianhanif.github.io/pull/14)
- [Privacy page](https://vianhanif.link/privacy/)
- [Go `crypto/hmac`](https://pkg.go.dev/crypto/hmac)
- [RFC 2104 (HMAC)](https://www.rfc-editor.org/rfc/rfc2104)
