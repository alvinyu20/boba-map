# Boba Map: notes for Claude

Static map site of boba / bubble tea shops, searchable by drink, topping, tea base and **tea quality** (brewed tea and real ingredients, with a cited source on every claim). Areas: Greater Seattle (Seattle, Eastside, Southside) and, since 2026-12-15, Taiwan (Taipei, Taichung, Tainan, Chiayi, Kaohsiung) ahead of Alvin's early-January 2027 trip. Out of scope: other cities, every Taiwan chain store, servers, databases or paid APIs.

- Live: https://alvinyu20.github.io/boba-map/ (public repo `alvinyu20/boba-map`, GitHub Pages via Actions).
- Deploy = push to `main`. `build.yml` ("Validate, geocode & deploy") geocodes, validates, commits data as a bot, deploys.
- Project docs live in `docs/` and are the source of truth (index at the end).

## Key files
| Path | What |
|---|---|
| `data/shops.json` | One record per shop (`{"updated", "shops": [...]}`) |
| `data/taxonomy.json` | Allowed tags. `docs/TAXONOMY.md` is generated from it; never edit that by hand |
| `data/candidates.json` | OSM `candidates`, `excluded` (with reasons), `manual_leads` |
| `data/changelog.json`, `data/tastings.json` | What's New feed; taste tests (written by `tasting.yml`) |
| `index.html` + `assets/app.js` | Map and list, filters, region buttons |
| `assets/data.js` | Shared logic: Tea Quality rating, review-queue rule, open-now time zones (`TZ`), `REGION_LABELS` |
| `taiwan.html` | Hand-written Taiwan shortlist + ordering cheat sheet. Static: does not read `shops.json`, so update it by hand |
| `whats-new.html`, `health.html` | Changelog feed; data health and review queue |
| `scripts/common.py` | `REGIONS` (Seattle boxes, used by the OSM seed) and `GEOCODE_ONLY` (Taiwan boxes, geocoding only) |
| `scripts/validate.py`, `geocode.py`, `seed_osm.py`, `add_tasting.py`, `gen_taxonomy_doc.py` | Python stdlib only. See `docs/OPERATIONS.md` |
| `.github/workflows/` | `build.yml`, `seed-osm.yml` (monthly), `tasting.yml`, `_deploy-pages.yml` |

## Commands
- `python3 scripts/validate.py`: run before every commit (CI runs it too). It is the only test.
- `python3 scripts/gen_taxonomy_doc.py`: after editing `data/taxonomy.json`.
- `python3 -m http.server 8000`: local preview. Don't run `geocode.py`/`seed_osm.py` locally; the sandbox can't reach Nominatim/Overpass, so Actions does it.

## Tagging rules
- Only use tags that exist in `data/taxonomy.json`. Put new ideas in a `tag_suggestions` list instead of making up tags.
- Every tag needs `evidence` (a short paraphrase or menu item name), `source_url`, `confidence` (0–1) and `checked` (ISO date).
- `specialty` needs real evidence: a signature or best-seller section, the shop's name, a large share of the menu, or press call-outs.
- `quality:*` tags are positive-only and need explicit wording from the shop, press, or a menu description. Reviews and aggregator summaries cap at 0.6 confidence.
- Never label a shop as powdered in public data. `quality_notes` is shown on the site, so it only holds facts the shop itself states (e.g. "the shop's menu says non-dairy creamer"). Review-sourced or unverified negatives go in `internal_notes`, which the site never shows.
- `status`: `open` = a current web source confirms the location; `unverified` = only OpenStreetMap lists it (Taiwan also uses it for shops with only an old source, or not yet open); `closed`/`moved` with a changelog entry.
- Chain-level evidence is fine for chain locations, but say "Chain-level:" in the evidence.
- Prefer the shop's own site or ordering page (Toast, Square, order.online). Don't scrape delivery apps or review sites.
- Never store Google Places content. Only `ids.google_place_id` is allowed.

## Workflow
- Run `python3 scripts/validate.py` before committing.
- Leave lat/lng null if unknown. The `build.yml` Action geocodes on push. Don't guess coordinates.
- Add a `changelog.json` entry for real-world changes (opened/closed/moved/new-drink) and for dataset batches.
- Non-boba or stale OSM entries go in `candidates.json → excluded` with a reason so the monthly seed skips them. Leads OSM is missing go in `manual_leads`.
- Shop ids: `sea-####`, `est-####` (Eastside), `sth-####` (Southside), `tpe-####` (Taipei), `tch-####` (Taichung), `tnn-####` (Tainan), `cyi-####` (Chiayi), `khh-####` (Kaohsiung).
- New region: add a box in `common.py` and the region to `TZ` and `REGION_LABELS` in `assets/data.js`. Note `geocode.py` treats every `GEOCODE_ONLY` region as Taiwan.
- After a batch, update `docs/STATUS.md` (counts, open items) and add decisions to `docs/PROJECT_PLAN.md`.
- The claude.ai Project "Boba Map" has a copy of the plan; keep it in sync when making big changes.

## Status (2026-12-15)
- 196 shops: 133 Seattle area, 63 Taiwan. 110 open, 86 unverified. 191 have coordinates.
- All 7 MVP features live; `taiwan.html` shortlist and cheat sheet live.
- Taiwan pins are street-level only (Nominatim matches the road, not the house number); 5 Taiwan shops have no pin.
- No tastings logged; no tag marked `reviewed` yet.

## Next steps (detail and owners in `docs/STATUS.md`)
1. Verify unverified shops (76 Seattle area, 10 Taiwan).
2. Taiwan before the trip: fix 5 missing pins, add Taiwan manual leads, re-check old-source shops.
3. Add Seattle-area manual leads; fill hours and signature drinks.
4. Review queue grouped by chain (suggested, awaiting Alvin).
5. Automated menu rescans: needs an API key secret, so Alvin's decision.

## Read only when needed
- `docs/STATUS.md`: full counts, known issues, open items, Alvin's to-dos. Read before planning work; update after every batch or priority change.
- `docs/PROJECT_PLAN.md`: goals, principles, decisions table (add new decisions there), ideas backlog, roadmap.
- `docs/DATA_AND_TAGGING.md`: full shop schema, rating rules, taste-test protocol, data pipeline.
- `docs/OPERATIONS.md`: architecture, scripts, Actions, how-tos, gotchas.
- `docs/TAXONOMY.md`: every tag (generated by `scripts/gen_taxonomy_doc.py`).
