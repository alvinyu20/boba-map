"""Pull bubble tea shops from OpenStreetMap (Overpass API) for all regions.

- Shops already in shops.json get their OSM id, coordinates (if missing) and hours (if parseable) filled in.
- Everything else goes to data/candidates.json for review and tagging.
OSM data is © OpenStreetMap contributors, ODbL.
"""
import datetime
import difflib
import json
import re
import urllib.parse
import urllib.request

from common import load, save, region_for, norm_name, REGIONS, USER_AGENT

OVERPASS_MIRRORS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]


def fetch_overpass(q):
    """Public Overpass servers are often overloaded (502/504/429): retry with backoff across mirrors."""
    import time
    last = None
    for attempt in range(3):
        for url in OVERPASS_MIRRORS:
            try:
                req = urllib.request.Request(url, data=urllib.parse.urlencode({"data": q}).encode(),
                                             headers={"User-Agent": USER_AGENT})
                with urllib.request.urlopen(req, timeout=150) as r:
                    print(f"Overpass OK via {url}")
                    return json.load(r)["elements"]
            except Exception as e:
                last = e
                print(f"Overpass {url} failed: {e}")
        time.sleep(20 * (attempt + 1))
    raise RuntimeError(f"All Overpass mirrors failed: {last}")


def query():
    s = min(b[0] for b in REGIONS.values()); w = min(b[1] for b in REGIONS.values())
    n = max(b[2] for b in REGIONS.values()); e = max(b[3] for b in REGIONS.values())
    bbox = f"{s},{w},{n},{e}"
    return f"""[out:json][timeout:90];
(
  nwr["cuisine"~"bubble_tea"]({bbox});
  nwr["shop"="tea"]["name"~"boba|bubble|tea",i]({bbox});
  nwr["amenity"~"cafe|fast_food"]["name"~"boba|bubble|milk ?tea|tapioca|sharetea|gong cha|chatime|kung fu tea|tiger sugar|yi fang|coco|xing fu|happy lemon|tp tea|machi|ding tea|don.t yell",i]({bbox});
);
out center tags;"""


def dist_m(lat1, lng1, lat2, lng2):
    import math
    r = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


DAY = {"Mo": "mon", "Tu": "tue", "We": "wed", "Th": "thu", "Fr": "fri", "Sa": "sat", "Su": "sun"}
ORDER = list(DAY)


def parse_hours(oh):
    """Parse simple OSM opening_hours like 'Mo-Th 11:00-21:00; Fr,Sa 11:00-23:00'. Returns None if unsure."""
    if not oh or any(x in oh for x in ("PH", "off", "week", "[", "\"", "sunrise", "+")):
        return None
    if oh.strip() == "24/7":
        return {d: [["00:00", "23:59"]] for d in DAY.values()}
    out = {}
    for part in oh.split(";"):
        part = part.strip()
        m = re.fullmatch(r"([A-Za-z,\- ]+)\s+([\d:,\- ]+)", part)
        if not m:
            return None
        days = []
        for chunk in m.group(1).replace(" ", "").split(","):
            if "-" in chunk:
                a, b = chunk.split("-")
                if a not in DAY or b not in DAY:
                    return None
                i, j = ORDER.index(a), ORDER.index(b)
                days += ORDER[i:j + 1] if i <= j else ORDER[i:] + ORDER[:j + 1]
            elif chunk in DAY:
                days.append(chunk)
            else:
                return None
        ranges = []
        for r in m.group(2).replace(" ", "").split(","):
            mm = re.fullmatch(r"(\d{2}:\d{2})-(\d{2}:\d{2})", r)
            if not mm:
                return None
            ranges.append([mm.group(1), "23:59" if mm.group(2) == "24:00" else mm.group(2)])
        for d in days:
            out[DAY[d]] = ranges
    return out or None


def main():
    elements = fetch_overpass(query())
    today = datetime.date.today().isoformat()
    doc = load("shops.json")
    shops = doc["shops"]
    try:
        old = load("candidates.json")
    except FileNotFoundError:
        old = {}
    excluded = {e["osm_id"] for e in old.get("excluded", [])}
    by_osm = {s["ids"].get("osm"): s for s in shops if s["ids"].get("osm")}
    candidates, matched = [], 0
    for el in elements:
        tags = el.get("tags", {})
        name = tags.get("name")
        if not name:
            continue
        lat = el.get("lat") or el.get("center", {}).get("lat")
        lng = el.get("lon") or el.get("center", {}).get("lon")
        region = region_for(lat, lng) if lat else None
        if not region:
            continue
        osm_id = f"{el['type']}/{el['id']}"
        if osm_id in excluded:
            continue
        housenumber = tags.get("addr:housenumber", "")
        shop = by_osm.get(osm_id)
        if not shop:
            # A name match alone is NOT enough: chains have many branches and OSM keeps stale POIs
            # after shops move. Require the same street number, or being within 250 m of our pin.
            best, score = None, 0.0
            for s in shops:
                sim = difflib.SequenceMatcher(None, norm_name(name), norm_name(s["name"])).ratio()
                if sim < 0.75:
                    continue
                same_number = bool(housenumber) and re.search(rf"(^|\D){re.escape(housenumber)}(\D|$)", s.get("address") or "") is not None
                near = s.get("lat") is not None and dist_m(lat, lng, s["lat"], s["lng"]) <= 250
                far = s.get("lat") is not None and dist_m(lat, lng, s["lat"], s["lng"]) > 1000
                if (same_number and not far) or near:
                    if sim > score:
                        best, score = s, sim
            shop = best
        if shop:
            matched += 1
            shop["ids"]["osm"] = osm_id
            if shop.get("lat") is None:
                shop["lat"], shop["lng"] = round(lat, 6), round(lng, 6)
                shop["geocode"] = {"source": "osm", "osm_id": osm_id, "checked": today}
            hours = parse_hours(tags.get("opening_hours"))
            if hours and not shop.get("hours"):
                shop["hours"] = {**hours, "source_url": f"https://www.openstreetmap.org/{osm_id}", "confidence": 0.7, "checked": today}
            continue
        addr = " ".join(x for x in [tags.get("addr:housenumber"), tags.get("addr:street")] if x)
        city = tags.get("addr:city", "")
        candidates.append({
            "osm_id": osm_id, "name": name, "brand": tags.get("brand"), "region": region,
            "lat": round(lat, 6), "lng": round(lng, 6),
            "address": ", ".join(x for x in [addr, city] if x) or None,
            "website": tags.get("website") or tags.get("contact:website"),
            "opening_hours": tags.get("opening_hours"), "cuisine": tags.get("cuisine"),
            "amenity": tags.get("amenity") or tags.get("shop"),
        })
    candidates.sort(key=lambda c: (c["region"], c["name"].lower()))
    save("shops.json", doc)
    save("candidates.json", {"source": "OpenStreetMap via Overpass (ODbL)", "fetched": today, "candidates": candidates,
                             "excluded": old.get("excluded", []), "manual_leads": old.get("manual_leads", [])})
    print(f"{len(elements)} OSM elements, {matched} matched existing shops, {len(candidates)} new candidates")


if __name__ == "__main__":
    main()
