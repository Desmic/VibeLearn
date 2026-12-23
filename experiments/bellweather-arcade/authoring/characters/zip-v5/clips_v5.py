# Zip v5 (task ZM1): his four Meshy clips baked onto the shared 17 bones and gathered into public/characters/zip-v5-clips.json.
#   python authoring/characters/zip-v5/clips_v5.py <work dir>        (from the game folder; one source per run of tools/bake-ual.js)
import json, os, subprocess, sys
W = sys.argv[1]; A = 'authoring/characters/ai/zip-v5/zip-v5-meshy-%s-20261223.glb'; M = json.load(open('tools/bonemaps/zip-v5.json')); out = {'meta': None, 'clips': []}
open(os.path.join(W, 'target-17.json'), 'w').write(open('tools/bonemaps/target-17.json').read()); CUTS = M.pop('cutsByFile')
for f, cuts in CUTS.items():
    m = dict(M, source=A % f,  outputs=[{'file': 'zip-v5-%s.json' % f, 'about': m0, 'clips': {}, 'cuts': [dict(c, clip='zip-v5-meshy-%s-20261223' % f) for c in cuts]} for m0 in [M['about']]]); p = os.path.join(W, 'bm-%s.json' % f); json.dump(m, open(p, 'w'))
    r = subprocess.run(['node', 'tools/bake-ual.js', p, '--out', W], capture_output=True, text=True); print(r.stdout[-900:], r.stderr[-900:]); b = json.load(open(os.path.join(W, 'zip-v5-%s.json' % f))); out['meta'] = out['meta'] or dict(b['meta'], source='four Meshy clips on his own sculpt', map='zip-v5.json'); out['clips'] += b['clips']
# the idle held its head 30 degrees to the side and 17 up all through: the constant turn goes (he looks where the game says), the living stays
import numpy as np
def mul(a, b): ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0); return np.stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz], -1)
def part(q, k): q = q * np.where(q[..., 3:] < 0, -1, 1); q = np.concatenate([q[..., :3] * k, np.maximum(q[..., 3:], 1 - k * (1 - q[..., 3:]))], -1); return q / np.linalg.norm(q, axis=-1, keepdims=True)
for c in out['clips']:
    if c['name'] == 'V5Idle':
        for b, keep in (('Neck', .2), ('Head', .12)):
            q = np.array(c['tracks'][b]).reshape(-1, 4); q *= np.where((q @ q[0])[:, None] < 0, -1, 1); m = q.mean(0); m /= np.linalg.norm(m); d = mul(np.broadcast_to(m * [-1, -1, -1, 1], q.shape), q); c['tracks'][b] = mul(np.broadcast_to(part(m, keep), q.shape), part(d, .7)).round(4).ravel().tolist()
# the landing put his left hand 14 cm under the ground and his hair on it (his arms are longer than the clip's figure): his trunk and neck are
# raised while he is low, and the arm is bent so the wrist stays over the stone with the hand laid flat
J = {k: (np.array(v[:3], float), v[3]) for k, v in json.load(open('public/characters/zip-v5.json'))['joints'].items()}
def rot(q, v): t = 2 * np.cross(q[:3], v); return v + q[3] * t + np.cross(q[:3], t)
def inv(q): return q * [-1, -1, -1, 1]
def about(ax, a): ax = ax / max(np.linalg.norm(ax), 1e-9); return np.append(ax * np.sin(a / 2), np.cos(a / 2))
def arc(a, b): a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); q = np.append(np.cross(a, b), 1 + a @ b); return q / np.linalg.norm(q)
UP = np.array([0, 1., 0]); WRIST = .062
def land(c):
    T = {b: np.array(v).reshape(-1, 4) for b, v in c['tracks'].items()}; H = np.array(c['hips']).reshape(-1, 3); low = []
    for f in range(len(H)):
        def world():
            W = {}
            def g(n):
                if n not in W:
                    o, p = J[n]; q = T[n][f] if n in T else np.array([0, 0, 0, 1.])
                    if p is None: W[n] = (q, np.array([H[f][0], H[f][1], o[2] + H[f][2]]))
                    else: P = g(p); W[n] = (mul(P[0], q), P[1] + rot(P[0], o - J[p][0]))
                return W[n]
            for n in ('Head', 'HandL', 'HandR', 'LittleL1', 'LittleR1'): g(n)
            return W
        def turn(n, q):                                                                                     # turn a bone by q in the world
            P = world()[J[n][1]][0]; T[n][f] = mul(mul(mul(inv(P), q), P), T[n][f]); T[n][f] /= np.linalg.norm(T[n][f])
        k = np.clip((.62 - H[f][1]) / .3, 0, 1); k = k * k * (3 - 2 * k)
        for n, a in (('Spine', .26), ('Chest', .17), ('Neck', .34)):      # (task ZM1, R8: his face up a little more, from in front only his hair was seen)
            W = world(); d = W['Head'][1] - W['Hips'][1]; d[1] = 0; turn(n, about(np.cross(d, UP), a * k))
        for s_ in 'LR':
            W = world(); S, E, w = (W[n + s_][1] for n in ('UpperArm', 'LowerArm', 'Hand')); hq = W['Hand' + s_][0]
            if w[1] < WRIST:
                t = w * [1, 0, 1] + UP * WRIST; La = np.linalg.norm(E - S); Lb = np.linalg.norm(w - E); D = t - S; L = min(np.linalg.norm(D), (La + Lb) * .995); D /= np.linalg.norm(D)
                out_ = E - S - D * ((E - S) @ D) + .04 * (UP - D * D[1]); out_ /= np.linalg.norm(out_); x = (La * La - Lb * Lb + L * L) / (2 * L); E2 = S + D * x + out_ * np.sqrt(max(La * La - x * x, 0))
                turn('UpperArm' + s_, arc(E - S, E2 - S)); W = world(); turn('LowerArm' + s_, arc(W['Hand' + s_][1] - W['LowerArm' + s_][1], t - W['LowerArm' + s_][1]))
                W = world(); turn('Hand' + s_, mul(hq, inv(W['Hand' + s_][0])))
            W = world(); w, l = W['Hand' + s_][1], W['Little' + s_ + '1'][1]; d = l - w
            if l[1] < .03: turn('Hand' + s_, arc(d, d * [1, 0, 1] + UP * (.03 - w[1])))
        W = world(); low.append([W[n][1][1] for n in ('Head', 'HandL', 'LittleL1', 'HandR')])
    print('landing: lowest head, left wrist, left knuckle, right wrist', np.min(low, 0).round(3)); c['tracks'] = {b: v.round(4).ravel().tolist() for b, v in T.items()}
for c in out['clips']:
    if c['name'] == 'V5Landing': land(c)
json.dump(out, open('public/characters/zip-v5-clips.json', 'w', newline='\n'), separators=(',', ':')); print({c['name']: c['duration'] for c in out['clips']}, os.path.getsize('public/characters/zip-v5-clips.json'))
