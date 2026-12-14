"""Build every city family (task C1) into public/city/ and record them in public/PROVENANCE-authored.json.
Run from the game folder: python3 authoring/city/build_all.py   (bpy 5.3.1 as a module, CPU; no Draco in that build)"""
import subprocess, sys, os, json, hashlib, collections
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, '..', '..')
FAMILIES = ['terrace', 'underside', 'homes', 'rowhouse', 'tower', 'foundry', 'signworks', 'market', 'stairs', 'garden', 'dome', 'spire', 'craft',
            'hero_foundry', 'hero_signworks', 'hero_market', 'hero_courier', 'hero_homestack']   # (C1b) the hero buildings
only = sys.argv[1:]   # (C1b) build only these (script names without build_), e.g. hero_foundry
for f in [x for x in FAMILIES if not only or x in only]:
    out = subprocess.run([sys.executable, os.path.join(HERE, f'build_{f}.py')], capture_output=True, text=True)
    print('\n'.join(l for l in out.stdout.splitlines() if l.startswith('[city]')))
    if out.returncode: print(out.stderr[-2000:]); sys.exit(1)
p = os.path.join(GAME, 'public', 'PROVENANCE-authored.json')
d = json.load(open(p), object_pairs_hook=collections.OrderedDict)
for f in sorted(os.listdir(os.path.join(GAME, 'public', 'city'))):
    if not f.endswith('.glb'): continue
    fam = f[len('city-'):-len('.glb')]; script = f'build_{"homes" if fam == "home" else fam.replace("-", "_")}.py'
    d['files'][f'city/{f}'] = collections.OrderedDict(origin='original', script=f'authoring/city/{script}', tool='bpy 5.3.1 (Blender as a Python module, headless)',
        license='project-owned', sha256=hashlib.sha256(open(os.path.join(GAME, 'public', 'city', f), 'rb').read()).hexdigest())
raw = open(p, newline='').read(); nl = '\r\n' if '\r\n' in raw else '\n'   # keep the file's line endings and its ending
open(p, 'w', newline='').write(json.dumps(d, indent=1, ensure_ascii=False).replace('\n', nl) + raw[len(raw.rstrip('\r\n')):])
print('[city] provenance:', p)
