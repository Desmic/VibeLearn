# (task AS4) Thistle, the old woman of board 7: built by build_meshy_person.py (used as it is, not edited), with what is hers
# alone here. Out: <out>/public/characters/thistle.glb + .json and <out>/src/people/rigs/thistle.ts; the .blend beside this file.
#   blender -b -t 4 --factory-startup --python build_thistle_as4.py -- <out folder> <stills folder>
import bpy, os, sys, math, numpy as np
from mathutils import Vector
H = os.path.dirname(os.path.abspath(__file__)); OUT, PIC = sys.argv[sys.argv.index('--') + 1:][:2]
B = {'__name__': 'build_meshy_person', '__file__': os.path.join(H, 'build_meshy_person.py')}
exec(compile(open(B['__file__'], encoding='utf-8').read(), B['__file__'], 'exec'), B)
B['MESHY'] = os.path.join(B['REPO'], 'assets', 'third-party', 'meshy', '20261223'); B['GAME'] = OUT
for d in ('public/characters', 'src/people/rigs'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
os.makedirs(PIC, exist_ok=True)
# measured on a front render of the head (0.3 m across, 1000 px)
B['PEOPLE']['thistle'] = {'height': 1.42, 'tris': 9000, 'eyes': (-.039, .0414, 1.1827, .0185, .0085), 'brow': 1.2202,
    'mouth': (0, 1.1178, 1.1176, .034), 'chin': 1.0717, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidLift': .003}   # (her eyelids are modelled, not only painted: the closing lid passes over their ridge)
B['FINE'] = (.0045, 5)
B['HANG_OUT'] = math.radians(23)   # her coat is a bell: hung at the others' 9 degrees her hands would be inside it
sj = B['src_joints']
def joints():
    J = sj()
    if 'HeadTop_End' not in J:
        # her rig ends each finger at the third joint and has no head top: the ends carried on
        J['HeadTop_End'] = (0., J['Head'][1], 1.42)
        for s in ('Left', 'Right'):
            for f in B['FING']:
                a, b = np.array(J[s + 'Hand' + f + '2']), np.array(J[s + 'Hand' + f + '3']); J[s + 'Hand' + f + '4'] = tuple(b + (b - a))
    return J
B['src_joints'] = joints


def paint():
    """her colour map: the vein lines teal again (Meshy greyed them), the hair ivory and not pink"""
    o = bpy.data.objects[B['name']('Src')]; me = o.data; nt = me.materials[0].node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); n = b.inputs['Base Color'].links[0].from_node
    while n.type != 'TEX_IMAGE': n = next(i for i in n.inputs if i.is_linked).links[0].from_node
    im = n.image; S = im.size[0]; px = np.empty(S * S * 4, 'f'); im.pixels.foreach_get(px); px = px.reshape(S, S, 4); c = px[..., :3].copy()
    P3 = np.array([o.matrix_world @ v.co for v in me.vertices]); uv = me.uv_layers.active.data; pos = np.full((S, S, 3), 9., 'f')
    for f in me.polygons:   # where on her each texel lies
        w = P3[list(f.vertices)]
        t = np.array([uv[i].uv for i in f.loop_indices]) * S; x0, y0 = np.maximum(0, np.floor(t.min(0)).astype(int) - 2); x1, y1 = np.minimum(S - 1, np.ceil(t.max(0)).astype(int) + 2)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); q = np.stack([X + .5, Y + .5], -1) - t[0]; e1, e2 = t[1] - t[0], t[2] - t[0]; D = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(D) < 1e-6: continue
        u = (q[..., 0] * e2[1] - q[..., 1] * e2[0]) / D; v = (e1[0] * q[..., 1] - e1[1] * q[..., 0]) / D; k = (u > -.08) & (v > -.08) & (u + v < 1.08)
        pos[Y[k], X[k]] = w[0] + u[k][:, None] * (w[1] - w[0]) + v[k][:, None] * (w[2] - w[0])
    x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]; on = x < 8; ratio = c[..., 2] / np.maximum(c[..., 0], .05); lum = c @ np.array([.3, .59, .11], 'f')
    eye = (np.abs(x - .040) < .023) & (np.abs(z - 1.1827) < .0125)
    cheek = on & (x > .040) & (x < .084) & (z > 1.133) & (z < 1.181) & (y < -.03) & ~eye; hand = on & (x > .27) & (x < .365) & (z < .72) & (z > .612)
    s = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1)
    k = np.where(cheek, s(.56, .74, ratio), np.where(hand, s(.52, .70, ratio), 0))[..., None]
    teal = np.array([.54, .72, .66], 'f'); new = teal * np.clip(lum / .62, .75, 1.12)[..., None]; c = c * (1 - k * .7) + new * k * .7
    h = (on & (z > 1.10) & ~cheek & (ratio > .62) & (lum > .5))[..., None]; c = np.where(h, np.clip(c * np.array([.985, 1.05, 1.10], 'f'), 0, 1), c)
    # (24 Dec) the coat: its rose lifted to the drawing's (median 204 129 120 there, 166 103 101 here), and the petals' gold edges wide enough to be seen at 844x390
    r_, g_, b_ = np.moveaxis(c, -1, 0); r0 = np.maximum(r_, .05); up = on & (z < 1.075) & (z > .15) & (x < .34)
    rose = up * s(.44, .50, b_ / r0) * s(.88, .80, b_ / r0) * s(.735, .69, g_ / r0) * (r_ > .3)
    cream = up & (g_ / r0 > .73) & (r_ > .62); fr = pos[..., 1]
    # the pocket and the trousers are pale and broad, the gold is thin: what stays after a wide erosion is not gold
    from mathutils.kdtree import KDTree
    def tree(q):
        t = KDTree(len(q))
        for i, w in enumerate(q): t.insert(w, i)
        t.balance(); return t
    def near(t, q, far): return np.array([(lambda h: h[2] if h[2] is not None else 9.)(t.find(w)) for w in q.tolist()], 'f') if len(q) else np.zeros(0, 'f')
    def shrink(m, k):
        for _ in range(k): m = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
        return m
    core = shrink(cream, int(S / 2048 * 11)); gold = cream & (b_ / r0 < .60) & (r_ > .78); T = tree(pos[core][::7]) if core.any() else None
    gp = pos[gold]; gp = gp[::3]; gp = gp[near(T, gp, .02) > .016] if T else gp; K = tree(gp); many = np.array([len(K.find_range(q, .009)) for q in gp.tolist()]); gp = gp[many > np.percentile(many, 12)]; K = tree(gp)
    c = c * (1 + rose[..., None] * (np.array([1.22, 1.24, 1.17], 'f') - 1)); c = np.clip(c, 0, 1)
    cl = up & ((rose > .1) | ((b_ / r0 > .62) & (r_ < .62) & (z < .75)) | (cream & (b_ / r0 < .64))); d = np.full(x.shape, 9., 'f'); d[cl] = near(K, pos[cl], .02)
    band = s(.0062, .0042, d)[..., None] * cl[..., None]; gcol = np.array([.945, .70, .33], 'f') * np.clip(lum / .55, .88, 1.06)[..., None]; c = c * (1 - band) + gcol * band
    B['log']('coat: rose texels', int((rose > .5).sum()), 'median now', np.round(np.median(c[rose > .5], 0) * 255), 'gold points', len(gp), 'band texels', int((band > .5).sum()))
    px[..., :3] = c; im.pixels.foreach_set(px.ravel()); im.update(); im.pack(); B['log']('paint: line texels cheeks', int((k[..., 0][cheek] > .3).sum()), 'hands', int((k[..., 0][hand] > .3).sum()), 'hair', int(h.sum()))


