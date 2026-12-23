# (task AS4, 23 Dec 2026) The lighter copies of the town's people and the Warden: from each finished low model saved in its .blend
# (opened to read, never saved over) to public/characters/<who>-low.glb (a phone's near person: hands, face, every shape) and
# <who>-far.glb (a person in the distance: outline and bend). Same size, rest pose, bone names, cloth mask, UV or a new one (far).
#   python slot.py lighter.py <who>[,<who>...] [low|far|both] [key=value ...]     (values override SET below, for trying)
#
# How the shapes survive: Blender will not collapse a mesh that has shape keys, so each key's offsets go into a point attribute first, the keys are
# removed, the collapse interpolates the attributes with everything else it carries (weights, UV, cloth mask), and the keys are laid again
# from them. No nearest-point guess is made, so a lid never takes the offset of the face behind it. The lids themselves are left out of the collapse.
# The far copy has no shapes: its lids and the dark of the mouth are taken off, it is unwrapped anew and the full model's paint is laid on it (bake()).
import bpy, os, sys, json, math, re, struct
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__)); PEOPLE = os.path.dirname(HERE)
GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..')); PUB = os.path.join(GAME, 'public', 'characters')
TOWN = ['baker', 'gardener', 'tuner', 'weaver', 'kiter', 'child', 'twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails']
# keep: how readily each part gives way in the collapse (0 never, 1 like the cloth)
SET = {
    # colour, normal: the map's side; near: how much denser than the body's the face lies on the new map (the paint of an adult is only 3.5 texels a
    # centimetre at 1024, 52 across a face: halved evenly the faces blur first, so the face keeps the full density and the cloth gives it up)
    'town': {'low': {'tris': 7000, 'colour': 512, 'normal': 512, 'near': 3.2, 'hand': .35, 'head': 1.0, 'foot': .35, 'face': 0., 'web': 84},
             'far': {'tris': 2400, 'colour': 256, 'hand': .6, 'head': 1.0, 'foot': .5, 'face': .5, 'web': 84}},
    'cloud': {'low': {'tris': 7400, 'paint': .15}, 'far': {'tris': 2600, 'shell': .009, 'hair': 1000, 'hand': .2, 'foot': .15}},   # her curls (new_skin below)
    'weaver': {'low': {'tris': 8300, 'weld': .008}, 'far': {'face': .1, 'big': 3, 'shell': .009, 'hair': 1100, 'cut': .25}},
    'gardener': {'low': {'tris': 7000, 'weld': .010, 'near': 2.6}, 'far': {'tris': 2800, 'weld': .022}},   # the leaves of the garland: 800 loops
    'child': {'low': {'tris': 8000}, 'far': {'tris': 2600, 'face': .06, 'big': 3}},   # (AS4-R4: her grin had become a small crooked mouth)
    'baker': {'low': {'tris': 7200, 'hold': (-.105, -.05, 1.295, 1.37)}, 'far': {'tris': 2500, 'face': .1, 'big': 3}},   # (AS4-R11: her drop earring)
    'topknot': {'low': {'tris': 7400, 'paint': .15, 'soothe': (.0, .07, 1.702, 1.76)}, 'far': {}},   # (AS4-R12 his flowers; AS4-R10 a step of colour on his forehead)
    'elder': {'low': {'tris': 12700, 'foot': .1, 'edge': 0., 'round': 1, 'keep': (-.3, .3, .16, .86, .1), 'colour': 1024, 'normal': 1024, 'near': 1.6, 'head': .35}, 'far': {'tris': 3400, 'edge': .35, 'head': .8, 'keep': (-.16, .16, .58, .86, .3)}},
    'warden': {'low': {'tris': 14000, 'round': 1, 'edge': 0., 'hemto': .24, 'colour': 1024, 'normal': 1024, 'glint': 1024, 'near': 1.6, 'hand': .3, 'head': .3, 'face': 0., 'line': .02, 'hem': 0., 'web': 86, 'keep': (-.3, .3, .3, .75, .02)},
               'far': {'tris': 7200, 'edge': .35, 'own': 1, 'near': 1.6, 'colour': 512, 'glint': 256, 'hand': .35, 'head': .35, 'face': .02, 'line': .1, 'hem': .5, 'keep': (-.14, .14, .15, .72, .15)}},
}


def settings(who, kind, over):
    s = dict(SET['town'][kind]); s.update(SET.get(who, {}).get(kind, {})); s.update(over); return s


def log(*a): print('[lighter]', *a, flush=True)


def read(coll, field, k, dt='f'):
    a = np.empty(len(coll) * k, dt); coll.foreach_get(field, a); return a.reshape(-1, k) if k > 1 else a


def only(*objs):
    for x in bpy.data.objects: x.select_set(x in objs)
    bpy.context.view_layer.objects.active = objs[0]


def pixels(im):
    w, h = im.size; a = np.empty(w * h * 4, 'f'); im.pixels.foreach_get(a); return a.reshape(h, w, 4)


def picture(nm, a, data=False):
    h, w = a.shape[:2]; im = bpy.data.images.new(nm, w, h, alpha=False, float_buffer=False)
    if data: im.colorspace_settings.name = 'Non-Color'
    b = np.ones((h, w, 4), 'f'); b[..., :3] = a[..., :3]; im.pixels.foreach_set(b.ravel()); im.update(); im.pack(); return im


def shrink(a, n, normal=False):
    k = a.shape[0] // n
    if k > 1: a = a[:n * k, :n * k].reshape(n, k, n, k, -1).mean((1, 3))
    if normal:
        v = a[..., :3] * 2 - 1; v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-6); a = np.concatenate([v * .5 + .5, np.ones(a.shape[:2] + (1,), 'f')], 2)
    return a


