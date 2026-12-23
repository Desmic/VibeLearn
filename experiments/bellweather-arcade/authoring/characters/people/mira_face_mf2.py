# Mira's eyes made again (task MF2, 23 Dec 2026). Works on mira-before-mf2-20261223.blend (the model as task MF1 left it).
# Before: a jagged opening cut in folded sculpt, a flat brown shell sliding down for a lid (two brown ovals when shut, white at
# the corners), lashes baked in patches. Now, for each eye: the skin round the opening is taken out and laid again as rings
# round a clean almond; the lid is that skin itself (`blink`, with `blinkMid` to carry it round the ball half-way), so the lash
# line travels down with it; lash, lid tint and crease are painted in a chart of their own. Also: a dent in her left cheek
# (the bright glint), speckle in the hair's pictures, a light in her eye, and `browLow` (the whole brow down and level: resolve).
#
#   blender -b --factory-startup mira-before-mf2-20261223.blend --python mira_face_mf2.py -- <out folder | game> [save.blend]
import bpy, bmesh, os, sys, math, json, importlib.util
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('build_person', os.path.join(HERE, 'build_person.py')); bp = importlib.util.module_from_spec(sp); sp.loader.exec_module(bp)
args = sys.argv[sys.argv.index('--') + 1:]
bp.setup('mira'); P = bp.P
if args[0] != 'game':
    bp.GAME = args[0]; os.makedirs(os.path.join(args[0], 'public', 'characters'), exist_ok=True)
lo = bpy.data.objects['MiraLow']; me = lo.data; smooth = bp.smooth
BX, BZ, BW, BH = P['brow']; M0, K, MW = P['mouth']
mm = .001

E = dict(
    # the opening, mm from the old eye's centre (x outward, z up): corners, how high over and under the line between them, how full
    inner=(-17.0, -2.2), outer=(18.2, .9), over=8.6, under=6.9, full=(2.1, .74),
    n=26,                                        # columns along each lid
    rings=[0, .8, 1.9, 3.4, 5.2],                # the skin's rings, mm out from the opening
    clear=6.6,                                   # the old skin goes to here
    back=(-1.0, 1.5),                            # the ball toward the nose and back, mm (its side stood out of her temple)
    lid=.0010,                                   # the lid's edge over the ball, m
    travel=[1, .985, .93, .70, .30],             # how much of the way down each ring goes in a shut lid
    rise=.7)                                     # the lower lid's own small way up, mm

A, B = np.array(E['inner']), np.array(E['outer'])
def curve():
    n = E['n']; s = -np.cos(np.linspace(0, math.pi, n + 1)); p, q = E['full']
    base = A + (B - A) * ((s + 1) / 2)[:, None]; e = (1 - np.abs(s) ** p) ** q
    up = base + np.outer(e, (0, E['over'])); dn = base - np.outer((1 - np.abs(s) ** 2.4) ** .76, (0, E['under']))
    return np.concatenate([up, dn[-2:0:-1]]), np.concatenate([np.ones(n + 1), -np.ones(n - 1)]), np.concatenate([s, s[-2:0:-1]])
