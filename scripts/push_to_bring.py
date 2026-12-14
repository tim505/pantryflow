import asyncio, json, os, aiohttp
from bring_api import Bring

async def main():
    email = os.environ["BRING_EMAIL"]
    password = os.environ["BRING_PASSWORD"]
    payload = json.loads(os.environ.get("CLIENT_PAYLOAD", "{}"))
    target_list_name = payload.get("list_name", "Groceries")
    items = payload.get("items", [])
    if not items:
        return

    async with aiohttp.ClientSession() as session:
        bring = Bring(session, email, password)
        await bring.login()
        lists = (await bring.load_lists()).get("lists", [])
        target = next((l for l in lists if l["name"].lower() == target_list_name.lower()), lists[0])
        for item in items:
            name = str(item.get("ingredient", "")).strip()
            qty = item.get("qty", "")
            unit = str(item.get("unit", "")).strip()
            meals = item.get("meals", [])
            if not name:
                continue
            qty_str = f"{qty:g} {unit}".strip() if isinstance(qty, (int, float)) else f"{qty} {unit}".strip()
            spec = f"{qty_str} ({', '.join(meals)})".strip() if meals else qty_str
            await bring.save_item(target["listUuid"], name, spec)

if __name__ == "__main__":
    asyncio.run(main())