# 20270102-VGH-BLOG-Archives count visible on long titles

**Ticket:** assumed `VGH-BLOG`
**Branch:** `fix/archives-count-visible` (off `main` @ `832fd1f`)
**Status:** CSS + archives markup only; no config, no backend change

## Problem

On `/archives/`, a long post title hid the reader-count badge (👁 N).

Cause: Chirpy's `#archives ul li` is a single nowrap ellipsis line
(`overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, via `%text-ellipsis`).
The row content flows `[date] [month] [title] [badge]` inline, so a title wider
than the row pushes the trailing badge past the clip boundary.

Verified on the live page: title anchor width 760.6 px at x=144.7–905.3 while the
`li` clips at x=760; badge rendered at x=913–944 (fully hidden).

## Change

Row becomes a flex line: `date | title (ellipsized) | count (right-aligned)`.

| File | Action | Purpose |
|---|---|---|
| `_layouts/archives.html` | EDIT | Wrap the title text in `<span class="archives-title">`; add `title="{{ post.title }}"` for the full-text hover. |
| `_sass/archives.scss` | NEW | Flex row override + ellipsis on the title span + right-aligned fixed-ish badge column. |
| `assets/css/jekyll-theme-chirpy.scss` | EDIT | `@use '../../_sass/archives';` |

Override geometry (kept identical to the theme's inline layout, measured live):

- `.date.day` `margin-left: 12px`, `.date.month` `margin-left: 8px !important` → date column unchanged
  (day x=44–62.3, month x=70.3–92.7).
- `a` `margin-left: 44px` → title starts at x=144.7 (same as before).
- `a::before` dot changed from float to `position: absolute; left: -21.7px; top: 1.35rem` → dot at
  x=123–131, y=167.2 (same visual position as before).
- `li::before` timeline float → absolute at `left: 77px` so it is not a flex item.
- `.analytics-count` `flex: 0 0 auto; min-width: 4.5ch; padding-left: .4rem; text-align: right`
  → pinned right, never clipped, aligned across rows.

Behavior kept: config gate and publish/collection guards unchanged (still inside
`_includes/analytics-stats.html`); zero count still renders `0`; badge still removes itself
when the API call fails.

## Verification

Validated by injecting the CSS + wrapped markup into the live `/archives/` page and measuring rects:

- long-title row: title truncated with ellipsis; badge inside the row (x=722.2–760, `li` clips at 760)
- short-title row: badge pinned right at the same x, no truncation
- row height 48 px (was 49.6 px); timeline/dot positions unchanged

Local `jekyll build` not available here (Chirpy gem not installed, no `Gemfile.lock`); the PR
CI build is the first real compile — check the generated CSS for `#archives` rules.

## Risks / limitations

- Local Sass depends on Chirpy 7.6's `#archives` selectors; a theme upgrade may need the offsets
  re-checked (same risk as other overrides).
- Mobile: flex row only compresses the title column; archive `<li>` still `overflow: hidden`,
  so no layout break, title truncates earlier.
- Tested in a desktop viewport only.
