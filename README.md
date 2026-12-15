# 🧋 Boba Map

A map of boba / bubble tea shops in Greater Seattle (Seattle, the Eastside and the Southside) and Taiwan (Taipei, Taichung, Tainan, Chiayi and Kaohsiung). You can search and filter by drinks, toppings, tea bases, dietary options, and **tea quality**, meaning brewed tea and real ingredients rather than powder.

**Live site:** https://alvinyu20.github.io/boba-map/

## Docs
| Doc | What's in it |
|---|---|
| [docs/STATUS.md](docs/STATUS.md) | **Current state, known issues, next steps, to-dos.** Start here |
| [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) | Goals, principles, decisions, ideas backlog, roadmap, Taiwan plans |
| [docs/DATA_AND_TAGGING.md](docs/DATA_AND_TAGGING.md) | Data files, shop schema, tagging rules, Tea Quality rating, taste-test protocol, pipeline |
| [docs/TAXONOMY.md](docs/TAXONOMY.md) | Every tag (generated from `data/taxonomy.json`) |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | Architecture, scripts, GitHub Actions, how-tos, lessons learned |
| [CLAUDE.md](CLAUDE.md) / [AGENTS.md](AGENTS.md) | Entry point for coding agents: rules, commands, status in brief |

## How it works
- **Static site** on GitHub Pages: `index.html` (map and list), `taiwan.html` (Taiwan trip shortlist), `whats-new.html` (openings, closures, new drinks), `health.html` (data completeness and the review queue).
- **Data** lives in `data/`:
  - `taxonomy.json`: the tag list. Every tag a shop gets must exist here.
  - `shops.json`: one record per shop. Every tag has `level` (offers/specialty), `confidence`, `evidence` and `source_url`.
  - `tastings.json`: taste tests. These drive the "Taste-verified" rating and sweetness calibration.
  - `changelog.json`: the What's New feed.
  - `candidates.json`: shops found in OpenStreetMap that haven't been tagged yet, plus `excluded` entries and `manual_leads`.
- **Tea quality rating** is computed, never typed in by hand: Taste-verified (tasting with tea flavor ≥ 4) › Strong (2+ quality tags ≥ 70%) › Some (1) › Unknown. Unknown ≠ powdered.

## Automation (GitHub Actions)
| Workflow | When | What |
|---|---|---|
| `build.yml` | every push to `main` | Geocodes missing coordinates (Nominatim), validates data, deploys Pages |
| `seed-osm.yml` | manual and monthly | Pulls bubble tea shops from OpenStreetMap into `candidates.json`, matches existing shops |
| `tasting.yml` | "Log a tasting" issue by the repo owner | Appends to `tastings.json`, closes the issue, redeploys |

More detail: [docs/OPERATIONS.md](docs/OPERATIONS.md).

## Local preview
```
python3 -m http.server 8000
# open http://localhost:8000
python3 scripts/validate.py
```

## Credits and licenses
- Map tiles: [OpenFreeMap](https://openfreemap.org) · map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL).
- Shop locations and hours imported from OpenStreetMap are © OpenStreetMap contributors (ODbL). Derived shop data in this repo is shared under ODbL.
- [MapLibre GL JS](https://maplibre.org) (BSD-3) and [Fuse.js](https://fusejs.io) (Apache-2.0) are vendored in `vendor/`.
- Tags cite their sources (shop menus, shop websites, press). No Google Places content is stored.
