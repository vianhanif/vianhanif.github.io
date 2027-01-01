---
layout: page
title: "workspace-notes: A Shared Engineering Context That Feeds My Review Worker"
date: 2027-01-30
linked_posts:
  - /posts/workspace-notes-shared-engineering-context/
status: draft
---

# Medium Prep

## Content to Copy

Most review comments are not about code. They are about missing context. A reviewer rarely knows which other services depend on the changed lines. I wanted one place that held that knowledge for my team, and I wanted my review worker to read it too.

`workspace-notes` is a private GitLab repository. It holds engineering notes in markdown (plain text files with light formatting). A GitLab CI (continuous integration) job mirrors the notes to a Lark wiki (a shared document space the team reads in a browser). Engineers read them in GitLab. Anyone who prefers a browser reads the same content in Lark.

The repository has a small shape. One file lists every repository. One file maps which service talks to which. One file records the integration contracts: for each edge, what is sent, what comes back, and which side owns which rule. Contract entries are dated and marked when a human verified them. RCAs (root cause analyses, written reviews of incidents) live in dated folders with a README and slides. House rules live in an `AGENTS.md` file: read-only first on production, redact secrets and personal data, and never commit secrets. CI variables (values stored in CI settings) are the only place for them.

The part I like most is how the review worker uses it. `glab-worker` is a Go service I built to write careful first reviews for merge requests (MRs, GitLab's name for pull requests). Its first stage is a `refs` stage, stage zero. It reads the repository's file list from `workspace-notes`. Then it matches the changed diff to the context docs. If a change touches an edge between two services, it selects the matching contract entry, the service map row, and the repo index entry. Those files load as extra review context. The later stages read the diff next to the system's own rules.

The docs are evidence, not orders. The worker still forms its own verdict. If a contract looks stale, it should say so. Prior review notes get the same treatment: useful facts, but not a verdict to copy.

Each choice has a reason. One index for every service lets a person or a machine find the whole map at once. Contracts as documents show field names and owners in a way a diagram cannot. Mirroring to Lark gives one source of truth two front doors. Keeping house rules in a versioned file gives people and tools the same instructions. Storing RCAs as folders keeps the timeline and the slides together. Loading the matched context for each changed edge narrows what the model reads and makes the review sharper.

The rule I keep: write down how systems connect, put it where the team reads, and let the reviewer read it too.

[→ Full story: https://vianhanif.link/posts/workspace-notes-shared-engineering-context/]

## Tags for Medium
technical, documentation, architecture

## Canonical
https://vianhanif.link/posts/workspace-notes-shared-engineering-context/

## Sources
- GitLab CI/CD variables: https://docs.gitlab.com/ci/variables/
- GitLab Flavored Markdown: https://docs.gitlab.com/user/markdown/
- Lark Open Platform docs: https://open.larksuite.com/document/home/index
- Postmortem culture (Google SRE Workbook): https://sre.google/sre-book/postmortem-culture/
- GitLab Merge Requests API: https://docs.gitlab.com/api/merge_requests/

## Publish Timing
→ Blog post: 2027-01-30
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Publora workflow for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Repo is private — no repo links anywhere in post or prep
