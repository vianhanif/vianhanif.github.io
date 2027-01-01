---
layout: page
title: "9router: The Config Button That Silently Rebuilt My OpenCode Config"
date: 2026-10-29
linked_posts:
  - /posts/one-click-config-wipe/
  - /posts/opencode-v2-provider-traps/
status: draft
---

# Medium Prep

## Content to Copy

**Problem.** 9router is the self-hosted AI router I run — a fork of the open-source 9router project, with a dashboard that sends my model traffic to whichever provider I choose. A small "Configure OpenCode" button in that dashboard updates OpenCode's config file — the settings the OpenCode CLI and desktop app use: extra tools and servers, plugins, and custom models — so their model calls route to 9router. One click could have destroyed that file. The writer read the existing config with a plain parser, and on any failure quietly started from an empty object and wrote that back: "I couldn't read your config" became "you have no config". A missing file and an unreadable file looked identical to it, so the file was replaced with one holding only the router's own entry while the request returned a success status. The trigger is ordinary, not exotic: OpenCode config files are JSONC (JSON with Comments) — comments and trailing commas are allowed — so a perfectly valid file can fail a strict parser. The endpoint already had a separate reader that handled trailing commas, so one file had two parsers with opposite expectations, and the destructive one won. It was a latent bug: my own config has no comments, so it never fired on my machine — I found it while writing a changelog for the sibling bug in the same file, the one that made my agent use the wrong transport ([written up separately](https://vianhanif.link/posts/opencode-v2-provider-traps/)).

**What I did.** Removed the second parser: the write path now reads through the same helper as the rest of the endpoint. That meant teaching the reader to strip comments as well as trailing commas, with a string-aware pattern — a naive strip eats the `//` in `https://` and turns a URL into `"https:`. I also made the set and delete helpers symmetric so neither leaves an empty block behind, and made the two endpoints that update or remove entries fail the request instead of writing when the file won't parse. Then I wrote a unit suite around read-modify-write: existing keys survive an update, data survives a write even when the file has comments (the comments themselves are re-serialised away), trailing commas parse, a fresh directory still initialises, and delete removes both config shapes. I did not run the suite locally — my checkout has no installed dependencies — so the verification lives in CI.

**Finding.** The fix closes the comments-and-trailing-commas path, not every path. The shared reader still treats "file missing", "parse failed", and "I/O failed" alike, and every write re-serialises the file and drops the user's comments. That is why the rules below are rules, not a description of what shipped. A preview deploy answers "did the artifact change?" — not "would this have deleted the user's config?" A destructive path needs a harness, not a look.

**Final findings.**
1. A parse failure is never "start fresh": distinguish *file missing* from *file unreadable*, and only initialise a default for the first.
2. Never write back a document you couldn't read. Fail the request and leave the file alone.
3. Back up before overwriting, and write atomically — temp file, then rename.
4. Assume the user's file is JSONC if the tool accepts it, or you will delete their comments.
5. One parser per file: when the read and write paths disagree about what a valid file looks like, the write path eventually deletes something.
6. Reading code to document it finds bugs that testing doesn't.

→ Full story: https://vianhanif.link/posts/one-click-config-wipe/

## Tags for Medium
opencode, 9router, technical, postmortem, data-loss

## Publish Timing
→ Blog: October 29, 2026
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
- [ ] Schedule LinkedIn via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] This post pairs with the misdiagnosis post; publish both in the same week

## Sources
- [OpenCode configuration](https://opencode.ai/docs/config)
- [OpenCode V2 docs](https://opencode.ai/v2/docs/)
- [`JSONC` — JSON with Comments](https://code.visualstudio.com/docs/languages/json#_json-with-comments)
- [OpenCode V2 + 9router: 9 Traps in a Custom Provider Setup](https://vianhanif.link/posts/opencode-v2-provider-traps/)
- [9router PR #45 — the fix, merged](https://github.com/vianhanif/9router/pull/45)
