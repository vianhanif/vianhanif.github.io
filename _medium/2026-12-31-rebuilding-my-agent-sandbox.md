---
layout: page
title: "Rebuilding My Agent Sandbox: OpenCode V2, a Cloudflare Access Lockout, and an 84 MB Rulebook"
date: 2026-12-31
linked_posts:
  - /posts/rebuilding-my-agent-sandbox/
  - /posts/opencode-v2-upgrade-decision/
  - /posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/
status: draft
---

# Medium Prep

## Content to Copy

My agent sandbox is a demo server. I run it to show how I use agents, and I rarely maintain it. It is one OpenCode container on a Tencent Cloud VPS (a rented virtual server). It serves a web interface through a Cloudflare tunnel. Every model call goes through [9router](https://github.com/vianhanif/9router).

The sandbox has to keep up with the client I actually use. One afternoon I rebuilt it. Three things went wrong.

The fixes were small and forgettable. The lessons were not. All three failures shared one mistake: I trusted what looked healthy instead of testing what mattered.

![Diagram: three sandbox failures — a V2 client cannot attach to a V1 server while the browser works, Cloudflare Access passes browsers but stalls API clients, and an 84 MB folder turned out to be one 51 KB rules file with nothing running](https://vianhanif.link/assets/img/rebuilding-my-agent-sandbox.png)

## Problem 1: the client could not see the server

**Problem.** My desktop app runs OpenCode V2. The sandbox ran OpenCode V1. V1 to V2 is an intentional breaking change to the server API (the interface that clients talk to). So a V2 client cannot attach to a V1 server.

The browser kept working the whole time. That was not a sign of health. The V1 server served its own web interface, and a server can always talk to itself. ([The client-side half of this story](https://vianhanif.link/posts/opencode-v2-upgrade-decision/)).

**What I did.** I moved the sandbox to V2. I installed the new CLI package, `@opencode/cli`, which replaced `opencode-ai`. Then I started the server and re-paired the desktop app.

```bash
npm install -g @opencode/cli   # replaces opencode-ai
opencode serve                 # start the local server
opencode pair                  # one-time link to re-pair the app
```

**Finding.** A self-hosted web interface proves nothing about your API clients. The browser was the one client that could not fail. I read its success as health. A check only counts when it tests the client you actually use. Anything else measures what the server never gets wrong.

## Problem 2: the lock locked out the clients

**Problem.** I put Cloudflare Access (an email allowlist) in front of the tunnel. The command-line client (CLI) and the desktop app stopped working. The browser kept loading.

**What I did.** I removed Access. I kept the token-managed tunnel and published no host ports. I added HTTP Basic auth (a plain username-and-password prompt).

**Finding.** Access redirects unauthenticated requests to its single sign-on (SSO) login page. A browser follows that redirect. An API client stalls on an HTML login page that it cannot parse. So the lock let the wrong visitors in and kept the right ones out. Auth has to match the consumer. Use SSO for humans in browsers. Use service tokens or web application firewall (WAF) / IP rules for machines. The failure is also silent. The more automated your client, the earlier it breaks. So the humans keep seeing "it works."

## Problem 3: the rulebook came with 84 MB of extra files

**Problem.** `~/.firstmate` was a vendored checkout (a local copy of someone else's code). I assumed it was a sidecar, meaning something running. I once made the same mistake with a process ID (PID) file that I mistook for a live process ([that trap, in the tunnel post](https://vianhanif.link/posts/your-pid-file-is-a-lie-what-cloudflare-tunnel-taught-me-about-process-supervision/)).

**What I did.** I measured instead of assuming. The folder was 84 MB with 273 scripts and no background service running. Its real job was a 51 KB `AGENTS.md`, a tmux working directory, and some dead configs. I replaced it with my own pinned [`vianhanif/agents`](https://github.com/vianhanif/agents) repo. The image build clones the repo and copies `AGENTS.md` into `~/.config/opencode` at boot.

```bash
git clone https://github.com/vianhanif/agents
cp agents/AGENTS.md ~/.config/opencode/AGENTS.md
```

**Finding.** "Sidecar" is a guess, not a running process. One command turned an 84 MB assumption into three files worth keeping. Measuring is cheaper than the belief it replaces. Measure before you keep maintaining the thing.

## Final findings

1. Test with the client you actually use. A server's own web interface only proves it can talk to itself.
2. Match auth to the consumer. Use SSO for browsers, and service tokens or WAF/IP rules for APIs.
3. Measure before you trust a label. "Sidecar" is a guess, not a running process.
4. Containment starts with least privilege. Narrow credentials beat a permissions speed bump.

## What I haven't solved

Containment is the part I am still not done with. My `permissions` block is a speed bump, not a boundary. It denies editing `~/.config/**` and `~/.ssh/**`. It also denies commands that dump environment variables.

```jsonc
"permissions": [
  { "action": "edit",  "resource": "~/.config/**",           "effect": "deny" },
  { "action": "edit",  "resource": "~/.ssh/**",              "effect": "deny" },
  { "action": "shell", "resource": "printenv *",             "effect": "deny" },
  { "action": "shell", "resource": "env *",                  "effect": "deny" },
  { "action": "shell", "resource": "cat /proc/*/environ *",  "effect": "deny" }
]
```

The real fix is scoped credentials. I removed GitLab and AWS access, so the box holds only what it needs. Right now: one rulebook, and nothing running that I cannot explain.

→ Full story: https://vianhanif.link/posts/rebuilding-my-agent-sandbox/

## Tags for Medium
opencode, 9router, infrastructure, technical, postmortem

## Publish Timing
→ Blog: December 31, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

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
