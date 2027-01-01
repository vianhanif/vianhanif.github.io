---
title: "workspace-notes: A Shared Engineering Context That Feeds My Review Worker"
date: 2027-01-30
tags: [technical, documentation, architecture]
layout: post
permalink: /posts/workspace-notes-shared-engineering-context/
image:
  path: /assets/img/workspace-notes-shared-engineering-context.png
  alt: "Architecture diagram: workspace-notes holds context docs (repo index, service map, integration contracts), RCAs and house rules; it mirrors to a Lark Wiki for team reading, and feeds the refs stage of glab-worker, which loads the matched docs as review context for every changed edge."
---

`workspace-notes` is a private GitLab repository that holds engineering notes for my team. It is one place to learn how our systems connect. The notes are written in markdown (plain text files with light formatting). A GitLab CI (continuous integration) job mirrors them to a Lark wiki (a shared document space the team can read in a browser). I built it so the team could stop rebuilding the same picture in every head. This post covers what is inside, why each part exists, and how it feeds my review worker, `glab-worker`. The repository is private, so there are no links to it here.

## The problem: system knowledge lived in people's heads

Our platform is many services that call each other. A change in one service often depends on an agreement with another. That agreement was rarely written down in one spot. Some of it sat in old merge requests (MRs, GitLab's name for pull requests). Some sat in chat threads. Some sat only in a teammate's memory.

That caused two costs. A new engineer had to ask around to learn who calls whom. A reviewer had to guess if a change broke a contract with another service. Both costs grow with every new service. I wanted one index for the whole system.

## The architecture

The repository has a small shape. This is an abridged tree:

```text
workspace-notes/
├── AGENTS.md                  # house rules every tool and person follows
├── README.md                  # what this repo is and how to add notes
├── documentation/
│   ├── system-domain/
│   │   └── context/
│   │       ├── REPO-INDEX.md           # each repo: path, owner, purpose
│   │       ├── SERVICE-MAP.md          # which service talks to which
│   │       └── INTEGRATION-CONTRACTS.md # per-edge payload and behavior rules
│   └── security/              # security notes and reviews
├── members/
│   └── <name>/                # personal working notes
└── RCA/
    └── <date>/                # one folder per incident, README + slides
```

**Three context docs do most of the work.** `REPO-INDEX.md` lists every repository with its purpose and where it lives. `SERVICE-MAP.md` names the services and the edges between them. `INTEGRATION-CONTRACTS.md` records each edge in detail: what is sent, what comes back, and which side owns which rule. Each contract entry is dated and marked when a human verified it.

**House rules are written as a file.** `AGENTS.md` tells both people and AI tools how to work here. Read-only first on production. Redact secrets and personal data. Never commit secrets; CI variables (values stored in the CI settings) are the only place for them. These rules travel with the notes.

**The repo mirrors to the Lark wiki.** A CI job on the main branch pushes the markdown files to a wiki space. Engineers read them in GitLab. Non-engineers and anyone who prefers a browser read the same content in Lark. No one has to copy a doc to a slides file.

**Personal notes and RCAs live beside the shared docs.** `members/<name>/` holds each person's working notes. `RCA/<date>/` stores an RCA (root cause analysis, a written review of an incident) as a folder with a README and slides.

## How the review worker uses it

`glab-worker` is a Go service I built to write careful first reviews for MRs. It runs a fixed set of stages. The first is a `refs` stage, stage zero. It reads the repository's file list from `workspace-notes`. Then it matches the changed diff against the context docs. If the change touches an edge between two services, it selects the matching contract entry, the service map row, and the repo index entry. Those files are loaded as extra review context. The later stages then read the diff next to the system's own rules.

This does not make the worker an authority. The docs are evidence, not orders. The worker still forms its own verdict. If a contract looks stale, it should say so. Prior review notes get the same treatment: useful facts, but not a verdict to copy.

## Why each choice

**Why one index for every service.** A single repo index and service map beat one wiki page per team. The map answers "who calls this" in one place. It also lets a machine read the whole set at once. One index is what makes the review worker's lookup possible.

**Why contracts are documents, not diagrams.** A diagram shows that two services talk. It does not show the field names, defaults, or who owns a rule. A short markdown entry can. It also sits next to the code in a diff. When a contract changes, the doc change and the code change can be reviewed together.

**Why a mirror to Lark.** GitLab is where engineers already work. It is not where the whole team reads. Mirroring on push means one source of truth with two front doors. The wiki copy is generated, so it cannot drift on its own.

**Why house rules in a file.** Rules that live only in onboarding slide decks get forgotten. A plain `AGENTS.md` gives every person and every tool the same instructions. It is also easy to review when a rule changes.

**Why RCAs as folders.** An incident write-up needs more than one artifact. A README gives the timeline and causes. Slides give the short version. Keeping them together in a dated folder keeps the evidence in one place.

**Why the reviewer reads the context stage.** Most review bugs come from missing context, not missing effort. Loading the matching contract for a changed edge gives the reviewer the exact agreement it must check. It narrows what the model reads. That keeps the review cheaper and more focused.

## Final findings

1. Write down how systems connect. One repo index, one service map, one contract file per edge.
2. Put contracts in markdown next to code. Agents and reviewers can both read them.
3. Mirror the docs to where the team already reads. Generate the mirror; never hand-copy it.
4. Keep house rules in a versioned file. People and tools then follow the same rules.
5. Feed shared context into review. A refs stage that loads matched docs makes reviews sharper.
6. Treat docs as evidence, not authority. A stale contract is a finding, not a command.

**Sources:** [GitLab CI/CD variables](https://docs.gitlab.com/ci/variables/) · [GitLab Flavored Markdown](https://docs.gitlab.com/user/markdown/) · [Lark Open Platform docs](https://open.larksuite.com/document/home/index) · [Postmortem culture (Google SRE Workbook)](https://sre.google/sre-book/postmortem-culture/) · [GitLab Merge Requests API](https://docs.gitlab.com/api/merge_requests/)
