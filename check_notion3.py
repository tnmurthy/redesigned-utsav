import json
import urllib.request
import urllib.error

TOKEN = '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'
HEADERS = {
    'Authorization': f'Bearer {TOKEN}',
    'Notion-Version': '2022-06-28',
    'Content-Type': 'application/json',
}


def fetch_page_title(page_id):
    req = urllib.request.Request(f'https://api.notion.com/v1/pages/{page_id}', headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        page = json.load(resp)
        props = page.get('properties', {})
        if 'title' in props and props['title'].get('type') == 'title':
            return ' '.join([t.get('plain_text', '') for t in props['title'].get('title', [])])
    return None


req = urllib.request.Request(
    'https://api.notion.com/v1/search',
    data=json.dumps({'query': '', 'page_size': 20}).encode('utf-8'),
    headers=HEADERS,
)
with urllib.request.urlopen(req, timeout=20) as resp:
    res = json.load(resp)
    results = res.get('results', [])
    print('found', len(results), 'results')
    for obj in results:
        if obj.get('object') == 'page':
            pid = obj.get('id')
            print('PAGE', pid)
            title = fetch_page_title(pid)
            print('  title:', title)
        else:
            print('OBJ', obj.get('object'), obj.get('id'))
