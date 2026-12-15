# Data model & tagging rules

## Files (`data/`)
| File | What it holds | Written by |
|---|---|---|
| `shops.json` | One record per shop (schema below) | Claude and research batches; the geocode Action fills coordinates and addresses |
| `taxonomy.json` | Every allowed tag. See [TAXONOMY.md](TAXONOMY.md) | By hand; regenerate the doc with `python3 scripts/gen_taxonomy_doc.py` |
| `tastings.json` | Taste tests | The `tasting.yml` Action, from "Log a tasting" issues |
| `changelog.json` | What's New feed | By hand or in batches |
| `candidates.json` | OpenStreetMap finds not yet added, plus `excluded` (with reasons, skipped by the monthly seed) and `manual_leads` (shops OSM is missing) | The `seed-osm.yml` Action and by hand |

## Shop record
```json
{
  "id": "sea-0001",                 // sea-/est-/sth-/tpe-/tch-/tnn-/cyi-/khh- + 4 digits
  "name": "Seattle Best Tea", "name_zh": null,
  "region": "seattle",              // seattle | eastside | southside | taipei | taichung | tainan | chiayi | kaohsiung
  "neighborhood": "Chinatown–International District",
  "address": "506 S King St, Seattle, WA 98104",
  "address_source": null,           // "nominatim-reverse (approximate)" when filled from coordinates
  "lat": 47.598, "lng": -122.327,
  "geocode": {"source": "nominatim|osm|manual", "query": "...", "precision": "address|place", "checked": "2026-12-11"},
  "website": "...", "menu_urls": ["..."],
  "chain": null,                    // chain name if part of one
  "ids": {"osm": "node/123", "fsq": null, "google_place_id": null},
  "status": "open",                 // open | unverified | closed | moved
  "hours": {"mon": [["11:00","21:00"]], "...": [], "source_url": "...", "confidence": 0.7, "checked": "..."},
  "signature_drink": {"name": "...", "why": "...", "source_url": "..."},
  "tags": [
    {"tag": "quality:brewed-tea", "level": "offers", "confidence": 0.85,
     "evidence": "Teas brewed every four hours", "source_url": "...", "checked": "2026-12-11",
     "reviewed": false}
  ],
  "quality_notes": "",              // PUBLIC: shown on the site
  "internal_notes": "",             // PRIVATE: never shown on the site
  "last_menu_scan": "2026-12-11",   // null = menu never scanned
  "notes": ""
}
```
`validate.py` enforces: unique ids, known regions and statuses, known tags, evidence and source on every tag, confidence between 0 and 1, an address or coordinates, valid hours format, and no hand-set `quality:taste-verified`.

## Status
- `open`: a current web source (shop site, ordering page, press, tourism listing) confirms the location.
- `unverified`: only OpenStreetMap lists it. It shows an "Unverified" badge, and the "Hide unverified" toggle filters it out.
- `closed` / `moved`: always paired with a `changelog.json` entry.

## Tagging rules
1. **Only use tags in `taxonomy.json`.** Put new ideas in a `tag_suggestions` list instead of inventing tags.
2. **Every tag needs** `evidence` (a short paraphrase or menu item name), `source_url`, `confidence` and `checked`.
3. **`specialty` needs real evidence:** a signature or best-seller section, the shop's name, a large share of the menu, or press call-outs.
4. **`quality:*` tags are positive-only** and need explicit wording from the shop, press, or a menu description. **Reviews and aggregator summaries cap at 0.6**, so on their own they never move the rating.
5. **Never label a shop "powdered" in public data.**
   - `quality_notes` (public) holds only facts the shop itself states, e.g. "Per the shop's own menu, the Classic Milk Tea uses non-dairy creamer."
   - `internal_notes` (private) holds review-sourced negatives, suspected closures and anything unverified.
6. **Chain locations** may inherit chain-level tags. Prefix the evidence with `Chain-level:`.
7. **Sources:** prefer the shop's own site or ordering page (Toast, Square, Clover, order.online), then press and tourism listings. Don't scrape delivery apps or review sites. Never store Google Places content; only `ids.google_place_id` is allowed.
8. **Never guess coordinates.** Leave lat/lng null; the build Action geocodes.
9. **Log real-world changes** (opened, closed, moved, new drink) in `changelog.json`, plus one `data` entry per dataset batch.

## Review queue
These tags show on the Data Health page until they're marked `"reviewed": true`:
- every `specialty` tag
- every `quality:*` tag
- anything under 0.7 confidence

## Tea Quality rating (computed in `assets/data.js`)
| Rating | Rule |
|---|---|
| Taste-verified | At least one logged tasting with tea flavor ≥ 4/5 |
| Strong signals | 2+ quality tags at ≥ 0.7 confidence |
| Some signals | 1 such tag |
| Unknown | Default. **Unknown ≠ powdered** |

Quality can vary per drink. Many shops brew their base teas but use powder for flavors like taro or honeydew.

## Taste-test protocol
Order the plain jasmine or oolong (or black tea), no milk, 0–30% sugar, light ice. Score these 1–5:
- aroma
- tea flavor strength
- balance / astringency
- clean finish (no powdery aftertaste)

Log the sugar you ordered and how sweet it actually tasted. The site averages the gap per shop into "Runs sweet (+X%)", "True to level" or "Runs light". Optionally score the pearl texture (QQ).

## Where shop data comes from (pipeline)
1. **Seed:** `seed-osm.yml` queries OpenStreetMap (Overpass) for the three Seattle-area regions monthly. Taiwan is not seeded from OSM; its shops come from research only.
   - Matches existing shops by the same street number or a distance under 250 m, never by name alone.
   - Writes new finds to `candidates.json`.
   - Skips `excluded` entries.
2. **Research:** for each candidate or chain, find the shop's own menu, about page and press, and extract tags with evidence. Chains are researched once and applied to every branch.
3. **Add** the records to `shops.json` and remove them from candidates. Add a changelog entry. Run `python3 scripts/validate.py`.
4. **Push.** `build.yml` geocodes missing coordinates and reverse-geocodes missing addresses (Nominatim, about 1 request per second), validates, commits the data, and deploys.
5. **Review** via Data Health.
6. **Refresh:** monthly OSM seed (automated). Monthly menu rescans that feed What's New are planned, not built yet.

## Licensing
- Shop locations and hours from OpenStreetMap are © OpenStreetMap contributors (ODbL). The derived dataset in this repo is shared under ODbL.
- Tags cite their sources and paraphrase them. We don't copy menus wholesale.
