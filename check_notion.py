import json
import urllib.request
import urllib.error
from pathlib import Path

content = Path('.env').read_text().strip()
key = content.split('-', 1)[1].strip() if '-' in content else content.strip()
print('KEY', key[:8])

data = json.dumps({'query': 'redesigned-utsav', 'page_size': 10}).encode('utf-8')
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
        print('result_len', len(result.get('results', [])))
        for i, obj in enumerate(result.get('results', []), 1):
            print(i, obj.get('object'), obj.get('title') if obj.get('object') == 'page' else obj.get('name', ''))
            print('  id', obj.get('id'))
            if 'properties' in obj:
                print('  props', list(obj['properties'].keys())[:5])
except urllib.error.HTTPError as e:
    print('HTTP', e.code, e.reason)
    try:
        print(e.read().decode('utf-8'))
    except Exception:
        pass
except Exception as e:
    print('ERR', e)
