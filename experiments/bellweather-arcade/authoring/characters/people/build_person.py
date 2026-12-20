# The town's people as game models (task PM1, 20 Dec 2026): builds public/characters/<who>.glb and <who>.json from the
# generator's raw model (../ai/people/<who>-hy3d-oneshot-20261220.glb, 1.5M triangles, textured; kept out of git, never
# shipped). One script for every person; what differs (height, where the eyes and mouth are, the cloth chains) is in
# PEOPLE below. Built on the Warden's pipeline (../warden/build_warden.py).
#
# Run in Blender 5.2 (one person per .blend):
#   import runpy; runpy.run_path(path, init_globals={"WHO": "mira", "UPTO": "export", "__file__": path})
# Stages, in order: high, low, refine, unwrap, bake, material, rig, weights, hang, face, export. UPTO stops after the
# one named.
#
# Frame: Blender Z up, the person faces -Y, their left is +x, feet at z 0, in metres (the raw model is scaled to HEIGHT).
import bpy, bmesh, os, time, math, json
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
TEX = 2048

PEOPLE = {
    'mira': {
        'raw': 'mira-hy3d-oneshot-20261220.glb', 'height': 1.65, 'tris': 13000,
        # what the decimation keeps finer: the head and the hands (|x| past `hand_x`, below `hand_z`)
        'head_z': 1.33, 'head_r': .16, 'hand_x': .30, 'hand_z': .95,
        # the painted eye openings (centre x (mirrored), z, half-width, half-height), the iris's radius and colour
        'eye': (.0388, 1.4618, .0195, .0085), 'iris': .0106, 'iris_col': (.16, .085, .06),
        # the brows (centre x, z, half-width, half-height)
        'brow': (.042, 1.489, .022, .009),
        # the lips' parting line z = m0 + k x^2, its corners at |x| = w; the chin's bottom
        'mouth': (1.4034, 3.6, .0265), 'chin': 1.36,
        # joints (her left side; mirrored): the arm in the generated A-pose
        'joints': {
            'Hips': (0, .0, .93), 'Spine': (0, .0, 1.03), 'Chest': (0, .0, 1.17), 'Neck': (0, .005, 1.31), 'Head': (0, .0, 1.38),
            'HeadTop': (0, .0, 1.62),
            'UpperArm': (.165, .0, 1.215), 'LowerArm': (.265, -.03, .99), 'Hand': (.335, -.055, .85),
            'Fingers': (.372, -.055, .785), 'FingerTips': (.395, -.052, .75), 'Tip': (.41, -.05, .72),
            'UpperLeg': (.085, .0, .9), 'LowerLeg': (.1, -.005, .5), 'Foot': (.11, .015, .11), 'Toe': (.115, -.1, .02),
        },
        # cloth that sways: chains of bones (name, head, tail, parent), weighted by region in `weights`
        'cloth': [('CapeB1', (0, .09, 1.2), (0, .12, .95), 'Chest'), ('CapeB2', (0, .12, .95), (0, .13, .62), 'CapeB1'),
                  ('PanelF', (0, -.1, .9), (0, -.12, .5), 'Hips')],
    },
    'elder': {
        'raw': 'elder-hy3d-oneshot-20261220.glb', 'height': 1.72, 'tris': 13000, 'shift_x': .0116,
        'head_z': 1.42, 'head_r': .17, 'hand_x': .31, 'hand_z': 1.0,
        'eye': (.0305, 1.587, .016, .0055), 'iris': .0074, 'iris_col': (.2, .12, .07),
        'brow': (.04, 1.607, .025, .008),
        'mouth': (1.523, 2.0, .026), 'chin': 1.47,
        'joints': {
            'Hips': (0, .0, .95), 'Spine': (0, .0, 1.06), 'Chest': (0, .0, 1.2), 'Neck': (0, .01, 1.36), 'Head': (0, .01, 1.45),
            'HeadTop': (0, .03, 1.7),
            'UpperArm': (.17, .0, 1.27), 'LowerArm': (.285, .005, 1.03), 'Hand': (.35, -.012, .875),
            'Fingers': (.375, -.017, .79), 'FingerTips': (.39, -.018, .75), 'Tip': (.405, -.02, .705),
            'UpperLeg': (.09, .0, .9), 'LowerLeg': (.11, -.01, .48), 'Foot': (.105, .03, .1), 'Toe': (.11, -.12, .02),
        },
        'cloth': [('BeardB', (0, -.1, 1.47), (0, -.1, 1.2), 'Head'),
                  ('Sash1', (.07, -.16, .98), (.07, -.17, .75), 'Hips'), ('Sash2', (.07, -.17, .75), (.07, -.17, .5), 'Sash1')],
        'sash_x': (-.02, .17),
    },
}

P = None


def log(*a):
    print('[person]', *a)


def name(s):
    return P['Name'] + s


def coords(me):
    co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co); return co.reshape(-1, 3)


def regions(co):
    """soft masks (0..1) of the hands and the head on a set of points"""
    x, z = co[:, 0], co[:, 2]
    hand = np.clip((np.abs(x) - P['hand_x']) / .02, 0, 1) * np.clip((P['hand_z'] - z) / .03, 0, 1)
    head = np.clip((z - P['head_z']) / .03, 0, 1) * np.clip((P['head_r'] - np.abs(x)) / .03, 0, 1)
    return hand, head


def face_front(co):
    """the face's front, where eyes, brows and mouth are (a mask)"""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    return (np.abs(x) < .075) & (z > P['chin'] - .03) & (z < P['brow'][1] + .03) & (y < -.04)