def maps(mat):
    """{socket: image} of a material: Base Color, Normal, Emission Color"""
    nt = mat.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); out = {}
    for s in ('Base Color', 'Normal', 'Emission Color'):
        n = next((l.from_node for l in nt.links if l.to_node == b and l.to_socket.name == s), None)
        while n is not None and n.type != 'TEX_IMAGE': n = next((l.from_node for l in nt.links if l.to_node == n and l.from_node.type in ('TEX_IMAGE', 'NORMAL_MAP', 'SEPARATE_COLOR', 'MIX')), None)
        if n is not None: out[s] = n.image
    return b, out


def material(src, nm, pics):
    """a material of the source's kind (its numbers kept) with these pictures"""
    b0, _ = maps(src); mat = bpy.data.materials.new('tmp'); src.name = nm + '-full'; mat.name = nm; mat.use_nodes = True; nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0], o.inputs['Surface'])
    for s in ('Roughness', 'Metallic', 'Emission Strength', 'Emission Color'): b.inputs[s].default_value = b0.inputs[s].default_value
    for s, im in pics.items():
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = im
        if s == 'Normal': m = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0], m.inputs['Color']); nt.links.new(m.outputs[0], b.inputs['Normal'])
        else: nt.links.new(t.outputs[0], b.inputs[s])
    mat.use_backface_culling = src.use_backface_culling; return mat


def where_face(who, co):
    """the points of the face (the Warden's: his mask), by the sidecar's eyes and mouth"""
    inf = json.load(open(os.path.join(PUB, who + '.json'), encoding='utf-8')); x, z = co[:, 0], co[:, 2]; m = inf['mouth']
    if who == 'warden': return (np.abs(x - m[0]) < .05) & (z > m[1] - .045) & (z < m[1] + .13) & (co[:, 1] < -m[2] + .055)
    e = inf['eyes']; ez = (e['L'][1] + e['R'][1]) / 2; ex = (e['L'][0] + e['R'][0]) / 2; d = ez - m[1]; fr = (np.abs(x - ex) < .02) & (np.abs(z - ez) < .03) & (co[:, 1] < 0); fy = co[fr, 1].min() if fr.any() else -.08
    return (np.abs(x - ex) < .085) & (z > m[1] - d * (1.15 if who == 'weaver' else .75)) & (z < ez + d * (1.9 if who == 'gardener' else .75)) & (co[:, 1] < fy + (.085 if who == 'weaver' else .068))   # (.045 behind the nose was too little: the baker's outer eye corners lay beyond it and gave way; the gardener's forehead is painted, so hers goes up to the hair)


