"""(task AS3) Fits the things to the hands by measuring, not by eye. blender -b -t 4 --factory-startup --python fit_hands.py -- <folder of GLBs>
The can: where its handle lies in the gardener's closed hand, then every fifth frame of the clip `Watering`: how the can hangs, where the spout
points, and how near its shell comes to her clothes. The loaf: how high the baker's palms stand under it. The paws: the lowest point of each
foot of ground-animal.glb in every frame of its clips."""
import sys, os, json, math
S = sys.argv[sys.argv.index('--') + 1]; HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.normpath(HERE + '/../../../public'); WHAT = sys.argv[sys.argv.index('--') + 2:] or ['can', 'rod', 'loaf', 'paws', 'beak']
import bpy
from mathutils import Vector as V, Quaternion, Matrix
from mathutils.bvhtree import BVHTree
CL = next(c for c in json.load(open(G + '/characters/ual2-life.json'))['clips'] if c['name'] == 'Watering')
def turns(f): return {b: [-t[f * 4], t[f * 4 + 1], -t[f * 4 + 2], t[f * 4 + 3]] for b, t in CL['tracks'].items()}
CURL = lambda who: V(json.load(open(f'{G}/characters/{who}.json'))['curl']['R']).normalized(); B = lambda p: V((p[0], -p[2], p[1])); inv = lambda p: V((p[0], p[2], -p[1]))
def curl(cr, a1, a2): return {n: [*(cr * math.sin(a / 2)), math.cos(a / 2)] for n, a in (('FingersR', a1), ('FingerTipsR', a2))}


def stage(things):
    src = open(HERE + '/look_life.py', encoding='utf-8').read(); g = {'__name__': 'job', '__file__': HERE + '/look_life.py', 'JOB': ({'things': things, 'shots': []}, S)}
    bpy.ops.wm.read_factory_settings(use_empty=True); exec(compile(src, 'look_life.py', 'exec'), g)
    for n, t in things.items(): g['put'](n, t)
    return g


def skin(g, who, keep):
    """the posed mesh's faces whose corners all belong (mostly) to bones `keep` says yes to: points and triangles in the world"""
    dg = bpy.context.evaluated_depsgraph_get(); P, F = [], []
    for o in g['T'][who]['objs']:
        if o.type != 'MESH' or not o.vertex_groups: continue
        nm = {v.index: v.name for v in o.vertex_groups}; ok = [bool(v.groups) and keep(nm[max(v.groups, key=lambda x: x.weight).group]) for v in o.data.vertices]
        e = o.evaluated_get(dg).to_mesh(); n0 = len(P); P += [o.matrix_world @ v.co for v in e.vertices]
        for p in o.data.polygons:
            if all(ok[i] for i in p.vertices): F += [(n0 + p.vertices[0], n0 + p.vertices[i], n0 + p.vertices[i + 1]) for i in range(1, len(p.vertices) - 1)]
    return P, F


def signed(t, p):
    q, n, i, d = t.find_nearest(p); return (d if (p - q).dot(n) > 0 else -d), i


HAND = lambda n: n in ('HandR', 'FingersR', 'FingerTipsR')
PAIRS = [tuple(float(x) for x in a[6:].split(',')) for a in WHAT if a.startswith('pairs=')]
def grip(who, r, slants, base):
    """where a bar of radius r lies in who's closed right hand. A closed grip has skin near the bar all the way round: what counts is the widest gap
    in that ring (AS3-R10), not how much skin is near. Two finger bones only: a1 and a2 are their turns (radians) about the curl axis"""
    cr = CURL(who); best = None; g = stage({'p': {'glb': f'{G}/characters/{who}.glb', 'pose': base}}); arm = g['T']['p']['arm']
    for a1, a2 in PAIRS or [(k * .85, k * .95) for k in (1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8)] + [(.6, 1.5), (.8, 1.6), (.8, 2.0), (1.1, 1.4), (1.1, 1.9), (1.3, 1.7)]:   # first what p.curl(null, k) alone can do
        if 1:
            g['put']('p', {'glb': '', 'pose': {**base, **curl(cr, a1, a2)}}); bpy.context.view_layer.update(); hb = arm.pose.bones; pb = hb['HandR']
            I = (arm.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ Matrix.Translation(pb.bone.head_local)).inverted(); P, F = skin(g, 'p', HAND); L = [inv(I @ p) for p in P]; T = BVHTree.FromPolygons(L, F)
            u = inv(hb['FingerTipsR'].bone.head_local - pb.bone.head_local); u = (u - cr * u.dot(cr)).normalized(); n = cr.cross(u).normalized(); used = {i for f in F for i in f}; mid = sum(L[i].dot(cr) for i in used) / len(used)
            for sl in slants:
                q = math.radians(sl); Z = cr * math.cos(q) + u * math.sin(q); v_ = u * math.cos(q) - cr * math.sin(q)
                for si in range(24):
                    for hi in range(24):
                        c = u * (.045 + si * .004) + n * (-.004 + hi * .003) + cr * mid; clear = min(signed(T, c + Z * x)[0] for x in (-.030, -.015, 0, .015, .030)) - r
                        if clear < -.0045 or clear > .004: continue
                        cov = []
                        for a in range(36):
                            w = v_ * math.cos(a / 36 * math.tau) + n * math.sin(a / 36 * math.tau); cov.append(sum(T.ray_cast(c + Z * x, w, r + .015)[0] is not None for x in (-.026, -.013, 0, .013, .026)) >= 2)
                        run = m = 0
                        for x in cov * 2: run = 0 if x else run + 1; m = max(m, min(run, 36))
                        score = -m * 10 - 4000 * max(0, -.0015 - clear) - .08 * sl
                        if best is None or score > best[0]: best = (score, a1, a2, sl, m * 10, clear, c.copy(), u.copy(), n.copy(), ''.join('#' if x else '.' for x in cov))
        if best: print(who, 'r', r, 'tried a1 %.2f a2 %.2f' % (a1, a2), 'best: a1 %.2f a2 %.2f slant %d, widest gap %d degrees, clear %.4f' % best[1:6], best[9], flush=True)
    return cr, best


