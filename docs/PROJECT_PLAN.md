# Boba Map: project plan

_Owner: Alvin · Started 2026-12-11 · Live site: https://alvinyu20.github.io/boba-map/_

This file holds the goals, decisions and roadmap. For where things stand today and what's next, see [STATUS.md](STATUS.md).

## Goal
A map website of every boba / bubble tea spot in a city. Shops are searchable by the drinks they have and what they specialize in, and filterable on the map. The site cares about **tea quality**, meaning brewed tea and real ingredients rather than powders, and shows its evidence for every claim.

- **Phase 1: Greater Seattle.** Seattle, the Eastside (Bellevue, Redmond, Kirkland, Issaquah, Woodinville, Bothell) and the Southside (Tukwila, SeaTac, Renton, Kent, Burien).
- **Phase 2: Taiwan** (Taipei, Taichung, Tainan, Chiayi, Kaohsiung), set up before Alvin's Taiwan trip in early January 2027.

## Principles
1. **Evidence over guesses.** Every tag has a source link, an evidence snippet, a confidence score and a checked date. If we don't know, we say "unknown" rather than guess.
2. **Coverage first, depth second.** Every real boba shop goes on the map. Shops with no menu online get no made-up tags and are marked `unverified` until confirmed.
3. **Fair to shops.** Tea quality signals are positive-only. We never publicly call a shop "powdered" unless the shop itself says so (see [DATA_AND_TAGGING.md](DATA_AND_TAGGING.md)).
4. **We own the dataset.** Shop records come from OpenStreetMap plus our own research, and are shared under ODbL. From Google we store only place IDs.
5. **Cheap and simple to run.** A static site on GitHub Pages, with automation in GitHub Actions. No server, database or paid APIs.

## Key decisions
| Date | Decision |
|---|---|
| 2026-12-11 | Start with Seattle. Taiwan is phase 2, scoped to one city plus chains. Taiwan has roughly 16k–29k drink shops, so the whole country isn't realistic |
| 2026-12-11 | Phase 1 area = Seattle, Eastside and Southside |
| 2026-12-11 | AI-assisted tagging: Claude reads menus and about pages and proposes tags with evidence, and a person reviews anything uncertain |
| 2026-12-11 | Tea quality is a first-class feature, with a computed rating: Taste-verified › Strong › Some › Unknown |
| 2026-12-11 | Host on GitHub Pages (public repo `alvinyu20/boba-map`), deployed via GitHub Actions |
| 2026-12-11 | MVP features: #2 signature drink, #4 open-now, #7 taste-test log, #8 sweetness calibration, #11 What's new feed, #12 opening and closure tracker, #13 data health page |
| 2026-12-11 | `boba-side` places (bánh mì shops, bakeries, mochi donut shops with boba) are included and tagged |
| 2026-12-11 | Taste tests are logged through a prefilled GitHub Issue form. Only the repo owner's issues get logged |
| 2026-12-11 | Geocode by address only, never by shop name, because OSM keeps stale entries |
| 2026-12-15 | The repo `docs/` folder is the source of truth for project documentation |
| 2026-12-15 | Taipei starts with tea-forward chains similar to Alvin's favorites (Oolong Tea Project / 得正 and A Nice Holiday / 一沐日), a few branches each, rather than every chain store |
| 2026-12-15 | Taipei is geocoded through a separate box (`GEOCODE_ONLY` in `scripts/common.py`), kept out of `REGIONS` so the monthly OSM seed stays Seattle-only |
| 2026-12-15 | Taiwan covers Taipei, Taichung, Tainan, Chiayi and Kaohsiung. Taste profile for picks: Seattle favorites Molly Tea, CHICHA San Chen and UG (fragrant jasmine/oolong, fresh milk), plus Oolong Tea Project and A Nice Holiday |

## Ideas backlog
Brainstormed 2026-12-11. ✅ = built.

**Discovery & search**
1. Natural-language search ("brewed oolong with grass jelly near Capitol Hill") parsed into filters
2. ✅ Signature drink per shop: "Order this"
3. "If you like X, try Y" suggestions from tag overlap
4. ✅ Open-now filter
5. Transit filter: near Link light rail, or Taipei MRT later
6. Caffeine guide for evening drinkers

**Tea quality & taste**

7. ✅ Taste-test log with a scoring rubric, which earns the "Taste-verified" badge
8. ✅ Sweetness calibration: how sweet a shop's "50%" really is
9. Pearl texture (QQ) score. It's captured in tastings but not yet shown on its own
10. Per-drink quality notes, e.g. brewed base teas but powdered taro

**Data freshness**

11. ✅ What's new feed
12. ✅ Opening and closure tracker
13. ✅ Data health dashboard

**Fun & personal**

14. Boba Price Index: classic milk tea price by neighborhood, Seattle vs Taipei
15. Boba crawl planner with a walking route
16. Visited / wishlist "passport"
17. Shareable curated lists

**Taiwan trip**

18. Offline-ready installable web app (PWA)
19. ✅ Chinese ordering cheat sheet (on `taiwan.html`, 2026-12-15): sugar levels 全糖 / 少糖 / 半糖 / 微糖 / 無糖 and ice levels 正常冰 / 少冰 / 微冰 / 去冰 / 溫 / 熱
20. On-the-go quick-add from a phone. The taste-test issue form partly covers this

## Roadmap
| When | Milestone | State |
|---|---|---|
| Dec 11 | MVP site live, 133 shops across all three areas, Actions automation | ✅ Done |
| Dec 15–21 | Verify unverified shops. Add the manual leads. Review queue grouped by chain. Fill in hours and signature drinks | Next |
| Dec 22–28 | Deeper menu scans for independents. Automated monthly menu rescans that feed What's New | Planned |
| Dec 26–31 | Taipei seed: chain store lists plus per-chain tags. Decide on #18 offline and #19 cheat sheet | Started Dec 15: 63 shops in five cities, plus the `taiwan.html` shortlist and cheat sheet |
| Early Jan | Trip: taste-test and verify in person, log closures | Planned |

## Taiwan (phase 2) notes
- Major chains to tag once per chain: 50嵐, 清心福全, 可不可熟成紅茶, 迷客夏, CoCo都可, 大苑子, 五桐號, 麻古茶坊, 得正, 茶湯會.
- Chain menus are standardized, so one tagging pass covers hundreds of stores.
- Shops turn over a lot, so the UI shows "last checked" dates.
- Needs bilingual names (`name_zh`, already in the schema). The `taipei` region already uses the Asia/Taipei timezone for Open now.
- Shop ids: `tpe-####` (Taipei), `tch-####` (Taichung), `tnn-####` (Tainan), `cyi-####` (Chiayi), `khh-####` (Kaohsiung). All five use the Asia/Taipei timezone.

## Open questions
- Should the review queue group by chain, so one approval covers every branch? (Recommended.)
- Show confidence and "last checked" to visitors (currently shown), or keep them internal?
- Offline mode (#18) for the Taiwan trip: add it, or skip? (The cheat sheet, #19, is built.)