def coat():
    """the coat hangs from the hips and is only nudged by the thighs (Meshy put all of it on them: a step would tear it down the middle)"""
    lo = bpy.data.objects[B['name']('Low')]; me = lo.data; co = B['coords'](me); J = joints(); gi = {g.name: g.index for g in lo.vertex_groups}; N = len(co)
    W = np.zeros((N, len(gi)))
    for v in me.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    def off(p, a, b): d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1)
    dist = np.minimum(*[np.minimum(off(co, np.array(J[s + 'UpLeg']), np.array(J[s + 'Leg'])), off(co, np.array(J[s + 'Leg']), np.array(J[s + 'Foot']))) for s in ('Left', 'Right')])
    arm = sum(W[:, gi[b + X]] for b in ('UpperArm', 'LowerArm', 'Hand', 'Fingers', 'FingerTips') for X in 'LR')
    cl = (dist > .062) & (co[:, 2] > .24) & (co[:, 2] < .76) & (arm < .05)
    E = np.array([e.vertices for e in me.edges]); a, b = np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]]; deg = np.maximum(np.bincount(a, minlength=N), 1)
    sm = B['smooth']; low = sm(.72, .30, co[:, 2]) * .5; left = sm(-.13, .13, co[:, 0]); T = np.zeros_like(W); T[:, gi['Hips']] = 1 - low; T[:, gi['UpperLegL']] = low * left; T[:, gi['UpperLegR']] = low * (1 - left)
    up = sm(.70, .78, co[:, 2])[:, None]; k = cl.astype(float)
    for _ in range(3): k = np.where(cl, 1, .5 * k + .5 * np.bincount(a, k[b], N) / deg)
    k = k[:, None] * (1 - up); W = W * (1 - k) + T * k; W[W < .01] = 0; top = np.argsort(-W, 1)[:, :4]; Q = np.zeros_like(W); r = np.arange(N)[:, None]; Q[r, top] = W[r, top]; Q /= Q.sum(1, keepdims=True)
    lo.vertex_groups.clear()
    for n, i in sorted(gi.items(), key=lambda q: q[1]):
        g = lo.vertex_groups.new(name=n); w = np.round(Q[:, i], 3)
        for val in np.unique(w[w > 0]): g.add(np.nonzero(w == val)[0].tolist(), float(val), 'REPLACE')
    B['log']('coat points', int(cl.sum()), 'of', N)


