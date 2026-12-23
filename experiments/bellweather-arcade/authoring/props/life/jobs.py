"""(task AS3) writes the look jobs. python jobs.py <scratch folder> <glb folder>"""
import json, sys, os, math
S, P = sys.argv[1], sys.argv[2]; C = 'E:/Projects/VibeLearn/experiments/bellweather-arcade/public'; GRIP_ROD = [0, -.075, -.024]; person = lambda who='gardener', **k: {'glb': f'{C}/characters/{who}.glb', 'scale': 1.7 / 1.75, 'pose': {'UpperArmL': [0, 0, 0]}, **k}
def job(n, things, shots, **k): json.dump({'things': things, 'shots': shots, 'samples': 10, **k}, open(f'{S}/{n}.json', 'w'))
def strip(name, thing, clip, secs, frm, at, res, fov, loop=True, only=None):
    return [{'name': f'{clip}{i}', 'from': frm, 'at': at, 'res': res, 'fov': fov, 'hide': only or [], 'set': {thing: {'clip': clip, 'time': t}}} for i, t in enumerate(secs)]
even = lambda s, n=8: [round(s * i / n, 3) for i in range(n)]
g = lambda n: f'{P}/{n}.glb'
H = {'h': {'glb': g('heron'), 'clip': 'Still'}, 'man': person(at=[-.95, 0, -.25])}
job('heron', H, [
    {'name': 'front', 'from': [0, 1.2, 4.6], 'at': [-.42, .86, 0], 'res': [560, 560], 'fov': 24}, {'name': 'side', 'from': [4.6, 1.0, .1], 'at': [0, .70, 0], 'res': [560, 560], 'fov': 20, 'hide': ['man']},
    {'name': 'q34', 'from': [2.6, 1.25, 3.0], 'at': [-.25, .84, 0], 'res': [560, 560], 'fov': 26}, {'name': 'eye', 'from': [1.5, 1.72, 2.4], 'at': [0, .82, 0], 'res': [560, 560], 'fov': 34, 'hide': ['man']},
    {'name': 'face', 'from': [.78, 1.34, .86], 'at': [0, 1.21, .19], 'res': [560, 420], 'fov': 26, 'hide': ['man']}, {'name': 'back', 'from': [-2.2, 1.7, -2.6], 'at': [0, .72, 0], 'res': [560, 420], 'fov': 24, 'hide': ['man']},
    {'name': 'small844', 'from': [2.5, 2.0, 7.2], 'at': [0, .9, 0], 'res': [844, 390], 'fov': 50, 'hide': ['man']}, {'name': 'small1920', 'from': [2.5, 2.0, 7.2], 'at': [0, .9, 0], 'res': [1920, 1080], 'fov': 50, 'hide': ['man']}]
    + strip('h', 'h', 'Still', even(8), [3.2, 1.2, 1.6], [0, .72, 0], [236, 300], 24, only=['man']) + strip('h', 'h', 'Look', [0, .42, .8, 1.3, 1.75, 2.4, 3.0, 3.4], [2.0, 1.3, 2.8], [0, .74, 0], [236, 300], 24, only=['man'])
    + strip('h', 'h', 'Fish', [.8, 1.5, 2.1, 2.2, 2.3, 2.7, 3.4, 4.25], [4.0, .95, .1], [0, .72, .10], [300, 300], 25, only=['man']))

# the pool of the inward place (its middle at 2.5, -31.5 there, at 0, 0 here; 2.6 m in radius), heron and fisher where `sources` has them
SIT = {'FingersR': [-.65, .01, .21, .73], 'FingerTipsR': [-.6, .01, .2, .77], 'UpperLegL': [-83, 0, 3.4], 'UpperLegR': [-83, 0, -3.4], 'LowerLegL': [80, 0, 0], 'LowerLegR': [80, 0, 0], 'Spine': [7, 0, 0], 'UpperArmR': [-38, 0, -6], 'LowerArmR': [-58, 0, 0], 'UpperArmL': [-34, 0, 9], 'LowerArmL': [-64, 0, 0], 'Head': [10, 0, 0]}
PIT = 24   # how far the rod's tip is raised (degrees)
POOL = {'h': {'glb': g('heron'), 'clip': 'Still', 'at': [1.45, -.14, -1.55], 'yaw': -1.25}, 'bo': {'glb': g('boat'), 'at': [-1.6, 0, -1.1], 'yaw': -.6},
        'fi': person('tuner', at=[2.9, -.02, .5], yaw=-1.5, scale=1, pose=SIT, drop=.47),
        'ro': {'glb': g('rod'), 'hold': {'who': 'fi', 'bone': 'HandR', 'at': GRIP_ROD, 'world': [-PIT, math.degrees(-1.5), 0]}, 'parts': {'Tip': {'rx': PIT}, 'Line': {'sy': 1.21}, 'Float': {'y': -1.30 * 1.21}}}}
