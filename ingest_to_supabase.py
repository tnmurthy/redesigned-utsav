import os
import requests
import xml.etree.ElementTree as ET
from decimal import Decimal
import uuid

# Configuration
SUPABASE_URL = "https://dbkknspgjrvvduksqtnq.supabase.co"
SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRia2tuc3BnanJ2dmR1a3NxdG5xIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTQ2Nzk4OCwiZXhwIjoyMDkxMDQzOTg4fQ.yi6lmOO_7Lp35x2TmcJ2QXwsFMQW1zRrJUYUHhJ0eOM"
XML_PATH = r"C:\Users\Sriad\Downloads\dataset_crawler-google-places_2026-04-09_07-54-08-090.xml"

def get_text(item, tag, default=''):
    node = item.find(tag)
    return node.text.strip() if node is not None and node.text else default

def main():
    print(f"Parsing XML file: {XML_PATH}")
    tree = ET.parse(XML_PATH)
    root = tree.getroot()
    items = root.findall('.//item')
    print(f"Found {len(items)} items in the XML.")

    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates"
    }

    records_to_insert = []
    
    for item in items:
        name = get_text(item, 'title')
        if not name:
            continue
            
        address_line1 = get_text(item, 'street') or get_text(item, 'address')
        city = get_text(item, 'city')
        state = get_text(item, 'state')
        country = get_text(item, 'countryCode', 'India')
        pincode = get_text(item, 'postalCode')
        contact_phone = get_text(item, 'phone') or get_text(item, 'phoneUnformatted')
        
        lat = None
        lng = None
        lat_node = item.find('location/lat')
        lng_node = item.find('location/lng')
        
        if lat_node is not None and lat_node.text:
            try:
                lat = float(lat_node.text.strip())
            except:
                pass
        if lng_node is not None and lng_node.text:
            try:
                lng = float(lng_node.text.strip())
            except:
                pass

        # Postgres UUIDs are auto-generated if we let Supabase handle it, 
        # but to ensure stable merge logic based on name + city, we'll just insert it.
        # But wait, we define `name` and `city` on our table. Merge conflict needs a unique key.
        # We'll just do normal inserts.
        
        record = {
            "name": name[:255],
            "address_line1": address_line1[:255],
            "city": city[:100],
            "state": state[:100],
            "country": country[:100],
            "pincode": pincode[:20],
            "contact_phone": contact_phone[:20],
            "latitude": lat,
            "longitude": lng,
            "description": get_text(item, 'categoryName')
        }
        records_to_insert.append(record)
    
    # Supabase allows bulk inserting up to ~1000 items at once.
    chunk_size = 500
    for i in range(0, len(records_to_insert), chunk_size):
        chunk = records_to_insert[i:i + chunk_size]
        url = f"{SUPABASE_URL}/rest/v1/temples"
        r = requests.post(url, headers=headers, json=chunk)
        if r.status_code in [200, 201]:
            print(f"Successfully inserted chunk {i // chunk_size + 1} ({len(chunk)} records)")
        else:
            print(f"Failed to insert chunk {i // chunk_size + 1}: {r.status_code}")
            print(r.text)

if __name__ == "__main__":
    main()