def limb_weights(o, rig, who, s, co, moved, lids, nbody):
    """how readily each point gives way: from the joints of our own rig"""
    B = rig.data.bones; w = np.ones(len(co)); x, z = co[:, 0], co[:, 2]
    names = {g.index: g.name for g in o.vertex_groups}; share = {k: np.zeros(len(co)) for k in ('hand', 'head', 'foot')}
    for v in o.data.vertices:
        for g in v.groups:
            n = names[g.group]
            if n.startswith(('Hand', 'Finger')): share['hand'][v.index] += g.weight
            elif n.startswith('Foot'): share['foot'][v.index] += g.weight
            elif n in ('Head', 'Jaw', 'EyeL', 'EyeR', 'LidL', 'LidR'): share['head'][v.index] += g.weight
    w = np.minimum(w, 1 - (1 - s['hand']) * np.clip(share['hand'] * 1.5, 0, 1)); w = np.minimum(w, 1 - (1 - s['head']) * share['head'])
    w = np.minimum(w, 1 - (1 - s.get('foot', 1)) * share['foot'])   # (few triangles to begin with: they went to spikes)
    face = where_face(who, co) & (share['head'] > .5)
    w = np.where(face, np.minimum(w, s['face']), w)
    if 'line' in s:   # the Warden's thin red lines are paint: where the cloth under them gives way they kink
        me = o.data; me.calc_loop_triangles(); uv = read(me.uv_layers[0].data, 'uv', 2); tl = read(me.loop_triangles, 'loops', 3, 'i'); tv = read(me.loop_triangles, 'vertices', 3, 'i'); pic = pixels(maps(me.materials[0])[1]['Base Color']); red = np.zeros(len(tl), bool)
        for a in range(7):   # any red inside a triangle keeps all three of its points: with the line's points alone the white beside it went and the red spread
            for b in range(7 - a): c = sample(pic, (uv[tl] * (np.array([a, b, 6 - a - b]) / 6)[None, :, None]).sum(1)); red |= c[:, 0] - np.maximum(c[:, 1], c[:, 2]) > .22
        near = np.zeros(len(co), bool); near[tv[red].ravel()] = True; log(who, 'points on the red lines', int(near.sum())); w = np.where(near & (share['head'] < .5), np.minimum(w, s['line']), w); w = np.where(z < z.min() + s.get('hemto', .02) * np.ptp(z), np.minimum(w, s['hem']), w)
    # a body that is coarse already (Meshy spends most of the triangles on the hair of some) gives way less than the hair
    else:
        o.data.calc_loop_triangles(); tv = read(o.data.loop_triangles, 'vertices', 3, 'i'); b = float((share['head'][tv].mean(1) < .5).mean()); c = .3 if b < .35 else .6 if b < .55 else 1.; w = np.where(share['head'] < .5, w * c, w if b < .4 else w * .5); log(who, 'body has', round(b, 2), 'of the triangles; its readiness', c)
    if 'keep' in s:   # a box (shares of his height, the front only unless `round`) where a fold tore open, and how much less it gives way
        a, b, c, d, q = s['keep']; h = np.ptp(z); k = (x > a * h) & (x < b * h) & (z > z.min() + c * h) & (z < z.min() + d * h) & ((co[:, 1] < 0) | bool(s.get('round'))); w = np.where(k, w * q, w); log(who, 'points kept where a fold tore', int(k.sum()))
    if 'hold' in s: a, b, c, d = s['hold']; k = (x > a) & (x < b) & (z > c) & (z < d); w = np.where(k, w * .05, w); log(who, 'points held', int(k.sum()))   # (metres)
    if 'paint' in s:   # flowers: strong paint, held with the shapes under it
        me = o.data; me.calc_loop_triangles(); uv = read(me.uv_layers[0].data, 'uv', 2); tl = read(me.loop_triangles, 'loops', 3, 'i'); tv = read(me.loop_triangles, 'vertices', 3, 'i'); c = sample(pixels(maps(me.materials[0])[1]['Base Color']), uv[tl].mean(1)); hot = ((c[:, 0] - c[:, 2] > .42) & ((c[:, 1] > .5) | (c[:, 0] - c[:, 1] > .45)) & (c[:, 0] > .6)); k = np.zeros(len(co), bool); k[tv[hot].ravel()] = True; w = np.where(k, np.minimum(w, s['paint']), w); log(who, 'points under strong paint', int(k.sum()))
    if 'edge' in s:   # (AS4-D2) cloth is thin: its open edges, and points with the cloth's other side close behind them, crossed or pulled apart in the collapse (black slits)
        me = o.data; me.calc_loop_triangles(); tv = read(me.loop_triangles, 'vertices', 3, 'i'); e = np.sort(np.concatenate([tv[:, [0, 1]], tv[:, [1, 2]], tv[:, [2, 0]]]), 1); u, n = np.unique(e, axis=0, return_counts=True); rim = np.zeros(len(co), bool); rim[u[n == 1].ravel()] = True
        bvh = BVHTree.FromPolygons([tuple(v) for v in co], [tuple(t) for t in tv]); nr = read(me.vertices, 'normal', 3); reach = s.get('thin', .012) * np.ptp(z); thin = np.zeros(len(co), bool)
        for i in range(len(co)):
            q = Vector(nr[i]); h = bvh.ray_cast(Vector(co[i]) - q * 5e-4, -q, reach); thin[i] = h[0] is not None
        body = (share['head'] < .5) & (share['hand'] < .5) & (share['foot'] < .5); log(who, 'open edges', int((rim & body).sum()), 'thin cloth', int((thin & body).sum()), 'of', int(body.sum())); w = np.where(body & (rim | thin), np.minimum(w, s['edge']), w)
    if lids is not None: w[lids] = 0
    return np.clip(w, 0, 1), face


def raster(me, uv, n, polys=None):
    """the map's texels covered by the mesh: row, column, loop triangle, its three shares"""
    I, J, T, W = [], [], [], []
    for t in me.loop_triangles:
        if polys is not None and not polys[t.polygon_index]: continue
        a, b, c = (uv[l] * n for l in t.loops); l2 = np.floor(np.minimum(np.minimum(a, b), c) - 1).astype(int).clip(0, n - 1); h2 = np.ceil(np.maximum(np.maximum(a, b), c) + 1).astype(int).clip(0, n - 1)
        X, Y = np.meshgrid(np.arange(l2[0], h2[0] + 1), np.arange(l2[1], h2[1] + 1)); px, py = X + .5, Y + .5; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-9: continue
        w0 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den; w1 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den; w2 = 1 - w0 - w1; k = (w0 >= -.001) & (w1 >= -.001) & (w2 >= -.001)
        if k.any(): I.append(Y[k]); J.append(X[k]); T.append(np.full(k.sum(), t.index)); W.append(np.stack([w0, w1, w2], -1)[k])
    return np.concatenate(I), np.concatenate(J), np.concatenate(T), np.concatenate(W)


def sample(a, uv):
    H, W = a.shape[:2]; x = np.clip(uv[:, 0] % 1 * W - .5, 0, W - 1.001); y = np.clip(uv[:, 1] % 1 * H - .5, 0, H - 1.001); x0, y0 = x.astype(int), y.astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]
    return (a[y0, x0, :3] * (1 - fx) + a[y0, x0 + 1, :3] * fx) * (1 - fy) + (a[y0 + 1, x0, :3] * (1 - fx) + a[y0 + 1, x0 + 1, :3] * fx) * fy


def settle(i, j, col, size, up, normal=False):
    """texels painted at up times the size, brought down to it, and spread past the islands' edges (the smaller mips blend neighbours in)"""
    n = size * up; img = np.zeros((n, n, 3)); hit = np.zeros((n, n)); img[i, j] = col; hit[i, j] = 1
    S = img.reshape(size, up, size, up, 3).sum((1, 3)); M = hit.reshape(size, up, size, up).sum((1, 3)); S /= np.maximum(M, 1)[..., None]; ok = M > 0
    for _ in range(size):
        if ok.all(): break
        A = np.zeros_like(S); K = np.zeros_like(M)
        for d in ((0, 1), (0, -1), (1, 0), (-1, 0)): r = np.roll(ok, d, (0, 1)); A += np.roll(S, d, (0, 1)) * r[..., None]; K += r
        new = ~ok & (K > 0); S[new] = A[new] / K[new][:, None]; ok |= new
    return shrink(np.dstack([S, np.ones(S.shape[:2])]).astype('f'), size, normal)


