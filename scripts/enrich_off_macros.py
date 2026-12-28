import json
import time
from pathlib import Path
from typing import Any
import requests

INPUT_FILE = Path("pmp_protein_scanner_seed.json")
OUTPUT_FILE = Path("pmp_protein_scanner_seed_enriched.json")

# Open Food Facts requires an identifiable User-Agent header
HEADERS = {
    "User-Agent": "PickMyProteinScanner/1.0 (https://pickmyprotein.com)"
}

API_URL = "https://world.openfoodfacts.org/api/v2/product/{barcode}"
FIELDS = "code,product_name,brands,serving_size,nutriments,ingredients_text,nutrition_grades"

# Stay safely under the 15 req/min product read limit
REQUEST_DELAY_SECONDS = 4.1


def fetch_off_product(barcode: str, session: requests.Session) -> dict[str, Any] | None:
    """Fetch a single product by barcode from Open Food Facts API v2."""
    clean_barcode = "".join(ch for ch in str(barcode) if ch.isdigit())
    if not clean_barcode:
        return None

    url = API_URL.format(barcode=clean_barcode)
    try:
        resp = session.get(url, params={"fields": FIELDS}, headers=HEADERS, timeout=15)
        if resp.status_code == 404:
            return None
        resp.raise_for_status()
        payload = resp.json()
    except requests.RequestException as exc:
        print(f"  [ERROR] {clean_barcode}: {exc}")
        return None

    # OFF often returns HTTP 200 with status=0 when missing
    if payload.get("status") != 1:
        return None

    return payload.get("product") or None


def extract_per_100g_macros(product: dict[str, Any]) -> dict[str, Any]:
    """Pull standardized per-100g nutrition fields from an OFF product object."""
    n = product.get("nutriments") or {}

    def num(key: str) -> float | None:
        val = n.get(key)
        if val is None or val == "":
            return None
        try:
            return round(float(val), 2)
        except (TypeError, ValueError):
            return None

    kcal = num("energy-kcal_100g")
    # Fallback: convert kJ to kcal if energy-kcal_100g is absent
    if kcal is None and num("energy-kj_100g") is not None:
        kcal = round(num("energy-kj_100g") / 4.184, 1)

    return {
        "energy_kcal_100g": kcal,
        "protein_g_100g": num("proteins_100g"),
        "carbs_g_100g": num("carbohydrates_100g"),
        "sugars_g_100g": num("sugars_100g"),
        "fat_g_100g": num("fat_100g"),
        "saturated_fat_g_100g": num("saturated-fat_100g"),
        "fiber_g_100g": num("fiber_100g"),
        "sodium_g_100g": num("sodium_100g"),
        "salt_g_100g": num("salt_100g"),
    }


def enrich_item(item: dict[str, Any], session: requests.Session) -> bool:
    """Enrich a single seed entry in place. Returns True if matched on OFF."""
    barcode = item.get("barcode") or item.get("ean") or item.get("gtin") or item.get("code")
    if not barcode:
        item["off_status"] = "no_barcode"
        return False

    product = fetch_off_product(str(barcode), session)
    if not product:
        item["off_status"] = "not_found"
        return False

    item["off_status"] = "matched"
    item["off_source_url"] = f"https://world.openfoodfacts.org/product/{barcode}"
    item["macros_per_100g"] = extract_per_100g_macros(product)

    # Fill missing metadata without overwriting existing seed values
    if not item.get("serving_size") and product.get("serving_size"):
        item["serving_size"] = product["serving_size"]
    if not item.get("ingredients_text") and product.get("ingredients_text"):
        item["ingredients_text"] = product["ingredients_text"]
    if not item.get("nutriscore_grade") and product.get("nutrition_grades"):
        item["nutriscore_grade"] = product["nutrition_grades"]

    return True


def main() -> None:
    if not INPUT_FILE.exists():
        raise FileNotFoundError(f"Could not find {INPUT_FILE.resolve()}")

    raw = json.loads(INPUT_FILE.read_text(encoding="utf-8"))

    # Support either a top-level list [...] or {"products": [...]}
    if isinstance(raw, list):
        items = raw
    elif isinstance(raw, dict) and isinstance(raw.get("products"), list):
        items = raw["products"]
    else:
        raise ValueError("Expected JSON root to be a list or a dict with a 'products' list.")

    matched = 0
    total = len(items)

    with requests.Session() as session:
        for idx, item in enumerate(items, start=1):
            label = item.get("name") or item.get("product_name") or item.get("barcode") or f"item-{idx}"
            print(f"[{idx}/{total}] Checking {label}...")
            if enrich_item(item, session):
                matched += 1
                print(f"  -> Matched (protein/100g: {item['macros_per_100g']['protein_g_100g']}g)")
            else:
                print(f"  -> {item['off_status']}")

            if idx < total:
                time.sleep(REQUEST_DELAY_SECONDS)

    OUTPUT_FILE.write_text(json.dumps(raw, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nDone. Matched {matched}/{total} products. Saved to {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