# ── high: the raw model, Z up, facing -Y, scaled to the person's height, welded (the file splits at its UV seams) ──
def stage_high():
    if name('High') in bpy.data.objects: return bpy.data.objects[name('High')]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, '..', 'ai', 'people', P['raw']))
    o = next(x for x in bpy.data.objects if x not in before and x.type == 'MESH'); o.name = name('High')
    # the raw file's up is its Z as stored, which the importer lays along +Y: stand it up (toes then point -Y)
    o.rotation_euler = (math.radians(90), 0, 0)
    for x in bpy.data.objects: x.select_set(x == o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    h = coords(o.data)[:, 2].max(); s = P['height'] / h
    o.scale = (s, s, s); bpy.ops.object.transform_apply(scale=True)
    if P.get('shift_x'):   # the face's middle onto x 0 (the generator set the head a little aside)
        o.location.x = P['shift_x']; bpy.ops.object.transform_apply(location=True)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(o.data); bm.free()
    o.data.update(); log('high', len(o.data.polygons), 'faces; scaled', round(s, 4))
    return o


# ── low: one weighted collapse ──
KEEP = {'hand': .35, 'head': .8, 'face': .4}


def stage_low():
    hi = bpy.data.objects[name('High')]
    old = bpy.data.objects.get(name('Low'))
    if old: bpy.data.objects.remove(old)
    lo = hi.copy(); lo.data = hi.data.copy(); lo.name = lo.data.name = name('Low'); bpy.context.scene.collection.objects.link(lo)
    for m in list(lo.modifiers): lo.modifiers.remove(m)
    co = coords(lo.data); hand, head = regions(co); face = face_front(co).astype(np.float32)
    w = np.minimum(np.minimum(1 - (1 - KEEP['hand']) * hand, 1 - (1 - KEEP['head']) * head), 1 - (1 - KEEP['face']) * face)
    vg = lo.vertex_groups.new(name='dec'); r = np.round(w, 2)
    for v in np.unique(r): vg.add(np.nonzero(r == v)[0].tolist(), float(v), 'REPLACE')
    m = lo.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = P['tris'] * .9 / len(hi.data.polygons)
    m.vertex_group = 'dec'; m.vertex_group_factor = 1.0; m.use_collapse_triangulate = True
    for x in bpy.data.objects: x.select_set(x == lo)
    bpy.context.view_layer.objects.active = lo
    bpy.ops.object.modifier_apply(modifier='dec')
    lo.vertex_groups.clear()
    while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
    for a in [a.name for a in lo.data.color_attributes]: lo.data.color_attributes.remove(lo.data.color_attributes[a])
    lo.data.materials.clear()
    n = len(lo.data.polygons); c = np.empty(n * 3, dtype=np.float32); lo.data.polygons.foreach_get('center', c); c = c.reshape(-1, 3)
    h, d = regions(c); log('low', n, 'tris; hands', int((h > .5).sum()), 'head', int((d > .5).sum()))
    return lo


# ── refine: the face's front made finer (eyes, brows, mouth need small triangles to cut and to move), laid back on the
# high surface; then the eye openings cut out (eyeballs go behind them) and the lips parted along their line ──
def ellipse(co, side):
    ex, ez, hw, hh = P['eye']
    return ((co[:, 0] - side * ex) / hw) ** 2 + ((co[:, 2] - ez) / hh) ** 2


REFINE = (.004, .0028)   # the edges near eyes and lips longer than this are halved, one pass each
RIM = .9   # the cut opening's size, of the painted one's


def stage_refine():
    lo = bpy.data.objects[name('Low')]; hi = bpy.data.objects[name('High')]
    bm = bmesh.new(); bm.from_mesh(lo.data)
    bvh = BVHTree.FromObject(hi, bpy.context.evaluated_depsgraph_get())
    ex, ez, hw, hh = P['eye']; m0, k, mw = P['mouth']
    def near_feature(p):
        e = min(((p.x - s * ex) / (hw * 1.35)) ** 2 + ((p.z - ez) / (hh * 2.0)) ** 2 for s in (1, -1))
        mo = (p.x / (mw * 1.3)) ** 2 + ((p.z - (m0 + k * p.x * p.x)) / .007) ** 2
        return p.y < -.04 and (e < 1 or mo < 1)
    for it, least in enumerate(REFINE):
        edges = [e for e in bm.edges if near_feature((e.verts[0].co + e.verts[1].co) / 2)]
        edges = [e for e in edges if e.calc_length() > least]
        if not edges: break
        res = bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        for v in [g for g in res['geom_inner'] if isinstance(g, bmesh.types.BMVert)]:
            hit = bvh.find_nearest(v.co)
            if hit[0] is not None: v.co = hit[0]
        log('refine pass', it, len(edges), 'edges')
    # the eye openings: faces whose middle is inside the painted opening go
    bm.faces.ensure_lookup_table()
    gone = []
    for f in bm.faces:
        c = f.calc_center_median()
        if c.y > -.04: continue
        cc = np.array([[c.x, c.y, c.z]])
        if min(ellipse(cc, 1)[0], ellipse(cc, -1)[0]) < 1: gone.append(f)
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    # the opening's rim laid on the ellipse (a little inside the paint's, so its lash line stays as the rim), on the surface
    rim = [v for v in bm.verts if v.is_boundary and v.co.y < -.04 and abs(v.co.z - ez) < hh * 3 and abs(abs(v.co.x) - ex) < hw * 2]
    for v in rim:
        s = 1 if v.co.x > 0 else -1; dx, dz = (v.co.x - s * ex) / hw, (v.co.z - ez) / hh; r = math.hypot(dx, dz) or 1
        p = Vector((s * ex + dx / r * hw * RIM, v.co.y, ez + dz / r * hh * RIM))
        hit = bvh.find_nearest(p); v.co = hit[0] if hit[0] is not None else p
    log('eye openings', len(gone), 'faces cut;', len(rim), 'rim points on the ellipse')
    # the lips: one chain of edges from corner to corner that keeps closest to the parting line (shortest path, its cost
    # growing with the distance from the line), laid on the line and split (a slit that can open)
    import heapq
    line = lambda v: m0 + k * v.co.x ** 2
    reg = [v for v in bm.verts if v.co.y < -.04 and abs(v.co.x) < mw * 1.1 and abs(v.co.z - line(v)) < .006]
    ends = [min(reg, key=lambda v: (v.co.x - s * mw) ** 2 + (v.co.z - (m0 + k * mw * mw)) ** 2) for s in (-1, 1)]
    inreg = set(reg); dist = {ends[0]: 0.0}; prev = {}; pq = [(0.0, id(ends[0]), ends[0])]; done = set()
    while pq:
        dv, _, v = heapq.heappop(pq)
        if v in done: continue
        done.add(v)
        if v is ends[1]: break
        for e in v.link_edges:
            w = e.other_vert(v)
            if w not in inreg or w in done: continue
            dev = (abs(v.co.z - line(v)) + abs(w.co.z - line(w))) / 2
            nd = dv + e.calc_length() * (1 + (dev / .0007) ** 2)
            if nd < dist.get(w, 1e9): dist[w] = nd; prev[w] = (v, e); heapq.heappush(pq, (nd, id(w), w))
    chain = []; v = ends[1]
    while v in prev: u, e = prev[v]; chain.append(e); v = u
    for e in chain:
        for v in e.verts: v.co.z = line(v)
    inner = [e for e in chain if not (ends[0] in e.verts or ends[1] in e.verts) or True]
    bmesh.ops.split_edges(bm, edges=inner)
    log('lips parted along', len(inner), 'edges, corner to corner')
    bm.to_mesh(lo.data); bm.free(); lo.data.update()
    log('refined', len(lo.data.polygons), 'tris')


# ── unwrap (as the Warden's): smart islands, slivers merged, head and hands drawn larger, packed ──
UV_GAIN = {'head': 2.2, 'hand': 1.6}
UV_ANGLE = 66
UV_MARGIN = .002
UV_MIN_ISLAND = 40


def uv_islands(bm, uvl):
    key = lambda l: (l.vert.index, round(l[uvl].uv.x, 6), round(l[uvl].uv.y, 6))
    parent = list(range(len(bm.faces)))
    def find(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    owner = {}
    for f in bm.faces:
        for l in f.loops:
            kk = key(l)
            if kk in owner:
                a, b = find(owner[kk]), find(f.index)
                if a != b: parent[a] = b
            else: owner[kk] = f.index
    groups = {}
    for f in bm.faces: groups.setdefault(find(f.index), []).append(f)
    return list(groups.values())


def stage_unwrap():
    lo = bpy.data.objects[name('Low')]
    for x in bpy.data.objects: x.select_set(x == lo)
    bpy.context.view_layer.objects.active = lo
    while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
    lo.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(UV_ANGLE), island_margin=0, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    bm = bmesh.new(); bm.from_mesh(lo.data); uvl = bm.loops.layers.uv.active; bm.faces.ensure_lookup_table()
    lab = np.zeros(len(bm.faces), dtype=np.int64); size = {}
    for kk, isl in enumerate(uv_islands(bm, uvl)):
        for f in isl: lab[f.index] = kk
        size[kk] = len(isl)
    for _ in range(50):
        changed = 0
        for f in bm.faces:
            if size[lab[f.index]] >= UV_MIN_ISLAND: continue
            nb = [g for e in f.edges for g in e.link_faces if g is not f]
            best = max(nb, key=lambda g: size[lab[g.index]], default=None)
            if best is not None and size[lab[best.index]] > size[lab[f.index]]:
                size[lab[f.index]] -= 1; lab[f.index] = lab[best.index]; size[lab[f.index]] += 1; changed += 1
        if not changed: break
    for e in bm.edges:
        fs = e.link_faces; e.seam = bool(len(fs) == 2 and lab[fs[0].index] != lab[fs[1].index])
    # the face's front is one island of its own (a seam round it), so its texels are even and no seam crosses the eyes
    for e in bm.edges:
        fs = e.link_faces
        if len(fs) == 2:
            a = face_front(np.array([fs[0].calc_center_median()[:]]))[0]; b = face_front(np.array([fs[1].calc_center_median()[:]]))[0]
            if a != b: e.seam = True
            elif a and b: e.seam = False
    bm.to_mesh(lo.data); bm.free()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    bm = bmesh.new(); bm.from_mesh(lo.data); uvl = bm.loops.layers.uv.active; bm.faces.ensure_lookup_table()
    cen = np.array([f.calc_center_median()[:] for f in bm.faces], dtype=np.float32); h, d = regions(cen)
    grown = 0
    for isl in uv_islands(bm, uvl):
        ids = [f.index for f in isl]
        gain = 1 + (UV_GAIN['head'] - 1) * float(d[ids].mean()) + (UV_GAIN['hand'] - 1) * float(h[ids].mean())
        if gain > 1.01:
            uv = [l[uvl].uv.copy() for f in isl for l in f.loops]; c = sum(uv, Vector((0, 0))) / len(uv); grown += 1
            for f in isl:
                for l in f.loops: l[uvl].uv = c + (l[uvl].uv - c) * gain
    bm.to_mesh(lo.data); bm.free()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=UV_MARGIN, rotate=True, shape_method='CONCAVE', margin_method='FRACTION')
    bpy.ops.object.mode_set(mode='OBJECT')
    log('unwrapped;', grown, 'islands grown')


# ── bake: colour (the paint as emission) and normal (tangent space, from the forms) from the high onto the low ──
BAKE = {'extrusion': .004, 'ray': .01, 'samples': 8}


def new_image(nm, colour, non_color=False):
    im = bpy.data.images.get(nm)
    if im: bpy.data.images.remove(im)
    im = bpy.data.images.new(nm, TEX, TEX, alpha=False, float_buffer=False)
    if non_color: im.colorspace_settings.name = 'Non-Color'
    im.generated_color = colour
    return im


def stage_bake():
    sc = bpy.context.scene; hi = bpy.data.objects[name('High')]; lo = bpy.data.objects[name('Low')]
    hi.hide_set(False); hi.hide_render = False; lo.hide_set(False)
    try: sc.render.engine = 'CYCLES'
    except TypeError as e: log('engine', e)
    sc.cycles.use_denoising = False
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = kind; prefs.get_devices()
                for dv in prefs.devices: dv.use = dv.type == kind
                sc.cycles.device = 'GPU'; break
            except Exception: continue
    except Exception as e: log('gpu', e)
    mat = bpy.data.materials.get(name('Bake')) or bpy.data.materials.new(name('Bake')); mat.use_nodes = True
    lo.data.materials.clear(); lo.data.materials.append(mat)
    nt = mat.node_tree
    for n in list(nt.nodes):
        if n.type == 'TEX_IMAGE': nt.nodes.remove(n)
    img_node = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = img_node
    for x in bpy.data.objects: x.select_set(x in (hi, lo))
    bpy.context.view_layer.objects.active = lo
    bk = sc.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion = BAKE['extrusion']; bk.max_ray_distance = BAKE['ray']
    bk.margin = 8; bk.margin_type = 'EXTEND'
    hm = hi.data.materials[0]; hn = hm.node_tree; bsdf = next(n for n in hn.nodes if n.type == 'BSDF_PRINCIPLED')
    base_tex = next(l.from_node for l in hn.links if l.to_node == bsdf and l.to_socket.name == 'Base Color')
    out = {}
    out_node = next(n for n in hn.nodes if n.type == 'OUTPUT_MATERIAL')
    for n in [n for n in hn.nodes if n.type == 'EMISSION']: hn.nodes.remove(n)
    lo.hide_render = False
    em = hn.nodes.new('ShaderNodeEmission'); old = [(l.from_socket, l.to_socket) for l in hn.links if l.to_node == out_node]
    for l in [l for l in hn.links if l.to_node == out_node]: hn.links.remove(l)
    hn.links.new(base_tex.outputs['Color'], em.inputs['Color']); hn.links.new(em.outputs[0], out_node.inputs['Surface'])
    img_node.image = out['colour'] = new_image(name('Colour'), (1, 1, 1, 1))
    sc.cycles.samples = 2; t = time.time()
    bpy.ops.object.bake(type='EMIT'); log('colour baked', round(time.time() - t, 1))
    hn.nodes.remove(em); hn.links.new(bsdf.outputs[0], out_node.inputs['Surface'])
    sc.cycles.samples = BAKE['samples']
    nl = [(l.from_socket, l.to_socket) for l in hn.links if l.to_node == bsdf and l.to_socket.name == 'Normal']
    for l in [l for l in hn.links if l.to_node == bsdf and l.to_socket.name == 'Normal']: hn.links.remove(l)
    img_node.image = out['normal'] = new_image(name('Normal'), (.5, .5, 1, 1), non_color=True)
    t = time.time(); bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT'); log('normal baked', round(time.time() - t, 1))
    for a, b in nl: hn.links.new(a, b)
    for im in out.values(): im.pack()
    hi.hide_set(True); hi.hide_render = True
    return out


def stage_material():
    lo = bpy.data.objects[name('Low')]
    mat = bpy.data.materials.get(P['Name']) or bpy.data.materials.new(P['Name']); mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs['Surface'])
    tc = nt.nodes.new('ShaderNodeTexImage'); tc.image = bpy.data.images[name('Colour')]
    tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = bpy.data.images[name('Normal')]; tn.image.colorspace_settings.name = 'Non-Color'
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nt.links.new(tc.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .6; b.inputs['Metallic'].default_value = 0
    lo.data.materials.clear(); lo.data.materials.append(mat)
    return mat


# ── eyes: a ball behind each opening (sclera, iris, pupil painted on it; it turns to look), a lid of skin over each that
# slides down on a blink (hidden under the brow at rest), and a dark mouth behind the lips. One small picture for all of
# them (EYE_TEX square: the ball's front in the lower half, the lid's skin in the upper, the mouth's dark in a corner). ──
EYE_TEX = 256
EYE = {'ball': 1.14, 'back': .0012, 'lid_gap': .0011, 'sclera': (.74, .69, .64), 'ring': .78}


def surface_y(bvh, x, z):
    """the front surface's y at (x, z), by a ray from the front"""
    hit = bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)), 2)
    return hit[0].y if hit[0] is not None else -.1


