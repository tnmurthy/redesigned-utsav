import os
import requests
from dotenv import load_dotenv

load_dotenv('.env')

SUPABASE_URL = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY') or os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}"
}

url = f"{SUPABASE_URL}/rest/v1/temples?select=id,name,city&limit=10"
response = requests.get(url, headers=headers)

if response.status_code == 200:
    data = response.json()
    print(f"Success! Retrieved {len(data)} sample temples from Supabase:")
    for item in data:
        print(f" - {item['name']} (City: {item['city']})")
else:
    print(f"Error fetching data: {response.status_code} - {response.text}")