smooth = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, (x - a) / (b - a)))); r = math.radians; M3 = lambda a, b_, c_: Matrix((a, b_, c_)).transposed(); qx = lambda t: Quaternion((t[3], t[0], t[1], t[2])); xq = lambda q: [q.x, q.y, q.z, q.w]; game = lambda c: [round(-c.x, 4), round(c.y, 4), round(-c.z, 4)]
RY = Matrix.Rotation(math.pi, 3, 'Y')
def store(name, d): json.dump(d, open(HERE + '/' + name, 'w')); print('STORED', name, d, flush=True)
def arg(n_, d): return float(next((x.split('=')[1] for x in WHAT if x.startswith(n_ + '=')), d))


if 'can' in WHAT:
    print('\n== the can'); CR, (_, a1, a2, SLANT, gap, clear, c, u, n, _) = grip('gardener', arg('bar', .0122), (16, 24, 32), turns(57))
    # `Watering` turns this hand palm up, thumb to her right: no handle can lie in it and pour ahead of her. So the hand is held to her body instead of to her
    # forearm: fingers down, thumb ahead, palm to her side, whatever the arm does. BETA: the hand's slope under the level; YAW: to her left; LEAN: how far the can
    # leans forward while she carries it; POUR: how much more while the arm is out, by how far ahead her wrist is (Z0 to Z1), so it needs no clock
    BETA, YAW, LEAN, POUR, Z0, Z1 = arg('beta', 80), arg('yaw', 2), arg('lean', 20), arg('pour', 20), arg('z0', .16), arg('z1', .28); LIFT, REACH = arg('lift', 22), arg('reach', .65); TIP = LEAN - SLANT + 90 - BETA
    fwd = V((math.sin(r(YAW)), 0, math.cos(r(YAW)))); uw = fwd * math.cos(r(BETA)) + V((0, -math.sin(r(BETA)), 0)); aw = fwd * math.sin(r(BETA)) + V((0, math.cos(r(BETA)), 0)); nw = aw.cross(uw)
    Rl = M3(aw, uw, nw) @ M3(CR, u, n).transposed()                 # the hand in her body's frame, can level
    Z = (CR * math.cos(r(SLANT)) + u * math.sin(r(SLANT))).normalized(); up = Rl.transposed() @ V((0, 1, 0)); Y = (up - Z * up.dot(Z)).normalized(); X = Y.cross(Z); Lf = Matrix((X, Y, Z)).transposed()
    K = (Matrix.Rotation(r(TIP), 3, 'X') @ Rl).to_quaternion(); at = json.load(open(G + '/characters/gardener.json'))['bones']
    g = stage({'ga': {'glb': G + '/characters/gardener.glb', 'pose': turns(0)}, 'ca': {'glb': S + '/watering-can.glb'}}); arm = g['T']['ga']['arm']; BN = arm.data.bones
    def posed(f, out):
        t = turns(f); t['UpperArmR'] = xq(Quaternion((0, 0, 1), -r(out)) @ qx(t['UpperArmR'])); par = Quaternion((1, 0, 0, 0)); chain = ('Hips', 'Spine', 'Chest', 'UpperArmR', 'LowerArmR', 'HandR'); w = V((0, 0, 0)); prev = inv(BN['Hips'].head_local)
        for b_ in chain:
            h_ = inv(BN[b_].head_local); w += par @ (h_ - prev); prev = h_
            if b_ != 'HandR' and b_ in t: par = par @ qx(t[b_])
        k_ = smooth(Z0, Z1, w.z); L_ = Quaternion((1, 0, 0), -r(LIFT) * k_); t['UpperArmR'] = xq(L_ @ qx(t['UpperArmR'])); t['LowerArmR'] = xq(qx(t['LowerArmR']).slerp(Quaternion((1, 0, 0, 0)), REACH * k_)); par = Quaternion((1, 0, 0, 0))   # and the arm comes up a little and the elbow straightens then: the can's foot swings back as it leans, and the wrist bends less
        for b_ in chain[:-1]:
            if b_ in t: par = par @ qx(t[b_])
        h = par.inverted() @ Quaternion((1, 0, 0), r(POUR) * k_) @ K; t['HandR'] = xq(h); return {**t, **curl(CR, a1, a2)}, math.degrees(h.angle), round(w.z, 3), round(k_, 2)
    print('WRIST ahead of her hips, metres, every 4th frame:', [(f, posed(f, 24)[2]) for f in range(0, 115, 4)])
    co = next(o for o in g['T']['ca']['objs'] if o.type == 'MESH'); CAN = [inv(v.co) for v in co.data.vertices]; CF = [tuple(p.vertices) for p in co.data.polygons]; frames = sorted([*range(0, 115, 6), 57]); first = None
    for out in (12, 15, 18, 24, 28, 32):
        rows = []
        for f in frames:
            ps, a, wz, k_ = posed(f, out); g['put']('ga', {'glb': '', 'pose': ps}); bpy.context.view_layer.update(); pb = arm.pose.bones['HandR']
            W = arm.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ Matrix.Translation(pb.bone.head_local); P, F = skin(g, 'ga', lambda n: not any(x in n for x in ('HandR', 'Finger', 'LowerArmR', 'UpperArmR'))); T = BVHTree.FromPolygons(P, F)
            R = W.to_3x3(); w = lambda q: inv(R @ B(q)); sp = w(Z); pts = [W @ B(c + Lf @ q) for q in CAN]; m = min(T.find_nearest(p)[3] for p in pts); hits = len(T.overlap(BVHTree.FromPolygons(pts, CF)))
            rows.append((f, round(math.degrees(math.asin(sp.y))), round(math.degrees(math.atan2(sp.x, sp.z))), round(m * 100, 1), hits, round(min(p.z for p in pts), 2), round(a), k_))
        print('arm out by', out, 'degrees: frames where the can cuts her clothes', [x[0] for x in rows if x[4]], 'nearest', min(x[3] for x in rows), 'cm', flush=True)
        if not any(x[4] for x in rows) and min(x[3] for x in rows) >= .9: break
    print('ROWS: frame, rise of the spout, where it points (0 = her front, + = her left), cm between can and clothes, triangles that cut, height of its foot, the wrist turn in degrees, how much of the pour'); [print('   ', x) for x in rows]
    e = (RY @ Lf).to_euler('ZYX'); store('can-grip.json', {'a1': a1, 'a2': a2, 'gap': gap, 'at': game(c), 'turn': [round(x, 4) for x in e], 'K': [round(x, 4) for x in (-K.x, K.y, -K.z, K.w)], 'out': out, 'pour': POUR, 'lift': LIFT, 'reach': REACH, 'z': [Z0, Z1], 'loafUp': .018})
