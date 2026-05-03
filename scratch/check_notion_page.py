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
page_id = '33addf7e95c48056b3a4c3b4999c146e'

req = urllib.request.Request(
    f'https://api.notion.com/v1/pages/{page_id}',
    headers={
        'Authorization': f'Bearer {key}',
        'Notion-Version': '2022-06-28',
    },
)

try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        result = json.load(resp)
        print(f"Successfully accessed page {page_id}")
        props = result.get('properties', {})
        for prop in props.values():
            if prop.get('type') == 'title':
                title_list = prop.get('title', [])
                if title_list:
                    print(f"Page Title: {title_list[0].get('plain_text')}")
                break
except Exception as e:
    print(f"Error accessing page {page_id}: {e}")