def mouth_in():
    """the mouth's dark kept behind the skin of her narrow, curved face (at its ends it stood out of the cheeks)"""
    lo = bpy.data.objects[B['name']('Low')]; bvh = B['BVHTree'].FromObject(bpy.data.objects[B['name']('Src')], bpy.context.evaluated_depsgraph_get())
    n = 12 * 7 + 2; N = len(lo.data.vertices); co = B['coords'](lo.data); was = co.copy(); co[N - n:, 0] *= 1.28; far = 0; dy = np.zeros(N)
    for i in range(N - n, N):
        h = max((q[0].y for q in (bvh.ray_cast(Vector((co[i, 0] + dx, -1, co[i, 2] + dz)), Vector((0, 1, 0)), 2) for dx in (-.004, 0, .004) for dz in (-.004, 0, .004)) if q[0] is not None), default=-9)
        dy[i] = max(0, h + .006 - co[i, 1]); far = max(far, dy[i])
    for kb in lo.data.shape_keys.key_blocks:
        a = np.empty(N * 3, 'f'); kb.data.foreach_get('co', a); a = a.reshape(-1, 3); a += co - was; a[:, 1] += dy; kb.data.foreach_set('co', a.ravel())
    lo.data.vertices.foreach_set('co', (co + np.outer(dy, (0, 1, 0))).astype('f').ravel()); lo.data.update(); B['log']('mouth inside moved back by at most', round(float(far), 4))


def lidskin(lo, nb, G, C, R, shut):
    """(24 Dec) the shut lid wears a piece of her own wrinkled skin, laid flat over it, not one flat colour: of the places on her face whose map runs evenly over a lid's size, the one with
    the most lines and nearest the tone of the skin round the eyes, a little darker"""
    from mathutils.bvhtree import BVHTree
    me = lo.data; co = B['coords'](me); T = [tuple(p.vertices) for p in me.polygons if max(p.vertices) < nb]; ids = [p.index for p in me.polygons if max(p.vertices) < nb]; bvh = BVHTree.FromPolygons([tuple(v) for v in co], T)
    exR, exL, ez, hw, hh = B['P']['eyes']; im = bpy.data.images[B['name']('Colour')]; n = im.size[0]; px = np.empty(n * n * 4, 'f'); im.pixels.foreach_get(px); px = px.reshape(n, n, 4)[..., :3]
    def at(x, z):
        h = bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)), 2); return None if h[0] is None else B['tri_uv'](me, ids[h[2]], h[0])
    pick = lambda U: px[np.clip((U[:, 1] * n).astype(int), 0, n - 1), np.clip((U[:, 0] * n).astype(int), 0, n - 1)]
    ring = np.array([q for e in (exR, exL) for a in np.linspace(0, 6.28, 24) if (q := at(e + 1.7 * hw * math.cos(a), ez + 2.2 * hh * math.sin(a)))]); tone = np.median(pick(ring), 0) * .93
    u, v = [w.ravel() for w in np.meshgrid(np.linspace(-1, 1, 11), np.linspace(-1, 1, 7), indexing='ij')]; A = np.stack([np.ones_like(u), u, v], -1); best = []
    for size in (.8, .65, .5):
        for cx in np.linspace(-.062, .062, 32):
            for cz in np.linspace(B['P']['chin'] + .01, B['P']['brow'] + .045, 34):
                if any(abs(cx - e) < hw * 1.9 and abs(cz - ez) < hh * 2 for e in (exR, exL)): continue
                U = [at(cx + a * hw * size, cz + b * hh * size) for a, b in zip(u, v)]
                if None in U: continue
                U = np.array(U); k = np.linalg.lstsq(A, U, rcond=None)[0]; off = np.abs(A @ k - U).max() * n
                if off > 3.5: continue
                col = pick(A @ k); lum = col @ np.array([.3, .59, .11]); lines = np.abs(np.diff(lum.reshape(11, 7), axis=1)).mean(); best.append((float(np.linalg.norm(np.median(col, 0) - tone)) + 3 * max(0, float(lum.std()) - .06) - 1.5 * min(lines, .04) + .02 * (1 - size), size, cx, cz, k, np.median(col, 0), lum.std()))
    best.sort(key=lambda q: q[0]); B['log']('lid skin: places', len(best), 'tone wanted', np.round(tone, 2), 'taken', [np.round(q, 3).tolist() if np.ndim(q) else round(float(q), 3) for q in best[0][:4]], 'its tone', np.round(best[0][5], 2), 'spread', round(float(best[0][6]), 3))
    k = best[0][4]; uvl = me.uv_layers.active.data
    for p in me.polygons:
        if not all(nb <= i < nb + 2 * G for i in p.vertices): continue
        j = [(i - nb) % G % (R + 1) for i in p.vertices]
        if min(j) >= R - 1: continue   # the last row keeps the lash's own colour
        for l, i in zip(p.loop_indices, p.vertices):
            s = (i - nb) // G; ex = (exR, exL)[s]; a = (shut[i, 0] - ex) / (hw * 1.15); b = (shut[i, 2] - ez) / (hh * 1.15); uvl[l].uv = tuple(np.array([1, a * .95, b * .95]) @ k)


