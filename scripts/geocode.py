"""Fill in missing lat/lng using OpenStreetMap Nominatim (1 request/second, per its usage policy).

Only accepts results that land inside one of our region boxes. Anything that fails is left
null and shows up on the Data health page for manual fixing.
"""
import datetime
import json
import re
import time
import urllib.parse
import urllib.request

from common import load, save, region_for, USER_AGENT


def nominatim(q):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "jsonv2", "limit": 1, "countrycodes": "us"})
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.load(r)
    time.sleep(1.1)
    return res[0] if res else None


def reverse(lat, lng):
    url = "https://nominatim.openstreetmap.org/reverse?" + urllib.parse.urlencode(
        {"lat": lat, "lon": lng, "format": "jsonv2", "zoom": 18, "addressdetails": 1})
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.load(r)
    time.sleep(1.1)
    a = res.get("address") or {}
    street = " ".join(x for x in [a.get("house_number"), a.get("road")] if x)
    city = a.get("city") or a.get("town") or a.get("village") or a.get("hamlet") or a.get("suburb")
    if not street or not city:
        return None
    return f"{street}, {city}, WA {a.get('postcode', '')}".strip()


def candidates(s):
    addr = s["address"]
    no_unit = re.sub(r"\s*(#\s*\w+|Suite\s+\w+|Ste\.?\s+\w+),?", "", addr, flags=re.I)
    # Deliberately no search by shop *name*: map POIs go stale when shops move
    # (OSM still had CHICHA San Chen at its old Bellevue address). Addresses only.
    place_only = re.sub(r"^\d+[A-Za-z]?\s+", "", no_unit)  # "188 Bellevue Square, …" -> "Bellevue Square, …"
    qs = [(addr, "address"), (no_unit, "address"), (place_only, "place")]
    seen, out = set(), []
    for q, p in qs:
        if q and q not in seen:
            seen.add(q)
            out.append((q, p))
    return out


def main():
    doc = load("shops.json")
    today = datetime.date.today().isoformat()
    changed = 0
    for s in doc["shops"]:
        if s.get("lat") is not None and not s.get("address"):
            try:
                addr = reverse(s["lat"], s["lng"])
            except Exception as e:
                print(f"{s['id']}: reverse error {e}")
                addr = None
            if addr:
                s["address"] = addr
                s["address_source"] = "nominatim-reverse (approximate)"
                print(f"{s['id']}: reverse -> {addr}")
                changed += 1
        if s.get("lat") is not None:
            continue
        if not s.get("address"):
            continue
        for q, precision in candidates(s):
            try:
                hit = nominatim(q)
            except Exception as e:  # network hiccup: try the next query
                print(f"{s['id']}: error for {q!r}: {e}")
                continue
            if not hit:
                continue
            lat, lng = float(hit["lat"]), float(hit["lon"])
            if region_for(lat, lng) is None:
                print(f"{s['id']}: rejected {q!r} -> outside regions ({lat},{lng})")
                continue
            s["lat"], s["lng"] = round(lat, 6), round(lng, 6)
            s["geocode"] = {"source": "nominatim", "query": q, "precision": precision, "match": hit.get("display_name"), "checked": today}
            print(f"{s['id']}: {q!r} -> {lat},{lng}")
            changed += 1
            break
        else:
            print(f"{s['id']}: no match, needs manual coordinates")
    if changed:
        save("shops.json", doc)
    print(f"geocoded {changed}")


if __name__ == "__main__":
    main()
