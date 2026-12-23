"""(task AS3) copies the reviewed GLBs into public/props/life and writes PROVENANCE.json. python provenance.py <glb folder>"""
import json, os, shutil, struct, sys
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.normpath(os.path.join(H, '../../../public/props/life')); rec = {}
for n, s in (('heron', 'heron'), ('swift', 'swift'), ('swift-far', 'swift'), ('ground-animal', 'ground-animal'), ('boat', 'boat'), ('rod', 'rod'), ('watering-can', 'watering-can'), ('loaf', 'loaf'), ('far-walker', 'far-walker')):
    f = os.path.join(sys.argv[1], n + '.glb'); shutil.copyfile(f, os.path.join(O, n + '.glb')); d = open(f, 'rb').read(); j = json.loads(d[20:20 + struct.unpack('<I', d[12:16])[0]]); A = j['accessors']
    rec[n + '.glb'] = {'script': f'authoring/props/life/build_{s}.py', 'tool': 'Blender 5.2 (background), authoring/props/life/life_lib.py; the brush tile strokes.png drawn by strokes.py', 'origin': 'modelled, painted and animated in code for this game by Claude (task AS3); no generator, no outside model, motion or texture', 'licence': 'project-owned', 'made': '2026-12-23',
        'triangles': sum(A[p['indices']]['count'] // 3 for m in j['meshes'] for p in m['primitives']), 'bones': len(j['skins'][0]['joints']) if 'skins' in j else 0, 'clips': {a['name']: round(max(A[x['input']]['max'][0] for x in a['samplers']), 2) for a in j.get('animations', [])},
        'shapes': j['meshes'][0].get('extras', {}).get('targetNames', []), 'materials': [m['name'] for m in j['materials']], 'nodes': [x['name'] for x in j['nodes'] if 'mesh' in x or not any(x['name'] in k for k in ())][-8:] if 'skins' not in j else [], 'bytes': len(d)}
    r = rec[n + '.glb']; print(f"| `{n}.glb` | {r['triangles']} | {r['bones']} | {', '.join(f'{k} {v} s' for k, v in r['clips'].items()) or ', '.join(r['shapes']) or '-'} | {len(r['materials'])} | {len(d) / 1024:.0f} KB |")
json.dump(rec, open(os.path.join(O, 'PROVENANCE.json'), 'w', newline='\n'), indent=1)
