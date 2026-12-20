import html
import json
import re
from pathlib import Path

RECIPES_IN = Path("recipe_audit.json")
RECIPES_OUT = Path("recipe_audit_tagged.json")

# Approximate (kcal, protein_g, kind) per typical family-recipe occurrence (4 serves)
MACRO_HINTS = {
    r"\b(rice|basmati|jasmine|arborio|couscous|quinoa)\b": (210, 4, "carb"),
    r"\b(pasta|spaghetti|penne|rigatoni|fettuccine|ziti|lasagne|orecchiette|noodles|udon|ramen|soba|vermicelli|gnocchi)\b": (240, 8, "carb"),
    r"\b(bread|baguette|turkish bread|tortilla|wrap|pita|naan|flatbread|buns|rolls|puff pastry)\b": (190, 6, "carb"),
    r"\b(potato|sweet potato|kumara|fries|wedges|chips)\b": (140, 3, "carb"),
    r"\b(tofu|tempeh)\b": (140, 15, "protein"),
    r"\b(salmon|trout|white fish|cod|halibut|prawns|shrimp|chicken|pork|beef|sausages|chorizo|bacon|quorn)\b": (190, 22, "protein"),
    r"\b(edamame|lentil|chickpea|black bean|pinto bean|white bean|cannellini|kidney bean|bean|falafel)\b": (125, 8, "protein"),
    r"\b(egg|eggs)\b": (140, 12, "protein"),
    r"\b(halloumi|feta|fetta|cheddar|mozzarella|parmesan|ricotta|bocconcini|mascarpone|paneer|blue cheese|cheese)\b": (140, 8, "protein"),
    r"\b(peanut|cashew|almond|hazelnut|pinenut|tahini|peanut butter|coconut milk|coconut cream|cream)\b": (170, 3, "fat"),
    r"\b(olive oil|sesame oil|vegetable oil|canola oil|rapeseed oil|peanut oil|avocado oil|coconut oil|butter|margarine|mayonnaise|mayo|avocado)\b": (110, 0, "fat"),
}

SWEET_KEYWORDS = re.compile(
    r"\b(cake|muffin|brownie|cookie|biscuit|icing|ganache|pancake|waffle|slice|gingerbread|sausage roll)\b",
    re.I,
)
SIDE_OR_SAUCE_KEYWORDS = re.compile(
    r"\b(sauce|salsa|coleslaw|chips|fries|roasted carrots|broccolini|bean mash|mexican red rice|mushroom rice|beans and mangetout)\b",
    re.I,
)


def classify_category(name: str) -> str:
    if SWEET_KEYWORDS.search(name):
        return "sweet_treat"
    if SIDE_OR_SAUCE_KEYWORDS.search(name):
        return "side_or_sauce"
    return "main"


def estimate_recipe_macros(ingredients: list[str], name: str) -> dict:
    category = classify_category(name)
    base_kcal = 110 if category == "main" else 60
    base_protein = 3 if category == "main" else 1
    has_carb = False
    has_protein_anchor = False
    matched_keys = set()

    for raw in ingredients:
        line = html.unescape(raw).lower() if isinstance(raw, str) else ""
        for pattern, (kcal, prot, kind) in MACRO_HINTS.items():
            if pattern in matched_keys:
                continue
            if re.search(pattern, line):
                matched_keys.add(pattern)
                base_kcal += kcal
                base_protein += prot
                if kind == "carb":
                    has_carb = True
                if kind == "protein":
                    has_protein_anchor = True

    est_kcal = round(base_kcal / 10) * 10
    est_protein = round(base_protein)

    if category != "main":
        best_day = "n/a"
        cut_swap = "Treat as a side, sauce, or occasional extra rather than a main meal anchor."
    else:
        if est_kcal >= 520 or (has_carb and est_kcal >= 450):
            best_day = "lift"
        else:
            best_day = "rest"

        swaps = []
        if has_carb:
            swaps.append("serve yours over ~100g less rice/pasta/bread and bulk with extra greens")
        if not has_protein_anchor or est_protein < 22:
            swaps.append("add ~150g firm tofu, edamame, or 2 eggs on the side (+15–20g protein)")
        if not swaps:
            swaps.append("solid as-is—top up with your evening protein smoothie if short on protein")
        cut_swap = "; ".join(swaps).capitalize() + "."

    return {
        "category": category,
        "est_kcal_per_serve": est_kcal,
        "est_protein_g": est_protein,
        "best_day": best_day,
        "cut_swap": cut_swap,
    }


def main():
    if not RECIPES_IN.exists():
        print(f"Input file not found: {RECIPES_IN}")
        return

    recipes = json.loads(RECIPES_IN.read_text(encoding="utf-8"))
    counts = {"lift": 0, "rest": 0, "side_or_sauce": 0, "sweet_treat": 0, "missing_ings": 0}

    for r in recipes:
        ings = r.get("current_bom") or r.get("scraped_ingredients") or []
        if not ings:
            r["cut_meta"] = {
                "category": classify_category(r.get("name", "")),
                "est_kcal_per_serve": None,
                "est_protein_g": None,
                "best_day": "needs_ingredients",
                "cut_swap": "Add ingredients (URL returned 404/410 or no structured data).",
            }
            counts["missing_ings"] += 1
            continue

        meta = estimate_recipe_macros(ings, r.get("name", ""))
        r["cut_meta"] = meta
        if meta["best_day"] in ("lift", "rest"):
            counts[meta["best_day"]] += 1
        else:
            counts[meta["category"]] += 1

    RECIPES_OUT.write_text(json.dumps(recipes, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"Tagged {len(recipes)} entries -> "
        f"{counts['lift']} Lift-day mains, {counts['rest']} Rest-day mains, "
        f"{counts['side_or_sauce']} sides/sauces, {counts['sweet_treat']} sweets/baking, "
        f"{counts['missing_ings']} missing ingredients -> {RECIPES_OUT}"
    )


if __name__ == "__main__":
    main()