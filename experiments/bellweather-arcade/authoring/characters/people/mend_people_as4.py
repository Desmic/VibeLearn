# (task AS4, 23 Dec 2026) Mends in the finished full models of the town's twelve, made in <who>.blend (whose raw source is no longer inside, so
# build_meshy_person.py cannot be run from its face stage) and exported again as its stage_export does. Rest shape, bones, weights, paint and the other shapes stay.
#   MF2-D2  the shut lids: the cheek and brow triangles are coarse, and came through the lid between its points; every point now lies in front of the skin round it
#   AS4-D5  gardener, weaver: points of the upper lip took part in the opening (a strip of skin across the mouth); which lip each belongs to now comes from the mesh (PM3's lipFlood)
#   AS4-D6  baker, weaver: the dark inside of the mouth came out through the cheek beside the corner; it lies behind the skin now, shut and open
#   AS4-R15 braid: the ear lobe followed the jaw
#   python lighter/slot.py ../mend_people_as4.py <who,...|all> [look]     (look: numbers only, nothing written)
# The files as they were: _scratch_review/as4/before-full/ (and git).
import bpy, os, sys, math, shutil, importlib.util
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..')); PUB = os.path.join(GAME, 'public', 'characters'); KEPT = os.path.normpath(os.path.join(GAME, '..', '..', '_scratch_review', 'as4', 'before-full'))
def module(p, n): s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
sys.dont_write_bytecode = True
B = module(os.path.join(HERE, 'build_meshy_person.py'), 'bmp'); L = module(os.path.join(HERE, 'lighter', 'lighter.py'), 'ltr')
a = sys.argv[sys.argv.index('--') + 1:]; WHO = L.TOWN if a[0] == 'all' else a[0].split(','); LOOK = 'look' in a
def log(*x): print('[mend]', *x, flush=True)
def get(d, k='co', n=3): return L.read(d, k, n).astype(float)


