import json
import urllib.request
import urllib.error
from pathlib import Path

TOKEN = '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'
PAGE_ID = '2b9ff619-5a27-80a6-888e-cd7ccdefa9d5'
HEADERS = {
    'Authorization': f'Bearer {TOKEN}',
    'Notion-Version': '2022-06-28',
    'Content-Type': 'application/json',
}

SOURCE_PATH = Path('agents/notion-update.md')


def markdown_to_notion_blocks(markdown_text: str) -> list[dict]:
    blocks = []
    for raw_line in markdown_text.splitlines():
        line = raw_line.rstrip()
        if not line:
            continue

        if line.startswith('### '):
            blocks.append({
                'object': 'block',
                'type': 'heading_3',
                'heading_3': {
                    'rich_text': [{'type': 'text', 'text': {'content': line[4:]}}]
                }
            })
        elif line.startswith('## '):
            blocks.append({
                'object': 'block',
                'type': 'heading_2',
                'heading_2': {
                    'rich_text': [{'type': 'text', 'text': {'content': line[3:]}}]
                }
            })
        elif line.startswith('# '):
            blocks.append({
                'object': 'block',
                'type': 'heading_1',
                'heading_1': {
                    'rich_text': [{'type': 'text', 'text': {'content': line[2:]}}]
                }
            })
        elif line.startswith('- '):
            blocks.append({
                'object': 'block',
                'type': 'bulleted_list_item',
                'bulleted_list_item': {
                    'rich_text': [{'type': 'text', 'text': {'content': line[2:]}}]
                }
            })
        else:
            blocks.append({
                'object': 'block',
                'type': 'paragraph',
                'paragraph': {
                    'rich_text': [{'type': 'text', 'text': {'content': line}}]
                }
            })
    return blocks


if not SOURCE_PATH.exists():
    raise FileNotFoundError(f"Notion report source not found: {SOURCE_PATH}")

markdown_content = SOURCE_PATH.read_text(encoding='utf-8')
blocks = markdown_to_notion_blocks(markdown_content)

url = f'https://api.notion.com/v1/blocks/{PAGE_ID}/children'
req = urllib.request.Request(url, data=json.dumps({'children': blocks}).encode('utf-8'), headers=HEADERS, method='PATCH')
try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        response = json.load(resp)
        print('APPEND_OK', response.get('object'), response.get('type', ''))
except urllib.error.HTTPError as e:
    print('HTTP', e.code, e.reason)
    try:
        print(e.read().decode('utf-8'))
    except Exception:
        pass
except Exception as e:
    print('ERR', e)
