# Boba Map: notes for Claude

The project plan lives in the claude.ai Project "Boba Map" (`claude/boba-map-project-plan.md`).

## Tagging rules
- Only use tags that exist in `data/taxonomy.json`. Put new ideas in a `tag_suggestions` list instead of making up tags.
- Every tag needs `evidence` (a short paraphrase or menu item name), `source_url`, `confidence` (0–1) and `checked` (ISO date).
- `specialty` needs real evidence: a signature or best-seller section, the shop's name, a large share of the menu, or press call-outs.
- `quality:*` tags are positive-only and need explicit wording from the shop, press, or a menu description. Reviews and aggregator summaries cap at 0.6 confidence.
- Never label a shop as powdered in public data. `quality_notes` is shown on the site, so it only holds facts the shop itself states (e.g. "the shop's menu says non-dairy creamer"). Review-sourced or unverified negatives go in `internal_notes`, which the site never shows.
- `status`: `open` = a current web source confirms the location; `unverified` = only OpenStreetMap lists it; `closed`/`moved` with a changelog entry.
- Chain-level evidence is fine for chain locations, but say "Chain-level:" in the evidence.
- Prefer the shop's own site or ordering page (Toast, Square, order.online). Don't scrape delivery apps or review sites.
- Never store Google Places content. Only `ids.google_place_id` is allowed.

## Workflow
- Run `python3 scripts/validate.py` before committing.
- Leave lat/lng null if unknown. The `build.yml` Action geocodes on push. Don't guess coordinates.
- Add a `changelog.json` entry for real-world changes (opened/closed/moved/new-drink) and for dataset batches.
- Non-boba or stale OSM entries go in `candidates.json → excluded` with a reason so the monthly seed skips them. Leads OSM is missing go in `manual_leads`.
- Shop ids: `sea-####`, `est-####` (Eastside), `sth-####` (Southside), `tpe-####` (Taipei).
