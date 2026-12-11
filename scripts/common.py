"""Shared helpers for Boba Map data scripts (stdlib only)."""
import json
import pathlib
import re
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

# Rough bounding boxes: (south, west, north, east). First match wins.
REGIONS = {
    "seattle": (47.48, -122.44, 47.74, -122.24),
    "eastside": (47.50, -122.24, 47.78, -121.95),
    "southside": (47.33, -122.36, 47.50, -122.14),
}
USER_AGENT = "boba-map/0.1 (+https://github.com/alvinyu20/boba-map)"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def save(name, obj):
    (DATA / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def region_for(lat, lng):
    for r, (s, w, n, e) in REGIONS.items():
        if s <= lat <= n and w <= lng <= e:
            return r
    return None


def norm_name(s):
    s = unicodedata.normalize("NFKC", s or "").lower()
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"[^\w\s]", " ", s)
    s = re.sub(r"\b(tea|bubble|boba|cafe|café|house|shop|the|co|seattle|bellevue|redmond|tukwila)\b", " ", s)
    return re.sub(r"\s+", " ", s).strip()
