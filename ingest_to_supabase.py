import os
import requests
import json
from decimal import Decimal
import uuid
import datetime

# Configuration
SUPABASE_URL = 'https://vwoouypmttyiaaqdcpbz.supabase.co'
SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3b291eXBtdHR5aWFhcWRjcGJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Njg3Mzc5MSwiZXhwIjoyMDkyNDQ5NzkxfQ.BDNTG0O7G7jxxyE_vXMIHCE5ggyyeLmR5oIbD6wnLHI'
JSON_PATH = r"C:\Users\Sriad\Downloads\dataset_crawler-google-places_2026-05-30_19-21-41-267.json"

def main():
    print(f"Parsing JSON file: {JSON_PATH}")
    
    with open(JSON_PATH, 'r', encoding='utf-8') as f:
        items = json.load(f)
        
    print(f"Found {len(items)} items in the JSON.")

    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates"
    }

    records_to_insert = []
    
    for item in items:
        name = item.get('title')
        if not name:
            continue
            
        address_line1 = item.get('street') or item.get('address') or ''
        city = item.get('city') or ''
        state = item.get('state') or ''
        country = item.get('countryCode', 'India') or 'India'
        pincode = item.get('postalCode') or ''
        contact_phone = item.get('phone') or item.get('phoneUnformatted') or ''
        
        lat = None
        lng = None
        location = item.get('location') or {}
        
        if 'lat' in location and location['lat'] is not None:
            try:
                lat = float(location['lat'])
            except:
                pass
                
        if 'lng' in location and location['lng'] is not None:
            try:
                lng = float(location['lng'])
            except:
                pass

        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        
        record = {
            "id": str(uuid.uuid4()),
            "name": name[:255],
            "legal_trust_name": "",
            "address_line1": address_line1[:255],
            "city": city[:100],
            "state": state[:100],
            "country": country[:100],
            "pincode": pincode[:20],
            "contact_phone": contact_phone[:20],
            "contact_email": "",
            "latitude": lat,
            "longitude": lng,
            "primary_deity": "",
            "main_language": "en",
            "timezone": "Asia/Kolkata",
            "is_featured": False,
            "popularity_score": 0,
            "created_at": now_iso,
            "updated_at": now_iso,
            "description": (item.get('categoryName') or '')[:2000]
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
