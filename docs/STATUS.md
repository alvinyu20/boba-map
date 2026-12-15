# Status & next steps

_Last updated: 2026-12-15. Update this file whenever a batch lands or priorities change._

## Where things stand
**The site is live** at https://alvinyu20.github.io/boba-map/ with all 7 MVP features: signature drink, open-now, taste-test log, sweetness calibration, What's New, opening and closure tracker, and data health.

**Taiwan (added 2026-12-15):** 63 shops in five cities (Taipei, Taichung, Tainan, Chiayi, Kaohsiung), region buttons that move the map, and `taiwan.html`, a hand-written trip shortlist with an ordering cheat sheet (sugar and ice levels). `taiwan.html` is static and does not read `shops.json`, so it must be edited by hand when shops change.

### Data (as of 2026-12-15)
| Metric | Value |
|---|---|
| Shops | **196**: Seattle 56 · Eastside 43 · Southside 34 · Taipei 20 · Taichung 14 · Tainan 9 · Chiayi 6 · Kaohsiung 14 |
| Confirmed open (a current web source lists them) | 110 (57 Seattle area · 53 Taiwan) |
| Unverified | 86 (76 Seattle area, only listed in OpenStreetMap · 10 Taiwan, old or single source, or not open yet) |
| On the map (coordinates) | 191: all 133 Seattle area (25 addresses are approximate, from reverse geocoding) · 58 of 63 Taiwan, all street-level only |
| Menu or sources scanned (`last_menu_scan`) | 94, all Seattle area. Taiwan records don't set it yet |
| Hours known | 100 (65 Seattle area · 35 Taiwan) |
| Signature drink | 123 (64 Seattle area · 59 Taiwan) |
| Tea Quality | 36 Strong · 36 Some · 124 Unknown · 0 Taste-verified |
| Tags | 1,100 total; 505 in the review queue (rule in `needsReview`, `assets/data.js`); none marked `reviewed` yet |
| Tastings logged | 0 |
| OSM candidates left | 0 (11 excluded with reasons; 16 manual leads: 5 Seattle area, 11 Taiwan) |

_Counts computed from `data/` on 2026-12-15 with the same rules as `health.html`._

### Standouts for brewed tea and real ingredients
- **Bobae** (Kirkland, Woodinville). Its menu states no artificial powder, syrups or dairy powder, plus loose-leaf tea and fresh milk.
- **Strong signals from shop or press sources:** CHICHA San Chen, Gong cha, Kung Fu Tea, Yi Fang, Young Tea, UG Tea, Molly Tea, Seattle Best Tea, The Moo Bar.
- **Oasis Tea Zone:** tea is brewed fresh, but the shop's own menu says its milk tea uses non-dairy creamer.

### Known issues / open flags
- **Possibly closed or replaced** (in `internal_notes`, needs checking):
  - Timeless Tea Capitol Hill: OSM shows "Sweet You" at 509 Broadway E.
  - Happy Lemon Kirkland, 4th St: OSM links it to Mr. Wish.
  - Pure Boba, Renton: DIY Tea Lab has an ordering page at the same address.
  - Two Bobae locations that only OSM lists.
- **Open now undercounts.** Only about half the shops have hours.
- **The review queue is noisy.** Chain-level tags repeat for every branch.
- **Menu rescans aren't automated yet.** What's New is currently maintained by hand.
- **Taiwan pins are approximate.** Nominatim matched every Taiwan address to the road, not the house number (`geocode.precision: "place"`). Six pairs of shops share one point: tpe-0004/tpe-0009, tch-0002/tch-0003, tch-0006/tch-0011, tnn-0001/tnn-0004, tnn-0007/tnn-0009, khh-0006/khh-0007.
- **5 Taiwan shops have no pin** (show as "location pending"): tpe-0011 Chun Shui Tang (Huashan 1914), tpe-0019 BLIKE (Yanji), khh-0002 Liuhuo Tea, khh-0012 Yancheng Little Bear Milk Tea, khh-0013 Xiangming Tea Shop.
- **10 Taiwan shops are `unverified`:**
  - tpe-0007 WooTEA Tonghua flagship: only a 2020 source.
  - tpe-0016 Ba Yao He Cha (Neihu): opens 2026-12-18 per TVBS; set to `open` once confirmed.
  - tch-0002 O'DAE (2023 source) and tch-0003 Dun Dun Boiled Tea (2024 source).
  - All 6 Chiayi shops (cyi-0001…0006): one source, a 2023 Beauty321 roundup.
- **`index.html` title and description still say "Greater Seattle"** only.

