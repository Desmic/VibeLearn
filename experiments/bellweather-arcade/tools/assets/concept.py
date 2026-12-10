#!/usr/bin/env python3
"""Concept images from a prompt list (inspiration only; never shipped as-is).
usage: python3 tools/concept.py <prompts.json> <out dir> [model]
prompts.json: [{"name": "zip-sheet", "prompt": "..."}]. The key is read from .env (google_api_key = ...), sent only to
generativelanguage.googleapis.com in a header, never printed."""
import base64, json, os, sys, urllib.request, urllib.error
def key():
    for k in ('GOOGLE_API_KEY', 'GEMINI_API_KEY'):
        if os.environ.get(k): return os.environ[k].strip()
    d = os.path.abspath('.')
    while True:
        f = os.path.join(d, '.env')
        if os.path.exists(f):
            for line in open(f, encoding='utf-8', errors='replace'):
                a, _, b = line.partition('=')
                if a.strip().lower() in ('google_api_key', 'gemini_api_key') and b.strip(): return b.strip().strip('"\'')
        up = os.path.dirname(d)
        if up == d: return None
        d = up
K = key()
if not K: sys.exit('No API key in .env')
prompts = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; model = sys.argv[3] if len(sys.argv) > 3 else 'gemini-3.1-flash-image'
os.makedirs(out, exist_ok=True)
for p in prompts:
    dest = os.path.join(out, p['name'] + '.png')
    if os.path.exists(dest): print('have', p['name']); continue
    body = json.dumps({'contents': [{'parts': [{'text': p['prompt']}]}], 'generationConfig': {'responseModalities': ['TEXT', 'IMAGE']}}).encode()
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', data=body, headers={'content-type': 'application/json', 'x-goog-api-key': K})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=150))
    except urllib.error.HTTPError as e:
        print('FAIL', p['name'], e.code, e.read().decode('utf-8', 'replace').replace(K, '<key>')[:300]); continue
    except Exception as e:
        print('FAIL', p['name'], str(e).replace(K, '<key>')[:200]); continue
    img = [x['inlineData']['data'] for c in d.get('candidates', []) for x in c.get('content', {}).get('parts', []) if 'inlineData' in x]
    if not img: print('NOIMG', p['name'], json.dumps(d)[:300]); continue
    open(dest, 'wb').write(base64.b64decode(img[0])); print('ok', p['name'], os.path.getsize(dest))
