import html
import json
import re
from pathlib import Path

AUDIT_PATH = Path("recipe_audit.json")
SEED_PATH = Path("src/seedData.js")

AISLE_RULES = [
    ("Meat & Seafood", [
        "salmon", "fish", "prawn", "shrimp", "chicken", "beef", "pork",
        "bacon", "chorizo", "sausage", "anchovy"
    ]),
    ("Bakery", [
        "bun", "bread", "baguette", "tortilla", "pita", "flatbread", "naan", "roll", "pastry"
    ]),
    ("Dairy, Eggs & Fridge", [
        "cheese", "parmesan", "ricotta", "feta", "halloumi", "mozzarella", "cheddar",
        "butter", "milk", "cream", "yogurt", "yoghurt", "egg", "tofu", "tempeh", "miso", "margarine"
    ]),
    ("Condiments, Oils & Spices", [
        "oil", "vinegar", "soy sauce", "tamari", "hoisin", "oyster sauce", "fish sauce",
        "mirin", "sake", "wine", "mayonnaise", "mayo", "ketchup", "sriracha", "mustard",
        "honey", "maple", "agave", "tahini", "peanut butter", "hummus", "tzatziki",
        "salsa", "enchilada sauce", "curry paste", "curry powder", "paprika", "cumin",
        "coriander seed", "ground coriander", "turmeric", "cinnamon", "oregano", "thyme",
        "italian herb", "italian seasoning", "chilli", "chili", "cayenne", "pepper flake",
        "salt", "black pepper", "white pepper", "garam masala", "all spice", "nutmeg",
        "fennel seed", "zaatar", "bay leaf", "vanilla", "baking powder", "sambal", "kecap"
    ]),
    ("Pantry & Tins", [
        "rice", "pasta", "spaghetti", "penne", "fettuccine", "rigatoni", "ziti", "gnocchi",
        "noodle", "vermicelli", "couscous", "arborio", "flour", "cornflour", "cornstarch",
        "breadcrumb", "panko", "sugar", "beans", "chickpea", "lentil", "stock", "broth",
        "coconut milk", "tomato paste", "tomato pur", "passata", "crushed tomato",
        "diced tomato", "chopped tomato", "canned tomato", "tinned tomato", "sun-dried",
        "sundried", "artichoke", "olive", "peanut", "almond", "cashew", "hazelnut",
        "sesame seed", "sultana", "currant", "nutritional yeast", "weet-bix", "cocoa",
        "coconut", "chocolate", "frozen pea", "frozen sweetcorn", "corn kernel"
    ]),
    ("Produce", [
        "mushroom", "onion", "shallot", "scallion", "leek", "garlic", "ginger",
        "carrot", "celery", "potato", "sweet potato", "pumpkin", "squash", "broccoli",
        "cauliflower", "buk choy", "zucchini", "courgette", "eggplant", "aubergine",
        "capsicum", "bell pepper", "tomato", "lettuce", "salad", "spinach", "kale",
        "cabbage", "cucumber", "avocado", "lemon", "lime", "orange", "coriander",
        "cilantro", "basil", "parsley", "dill", "mint", "sage", "chive", "asparagus",
        "green bean", "french bean", "mangetout", "sugar snap", "beansprout", "corn cob",
        "sweet corn", "jalape", "serrano", "red chilli", "raspberr", "strawberr"
    ]),
]

# Skip pure pantry/serving noise that clutters a shopping list
SKIP_TERMS = [
    "water", "boiling water", "french fries", "baked potato wedges", "see note",
    "icing for sugar cookies", "garnishes:", "optional:", "salt and pepper",
    "salt & pepper", "salt/pepper", "oil spray"
]

FRACTION_MAP = {"½": "0.5", "¼": "0.25", "¾": "0.75", "⅓": "0.33", "⅔": "0.67", "⅛": "0.125"}


def classify_aisle(text: str) -> str:
    low = text.lower()
    for aisle, keywords in AISLE_RULES:
        if any(k in low for k in keywords):
            return aisle
    return "Produce"


def clean_text(raw: str) -> str:
    t = html.unescape(raw).replace("\xa0", " ").strip()
    for k, v in FRACTION_MAP.items():
        t = t.replace(k, v)
    t = re.sub(r"\s+", " ", t)
    return t


def parse_ingredient_line(raw: str):
    t = clean_text(raw)
    low = t.lower()
    if any(low == s or low.startswith(s) for s in SKIP_TERMS):
        return None

    # Strip trailing parenthetical notes to keep Bring! tiles clean
    display = re.sub(r"\s*\([^)]*\)", "", t).strip()
    display = re.sub(r"\s+,", ",", display).strip(" ,*")
    if not display:
        return None

    m = re.match(
        r"^(\d+(?:\.\d+)?(?:\s*/\s*\d+)?)\s*(g|kg|ml|l|tbsp|tsp|cup|cups|oz|lb|can|cans|tin|tins|clove|cloves|slice|slices|fillet|fillets|bunch|bunches|head|heads|pack|packet|bag)?\b\.?\s*(.+)$",
        display,
        re.I,
    )
    if m:
        qty_raw, unit, ing = m.group(1), m.group(2) or "whole", m.group(3).strip(" ,")
        if "/" in qty_raw:
            parts = qty_raw.split("/")
            qty = round(float(parts[0]) / float(parts[1]), 2)
        else:
            qty = round(float(qty_raw), 2)
        return qty, unit.lower(), ing
    return 1.0, "whole", display


def main():
    audit = json.loads(AUDIT_PATH.read_text(encoding="utf-8"))
    seed_text = SEED_PATH.read_text(encoding="utf-8")
    rec_match = re.search(r"export const INITIAL_RECIPES\s*=\s*(\[.*?\]);", seed_text, re.S)
    bom_match = re.search(r"export const INITIAL_BOM\s*=\s*(\[.*?\]);", seed_text, re.S)
    recipes = json.loads(rec_match.group(1))
    old_bom = json.loads(bom_match.group(1))

    # Keep old BOM for recipes we couldn't scrape (books, staples, 403s)
    scraped_names = {r["name"] for r in audit if r["status"] == "ok" and r.get("scraped_ingredients")}
    new_bom = [b for b in old_bom if b["recipe"] not in scraped_names]

    added_recipes = 0
    for r in audit:
        if r["status"] != "ok" or not r.get("scraped_ingredients"):
            continue
        added_recipes += 1
        for line in r["scraped_ingredients"]:
            parsed = parse_ingredient_line(line)
            if not parsed:
                continue
            qty, unit, ing = parsed
            new_bom.append({
                "recipe": r["name"],
                "aisle": classify_aisle(ing),
                "ingredient": ing,
                "qty": qty,
                "unit": unit,
            })

    out = (
        f"export const INITIAL_RECIPES = {json.dumps(recipes, ensure_ascii=False)};\n\n"
        f"export const INITIAL_BOM = {json.dumps(new_bom, ensure_ascii=False)};\n"
    )
    SEED_PATH.write_text(out, encoding="utf-8")
    print(f"Rebuilt src/seedData.js: {added_recipes} scraped recipes updated, {len(new_bom)} total BOM rows.")


if __name__ == "__main__":
    main()