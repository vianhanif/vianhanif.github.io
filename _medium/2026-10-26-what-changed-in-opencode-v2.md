---
layout: post
title: "OpenCode V2 Explained: One Server, Portable Sessions, Custom Providers"
date: 2026-10-26
linked_posts:
  - /posts/what-changed-in-opencode-v2/
  - /posts/opencode-v2-upgrade-decision/
status: draft
---

# Medium Prep

## Content to Copy

Most technical writing about OpenCode V2 leads with the feature list. This is the plain-language version.

Imagine a drive-through. You order, the kitchen builds the whole meal from scratch, and you leave. Next customer: the kitchen tears down and rebuilds. V1 was like that — the server was yours to start, and every moved path packed your session away.

Now imagine your own workshop. The bench still has yesterday's half-finished shelf. The tools are on the pegboard. The coffee is still warm. You walk in, pick up where you stopped, and nothing gets packed away when you leave.

V2 is the workshop. One background server runs for you automatically, and it remembers which folder you were working in — it binds sessions to the git worktree, not just a path string, so a session belongs to the project rather than one absolute path.

Sessions are portable: `opencode session export <ID> > file.json` on one machine, `opencode session import file.json` on another, and you're back where you started.

The provider system is flexible. You don't have to use Anthropic or OpenAI. Point your config at a custom endpoint or a local model, and OpenCode talks to it — no reinstall, just a JSON block with your address and credentials. For me that meant wiring it to my own [routing proxy](https://vianhanif.link/posts/what-i-changed-in-9router/). One character wrong in the config string and OpenCode can end up on the wrong backend — [I traced that bug for two days](https://vianhanif.link/posts/opencode-v2-provider-traps/).

For bigger setups: you get different agents with different permissions (read-only researchers, builders who can edit), skills that load on-demand, MCP (Model Context Protocol) servers that talk to external systems, and the option to run it from the web or script it over HTTP. None of that breaks if you ignore it. One thing went backwards: V2 doesn't run LSP (Language Server Protocol) anymore — it still reads the config without complaining, but no language servers and no diagnostics, so pipe lint and type errors in yourself.

But the core story is this: the server stays open, your work is where you left it, and you pick the provider. Everything else is optional elaboration on that shape.

→ Full story: https://vianhanif.link/posts/what-changed-in-opencode-v2/

## Tags for Medium
opencode, developer-tools, technical, architecture, explainer

## Publish Timing
→ Blog: October 26, 2026
→ Medium: D-0 (same day as blog)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Auto-schedule LinkedIn via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content
- [ ] Ensure all links use full HTTPS URLs
- [ ] This post is designed to be accessible to non-OpenCode users; front-load the analogy

## Sources
- [OpenCode CLI reference](https://opencode.ai/docs/cli)
- [OpenCode configuration](https://opencode.ai/docs/config)
- [OpenCode providers](https://opencode.ai/docs/providers)
