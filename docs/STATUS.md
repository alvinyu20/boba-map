# Status & next steps

_Last updated: 2026-12-15. Update this file whenever a batch lands or priorities change._

## Where things stand
**The site is live** at https://alvinyu20.github.io/boba-map/ with all 7 MVP features: signature drink, open-now, taste-test log, sweetness calibration, What's New, opening and closure tracker, and data health.

### Data (as of 2026-12-15)
| Metric | Value |
|---|---|
| Shops | **133**: Seattle 56 · Eastside 43 · Southside 34 |
| Confirmed open (a current web source lists them) | 57 |
| Unverified (only listed in OpenStreetMap) | 76 |
| On the map (coordinates) | 133 (25 addresses are approximate, from reverse geocoding) |
| Menu or sources scanned | 94 |
| Hours known | 65 |
| Signature drink | 64 |
| Tea Quality | 29 Strong · 22 Some · 82 Unknown · 0 Taste-verified |
| Tags | 820 total; 310 in the review queue (mostly chain-level copies) |
| Tastings logged | 0 |
| OSM candidates left | 0 (11 excluded with reasons, 5 manual leads) |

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

## Next steps (in priority order)
1. **Verify the 76 unverified shops.** Check each for a current web presence (shop site, ordering page, the Southside Bubble Tea Trail list). Mark each `open`, or `closed` with a changelog entry.
2. **Add the 5 manual leads** (in `candidates.json → manual_leads`):
   - COMEBUYTEA (Capitol Hill)
   - Oasis Tea Zone (U District)
   - U District Boba Fest shops missing from OSM: Boba Gem, HEY! I AM YOGOST, Meraki, Moge Tee, YAN Tea, Master Bing, Mee Sum
   - 20 OZ Tea, Tea King, Tea Republik, Mr. Wish
   - Cross-check against the Southside Bubble Tea Trail
3. **Group the review queue by chain** on the Data Health page, so one approval marks a tag reviewed for every branch. Add a way to record reviews, probably `"reviewed": true` set via a script.
4. **Fill in hours and signature drinks** for confirmed shops (currently ~49% and ~48%).
5. **Deeper menu scans** for the 39 shops with no scanned sources, mostly independents.
6. **Automated monthly menu rescans:** a script plus GitHub Action that re-reads menu URLs and diffs them into `changelog.json` (feeds #11 and #12). Needs an API key stored as a repo secret, so it's a decision for Alvin.
7. **Taiwan phase 2** (target Dec 26–31): Taipei seed with chain store lists and per-chain tags. Decide on #18 offline mode and #19 ordering cheat sheet before the trip.
8. Nice-to-haves from the backlog: pearl QQ score display, per-drink quality notes, transit filter.

## Alvin's to-dos
- [x] Turn on GitHub Pages (Source: GitHub Actions)
- [ ] *(Optional)* Create the `tasting` and `correction` issue labels
- [ ] Taste-test when out. Good first picks: Bobae, Young Tea, CHICHA San Chen. Use "Log a tasting" on the card
- [ ] Confirm or close any unverified shops you know, via "Suggest a fix"
- [ ] Decide: review queue grouped by chain? Automated rescans with an API key? Offline mode and cheat sheet for Taiwan?

## Change log of this file
- **2026-12-15:** Docs moved into the repo. Corrected counts: 57 confirmed / 76 unverified, after Timeless Tea Capitol Hill was flagged.
- **2026-12-11:** MVP launched. 9-shop pilot, then 124 more shops across all three regions.
