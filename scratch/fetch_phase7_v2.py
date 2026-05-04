import json
import urllib.request
from pathlib import Path
import sys

def get_notion_key():
    env_path = Path('.env')
    for line in env_path.read_text().splitlines():
        if line.startswith('NOTION_API_KEY='):
            return line.split('=', 1)[1].strip()
    return None

key = get_notion_key()
pid = '31eff619-5a27-8180-b20b-f453364f0dff' # Phase 7

def fetch_blocks(block_id):
    url = f'https://api.notion.com/v1/blocks/{block_id}/children'
    req = urllib.request.Request(url, headers={
        'Authorization': f'Bearer {key}',
        'Notion-Version': '2022-06-28',
    })
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.load(resp).get('results', [])
    except: return []

blocks = fetch_blocks(pid)
for b in blocks:
    b_type = b.get('type')
    if b_type in ['heading_1', 'heading_2', 'heading_3', 'paragraph', 'bulleted_list_item']:
        txt = "".join([t.get('plain_text', '') for t in b.get(b_type, {}).get('rich_text', [])])
        if txt:
            # Safe print for Windows
            sys.stdout.buffer.write(f"[{b_type}] {txt}\n".encode('utf-8'))
