---
title: "glab-worker: Inside an Auto-Review Worker for GitLab Merge Requests"
date: 2027-01-27
tags: [technical, agents, infrastructure]
layout: post
permalink: /posts/glab-worker-auto-review-worker/
image:
  path: /assets/img/glab-worker-auto-review-worker.png
  alt: "Architecture diagram: GitLab MRs enter a target and trigger gate, pass through intake, context, correctness, security, tests, and draft-post stages, produce a review-v1 result, then a post gate writes a draft file or one MR note; state and golden tests support the pipeline."
---

`glab-worker` is a Go service that reviews GitLab merge requests. A merge request (MR) is GitLab's name for a pull request. The worker starts from a mention or an assignment. It runs a fixed review profile. Then a policy decides if the result stays local or becomes an MR note. I built it and run it for the merge requests I review at work. I wanted those reviews to be consistent. My teammates still use their own review tools. My team knows I use automation for reviews. They have been happy with the results so far. This post covers the architecture and the reason for each choice. The source repo is private, so there are no code links here.

## The problem: first reviews were uneven

Manual first reviews depended on who was free and how much time they had. A mention could wait for hours. The quality also changed from one reviewer to the next. I wanted a fast first review that follows the same steps every time. I did not want a bot that approves or merges code. I wanted a worker that reads the MR and writes a careful draft for a human.

## The architecture

Two entry points feed one worker. GitLab can send a webhook (an HTTP callback) on MR events. A poller can also find MRs where the worker's account is assigned or mentioned. Both paths pass the same gate.

A target says which project, filters, profile, and post mode apply. The gate also re-reads the MR and its notes. It checks if a real request is still open. A mention that a later reply already answered should not start a review. Then the worker takes a short lock, called a claim. The claim key uses the project, MR number, latest commit, and ask note. This blocks duplicate work from two paths or two workers. One process runs the HTTP server, the job loop, and the resolver.

**Intake is the only read pass.** It fetches MR metadata, discussions, diffs, and CI (continuous integration) status once. Later stages reuse that snapshot. This keeps every stage on the same latest commit. It also avoids repeated API calls. The guide tells the model to refresh only if the head or endpoint changed.

**Profile stages run in order.** The default profile has six stages: intake, context, correctness, security, tests, and draft-post. Context reads the repo and service docs. Correctness checks logic and edge cases. Security checks trust boundaries. Tests reads CI evidence and does not rerun tests locally. Draft-post is always last. A fast profile uses three stages: intake, correctness, and draft-post.

Each stage has a gate. If a gate fails, the next stage and the final JSON (a machine-readable result) are blocked. The order is the review contract. The default profile has a 15 minute budget. The fast profile has a 5 minute budget.

**Output follows a fixed result shape, review-v1.** It holds findings, risk, recommendation, verdict, and draft_post. The Go code validates it before any write. It checks required fields and allowed values. It also cross-checks the draft mode. If a finding asks for a code change, the draft must use GitLab suggestion blocks. The worker sends one repair prompt if the model returns invalid JSON. A second failure drops the job.

**Posting is its own gate.** When the worker accepts a job, it can post a short acknowledgement note. The final review is posted only after validation. `draft` mode writes a local `.md` file and never posts. `auto` mode posts one MR note. `dry_run` never posts. Those are the only GitLab writes. The normal path posts one acknowledgement and one review note. The worker never approves or merges.

**State makes restarts safe.** `pending.json` tracks live sessions. It survives restarts and blocks the same MR head. A claim has a time limit and expires. Pending entries prune after 24 hours. A failed resolve is retried up to three times, then dropped.

**Golden tests guard the prompt.** The prompt is not a hardcoded string. It is built from markdown pieces: a base guide, stage fragments, and an output contract. Go embeds those files. Startup checks that every stage named by a profile has a fragment. A golden test renders a fixed MR and compares the prompt byte for byte. Small wording changes then show up as test failures.

## The config shape

The target decides where and how the worker may act. This is an abridged example with placeholders:

```yaml
targets:
  - id: example
    account: reviewer
    project: your-group/your-service
    project_id: 1234
    mrs: all
    filters:
      assigned_reviewer: your-handle
      labels_any: []
      exclude_draft: true
      max_idle_days: 7
    trigger:
      require_mention: true
      mention_handle: "@your-handle"
      allow_self_mention: false
    profile: review-default
    post_mode: draft
```

The profile is an ordered list of stages plus a result contract. This is the full shape:

```yaml
id: review-default
budget:
  wall_clock: 15m
  stages_max: 12
stages:
  - id: intake
  - id: context
  - id: correctness
  - id: security
  - id: tests
  - id: draft-post
result:
  schema: review-v1
  on_invalid: retry
```

## Why each choice

**Why one intake pass.** A review can take minutes. The MR can change during that time. Reading once keeps stages on one snapshot. It cuts cost and noise. CI is evidence, not a task to rerun.

**Why staged profiles.** One long prompt hides which check failed. Stages name the question each part must answer. Gates stop later work when a base fact is missing. Profiles let me trade depth for speed. A small local iteration uses three stages. A full review uses six. Both share one schema, so outputs stay comparable.

**Why prior reviews are evidence, not authority.** MR notes can hold useful facts. They can also hold a wrong verdict. The guide says prior reviews are evidence, not authority. The model may reuse facts and line numbers. It must reach its own verdict. If it disagrees, it must say why. Copying an earlier approval would defeat the purpose.

**Why config and prompt are separate.** Go code owns state, claims, budgets, and posting. YAML (a plain text config format) owns operator choices: targets, filters, triggers, and profiles. Markdown owns the review shape. Startup validation joins them. An unknown target, missing profile, or missing stage stops startup. There is no hot reload. A change goes through review and restart.

**Why posting is a gate.** A review note is visible to the whole team. A wrong post is hard to undo. Draft mode lets the reviewer inspect output first. Auto mode is a per-target choice. Validation runs before the gate. The worker reads a lot and writes little.

**Why golden tests.** Prompt edits are code edits. They change behavior even when Go code is untouched. A byte-level test makes that change visible. It also protects the stage order and the JSON contract.

## The next step: reuse by other reviewers

Right now only I run `glab-worker`. The next TODO is to make the worker reusable for other reviewers. I think it is close.

The pieces for reuse are already in place. A target configures mention handling, filters, a profile, and a post mode. Profiles can differ per target. The result schema checks the output. Golden tests protect the prompt. I think what remains is mostly setup and docs so another reviewer can run it. I do not expect the review logic to need a rewrite.

## Final findings

1. Read once, then reuse. A snapshot keeps a long review on one commit.
2. Split the review into named gates. Each stage should answer one question and block the next on failure.
3. Treat prior notes as evidence, not orders. Reuse facts; own the verdict.
4. Put policy in config, shape in prompt, safety in code. Validate all three at startup.
5. Keep the final write behind a gate. Draft first, auto by choice, and one note per run.
6. Build for one real user first, but keep reuse in reach. Config, schema, and golden tests make the next user cheap.

**Sources:** [GitLab Merge Requests API](https://docs.gitlab.com/api/merge_requests/) · [GitLab Notes API](https://docs.gitlab.com/api/notes/) · [GitLab Pipelines API](https://docs.gitlab.com/api/pipelines/) · [Prompt chaining](https://www.promptingguide.ai/techniques/prompt_chaining) · [Evaluation guide](https://platform.openai.com/docs/guides/evals)
