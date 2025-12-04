import requests
from bs4 import BeautifulSoup
import time
import random
import re

def clean_text(text):
    if not text:
        return ""
    return text.strip().replace('\n', '').replace('\t', '')

def extract_price_number(price_text):
    """Extract numeric price from Japanese text"""
    if not price_text:
        return None
    # Look for patterns like "6.2万円" or "12.52万円"
    match = re.search(r'(\d+\.?\d*)\s*万円', price_text)
    if match:
        # Convert 万円 to 円
        return float(match.group(1)) * 10000
    return None

def get_properties():
    # The URL
    url = "https://www.homes.co.jp/chintai/aichi/list/?cond%5Broseneki%5D%5B11400005%5D=11400005&cond%5Bmonthmoneyroomh%5D=0&cond%5Bhousearea%5D=0&cond%5Bhouseageh%5D=0&cond%5Bwalkminutesh%5D=0&bukken_attr%5Bcategory%5D=chintai&bukken_attr%5Bpref%5D=23"

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }

    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        soup = BeautifulSoup(response.content, 'html.parser')

        properties = []

        # Select the main listing blocks. 
        # Homes.co.jp usually wraps listings in ".moduleInner" or ".prg-bundle" inside ".ui-frame".
        listings = soup.select('.moduleInner') 

        if not listings:
            print("Warning: No '.moduleInner' found. Trying '.prg-bundle'...")
            listings = soup.select('.prg-bundle')

        print(f"DEBUG: Found {len(listings)} potential listing blocks.")

        for idx, item in enumerate(listings):
            try:
                # --- TITLE ---
                # Try multiple selectors for title
                title_elem = item.select_one('.bukkenName') or item.select_one('.h3') or item.select_one('h3')
                title = clean_text(title_elem.get_text()) if title_elem else "Unknown Title"

                # If title is still generic, skip or mark it
                if title == "Unknown Title":
                    continue 

                # --- PRICE (Rent) ---
                price_elem = item.select_one('.priceLabel') or item.select_one('.price')
                price = clean_text(price_elem.get_text()) if price_elem else "Ask"
                price_number = extract_price_number(price)

                # --- ADMIN FEE ---
                fee_elem = item.select_one('.priceDetail')
                admin_fee = "-"
                if fee_elem:
                    fee_text = clean_text(fee_elem.get_text())
                    admin_fee = fee_text

                # --- ADDRESS ---
                address_elem = item.select_one('td.address')
                address = clean_text(address_elem.get_text()) if address_elem else None

                # Fallback: Look for bukkenSpec table
                if not address:
                    # This finds all th elements and checks their siblings
                    for th in item.select('.bukkenSpec th'):
                        th_text = clean_text(th.get_text())
                        if 'Location' in th_text or '所在地' in th_text or 'location' in th_text.lower():
                            td = th.find_next_sibling('td')
                            if td:
                                address = clean_text(td.get_text())
                                break

                if not address:
                    address = "Unknown Address"

                # --- ACCESS (Transport) ---
                access_elem = item.select_one('.traffic') or item.select_one('.access')
                access = clean_text(access_elem.get_text()) if access_elem else ""

                # --- LAYOUT & SIZE ---
                # These are often in a table or specific divs
                layout_elem = item.select_one('.madori')
                size_elem = item.select_one('.menseki')

                layout = clean_text(layout_elem.get_text()) if layout_elem else ""
                size = clean_text(size_elem.get_text()) if size_elem else ""

                # If we missed layout/size, sometimes they are just in <td> tags
                if not layout:
                    tds = item.select('td')
                    for td in tds:
                        txt = clean_text(td.get_text())
                        if 'LDK' in txt or 'DK' in txt or '1K' in txt or '1R' in txt:
                            layout = txt
                            break

                if not size:
                    tds = item.select('td')
                    for td in tds:
                        txt = clean_text(td.get_text())
                        if 'm²' in txt:
                            size = txt
                            break

                # --- IMAGE ---
                # Homes uses lazy loading. The real URL is often in 'data-original'
                img_elem = item.select_one('img.bukkenImage') or item.select_one('.bukkenPhoto img') or item.select_one('img')
                image_url = ""
                if img_elem:
                    image_url = img_elem.get('data-original') or img_elem.get('src')
                    # Ensure we have a full URL
                    if image_url and image_url.startswith('//'):
                        image_url = 'https:' + image_url

                # Create Property Object
                prop = {
                    "id": idx + 200, 
                    "title": title,
                    "price": price_number,
                    "adminFee": admin_fee,
                    "address": address,
                    "access": access,
                    "layout": layout,
                    "size": size,
                    "imageUrl": image_url if image_url else "https://via.placeholder.com/400x300?text=No+Image",
                    "tags": ["Homes.co.jp"]
                }

                # Basic validation: don't add if it looks completely empty
                if title != "Unknown Title":
                    properties.append(prop)

            except Exception as e:
                print(f"Error parsing item {idx}: {e}")
                continue

        return properties

    except Exception as e:
        print(f"Scraping failed: {e}")
        return []

if __name__ == "__main__":
    # Test run
    data = get_properties()
    print(f"Found {len(data)} properties")
    for p in data[:3]:
        print(p)