pool = [{'name': 'wide', 'from': [-1.2, 2.1, 7.4], 'at': [.35, .62, -.3], 'res': [1280, 592], 'fov': 34}, {'name': 'p844', 'from': [-4.4, 1.9, 5.6], 'at': [.3, .6, -.4], 'res': [844, 390], 'fov': 50}, {'name': 'p1920', 'from': [-4.4, 1.9, 5.6], 'at': [.3, .6, -.4], 'res': [1920, 1080], 'fov': 50},
        {'name': 'top', 'from': [.01, 11, .5], 'at': [0, 0, 0], 'res': [560, 560], 'fov': 34}, {'name': 'hand', 'from': [1.1, 1.35, 2.0], 'at': [2.45, .75, .45], 'res': [560, 420], 'fov': 30}, {'name': 'line', 'from': [-1.6, .9, 2.6], 'at': [.4, .7, .5], 'res': [560, 420], 'fov': 40}]
job('pool', POOL, pool, water=[0, 0, 0, 2.6], floorY=-.02, posts=[[2.9, -.02, .5, .24, .44, '#8a6f9e']])

man = person(at=[-.9, 0, -.2]); near = lambda f, a, r=(560, 420), v=26, **k: {'from': f, 'at': a, 'res': list(r), 'fov': v, **k}
job('swift', {'s': {'glb': g('swift'), 'clip': 'Glide', 'at': [0, 1.35, 0]}, 'man': person(at=[-.62, 0, -.25])},
    [{'name': 'front', **near([0, 1.5, 2.6], [-.3, 1.3, 0])}, {'name': 'side', **near([1.3, 1.38, 0], [0, 1.35, 0], hide=['man'])}, {'name': 'q34', **near([.62, 1.8, .9], [.02, 1.35, 0], v=36, hide=['man'])}, {'name': 'under', **near([.45, .85, .85], [.03, 1.35, 0], v=36, hide=['man'])}]
    + strip('s', 's', 'Fly', [i / 30 for i in range(8)], [.55, 1.5, 1.35], [0, 1.39, 0], [300, 270], 36, only=['man']) + strip('s', 's', 'Glide', even(2), [.0, 1.45, 1.45], [0, 1.35, 0], [300, 200], 28, only=['man'])
    + strip('s', 's', 'Perch', [0, .55, 1.2, 1.8, 2.3, 3.0, 3.52, 3.8], [-.62, 1.5, -.72], [0, 1.25, 0], [236, 340], 38, only=['man']))
WALL = f'{C}/props/place/place-nestwall.glb'
import random
rr = random.Random(5); K = 12 / 1.9075
NEST = {'w': {'glb': WALL, 'scale': K}, **{f'c{i}': {'glb': g('swift'), 'clip': 'Perch', 'time': i * .7, 'cling': ['w', x, y]} for i, (x, y) in enumerate(((-2.2, 2.6), (-1.55, 2.95), (.6, 2.1), (1.2, 2.55), (2.9, 2.5)))},
        **{f'f{i}': {'glb': g('swift'), 'clip': 'Fly' if i % 3 else 'Glide', 'time': rr.random() * .26, 'at': [x, y, z], 'yaw': yw, 'pitch': -pt, 'roll': 0} for i, (x, y, z, yw, pt) in enumerate(((-3.4, 4.3, 2.4, 1.2, 12), (-1.2, 5.0, 3.2, 1.6, 0), (.4, 4.2, 2.2, 1.0, -8), (1.8, 5.2, 3.4, 1.9, 6), (3.2, 4.4, 2.6, 1.4, 14), (2.2, 3.4, 4.2, 2.2, -4)))}}