def repack(o, faceV, near, want, soothe=None):
    """the near copy's map laid out anew: Meshy's own islands, none turned (the normal map's directions hold), the face's `near` times larger than the rest.
    want: {key: (picture, side, is it a normal map)}"""
    me = o.data; me.calc_loop_triangles(); old = read(me.uv_layers[0].data, 'uv', 2).copy(); L = [list(p.loop_indices) for p in me.polygons]; V = [list(p.vertices) for p in me.polygons]
    par = list(range(len(L)))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    seen = {}; isf = np.array([all(faceV[v] for v in vs) for vs in V])   # the face is cut out of whatever island it lies on: an eye on a large island stayed small
    for f in range(len(L)):
        for q in range(len(L[f])):
            a, b = q, (q + 1) % len(L[f]); va, vb = V[f][a], V[f][b]; ka, kb = tuple(np.round(old[L[f][a]], 5)), tuple(np.round(old[L[f][b]], 5)); k = (isf[f],) + ((va, ka, vb, kb) if va < vb else (vb, kb, va, ka))
            if k in seen: x, y = find(seen[k]), find(f); par[x] = y
            else: seen[k] = f
    ch = np.array([find(f) for f in range(len(L))]); ids, ch = np.unique(ch, return_inverse=True)
    def area(f): u = old[L[f]]; return abs(sum(u[q - 1][0] * u[q][1] - u[q][0] * u[q - 1][1] for q in range(len(u)))) / 2
    A = np.array([area(f) for f in range(len(L))]); cA = np.bincount(ch, A); fA = np.bincount(ch, A * np.array([all(faceV[v] for v in vs) for vs in V])); eye = np.bincount(ch, read(me.polygons, 'material_index', 1, 'i') > 0) > 0; flat = (cA < 1e-9) | eye   # (the elder's eyes have a picture of their own: left as they are)
    up2 = ((fA > .02 * fA.sum()) | (fA > .4 * cA)) & ~flat   # (every island with a real part of the face: one eye stayed sharp and the other blurred)
    while cA[up2].sum() > .12 * cA.sum() and up2.sum() > 1: up2[np.nonzero(up2)[0][np.argmin(fA[up2] / cA[up2])]] = False
    share = cA[up2].sum() / cA.sum(); log('islands', len(ids), 'of no area', int(flat.sum()), '; face islands', int(up2.sum()), 'with', round(float(share), 3), 'of the map')
    lp = np.concatenate([np.full(len(l), c) for l, c in zip(L, ch)]); li = np.concatenate(L); loopch = np.empty(len(old), int); loopch[li] = lp
    pre = old.copy(); k = up2[loopch]; cen = np.stack([np.bincount(loopch, old[:, q]) / np.bincount(loopch) for q in (0, 1)], 1); pre[k] = (old[k] - cen[loopch[k]]) * near + cen[loopch[k]]
    nl = me.uv_layers.new(name='New'); me.uv_layers.active = nl; nl.data.foreach_set('uv', pre.astype('f').ravel()); solid = ~flat[ch]
    me.polygons.foreach_set('select', solid); me.vertices.foreach_set('select', np.isin(np.arange(len(me.vertices)), [v for f in np.nonzero(solid)[0] for v in V[f]])); only(o); bpy.context.scene.tool_settings.use_uv_select_sync = True
    bpy.context.scene.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.pack_islands(rotate=False, scale=True, margin_method='FRACTION', margin=.004, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data; new = read(me.uv_layers['New'].data, 'uv', 2).copy()
    # each island's move, as a scale and a shift; the islands of no area (a lid is one point of the paint) take the move of the island they lie in
    sc = np.ones(len(ids)); sh = np.zeros((len(ids), 2))
    for c in np.nonzero(~flat)[0]:
        q = loopch == c; o0, n0 = old[q], new[q]; d = np.ptp(o0, axis=0); x = int(np.argmax(d)); sc[c] = np.ptp(n0[:, x]) / d[x]; sh[c] = n0.mean(0) - o0.mean(0) * sc[c]
        assert np.abs(o0 * sc[c] + sh[c] - n0).max() < 2e-3, 'an island was turned'
    me.calc_loop_triangles(); tp = read(me.loop_triangles, 'polygon_index', 1, 'i'); R = 1024; i, j, t, w = raster(me, old, R, solid); own = np.full((R, R), -1); own[i, j] = ch[tp[t]]
    # the lids and the dark of the mouth are each one point of the paint: a patch of its own for each, in a strip kept free along the top
    new[:, 1] *= .97; new[eye[loopch]] = old[eye[loopch]]; dots = np.nonzero(flat & ~eye)[0]; spots = []
    for q, c in enumerate(dots): u = ((q + .5) / max(len(dots), 12), .985); spots.append((u, old[loopch == c].mean(0))); new[loopch == c] = u
    me.uv_layers['New'].data.foreach_set('uv', new.astype('f').ravel()); log('scale of the islands: face', np.round(sc[up2], 2)[:6], 'rest', round(float(np.median(sc[~up2 & ~flat])), 3)); out = {}
    tl = read(me.loop_triangles, 'loops', 3, 'i')
    for key, (pic, size, isn) in want.items():
        up = 4 if size <= 512 else 2; i, j, t, w = raster(me, new, size * up, solid); col = sample(pic, (w[:, :, None] * old[tl[t]]).sum(1))
        if soothe and not isn:   # a step of colour where two islands of the paint meet: each point of the skin there takes the mean of the skin round it, by place and not by map
            from mathutils.kdtree import KDTree
            tv = read(me.loop_triangles, 'vertices', 3, 'i'); pt = (w[:, :, None] * read(me.vertices, 'co', 3)[tv[t]]).sum(1); a, b, c, d = soothe; m = np.nonzero((pt[:, 0] > a - .012) & (pt[:, 0] < b + .012) & (pt[:, 2] > c - .004) & (pt[:, 2] < d + .012) & (pt[:, 1] < 0) & (col.max(1) > .45))[0]; q = m[::max(1, len(m) // 6000)]; tree = KDTree(len(q))
            for z_, p_ in enumerate(q): tree.insert(pt[p_], z_)
            tree.balance(); src_ = col[q].copy(); log('skin soothed:', len(m), 'texels')
            for p_ in m:
                h_ = tree.find_range(pt[p_], .012)
                if len(h_) > 4: g_ = np.array([np.exp(-(e_[2] / .006) ** 2) for e_ in h_]); mean_ = (src_[[e_[1] for e_ in h_]] * g_[:, None]).sum(0) / g_.sum(); f_ = np.clip(min(pt[p_][0] - a + .012, b + .012 - pt[p_][0], pt[p_][2] - c + .004, d + .012 - pt[p_][2]) / .006, 0, 1); col[p_] += (mean_ - col[p_]) * f_
        out[key] = settle(i, j, col, size, up, isn)
        for (ux, uy), src_uv in spots:
            e = 1.5 / pic.shape[0]; v = np.median(np.concatenate([sample(pic, np.array([src_uv + np.array((dx, dy)) * e])) for dx in (-1, 0, 1) for dy in (-1, 0, 1)]), 0); x, y = int(ux * size), int(uy * size); h = max(4, int(size * .012)); out[key][max(0, y - h):y + h + 1, max(0, x - h * 2):x + h * 2 + 1, :3] = (.5, .5, 1) if isn else v
    me.uv_layers.remove(me.uv_layers[0]); me.uv_layers[0].name = 'UVMap'; return out


def bake(lo, src, sources, size, up=2):
    """the full model's pictures laid on the far copy's own unwrap. sources: {key: [picture per material of src]}; for each texel of the new map the point
    on the far copy, then the full surface met going inward from just outside it (never a neighbour's inside, never the layer below)"""
    me, sm = lo.data, src.data; sv = read(sm.vertices, 'co', 3).astype(float); sm.calc_loop_triangles(); st = read(sm.loop_triangles, 'vertices', 3, 'i'); sl = read(sm.loop_triangles, 'loops', 3, 'i'); smat = read(sm.loop_triangles, 'material_index', 1, 'i')
    suv = read(sm.uv_layers[0].data, 'uv', 2); bvh = BVHTree.FromPolygons([tuple(v) for v in sv], [tuple(t) for t in st]); me.calc_loop_triangles(); tv = read(me.loop_triangles, 'vertices', 3, 'i')
    v = read(me.vertices, 'co', 3).astype(float); vn = read(me.vertices, 'normal', 3).astype(float); ii, jj, t, w = raster(me, read(me.uv_layers.active.data, 'uv', 2), size * up); pos = (w[:, :, None] * v[tv[t]]).sum(1); nor = (w[:, :, None] * vn[tv[t]]).sum(1)
    tri = np.zeros(len(ii), int); bar = np.zeros((len(ii), 3)); miss = 0; reach = .014 * sv[:, 2].max() / 1.7
    for q in range(len(ii)):
        p = Vector(pos[q]); d = Vector(nor[q]).normalized(); o = p + d * reach; k = None; left = reach * 2.4
        for _ in range(4):
            h, hn, idx, dist = bvh.ray_cast(o, -d, left)
            if h is None: break
            if hn.dot(d) > .15: k = (h, idx); break
            left -= dist + 1e-5; o = h - d * 1e-5
            if left <= 0: break
        # where the copy has sunk under the full surface the ray began below it and met the layer beneath (the skirt under the apron): look outward too, the nearer wins
        h, hn, idx, dist = bvh.ray_cast(p, d, reach * 3)
        if h is not None and hn.dot(d) > .15 and (k is None or dist < (k[0] - p).length): k = (h, idx)
        if k is None: h, hn, idx, dist = bvh.find_nearest(p); k = (h, idx); miss += 1
        A, B, C = sv[st[k[1]]]; e0, e1, e2 = B - A, C - A, np.array(k[0]) - A; d00, d01, d11, d20, d21 = e0 @ e0, e0 @ e1, e1 @ e1, e2 @ e0, e2 @ e1; dn = d00 * d11 - d01 * d01 or 1e-18
        b1 = (d11 * d20 - d01 * d21) / dn; b2 = (d00 * d21 - d01 * d20) / dn; tri[q] = k[1]; bar[q] = np.clip((1 - b1 - b2, b1, b2), 0, 1)
    log('baked', len(ii), 'texels of', (size * up) ** 2, '; nearest used for', miss); suvq = (bar[:, :, None] * suv[sl[tri]]).sum(1); out = {}
    for key, pics in sources.items():
        col = np.zeros((len(ii), 3))
        for mi, a in enumerate(pics):
            sel = smat[tri] == mi
            if a is not None and sel.any(): col[sel] = sample(a, suvq[sel])
        out[key] = settle(ii, jj, col, size, up)
    return out


def new_skin(o, src, who, s, w):
    """curls (cloud, weaver) and a net (gardener) are joined in hundreds of loops that no collapse can take away (every loop stays, and the rest of the
    body goes instead): for the distance that part is taken off, closed at the cut, made one skin, and that is collapsed. Weights and the cloth mask come
    from the nearest place on the full surface, the paint with the rest in bake(). Returns what is left of w, and the new part"""
    import bmesh
    me = o.data; names = {g.index: g.name for g in o.vertex_groups}; hd = np.zeros(len(me.vertices)); hn = np.zeros(len(me.vertices))
    for v in me.vertices:
        for g in v.groups:
            if names[g.group] in ('Head', 'Jaw'): hd[v.index] += g.weight
            elif names[g.group].startswith(('Hand', 'Finger')): hn[v.index] += g.weight
    part = (hd < .5) & (hn < .5) if s.get('skin') == 'body' else hd > s.get('cut', .97)
    keep = part.copy(); e = read(me.edges, 'vertices', 2, 'i')
    for _ in range(2): a = keep[e].any(1); keep[e[a].ravel()] = True   # (the two overlap at the cut)
    h = o.copy(); h.data = me.copy(); bpy.context.scene.collection.objects.link(h)
    for q, gone in ((o, part), (h, ~keep)):
        bm = bmesh.new(); bm.from_mesh(q.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if gone[v.index]], context='VERTS')
        if q is h: bmesh.ops.holes_fill(bm, edges=[x for x in bm.edges if x.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.to_mesh(q.data); bm.free()
    col = o.data.color_attributes[0] if o.data.color_attributes else None; only(h); h.data.remesh_voxel_size = s['shell']; h.data.remesh_voxel_adaptivity = 0; bpy.ops.object.voxel_remesh()
    h.data.calc_loop_triangles(); n = len(h.data.loop_triangles); m = h.modifiers.new('dec', 'DECIMATE'); m.ratio = min(1, s['hair'] / n); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='dec'); hm = h.data
    for g in list(h.vertex_groups): h.vertex_groups.remove(g)
    sm = src.data; sm.calc_loop_triangles(); sv = read(sm.vertices, 'co', 3).astype(float); st = read(sm.loop_triangles, 'vertices', 3, 'i'); bvh = BVHTree.FromPolygons([tuple(v) for v in sv], [tuple(t) for t in st]); sg = {g.index: g.name for g in src.vertex_groups}; sw = [[(sg[g.group], g.weight) for g in v.groups] for v in sm.vertices]; mask = np.zeros((len(hm.vertices), 4), 'f'); mask[:, 3] = 1; sc = None
    if col: c0 = sm.color_attributes[0]; sc = np.zeros((len(sm.vertices), 4), 'f'); cv = read(c0.data, 'color', 4); sc[:] = cv if c0.domain == 'POINT' else 0; sc[read(sm.loops, 'vertex_index', 1, 'i')] = cv if c0.domain == 'CORNER' else sc[read(sm.loops, 'vertex_index', 1, 'i')]
    lay = {}
    for v in hm.vertices:
        t = st[bvh.find_nearest(v.co)[2]]; d = 1 / (np.linalg.norm(sv[t] - np.array(v.co), axis=1) + 1e-5); d /= d.sum()
        for q, k in zip(t, d):
            for nm, x in sw[q]: lay.setdefault(nm, {}); lay[nm][v.index] = lay[nm].get(v.index, 0) + x * k
            if sc is not None: mask[v.index, :3] += sc[q, :3] * k
    for nm, d in lay.items():
        g = h.vertex_groups.new(name=nm)
        for v, x in d.items(): g.add([v], float(x), 'REPLACE')
    if 'n0' in hm.attributes: hm.attributes.remove(hm.attributes['n0'])
    hm.attributes.new('n0', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', read(hm.vertices, 'normal', 3).ravel())
    for c in list(hm.color_attributes): hm.color_attributes.remove(c)
    if col: c = hm.color_attributes.new(col.name, col.data_type, col.domain); c.data.foreach_set('color', (mask if col.domain == 'POINT' else mask[read(hm.loops, 'vertex_index', 1, 'i')]).ravel())
    if not hm.uv_layers: hm.uv_layers.new(name=o.data.uv_layers[0].name)
    if not hm.materials: hm.materials.append(o.data.materials[0])
    log(who, 'a new skin over', int(keep.sum()), 'points:', n, '->', len(hm.polygons)); return w[~part], h


def make(who, kind, over):
    f = os.path.join(PEOPLE, '..', 'warden', 'warden.blend') if who == 'warden' else os.path.join(PEOPLE, who + '.blend')
    bpy.ops.wm.open_mainfile(filepath=os.path.normpath(f)); N = who.capitalize(); o = bpy.data.objects[N + 'Low']; rig = bpy.data.objects[N + 'Rig']; s = settings(who, kind, over); far = kind == 'far'
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    me = o.data; me.calc_loop_triangles(); n0 = len(me.loop_triangles); keys = {}
    if me.shape_keys:
        kb = me.shape_keys.key_blocks; base = read(kb[0].data, 'co', 3)
        for k in kb[1:]: keys[k.name] = read(k.data, 'co', 3) - base
    else: base = read(me.vertices, 'co', 3)
    # each point's normal as the full copy is lit (the normal map is painted for it)
    cn = read(me.corner_normals, 'vector', 3); vi = read(me.loops, 'vertex_index', 1, 'i'); nrm = np.zeros((len(base), 3)); np.add.at(nrm, vi, cn); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
    moved = np.zeros(len(base), bool)
    for k in ('smile', 'press', 'browUp', 'browSad'):
        if k in keys: moved |= np.linalg.norm(keys[k], axis=1) > 2e-4
    lids = np.linalg.norm(keys['blink'], axis=1) > 1e-6 if 'blink' in keys else None
    nbody = o.get('nbody', len(base))
    only(o)
    if keys: bpy.ops.object.shape_key_remove(all=True)
    me.vertices.foreach_set('co', base.ravel()); me.update()
    for m in list(o.modifiers): o.modifiers.remove(m)
    src = o.copy(); src.data = me.copy(); src.name = 'Full'; bpy.context.scene.collection.objects.link(src)   # the full surface, for the far copy's paint
    w, face = limb_weights(o, rig, who, s, base, moved, lids, nbody)
    if not far:
        # the parts just behind the lids (the painted eye) and what a feeling moves stay fine
        w = np.where(moved & face, np.minimum(w, s['face']), w)
    for nm, a in [('n0', nrm)] + ([] if far else [('k_' + k, d) for k, d in keys.items()]):
        me.attributes.new(nm, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', a.astype('f').ravel())
    if far and nbody < len(base):   # the folded lids and the dark of the mouth: nothing of them can be seen from there
        import bmesh
        for q in (o, src):
            bm = bmesh.new(); bm.from_mesh(q.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index >= nbody], context='VERTS'); bm.to_mesh(q.data); bm.free()
        w = w[:nbody]
    if s.get('weld'):   # points closer than this become one: it closes the small loops between curls and leaves, which no collapse can (the weaver's hair, the gardener's garland)
        import bmesh
        names = {g.index: g.name for g in o.vertex_groups}; hd = np.array([sum(g.weight for g in v.groups if names[g.group] in ('Head', 'Jaw')) for v in me.vertices]); main = [names[max(v.groups, key=lambda g: g.weight).group] if v.groups else '' for v in me.vertices]
        zone = (hd > .5 if who == 'weaver' else np.array([m.startswith(('UpperLeg', 'LowerLeg', 'Cloth', 'Hips', 'Spine', 'Chest', 'UpperArmL')) for m in main])) & ~face[:len(w)] & (np.arange(len(w)) < nbody)
        me.attributes.new('w0', 'FLOAT', 'POINT').data.foreach_set('value', w.astype('f')); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.remove_doubles(bm, verts=[v for v in bm.verts if zone[v.index]], dist=s['weld']); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=1e-5)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); bm.to_mesh(me); bm.free(); me.validate(); w = read(me.attributes['w0'].data, 'value', 1).astype(float); me.attributes.remove(me.attributes['w0']); me.calc_loop_triangles(); log(who, 'welded: triangles left', len(me.loop_triangles))
    shell = None
    if s.get('shell'): w, shell = new_skin(o, src, who, s, w)
    goal = s['tris'] - (len(shell.data.polygons) if shell else 0); vg = o.vertex_groups.new(name='dec'); r = np.round(w, 2)
    for v in np.unique(r):
        if v > 0: vg.add(np.nonzero(r == v)[0].tolist(), float(v), 'REPLACE')
    for _ in range(3):
        me.calc_loop_triangles(); n1 = len(me.loop_triangles)
        if n1 <= goal * 1.01: break
        m = o.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = goal / n1; m.vertex_group = 'dec'; m.vertex_group_factor = 1.0; m.use_collapse_triangulate = True; only(o); bpy.ops.object.modifier_apply(modifier='dec')
    o.vertex_groups.remove(o.vertex_groups['dec'])
    if shell: only(o, shell); bpy.ops.object.join()
    me = o.data
    # what the collapse carried: normals, then the shapes
    nn = read(me.attributes['n0'].data, 'vector', 3); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
    laid = {k: read(me.attributes['k_' + k].data, 'vector', 3) for k in keys} if not far else {}
    for a in ['n0'] + ['k_' + k for k in laid]: me.attributes.remove(me.attributes[a])
    if me.validate(verbose=False): log(who, 'mesh corrected by validate')
    # four weights a point at most, summing to one
    only(o); bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4); bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
    # pictures
    tag = '-far' if far else '-low'; mats = list(me.materials)
    if far and not s.get('own'):
        nuv = me.uv_layers.new(name='Far'); me.uv_layers.active = nuv; only(o); T = bpy.context.scene.tool_settings; T.mesh_select_mode = (False, False, True); fv = where_face(who, read(me.vertices, 'co', 3)); fp = np.array([all(fv[v] for v in p.vertices) for p in me.polygons])
        for part in (fp, ~fp):   # the face unwrapped by itself and laid twice as large: the eyes are what is looked for, even from afar
            me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool)); me.edges.foreach_set('select', np.zeros(len(me.edges), bool)); me.polygons.foreach_set('select', part); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(angle_limit=math.radians(s.get('angle', 60)), island_margin=.0, area_weight=.3, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
        T.use_uv_select_sync = True; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT'); me = o.data
        d = me.uv_layers.active.data; q = read(d, 'uv', 2); q[np.repeat(fp, [len(p.vertices) for p in me.polygons])] *= s.get('big', 2); d.foreach_set('uv', q.ravel()); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=s.get('gap', .002), shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); me = o.data
        inf = {'Base Color': [], 'Emission Color': []}
        for m in mats:
            p = maps(m)[1]
            for k in inf: inf[k].append(pixels(p[k]) if k in p else None)
        inf = {k: v for k, v in inf.items() if any(x is not None for x in v)}
        got = bake(o, src, inf, s['colour']); pics = {'Base Color': picture(N + 'Colour' + tag, got['Base Color'])}
        if 'Emission Color' in got: pics['Emission Color'] = picture(N + 'Glint' + tag, shrink(np.dstack([got['Emission Color'][..., :3], np.ones(got['Emission Color'].shape[:2])]), s['glint']))
        me.uv_layers.remove(me.uv_layers[0]); me.uv_layers[0].name = 'UVMap'
        new = [material(mats[0], N, pics)]
        for p in me.polygons: p.material_index = 0
    else:
        new = []
        body = {k: v for k, v in maps(mats[0])[1].items() if not (far and k == 'Normal')}; sides = {'Base Color': 'colour', 'Normal': 'normal', 'Emission Color': 'glint'}; got = {}
        if s.get('near', 1) != 1: got = repack(o, where_face(who, read(me.vertices, 'co', 3)), s['near'], {k: (pixels(im), s[sides[k]], k == 'Normal') for k, im in body.items()}, s.get('soothe')); me = o.data
        for m in mats:
            nm = m.name; p = {k: v for k, v in maps(m)[1].items() if not (far and k == 'Normal')}; pics = {}
            if nm.endswith('Eyes'): pics = {k: im for k, im in p.items()}
            else:
                for k, im in p.items(): pics[k] = picture({'Base Color': N + 'Colour', 'Normal': N + 'Normal', 'Emission Color': N + 'Glint'}[k] + tag, got[k] if k in got else shrink(pixels(im), s[sides[k]], k == 'Normal'), k == 'Normal')
            new.append(material(m, nm, pics))
    mi = read(me.polygons, 'material_index', 1, 'i'); me.materials.clear()   # (clearing the slots sets every face to the first)
    for m in new: me.materials.append(m)
    me.polygons.foreach_set('material_index', np.minimum(mi, len(new) - 1).astype('i'))
    if far or who == 'warden':
        # cloth: the wide faces decide (a carried normal from a lost fold leans sideways and shades a whole panel dark); head and hands keep the carried ones,
        # and so does the low Warden wherever the two nearly agree: his normal map is painted for them, and new ones gave his robe's foot pale patches (AS4-R1)
        an = np.zeros((len(me.vertices), 3)); part = np.zeros(len(me.vertices)); tot = np.full(len(me.vertices), 1e-12); gn = {g.index: g.name for g in o.vertex_groups}
        for p in me.polygons:
            for v in p.vertices: an[v] += np.array(p.normal) * p.area; tot[v] += p.area
        for v in me.vertices: part[v.index] = sum(g.weight for g in v.groups if gn[g.group].startswith(('Hand', 'Finger', 'Head', 'Jaw')))
        ln = np.linalg.norm(an, axis=1); use = (part < .5) & (ln > .6 * tot) & (far | (((an * nn).sum(1) < .9 * ln) & (read(me.vertices, 'co', 3)[:, 2] > (s.get('hemto', 0) + .02) * max(v.co.z for v in me.vertices)))); nn[use] = an[use] / ln[use][:, None]
    me.shade_smooth(); me.normals_split_custom_set_from_vertices([tuple(v) for v in nn])
    co = read(me.vertices, 'co', 3)
    if laid:
        o.shape_key_add(name='Basis', from_mix=False)
        for k, d in laid.items(): kb = o.shape_key_add(name=k, from_mix=False); kb.data.foreach_set('co', (co + d).ravel()); kb.value = 0
    m = o.modifiers.new('Armature', 'ARMATURE'); m.object = rig
    out = os.path.join(PUB, who + tag + '.glb'); only(rig, o); mask = bool(me.color_attributes)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False, export_skins=True, export_animations=False, export_morph=bool(laid), export_morph_normal=False,
        export_yup=True, export_image_format='WEBP', export_image_quality=s['web'], export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10, export_tangents=False, export_extras=False,
        **({'export_vertex_color': 'ACTIVE', 'export_all_vertex_colors': False} if mask else {}))
    # Meshy's record goes with every file made from its models; the two made on Tencent HY 3D say where theirs is
    j = glb_json(os.path.join(PUB, who + '.glb')); ex = j['asset'].get('extras'); ex = dict(ex) if isinstance(ex, dict) else {}
    ex['source'] = (ex['source'] + '; lighter copy' if ex.get('source') else 'Generated on Tencent HY 3D Global; record in authoring/characters/ai/%s/README.txt; lighter copy' % ('warden' if who == 'warden' else 'people')) + ' made in authoring/characters/people/lighter/lighter.py'
    glb_patch(out, ex); me.calc_loop_triangles()
    log('DONE', who, kind, n0, '->', len(me.loop_triangles), 'tris;', len(co), 'points; face', int(face.sum()), 'of the full; lids', int(lids.sum()) if lids is not None else 0, ';', os.path.getsize(out), 'bytes; settings', json.dumps(s))


def glb_json(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n])


def glb_patch(path, extras):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
    j['asset']['extras'] = extras; js = json.dumps(j, separators=(',', ':')).encode('utf-8'); js += b' ' * ((4 - len(js) % 4) % 4)
    with open(path, 'wb') as f: f.write(b[:8] + struct.pack('<I', 20 + len(js) + len(rest)) + struct.pack('<I', len(js)) + b'JSON' + js + rest)


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; who = TOWN + ['elder', 'warden'] if a[0] == 'all' else a[0].split(','); kinds = ['low', 'far'] if len(a) < 2 or a[1] == 'both' else [a[1]]
    over = {k: float(v) if '.' in v else int(v) for k, v in (x.split('=') for x in a[2:])}
    for w_ in who:
        for k_ in kinds: make(w_, k_, over)
