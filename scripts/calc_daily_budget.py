import json
from pathlib import Path

TAGGED_RECIPES = Path("recipe_audit_tagged.json")

# Replace these placeholders with your actual standardized meals
BASELINE_MEALS = {
    "Breakfast": {"kcal": 397, "protein_g": 18.9},       # Swap to {"kcal": 230, "protein_g": 11.0} if simplified
    "Lunch": {"kcal": 345, "protein_g": 29.9},
    "Afternoon Snack": {"kcal": 230, "protein_g": 11.0},
    "Protein Shake": {"kcal": 255, "protein_g": 34.8},
    "Dinner Chicken (100g raw)": {"kcal": 115, "protein_g": 22.5},  # Comment out on salmon/meat nights
}

# Match these to your Sunday Weekly Training & Recovery Brief
TARGETS = {
    "lift": {"kcal": 2500, "protein_g": 140},
    "rest": {"kcal": 1950, "protein_g": 140},
}


def show_dinner_budget(dinner_query: str):
    if not TAGGED_RECIPES.exists():
        print("Run tag_recipes_for_cut.py first to generate recipe_audit_tagged.json")
        return

    recipes = json.loads(TAGGED_RECIPES.read_text(encoding="utf-8"))
    matches = [r for r in recipes if dinner_query.lower() in r["name"].lower()]
    if not matches:
        print(f"No recipe matching '{dinner_query}'.")
        return

    r = matches[0]
    meta = r.get("cut_meta", {})
    dinner_kcal = meta.get("est_kcal_per_serve") or 0
    dinner_prot = meta.get("est_protein_g") or 0

    base_kcal = sum(m["kcal"] for m in BASELINE_MEALS.values())
    base_prot = sum(m["protein_g"] for m in BASELINE_MEALS.values())

    print(f"\n=== {r['name']} ===")
    print(f"Estimated Dinner (standard serve): ~{dinner_kcal} kcal | ~{dinner_prot}g protein")
    print(f"Cut Swap: {meta.get('cut_swap', '—')}")
    print(f"Standardized Baseline Meals: {base_kcal} kcal | {base_prot}g protein\n")

    for day_type, t in TARGETS.items():
        rem_kcal = t["kcal"] - base_kcal - dinner_kcal
        rem_prot = t["protein_g"] - base_prot - dinner_prot
        print(
            f"  {day_type.upper():4s} DAY ({t['kcal']} kcal / {t['protein_g']}g P): "
            f"{rem_kcal:+.0f} kcal discretionary | {rem_prot:+.1f}g protein remaining"
        )


if __name__ == "__main__":
    # Example: change this string or wrap in input()
    show_dinner_budget("Pumpkin Pasta")