def lids():
    """her eyelids are modelled, with a ridge: each shut lid is one smooth curved piece lying wholly before eye and ridge, and open it is folded away under the skin"""
    lo = bpy.data.objects[B['name']('Low')]; me = lo.data; nb = lo['nbody']; P = B['P']; C, R = B['LID']['cols'], P['lidRows']; G = (C + 1) * (R + 1)
    kb = me.shape_keys.key_blocks; N = len(me.vertices); get = lambda k: (lambda a: (k.data.foreach_get('co', a), a.reshape(-1, 3))[1])(np.empty(N * 3, 'f')).astype(float)
    base = get(kb[0]); shut = get(kb['blink']); keys = {k.name: get(k) - base for k in kb[1:]}; bvh = B['BVHTree'].FromObject(bpy.data.objects[B['name']('Src')], bpy.context.evaluated_depsgraph_get())
    hy = lambda x, z: (lambda h: h[0].y if h[0] is not None else np.nan)(bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)), 2)); vn = np.zeros((N, 3)); exR, exL, ez, hw, hh = P['eyes']
    for s, ex in enumerate((exR, exL)):
        q = np.arange(nb + s * G, nb + (s + 1) * G); u, v = np.meshgrid(np.linspace(-1.22, 1.22, 41), np.linspace(-1.25, 1.25, 31), indexing='ij'); k = u * u + v * v < 1.45; u, v = u[k], v[k]
        A = lambda a, b: np.stack([np.ones_like(a), a, b, a * a, a * b, b * b], -1); H = np.array([hy(ex + a * hw, ez + b * hh) for a, b in zip(u, v)]); ok = np.isfinite(H)
        c = np.linalg.lstsq(A(u[ok], v[ok]), H[ok], rcond=None)[0]; d = H - A(u, v) @ c; c[0] += np.nanmin(d) - .0010
        # its points on an even grid (the script lifts each along the skin's own normal, which over the ridge threw them sideways and tangled the lid)
        u0, t0 = [w.ravel() for w in np.meshgrid(np.linspace(-1, 1, C + 1), np.linspace(0, 1, R + 1), indexing='ij')]; cap = np.maximum(np.maximum(0, 1 - u0 * u0) ** .4, B['LID']['corner']) * hh * B['LID']['over']
        shut[q, 0] = ex + u0 * hw * B['LID']['over']; shut[q, 2] = ez + cap - cap * 2.02 * t0; base[q, 0] = shut[q, 0]; base[q, 2] = ez + cap - t0 * .0004
        a, b = (shut[q, 0] - ex) / hw, (shut[q, 2] - ez) / hh; shut[q, 1] = A(a, b) @ c
        n = np.stack([(c[1] + 2 * c[3] * a + c[4] * b) / hw, -np.ones_like(a), (c[2] + c[4] * a + 2 * c[5] * b) / hh], 1); vn[q] = n / np.linalg.norm(n, axis=1, keepdims=True)
        base[q, 1] = [hy(p[0], p[2]) + .0025 for p in base[q]]; B['log']('lid', 'RL'[s], 'stands before the skin by', round(float(-np.nanmin(d) * 1000), 1), 'to', round(float((np.nanmax(d) - np.nanmin(d)) * 1000), 1), 'mm')
    lid = np.arange(nb, nb + 2 * G); lidskin(lo, nb, G, C, R, shut)
    for k_, v_ in keys.items(): v_[lid] = 0
    keys['blink'][lid] = shut[lid] - base[lid]
    vi = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', vi); nm = np.empty(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', nm); nm = nm.reshape(-1, 3)
    for k in kb: k.data.foreach_set('co', (base + keys.get(k.name, 0)).astype('f').ravel())
    me.vertices.foreach_set('co', base.astype('f').ravel()); me.update()
    # (24 Dec) the crease at the mouth's corners: the parted lips were each shaded alone; closed they are one skin, so both sides carry one normal
    cx, m0, k_, mw = B['mouth_line'](); near = np.nonzero((np.arange(N) < nb) & (np.abs(base[:, 0] - cx) < mw * 1.4) & (np.abs(base[:, 2] - m0) < .02) & (base[:, 1] < 0))[0]
    pn = np.zeros((N, 3)); np.add.at(pn, vi, nm); _, inv = np.unique(np.round(base[near], 5), axis=0, return_inverse=True); inv = inv.ravel(); two = np.bincount(inv) > 1; sm_ = np.zeros((inv.max() + 1, 3)); np.add.at(sm_, inv, pn[near] / np.maximum(np.linalg.norm(pn[near], axis=1, keepdims=True), 1e-9)); q = near[two[inv]]; vn[q] = (sm_ / np.maximum(np.linalg.norm(sm_, axis=1, keepdims=True), 1e-9))[inv[two[inv]]]; B['log']('lip points shaded as one', len(q))
    m = np.abs(vn[vi]).sum(1) > 0; nm[m] = vn[vi[m]]; me.normals_split_custom_set([tuple(t) for t in nm]); me.update()


