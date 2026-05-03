import os
import json
import urllib.request
from pathlib import Path

def get_notion_key():
    env_path = Path('.env')
    if not env_path.exists():
        return None
    for line in env_path.read_text().splitlines():
        if line.startswith('NOTION_API_KEY='):
            return line.split('=', 1)[1].strip()
    return None

key = get_notion_key()
if not key:
    print("Error: NOTION_API_KEY not found in .env")
    exit(1)

print(f"Testing connection with key starting with: {key[:8]}...")

# Try to list databases/pages
data = json.dumps({'query': '', 'page_size': 5}).encode('utf-8')
req = urllib.request.Request(
    'https://api.notion.com/v1/search',
    data=data,
    headers={
        'Authorization': f'Bearer {key}',
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
    },
)

try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        result = json.load(resp)
        print(f"Successfully connected! Found {len(result.get('results', []))} items.")
        for i, item in enumerate(result.get('results', []), 1):
            obj_type = item.get('object')
            title = "Untitled"
            if obj_type == 'page':
                # Pages have titles in properties
                props = item.get('properties', {})
                for prop in props.values():
                    if prop.get('type') == 'title':
                        title_list = prop.get('title', [])
                        if title_list:
                            title = title_list[0].get('plain_text', "Untitled")
                        break
            elif obj_type == 'database':
                title_list = item.get('title', [])
                if title_list:
                    title = title_list[0].get('plain_text', "Untitled")
            
            print(f"{i}. [{obj_type}] {title} (ID: {item.get('id')})")
except Exception as e:
    print(f"Error connecting to Notion: {e}")
