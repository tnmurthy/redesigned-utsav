import json
import urllib.request
from pathlib import Path

def get_notion_key():
    env_path = Path('.env')
    for line in env_path.read_text().splitlines():
        if line.startswith('NOTION_API_KEY='):
            return line.split('=', 1)[1].strip()
    return None

key = get_notion_key()
pages = {
    'HLD Telangana.live': '320ff619-5a27-803b-8d93-da6b8e2ce158',
    'Route Architecture': '31eff619-5a27-8100-bde7-d4bdc8e889ba'
}

def fetch_blocks(block_id):
    url = f'https://api.notion.com/v1/blocks/{block_id}/children'
    req = urllib.request.Request(url, headers={
        'Authorization': f'Bearer {key}',
        'Notion-Version': '2022-06-28',
    })
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.load(resp)
            return data.get('results', [])
    except Exception as e:
        print(f"Error fetching {block_id}: {e}")
        return []

for name, pid in pages.items():
    print(f"--- {name} ---")
    blocks = fetch_blocks(pid)
    for b in blocks:
        b_type = b.get('type')
        content = ""
        if b_type in ['heading_1', 'heading_2', 'heading_3', 'paragraph', 'bulleted_list_item']:
            rich_text = b.get(b_type, {}).get('rich_text', [])
            content = "".join([t.get('plain_text', '') for t in rich_text])
        elif b_type == 'child_page':
            content = f"Page: {b.get('child_page', {}).get('title')}"
        
        if content:
            safe_content = content.encode('ascii', 'replace').decode('ascii')
            print(f"[{b_type}] {safe_content}")
