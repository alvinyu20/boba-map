# Architecture & operations

## How it fits together
```
data/*.json ──► static site (index.html, whats-new.html, health.html)
     ▲                     │  MapLibre GL + OpenFreeMap tiles, Fuse.js search
     │                     ▼
GitHub Actions ──► GitHub Pages (https://alvinyu20.github.io/boba-map/)
  build.yml     on push: geocode → validate → commit data → deploy
  seed-osm.yml  monthly / manual: OpenStreetMap seed → geocode → validate → deploy
  tasting.yml   "Log a tasting" issue (owner only) → tastings.json → close issue → deploy
  _deploy-pages.yml  reusable deploy job
```

## Front end
| File | What |
|---|---|
| `index.html` + `assets/app.js` | Map and list, search, filter chips, toggles (Open now, Specialty only, Hide unverified, regions), shop cards with evidence |
| `whats-new.html` | Changelog feed, filterable by shop changes vs dataset updates |
| `health.html` | Coverage stats, the review queue, and lists of unverified, missing-coordinate, stale, missing-hours and missing-signature shops |
| `assets/data.js` | Shared logic: data loading, Tea Quality rating, sweetness calibration, open-now (timezone per region), issue-form links |
| `assets/styles.css` | Mobile-first styles |
| `vendor/` | MapLibre GL JS 4 (BSD-3) and Fuse.js 7 (Apache-2.0), vendored. No CDN |

- **Map tiles:** OpenFreeMap "liberty" style. No API key.
- **Deep links:** `index.html#shop=<id>` opens a shop's card.

## Scripts (`scripts/`, Python stdlib only)
| Script | Purpose |
|---|---|
| `validate.py` | Schema and taxonomy checks. Run before every commit; CI runs it too |
| `geocode.py` | Nominatim forward geocoding by address (never by name), plus reverse geocoding for missing addresses. Results must land inside a region box |
| `seed_osm.py` | Overpass query (retries across mirrors), matching, hours parsing, and writing `candidates.json` |
| `add_tasting.py` | Parses the tasting issue form into `tastings.json`. Idempotent per issue number |
| `gen_taxonomy_doc.py` | Regenerates `docs/TAXONOMY.md` |
| `common.py` | Shared paths, region bounding boxes, name normalization |

## Everyday how-tos
- **Preview locally:** `python3 -m http.server 8000` → http://localhost:8000
- **Log a tasting:** tap "Log a tasting" on a shop card. That opens a GitHub issue form with the shop already filled in. Submitting it saves the tasting automatically and redeploys in about 2 minutes. Edit the issue to correct an entry.
- **Report a fix:** use "Suggest a fix" on a card, which opens the correction issue form. This isn't automated yet; corrections are applied by hand or by Claude.
- **Re-run the OSM seed:** Actions → "Seed shops from OpenStreetMap" → Run workflow.
- **Redeploy:** push anything, or Actions → "Validate, geocode & deploy" → Run workflow.
- **Exclude a non-boba OSM entry:** add it to `candidates.json → excluded` with a reason.

## One-time setup (done)
- Pages source: **GitHub Actions** (Settings → Pages).
- Optional issue labels: `tasting`, `correction`. The tasting workflow also matches on the "Tasting:" title prefix.

## Lessons learned / gotchas
- **OpenStreetMap is often stale.** It kept CHICHA San Chen at its old Bellevue address. It shows a different business ("Sweet You") at Timeless Tea Capitol Hill's address. It links a Kirkland "Happy Lemon" to Mr. Wish. So:
  - geocode by address only
  - match OSM entries by street number or distance, never by name
  - mark OSM-only shops `unverified`
- **`deploy-pages` needs `actions: read`** when workflow permissions are set explicitly. Without it, it reports that no artifact was found.
- **Re-running a failed deploy job** used to leave two `github-pages` artifacts in one run, which made deploy-pages fail. The artifact name now includes `run_attempt`. If a deploy fails with "Fetching artifact metadata failed", check githubstatus.com and re-run. That error has been transient (2026-12-15).
- **Public Overpass servers often return 502 or 504.** The seed retries across three mirrors with backoff.
- **OSM hours can have typos** (e.g. `11:00-08:30`). Closing times before opening are only accepted as overnight if they close by 03:00.
- **Claude's sandbox** can't reach OSM/Nominatim or github.io directly. Network-dependent data steps run in GitHub Actions instead. Links taken from OSM data need approval before Claude can fetch them, so Claude finds the same pages via web search.
- **Pushes from the Actions bot** (GITHUB_TOKEN) don't trigger other workflows, which avoids loops. Each workflow calls the deploy job itself.
