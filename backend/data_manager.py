import json
import os
import re
from scraper import get_properties

DATA_FILE = "properties.json"

def clean_price(price_raw):
    """
    Converts price text (e.g. '8.3万円') to a clean string or number.
    Returns something like '¥83,000'.
    """
    if not price_raw or price_raw == "-" or price_raw == "null":
        return "Ask"

    # Check if price already exists
    if isinstance(price_raw, (int, float)):
        return f"¥{int(price_raw):,}"

    # Handle 'X.X万円' format
    if "万円" in price_raw:
        try:
            val = float(price_raw.replace("万円", ""))
            return f"¥{int(val * 10000):,}"
        except:
            pass

    return price_raw

def sanitize_data(raw_data):
    clean_data = []

    for item in raw_data:
        # 1. Clean Title
        title = item.get("title", "Unknown")

        # 2. Clean Price
        price = clean_price(item.get("price"))

        # 3. Clean Layout & Size
        layout_raw = item.get("layout", "")
        size_raw = item.get("size", "")

        final_layout = layout_raw
        final_size = size_raw

        # If they are duplicates/combined strings
        if layout_raw == size_raw and "/" in layout_raw:
            parts = layout_raw.split("/")
            for p in parts:
                p = p.strip()
                if "m²" in p or "m2" in p:
                    final_size = p
                else:
                    final_layout = p

        # 4. Clean Address
        address = item.get("address", "Unknown Address")
        if address == "Unknown Address":
            pass

        clean_item = {
            "id": item["id"],
            "title": title,
            "price": price,
            "adminFee": item.get("adminFee", "-"),
            "address": address,
            "access": item.get("access", ""),
            "layout": final_layout,
            "size": final_size,
            "imageUrl": item.get("imageUrl", ""),
            "tags": ["Scraped"]
        }

        # Add a tag for the layout if it exists
        if final_layout and final_layout != "-":
            clean_item["tags"].append(final_layout)

        clean_data.append(clean_item)

    return clean_data

def update_database():
    print("Running scraper...")
    new_data = get_properties()

    if len(new_data) > 0:
        print(f"Scraper success! Found {len(new_data)} items. Sanitizing...")
        clean_data = sanitize_data(new_data)

        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(clean_data, f, ensure_ascii=False, indent=2)

        print(f"Saved clean data to {DATA_FILE}")
        return clean_data
    else:
        print("Scraper returned 0 results. Keeping old data.")
        return load_database()

def load_database():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

if __name__ == "__main__":
    update_database()
