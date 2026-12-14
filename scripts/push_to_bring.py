import asyncio
import json
import os
import aiohttp
from bring_api import Bring


async def main():
    email = os.environ["BRING_EMAIL"]
    password = os.environ["BRING_PASSWORD"]
    payload = json.loads(os.environ.get("CLIENT_PAYLOAD", "{}"))

    target_list_name = payload.get("list_name", "Groceries")
    items = payload.get("items", [])

    if not items:
        print("No items received in payload.")
        return

    async with aiohttp.ClientSession() as session:
        bring = Bring(session, email, password)
        await bring.login()

        lists_resp = await bring.load_lists()
        lists = getattr(lists_resp, "lists", None) or (
            lists_resp.get("lists", []) if isinstance(lists_resp, dict) else []
        )

        if not lists:
            raise RuntimeError("No Bring! lists found on account.")

        def get_field(obj, key):
            return getattr(obj, key, None) if not isinstance(obj, dict) else obj.get(key)

        target = next(
            (l for l in lists if (get_field(l, "name") or "").lower() == target_list_name.lower()),
            lists[0],
        )

        list_uuid = get_field(target, "listUuid")
        list_name = get_field(target, "name")
        print(f"Pushing {len(items)} items to Bring! list: {list_name}")

        for item in items:
            name = str(item.get("ingredient", "")).strip()
            qty = item.get("qty", "")
            unit = str(item.get("unit", "")).strip()
            meals = item.get("meals", [])
            if not name:
                continue

            qty_str = f"{qty:g} {unit}".strip() if isinstance(qty, (int, float)) else f"{qty} {unit}".strip()
            spec = f"{qty_str} ({', '.join(meals)})".strip() if meals else qty_str
            await bring.save_item(list_uuid, name, spec)
            print(f"  + {name} [{spec}]")


if __name__ == "__main__":
    asyncio.run(main())