def skin_near_eye(lo, side):
    """the skin's colour a little above and outside the opening (sampled from the baked colour)"""
    ex, ez, hw, hh = P['eye']; im = bpy.data.images[name('Colour')]
    px = np.empty(TEX * TEX * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(TEX, TEX, 4)
    me = lo.data; uvl = me.uv_layers.active.data; cols = []
    for poly in me.polygons:
        c = poly.center
        if c.y < -.04 and abs(c.x - side * (ex + hw * .3)) < hw * .6 and hh * 1.6 < c.z - ez < hh * 3.2:
            for li in poly.loop_indices:
                u, v = uvl[li].uv; cols.append(px[min(TEX - 1, int(v * TEX)), min(TEX - 1, int(u * TEX)), :3])
    return np.median(np.array(cols), axis=0) if cols else np.array([.7, .45, .35])


def stage_eyes():
    lo = bpy.data.objects[name('Low')]; hi = bpy.data.objects[name('High')]
    for n in ('BallL', 'BallR', 'LidL', 'LidR', 'MouthIn'):
        if name(n) in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[name(n)])
    hi.hide_set(False); bvh =BVHTree.FromObject(hi, bpy.context.evaluated_depsgraph_get()); hi.hide_set(True)
    ex, ez, hw, hh = P['eye']; R = hw * EYE['ball']
    # the picture
    N = EYE_TEX; img = np.zeros((N, N, 4), dtype=np.float32); img[:, :, 3] = 1
    yy, xx = np.mgrid[0:N // 2, 0:N].astype(np.float32)
    u = (xx + .5) / N * 2 - 1; v = (yy + .5) / (N // 2) * 2 - 1; rr = np.hypot(u, v)   # the ball's front, seen flat
    ri = P['iris'] / R; rp = ri * .42
    sc = np.array(EYE['sclera']); ic = np.array(P['iris_col'])
    t = np.clip((rr - ri * .93) / (ri * .14), 0, 1)[..., None]
    iris = ic * (1.25 - .5 * np.clip(rr / ri, 0, 1))[..., None]   # lighter toward the pupil
    ring = np.clip(1 - np.abs(rr - ri * .97) / (ri * .1), 0, 1)[..., None] * (1 - EYE['ring'])
    col = sc * t + iris * (1 - t); col = col * (1 - ring)
    col = np.where((rr < rp)[..., None], np.array([.02, .015, .015]), col)
    col = col * (1 - .25 * np.clip((rr - .55) / .45, 0, 1))[..., None]   # the sclera shades toward the sides
    img[:N // 2, :, :3] = col
    # the lid's skin, its lowest edge dark (the lash)
    skin = (skin_near_eye(lo, 1) + skin_near_eye(lo, -1)) / 2
    yv = np.linspace(0, 1, N // 2, dtype=np.float32)[:, None, None]
    lid = skin * np.ones((N // 2, N, 3)); lash = np.clip(1 - yv / .16, 0, 1); lid = lid * (1 - lash * .85) + np.array([.05, .035, .04]) * lash * .85
    img[N // 2:, :, :3] = lid
    img[N // 2:N // 2 + 8, :8, :3] = (.11, .035, .045)   # the mouth's dark (a corner of the lid half: never on a lid)
    im = bpy.data.images.get(name('Eye'))
    if im: bpy.data.images.remove(im)
    im = bpy.data.images.new(name('Eye'), N, N, alpha=False); im.pixels.foreach_set(img.ravel()); im.pack()
    mat = bpy.data.materials.get(name('Eyes')) or bpy.data.materials.new(name('Eyes')); mat.use_nodes = True
    nt = mat.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tx = next((n for n in nt.nodes if n.type == 'TEX_IMAGE'), None) or nt.nodes.new('ShaderNodeTexImage'); tx.image = im
    tx.interpolation = 'Linear'; nt.links.new(tx.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .25
    parts = []; info = {}
    for s, side in ((1, 'L'), (-1, 'R')):
        yf = surface_y(bvh, s * ex, ez); c = Vector((s * ex, yf + R - EYE['back'], ez)); info[side] = c
        # the ball: a UV sphere, its pole forward (-y)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=22, v_segments=12, radius=R)
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, 'X'))   # +z pole to -y
        uvl = bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            for l in f.loops:
                p = l.vert.co; l[uvl].uv = ((p.x / R) * .5 + .5, ((p.z / R) * .5 + .5) * .5) if p.y < 0 else (.02, .02)
        bmesh.ops.translate(bm, verts=bm.verts, vec=c)
        me = bpy.data.meshes.new(name('Ball') + side); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name('Ball') + side, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); parts.append(o)
        o['bone'] = 'Eye' + side
        # the lid: a shell just outside the ball over its front, from the top of the opening upward (elevations e0 .. e1),
        # across azimuths +-AZ; at rest its lower edge sits on the opening's top edge
        Rl = R + EYE['lid_gap']; e0 = math.asin(min(.99, hh * 1.05 / Rl)); e1 = e0 + math.radians(70); AZ = math.radians(75)
        bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); nu, nv = 12, 4; grid = []
        for j in range(nv + 1):
            e = e0 + (e1 - e0) * j / nv; row = []
            for i in range(nu + 1):
                a = -AZ + 2 * AZ * i / nu
                row.append(bm.verts.new(c + Vector((Rl * math.cos(e) * math.sin(a), -Rl * math.cos(e) * math.cos(a), Rl * math.sin(e)))))
            grid.append(row)
        for j in range(nv):
            for i in range(nu):
                f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
                for l, (di, dj) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
                    l[uvl].uv = ((i + di) / nu * .9 + .05, .5 + (j + dj) / nv * .48 + .01)
        bm.normal_update()
        for f in bm.faces:
            if f.normal.dot(f.calc_center_median() - c) < 0: f.normal_flip()
        me = bpy.data.meshes.new(name('Lid') + side); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name('Lid') + side, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); parts.append(o)
        o['bone'] = 'Lid' + side
        info['lid' + side] = math.degrees(2 * e0)   # the turn (down) that closes it
    # the mouth's dark: a flattened ball behind the lips
    m0, k, mw = P['mouth']; yl = surface_y(bvh, 0, m0)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * mw * .8, yl + .024 + v.co.y * .013, m0 - .003 + v.co.z * .008))
    uvl = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for l in f.loops: l[uvl].uv = (.012, .512)
    me = bpy.data.meshes.new(name('MouthIn')); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name('MouthIn'), me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); parts.append(o)
    o['bone'] = 'Head'
    for o in parts: o.data.shade_smooth()
    lo['eyes'] = json.dumps({k2: (list(v) if isinstance(v, Vector) else v) for k2, v in info.items()}); lo['ball_r'] = R
    log('eyes: ball r', round(R, 4), 'centres', [tuple(round(a, 4) for a in info[s]) for s in 'LR'], 'lid closes', round(info['lidL'], 1), 'deg')
    return parts


# ── rig: the townsfolk's humanoid names (src/townsfolk-rig.ts), so the shared clips and the court's acting drive it as they
# are; plus a finger curl (Fingers, FingerTips), the eyes and lids, and the cloth's chains. L is the person's left (+x). ──
SIDE = ('UpperArm', 'LowerArm', 'Hand', 'Fingers', 'FingerTips', 'UpperLeg', 'LowerLeg', 'Foot')


def bone_list():
    J = {k: Vector(v) for k, v in P['joints'].items()}
    B = [('Hips', J['Hips'], J['Spine'], None), ('Spine', J['Spine'], J['Chest'], 'Hips'), ('Chest', J['Chest'], J['Neck'], 'Spine'),
         ('Neck', J['Neck'], J['Head'], 'Chest'), ('Head', J['Head'], J['HeadTop'], 'Neck')]
    nxt = {'UpperArm': 'LowerArm', 'LowerArm': 'Hand', 'Hand': 'Fingers', 'Fingers': 'FingerTips', 'FingerTips': 'Tip',
           'UpperLeg': 'LowerLeg', 'LowerLeg': 'Foot', 'Foot': 'Toe'}
    par = {'UpperArm': 'Chest', 'UpperLeg': 'Hips'}
    for s, X in ((1, 'L'), (-1, 'R')):
        m = lambda v: Vector((v.x * s, v.y, v.z))
        for n in SIDE:
            B.append((n + X, m(J[n]), m(J[nxt[n]]), (par[n] if n in par else None) or [b for b in SIDE if nxt.get(b) == n][0] + X))
    lo = bpy.data.objects[name('Low')]; eyes = json.loads(lo['eyes']); R = lo['ball_r']
    for X in 'LR':
        c = Vector(eyes[X]); B.append(('Eye' + X, c, c + Vector((0, -R, 0)), 'Head')); B.append(('Lid' + X, c, c + Vector((0, -R * .8, .004)), 'Head'))
    for n, h, t, p in P['cloth']: B.append((n, Vector(h), Vector(t), p))
    return B


def stage_rig():
    old = bpy.data.objects.get(name('Rig'))
    if old: bpy.data.objects.remove(old)
    arm = bpy.data.armatures.new(name('Rig')); rig = bpy.data.objects.new(name('Rig'), arm); bpy.context.scene.collection.objects.link(rig)
    for x in bpy.data.objects: x.select_set(x == rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for n, h, t, p in bone_list():
        b = arm.edit_bones.new(n); b.head = h; b.tail = t; b.roll = 0
        if p: b.parent = arm.edit_bones[p]; b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    rig.show_in_front = True
    log('rig', len(arm.bones), 'bones')
    return rig


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def set_weights(o, i, ws):
    """replace point i's weights by ws {group: weight}"""
    v = o.data.vertices[i]
    for g in list(v.groups): o.vertex_groups[g.group].remove([i])
    for g, w in ws.items():
        if w > 1e-3: o.vertex_groups[g].add([i], float(w), 'REPLACE')


def blend_in(o, idx, bone, w):
    """mix `bone` in at weight w[i] over what point idx[i] has (the rest scaled down)"""
    g = o.vertex_groups.get(bone) or o.vertex_groups.new(name=bone)
    for i, k in zip(idx, w):
        if k <= 1e-3: continue
        v = o.data.vertices[i]
        for gg in v.groups:
            if gg.group != g.index: gg.weight *= (1 - k)
        g.add([int(i)], float(k), 'ADD')


def stage_weights():
    lo = bpy.data.objects[name('Low')]; rig = bpy.data.objects[name('Rig')]
    lo.vertex_groups.clear()
    for m in [m for m in lo.modifiers if m.type == 'ARMATURE']: lo.modifiers.remove(m)
    lo.parent = None
    for x in bpy.data.objects: x.select_set(x in (lo, rig))
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_NAME')   # empty groups, one per bone; filled below
    co = coords(lo.data); x, y, z = co[:, 0], co[:, 1], co[:, 2]; J = P['joints']
    # the body by distance to each bone's segment (bone heat fails on layered cloth): 1/d^POW, the best three kept
    body = [b for b in rig.data.bones if not b.name.startswith(('Eye', 'Lid', 'Fingers', 'FingerTips')) and b.name not in [c[0] for c in P['cloth']]]
    D = np.zeros((len(co), len(body)), dtype=np.float32)
    for j, b in enumerate(body):
        h = np.array(b.head_local); t = np.array(b.tail_local); d = t - h; L2 = max(float(d @ d), 1e-9)
        u = np.clip(((co - h) @ d) / L2, 0, 1); D[:, j] = np.linalg.norm(co - (h + np.outer(u, d)), axis=1)
        if b.name.startswith(('UpperLeg', 'LowerLeg', 'Foot')): D[:, j] += np.clip(z - J['Hips'][2], 0, None) * 4   # no leg above the hips
        if b.name.startswith('UpperArm'): D[:, j] += np.clip(.17 - np.abs(x), 0, None) * 1.5 + (np.sign(x) != np.sign(h[0])) * 9
        if b.name.startswith(('LowerArm', 'Hand')): D[:, j] += (np.sign(x) != np.sign(h[0])) * 9
        if b.name.startswith(('UpperLeg', 'LowerLeg', 'Foot')): D[:, j] += (np.sign(x) != np.sign(h[0])) * np.clip(np.abs(x) / .03, 0, 1) * .1
    W = 1 / (D + .004) ** WEIGHT_POW
    top = np.argsort(-W, axis=1)[:, :3]; keep = np.zeros_like(W); rows = np.arange(len(co))[:, None]
    keep[rows, top] = W[rows, top]; keep /= keep.sum(1, keepdims=True)
    for j, b in enumerate(body):
        g = lo.vertex_groups[b.name]
        for w in np.unique(np.round(keep[:, j], 2)):
            if w <= 0: continue
            g.add(np.nonzero(np.round(keep[:, j], 2) == w)[0].tolist(), float(w), 'REPLACE')
    log('distance weights on', len(body), 'bones')
    # the head whole above the neck (heat gives curls and earrings to the chest and the arms)
    hz = J['Head'][2]
    k = smooth(hz - .03, hz + .02, z) * (np.abs(x) < .19) * (y > -.2)
    for i in np.nonzero(k > .999)[0].tolist(): set_weights(lo, i, {'Head': 1})
    part = np.nonzero((k > 0) & (k <= .999))[0]; blend_in(lo, part.tolist(), 'Head', k[part])
    # the fingers by their distance along the hand past the knuckles
    for s, X in ((1, 'L'), (-1, 'R')):
        h0 = np.array(J['Hand']) * [s, 1, 1]; f0 = np.array(J['Fingers']) * [s, 1, 1]; tip = np.array(J['Tip']) * [s, 1, 1]
        d = tip - h0; L = np.linalg.norm(d); d /= L
        r = co - h0; t = r @ d; rad = np.linalg.norm(r - np.outer(t, d), axis=1)
        inh = (rad < .05) & (t > -.005) & (t < L + .02) & (x * s > .2)
        tk = (f0 - h0) @ d; tt = (np.array(J['FingerTips']) * [s, 1, 1] - h0) @ d
        wt = smooth(tt - .006, tt + .008, t); wf = smooth(tk - .006, tk + .008, t) - wt; wh = 1 - wt - wf
        for i in np.nonzero(inh)[0].tolist():
            set_weights(lo, i, {'Hand' + X: wh[i], 'Fingers' + X: wf[i], 'FingerTips' + X: wt[i]})
        log('hand', X, int(inh.sum()), 'points by construction')
    # the cloth chains: their regions mixed in, more toward the hem
    for n, h, t, p in P['cloth']:
        h = np.array(h); tl = np.array(t); d = tl - h; L = np.linalg.norm(d); d /= L
        r = co - h; u = (r @ d) / L
        side = np.sign(h[1]) if abs(h[1]) > .02 else 0
        reg = WEIGHT_REGION(n, co)
        if n.startswith('Beard'):   # the beard is the head's, and swings from the chin
            for i in np.nonzero(reg > .5)[0].tolist(): set_weights(lo, i, {'Head': 1})
        w = reg * np.clip(u, 0, 1) ** .8 * (1 if n.startswith('Beard') else CLOTH_MAX)
        idx = np.nonzero(w > 1e-3)[0]; blend_in(lo, idx.tolist(), n, w[idx]); log('cloth', n, len(idx), 'points')
    # normalise
    for v in lo.data.vertices:
        tot = sum(g.weight for g in v.groups)
        if tot > 0:
            for g in v.groups: g.weight /= tot
    # the eyes, lids and mouth: joined in, rigid to their bones
    parts = [bpy.data.objects[name(n)] for n in ('BallL', 'BallR', 'LidL', 'LidR', 'MouthIn') if name(n) in bpy.data.objects]
    for o in parts:
        g = o.vertex_groups.new(name=o['bone']); g.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    for xo in bpy.data.objects: xo.select_set(xo in parts or xo == lo)
    bpy.context.view_layer.objects.active = lo
    if parts: bpy.ops.object.join()
    log('joined', len(parts), 'parts;', len(lo.data.polygons), 'tris')


CLOTH_MAX = .75
WEIGHT_POW = 4


def WEIGHT_REGION(n, co):
    """where each cloth bone reaches (0..1)"""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    if n.startswith('Cape'): return smooth(.035, .08, y) * smooth(.24, .18, np.abs(x)) * (z < 1.22)
    if n.startswith('Panel'): return smooth(-.06, -.1, y) * smooth(.2, .14, np.abs(x)) * smooth(.95, .85, z)
    if n.startswith('Sash'):   # the front layer only: within a few cm of the front at each height, below the belt
        x0, x1 = P.get('sash_x', (-.03, .17)); front = np.full(len(co), 9.)
        zb = np.floor(z / .03).astype(int)
        for b in np.unique(zb): m = zb == b; mx = m & (x > x0) & (x < x1); front[m] = y[mx].min() if mx.any() else 9.
        return smooth(front + .045, front + .025, y) * (x > x0) * (x < x1) * smooth(.46, .52, z) * smooth(1.02, .95, z)
    if n.startswith('Beard'): return smooth(-.05, -.08, y) * smooth(.07, .05, np.abs(x)) * (z < P['chin']) * (z > 1.1)
    return np.zeros(len(co))


# ── hang: the arms lowered from the generated A-pose to hang at the sides (the clips' rest), applied as the new rest ──
HANG_OUT = math.radians(11)   # the upper arm's angle out from straight down
HANG_FWD = math.radians(4)


def stage_hang():
    lo = bpy.data.objects[name('Low')]; rig = bpy.data.objects[name('Rig')]
    for x in bpy.data.objects: x.select_set(x == rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='POSE')
    for s, X in ((1, 'L'), (-1, 'R')):
        pb = rig.pose.bones['UpperArm' + X]; b = pb.bone
        cur = (b.tail_local - b.head_local).normalized()
        want = Vector((s * math.sin(HANG_OUT), -math.sin(HANG_FWD), -math.cos(HANG_OUT))).normalized()
        rot = cur.rotation_difference(want).to_matrix()
        M = b.matrix_local.to_3x3(); pb.rotation_mode = 'QUATERNION'
        pb.rotation_quaternion = (M.inverted() @ rot @ M).to_quaternion()
        # the forearm straightens a little toward the same line
        pf = rig.pose.bones['LowerArm' + X]; pf.rotation_mode = 'QUATERNION'
    bpy.context.view_layer.update()
    bpy.ops.object.mode_set(mode='OBJECT')
    for x in bpy.data.objects: x.select_set(x == lo)
    bpy.context.view_layer.objects.active = lo
    mod = next(m for m in lo.modifiers if m.type == 'ARMATURE'); mname = mod.name
    bpy.ops.object.modifier_apply(modifier=mname)
    for x in bpy.data.objects: x.select_set(x == rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    m = lo.modifiers.new('Armature', 'ARMATURE'); m.object = rig
    log('arms hung')


# ── face: shapes the game's face drives by name (kit/face-rig.ts names): smile (and, negative, its corners down), open,
# press (the lips pressed), browUp, browSad. The eyes turn and the lids close by bones. ──
def add_key(o, nm, disp):
    if not o.data.shape_keys: o.shape_key_add(name='Basis', from_mix=False)
    old = o.data.shape_keys.key_blocks.get(nm)
    if old: o.shape_key_remove(old)
    kb = o.shape_key_add(name=nm, from_mix=False)
    base = coords(o.data); kb.data.foreach_set('co', (base + disp).astype(np.float32).ravel()); kb.value = 0


def stage_face():
    lo = bpy.data.objects[name('Low')]
    co = coords(lo.data); x, y, z = co[:, 0], co[:, 1], co[:, 2]
    m0, k, mw = P['mouth']; bx, bz, bw, bh = P['brow']
    front = (y < -.03) & (np.abs(x) < .09) & (z > P['chin'] - .04) & (z < bz + .04)
    # parts that are not skin (the balls, lids) are kept out by their bones' groups
    gi = {g.name: g.index for g in lo.vertex_groups}; rigid = np.zeros(len(co), bool)
    for v in lo.data.vertices:
        for g in v.groups:
            if g.group in (gi.get('EyeL'), gi.get('EyeR'), gi.get('LidL'), gi.get('LidR')) and g.weight > .5: rigid[v.index] = True
    skin = front & ~rigid
    line = m0 + k * x ** 2
    def gauss(cx, cz, rx, rz): return np.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2))
    # smile: the corners up, out and back; the cheeks lift
    d = np.zeros_like(co)
    for s in (1, -1):
        w = gauss(s * mw, m0 + k * mw * mw, .013, .011) * skin
        d += np.outer(w, (s * .0022, .0018, .0042))
        w2 = gauss(s * (mw + .01), m0 + .016, .016, .012) * skin
        d += np.outer(w2, (0, -.0008, .0018))
    add_key(lo, 'smile', d)
    # open: below the lips' line the jaw turns down about a hinge under the ears (the dark mouth's lower half with it)
    # which side of the slit each point is on: by the faces it belongs to (the slit's two copies sit on the line itself)
    side = np.zeros(len(co)); cnt = np.zeros(len(co))
    for poly in lo.data.polygons:
        c = poly.center; dz = c.z - (m0 + k * c.x * c.x)
        for vi in poly.vertices: side[vi] += dz; cnt[vi] += 1
    side /= np.maximum(cnt, 1)
    below = np.where(np.abs(z - line) < .0004, side < 0, z < line)
    jaw = below & (z > P['chin'] - .03) & (y < -.01) & (np.abs(x) < .075) & ~rigid
    wj = smooth(.072, .045, np.abs(x)) * smooth(P['chin'] - .035, P['chin'] - .008, z) * jaw
    piv = np.array([0, P['joints']['Head'][1] + .0, line.min() + .012]); a = math.radians(11)
    rel = co - piv; ry = rel[:, 1] * math.cos(a) - rel[:, 2] * math.sin(a); rz = rel[:, 1] * math.sin(a) + rel[:, 2] * math.cos(a)
    turned = np.stack([rel[:, 0], ry, rz], 1) + piv
    d = (turned - co) * wj[:, None]
    up = smooth(.0001, 0, np.abs(z - line) - .004) * ~below * skin * (np.abs(x) < mw)
    d[:, 2] += up * .0012
    add_key(lo, 'open', d)
    # press: the lips drawn together and thinned toward the line, the corners in a little
    near = (np.abs(z - line) < .009) & (np.abs(x) < mw * 1.15) & skin
    d = np.zeros_like(co); d[:, 2] = (line - z) * .45 * near * smooth(mw * 1.15, mw * .7, np.abs(x))
    d[:, 0] = -np.sign(x) * .0015 * near * smooth(mw * .3, mw, np.abs(x)); d[:, 1] = -.0006 * near
    add_key(lo, 'press', d)
    # brows
    d = np.zeros_like(co)
    for s in (1, -1): d += np.outer(gauss(s * bx, bz, bw * 1.4, bh * 2.6) * skin, (0, -.0004, .0036))
    add_key(lo, 'browUp', d)
    d = np.zeros_like(co)
    for s in (1, -1):
        g = gauss(s * bx, bz, bw * 1.4, bh * 2.6) * skin; inner = np.clip((bx + bw - np.abs(x)) / (2 * bw), 0, 1)
        d[:, 2] += g * (inner * .0042 - (1 - inner) * .0012); d[:, 0] += g * -s * .0008 * inner
    add_key(lo, 'browSad', d)
    log('face shapes', [kb.name for kb in lo.data.shape_keys.key_blocks])


# ── export: the GLB (Draco, WEBP, at rest, the shapes as morph targets) and the sidecar the game reads ──
def stage_export():
    lo = bpy.data.objects[name('Low')]; rig = bpy.data.objects[name('Rig')]
    out = os.path.join(GAME, 'public', 'characters', P['who'] + '.glb')
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    if lo.data.shape_keys:
        for kb in lo.data.shape_keys.key_blocks: kb.value = 0
    for x in bpy.data.objects: x.select_set(x in (lo, rig))
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False,
                              export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False,
                              export_yup=True, export_image_format='WEBP', export_image_quality=88,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                              export_tangents=False, export_extras=False)
    g = lambda v: [round(float(v[0]), 5), round(float(v[2]), 5), round(float(-v[1]), 5)]
    eyes = json.loads(lo['eyes']); J = P['joints']; m0, k, mw = P['mouth']
    info = {'height': P['height'], 'tris': len(lo.data.polygons), 'hips': round(rig.data.bones['Hips'].head_local.z, 5),
            'bones': {b.name: g(b.head_local) for b in rig.data.bones},
            'parents': {b.name: (b.parent.name if b.parent else None) for b in rig.data.bones},
            'eyes': {X: g(eyes[X]) for X in 'LR'}, 'ballR': round(lo['ball_r'], 5), 'lidClose': round(eyes['lidL'], 2),
            'mouth': g((0, -.1, m0)), 'headTop': g((0, 0, J['HeadTop'][2])),
            'shapes': [kb.name for kb in lo.data.shape_keys.key_blocks[1:]] if lo.data.shape_keys else [],
            'cloth': [c[0] for c in P['cloth']], 'curl': {}}
    # each hand's curl axis (a turn of + about it brings the fingertips toward the palm): the palm's normal from the
    # hand's points (least spread), turned to face the body's middle
    co = coords(lo.data); gi = {g.name: g.index for g in lo.vertex_groups}
    for X in 'LR':
        ids = {gi['Hand' + X], gi['Fingers' + X], gi['FingerTips' + X]}
        pts = np.array([co[v.index] for v in lo.data.vertices if sum(g.weight for g in v.groups if g.group in ids) > .6])
        c = pts.mean(0); _, _, vt = np.linalg.svd(pts - c, full_matrices=False)
        hb = rig.data.bones['Hand' + X]; d = np.array(rig.data.bones['FingerTips' + X].tail_local - hb.head_local); d /= np.linalg.norm(d)
        n = vt[2] - d * (vt[2] @ d); n /= np.linalg.norm(n)
        if n[0] * np.sign(c[0]) > 0: n = -n
        a = np.cross(d, n); a /= np.linalg.norm(a); info['curl'][X] = g(a)
    with open(out.replace('.glb', '.json'), 'w', encoding='utf-8', newline='\n') as f: json.dump(info, f, indent=1)
    # the same, for the game's code to have at once (the skeleton is built before the model has loaded)
    ts = os.path.join(GAME, 'src', 'people', 'rigs', P['who'] + '.ts')
    os.makedirs(os.path.dirname(ts), exist_ok=True)
    body = ('// Written by authoring/characters/people/build_person.py (stage export): the rig of public/characters/'
            + P['who'] + '.glb, in the file\'s frame (glTF: y up, the person faces +z, their left is +x).\n'
            + 'import type { PersonRig } from \'../person-rig\';\n\nexport const ' + P['who'].upper() + '_RIG: PersonRig = '
            + json.dumps(info) + ';\n')
    with open(ts, 'w', encoding='utf-8', newline='\n') as f: f.write(body)
    log('exported', out, os.path.getsize(out), 'bytes;', len(lo.data.polygons), 'tris;', len(rig.data.bones), 'bones')


def aim(eye, target, lens=50, res=(800, 800), ortho=0):
    """the look camera (for checking by eye; not part of the build)"""
    sc = bpy.context.scene; cam = bpy.data.objects.get('LookCam')
    if not cam: cam = bpy.data.objects.new('LookCam', bpy.data.cameras.new('LookCam')); sc.collection.objects.link(cam)
    sc.camera = cam; cam.location = eye; d = Vector(target) - Vector(eye)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    cam.data.type = 'ORTHO' if ortho else 'PERSP'
    if ortho: cam.data.ortho_scale = ortho
    sc.render.resolution_x, sc.render.resolution_y = res


STAGES = ['high', 'low', 'refine', 'unwrap', 'bake', 'material', 'eyes', 'rig', 'weights', 'hang', 'face', 'export']


def setup(who):
    global P
    P = dict(PEOPLE[who]); P['Name'] = who.capitalize(); P['who'] = who


def run(who, upto='export', start='high'):
    setup(who)
    go = False
    for s in STAGES:
        if s == start: go = True
        if go: globals()['stage_' + s]()
        if s == upto: break


if 'WHO' in globals():
    run(globals()['WHO'], globals().get('UPTO', 'export'), globals().get('START', 'high'))