job('nest', NEST, [{'name': 'wall', 'from': [.6, 2.6, 15], 'at': [0, 2.9, 0], 'res': [1280, 592], 'fov': 26}, {'name': 'cling', 'from': [-3.0, 3.1, 4.6], 'at': [-1.9, 2.75, 1.0], 'res': [560, 420], 'fov': 24}, {'name': 'n844', 'from': [2.5, 2.1, 12.5], 'at': [0, 2.8, 0], 'res': [844, 390], 'fov': 50}, {'name': 'n1920', 'from': [2.5, 2.1, 12.5], 'at': [0, 2.8, 0], 'res': [1920, 1080], 'fov': 50}])
A3 = {'a': {'glb': g('ground-animal'), 'clip': 'Idle'}, 'man': person(at=[-.75, 0, -.35])}; no = {'hide': ['man']}
job('animal', A3, [{'name': 'front', **near([.15, .75, 4.2], [-.38, .82, 0], (420, 560))}, {'name': 'side', **near([1.9, .5, -.05], [0, .33, -.07], (560, 560), 24, **no)}, {'name': 'q34', **near([1.25, .75, 1.35], [0, .33, -.05], (560, 560), 24, **no)}, {'name': 'eye', **near([.9, 1.72, 1.7], [0, .3, -.05], (560, 560), 24, **no)},
    {'name': 'face', **near([.44, .46, .74], [0, .35, .17], (560, 420), 25, **no)}, {'name': 'small844', **near([1.6, 1.9, 5.4], [0, .7, 0], (844, 390), 50, **no)}, {'name': 'small1920', **near([1.6, 1.9, 5.4], [0, .7, 0], (1920, 1080), 50, **no)}]
    + strip('a', 'a', 'Idle', [0, .8, 1.3, 2.0, 2.9, 3.9, 5.07, 5.6], [1.3, .6, 1.1], [0, .33, -.06], [260, 260], 26, only=['man']) + strip('a', 'a', 'Hop', [i / 16 for i in range(8)], [2.4, .10, -.12], [0, .345, -.12], [300, 230], 25, only=['man'])
    + strip('a', 'a', 'Startle', [0, .07, .15, .22, .34, .46, .9, 1.4], [1.9, .5, .9], [0, .38, -.12], [300, 280], 30, only=['man']))
job('boat', {'b': {'glb': g('boat')}, 'man': person(at=[-.85, 0, -.1])}, [{'name': 'front', **near([0, .9, 5], [-.3, .78, 0], (460, 560))}, {'name': 'side', **near([4.6, .9, 0], [0, .60, 0], (560, 560), 22, **no)}, {'name': 'q34', **near([2.9, 1.5, 2.8], [0, .52, 0], (560, 560), 24, **no)}, {'name': 'eye', **near([1.1, 1.72, 2.2], [0, .45, 0], (560, 560), 34, **no)},
    {'name': 'inside', **near([.75, 1.25, .95], [0, .1, -.05], (560, 420), 34, **no)}, {'name': 'back', **near([-2.2, 1.7, -3.2], [0, .5, 0], (560, 420), 24, **no)}, {'name': 'small844', **near([2.8, 2, 7.4], [0, .9, 0], (844, 390), 50, **no)}, {'name': 'small1920', **near([2.8, 2, 7.4], [0, .9, 0], (1920, 1080), 50, **no)}], water=[0, 0, 0, 1.6], floorY=-.01)
