# 20261228-VGH-BLOG-Analytics Phase 0 (Backend decoupled)

**Ticket:** assumed `VGH-BLOG`
**Branch:** `feature/analytics-beacon` (rebase onto `origin/main`)
**Status:** Phase 0 — client wiring only; backend lands in a separate repo

## Scope

Phase 0 wires the already-scaffolded beacon into page output:

- Tracker fires via Chirpy's `metadata-hook.html` include (layout guard: `post` only, so it never runs on home/tabs/archive pages).
- Per-post stats render via a local `_layouts/post.html` override (verbatim Chirpy 7.6.0 + one insertion).

The backend (`POST /a/v`, `GET /a/v/{slug}`, `GET /a/v/health`) is **not** in this repo — decision: separate repository.

## Files

| File | Action | Purpose |
|---|---|---|
| `_includes/metadata-hook.html` | NEW | Override gem placeholder; `{%- include analytics-tracker.html -%}` gated on `page.layout == 'post'`. |
| `_layouts/post.html` | NEW | Verbatim Chirpy `v7.6.0` `_layouts/post.html`, with one insertion: `.analytics-stats` div including `analytics-stats.html` after the post body. |
| `_pages/privacy.md` | EDIT | Drop "scroll-depth milestones" → unique-visitor counts only. |
| `changelog/20261228-VGH-BLOG-analytics-phase0-backend.md` | NEW | This doc. |

## Why output stays byte-identical

`_config.yml` keeps `analytics_beacon.enabled: false` and `endpoint: ""`. Both includes are gated on `enabled and endpoint != ''`, and the `.analytics-stats` wrapper in `post.html` is gated on the same condition, so the metadata-hook and post-layout insertions emit nothing until an endpoint is configured. No `_config.yml` change in this phase.

## HMAC redesign (ADR-0008, reconstructed)

The original archived spec's unsalted `SHA-256(IP+UA+date)` fingerprint is **reversible** (UA is enumerable) and must not ship. Replacement:

- Backend computes `HMAC-SHA256(IP+UA, key)` with a **random per-day key**, deleted at rollover.
- Once the key is gone, the fingerprint cannot be reversed or correlated across days.
- Backend stores **daily histograms only** (unique-visitor counts per post per day); no per-request records.

## Out of scope

- **Scroll-depth** tracking — deferred until the beacon is proven.
- **Backend service** — separate repo per decision above.
- `enabled: true` activation — no endpoint is configured.

## Notes

- Plan doc paths `~/Documents/personal/notes/projects/vianhanif-blog/...` (implementation plan + `stack-decisions.md` ADR-0008) are **absent** in this environment; ADR-0008 reconstructed inline above from the scaffold changelog.
- No `_posts/`, `_archived/`, `_linkedin/`, `_medium/`, other layouts/includes, `_config.yml`, or gem/dependency changes in this phase.

## Testing

- `enabled: false` + empty endpoint → zero additional output (both includes emit nothing).
- `enabled: true` + endpoint set → tracker script in `<head>` (post pages only), stats div after post content.
- No local ruby/jekyll; build verification deferred to CI.