if 'rod' in WHAT:   # the game's fisher: cloud.glb, seated, with the arm turns that sit() in src/city/inward-place.ts gives
    print('\n== the rod'); who = 'cloud'; arms = {'Spine': 7, 'UpperArmR': -38, 'LowerArmR': -58}; q1 = lambda d: Quaternion((1, 0, 0), r(d)); base = {k: xq(q1(d)) for k, d in arms.items()}
    CR, (_, a1, a2, SLANT, gap, clear, c, u, n, _) = grip(who, arg('bar', .0116), (20, 30, 40), base)
    PIT = 24; Z = (CR * math.cos(r(SLANT)) + u * math.sin(r(SLANT))).normalized(); par = q1(sum(arms.values())); want = V((0, math.sin(r(PIT)), math.cos(r(PIT)))); best = None
    for i in range(360):   # the rod points ahead and 24 degrees up; round that line the hand may lie as it likes: the way that turns the wrist least
        H = Quaternion(want, r(i)) @ Z.rotation_difference(want); h = par.inverted() @ H
        if best is None or h.angle < best[0]: best = (h.angle, h.copy(), H.copy())
    _, h, H = best; up = H.inverted() @ V((0, 1, 0)); Y = (up - Z * up.dot(Z)).normalized(); X = Y.cross(Z); Lf = Matrix((X, Y, Z)).transposed(); e = (RY @ Lf).to_euler('ZYX')
    print('the wrist turns', round(math.degrees(h.angle)), 'degrees'); store('rod-grip.json', {'who': who, 'a1': a1, 'a2': a2, 'gap': gap, 'at': game(c), 'turn': [round(x, 4) for x in e], 'hand': [round(x, 4) for x in (-h.x, h.y, -h.z, h.w)], 'pit': PIT})
