import json
import random
import re
import time
from pathlib import Path

from curl_cffi import requests as cffi_requests

# Playwright is optional; if installed, it will automatically handle stubborn 403s
try:
    from playwright.sync_api import sync_playwright
    HAS_PLAYWRIGHT = True
except ImportError:
    HAS_PLAYWRIGHT = False

SEED_PATH = Path("src/seedData.js")
OUT_PATH = Path("recipe_audit.json")

HEADERS = {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-AU,en-US;q=0.9,en;q=0.8",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Upgrade-Insecure-Requests": "1",
}


def load_seed_arrays(path: Path):
    text = path.read_text(encoding="utf-8")
    rec_match = re.search(r"export const INITIAL_RECIPES\s*=\s*(\[.*?\]);", text, re.S)
    bom_match = re.search(r"export const INITIAL_BOM\s*=\s*(\[.*?\]);", text, re.S)
    if not rec_match or not bom_match:
        raise ValueError("Could not parse INITIAL_RECIPES or INITIAL_BOM from src/seedData.js")
    return json.loads(rec_match.group(1)), json.loads(bom_match.group(1))


def extract_json_ld_ingredients(html: str):
    scripts = re.findall(
        r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
        html,
        re.S | re.I,
    )
    for raw in scripts:
        try:
            data = json.loads(raw.strip())
        except json.JSONDecodeError:
            continue

        candidates = []
        if isinstance(data, dict):
            candidates.append(data)
            if "@graph" in data and isinstance(data["@graph"], list):
                candidates.extend(data["@graph"])
        elif isinstance(data, list):
            candidates.extend(data)

        for node in candidates:
            if not isinstance(node, dict):
                continue
            node_type = node.get("@type", "")
            is_recipe = node_type == "Recipe" or (
                isinstance(node_type, list) and "Recipe" in node_type
            )
            if is_recipe and isinstance(node.get("recipeIngredient"), list):
                return [str(x).strip() for x in node["recipeIngredient"] if str(x).strip()]
    return None


def fetch_with_cffi(url: str):
    resp = cffi_requests.get(url, headers=HEADERS, impersonate="chrome", timeout=15)
    if resp.status_code == 200:
        return resp.text, "ok"
    return None, f"error: HTTP {resp.status_code}"


def fetch_with_playwright(browser, url: str):
    page = browser.new_page()
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=20000)
        page.wait_for_timeout(1500)
        return page.content(), "ok"
    except Exception as e:
        return None, f"error: playwright {e}"
    finally:
        page.close()


def main():
    recipes, bom = load_seed_arrays(SEED_PATH)
    bom_by_recipe = {}
    for row in bom:
        bom_by_recipe.setdefault(row["recipe"], []).append(
            f"{row['qty']} {row['unit']} {row['ingredient']}"
        )

    # Load previous audit results so we don't re-scrape the ones that already succeeded
    existing_by_id = {}
    if OUT_PATH.exists():
        try:
            for item in json.loads(OUT_PATH.read_text(encoding="utf-8")):
                existing_by_id[item["id"]] = item
        except json.JSONDecodeError:
            pass

    results = []
    stubborn_entries = []

    for r in recipes:
        name = r["name"]
        url = r.get("url", "")
        prev = existing_by_id.get(r["id"])

        # Reuse previous successful scrape or non-URL skip
        if prev and prev.get("status") in ("ok", "skipped_non_url"):
            results.append(prev)
            continue

        entry = {
            "id": r["id"],
            "name": name,
            "url": url,
            "current_bom": bom_by_recipe.get(name, []),
            "scraped_ingredients": None,
            "status": "skipped_non_url",
        }

        if not url.startswith("http"):
            results.append(entry)
            continue

        # Attempt 1: curl_cffi (Chrome TLS impersonation)
        try:
            html, status = fetch_with_cffi(url)
            if html:
                ings = extract_json_ld_ingredients(html)
                if ings:
                    entry["scraped_ingredients"] = ings
                    entry["status"] = "ok"
                else:
                    entry["status"] = "no_json_ld"
            else:
                entry["status"] = status
        except Exception as e:
            entry["status"] = f"error: {e}"

        print(f"[{r['id']:3d}/150] (cffi) {entry['status']:20s} | {name}")
        results.append(entry)

        if entry["status"].startswith("error: HTTP 403") or entry["status"] == "no_json_ld":
            stubborn_entries.append(entry)

        time.sleep(random.uniform(1.0, 2.5))

    # Attempt 2: Playwright fallback for stubborn 403 / no_json_ld URLs
    if HAS_PLAYWRIGHT and stubborn_entries:
        print(f"\nRetrying {len(stubborn_entries)} stubborn URLs with Playwright...")
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            for entry in stubborn_entries:
                html, status = fetch_with_playwright(browser, entry["url"])
                if html:
                    ings = extract_json_ld_ingredients(html)
                    if ings:
                        entry["scraped_ingredients"] = ings
                        entry["status"] = "ok"
                    else:
                        entry["status"] = "no_json_ld"
                else:
                    entry["status"] = status
                print(f"[{entry['id']:3d}/150] (pw)   {entry['status']:20s} | {entry['name']}")
                time.sleep(random.uniform(1.0, 2.0))
            browser.close()

    OUT_PATH.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    ok_count = sum(1 for x in results if x["status"] == "ok")
    print(f"\nDone. Extracted {ok_count}/{len(results)} recipes to {OUT_PATH}")


if __name__ == "__main__":
    main()