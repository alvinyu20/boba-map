"""Regenerate docs/TAXONOMY.md from data/taxonomy.json. Run after editing the taxonomy."""
from common import load, ROOT


def main():
    tax = load("taxonomy.json")
    out = [
        "# Tag taxonomy",
        "",
        f"_Generated from `data/taxonomy.json` (v{tax['version']}, updated {tax['updated']}) by `scripts/gen_taxonomy_doc.py`. "
        "Don't edit by hand. Edit the JSON and re-run._",
        "",
        "Each tag on a shop is written `group:id` (e.g. `drink:brown-sugar`) with a level:",
        "",
    ]
    out += [f"- **{k}**: {v}" for k, v in tax["levels"].items()]
    for g in tax["groups"]:
        out += ["", f"## {g['label']} (`{g['id']}:`)", ""]
        if g.get("positive_only"):
            out += ["_Positive signals only. Each needs explicit evidence (see docs/DATA_AND_TAGGING.md)._", ""]
        out += ["| id | Label | Matching keywords |", "|---|---|---|"]
        for t in g["tags"]:
            kw = ", ".join(t.get("keywords", [])) or ("_manual only_" if t.get("manual_only") else "")
            if t.get("manual_only") and t.get("keywords"):
                kw += " · _manual only_"
            out.append(f"| `{t['id']}` | {t['label']} | {kw} |")
    out += ["", "## Tea Quality rating (computed, never typed in)", ""]
    out += [f"- **{r['label']}**: {r['rule']}" for r in tax["quality_ratings"]]
    (ROOT / "docs" / "TAXONOMY.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print("wrote docs/TAXONOMY.md")


if __name__ == "__main__":
    main()
