"""Turn a 'Log a tasting' issue form into an entry in data/tastings.json.

Reads ISSUE_BODY, ISSUE_NUMBER and ISSUE_URL from the environment. Re-running for the
same issue (e.g. after an edit) replaces the earlier entry.
"""
import datetime
import os
import re
import sys

from common import load, save

FIELDS = {
    "Shop ID": "shop_id",
    "Date": "date",
    "Drink": "drink",
    "Sugar level ordered (%)": "sugar_ordered_pct",
    "How sweet it actually tasted (%)": "sweetness_perceived_pct",
    "Ice": "ice",
    "Tea aroma (1-5)": "aroma",
    "Tea flavor strength (1-5)": "tea_flavor",
    "Balance / astringency (1-5)": "balance",
    "Clean finish, no powdery aftertaste (1-5)": "clean_finish",
    "Pearl texture / QQ (1-5)": "qq",
    "Brewed or powder?": "brew_verdict",
    "Notes": "notes",
}


def parse(body):
    out, cur = {}, None
    for line in body.splitlines():
        m = re.match(r"^###\s+(.*)$", line)
        if m:
            cur = FIELDS.get(m.group(1).strip())
            continue
        if cur and line.strip() and line.strip() != "_No response_":
            out[cur] = (out.get(cur, "") + "\n" + line.strip()).strip()
    return out


def num(v, lo, hi):
    if v is None:
        return None
    m = re.search(r"\d+", v)
    if not m:
        return None
    n = int(m.group())
    return n if lo <= n <= hi else None


def main():
    body = os.environ.get("ISSUE_BODY", "")
    issue = int(os.environ.get("ISSUE_NUMBER", "0"))
    f = parse(body)
    shops = {s["id"]: s for s in load("shops.json")["shops"]}
    sid = (f.get("shop_id") or "").strip()
    if sid not in shops:
        print(f"Unknown shop id {sid!r}", file=sys.stderr)
        sys.exit(2)
    entry = {
        "issue": issue,
        "issue_url": os.environ.get("ISSUE_URL"),
        "shop_id": sid,
        "date": (f.get("date") or datetime.date.today().isoformat())[:10],
        "drink": f.get("drink", ""),
        "sugar_ordered_pct": num(f.get("sugar_ordered_pct"), 0, 120),
        "sweetness_perceived_pct": num(f.get("sweetness_perceived_pct"), 0, 150),
        "ice": f.get("ice"),
        "scores": {k: num(f.get(k), 1, 5) for k in ("aroma", "tea_flavor", "balance", "clean_finish")},
        "qq": num(f.get("qq"), 1, 5),
        "brew_verdict": f.get("brew_verdict"),
        "notes": f.get("notes", ""),
    }
    doc = load("tastings.json")
    doc["entries"] = [e for e in doc["entries"] if e.get("issue") != issue] + [entry]
    doc["entries"].sort(key=lambda e: (e["date"], e["issue"]))
    save("tastings.json", doc)
    print(f"Logged tasting #{issue} for {shops[sid]['name']}")


if __name__ == "__main__":
    main()