job('rod', {'r': {'glb': g('rod'), 'at': [0, 1.45, -.9]}, 'man': person(at=[-.6, 0, -.8])}, [{'name': 'side', **near([4.6, 1.3, -.2], [0, .95, -.05], (900, 560), 28)}, {'name': 'front', **near([.25, 1.5, 4.4], [-.3, .9, 0], (420, 560), 28)}, {'name': 'grip', **near([.55, 1.62, -.45], [0, 1.42, -.83], (560, 420), 28, **no)}, {'name': 'reel', **near([.42, 1.35, -.40], [0, 1.41, -.72], (560, 420), 22, **no)}, {'name': 'float', **near([.35, .35, 1.6], [0, .22, 1.06], (560, 420), 18, **no)}])
job('far', {**{f'w{i}': {'glb': g('far-walker'), 'at': [i * 1.1 - 5, 0, 0], 'yaw': math.pi / 2, 'tint': c, 'keys': k} for i, (c, k) in enumerate(zip(['#2c2350', '#f4ead6', '#d9604a', '#3e6db0'] * 2, [{'ContactL': 1}, {'ContactL': .5, 'PassL': .5}, {'PassL': 1}, {'PassL': .5, 'ContactR': .5}, {'ContactR': 1}, {'ContactR': .5, 'PassR': .5}, {'PassR': 1}, {'PassR': .5, 'ContactL': .5}]))}, 'man': person(at=[4.4, 0, 0], yaw=math.pi / 2)},
    [{'name': 'row', **near([1.15, 1.3, 14], [1.15, .95, 0], (1560, 300), 8.7)}, {'name': 'd30', **near([-1, 6, 30], [-1, 1, 0], (844, 390), 50)}, {'name': 'd60', **near([-1, 10, 60], [-1, 1, 0], (844, 390), 50)}, {'name': 'd120', **near([-1, 16, 120], [-1, 1, 0], (1920, 1080), 50)}], posts=[[5.6 + i, .11, 0, .22, 1.32, c] for i, c in enumerate(['#2c2350', '#f4ead6', '#d9604a'])])

# things in hands. The townspeople's rest turns are none, so a turn read from our clip files can be used as it is
CLIP = next(c for c in json.load(open(f'{C}/characters/ual2-life.json'))['clips'] if c['name'] == 'Watering')
def turns(f): return {b: [-t[f * 4], t[f * 4 + 1], -t[f * 4 + 2], t[f * 4 + 3]] for b, t in CLIP['tracks'].items()}   # (turned about: our clips are written for a person who faces -z)
CR = [-.94989, .01688, .31214]   # `curl` R in gardener.json
def curl(k): return {n: [*(x * math.sin(a * k / 2) for x in CR), math.cos(a * k / 2)] for n, a in (('FingersR', .85), ('FingerTipsR', .95))}   # as people's curl(null, k) in src/people/real-people.ts
GRIP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'can-grip.json')))   # measured by fit_hands.py: {curl, at, turn (radians, XYZ)} in the game's frame
ca = {'glb': g('watering-can'), 'hold': {'who': 'ga', 'bone': 'HandR', 'at': GRIP['at'], 'turn': [math.degrees(x) for x in GRIP['turn']]}}
def mul(a, b): ax, ay, az, aw = a; bx, by, bz, bw = b; return [aw*bx + ax*bw + ay*bz - az*by, aw*by - ax*bz + ay*bw + az*bx, aw*bz + ax*by - ay*bx + az*bw, aw*bw - ax*bx - ay*by - az*bz]
def gard(f):   # the arm lifted out a little, the hand held to her body (K) whatever the forearm does: see "For CT1" in the notes
    t = turns(f); o = math.radians(GRIP['out']); t['UpperArmR'] = mul([0, 0, -math.sin(o / 2), math.cos(o / 2)], t['UpperArmR']); p = [0, 0, 0, 1]; K = GRIP['K']
    for b in ('Hips', 'Spine', 'Chest', 'UpperArmR', 'LowerArmR'): p = mul(p, t.get(b, [0, 0, 0, 1]))
    t['HandR'] = mul([-p[0], -p[1], -p[2], p[3]], [-K[0], K[1], -K[2], K[3]]); return person('gardener', scale=1, pose={**t, **curl(GRIP['curl'])})
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arms.py'), encoding='utf-8').read())
no_c = {'hide': ['ba', 'lo']}; no_l = {'hide': ['ga', 'ca']}; UP = GRIP['loafUp']
FR = [0, 14, 28, 42, 57, 72, 86, 100]
job('held', {'ga': gard(57), 'ca': ca, 'ba': person('baker', at=[3, 0, 0], scale=1, pose=POSES['ARMS']), 'lo': {'glb': g('loaf'), 'between': 'ba', 'up': UP}},
    [{'name': f'w{f}', **near([-2.1, 1.35, 2.5], [0, .88, .12], (300, 420), 36, **no_c), 'set': {'ga': gard(f)}} for f in FR] +
    [{'name': f'{n}{f}', **{k: v for k, v in near([0, 0, 0], [0, 0, 0], (400, 400), 15, **no_c).items() if k not in ('from', 'at')}, 'follow': ['ga', 'HandR', off, [0, -.10, .02]], 'set': {'ga': gard(f)}} for n, off in (('gi', [1.0, .25, 1.3]), ('go', [-1.5, .3, .5])) for f in (0, 28, 57, 86)] +
    [{'name': 'can844', **near([-2.6, 1.9, 4.2], [0, .9, 0], (844, 390), 50, **no_c)}, {'name': 'can1920', **near([-2.6, 1.9, 4.2], [0, .9, 0], (1920, 1080), 50, **no_c)},
     {'name': 'loaf1', **near([2.0, 1.45, 2.6], [3, .98, .1], (460, 560), 34, **no_l)}, {'name': 'loafF', **near([3, 1.4, 2.9], [3, .98, .1], (460, 560), 32, **no_l)}, {'name': 'loafC', **near([2.35, 1.45, 1.25], [3, 1.02, .28], (460, 560), 32, **no_l)}, {'name': 'give', **near([1.5, 1.35, 2.2], [3, .98, .2], (460, 560), 38, **no_l), 'set': {'ba': {'pose': POSES['GIVE']}}},
     {'name': 'low1', **near([2.0, .62, 1.7], [3, 1.03, .34], (560, 420), 22, **no_l)}, {'name': 'low2', **near([4.0, .62, 1.7], [3, 1.03, .34], (560, 420), 22, **no_l)}, {'name': 'low3', **near([3.05, .55, 1.9], [3, 1.03, .34], (560, 420), 22, **no_l)},
     {'name': 'loaf844', **near([1.2, 1.9, 4.0], [3, .9, 0], (844, 390), 50, **no_l)}, {'name': 'loaf1920', **near([1.2, 1.9, 4.0], [3, .9, 0], (1920, 1080), 50, **no_l)}])
