"""Validate data files against the taxonomy. Exits non-zero on errors."""
import sys
from common import load, REGIONS, GEOCODE_ONLY

LEVELS = {"offers", "specialty"}
STATUSES = {"open", "closed", "unverified", "moved"}
DAYS = {"mon", "tue", "wed", "thu", "fri", "sat", "sun"}


def main():
    tax = load("taxonomy.json")
    valid_tags = {f"{g['id']}:{t['id']}" for g in tax["groups"] for t in g["tags"]}
    shops = load("shops.json")["shops"]
    tastings = load("tastings.json")["entries"]
    changelog = load("changelog.json")["entries"]
    errors, warnings = [], []
    ids = set()
    regions = set(REGIONS) | set(GEOCODE_ONLY)

    for s in shops:
        sid = s.get("id", "?")
        if sid in ids:
            errors.append(f"{sid}: duplicate id")
        ids.add(sid)
        for f in ("name", "region", "tags", "status"):
            if not s.get(f) and s.get(f) != []:
                errors.append(f"{sid}: missing {f}")
        if not s.get("address"):
            if s.get("lat") is None:
                errors.append(f"{sid}: needs an address or coordinates")
            else:
                warnings.append(f"{sid}: no street address yet (reverse geocode pending)")
        if s.get("region") not in regions:
            errors.append(f"{sid}: unknown region {s.get('region')}")
        if s.get("status") not in STATUSES:
            errors.append(f"{sid}: bad status {s.get('status')}")
        if (s.get("lat") is None) != (s.get("lng") is None):
            errors.append(f"{sid}: lat/lng must both be set or both null")
        if s.get("lat") is None:
            warnings.append(f"{sid}: no coordinates yet")
        h = s.get("hours")
        if h:
            for d, ranges in h.items():
                if d in DAYS:
                    for r in ranges:
                        if len(r) != 2 or not all(len(x) == 5 and x[2] == ":" for x in r):
                            errors.append(f"{sid}: bad hours range {d} {r}")
        seen = set()
        for t in s.get("tags", []):
            tag = t.get("tag")
            if tag not in valid_tags:
                errors.append(f"{sid}: unknown tag {tag} (add it to taxonomy.json or tag_suggestions)")
            if tag in seen:
                errors.append(f"{sid}: duplicate tag {tag}")
            seen.add(tag)
            if t.get("level") not in LEVELS:
                errors.append(f"{sid}: {tag} bad level {t.get('level')}")
            c = t.get("confidence")
            if not isinstance(c, (int, float)) or not 0 <= c <= 1:
                errors.append(f"{sid}: {tag} confidence must be 0-1")
            if not t.get("evidence") or not t.get("source_url"):
                errors.append(f"{sid}: {tag} needs evidence and source_url")
            if tag == "quality:taste-verified":
                errors.append(f"{sid}: quality:taste-verified is computed from tastings.json, don't set it by hand")

    for e in tastings:
        if e.get("shop_id") not in ids:
            errors.append(f"tasting #{e.get('issue')}: unknown shop_id {e.get('shop_id')}")
    for e in changelog:
        for sid in e.get("shop_ids", []):
            if sid not in ids:
                errors.append(f"changelog {e.get('date')}: unknown shop_id {sid}")

    print(f"{len(shops)} shops, {len(tastings)} tastings, {len(changelog)} changelog entries")
    for w in warnings:
        print("warn:", w)
    for e in errors:
        print("ERROR:", e)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
