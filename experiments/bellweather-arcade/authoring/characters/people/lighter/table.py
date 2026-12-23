# (task AS4) reads the GLBs themselves (full, low, far) and prints the before-and-after table; writes public/characters/lighter.json for task TQ1.
#   python table.py          `far` distances: FAR below, set by eye from quality/as4/<who>-distances.jpg
import json, struct, os, io, hashlib
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..')); PUB = os.path.join(GAME, 'public', 'characters')
CAST = ['baker', 'gardener', 'tuner', 'weaver', 'kiter', 'child', 'twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails', 'elder', 'warden']
# from how many metres the far copy could not be told from the full one, side by side in stills: {who: [on 844x390, on 1920x1080]}
FAR = json.load(open(os.path.join(HERE, 'far-distances.json'))) if os.path.exists(os.path.join(HERE, 'far-distances.json')) else {}
# who stands in the court of the first level, by model (town-people.ts COURT_CAST, FOLK_CAST, TOWN_CAST, CHILD_CAST, 23 Dec; Mira and Zip not counted: they have no copy here)
COURT = {'elder': 1, 'gardener': 3, 'baker': 2, 'kiter': 1, 'child': 2, 'weaver': 2, 'cloud': 1, 'topknot': 2, 'seagreen': 2, 'twists': 3, 'braid': 2, 'tails': 2, 'warden': 1}
def read(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[28 + n:]; prims = [q for m in j['meshes'] for q in m['primitives']]; A = j['accessors']; pics = []
    for i in j['images']: v = j['bufferViews'][i['bufferView']]; o = v.get('byteOffset', 0); im = Image.open(io.BytesIO(bin_[o:o + v['byteLength']])); pics.append({'name': i['name'], 'size': list(im.size), 'bytes': v['byteLength']})
    names = next((m['extras']['targetNames'] for m in j['meshes'] if 'targetNames' in m.get('extras', {})), [])
    return {'file': os.path.basename(p), 'bytes': len(b), 'triangles': sum(A[q['indices']]['count'] // 3 for q in prims), 'points': sum(A[q['attributes']['POSITION']]['count'] for q in prims), 'materials': [m['name'] for m in j['materials']], 'pictures': pics,
            'bones': len(j['skins'][0]['joints']), 'shapes': names, 'mask': any('COLOR_0' in q['attributes'] for q in prims), 'record': bool(isinstance(j['asset'].get('extras'), dict) and j['asset']['extras'].get('meshyXmp')),
            'boneNames': sorted(j['nodes'][x]['name'] for x in j['skins'][0]['joints']), 'pictureMB': round(sum(q['size'][0] * q['size'][1] for q in pics) * 4 * 4 / 3 / 1e6, 2)}
people = {}; F = lambda r: '%6d tris  %-24s %5d KB  %5.1f MB' % (r['triangles'], '+'.join(str(p['size'][0]) for p in r['pictures']), r['bytes'] // 1024, r['pictureMB'])
print('%-9s | %-52s | %-52s | %-52s' % ('', 'full', 'low', 'far'))
for w in CAST:
    r = {k: read(os.path.join(PUB, w + s + '.glb')) for k, s in (('full', ''), ('low', '-low'), ('far', '-far')) if os.path.exists(os.path.join(PUB, w + s + '.glb'))}
    print('%-9s | %s' % (w, ' | '.join(F(x) for x in r.values())))
    for k in list(r)[1:]:
        a, b = r['full'], r[k]
        if b['boneNames'] != a['boneNames']: print('   !! bones differ', k, set(a['boneNames']) ^ set(b['boneNames']))
        if k == 'low' and b['shapes'] != a['shapes']: print('   !! shapes differ', k)
        if a['mask'] != b['mask'] or a['record'] != b['record']: print('   !! mask or record lost', k)
    for x in r.values(): x['shapes'] = x['shapes']; del x['boneNames']
    people[w] = {**r, 'farFrom': dict(zip(('844x390', '1920x1080'), FAR.get(w, [None, None]))), 'madeFrom': {'blend': ('authoring/characters/warden/' if w == 'warden' else 'authoring/characters/people/') + w + '.blend', 'fullSha256': hashlib.sha256(open(os.path.join(PUB, w + '.glb'), 'rb').read()).hexdigest(), 'script': 'authoring/characters/people/lighter/lighter.py',
        'origin': 'Tencent HY 3D Global (record: authoring/characters/ai/%s/README.txt)' % ('warden' if w == 'warden' else 'people') if w in ('elder', 'warden') else 'Meshy (record kept in asset.extras)'}}
print('\nthe court (%d people and the Warden; triangles drawn per person, pictures and files once per model)' % (sum(COURT.values()) - 1)); tot = {}
for k in ('full', 'low', 'far'):
    if all(k in people[w] for w in COURT): tot[k] = {'triangles': sum(people[w][k]['triangles'] * n for w, n in COURT.items()), 'pictureMB': round(sum(people[w][k]['pictureMB'] for w in COURT), 1), 'KB': sum(people[w][k]['bytes'] for w in COURT) // 1024}; print('  %-5s %7d triangles  %6.1f MB of pictures in memory  %6d KB to load' % (k, *tot[k].values()))
json.dump({'about': 'Lighter copies of the town\'s people and the Warden (task AS4, 23 Dec 2026). low: a near person on a phone; far: a person in the distance. farFrom: metres from which the far copy could not be told from the full one in Blender stills, by one pair of eyes; the townspeople and the elder were looked at from 7, 12 and 18 m, so their 24 and 30 are estimates (the difference was still there at 18). Not yet seen in the game. pictureMB: uncompressed with mips.', 'court': {'count': COURT, 'total': tot}, 'people': people}, open(os.path.join(PUB, 'lighter.json'), 'w', newline='\n'), indent=1)
