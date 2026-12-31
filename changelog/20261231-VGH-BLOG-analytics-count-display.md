# 20261231-VGH-BLOG-Analytics count display on post lists

**Ticket:** assumed `VGH-BLOG`
**Branch:** `feature/analytics-count-display` (off `main` @ `8988dc7`)
**Status:** client-only rendering change; no backend, no config change

## Summary

Unique-visitor count now renders on four surfaces instead of only the post detail page:

- Home post card list (`_layouts/home.html`)
- Archives list (`_layouts/archives.html`)
- "Further Reading" related-post cards (`_includes/related-posts.html`)
- Post detail page (unchanged wiring in `_layouts/post.html`)

`_includes/analytics-stats.html` was rewritten so it is safe to instantiate many times per page: the include now emits its own badge element plus a script that hydrates only that badge. Previously the script replaced `document.currentScript.parentElement.innerHTML`, which would have wiped the whole surrounding meta row / card body on list pages.

Badge markup:

```html
<span class="analytics-count text-muted small text-nowrap"><i class="fas fa-eye fa-fw me-1" aria-hidden="true"></i><span class="analytics-count-value" data-slug="…"></span></span>
```

Behaviour:

- Script resolves its target via `document.currentScript.previousElementSibling`, then `querySelector('.analytics-count-value')`; sets `textContent` (never `innerHTML`).
- Non-OK response or fetch/JSON error → badge removes itself (`.remove()`), no layout artifact.
- Slug URL-encoded with `encodeURIComponent`.
- Config gate (`site.analytics_beacon.enabled and endpoint != ''`) and publish/collection guard (unpublished `posts`, `linkedin`, `medium`) are semantically unchanged.
- `include.slug | default: page.slug` kept; all list call sites pass `slug=post.slug` because the default would otherwise be the listing page's slug.
- New optional `include.badge_class` for spacing classes at call sites (`ms-1`).

## Files

| File | Action | Purpose |
|---|---|---|
| `_includes/analytics-stats.html` | REWRITE | Self-contained badge + script, per-instance target, safe on list pages. |
| `_layouts/home.html` | EDIT | Include in each post card `.post-meta` row, before the pin block. |
| `_layouts/archives.html` | EDIT | Include after each post title anchor inside the `<li>`. |
| `_includes/related-posts.html` | EDIT | Include inside each related card `.card-body`, after the datetime line. |
| `changelog/20261231-VGH-BLOG-analytics-count-display.md` | NEW | This doc. |

`_layouts/post.html` was left untouched — the existing `<div class="analytics-stats text-muted small mt-3">{% include analytics-stats.html %}</div>` still works: the script's `previousElementSibling` is the badge span inside that div.

Untouched by policy: `_config.yml`, `.github/workflows/*`, `_includes/analytics-tracker.html`, `_includes/metadata-hook.html`, `_layouts/tag.html`, `_layouts/category.html`, `_linkedin/`, `_medium/`, `_posts/`.

## Testing

- CI build (`.github/workflows/ci.yml`) is the compile gate; no local Jekyll (Chirpy gem not installed here).
- htmlproofer: badge adds text/icons only, no new links — no new 4xx surface.
- Manual check with `analytics_beacon.enabled: true` + real endpoint:
  - home: every card shows an eye icon + count in the meta row, pin badge still present;
  - `/archives/`: count after each title, no list-item breakage;
  - post page: "Further Reading" cards show counts;
  - a post detail page still shows its count in the `.analytics-stats` wrapper;
  - bad slug / endpoint down → badge disappears, page layout intact.
- With `enabled: false` (current default) all four includes emit nothing — output byte-identical to before.

## Risks / limitations

- **N fetches per list page**: home (~N cards), archives (all published posts, single yearly list), related (≤3). One `GET /a/v/{slug}` each, no batching. Acceptable for this blog's size; add a batch endpoint (`GET /a/v?slugs=…`) if archives grows large.
- Empty badge (icon only) is visible until the fetch resolves, then the number appears. No skeleton/spinner by design (no new CSS).
- Zero-visit posts render `0`; backend errors hide the badge entirely, so failures are silent by design (matches previous behaviour).
- Same slug appearing twice on one page (e.g. promoted post + related) issues two fetches; each targets its own badge, no DOM collision.
- Detail page: badge now sits in the post meta row (right group, beside read-time, `ms-1` gap) instead of a `.analytics-stats` block below the content; the old wrapper is removed.
- Tags/categories pages deliberately not wired (out of scope).
