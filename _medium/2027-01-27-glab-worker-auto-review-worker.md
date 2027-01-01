---
layout: page
title: "glab-worker: Inside an Auto-Review Worker for GitLab Merge Requests"
date: 2027-01-27
linked_posts:
  - /posts/glab-worker-auto-review-worker/
status: draft
---

# Medium Prep

## Content to Copy

I review many merge requests at work. A merge request (MR) is GitLab's name for a pull request. My first review used to depend on how much time I had. I wanted a fast first review that follows the same steps every time. I did not want a bot that approves or merges code. I wanted a worker that reads the MR and writes a careful draft for me.

I built `glab-worker` as a Go service for that job, and I run it for the merge requests I review at work. My teammates still use their own review tools. My team knows I use automation for reviews. They have been happy with the results so far. It starts from a mention or an assignment. A webhook or a poller can start the work. Both paths meet at one gate. A target defines which project, filters, review profile, and post mode apply. The gate also re-reads the MR and its notes. It checks if a real request is still open. Then the worker takes a short lock, called a claim. The claim key uses the project, MR number, latest commit, and ask note. This blocks duplicate work.

The worker reads the MR once at intake. It fetches metadata, discussions, diffs, and CI (continuous integration) status. Later stages reuse that snapshot. This keeps every stage on the same latest commit and avoids repeated API calls.

The review runs as named stages. The default profile has six: intake, context, correctness, security, tests, and draft-post. Each stage has a gate. If a gate fails, the next stage stops. The order is the review contract. A fast profile has three stages for local work. Both profiles end at draft-post and share one result schema.

The result is JSON (a machine-readable object) with findings, risk, recommendation, verdict, and a draft post. The Go code checks the shape before any write. If a finding asks for a code change, the draft must use GitLab suggestion blocks. If the model returns invalid JSON, the worker sends one repair prompt. A second failure drops the job.

Posting is separate from reviewing. The worker can post a short acknowledgement when it accepts a job. The final review goes out only after validation. Draft mode writes a local `.md` file and never posts. Auto mode posts one MR note. A dry run never posts. The worker never approves or merges.

Two smaller choices keep the system stable. `pending.json` tracks live sessions, so restarts do not lose dedupe. Golden tests render a fixed MR prompt and compare it byte for byte. A small wording edit then shows up as a test failure.

The guide says prior reviews are evidence, not authority. MR notes can hold useful facts. They can also hold a wrong verdict. The model may reuse facts and line numbers. It must reach its own verdict. If it disagrees, it must say why.

Config and prompt are also separate. Go code owns state, claims, budgets, and posting. YAML (a plain text config format) owns operator choices: targets, filters, triggers, and profiles. Markdown owns the review shape. Startup validation checks all three. A missing stage or unknown target stops startup.

Right now only I run the worker. The next TODO is to make it reusable for other reviewers. I think it is close. A target already configures mention handling, filters, a profile, and a post mode. Profiles can differ per target. The result schema checks the output. Golden tests protect the prompt. I think what remains is mostly setup and docs for another reviewer.

I keep one rule: read once, check in order, write only through a gate.

[→ Full story: https://vianhanif.link/posts/glab-worker-auto-review-worker/]

## Tags for Medium
technical, agents, infrastructure

## Publish Timing
→ Blog: January 27, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog publish — set canonical URL to https://vianhanif.link/posts/glab-worker-auto-review-worker/
- [ ] LinkedIn auto-scheduled via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [GitLab Merge Requests API](https://docs.gitlab.com/api/merge_requests/)
- [GitLab Notes API](https://docs.gitlab.com/api/notes/)
- [GitLab Pipelines API](https://docs.gitlab.com/api/pipelines/)
- [Prompt chaining](https://www.promptingguide.ai/techniques/prompt_chaining)
- [Evaluation guide](https://platform.openai.com/docs/guides/evals)