## Next steps (in priority order)
1. **Verify the 76 unverified Seattle-area shops** (Taiwan's 10 are under #7). Check each for a current web presence (shop site, ordering page, the Southside Bubble Tea Trail list). Mark each `open`, or `closed` with a changelog entry.
2. **Add the 5 Seattle-area manual leads** (in `candidates.json → manual_leads`):
   - COMEBUYTEA (Capitol Hill)
   - Oasis Tea Zone (U District)
   - U District Boba Fest shops missing from OSM: Boba Gem, HEY! I AM YOGOST, Meraki, Moge Tee, YAN Tea, Master Bing, Mee Sum
   - 20 OZ Tea, Tea King, Tea Republik, Mr. Wish
   - Cross-check against the Southside Bubble Tea Trail
3. **Group the review queue by chain** on the Data Health page, so one approval marks a tag reviewed for every branch. Add a way to record reviews, probably `"reviewed": true` set via a script.
4. **Fill in hours and signature drinks** for confirmed shops (open shops: hours 65 of 110, signature drink 90 of 110).
5. **Deeper menu scans** for the 39 Seattle-area shops with no scanned sources, mostly independents.
6. **Automated monthly menu rescans:** a script plus GitHub Action that re-reads menu URLs and diffs them into `changelog.json` (feeds #11 and #12). Needs an API key stored as a repo secret, so it's a decision for Alvin.
7. **Taiwan phase 2** (target Dec 26–31). **Started Dec 15:** 11 Taipei shops from tea-forward chains picked to match Alvin's favorites, Oolong Tea Project (得正) and A Nice Holiday (一沐日). Also UG, WooTEA, Pinatshiu (坪林手), Milksha, Chun Shui Tang. Coordinates come from the build Action, which now geocodes Taiwanese addresses. Still to do:
   - ~~Check the Taipei pins after the first build.~~ Done: 58 of 63 Taiwan shops pinned, street-level only. Still to fix: the 5 missing pins and the shared points listed under Known issues. Needs coordinates from a source that has them, since the build Action can't do better (Nominatim).
   - Find Taipei addresses for the manual leads: Woolong 烏弄, Da Ming 大茗, Chunfunhow 春芳號, KEBUKE 可不可. CHICHA San Chen's only Taiwan shop found is in Taichung.
   - Other Taiwan manual leads in `candidates.json`: A Nice Holiday 一沐日 original store (Taichung), The Ship by Wanpo (Fengyuan, outside the Taichung box), Fujin Tea 馥津製茶 (Chiayi, relocated), 吉嶼山茶 (Taichung), 來日方茶 Tainan original store, 丘森茶室 (Taipei and Taichung), 玉兒茶 and Long Stay (Chiayi). All need addresses.
   - Re-check the 10 unverified Taiwan shops (see Known issues). Confirm Ba Yao He Cha after 2026-12-18.
   - Taiwan records have no `last_menu_scan`, so the Data Health page counts them as never scanned.
   - Confirm WooTEA's Tonghua flagship is still open (only a 2020 source).
   - Bigger chains from the plan (50嵐, 清心福全, 麻古, CoCo, 茶湯會) are not added yet.
   - **Dec 15, later:** added Taichung, Tainan, Chiayi and Kaohsiung as regions (`GEOCODE_ONLY` boxes, Asia/Taipei time), plus 4 more Taipei shops. Picks lean toward what Alvin likes in Seattle: Molly Tea, CHICHA San Chen and UG, meaning jasmine and oolong with fresh milk. Chiayi's only source is from 2023, so those shops are `unverified`.
   - #19 ordering cheat sheet: done, on `taiwan.html`. Decide on #18 offline mode before the trip.
8. Nice-to-haves from the backlog: pearl QQ score display, per-drink quality notes, transit filter.

## Alvin's to-dos
- [x] Turn on GitHub Pages (Source: GitHub Actions)
- [ ] *(Optional)* Create the `tasting` and `correction` issue labels
- [ ] Taste-test when out. Good first picks: Bobae, Young Tea, CHICHA San Chen. Use "Log a tasting" on the card
- [ ] Confirm or close any unverified shops you know, via "Suggest a fix"
- [ ] Decide: review queue grouped by chain? Automated rescans with an API key? Offline mode for Taiwan? (The cheat sheet is on `taiwan.html`.)

## Change log of this file
- **2026-12-15:** Doc pass: recounted every metric from `data/`; added Taiwan known issues (missing and shared pins, unverified shops), all 11 Taiwan manual leads and `taiwan.html`.
- **2026-12-15:** Added `taiwan.html` Taiwan shortlist page with ordering cheat sheet, linked from the nav.
- **2026-12-15:** Chinese-language pass: 26 more Taiwan shops, many with Chinese-only names (trip.com, TVBS, PopDaily, Ocard roundups capped at 0.6).
- **2026-12-15:** Four more Taiwan cities and 26 shops.
- **2026-12-15:** Taipei seed of 11 shops; geocoder accepts Taiwanese addresses; map moves to the region you pick.
- **2026-12-15:** Docs moved into the repo. Corrected counts: 57 confirmed / 76 unverified, after Timeless Tea Capitol Hill was flagged.
- **2026-12-11:** MVP launched. 9-shop pilot, then 124 more shops across all three regions.