C, SIDE, S = curve(); N = len(C)                 # inner corner, over, outer corner, under
FINE = np.concatenate([C[i] + (C[(i + 1) % N] - C[i]) * t for t in (0, .25, .5, .75) for i in range(N)]).reshape(4, N, 2).transpose(1, 0, 2).reshape(-1, 2)
def normals():
    t = np.roll(C, -1, 0) - np.roll(C, 1, 0); n = np.stack([-t[:, 1], t[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]
    n[0] = (-1, 0); n[E['n']] = (1, .12)
    for _ in range(3): n = n * .5 + (np.roll(n, 1, 0) + np.roll(n, -1, 0)) * .25; n /= np.linalg.norm(n, axis=1)[:, None]
    return n
NRM = normals()
def inside(p, poly):
    x, y = p[:, 0], p[:, 1]; r = np.zeros(len(p), bool); m = len(poly)
    for i in range(m):
        a, b = poly[i], poly[i - 1]; c = (a[1] > y) != (b[1] > y)
        with np.errstate(divide='ignore', invalid='ignore'): r ^= c & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return r
def dist(p):
    """mm out from the opening's edge (inside: below zero), and the nearest place on it"""
    p = np.atleast_2d(p); out = np.empty(len(p)); near = np.empty(len(p), int)
    for i in range(0, len(p), 20000):
        q = p[i:i + 20000]; d = np.linalg.norm(q[:, None] - FINE[None], axis=2); near[i:i + 20000] = d.argmin(1); out[i:i + 20000] = d.min(1)
    return np.where(inside(p, C), -out, out), near

ci = bpy.data.images['MiraColour']; T = ci.size[0]; cp = np.empty(T * T * 4, np.float32); ci.pixels.foreach_get(cp); cp = cp.reshape(T, T, 4)
ni = bpy.data.images['MiraNormal']; np_ = np.empty(T * T * 4, np.float32); ni.pixels.foreach_get(np_); np_ = np_.reshape(T, T, 4)
def pick(uv): return cp[np.clip((uv[:, 1] * T).astype(int), 0, T - 1), np.clip((uv[:, 0] * T).astype(int), 0, T - 1), :3]

eyes = json.loads(lo['eyes']); R = lo['ball_r']; gi = {g.name: g.index for g in lo.vertex_groups}
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
bm.verts.layers.int.new('mf2'); bm.faces.layers.int.new('mf2f'); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
uvl = bm.loops.layers.uv.active; dl = bm.verts.layers.deform.active; sh = {k: bm.verts.layers.shape[k] for k in bm.verts.layers.shape.keys()}
in_g = lambda v, *n: any(v[dl].get(gi[q], 0) > .5 for q in n)

# ── out: the lids' shells and the old rims; the balls to their new places ──
gone = [f for f in bm.faces if f.material_index == 1 and (all(in_g(v, 'LidL', 'LidR') for v in f.verts) or all(l[uvl].uv.x < .03 and .945 < l[uvl].uv.y < .995 for l in f.loops) and not any(in_g(v, 'EyeL', 'EyeR') for v in f.verts))]
bp.log('old lids and rims out:', len(gone)); bmesh.ops.delete(bm, geom=gone, context='FACES')
new_c = {}
for X, s in (('L', 1), ('R', -1)):
    d = Vector((s * E['back'][0] * mm, E['back'][1] * mm, 0)); new_c[X] = np.array(eyes[X]) + np.array(d)
    for v in [v for v in bm.verts if in_g(v, 'Eye' + X)]:
        v.co += d
        for l in sh.values(): v[l] += d
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')

rasters = []; made = {}; tag = bm.verts.layers.int['mf2']; fl = bm.faces.layers.int['mf2f']
terms = lambda q, deg=3: np.stack([q[:, 0] ** i * q[:, 1] ** j for i in range(deg + 1) for j in range(deg + 1 - i)], 1)
for X, s in (('L', 1), ('R', -1)):
    c0 = np.array(eyes[X]); c1 = new_c[X]; loc = lambda co: np.array([(co[0] - c0[0]) * s, co[2] - c0[2]]) / mm
    # the old skin round the opening, found by walking out from its edge
    rim = [v for v in bm.verts if v.is_boundary and v.link_faces and v.link_faces[0].material_index == 0 and v.co.y < c0[1] + .012 and abs(v.co.x - c0[0]) < .0265 and abs(v.co.z - c0[2]) < .0155]
    seen = set(rim); todo = list(rim)
    while todo:
        v = todo.pop()
        for e in v.link_edges:
            w = e.other_vert(v)
            if w in seen or w.co.y > c0[1] + .02 or dist(loc(w.co))[0][0] > E['clear']: continue
            seen.add(w); todo.append(w)
    while True:   # (where the hole's edge would touch itself, that point goes too)
        dead = {f for v in seen for f in v.link_faces if f.material_index == 0}; edge = {}
        for f in dead:
            for e in f.edges:
                if any(g not in dead and g.material_index == 0 for g in e.link_faces): edge.setdefault(e.verts[0], []).append(e.verts[1]); edge.setdefault(e.verts[1], []).append(e.verts[0])
        odd = [v for v, n in edge.items() if len(n) != 2]
        if not odd: break
        seen.update(odd)
    # what the old skin knows: its uv, its colour, its shapes
    q, uv = [], []
    for f in dead:
        for l in f.loops: q.append(loc(l.vert.co)); uv.append(tuple(l[uvl].uv))
    q, uv = np.array(q), np.array(uv); dq = dist(q)[0]; col = pick(uv); lum = col.mean(1); skinny = (col[:, 0] > .42) & (col[:, 0] > col[:, 2] * 1.25)
    use = dq > 1.0; to_uv, *_ = np.linalg.lstsq(terms(q[use] / 20), uv[use], rcond=None); err = np.abs(terms(q[use] / 20) @ to_uv - uv[use]) * T
    old = [(v.co.copy(), {k: v[l] - v.co for k, l in sh.items()}) for v in seen]; kd = KDTree(len(old)); [kd.insert(o[0], i) for i, o in enumerate(old)]; kd.balance()
    # the hole's edge, and its uv on the skin's side
    luv = {}
    for f in dead:
        for l in f.loops:
            if l.vert in edge: luv.setdefault(l.vert, []).append(tuple(l[uvl].uv))
    first = next(iter(edge)); loop = [first, edge[first][0]]
    while True:
        nx = next(v for v in edge[loop[-1]] if v is not loop[-2])
        if nx is first: break
        loop.append(nx)
    assert len(loop) == len(edge), (len(loop), len(edge))
    ang = lambda p: math.atan2(p[1], p[0]); lp = np.array([loc(v.co) for v in loop])
    if sum(lp[i][0] * lp[(i + 1) % len(lp)][1] - lp[i][1] * lp[(i + 1) % len(lp)][0] for i in range(len(lp))) > 0: loop.reverse(); lp = lp[::-1]   # clockwise seen from the front-local frame: inner, over, outer, under
    # the face's own surface under the new rings: a smooth sheet through the skin round the hole
    ringv = {w for v in loop for e in v.link_edges for w in e.verts if w not in seen}; pts, ys = [], []
    for v in ringv:
        us = [l[uvl].uv for l in v.link_loops if l.face.material_index == 0]; k = pick(np.array([tuple(u) for u in us])).mean(0) if us else (0, 0, 0)
        p = loc(v.co)
        if k[0] > .42 and np.hypot(*p) < 34 and v.co.y < c0[1] + .02: pts.append(p); ys.append(v.co.y)
    pts, ys = np.array(pts), np.array(ys); w = np.ones(len(ys))
    for _ in range(6): sheet, *_ = np.linalg.lstsq(terms(pts / 20, 2) * w[:, None], ys * w, rcond=None); r = np.abs(terms(pts / 20, 2) @ sheet - ys); w = 1 / (1 + (r / .001) ** 2)
    bp.log(X, 'skin out', len(dead), 'faces; edge', len(loop), 'uv fit px', err.max().round(2), 'sheet from', len(ys), 'mm off', (np.median(r) * 1000).round(2))
    ball = lambda p, rr: c1[1] - np.sqrt(np.maximum(rr ** 2 - ((p[:, 0] * mm * s + c0[0]) - c1[0]) ** 2 - ((p[:, 1] * mm + c0[2]) - c1[2]) ** 2, 1e-7))
    ball_in = lambda p, rr: ((p[:, 0] * mm * s + c0[0]) - c1[0]) ** 2 + ((p[:, 1] * mm + c0[2]) - c1[2]) ** 2 < (rr * .97) ** 2
    bmesh.ops.delete(bm, geom=list(dead), context='FACES'); bmesh.ops.delete(bm, geom=[v for v in seen if v.is_valid and not v.link_faces], context='VERTS')
    rings = []; Rl = R + E['lid']
    for k, d in enumerate(E['rings']):
        p = C + NRM * d; flat = terms(p / 20, 2) @ sheet; y0 = ball(p, Rl); t = float(smooth(0, 1, np.array([d / 6.2]))[0]); y = y0 * (1 - t) + flat * t
        on = ball_in(p, Rl); y = np.where(on, np.minimum(y, y0 + .0002), y)     # never inside the ball
        row = []
        for j in range(N):
            v = bm.verts.new((p[j][0] * mm * s + c0[0], y[j], p[j][1] * mm + c0[2])); v[dl][gi['Head']] = 1.0; v[tag] = (1 if s > 0 else 2) * 10000 + k * 1000 + j
            near = kd.find_n(v.co, 6); ws = [1 / (h[2] + .0004) for h in near]; wt = sum(ws); hold = [0, .05, .2, .5, .85][k]
            for nme, l in sh.items(): v[l] = v.co + sum((old[h[1]][1][nme] * (a / wt) for h, a in zip(near, ws)), Vector()) * hold
            row.append(v)
        rings.append((row, p, y))
    faces = []
    def face(vs):
        f = bm.faces.new(vs); f.smooth = True; f.normal_update(); faces.append(f); return f
    for k in range(len(rings) - 1):
        a, b = rings[k][0], rings[k + 1][0]
        for j in range(N):
            j2 = (j + 1) % N
            for t in ((a[j], a[j2], b[j2]), (a[j], b[j2], b[j])): f = face(t); f.material_index = 0; f[fl] = 1
    # from the last ring to the hole's edge: a walk round both by angle
    last, lpz = rings[-1][0], rings[-1][1]; a0 = [ang(p) for p in lpz]; a1 = [ang(p) for p in lp]
    st = min(range(len(lp)), key=lambda i: abs(math.atan2(math.sin(a1[i] - a0[0]), math.cos(a1[i] - a0[0])))); loop = loop[st:] + loop[:st]; a1 = a1[st:] + a1[:st]; lp2 = np.roll(lp, -st, 0)
    un = lambda a, z: np.array([z] + list(z + np.cumsum([math.atan2(math.sin(a[(i + 1) % len(a)] - a[i]), math.cos(a[(i + 1) % len(a)] - a[i])) for i in range(len(a))])))
    u0 = un(a0, 0); u1 = un(a1, math.atan2(math.sin(a1[0] - a0[0]), math.cos(a1[0] - a0[0]))); i = j = 0; bridge = []
    while i < N or j < len(loop):
        if j >= len(loop) or (i < N and -u0[i + 1] <= -u1[j + 1]): bridge.append(face((last[i % N], last[(i + 1) % N], loop[j % len(loop)]))); i += 1
        else: bridge.append(face((last[i % N], loop[(j + 1) % len(loop)], loop[j % len(loop)]))); j += 1
    inv, *_ = np.linalg.lstsq(terms((uv[use] - uv[use].mean(0)) * 20), q[use], rcond=None)
    ruv = {v: terms(rings[-1][1][n:n + 1] / 20) @ to_uv for n, v in enumerate(last)}
    # (task MF2, R8) long thin faces between the last ring and the old skin turned into fuller ones: stretched by a lid coming down they showed as streaks
    own = set(bridge); es = [e for e in {e for f in bridge for e in f.edges} if len(e.link_faces) == 2 and all(g in own for g in e.link_faces)]
    n0 = len(faces) - len(bridge); assert all(f in own for f in faces[n0:])
    faces[n0:] = []; bridge = [g for g in bmesh.ops.beautify_fill(bm, faces=bridge, edges=es, method='ANGLE')['geom'] if isinstance(g, bmesh.types.BMFace)]
    bridge = list({f for v in last for f in v.link_faces if not f[fl]} | set(bridge)); faces += bridge; far_uv = []
    for f in bridge:
        f.material_index = 0; f.smooth = True; f.normal_update()
        for l in f.loops:
            if l.vert in ruv: l[uvl].uv = ruv[l.vert][0]; continue
            # (R8) a point on a seam of the old picture has several places in it: the one on this side, not their middle
            q_ = loc(l.vert.co); want = (terms(q_[None] / 20) @ to_uv)[0]; c_ = min(luv[l.vert], key=lambda u: np.hypot(*(np.array(u) - want))); l[uvl].uv = c_; far_uv.append((np.hypot(*(np.array(c_) - want)) * T, q_.round(1).tolist(), len({tuple(np.round(u, 4)) for u in luv[l.vert]})))
    bp.log(X, 'bridge', len(bridge), 'faces; places off by px', sorted({(round(float(a), 1), str(b), c) for a, b, c in far_uv})[-8:])
    # the rim: from the lid's edge back to the ball
    r0, p0, y0 = rings[0]; back = []
    for j in range(N):
        pb = p0[j] - NRM[j] * .25; yb = max(y0[j] + .0004, float(ball(pb[None], R + .0002)[0]) + .0002)
        v = bm.verts.new((pb[0] * mm * s + c0[0], yb, pb[1] * mm + c0[2])); v[dl][gi['Head']] = 1.0; v[tag] = (1 if s > 0 else 2) * 10000 + 9000 + j
        f0 = bm.verts.new(r0[j].co); f0[dl][gi['Head']] = 1.0; f0[tag] = (1 if s > 0 else 2) * 10000 + 8000 + j
        for l in sh.values(): v[l] = v.co + (r0[j][l] - r0[j].co); f0[l] = r0[j][l]
        back.append((f0, v))
    for j in range(N):
        (a, b), (a2, b2) = back[j], back[(j + 1) % N]
        for t in ((a, b, b2), (a, b2, a2)):
            f = face(t); f.material_index = 1
            for l in f.loops: l[uvl].uv = (4.5 / 256, (244 + (9 if l.vert in (b, b2) else 0)) / 256)
    # which way out: the skin's faces look forward; the rim's look in to the opening's middle
    for f in faces:
        n = f.normal; cc = f.calc_center_median()
        if f.material_index == 0: ok = n.y < 0
        else: m = loc(cc); ok = (n.x * s * -m[0] + n.z * -m[1]) > 0
        if not ok: f.normal_flip()
    # the painting's facts: clean skin colour round this eye as a smooth sheet over (x, z)
    good = skinny & (dq > 4.2); tone, *_ = np.linalg.lstsq(terms(q[good] / 20, 1), col[good], rcond=None); lo_c, hi_c = np.quantile(col[good], .1, 0), np.quantile(col[good], .92, 0)
    rasters.append(dict(X=X, s=s, tone=tone, lo=lo_c, hi=hi_c, inv=inv, mid=uv[use].mean(0), poly=np.array([np.mean(luv[v], 0) for v in loop]), to_uv=to_uv))
    made[X] = dict(c0=c0, c1=c1)

# ── a chart of their own for the rings: the largest two free places in the picture ──
used = np.zeros((T, T), bool)
def tri_mask(t, grow=.0):
    x0, y0 = np.maximum(np.floor(t.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(t.max(0)).astype(int) + 1, T)
    gy, gx = np.mgrid[y0:y1, x0:x1] + .5; e1, e2 = t[1] - t[0], t[2] - t[0]; det = e1[0] * e2[1] - e1[1] * e2[0]
    if abs(det) < 1e-9: return (slice(y0, y1), slice(x0, x1)), np.zeros(gx.shape, bool)
    a_ = ((gx - t[0][0]) * e2[1] - (gy - t[0][1]) * e2[0]) / det; b_ = ((gy - t[0][1]) * e1[0] - (gx - t[0][0]) * e1[1]) / det
    return (slice(y0, y1), slice(x0, x1)), (a_ > -grow) & (b_ > -grow) & (a_ + b_ < 1 + grow)
for f in bm.faces:
    if f.material_index or f[fl]: continue
    w, m = tri_mask(np.array([tuple(l[uvl].uv) for l in f.loops][:3]) * T); used[w] |= m
def grow(m, n):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m
busy = grow(used, 7); busy[:4] = busy[-4:] = True; busy[:, :4] = busy[:, -4:] = True
BOX = np.array([[A[0] - 6.4, C[:, 1].min() - 6.4], [B[0] + 6.4, C[:, 1].max() + 6.4]]); dim = BOX[1] - BOX[0]
def find(px, turned, m):
    w, h = (int(dim[0] * px), int(dim[1] * px)); w, h = (h, w) if turned else (w, h)
    I = np.pad(m.astype(np.int32).cumsum(0).cumsum(1), ((1, 0), (1, 0))); f = I[h:, w:] - I[:-h, w:] - I[h:, :-w] + I[:-h, :-w]; y, x = np.nonzero(f == 0)
    return (x[0], y[0], w, h) if len(x) else None
for px in np.arange(9, 2.4, -.25):
    m = busy.copy(); got = []
    for _ in range(2):
        r = next(((t, r) for t in (False, True) for r in [find(px, t, m)] if r), None)
        if not r: break
        got.append(r); x, y, w, h = r[1]; m[y:y + h + 4, x:x + w + 4] = True
    if len(got) == 2: break
assert len(got) == 2; bp.log('eye charts', px, 'px a mm at', got)
def to_px(q, g):   # (x, z) mm -> pixels
    (t, (x, y, w, h)) = g; a = (q - BOX[0]) * px; return np.stack([x + (a[:, 1] if t else a[:, 0]), y + (a[:, 0] if t else a[:, 1])], 1)

LASH = np.array([.115, .066, .075])
def paint(q, ras, base):
    """the skin round an eye: lash, lid tint, crease (q: mm; base: its clean colour)"""
    d, near = dist(q); up = SIDE[(near // 4) % N] > 0; x = np.clip((q[:, 0] - A[0]) / (B[0] - A[0]), 0, 1); mid = np.clip(np.minimum(x, 1 - x) / .12, 0, 1)
    k = np.ones(len(q)); o = np.maximum(d, 0)
    k = np.where(up, 1 - .20 * smooth(5.2, 1.5, o) * mid, 1 - .08 * smooth(3.0, .4, o))
    k *= np.where(up, 1 - .20 * np.exp(-((o - 4.5) / .55) ** 2) * mid, 1)
    c = base * k[:, None]
    wide = np.where(up, .95 + 1.15 * smooth(.05, .85, x), .12 + .34 * smooth(.35, .95, x)); soft = np.where(up, .42, .5)
    a = smooth(1, 0, np.clip((o - wide) / soft, 0, 1)) * np.where(up, .97, .25 + .5 * smooth(.25, .9, x))
    # the outer corner's flick: up and out
    p0, p1 = B + (-1.2, .2), B + (4.2, 3.1); t = np.clip(((q - p0) @ (p1 - p0)) / ((p1 - p0) @ (p1 - p0)), 0, 1); r = np.linalg.norm(q - p0 - np.outer(t, p1 - p0), axis=1)
    a = np.maximum(a, smooth(1, 0, np.clip((r - (1.25 - 1.1 * t)) / .4, 0, 1)) * .97)
    return c * (1 - a[:, None]) + LASH * a[:, None]
for ras, g in zip(rasters, got):
    clean = lambda q: np.clip(terms(q / 20, 1) @ ras['tone'], ras['lo'] * .97, ras['hi'] * 1.02)
    t, (x, y, w, h) = g; yy, xx = np.mgrid[y - 2:y + h + 2, x - 2:x + w + 2]; a = np.stack([xx.ravel() + .5 - x, yy.ravel() + .5 - y], 1) / px; q = (a[:, ::-1] if t else a) + BOX[0]
    cp[yy.ravel(), xx.ravel(), :3] = paint(q, ras, clean(q)); np_[yy.ravel(), xx.ravel(), :3] = (.5, .5, 1)
    # the old chart from the rings to the hole's edge: the baked lash cleaned off, back to the painter's skin by its edge
    pl = ras['poly'] * T; x0, y0 = np.floor(pl.min(0)).astype(int); x1, y1 = np.ceil(pl.max(0)).astype(int); yy, xx = np.mgrid[y0:y1, x0:x1]; pp = np.stack([xx.ravel() + .5, yy.ravel() + .5], 1); m = inside(pp, pl); pp = pp[m]
    q = terms((pp / T - ras['mid']) * 20) @ ras['inv']; d, _ = dist(q); cur = cp[yy.ravel()[m], xx.ravel()[m], :3]; dark = np.clip((ras['lo'].mean() * .9 - cur.mean(1)) / .12, 0, 1)
    k = np.clip(np.maximum(smooth(8.2, 5.4, d), dark * smooth(0, 1, 7.6 + 4.5 * smooth(7, 13, q[:, 0]) - d)), 0, 1)[:, None]   # (toward the temple the hair's shade had bled further in)
    cp[yy.ravel()[m], xx.ravel()[m], :3] = cur * (1 - k) + paint(q, ras, clean(q)) * k
    nn = np_[yy.ravel()[m], xx.ravel()[m], :3]; k2 = smooth(11, 6.5, d)[:, None]; np_[yy.ravel()[m], xx.ravel()[m], :3] = nn * (1 - k2) + np.array([.5, .5, 1]) * k2
    c0, s = made[ras['X']]['c0'], ras['s']
    for f in bm.faces:
        if not f[fl] or (f.calc_center_median().x > 0) != (s > 0): continue
        for l in f.loops: v = l.vert.co; l[uvl].uv = to_px(np.array([[(v.x - c0[0]) * s / mm, (v.z - c0[2]) / mm]]), g)[0] / T

# ── the cheek: a dent beside the mouth's left corner, in the sculpt and in the baked normals ──
DENT = [(.0275, 1.421, .0095)]
for cx, cz, r in DENT:
    w = lambda v: float(smooth(r, r * .45, np.array([math.hypot(v.co.x - cx, v.co.z - cz)]))[0]) * (v.co.z > M0 + K * v.co.x ** 2 + .0035)
    vs = [v for v in bm.verts if v.co.y < -.06 and abs(v.co.x - cx) < r and abs(v.co.z - cz) < r and v.link_faces[0].material_index == 0 and w(v) > 0]
    for _ in range(40):
        mv = [(v, (sum((e.other_vert(v).co for e in v.link_edges), Vector()) / len(v.link_edges) - v.co) * .5 * w(v)) for v in vs]
        for v, d in mv:
            d = Vector((d.x * .3, d.y, d.z * .3)); v.co += d
            for l in sh.values(): v[l] += d
    for f in {f for v in vs for f in v.link_faces if f.material_index == 0}:
        wn, m = tri_mask(np.array([tuple(l[uvl].uv) for l in f.loops][:3]) * T, .1); np_[wn][m] = (.5, .5, 1, 1)
        c = f.calc_center_median(); cu = cp[wn][m][:, :3]
        if len(cu): made.setdefault('cheek', []).append((wn, m, math.hypot(c.x - cx, c.z - cz)))
    # its paint too: what is darker than the cheek round it comes up to it
    ref = np.concatenate([cp[wn][m][:, :3] for wn, m, d in made['cheek']]); med = np.median(ref, 0)
    for wn, m, d in made['cheek']:
        z = cp[wn]; cur = z[m][:, :3]; k = np.clip((med.mean() * .93 - cur.mean(1)) / .06, 0, 1)[:, None] * (d < r * .8); z[m, :3] = cur * (1 - k) + med * k
    bp.log('cheek', len(vs), 'points')

# ── the hair's pictures: baked speckle out (each speck to its neighbours' middle), where it is hair ──
def median3(a):
    st = np.stack([np.roll(np.roll(a, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)]); return np.median(st, 0)
hair = np.zeros((T, T), bool)
for f in bm.faces:
    if f.material_index == 0 and not f[fl] and f.calc_center_median().z > 1.33: wn, m = tri_mask(np.array([tuple(l[uvl].uv) for l in f.loops][:3]) * T, .05); hair[wn] |= m
hair &= cp[:, :, :3].mean(2) < .40
for _ in range(3): mc = median3(cp[:, :, :3].mean(2)); L = cp[:, :, :3].mean(2); spec = hair & (np.abs(L - mc) > .03); cp[:, :, :3] = np.where(spec[..., None], cp[:, :, :3] * (mc / np.maximum(L, .02))[..., None], cp[:, :, :3])
nb = np_[:, :, :3].copy()
for _ in range(4): nb = np.stack([median3(nb[:, :, i]) for i in range(3)], 2)
np_[:, :, :3] = np.where(hair[..., None], nb * .75 + np.array([.5, .5, 1]) * .25, np_[:, :, :3]); bp.log('hair picture', int(hair.sum()), 'px')

# ── the light on her collarbones, painted near white (a bright edge on her chest from a few metres off): skin with a light on it; her shirt a little creamier ──
def neckline(x): return np.interp(np.abs(x), [0, .02, .048, .07], [1.2325, 1.253, 1.2755, 1.285])   # (the top edge of her shirt, m up at x aside)
def mend_chest():
    skm = np.zeros((T, T), bool); shirt = np.zeros((T, T), bool)
    for f in bm.faces:
        c = f.calc_center_median()
        if f.material_index != 0 or f[fl] or not (1.15 < c.z < 1.34 and abs(c.x) < .09 and c.y < -.01): continue
        for i in range(1, len(f.loops) - 1):
            ls = [f.loops[0], f.loops[i], f.loops[i + 1]]; uv = np.array([tuple(l[uvl].uv) for l in ls]) * T; co = np.array([tuple(l.vert.co) for l in ls])
            a = np.vstack([uv.T, np.ones(3)])
            if abs(np.linalg.det(a)) < 1e-6: continue
            lo = np.maximum(0, np.floor(uv.min(0)).astype(int) - 2); hi = np.minimum(T, np.ceil(uv.max(0)).astype(int) + 3)
            yy, xx = np.mgrid[lo[1]:hi[1], lo[0]:hi[0]]; w = np.linalg.inv(a) @ np.vstack([xx.ravel() + .5, yy.ravel() + .5, np.ones(xx.size)])
            pw = co.T @ w; ok = (w > -.12).all(0) & (np.abs(pw[0]) < .052 + np.maximum(0, pw[2] - 1.276) * .3); up = pw[2] > neckline(pw[0])
            skm[yy.ravel()[ok & up], xx.ravel()[ok & up]] = True; shirt[yy.ravel()[ok & ~up], xx.ravel()[ok & ~up]] = True
    rgb = cp[:, :, :3]; L = rgb.mean(2); own = skm & (L > .52) & (L < .68) & (rgb[:, :, 0] > rgb[:, :, 2] * 1.4); tone = np.median(rgb[own], 0); t0 = tone.mean()
    kk = np.clip((L - t0 * 1.05) / .06, 0, 1)[..., None] * skm[..., None]; want = np.minimum(1, tone * (1 + .09 * np.clip((L - t0 * 1.1) / .25, 0, 1))[..., None])
    cp[:, :, :3] = rgb * (1 - kk) + want * kk
    pale = shirt & (rgb[:, :, 0] < rgb[:, :, 2] * 1.35); cp[:, :, :3] = np.where(pale[..., None], cp[:, :, :3] * np.array([.93, .89, .84]), cp[:, :, :3]); bp.log('chest: skin', tone.round(2), int(skm.sum()), 'shirt', int(pale.sum()))
mend_chest()

# ── (task MF2, R8) a chip of skin and a pale smear in the paint of her brows: brow like the rest ──
def mend_brows():
    dab = [(-.0256, 1.4936, .0026), (-.0302, 1.4957, .0022), (.0270, 1.4948, .0022)]; tone = None; n = 0; todo = []
    for f in bm.faces:
        c = f.calc_center_median()
        if f.material_index != 0 or f[fl] or not (1.47 < c.z < 1.53 and abs(c.x) < .06 and c.y < -.04): continue
        for i in range(1, len(f.loops) - 1):
            ls = [f.loops[0], f.loops[i], f.loops[i + 1]]; uv = np.array([tuple(l[uvl].uv) for l in ls]) * T; pts = np.array([tuple(l.vert.co) for l in ls]); a = np.vstack([uv.T, np.ones(3)])
            if abs(np.linalg.det(a)) < 1e-6: continue
            lo_ = np.maximum(0, np.floor(uv.min(0)).astype(int) - 2); hi = np.minimum(T, np.ceil(uv.max(0)).astype(int) + 3)
            yy, xx = np.mgrid[lo_[1]:hi[1], lo_[0]:hi[0]]; w = np.linalg.inv(a) @ np.vstack([xx.ravel() + .5, yy.ravel() + .5, np.ones(xx.size)]); pw = pts.T @ w
            for cx, cz, r in dab:
                k = ((w > -.15).all(0) * smooth(r, r * .6, np.hypot(pw[0] - cx, pw[2] - cz))); m = k > 0
                if m.any(): todo.append((yy.ravel()[m], xx.ravel()[m], k[m]))
    px_ = np.concatenate([cp[a, b, :3] for a, b, _ in todo]); tone = np.median(px_[px_.mean(1) < .22], 0)
    for a, b, k in todo:
        cur = cp[a, b, :3]; g = (k * np.clip((cur.mean(1) - tone.mean() * 1.15) / .05, 0, 1))[:, None]; cp[a, b, :3] = cur * (1 - g) + tone * g; n += int((g > .5).sum())
    bp.log('brows', tone.round(2), n, 'px')
mend_brows()

# (the hair's outline: parting its long edges once and rounding them was tried; the curls came out kinked rather than round, for 4,500 more faces. Left as it was.)
bm.to_mesh(me); bm.free()
for im, a in ((ci, cp), (ni, np_)): im.pixels.foreach_set(np.clip(a, 0, 1).ravel()); im.update(); im.pack()

# ── the eye's own picture: a warmer iris, lit from below, dark at its edge, a light in it ──
ei = bpy.data.images['MiraEye']; n = ei.size[0]; ep = np.empty(n * n * 4, np.float32); ei.pixels.foreach_get(ep); ep = ep.reshape(n, n, 4)
yy, xx = np.mgrid[0:n // 2, 0:n].astype(np.float32); u = (xx + .5) / n * 2 - 1; v = (yy + .5) / (n // 2) * 2 - 1; rr = np.hypot(u, v); ri = P['iris'] / R; rp = ri * .43
iris = np.array([.26, .135, .075]) * (1 + .75 * np.clip(-v / ri, -.55, 1))[..., None]; iris *= (1 - .6 * smooth(ri * .72, ri * .98, rr))[..., None]
c = ep[:n // 2, :, :3]; k = smooth(ri * 1.05, ri * .97, rr)[..., None]; scl = np.array([.80, .755, .71]) * (1 - .3 * smooth(.45, .95, rr) - .22 * smooth(.05, .6, v))[..., None]
c = scl * (1 - k) + iris * k; k = smooth(rp * 1.12, rp * .92, rr)[..., None]; c = c * (1 - k) + np.array([.03, .02, .022]) * k
for (gx, gz, gr, ga) in ((.17, .20, .085, .95), (-.13, -.21, .05, .28)): k = (smooth(gr * 1.25, gr * .75, np.hypot(u - gx, v - gz)) * ga)[..., None]; c = c * (1 - k) + np.array([1, .97, .92]) * k
ep[:n // 2, :, :3] = np.clip(c, 0, 1); ep[241:256, :11, :3] = np.linspace((.36, .19, .15), (.16, .09, .07), 15)[:, None, :]
ei.pixels.foreach_set(ep.ravel()); ei.update(); ei.pack()

# ── the shapes ──
co = bp.coords(me); x, y, z = co.T; tg = np.empty(len(co), np.int32); me.attributes['mf2'].data.foreach_get('value', tg)
which, k, j = tg // 10000, (tg % 10000) // 1000, tg % 1000
blink = np.zeros_like(co); half = np.zeros_like(co); wide = np.zeros_like(co); tense = np.zeros_like(co)
n = E['n']
for w, X, s in ((1, 'L', 1), (2, 'R', -1)):
    c0, c1 = made[X]['c0'], made[X]['c1']
    sphere = lambda p, rr: c1[1] - np.sqrt(np.maximum(rr ** 2 - (p[:, 0] - c1[0]) ** 2 - (p[:, 2] - c1[2]) ** 2, 1e-7))
    ids = np.nonzero(which == w)[0]; jj = j[ids]; kk = k[ids]; ring = np.where(kk >= 8, 0, kk); upper = (jj > 0) & (jj < n)
    lowz = np.array([C[(N - q) % N][1] if 0 < q < n else 0 for q in jj]); way = np.where(upper, C[jj][:, 1] - lowz - E['rise'], 0) * mm; f = np.array(E['travel'])[ring]
    d = np.zeros((len(ids), 3)); d[:, 2] = -way * f
    lower = (jj > n); full = 1 - np.abs(S[jj]) ** 2; d[lower, 2] = (E['rise'] * mm * full * np.array([1, .9, .6, .25, 0])[ring])[lower]
    on = lambda p, g: np.where((p[:, 0] - c1[0]) ** 2 + (p[:, 2] - c1[2]) ** 2 < (R * .995) ** 2, sphere(p, R + g), 1)
    gap = np.where(kk == 9, .0003, .0010 + .00025 * ring)
    p = co[ids] + d; full_y = on(p, gap); go = upper & (ring < 5)
    d[:, 1] = np.where(go, np.where(ring >= 3, np.minimum(full_y, p[:, 1]), np.minimum(full_y, 0)) - co[ids][:, 1], 0); d[full_y > .5, 1] = 0
    m = co[ids] + d * .5; my = on(m, gap); h = np.zeros_like(d); h[:, 1] = np.where(go & (my < .5), np.minimum(my - m[:, 1], 0), 0)
    blink[ids] = d; half[ids] = h
    fall = np.array([1, .95, .8, .5, .2])[ring]; e = np.clip(full, 0, 1) ** .6
    wide[ids[upper], 2] = (1.6 * mm * e * fall)[upper]; wide[ids[upper], 1] = (.0004 * e * fall)[upper]; tense[ids[lower], 2] = (1.25 * mm * e * fall)[lower]; tense[ids[lower], 1] = (-.0003 * e * fall)[lower]
# (task MF2, R8) the old skin over the lid gives a little with it, less and less toward the brow: the pull is shared, not all taken by the narrow band next to the lid
def give():
    ed = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2); to = {}
    for a, b in ed: to.setdefault(int(a), []).append(int(b)); to.setdefault(int(b), []).append(int(a))
    for w, X, s in ((1, 'L', 1), (2, 'R', -1)):
        c0 = made[X]['c0']; d, near_ = dist(np.stack([(x - c0[0]) * s, z - c0[2]], 1) / mm); jj = (near_ // 4) % N; far = 12.0
        ok = (which == 0) & (d < far) & (d > 5) & (jj > 0) & (jj < n) & (y < c0[1] + .012); seen_ = set(); todo = [int(i) for i in np.nonzero((which == w) & (k == 4))[0]]
        while todo:
            for b in to.get(todo.pop(), ()):
                if ok[b] and b not in seen_: seen_.add(b); todo.append(b)
        i = np.array(sorted(seen_)); q_ = jj[i]; low_ = np.array([C[(N - a) % N][1] for a in q_]); way = (C[q_][:, 1] - low_ - E['rise']) * mm
        blink[i, 2] = -way * E['travel'][4] * smooth(far, 5.2, d[i]); bp.log(X, 'skin that gives', len(i), 'most mm', float(-blink[i, 2].min() * 1000))
give()
def low_brow():
    d = np.zeros_like(co); skin = (y < -.03) & (np.abs(x) < .075) & (z > 1.45) & (z < BZ + .035) & (which == 0) | (k == 4) & (which > 0)
    gx = [np.exp(-(((x - s * BX) / (BW * 1.5)) ** 2 + ((z - BZ) / (BH * 2.3)) ** 2)) * (x * s > 0) for s in (1, -1)]
    for s, g in zip((1, -1), gx):
        inner = np.clip((BX + BW - x * s) / (2 * BW), 0, 1); a = g * skin
        d[:, 2] += -a * (.0030 + .0036 * inner); d[:, 0] += -s * a * .0014 * inner; d[:, 1] += -a * .0009
    return d * np.where(k == 4, .45, 1)[:, None] * smooth(.0, .006, np.abs(x))[:, None]
for nme, d in (('eyeWide', wide), ('lidTense', tense), ('blink', blink), ('blinkMid', half), ('browLow', low_brow())): bp.add_key(lo, nme, d)
# ── the normals: the file carries its own; where the skin was laid again (and round the cheek) they are the surface's ──
ln = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', ln); ln = ln.reshape(-1, 3); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv)
near = (which > 0) & (k < 8)
for X, s in (('L', 1), ('R', -1)): c0 = made[X]['c0']; near |= (which == 0) & (y < c0[1] + .02) & (np.hypot((x - c0[0]) / 1.25, z - c0[2]) < .0225)
for cx, cz, r in DENT: near |= (y < -.06) & (np.hypot(x - cx, z - cz) < r * 1.3)
fv = np.array([p.vertices[:] for p in me.polygons if p.material_index == 0 and p.loop_total == 3]); fm = np.zeros(len(fv), int); fn = np.cross(co[fv[:, 1]] - co[fv[:, 0]], co[fv[:, 2]] - co[fv[:, 0]])
e1 = [(co[fv[:, (i + 1) % 3]] - co[fv[:, i]], co[fv[:, (i + 2) % 3]] - co[fv[:, i]]) for i in range(3)]; un_ = lambda a: a / np.maximum(np.linalg.norm(a, axis=1), 1e-12)[:, None]
vn = np.zeros_like(co); fnu = un_(fn)
for i in range(3): np.add.at(vn, fv[:, i][fm == 0], (fnu * np.arccos(np.clip((un_(e1[i][0]) * un_(e1[i][1])).sum(1), -1, 1))[:, None])[fm == 0])   # (by the angle at the point: a long thin face does not pull)
vn = un_(vn)
nb_ = {}
for a, b in {tuple(e) for f in fv[fm == 0] for e in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0]))}: nb_.setdefault(a, []).append(b); nb_.setdefault(b, []).append(a)
for _ in range(3): vn[near] = un_(np.array([vn[i] * 2 + np.mean(vn[nb_[i]], 0) * 1.0 if i in nb_ else vn[i] for i in np.nonzero(near)[0]]))
lm = np.concatenate([[p.material_index] * p.loop_total for p in me.polygons]); go = near[lv] & (lm == 0); ln[go] = vn[lv[go]]; me.normals_split_custom_set(ln)
me.attributes.remove(me.attributes['mf2'])
if 'mf2f' in me.attributes: me.attributes.remove(me.attributes['mf2f'])

# ── the bones and what the game reads ──
for o in bpy.data.objects: o.select_set(False)
rig = bpy.data.objects['MiraRig']; bpy.context.view_layer.objects.active = rig; rig.hide_set(False); bpy.ops.object.mode_set(mode='EDIT')
for X, s in (('L', 1), ('R', -1)):
    dv = Vector((s * E['back'][0] * mm, E['back'][1] * mm, 0))
    for b in ('Eye', 'Lid'): eb = rig.data.edit_bones[b + X]; eb.head += dv; eb.tail += dv
    eyes[X] = [float(v) for v in made[X]['c1']]
bpy.ops.object.mode_set(mode='OBJECT'); lo['eyes'] = json.dumps(eyes)
bp.log('now', len(me.vertices), 'points', len(me.polygons), 'faces; keys', [b.name for b in me.shape_keys.key_blocks])
bp.stage_export()
if len(args) > 1: bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=args[1], compress=True)
