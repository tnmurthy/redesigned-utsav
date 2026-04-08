import json
import urllib.request
import urllib.error

token = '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'
headers = {
    'Authorization': f'Bearer {token}',
    'Notion-Version': '2022-06-28',
}

print('Testing Notion user info...')
req = urllib.request.Request('https://api.notion.com/v1/users/me', headers=headers)
try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        me = json.load(resp)
        print('USER_OK', me.get('id'), me.get('name'))
except urllib.error.HTTPError as e:
    print('USER_HTTP', e.code, e.reason)
    try:
        print(e.read().decode('utf-8'))
    except Exception:
        pass
except Exception as e:
    print('USER_ERR', e)

for q in ['redesigned-utsav', '', 'docs', 'template']:
    print('\nSearching query:', repr(q))
    body = json.dumps({'query': q, 'page_size': 10}).encode('utf-8')
    req = urllib.request.Request(
        'https://api.notion.com/v1/search',
        data=body,
        headers={**headers, 'Content-Type': 'application/json'},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            res = json.load(resp)
            print('SEARCH', q, 'count', len(res.get('results', [])))
            for obj in res.get('results', []):
                if obj.get('object') == 'page':
                    print(' PAGE', obj.get('id'), obj.get('archived'), obj.get('properties', {}).keys())
                else:
                    print(' OBJECT', obj.get('object'), obj.get('id'))
    except urllib.error.HTTPError as e:
        print('SEARCH_HTTP', q, e.code, e.reason)
        try:
            print(e.read().decode('utf-8'))
        except Exception:
            pass
    except Exception as e:
        print('SEARCH_ERR', q, e)
