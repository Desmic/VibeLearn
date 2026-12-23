"""(task AS1) copies the finished things into the game and writes where each came from.  python provenance.py "dragon dog ..." """
import sys, os, json, struct, shutil, datetime
H = os.path.dirname(os.path.abspath(__file__)); G = os.path.normpath(H + '/../../..'); S = os.path.normpath(G + '/../../_scratch_review/as1'); D = G + '/public/props/made'
P = f'{D}/PROVENANCE.json'; J = json.load(open(P, encoding='utf8')) if os.path.exists(P) else {}
for t in sys.argv[1].split():
    if os.path.exists(f'{S}/{t}.glb'): shutil.copyfile(f'{S}/{t}.glb', f'{D}/{t}.glb')
    b = open(f'{D}/{t}.glb', 'rb').read(); j = json.loads(b[20:20 + struct.unpack('<I', b[12:16])[0]]); pr = [p for m in j['meshes'] for p in m['primitives']]
    J[t + '.glb'] = {'script': f'authoring/props/made/build_{t}.py', 'tool': 'Blender 5.2 (background), authoring/props/made/made_kit.py', 'origin': 'modelled in code for this game by Claude (task AS1); no generator, no outside model or texture',
                     'licence': 'project-owned', 'made': datetime.date.today().isoformat(), 'triangles': sum(j['accessors'][p['indices']]['count'] for p in pr) // 3, 'parts': sum('mesh' in n for n in j['nodes']), 'draws': len(pr), 'materials': len(j['materials']), 'bytes': len(b)}
    print(t, J[t + '.glb'])
json.dump(J, open(P, 'w', encoding='utf8', newline='\n'), indent=1)
