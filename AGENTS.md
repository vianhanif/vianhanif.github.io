# Writing Context

Reference for writing about AI-assisted development. Keeps story details consistent.

## Post conventions

- **Date in filename**: `YYYY-MM-DD-title.md` (all in `_posts/`)
- **Frontmatter**: `title`, `date`, `tags` (array), `layout: post`. Optional: `toc`, `comments`, `image`.
- **Permalinks**: Posts at `/posts/:title/`.
- **Series**: Posts often reference each other. Use absolute paths like `[text](/posts/other-post-title/)`.
- **Tags**: Keep consistent. Existing tags: `9router`, `warp`, `oz`, `orchestration`, `agents`, `run_agents`, `ade`, `technical`, `postmortem`, `personal`, `tunnel`, `router`, `infrastructure`.

## Writing Style Notes

- **Names**: "Warp", "9router", "Oz" (Warp's orchestration platform), "MCP" (Model Context Protocol)
- **Terms**: "ADE" (Agentic Development Environment), "TUI" (terminal UI), "launchd" (not launchctl, except as the command)
- **Tone**: Technical but approachable. First-person narrative. Real problems, real solutions. "Conversational, personal story — like explaining what happened to a friend."
- **Length**: ~400-600 words per post unless the topic requires more.
- **Avoid**: Exaggeration, marketing language, superlatives without evidence
- **Source facts**: Any claim about a tool, company, pricing, policy, or date MUST include a source URL. Official docs preferred. Add as a **Sources** footnote at end of blog posts.
