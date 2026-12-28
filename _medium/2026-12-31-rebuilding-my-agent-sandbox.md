---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
status: draft
---

# Medium Prep

## Content to Copy

My agent sandbox is the piece of infrastructure I demo and never maintain. It is one OpenCode container on a Tencent Cloud VPS, behind a Cloudflare tunnel, routing model calls through 9router. This week, one afternoon broke it in three places. For each one: the problem, what I did, and what I actually learned — then the final findings, including the limitation I'm accepting for now.

### Problem 1: the client couldn't see the server

My desktop app runs OpenCode 2.6.7; the sandbox ran 1.18.30, which is V1. OpenCode V1→V2 is an intentional breaking change to the server API, so a V2 client cannot attach to a V1 server.

What fooled me: the browser worked the whole time. That web UI was served by the V1 server itself — it could never fail to talk to itself. It hid the mismatch for months.

**What I did.** Migrated the server to V2. V2 ships as `@opencode/cli`; the old `opencode-ai` name stops at 1.19.x. I installed the new package, ran `opencode serve --hostname 0.0.0.0 --port 4096`, pointed the in-container tmux TUI at `http://127.0.0.1:4096`, and paired the desktop app with a one-time link from `opencode pair` (links expire in five minutes).

**Finding.** A self-hosted V1 web UI looks healthy while every V2 client is refused. The web UI proves nothing about API compatibility — test with the client you actually use.

### Problem 2: the lock locked out the only client I wanted

While in there, I added Cloudflare Access as an email allowlist on the tunnel. The CLI and desktop app immediately stopped working. The browser still loaded.

**What I did.** Removed Access and kept a simpler perimeter: a token-managed tunnel, no published host ports, and HTTP Basic auth. Both the desktop app and the CLI attached again.

**Finding.** Access answers unauthenticated requests with a 302 to `/cdn-cgi/access/login`. A browser follows that. An API client does not — it gets the 302, lands on HTML, and hangs. I had added a lock that only the wrong visitors had a key to. SSO is browser-shaped: for non-browser clients use an Access service token or a WAF/IP rule, never an interactive login.

### Problem 3: the rulebook came with 84 MB of baggage

A folder I assumed was a running service, `~/.firstmate`, turned out to be a vendored checkout I'd forgotten about.

**What I did.** Measured it instead of assuming: an 84 MB checkout with 273 scripts and no daemon. Its real job was supplying a 51 KB `AGENTS.md`, a tmux working directory, and some dead configs. I replaced it with my own pinned agents repository, cloned during the image build, its `AGENTS.md` copied to `~/.config/opencode` at boot. The image dropped 84 MB and 273 scripts, and sessions now open in `~/projects`. Then CI failed: the deploy step assumed the repo's default branch was `main`, but it is `master` — a one-line fix.

**Finding.** "Sidecar" is an assumption, not a fact — a directory with a pile of scripts is not a running service until you prove it is. And pinning a SHA also pins the ref you resolve it from; check the default branch before the pipeline does.

### Final findings

1. V1→V2 breaks server and client together — test with the real client, not the self-hosted web UI.
2. SSO is browser-shaped — Cloudflare Access stalls API clients; use service tokens or WAF/IP rules for APIs.
3. A perimeter is not a boundary by itself — the tunnel plus Basic auth worked once interactive login was gone.
4. Measure before you trust a "sidecar" — 84 MB and 273 scripts were one 51 KB rulebook.
5. Pinning a SHA still resolves a ref — CI broke on `main` vs `master`.
6. Containment is an accepted interim limitation — see below.

### The limitation I'm putting on the agentic server for now

Containment is the limitation I've chosen to accept in the meantime — a constraint on my own agentic server, not a plan I'm proposing for anyone else's setup.

Right now the boundary is shallow, and I know it. My permissions block stops the agent editing its own config and the usual env-dump commands, but I treat that as a speed bump, not a boundary. The part that actually does the work is scoped credentials: I dropped the GitLab token and the AWS credentials, so the sandbox now holds only a GitHub token and the 9router keys. Less convenient, and honest about what this box is actually allowed to touch.

That's the whole limitation: a narrow credential surface plus a permissions speed bump, and no hard isolation yet. It's not where I want it to end, but it's the trade I'm willing to run with in the meantime.

→ Full story: https://vianhanif.link/posts/rebuilding-my-agent-sandbox/

## Tags for Medium
opencode, self-hosted, infrastructure, developer-tools, technical

## Publish Timing
→ Blog: December 31, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall
