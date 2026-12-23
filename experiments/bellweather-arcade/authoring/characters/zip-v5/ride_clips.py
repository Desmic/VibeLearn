# (task ZM1, LW1-R19) Zip on a board: five clips made by hand (numbers and leg/arm IK, no recording), each with the left side ahead (L) and mirrored (R).
#   python authoring/characters/zip-v5/ride_clips.py [preview.jpg]        (from the game folder) -> public/characters/zip-ride-clips.json
# The ride (src/city/wall-ride.ts) turns his whole body `STANCE` across the way he goes; here he stands in that turned body: front -Z, left -X, so the way he goes
# is AHEAD. Bones are the shared 17 with no turn at rest; places are v5's own (public/characters/zip-v5.json), the hips written in the clip skeleton's measure.
import json, sys, numpy as np
STANCE = 1.0; AHEAD = np.array([-np.sin(STANCE), 0, -np.cos(STANCE)]); FRONT = np.array([0, 0, -1.]); UP = np.array([0, 1., 0]); FPS = 15
J = {k: (np.array(v[:3], float), v[3]) for k, v in json.load(open('public/characters/zip-v5.json'))['joints'].items()}; HIP = J['Hips'][0][1]; K = HIP / .74
BONES = ['Hips', 'Spine', 'Chest', 'Neck', 'Head'] + [b + s for s in 'LR' for b in ('UpperArm', 'LowerArm', 'Hand', 'UpperLeg', 'LowerLeg', 'Foot')]
def mul(a, b): ax, ay, az, aw = a; bx, by, bz, bw = b; return np.array([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz])
def inv(q): return q * [-1, -1, -1, 1]
def rot(q, v): t = 2 * np.cross(q[:3], v); return v + q[3] * t + np.cross(q[:3], t)
def ax(a, t): a = np.array(a, float); return np.append(a / np.linalg.norm(a) * np.sin(t / 2), np.cos(t / 2))
def unit(v): return v / np.linalg.norm(v)
def frame(d, f): d = unit(d); f = unit(f - d * (f @ d)); return np.stack([d, f, np.cross(d, f)], 1)
def quat(M):
    w = np.sqrt(max(0, 1 + M[0, 0] + M[1, 1] + M[2, 2])) / 2
    if w > .05: return unit(np.array([(M[2, 1] - M[1, 2]) / (4 * w), (M[0, 2] - M[2, 0]) / (4 * w), (M[1, 0] - M[0, 1]) / (4 * w), w]))
    w_, v = np.linalg.eigh(np.array([[M[0,0]-M[1,1]-M[2,2], M[0,1]+M[1,0], M[0,2]+M[2,0], M[2,1]-M[1,2]], [M[0,1]+M[1,0], M[1,1]-M[0,0]-M[2,2], M[1,2]+M[2,1], M[0,2]-M[2,0]], [M[0,2]+M[2,0], M[1,2]+M[2,1], M[2,2]-M[0,0]-M[1,1], M[1,0]-M[0,1]], [M[2,1]-M[1,2], M[0,2]-M[2,0], M[1,0]-M[0,1], M[0,0]+M[1,1]+M[2,2]]])); return v[:, 3]
def limb(P, a, b, c, target, pole, fwd):
    """two bones a, b to `target` for c, bent toward `pole`; `fwd` 1: the limb's own front looks to the pole (knee), -1: away from it (elbow)"""
    la, lb = np.linalg.norm(J[b][0] - J[a][0]), np.linalg.norm(J[c][0] - J[b][0]); D = target - P; L = min(np.linalg.norm(D), (la + lb) * .985); D = unit(D); p = unit(pole - D * (pole @ D))
    x = (la * la - lb * lb + L * L) / (2 * L); M = P + D * x + p * np.sqrt(max(la * la - x * x, 0)); E = P + D * L
    return [quat(frame(d, p * fwd) @ frame(J[y][0] - J[x_][0], FRONT).T) for d, x_, y in ((M - P, a, b), (E - M, b, c))], M, E
def pose(p):
    """p: hip (ahead, up, front) m; yaw (hips, chest) toward the way he goes; bow; tip (toward the way he goes); feet, hands (ahead, up, front); head (yaw, up, roll)"""
    side = np.cross(UP, FRONT)
    at = lambda v: AHEAD * v[0] + UP * v[1] + FRONT * v[2]; W, X = {}, {}; hy, cy = p['yaw']
    X['Hips'] = at(p['hip']); W['Hips'] = mul(ax(UP, hy), ax(side * -1, -p['bow'] * .3)); W['Spine'] = mul(ax(UP, (hy + cy) / 2), mul(ax(FRONT, -p['tip'] * .5), ax([1, 0, 0], -p['bow'] * .65)))
    W['Chest'] = mul(ax(UP, cy), mul(ax(FRONT, -p['tip']), ax([1, 0, 0], -p['bow'])))
    W['Hips'] = mul(ax(UP, hy), ax([1, 0, 0], -p['bow'] * .3)); h = p['head']; W['Head'] = mul(ax(UP, h[0]), mul(ax([1, 0, 0], h[1]), ax(FRONT, h[2]))); a, b = W['Chest'], W['Head']; b = b if a @ b > 0 else -b; W['Neck'] = unit(a + b)
    for n in ('Spine', 'Chest', 'Neck', 'Head'): q = J[n][1]; X[n] = X[q] + rot(W[q], J[n][0] - J[q][0])
    for s in 'LR':
        P = X['Hips'] + rot(W['Hips'], J['UpperLeg' + s][0] - J['Hips'][0]); f = p['foot' + s]; t = at(f[:3]); out = AHEAD if s == 'L' else -AHEAD
        (W['UpperLeg' + s], W['LowerLeg' + s]), X['LowerLeg' + s], X['Foot' + s] = limb(P, 'UpperLeg' + s, 'LowerLeg' + s, 'Foot' + s, t, FRONT * .8 + out * .55 + UP * .1, 1); X['UpperLeg' + s] = P; W['Foot' + s] = mul(ax(UP, f[3]), ax(AHEAD, f[4] if len(f) > 4 else 0))
        P = X['Chest'] + rot(W['Chest'], J['UpperArm' + s][0] - J['Chest'][0]); t = at(p['hand' + s]) + X['Chest'] * [1, 0, 1]
        (W['UpperArm' + s], W['LowerArm' + s]), X['LowerArm' + s], X['Hand' + s] = limb(P, 'UpperArm' + s, 'LowerArm' + s, 'Hand' + s, t, -UP * .8 - FRONT * .6 + out * .2, -1); X['UpperArm' + s] = P; W['Hand' + s] = W['LowerArm' + s]
    L = {n: unit(W[n] if J[n][1] not in W else mul(inv(W[J[n][1]]), W[n])) for n in BONES}; return L, X
def mix(a, b, k): return {n: (lambda v: v if np.ndim(v) == 0 else tuple(v))(np.array(a[n], float) * (1 - k) + np.array(b[n], float) * k) for n in a}
def add(a, **d): r = dict(a); r.update({k: (tuple(np.array(a[k], float) + np.array(v, float)) if isinstance(v, tuple) else a[k] + v) for k, v in d.items()}); return r
S = lambda u, n=1, o=0: np.sin(2 * np.pi * (n * u + o)); ease = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1))
# low and wide, square to the board, the trunk turned a little to where he goes; the hand ahead low and open, the one behind out as a balance
RIDE = {'hip': (-.03, .60, -.10), 'yaw': (.18, .52), 'bow': .52, 'tip': .06, 'footL': (.33, .10, .03, .42), 'footR': (-.33, .10, -.03, -.12), 'handL': (.50, .92, .20), 'handR': (-.42, 1.02, .10), 'head': (.85, .05, .0)}
TOES = dict(RIDE, hip=(.0, .56, .06), bow=.70, tip=.10, yaw=(.22, .60), handL=(.38, .62, .34), handR=(-.40, 1.20, -.02), head=(.90, .02, .16), footL=(.33, .115, .03, .42, .14), footR=(-.33, .115, -.03, -.12, .14))
HEELS = dict(RIDE, hip=(-.02, .54, -.24), bow=.60, tip=.02, yaw=(.10, .40), handL=(.42, .98, .34), handR=(-.24, .96, .40), head=(.82, .10, -.14))
TUCK = dict(RIDE, hip=(-.02, .43, -.15), bow=.86, tip=.08, yaw=(.16, .44), handL=(.44, 1.08, .06), handR=(-.12, .24, .17), head=(.80, .10, .0))
JOY = dict(RIDE, hip=(-.05, .66, -.06), bow=.16, tip=-.12, yaw=(-.10, -.52), handL=(.42, 1.42, .04), handR=(-.44, 1.12, -.08), head=(-1.30, .16, -.12))
def ride(b, k=1):
    return lambda u: add(b, hip=(S(u) * .014 * k, S(u, 2, .1) * .013 * k, S(u, 1, .3) * .010 * k), bow=S(u, 1, .2) * .035 * k, tip=S(u, 1, .05) * .02 * k, handL=(0, S(u, 1, .4) * .035 * k, S(u, 2) * .014 * k), handR=(S(u, 1, .1) * .02 * k, S(u, 1, .9) * .045 * k, 0), head=(0, S(u, 2, .35) * .02 * k, 0))
def joy(u):
    k = ease(u / .26) * (1 - ease((u - .70) / .30)); g = np.sin(np.pi * np.clip((u - .2) / .55, 0, 1)); p = mix(ride(RIDE)(0), JOY, k)
    return add(p, hip=(0, S(u, 5) * .012 * g - .05 * np.sin(np.pi * np.clip(u / .2, 0, 1)), 0), handL=(S(u, 4) * .05 * g, S(u, 4, .25) * .03 * g, 0), head=(0, S(u, 5, .2) * .03 * g, 0))
CLIPS = [('SurfRide', 3.2, True, ride(RIDE)), ('SurfToes', 2.4, True, ride(TOES, .8)), ('SurfHeels', 2.4, True, ride(HEELS, .8)), ('SurfTuck', 1.6, True, ride(TUCK, .7)), ('SurfJoy', 2.4, False, joy)]
SW = lambda n: n[:-1] + ('R' if n[-1] == 'L' else 'L') if n[-1] in 'LR' else n
out, prev = [], []
for name, secs, loop, fn in CLIPS:
    n = int(round(secs * FPS)) + 1; T = {b: [] for b in BONES}; H = []; low = 9; gap = 0
    for i in range(n):
        p = fn(i / (n - 1)); L, X = pose(p); H.append([X['Hips'][0] / K, .74 + (X['Hips'][1] - HIP) / K, X['Hips'][2] / K]); low = min(low, *(X[b][1] for b in ('HandL', 'HandR', 'LowerLegL', 'LowerLegR')))
        for s in 'LR': f = p['foot' + s]; gap = max(gap, np.linalg.norm(X['Foot' + s] - (AHEAD * f[0] + UP * f[1] + FRONT * f[2])))
        for b in BONES: q = L[b]; T[b].append(q if not T[b] or T[b][-1] @ q >= 0 else -q)
        if i in (0, n // 2): prev.append((name + ' %.1f' % (i / FPS), X))
    H = np.array(H); print(name, 'lowest hand or knee %.2f m, feet off their place %.3f m, most turn in a frame %.2f' % (low, gap, max(2 * np.arccos(min(1, abs(np.array(T[b][i]) @ T[b][i + 1]))) for b in BONES for i in range(n - 1))))
    for lead in 'LR':
        tr = {b: (np.array(T[b]) if lead == 'L' else np.array(T[SW(b)]) * [1, -1, -1, 1]).round(4).ravel().tolist() for b in BONES}
        out.append({'name': name + lead, 'source': 'made by hand, authoring/characters/zip-v5/ride_clips.py', 'duration': secs, 'fps': FPS, 'frames': n, 'loop': loop, 'tracks': tr, 'hips': (H * ([1, 1, 1] if lead == 'L' else [-1, 1, 1])).round(4).ravel().tolist()})
json.dump({'meta': {'library': 'Bellweather, made by hand (task ZM1)', 'target': 'target-17.json', 'hipsBone': 'Hips'}, 'clips': out}, open('public/characters/zip-ride-clips.json', 'w', newline='\n'), separators=(',', ':'))
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    Z = 230; im = Image.new('RGB', (Z * len(prev), Z * 3), 'white'); d = ImageDraw.Draw(im); V = [(np.cross(UP, FRONT) * -1, UP), (AHEAD, UP), (AHEAD, FRONT)]
    for c, (t, X) in enumerate(prev):
        for r, (a, b) in enumerate(V):
            xy = lambda v: (c * Z + Z / 2 + (v @ a) * 140, r * Z + (Z - 20 if r < 2 else Z / 2) - (v @ b) * 140)
            for n in BONES[1:]: q = J[n][1]; d.line([xy(X[q]), xy(X[n])], fill='#c22' if n[-1] == 'L' else '#22c' if n[-1] == 'R' else '#222', width=4)
            x, y = xy(X['Head'] + UP * .1); d.ellipse([x - 12, y - 12, x + 12, y + 12], outline='#222')
            d.text((c * Z + 4, r * Z + 4), t + (' front', ' from his front, way = right', ' above')[r], fill='#060')
    im.save(sys.argv[1], quality=88)