T3 = {'c': {'glb': g('watering-can'), 'at': [0, .30, 0]}, 'l': {'glb': g('loaf')}}; oc, ol = {'hide': ['l']}, {'hide': ['c']}
job('things', T3, [{'name': 'cq', **near([.95, .72, .85], [0, .17, .06], (460, 420), 26, **oc)}, {'name': 'cs', **near([1.3, .3, .07], [0, .17, .07], (460, 420), 23, **oc)}, {'name': 'cf', **near([.02, .36, 1.4], [0, .17, 0], (460, 420), 20, **oc)}, {'name': 'ct', **near([.25, 1.1, -.35], [0, .12, .06], (460, 420), 26, **oc)},
    {'name': 'lq', **near([.38, .40, .60], [0, .06, 0], (460, 420), 28, **ol)}, {'name': 'lf', **near([0, .16, .85], [0, .07, 0], (460, 420), 26, **ol)}, {'name': 'lb', **near([-.42, .30, -.62], [0, .06, 0], (460, 420), 28, **ol)}, {'name': 'lu', **near([.3, .02, .75], [0, .07, 0], (460, 420), 27, **ol)}, {'name': 'ls', **near([.8, .16, .02], [0, .07, 0], (460, 420), 22, **ol)}, {'name': 'lt', **near([.02, .85, .12], [0, .05, 0], (460, 420), 28, **ol)}])
sf = {'glb': g('swift-far')}; FL = {'b': {**sf, 'at': [0, 1, 200]}, **{f'k{i}': {**sf, 'at': [rr.gauss(0, 7), 9 + rr.gauss(0, 3.4), -25 - rr.random() * 35], 'yaw': 1.3 + rr.gauss(0, .5), 'keys': rr.choice([{'WingsUp': rr.random()}, {'WingsDown': rr.random()}, {}])} for i in range(40)}}
job('flock', FL, [{'name': f'f{i}', 'from': [.55, 1.5, 201.3], 'at': [0, 1, 200], 'res': [300, 230], 'fov': 30, 'set': {'b': {'keys': kk}}} for i, kk in enumerate(({}, {'WingsUp': 1}, {'WingsDown': 1}))] + [{'name': 'flock', 'from': [0, 1.7, 0], 'at': [0, 8, -35], 'res': [844, 390], 'fov': 40}])
