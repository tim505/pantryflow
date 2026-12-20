import json
from pathlib import Path

src = Path("recipe_audit_tagged.json")
out = Path("src/cutMeta.json")

recipes = json.loads(src.read_text(encoding="utf-8"))
lookup = {
    r["name"]: r["cut_meta"]
    for r in recipes
    if r.get("cut_meta")
}

out.write_text(json.dumps(lookup, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Exported {len(lookup)} entries to {out}")