"""(task AS3) Fits the things to the hands by measuring, not by eye. blender -b -t 4 --factory-startup --python fit_hands.py -- <folder of GLBs>
The can: where its handle lies in the gardener's closed hand, then every fifth frame of the clip `Watering`: how the can hangs, where the spout
points, and how near its shell comes to her clothes. The loaf: how high the baker's palms stand under it. The paws: the lowest point of each
foot of ground-animal.glb in every frame of its clips."""
import sys, os, json, math
S = sys.argv[sys.argv.index('--') + 1]; HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.normpath(HERE + '/../../../public'); WHAT = sys.argv[sys.argv.index('--') + 2:] or ['can', 'loaf', 'paws']
import bpy
from mathutils import Vector as V, Quaternion, Matrix
from mathutils.bvhtree import BVHTree
CL = next(c for c in json.load(open(G + '/characters/ual2-life.json'))['clips'] if c['name'] == 'Watering')
def turns(f): return {b: [-t[f * 4], t[f * 4 + 1], -t[f * 4 + 2], t[f * 4 + 3]] for b, t in CL['tracks'].items()}
CR = V((-.94989, .01688, .31214)).normalized(); B = lambda p: V((p[0], -p[2], p[1])); inv = lambda p: V((p[0], p[2], -p[1]))
def curl(k): return {n: [*(CR * math.sin(a * k / 2)), math.cos(a * k / 2)] for n, a in (('FingersR', .85), ('FingerTipsR', .95))}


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
if 'can' in WHAT:
    print('\n== the can'); best = None
    for k in (1.0, 1.2, 1.4, 1.6):
        g = stage({'ga': {'glb': G + '/characters/gardener.glb', 'pose': {**turns(57), **curl(k)}}}); bpy.context.view_layer.update(); arm = g['T']['ga']['arm']
        Wh = arm.matrix_world @ arm.pose.bones['HandR'].matrix @ arm.pose.bones['HandR'].bone.matrix_local.inverted() @ Matrix.Translation(arm.pose.bones['HandR'].bone.head_local); I = Wh.inverted()
        P, F = skin(g, 'ga', HAND); L = [inv(I @ p) for p in P]; T = BVHTree.FromPolygons(L, F); names = {}
        hb = arm.pose.bones; u = inv(hb['FingerTipsR'].bone.head_local - hb['HandR'].bone.head_local); u = (u - CR * u.dot(CR)).normalized(); n = CR.cross(u).normalized()
        used = {i for f in F for i in f}; mid = sum(L[i].dot(CR) for i in used) / len(used)
        for si in range(20):
            for hi in range(26):
                s, h = .040 + si * .005, -.005 + hi * .0025; c = u * s + n * h + CR * mid; D = [signed(T, c + CR * x) for x in (-.036, -.024, -.012, 0, .012, .024, .036)]
                clear = min(d[0] for d in D) - .0142
                # how much of the ring round the handle has skin close by: a hand that closes covers most of it
                ring = 0
                for a in range(24):
                    w = u * math.cos(a / 24 * math.tau) + n * math.sin(a / 24 * math.tau); hit = [T.ray_cast(c + CR * x, w, .034)[0] is not None for x in (-.024, 0, .024)]; ring += sum(hit) / 72
                score = ring - 40 * max(0, -.003 - clear) - 4 * max(0, clear)
                if best is None or score > best[0]: best = (score, k, s, h, ring, clear, c.copy(), u.copy(), n.copy())
        print('curl', k, 'best so far: along the hand %.3f, out of the palm %.3f, ring covered %.2f, clear %.4f, curl %.1f' % (best[2], best[3], best[4], best[5], best[1]), flush=True)
    _, k, s, h, ring, clear, c, u, n = best
    print('GRIP centre, file frame', [round(x, 4) for x in c], 'GAME position.set', [round(-c.x, 4), round(c.y, 4), round(-c.z, 4)], 'hand', [round(x, 3) for x in u], 'palm', [round(x, 3) for x in n])
    # `Watering` turns this hand palm up, thumb to her right: no handle can lie in it and pour ahead of her. So the hand is held to her body instead of to her
    # forearm: fingers down, thumb ahead, palm to her side, whatever the arm does. BETA: the hand's slope under the level; SLANT: the handle across the palm;
    # YAW: to her left; TIP: the spout lowered; the arm is lifted out sideways by the least of OUTS that keeps the can off her skirt
    BETA, SLANT, YAW, TIP = (float(next((x.split('=')[1] for x in WHAT if x.startswith(n_ + '=')), d)) for n_, d in (('beta', 80), ('slant', 16), ('yaw', 8), ('tip', 18)))
    r = math.radians; fwd = V((math.sin(r(YAW)), 0, math.cos(r(YAW)))); uw = fwd * math.cos(r(BETA)) + V((0, -math.sin(r(BETA)), 0)); aw = fwd * math.sin(r(BETA)) + V((0, math.cos(r(BETA)), 0)); nw = aw.cross(uw)
    M3 = lambda a, b_, c_: Matrix((a, b_, c_)).transposed(); Rl = M3(aw, uw, nw) @ M3(CR, u, n).transposed()                 # the hand in her body's frame, can level
    Z = (CR * math.cos(r(SLANT)) + u * math.sin(r(SLANT))).normalized(); up = Rl.transposed() @ V((0, 1, 0)); Y = (up - Z * up.dot(Z)).normalized(); X = Y.cross(Z); Lf = Matrix((X, Y, Z)).transposed()
    K = (Matrix.Rotation(r(TIP), 3, 'X') @ Rl).to_quaternion(); qx = lambda t: Quaternion((t[3], t[0], t[1], t[2])); xq = lambda q: [q.x, q.y, q.z, q.w]
    def posed(f, out):
        t = turns(f); t['UpperArmR'] = xq(Quaternion((0, 0, 1), -r(out)) @ qx(t['UpperArmR'])); par = Quaternion((1, 0, 0, 0))
        for b_ in ('Hips', 'Spine', 'Chest', 'UpperArmR', 'LowerArmR'):
            if b_ in t: par = par @ qx(t[b_])
        h = par.inverted() @ K; t['HandR'] = xq(h); return {**t, **curl(k)}, math.degrees(h.angle)
    g = stage({'ga': {'glb': G + '/characters/gardener.glb', 'pose': posed(0, 0)[0]}, 'ca': {'glb': S + '/watering-can.glb'}}); arm = g['T']['ga']['arm']
    co = next(o for o in g['T']['ca']['objs'] if o.type == 'MESH'); CAN = [inv(v.co) for v in co.data.vertices]; CF = [tuple(p.vertices) for p in co.data.polygons]; frames = sorted([*range(0, 115, 6), 57]); first = None
    for out in (0, 6, 12, 18, 24):
        rows = []
        for f in frames:
            ps, a = posed(f, out); g['put']('ga', {'glb': '', 'pose': ps}); bpy.context.view_layer.update(); pb = arm.pose.bones['HandR']
            W = arm.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ Matrix.Translation(pb.bone.head_local); P, F = skin(g, 'ga', lambda n: not any(x in n for x in ('HandR', 'Finger', 'LowerArmR', 'UpperArmR'))); T = BVHTree.FromPolygons(P, F)
            R = W.to_3x3(); w = lambda q: inv(R @ B(q)); sp = w(Z); pts = [W @ B(c + Lf @ q) for q in CAN]; m = min(T.find_nearest(p)[3] for p in pts); hits = len(T.overlap(BVHTree.FromPolygons(pts, CF)))
            rows.append((f, round(math.degrees(math.asin(sp.y))), round(math.degrees(math.atan2(sp.x, sp.z))), round(m * 100, 1), hits, round(min(p.z for p in pts), 2), round(a), [round(x, 2) for x in inv(W.translation)]))
        print('arm out by', out, 'degrees: frames where the can cuts her clothes', [x[0] for x in rows if x[4]], 'nearest', min(x[3] for x in rows), 'cm', flush=True)
        if not any(x[4] for x in rows) and min(x[3] for x in rows) >= 1: break
    print('ROWS: frame, rise of the spout, where it points (0 = her front, + = her left), cm between can and clothes, triangles that cut, height of its foot, the wrist turn in degrees, where the wrist is'); [print('   ', x) for x in rows]
    e = (Matrix.Rotation(math.pi, 3, 'Y') @ Lf).to_euler('ZYX'); json.dump({'curl': k, 'at': [round(-c.x, 4), round(c.y, 4), round(-c.z, 4)], 'turn': [round(x, 4) for x in e], 'K': [round(x, 4) for x in (-K.x, K.y, -K.z, K.w)], 'out': out, 'loafUp': .022}, open(HERE + '/can-grip.json', 'w'))
    print('GAME rotation.set', [round(x, 3) for x in e], 'K', [round(x, 4) for x in (-K.x, K.y, -K.z, K.w)], flush=True)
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