def mend(who):
    was = os.path.join(KEPT, who + '.blend'); bpy.ops.wm.open_mainfile(filepath=was if os.path.exists(was) else os.path.join(HERE, who + '.blend')); B.setup(who); P = B.P; N = who.capitalize(); lo = bpy.data.objects[N + 'Low']; rig = bpy.data.objects[N + 'Rig']; me = lo.data; nb = lo['nbody']; kb = me.shape_keys.key_blocks
    co = get(kb[0].data); blink = get(kb['blink'].data); opn = get(kb['open'].data); C, R = B.LID['cols'], P.get('lidRows', B.LID['rows']); G = (C + 1) * (R + 1); nm = get(me.corner_normals, 'vector'); vi = L.read(me.loops, 'vertex_index', 1, 'i')
    me.calc_loop_triangles(); tv = L.read(me.loop_triangles, 'vertices', 3, 'i'); body = tv[(tv < nb).all(1)]; bvh = BVHTree.FromPolygons([tuple(v) for v in co], [tuple(t) for t in body])
    exR, exL, ez, hw, hh = P['eyes']; cx, m0, k, mw = B.mouth_line(); line = lambda x: m0 + k * (x - cx) ** 2
    x, y, z = co.T; fy = y[:nb][(np.abs(x[:nb] - (exR + exL) / 2) < .01) & (np.abs(z[:nb] - ez) < .01)].min()
    co1, blink1, opn1 = co.copy(), blink.copy(), opn.copy(); lidn = {}
    # ── lids
    for s in range(2):
        q = np.arange(nb + s * G, nb + (s + 1) * G); g = blink[q].reshape(C + 1, R + 1, 3); X, Z = g[..., 0], g[..., 2]; ex = (exR, exL)[s]
        gx, gz = np.meshgrid(np.linspace(ex - hw * 1.35, ex + hw * 1.35, 61), np.linspace(ez - hh * 1.6, ez + hh * 1.6, 41), indexing='ij'); H = np.full(gx.shape, np.nan)
        for i in np.ndindex(gx.shape):
            h = bvh.ray_cast(Vector((gx[i], -1, gz[i])), Vector((0, 1, 0)), 2)[0]
            if h is not None: H[i] = h.y
        # a lock of hair before the eye is not the eye: a smooth surface through the points, twice, the second time without what stands off it
        A = lambda u, v: np.stack([np.ones_like(u), u, v, u * u, u * v, v * v, u ** 3], -1); U, V = (gx - ex) / hw, (gz - ez) / hh; ok = np.isfinite(H); med = np.nanmedian(H)
        ok &= np.abs(H - med) < .02
        for _ in range(4): c = np.linalg.lstsq(A(U[ok], V[ok]), H[ok], rcond=None)[0]; F = A(U, V) @ c; ok = np.isfinite(H) & (H - F > (-.003 if who == 'seagreen' else -.009)) & (H - F < .006)
        S = np.where(ok, H, F); fx, fz = gx[:, 0], gz[0]
        def skin(u, v):   # the skin's depth at x, z
            i = np.clip((u - fx[0]) / (fx[1] - fx[0]), 0, len(fx) - 1.001); j = np.clip((v - fz[0]) / (fz[1] - fz[0]), 0, len(fz) - 1.001); i0, j0 = i.astype(int), j.astype(int); i, j = i - i0, j - j0
            return (S[i0, j0] * (1 - i) + S[i0 + 1, j0] * i) * (1 - j) + (S[i0, j0 + 1] * (1 - i) + S[i0 + 1, j0 + 1] * i) * j
        want = skin(X, Z); hair = g[..., 1] < want - .0045; Y = np.where(hair, want - .0016, g[..., 1])
        for _ in range(5): T = Y.copy(); T[1:-1] = (Y[:-2] + 2 * Y[1:-1] + Y[2:]) / 4; T[:, 1:-1] = (T[:, :-2] + 2 * T[:, 1:-1] + T[:, 2:]) / 4; Y = T
        mid4 = lambda A_, p, q: A_[:-1, :-1] * (1 - p) * (1 - q) + A_[1:, :-1] * p * (1 - q) + A_[:-1, 1:] * (1 - p) * q + A_[1:, 1:] * p * q
        spots = [(p / 4, q / 4) for p in range(5) for q in range(5)]; need = {t: skin(mid4(X, *t), mid4(Z, *t)) - .0012 for t in spots}; came = np.mean([(mid4(g[..., 1], *t) > need[t] + .0012).mean() for t in spots])
        for _ in range(60):   # wherever the skin stands before the lid, the lid's points round that spot come forward, no more than needed
            D = np.zeros_like(Y)
            for (p_, q_), n_ in need.items():
                d = np.maximum(mid4(Y, p_, q_) - n_, 0)
                for a_, b_, w_ in ((0, 0, (1 - p_) * (1 - q_)), (1, 0, p_ * (1 - q_)), (0, 1, (1 - p_) * q_), (1, 1, p_ * q_)): v_ = D[a_:a_ + C, b_:b_ + R]; np.maximum(v_, d * w_, out=v_)
            Y = Y - D * 1.2
            if D.max() < 2e-5: break
        left_ = np.mean([(mid4(Y, *t) > need[t] + .0012).mean() for t in spots])
        g2 = g.copy(); g2[..., 1] = Y; blink1[q] = g2.reshape(-1, 3)
        b0 = co[q].reshape(C + 1, R + 1, 3); far = hair & (b0[..., 1] < Y - .0045); b1 = b0.copy(); b1[..., 1] = np.where(far, Y, b0[..., 1]); co1[q] = b1.reshape(-1, 3)
        du = np.gradient(g2, axis=0); dv = np.gradient(g2, axis=1); n = np.cross(du, dv); n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-12); n[n[..., 1] > 0] *= -1; lidn[s] = (q, n.reshape(-1, 3))
        log(who, 'lid', 'RL'[s], 'moved forward by at most', round(float((g[..., 1] - Y).max() * 1000), 2), 'mm, back', round(float((Y - g[..., 1]).max() * 1000), 2), '; share of the lid the skin came through', round(float(came), 3), 'now', round(float(left_), 3), '; on hair at rest', int(far.sum()))
    opn1[:] += co1 - co; delta = {n_.name: get(n_.data) - co for n_ in kb[1:]}
    # ── the lips
    if P['slit']:
        do = opn - co; seeds = []; Rg = []; hd = np.abs(x - cx) < mw * .95
        for t in body:
            if hd[t].all() and (np.abs(z[t] - line(x[t])) < .02).all() and (y[t] < fy + .035).all(): Rg.append(tuple(t))
        E = {}
        for i, t in enumerate(Rg):
            for q in range(3): E.setdefault(frozenset((t[q], t[(q + 1) % 3])), []).append(i)
        mid = np.array([co[list(t)].mean(0) for t in Rg]); dz = mid[:, 2] - line(mid[:, 0]); st = int(np.argmin(np.where(dz < -.005, np.abs(mid[:, 0] - cx) + np.abs(dz + .008), 9))); low = set(); todo = [st]
        while todo:
            i = todo.pop()
            if i in low: continue
            low.add(i); t = Rg[i]
            for q in range(3): todo += [j for j in E[frozenset((t[q], t[(q + 1) % 3]))] if j not in low]
        lip = np.zeros(len(co), int)
        for i, t in enumerate(Rg):
            if i not in low: lip[list(t)] = 1
        for i in low:
            for v in Rg[i]: lip[v] = lip[v] or 2
        leak = [i for i in range(len(Rg)) if i in low and dz[i] > .006]; mv = np.linalg.norm(do, axis=1)
        sm = B.smooth; jaw = (z > P['chin'] - .035) & (y < fy + .06) & (np.abs(x - cx) < .085); wj = sm(.08, .05, np.abs(x - cx)) * sm(P['chin'] - .04, P['chin'] - .01, z) * jaw
        if P.get('lipTaper'): nl = sm(.014, .004, np.abs(z - line(x))); wj = wj * (1 - nl * (1 - sm(mw * 1.08, mw * .4, np.abs(x - cx))))
        piv = np.array([cx, rig.data.bones['Head'].head_local.y, m0 + .012]); al = math.radians(10); rel = co - piv; rot = np.stack([rel[:, 0], rel[:, 1] * math.cos(al) - rel[:, 2] * math.sin(al), rel[:, 1] * math.sin(al) + rel[:, 2] * math.cos(al)], 1) + piv - co
        calm = (lip == 2) & (mv > .002); off = np.linalg.norm(rot * wj[:, None] - do, axis=1)
        wrongup = (lip == 1) & (mv > .0016); wronglow = (lip == 2) & (mv < .3 * np.linalg.norm(rot * wj[:, None], axis=1)) & (wj > .02)
        log(who, 'lips: triangles', len(Rg), 'under', len(low), 'that leaked over', len(leak), '; the script\'s own opening met within', round(float(np.median(off[calm]) * 1000), 3), 'mm; upper points that opened', int(wrongup.sum()), 'lower that did not', int(wronglow.sum()))
        if who in ('gardener', 'weaver', 'baker') and not leak: delta['open'][wrongup] = (0, 0, .0012); delta['open'][wronglow] = (rot * wj[:, None])[wronglow]
        # ── the dark inside
        mi = np.arange(nb + 2 * G, len(co)); 
        for sh, kk in ((0., None), (.55, 'open'), (1., 'open')):
            bv = bvh if kk is None else BVHTree.FromPolygons([tuple(v) for v in co + delta['open'] * sh], [tuple(t) for t in body]); n = 0
            for v in mi:
                p = co1[v] + delta['open'][v] * sh; h = bv.ray_cast(Vector((p[0], fy - .03, p[2])), Vector((0, 1, 0)), .3)[0]
                if h is not None and p[1] < h.y + .0025 and h.y - p[1] < .04:
                    n += 1; push = h.y + .0025 - p[1]
                    if kk is None: co1[v, 1] += push
                    else: delta['open'][v, 1] += push / sh
            log(who, 'dark of the mouth in front of the skin at open', sh, ':', n, 'of', len(mi))
    # ── the lobe
    mv = np.linalg.norm(delta['open'], axis=1); ear = (np.arange(len(co)) < nb) & (np.abs(x - cx) > .05) & (y > fy + .035) & (mv > 3e-4)
    log(who, 'points of the ear side that open:', int(ear.sum()))
    if who == 'braid': lob = (np.arange(len(co)) < nb) & ((np.abs(x - cx) > .03) & (y > fy + .035) | (np.abs(x - cx) > .05) & (y > fy + .03)) & (z > m0 - .03) & (mv > 1e-5); log(who, 'lobe held at', [tuple(np.round([x[i] - cx, y[i] - fy, z[i] - m0, mv[i]], 3).tolist()) for i in np.nonzero(lob)[0]]); delta['open'][lob] = 0
    if LOOK: return
    os.makedirs(KEPT, exist_ok=True)
    for p in (os.path.join(HERE, who + '.blend'), os.path.join(PUB, who + '.glb')):
        t = os.path.join(KEPT, os.path.basename(p))
        if not os.path.exists(t): shutil.copy2(p, t)
    delta['blink'] = np.zeros_like(co); delta['blink'][nb:nb + 2 * G] = (blink1 - co1)[nb:nb + 2 * G]
    for n_ in kb: n_.data.foreach_set('co', (co1 + (delta[n_.name] if n_.name in delta else 0)).astype('f').ravel()); n_.value = 0
    me.vertices.foreach_set('co', co1.astype('f').ravel()); me.update()
    vn = np.zeros_like(co)
    for q, n in lidn.values(): vn[q] = n
    islid = np.abs(vn).sum(1)[vi] > 0; nm[islid] = vn[vi[islid]]; me.normals_split_custom_set([tuple(v) for v in nm]); me.update()
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    out = os.path.join(PUB, who + '.glb'); ex = L.glb_json(out)['asset'].get('extras'); L.only(rig, lo)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False, export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False, export_yup=True, export_image_format='WEBP', export_image_quality=86,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10, export_tangents=False, export_extras=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    L.glb_patch(out, ex); bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, who + '.blend'), compress=True)
    import time; log('DONE', who, time.strftime('%H:%M'), os.path.getsize(out), 'bytes', len(me.polygons), 'triangles')


for w in WHO: mend(w)
