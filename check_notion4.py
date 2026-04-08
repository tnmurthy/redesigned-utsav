import json
import urllib.request

TOKEN = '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'
HEADERS = {
    'Authorization': f'Bearer {TOKEN}',
    'Notion-Version': '2022-06-28',
    'Content-Type': 'application/json',
}

for q in ['Utsav', 'Temple', 'redesigned', 'Agile', 'Project', 'Documentation', 'Dashboard', 'HLD', 'Architecture']:
    print('QUERY:', q)
    body = json.dumps({'query': q, 'page_size': 20}).encode('utf-8')
    req = urllib.request.Request('https://api.notion.com/v1/search', data=body, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            res = json.load(resp)
            print('  count', len(res.get('results', [])))
            for obj in res.get('results', []):
                if obj.get('object') == 'page':
                    pid = obj.get('id')
                    title = ''
                    props = obj.get('properties', {})
                    if 'title' in props and props['title'].get('type') == 'title':
                        title = ' '.join([t.get('plain_text', '') for t in props['title'].get('title', [])])
                    print('   ', pid, title)
    except Exception as e:
        print('  ERR', e)