if 'loaf' in WHAT:
    print('\n== the loaf'); exec(open(HERE + '/arms.py', encoding='utf-8').read())
    for fn in ('mixamo-story', 'mixamo-life', 'ual2-life', 'motion-clips'):   # the clip she makes bread in
        if os.path.exists(f'{G}/characters/{fn}.json'):
            for c_ in json.load(open(f'{G}/characters/{fn}.json')).get('clips', []):
                if c_['name'] == 'ReachOut':
                    N = len(next(iter(c_['tracks'].values()))) // 4
                    for q_ in (.25, .4, .5, .6, .75): f_ = int(N * q_); POSES[f'ReachOut frame {f_} of {N}'] = {b_: [-t_[f_ * 4], t_[f_ * 4 + 1], -t_[f_ * 4 + 2], t_[f_ * 4 + 3]] for b_, t_ in c_['tracks'].items()}
    for nm, ps in POSES.items():
        g = stage({'ba': {'glb': G + '/characters/baker.glb', 'pose': ps}, 'lo': {'glb': S + '/loaf.glb'}}); a, b_ = g['places']('ba', ['FingersL', 'FingersR']); m = (a + b_) / 2; yaw = math.atan2(a.y - b_.y, a.x - b_.x)
        P, F = skin(g, 'ba', lambda n: 'Hand' in n or 'Finger' in n); T = BVHTree.FromPolygons(P, F); lo = [Matrix.Rotation(yaw, 3, 'Z') @ v.co for o in g['T']['lo']['objs'] if o.type == 'MESH' for v in o.data.vertices]
        rows = []
        for up in [x / 1000 for x in range(-12, 61, 6)]: rows.append((up, *[round(100 * min(signed(T, m + q + V((0, 0, up)))[0] for q in lo if (q.x > 0) == side), 1) for side in (True, False)]))
        print(nm, 'finger bones apart %.3f m, heights %.3f %.3f' % ((a - b_).length, a.z, b_.z), 'rows: loaf raised above the bones by, cm between crust and left hand, right hand (below 0: in the flesh)\n   ', rows, flush=True)
if 'paws' in WHAT:
    print('\n== the paws')
    for cl, n in (('Idle', 180), ('Hop', 15), ('Startle', 54)):
        g = stage({'a': {'glb': S + '/ground-animal.glb', 'clip': cl, 'time': 0}}); low = {}
        ob = next(o for o in g['T']['a']['objs'] if o.type == 'MESH' and o.vertex_groups); nm = {v.index: v.name for v in ob.vertex_groups}; own = [nm[max(v.groups, key=lambda x: x.weight).group] for v in ob.data.vertices]
        for f in range(0, n + 1, 1 if n < 100 else 10):
            g['put']('a', {'glb': '', 'clip': cl, 'time': f / 30}); bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
            for b in ('HandL', 'HandR', 'FootL', 'FootR'): low.setdefault(b, []).append(round(1000 * min((ob.matrix_world @ v.co).z for v, w in zip(e.vertices, own) if w == b)))
        for b in low: print(cl, b, 'lowest point, mm, frame by frame', low[b], flush=True)
if 'beak' in WHAT:   # where the heron cuts the water in `Fish`, its root .14 m under the surface
    g = stage({'h': {'glb': S + '/heron.glb', 'clip': 'Fish', 'time': 0}}); ob = next(o for o in g['T']['h']['objs'] if o.type == 'MESH' and o.vertex_groups); nm = {v.index: v.name for v in ob.vertex_groups}; own = [nm[max(v.groups, key=lambda x: x.weight).group] for v in ob.data.vertices]
    for f in range(0, 151, 2):
        g['put']('h', {'glb': '', 'clip': 'Fish', 'time': f / 30}); bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = [inv(ob.matrix_world @ v.co) for v in e.vertices]; C = {}
        for d in e.edges:
            a, b = d.vertices; p, q = P[a], P[b]
            if (p.y - .14) * (q.y - .14) < 0 and (own[a][:4] in ('Head', 'Jaw', 'Neck')): C.setdefault(own[a], []).append(p.lerp(q, (.14 - p.y) / (q.y - p.y)))
        tip = min((p for p, w in zip(P, own) if w[:4] in ('Head', 'Jaw')), key=lambda p: p.y)
        if C: print('BEAK time %.2f s, lowest' % (f / 30), [round(x, 3) for x in tip], 'cuts the surface at', {n_: [round(x, 3) for x in sum(c_, V((0, 0, 0))) / len(c_)] for n_, c_ in C.items()}, flush=True)
print('FITDONE', flush=True); os._exit(0)