def stills():
    sc = bpy.context.scene; lo = bpy.data.objects[B['name']('Low')]; rig = bpy.data.objects[B['name']('Rig')]
    for o in bpy.data.objects: o.hide_render = o is not lo
    sc.render.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'TEXTURE'; sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = False
    w = bpy.data.worlds.new('W'); w.color = (.42, .5, .6); sc.world = w; sh.background_type = 'WORLD'
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
    def shot(n, z, yaw, scale, x=0):
        d = Vector((math.sin(yaw), -math.cos(yaw), 0)); cam.location = Vector((x, 0, z)) + d * 3; cam.rotation_euler = (math.pi / 2, 0, yaw); cam.data.ortho_scale = scale
        sc.render.resolution_x = sc.render.resolution_y = 700; sc.render.filepath = os.path.join(PIC, n + '.png'); bpy.ops.render.render(write_still=True)
    for n, y in (('front', 0), ('three', .7), ('side', math.pi / 2), ('back', math.pi)): shot(n, .72, y, 1.6)
    K = lo.data.shape_keys.key_blocks
    shot('f-side', 1.157, .8, .3); K['blink'].value = 1; shot('f-side-shut', 1.157, .8, .3)
    for n, s in (('f-rest', {}), ('f-blink', {'blink': 1}), ('f-half', {'blink': .5}), ('f-open', {'open': .55}), ('f-smile', {'smile': 1}), ('f-sad', {'browSad': 1})):
        for q in K: q.value = s.get(q.name, 0)
        shot(n, 1.157, 0, .3)
    for q in K: q.value = 0
    shot('hand', .66, .5, .3, .2)
    for d in (15, 28):
        for X, s in (('L', 1), ('R', -1)):
            b = rig.pose.bones['UpperLeg' + X]; b.rotation_mode = 'XYZ'; M = rig.data.bones[b.name].matrix_local.to_3x3(); q = (M.inverted() @ __import__('mathutils').Matrix.Rotation(math.radians(s * d), 3, 'X') @ M); b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = q.to_quaternion()
        for n, y in (('three', .7), ('side', math.pi / 2)): shot('walk%d-%s' % (d, n), .72, y, 1.6)
    for b in rig.pose.bones: b.rotation_quaternion = (1, 0, 0, 0)


B['setup']('thistle')
for s in B['STAGES']:
    B['stage_' + s]()
    if s == 'load': paint()
    if s == 'rig': coat()
    if s == 'face': mouth_in(); lids()
stills(); print('[thistle] DONE', flush=True)
