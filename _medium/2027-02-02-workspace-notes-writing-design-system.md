---
layout: page
title: "workspace-notes' Writing Design System: Tokens, Two Modes, No Build"
date: 2027-02-02
linked_posts:
  - /posts/workspace-notes-writing-design-system/
status: draft
---

# Medium Prep

## Content to Copy

My team's private notes repo grew to about 21 HTML documents. Some are slides: full-screen decks moved with arrow keys. Some are interactive docs: scrolling pages for reading, dashboards, and small tools. All of them publish as raw file nodes to our team wiki, with no build step.

Each doc had its own palette, fonts, and spacing. The drift was slow and real. A red in one deck meant risk. In another deck it meant failed. I wanted one visual language for all of them.

I added a small writing design system under `documentation/design-system/writing/`. It has two halves. The HTML half has a canonical stylesheet (`system.css`), a self-contained starter page (`template.html`), and a short README. The markdown half has a template and a README.

A design system is one set of visual rules. A token is a named value, such as a color or a spacing unit. A page picks a mode with one attribute on the root element: `interactive-doc` or `slides`. Both modes read the same tokens. The tokens cover colors (ink, paper, navy, teal, amber, red, slate), line, shadow, plus shared radius, spacing, and fonts. I took the base palette from a light reference doc the repo already had.

Five choices made it work. I put the tokens in one file and froze the palette. A new doc can reuse a token, but it cannot add a color. That keeps one meaning per color across all pages. I used two modes but one system: a mode changes layout, not the visual language. I kept every HTML file self-contained, because the wiki shows raw files and relative CSS links are not reliable there. I shipped a template and a one-page README instead of a long style guide, because people copy a starter and skim a spec. And I left the legacy slide decks alone. They already did their job, and a forced restyle risks broken navigation. New docs follow the system. Existing reading docs move to it when they get a real edit.

The system also helps my review worker. Its first step, the `refs` stage, reads the repo file list. Then it matches the changed diff against the markdown context docs: `REPO-INDEX.md`, `SERVICE-MAP.md`, and `INTEGRATION-CONTRACTS.md`. When every doc follows one shape, the matched context is easier to trust. The docs stay evidence, not orders.

The rule I keep: put the tokens in one place, freeze the palette, use a mode for layout, and leave old decks alone.

[→ Full story: https://vianhanif.link/posts/workspace-notes-writing-design-system/]

## Tags for Medium
technical, documentation, architecture

## Canonical
https://vianhanif.link/posts/workspace-notes-writing-design-system/

## Sources
- MDN: Using CSS custom properties: https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties
- MDN: Attribute selectors: https://developer.mozilla.org/en-US/docs/Web/CSS/Attribute_selectors
- W3C Design Tokens Community Group: https://www.w3.org/community/design-tokens/

## Publish Timing
→ Blog post: 2027-02-02
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Publora workflow for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Repo is private — no repo links anywhere in post or prep
