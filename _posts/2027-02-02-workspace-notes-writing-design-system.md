---
title: "workspace-notes' Writing Design System: Tokens, Two Modes, No Build"
date: 2027-02-02
tags: [technical, documentation, architecture]
layout: post
permalink: /posts/workspace-notes-writing-design-system/
image:
  path: /assets/img/workspace-notes-writing-design-system.png
  alt: "Architecture diagram: system.css holds canonical design tokens, two modes (slides and interactive-doc) share them, HTML and markdown templates apply them to about 21 docs, docs publish as raw file nodes to a wiki with no build step, and markdown context docs feed the review worker's refs stage."
---

`workspace-notes` is the private notes repo I keep for my team. It also holds the context docs that my review worker reads. I wrote earlier about that pipeline. This post is about the layer under it: a writing design system for the documents themselves.

A design system is one set of visual rules. A token is a named value, such as a color or a spacing unit. CSS is the code that styles a web page. Markdown is plain text with light formatting. A wiki is a shared document space that people read in a browser. Slides are full-screen decks. An interactive-doc is a scrolling page for reading, dashboards, and small tools. The repo now has one small system for all of these.

## The problem: every doc looked like a new project

Over time, the repo grew to about 21 HTML documents. Some are slides. Some are interactive docs. All of them publish as raw file nodes to our team wiki. A raw node means the file is shown as-is. There is no build step.

Each new doc carried its own palette, fonts, and spacing. Two docs could look like they came from different teams. Colors also drifted. A red in one deck meant "risk". In another deck it meant "failed". Readers had to relearn the visual language on every page.

That cost is small per page and large over time. It also weakens the docs that feed my review worker. A context doc is only useful if the reader can find the same facts in the same place.

## What I built: tokens, two modes, and templates

The system lives under `documentation/design-system/writing/`. It has two halves.

- `html/system.css` is the canonical stylesheet. It holds the tokens and the shared components.
- `html/template.html` is a self-contained starter page.
- `html/README.md` gives the rules, the two modes, and the maintenance notes.
- `markdown/template.md` and `markdown/README.md` do the same for plain docs.

A page picks a mode with one attribute on the root element: `data-doc-mode="interactive-doc"` or `data-doc-mode="slides"`. Both modes read the same tokens. The colors are ink, paper, navy, teal, amber, red, and slate. Tokens also cover line, shadow, radius, spacing, and the mono and sans fonts. I took the base palette from a light reference doc we already had. I did not invent a new brand.

A small token block looks like this:

```css
:root{
  --ink:#0f1b33; --paper:#f7f8fc; --card:#ffffff;
  --navy:#102a56; --teal:#0f8f7a;
  --amber:#b86b00; --red:#b42318;
  --line:#dfe5f0; --shadow:0 10px 28px rgba(16,42,86,.08);
}
```

The HTML starter is deliberately small. It sets the mode, carries the tokens inline, and leaves one reading column:

```html
<!doctype html>
<html lang="en" data-doc-mode="interactive-doc" data-design-system="workspace-notes">
<meta charset="utf-8"><title>Document Title</title>
<!-- paste system.css tokens here, inline; the page must stay self-contained -->
<main class="page">...</main>
</html>
```

For markdown, the template opens with a short header: title, `As of`, `Status`, `Scope`, and `Mode`. A writer fills six sections. The shape is boring on purpose. It is also why the docs are easy to scan.

## The architecture choices, and why

**I centralized the tokens and froze the palette.** A new doc may reuse a token. It may not add a new color. One place to change a color is easier to keep true than twenty. A frozen palette also gives a color a fixed meaning. Red always means risk or failure, on every page.

**I used two modes but one system.** Slides and reading pages have different jobs. A deck is scanned from a distance and moved with arrow keys. A reading page is scrolled and zoomed. One token set plus two layout modes gives each job the space it needs. The mode is one data attribute, not a second stylesheet. That keeps the visual language shared.

**I made the output self-contained because the publisher is raw.** The tracked files publish as raw file nodes. Relative CSS links are not reliable there. So the CSS and JS live inline. `template.html` is a complete starter, not a shell that points at an external file. It copies cleanly and keeps its relative links to sibling docs valid.

**I shipped templates and a short README instead of a style guide essay.** People copy a starter. They skim a spec. A template makes the system the easy path. The README stays short: modes, tokens, components, and how to maintain the system. A long style guide gets stale and unread.

**I left the legacy slide decks alone.** Rewriting every old deck is a large diff with little reader value. Those decks already did their job. A forced restyle also risks broken navigation and lost content. The rule is simple: legacy slide files stay as-is. Do not convert them and do not create new decks. New docs follow the system. Existing reading docs move to it when they get a real edit.

## Why this helps the review worker

The review worker's `refs` stage is stage zero. It reads the repo file list. Then it matches the changed diff against the context docs: `REPO-INDEX.md`, `SERVICE-MAP.md`, and `INTEGRATION-CONTRACTS.md`. Those docs are markdown. When every doc follows one shape and one set of terms, the matched context is easier to trust.

A well-formed doc is better review input than a pretty one. The design system is visual, but it is also a consistency contract for the docs the worker reads. The docs stay evidence, not orders. The worker still forms its own verdict.

## Final findings

1. Put the tokens in one file and freeze the palette. Reuse a token before you invent a color.
2. Use two modes, not two systems. A mode should change layout, not the visual language.
3. Make the output self-contained when the publisher has no build step. Inline the CSS and JS, and keep relative links valid.
4. Ship a template and a one-page README. A starter people can copy beats a style guide they will not read.
5. Leave old decks alone. Apply the system to new docs and to docs that already need a rewrite.
6. Write docs for readers and for tools. The same context docs serve a person in a wiki and a review worker at stage zero.

**Sources:** [MDN: Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties) · [MDN: Attribute selectors](https://developer.mozilla.org/en-US/docs/Web/CSS/Attribute_selectors) · [W3C Design Tokens Community Group](https://www.w3.org/community/design-tokens/)
