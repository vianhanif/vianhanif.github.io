---
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Backfiring Lock, and One Rulebook"
date: 2026-12-31
tags: [opencode, 9router, infrastructure, technical, postmortem]
layout: post
image:
  path: /assets/img/rebuilding-my-agent-sandbox.png
  alt: "Title card: Rebuilding My Agent Sandbox — OpenCode V2, a Backfiring Lock, and One Rulebook"
---

My agent sandbox is the infrastructure I demo and never maintain: a Tencent Cloud VPS serving OpenCode's web UI through a Cloudflare tunnel, routing every model call through [9router](https://github.com/vianhanif/9router). One afternoon broke it in three places.

## Problem 1: the client couldn't see the server

**Problem.** My desktop app runs OpenCode V2; the sandbox ran V1. V1→V2 breaks the server API and clients, so a V2 app cannot attach to a V1 server. The browser worked because the V1 server served its own web UI — it could never fail to talk to itself. Client side: [Deciding to Upgrade](/posts/opencode-v2-upgrade-decision/).

**What I did.** Migrated the server to V2. V2 ships as [`@opencode/cli`](https://www.npmjs.com/package/@opencode/cli), replacing the old [`opencode-ai`](https://www.npmjs.com/package/opencode-ai) package. The tmux TUI now attaches to the same server:

```bash
opencode serve --hostname 0.0.0.0 --port 4096              # was: opencode web
opencode --server http://127.0.0.1:4096
opencode pair --url https://opencode.vianhanif.link        # pair
```

Pairing links expire after five minutes; stale ones just fail.

**Finding.** A V1 server with its own web UI looks healthy while external V2 clients are refused. Test with the client you actually use.

## Problem 2: the security lock locked out the clients

**Problem.** I put Cloudflare Access in front of the tunnel — an email allowlist on `opencode.vianhanif.link`. The desktop app and CLI stopped working; the browser still loaded.

**What I did.** Removed Access and kept a simpler perimeter: the token-managed tunnel, no published host ports, and HTTP Basic auth.

**Finding.** Access redirects unauthenticated requests to its SSO login page. Browsers follow; API clients stall on an HTML login. A lock only the wrong visitors had a key to. For APIs, use a service token or WAF/IP rule, not interactive SSO.

## Problem 3: the rulebook came with 84 MB of baggage

**Problem.** `~/.firstmate` was an old vendored checkout I assumed was a sidecar — something running, like the PID file I once mistook for a live process in [the tunnel post](/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/).

**What I did.** Measured it: **84 MB, 273 scripts, no daemon** — supplying only a 51 KB `AGENTS.md`, the tmux working directory, and dead crew configs. I replaced it with [`vianhanif/agents`](https://github.com/vianhanif/agents), cloned during the image build, its `AGENTS.md` copied to `~/.config/opencode` at boot; sessions now open in `~/projects`. Then the build failed: the repo's default branch is `master`, not `main`. One line to fix.

**Finding.** A "sidecar" is an assumption until you prove it runs. Pinning a SHA also pins the ref you resolve: check the default branch first.

## Final findings

1. Test with the client you actually use; a server's web UI only proves it can talk to itself.
2. Match auth to the consumer: SSO for browsers, a service token or WAF/IP rule for APIs.
3. Measure before trusting a label: "sidecar" is a hypothesis, not a running process.
4. A pinned commit still resolves a ref — check the default branch.
5. Containment starts with least privilege: narrow credentials beat a permissions speed bump.

## The limitation I'm accepting for now

Containment is the limitation I'm accepting on my own agentic server, not a plan for anyone else's. My `permissions` block denies editing `~/.config/**`, `~/.ssh/**`, and env-dump primitives (`printenv`, `env`, `cat /proc/*/environ`) — a speed bump, not a boundary. Scoped credentials do the real work: I dropped GitLab and AWS, so the box holds only a GitHub token and the 9router keys. One container, one rulebook, 84 MB lighter.

## Sources

- [OpenCode V1 → V2 migration](https://opencode.ai/v2/docs/migrate-v1)
- [`@opencode/cli`](https://www.npmjs.com/package/@opencode/cli)
- [`opencode-ai`](https://www.npmjs.com/package/opencode-ai)
- [OpenCode CLI](https://opencode.ai/docs/cli)
- [OpenCode web/server](https://opencode.ai/docs/web)
- [Access service tokens](https://developers.cloudflare.com/cloudflare-one/identity/service-tokens/)
- [Access policies](https://developers.cloudflare.com/cloudflare-one/policies/access/)
- [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
- [OpenCode permissions](https://opencode.ai/docs/permissions)
