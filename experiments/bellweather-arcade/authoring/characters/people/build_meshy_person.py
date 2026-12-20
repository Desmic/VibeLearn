# The town's crowd as game people (task PM2, 20 Dec 2026): builds public/characters/<who>.glb, <who>.json and
# src/people/rigs/<who>.ts from a townsperson Meshy made and rigged (assets/third-party/meshy/20261220/rig-town-<who>-*/
# output.rigged_character_glb_url.glb: 20k triangles, 2K maps, Meshy's skin on a Mixamo-named skeleton of 66 joints;
# read only, git-ignored). A sibling of build_person.py: the same game rig (src/people/person-rig.ts), but Meshy's own UVs,
# maps and skin weights are kept (they were made for this mesh), so nothing is re-baked. One script for all five; what
# differs (where the eyes and the mouth are, whether the lips can part) is in PEOPLE below.
#
# Run (Blender 5.2, background):
#   blender -b --factory-startup --python build_meshy_person.py -- <who> [upto] [start]
# or inside Blender: runpy.run_path(path, init_globals={"WHO": "weaver", "UPTO": "export", "__file__": path})
# Stages, in order: load, low, lips, rig, hang, face, mask, material, export, save.
#
# Frame: Blender Z up, the person faces -Y, their left is +x, feet at z 0, metres (as Meshy's file has it).
import bpy, bmesh, os, sys, glob, math, json, struct, re, heapq
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
REPO = os.path.normpath(os.path.join(GAME, '..', '..'))
MESHY = os.path.join(REPO, 'assets', 'third-party', 'meshy', '20261220')
TEX = 1024

# Measured on front orthographic renders of each head (0.3 m across, 1000 px): the painted eyes (their right, their left:
# centre x; one z; half-width, half-height), the brows' z, the lips' parting (centre x, z at the middle, z at the corners,
# half-width), the chin's bottom, and whether the lips are parted for an open mouth (`slit`; a beard or a painted open grin
# would show the cut, so those open by the jaw only).
PEOPLE = {
    'weaver':   {'height': 1.55, 'tris': 8200, 'eyes': (-.036, .039, 1.3489, .018, .009), 'brow': 1.3789,
                 'mouth': (.003, 1.290, 1.2949, .034), 'chin': 1.248, 'slit': True},
    'baker':    {'height': 1.60, 'tris': 8200, 'eyes': (-.0225, .0465, 1.4218, .0165, .0075), 'brow': 1.4494,
                 'mouth': (.0135, 1.3699, 1.3753, .039), 'chin': 1.3264, 'slit': True},
    'gardener': {'height': 1.75, 'tris': 8200, 'eyes': (-.0366, .0336, 1.6299, .0165, .0066), 'brow': 1.6542,
                 'mouth': (0, 1.5627, 1.5648, .0285), 'chin': 1.5252, 'slit': True,
                 # Meshy rigged her long dress with four chains from the hips (front, back, each side) and the vine on each
                 # forearm with one; her hands have the thumb and the middle finger only. The front and back panels become
                 # cloth that sways (game: people-acting.ts PEOPLE_CLOTH); the sides go with the legs; the vines with the arms.
                 'extra': {**{b: {'ClothF': 1} for b in ('Bone_004', 'Bone_003', 'Bone_002')},
                           **{b: {'ClothB': 1} for b in ('Bone_012', 'Bone_011', 'Bone_010', 'Bone_009', 'Bone_008')},
                           'Bone_017': {'Hips': .5, 'UpperLegR': .5}, 'Bone_016': {'Hips': .3, 'UpperLegR': .7},
                           **{b: {'Hips': .2, 'UpperLegR': .6, 'LowerLegR': .2} for b in ('Bone_015', 'Bone_014', 'Bone_013')},
                           'Bone_022': {'Hips': .5, 'UpperLegL': .5}, 'Bone_021': {'Hips': .3, 'UpperLegL': .7},
                           **{b: {'Hips': .2, 'UpperLegL': .6, 'LowerLegL': .2} for b in ('Bone_020', 'Bone_019', 'Bone_018')},
                           **{b: {'LowerArmL': 1} for b in ('Bone_038', 'Bone_037', 'Bone_036')},
                           **{b: {'LowerArmR': 1} for b in ('Bone_044', 'Bone_043', 'Bone_042')}},
                 'cloth': [('ClothF', (.003, -.126, 1.008), (.003, -.13, .66), 'Hips'), ('ClothB', (.003, .106, .995), (.003, .16, .3), 'Hips')]},
    'tuner':    {'height': 1.75, 'tris': 8200, 'eyes': (-.0336, .0324, 1.6028, .0135, .006), 'brow': 1.6262,
                 'mouth': (0, 1.5317, 1.5317, .021), 'chin': 1.5032, 'slit': False},
    'kiter':    {'height': 1.78, 'tris': 8200, 'eyes': (-.036, .0336, 1.6194, .0135, .006), 'brow': 1.6464,
                 'mouth': (0, 1.5404, 1.5434, .024), 'chin': 1.4904, 'slit': False},
    # (task PM3) the child of the scarf, from our three-view sheet (rigged by Meshy at 1.15 m). The face seen closest of the
    # six (the film's tie, the court): more triangles kept, and the painted smile's line (wide, its corners turned up) cut
    # across its middle so the lips can part. Measured on front renders 0.3 m and 0.12 m across (1000 px).
    'child':    {'height': 1.15, 'tris': 11000, 'eyes': (-.0402, .0418, 1.0083, .0185, .0097), 'brow': 1.045,
                 'mouth': (0, .9618, .9668, .036), 'chin': .918, 'slit': True,
                 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidLift': .0032, 'lidNormals': True},
    # (task PM3, the supervisor's addition) six younger townspeople from sheet 57 (rigged by Meshy at their heights; closed
    # mouths with clear lips: the lips part along the line as the child's). Measured on front renders 0.3 m across (1000 px).
    'twists':   {'height': 1.85, 'tris': 8200, 'eyes': (-.0225, .0405, 1.7102, .0135, .006), 'brow': 1.7303,
                 'mouth': (.0108, 1.6508, 1.6523, .0265), 'chin': 1.6088, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidNormals': True},
    'braid':    {'height': 1.58, 'tris': 8200, 'eyes': (-.0216, .0405, 1.4563, .015, .0075), 'brow': 1.4743,
                 'mouth': (.0099, 1.4047, 1.4068, .0265), 'chin': 1.3693, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidNormals': True},
    'topknot':  {'height': 1.82, 'tris': 8200, 'eyes': (-.0315, .0324, 1.6695, .0144, .006), 'brow': 1.6926,
                 'mouth': (.0015, 1.614, 1.6146, .0255), 'chin': 1.5516, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidNormals': True},
    'cloud':    {'height': 1.68, 'tris': 8200, 'eyes': (-.03, .03, 1.5011, .0135, .006), 'brow': 1.5221,
                 'mouth': (.0009, 1.4501, 1.4525, .0217), 'chin': 1.4171, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidNormals': True},
    'seagreen': {'height': 1.76, 'tris': 8200, 'eyes': (-.0285, .0315, 1.6498, .0144, .006), 'brow': 1.6693,
                 'mouth': (.0015, 1.5922, 1.5928, .027), 'chin': 1.5508, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidNormals': True},
    'tails':    {'height': 1.83, 'tris': 8200, 'eyes': (-.0336, .0336, 1.637, .015, .0066), 'brow': 1.6574,
                 'mouth': (0, 1.5794, 1.5818, .0267), 'chin': 1.5479, 'slit': True, 'lipFlood': True, 'lipTaper': True, 'lidBand': True, 'lidRows': 9, 'lidNormals': True},
}
P = None


def log(*a):
    print('[meshy-person]', *a, flush=True)


def name(s):
    return P['Name'] + s


def coords(me):
    co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co); return co.reshape(-1, 3)


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def select_only(*objs):
    for x in bpy.data.objects: x.select_set(x in objs)
    bpy.context.view_layer.objects.active = objs[0]


# ── load: Meshy's rigged file into this .blend (the source stays untouched on disk) ──
def src_file():
    return glob.glob(os.path.join(MESHY, 'rig-town-%s-*' % P['who'], 'output.rigged_character_glb_url.glb'))[0]


def stage_load():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=src_file())
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type == 'MESH' and len(o.data.vertices) < 100: bpy.data.objects.remove(o)   # the importer's bone shape
    me = next(o for o in bpy.data.objects if o.type == 'MESH'); arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    me.name = name('Src'); arm.name = name('SrcRig')
    h = coords(me.data)[:, 2].max(); log('loaded', len(me.data.polygons), 'tris;', len(arm.data.bones), 'joints; height', round(float(h), 3))


# ── low: welded (the file splits at its UV seams), one weighted collapse; Meshy's UVs and skin weights carried through ──
KEEP = {'hand': .35, 'head': .6, 'face': 0.}   # (the collapse's weight: lower keeps more)


def regions(co):
    J = src_joints(); x, z = co[:, 0], co[:, 2]
    hx = min(abs(J['LeftHand'][0]), abs(J['RightHand'][0])) - .02
    hand = np.clip((np.abs(x) - hx) / .02, 0, 1)
    head = np.clip((z - J['Neck'][2]) / .03, 0, 1)
    ex0, ex1, ez = P['eyes'][:3]; cx = (ex0 + ex1) / 2
    face = ((np.abs(x - cx) < .08) & (z > P['chin'] - .03) & (z < P['brow'] + .03) & (co[:, 1] < src_front_y() + .035)).astype(np.float32)
    return hand, head, face


_J = {}
def src_joints():
    if not _J:
        arm = bpy.data.objects[name('SrcRig')]
        for b in arm.data.bones: _J[b.name.replace('mixamorig:', '')] = tuple(arm.matrix_world @ b.head_local)
    return _J


def src_front_y():
    """the face's front at the eyes (y of the surface, by a ray from the front)"""
    o = bpy.data.objects[name('Src')]; bvh = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
    ex0, ex1, ez = P['eyes'][:3]; hit = bvh.ray_cast(Vector(((ex0 + ex1) / 2, -1, ez)), Vector((0, 1, 0)), 2)
    return hit[0].y if hit[0] is not None else -.08


def stage_low():
    src = bpy.data.objects[name('Src')]
    old = bpy.data.objects.get(name('Low'))
    if old: bpy.data.objects.remove(old)
    lo = src.copy(); lo.data = src.data.copy(); lo.name = lo.data.name = name('Low'); bpy.context.scene.collection.objects.link(lo)
    for m in list(lo.modifiers): lo.modifiers.remove(m)
    lo.parent = None; lo.matrix_world = src.matrix_world.copy()
    bm = bmesh.new(); bm.from_mesh(lo.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(lo.data); bm.free()
    co = coords(lo.data); hand, head, face = regions(co)
    w = np.minimum(np.minimum(1 - (1 - KEEP['hand']) * hand, 1 - (1 - KEEP['head']) * head), 1 - (1 - KEEP['face']) * face)
    vg = lo.vertex_groups.new(name='dec'); r = np.round(w, 2)
    for v in np.unique(r): vg.add(np.nonzero(r == v)[0].tolist(), float(v), 'REPLACE')
    n0 = len(lo.data.polygons)
    m = lo.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = P['tris'] / n0
    m.vertex_group = 'dec'; m.vertex_group_factor = 1.0; m.use_collapse_triangulate = True
    select_only(lo); bpy.ops.object.modifier_apply(modifier='dec')
    lo.vertex_groups.remove(lo.vertex_groups['dec'])
    plain_normals(lo)
    log('low', n0, '->', len(lo.data.polygons), 'tris;', len(lo.data.vertices), 'points; groups', len(lo.vertex_groups))


def plain_normals(o):
    """the imported file's own split normals cleared (new points made by the collapse and the halving would carry
    wrong ones: a crumpled shading), the surface shaded smooth"""
    select_only(o)
    try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    except Exception as e: log('normals', e)
    o.data.shade_smooth()


# ── lips: Meshy's face is a few large painted triangles (edges of 2-3 cm round the mouth). The mouth and brows are made
# finer by halving their edges (the paint's mapping is unchanged by it: each new point keeps its place on the triangle
# and its UV), then (where `slit`) one chain of edges from corner to corner along the parting line is split (a slit that
# can open; build_person.py's way) ──
FINE = (.007, 4)   # edges near the mouth and brows longer than this are halved, at most this many passes


def mouth_line():
    cx, zm, zc, mw = P['mouth']; k = (zc - zm) / (mw * mw)
    return cx, zm, k, mw


def stage_lips():
    lo = bpy.data.objects[name('Low')]; fy = src_front_y()
    cx, m0, k, mw = mouth_line(); exR, exL, ez, hw, hh = P['eyes']; bz = P['brow']
    line = lambda p: m0 + k * (p.x - cx) ** 2
    bm = bmesh.new(); bm.from_mesh(lo.data)
    def near(p):
        if p.y > fy + .035: return False
        mo = ((p.x - cx) / (mw * 1.45)) ** 2 + ((p.z - line(p)) / .016) ** 2 < 1
        br = min(abs(p.x - exR), abs(p.x - exL)) < hw * 1.5 and abs(p.z - bz) < .012
        return mo or br
    for it in range(FINE[1]):
        edges = [e for e in bm.edges if e.calc_length() > FINE[0] and (near(e.verts[0].co) or near(e.verts[1].co) or near((e.verts[0].co + e.verts[1].co) / 2))]
        if not edges: break
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        log('fine pass', it, len(edges), 'edges')
    if P['slit']:
        reg = [v for v in bm.verts if v.co.y < fy + .03 and abs(v.co.x - cx) < mw * 1.1 and abs(v.co.z - line(v.co)) < .006]
        ends = [min(reg, key=lambda v: (v.co.x - (cx + s * mw)) ** 2 + (v.co.z - (m0 + k * mw * mw)) ** 2) for s in (-1, 1)]
        inreg = set(reg); dist = {ends[0]: 0.0}; prev = {}; pq = [(0.0, id(ends[0]), ends[0])]; done = set()
        while pq:
            dv, _, v = heapq.heappop(pq)
            if v in done: continue
            done.add(v)
            if v is ends[1]: break
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in inreg or w in done: continue
                dev = (abs(v.co.z - line(v.co)) + abs(w.co.z - line(w.co))) / 2
                nd = dv + e.calc_length() * (1 + (dev / .0007) ** 2)
                if nd < dist.get(w, 1e9): dist[w] = nd; prev[w] = (v, e); heapq.heappush(pq, (nd, id(w), w))
        chain = []; v = ends[1]
        while v in prev: u, e = prev[v]; chain.append(e); v = u
        bmesh.ops.split_edges(bm, edges=chain)
        log('lips parted along', len(chain), 'edges')
        if P.get('lipFlood'):
            # (task PM3) which lip each point near the parting belongs to, by the mesh itself (not by the paint's line): the
            # faces of the mouth's middle filled from one clearly under the line, across every edge but the cut. Points the
            # line alone put on the wrong side hung as spikes across the open mouth (seen on the child, 20 Dec).
            lay = bm.verts.layers.int.get('lip') or bm.verts.layers.int.new('lip')
            mid = lambda f: f.calc_center_median()
            R = {f for f in bm.faces if all(abs(v.co.x - cx) < mw * .9 and abs(v.co.z - line(v.co)) < .02 and v.co.y < fy + .035 for v in f.verts)}
            seeds = [f for f in R if mid(f).z < line(mid(f)) - .005]
            low = set()
            if seeds:
                todo = [min(seeds, key=lambda f: abs(mid(f).x - cx) + abs(mid(f).z - (line(mid(f)) - .008)))]
                while todo:
                    f = todo.pop()
                    if f in low: continue
                    low.add(f)
                    for e in f.edges:
                        for g in e.link_faces:
                            if g in R and g not in low: todo.append(g)
            up = R - low
            for f in up:
                for v in f.verts: v[lay] = 1
            for f in low:
                for v in f.verts:
                    if v[lay] != 1: v[lay] = 2
            log('lips by the mesh:', len(low), 'faces under,', len(up), 'over')
    bm.to_mesh(lo.data); bm.free(); lo.data.update(); plain_normals(lo)
    log('face made finer;', len(lo.data.polygons), 'tris')


# ── rig: the clip skeleton's names (src/townsfolk-rig.ts) placed at Meshy's joints, plus a finger curl (Fingers,
# FingerTips); Meshy's 66 joints' weights summed onto them. L is the person's left (+x). ──
SIDE = ('UpperArm', 'LowerArm', 'Hand', 'Fingers', 'FingerTips', 'UpperLeg', 'LowerLeg', 'Foot')
FING = ('Index', 'Middle', 'Ring', 'Pinky')


def group_map(src_name):
    """Meshy's joint -> {our bone: share}"""
    n = src_name.replace('mixamorig:', '')
    if n in P.get('extra', {}): return P['extra'][n]
    if n == 'Hips': return {'Hips': 1}
    if n == 'Spine': return {'Spine': 1}
    if n == 'Spine1': return {'Spine': .5, 'Chest': .5}
    if n in ('Spine2', 'LeftShoulder', 'RightShoulder'): return {'Chest': 1}
    if n == 'Neck': return {'Neck': 1}
    if n in ('Head', 'HeadTop_End', 'headfront'): return {'Head': 1}
    for side, X in (('Left', 'L'), ('Right', 'R')):
        if not n.startswith(side): continue
        r = n[len(side):]
        if r == 'Arm': return {'UpperArm' + X: 1}
        if r == 'ForeArm': return {'LowerArm' + X: 1}
        if r == 'Hand' or r.startswith('HandThumb'): return {'Hand' + X: 1}
        for f in FING:
            if r == 'Hand' + f + '1': return {'Fingers' + X: 1}
            if r.startswith('Hand' + f): return {'FingerTips' + X: 1}
        if r == 'UpLeg': return {'UpperLeg' + X: 1}
        if r == 'Leg': return {'LowerLeg' + X: 1}
        if r in ('Foot', 'ToeBase', 'Toe_End'): return {'Foot' + X: 1}
    raise KeyError(src_name)


def bone_list():
    J = {k: Vector(v) for k, v in src_joints().items()}
    mean = lambda ns: sum((J[n] for n in ns), Vector()) / len(ns)
    B = [('Hips', J['Hips'], J['Spine'], None), ('Spine', J['Spine'], J['Spine2'], 'Hips'), ('Chest', J['Spine2'], J['Neck'], 'Spine'),
         ('Neck', J['Neck'], J['Head'], 'Chest'), ('Head', J['Head'], J['HeadTop_End'], 'Neck')]
    for side, X in (('Left', 'L'), ('Right', 'R')):
        j = lambda r: J[side + r]
        fs = [f for f in FING if side + 'Hand' + f + '1' in J]   # (the gardener's hands have the middle finger only)
        fk = mean([side + 'Hand' + f + '1' for f in fs]); ft = mean([side + 'Hand' + f + '2' for f in fs]); tip = mean([side + 'Hand' + f + '4' for f in fs])
        B += [('UpperArm' + X, j('Arm'), j('ForeArm'), 'Chest'), ('LowerArm' + X, j('ForeArm'), j('Hand'), 'UpperArm' + X),
              ('Hand' + X, j('Hand'), fk, 'LowerArm' + X), ('Fingers' + X, fk, ft, 'Hand' + X), ('FingerTips' + X, ft, tip, 'Fingers' + X),
              ('UpperLeg' + X, j('UpLeg'), j('Leg'), 'Hips'), ('LowerLeg' + X, j('Leg'), j('Foot'), 'UpperLeg' + X),
              ('Foot' + X, j('Foot'), j('ToeBase'), 'LowerLeg' + X)]
    for n, h, t, p in P.get('cloth', []): B.append((n, Vector(h), Vector(t), p))
    return B


def stage_rig():
    lo = bpy.data.objects[name('Low')]
    old = bpy.data.objects.get(name('Rig'))
    if old: bpy.data.objects.remove(old)
    arm = bpy.data.armatures.new(name('Rig')); rig = bpy.data.objects.new(name('Rig'), arm); bpy.context.scene.collection.objects.link(rig)
    select_only(rig); bpy.ops.object.mode_set(mode='EDIT')
    for n, h, t, p in bone_list():
        b = arm.edit_bones.new(n); b.head = h; b.tail = t if (t - h).length > 1e-4 else h + Vector((0, 0, .05)); b.roll = 0
        if p: b.parent = arm.edit_bones[p]; b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    # the weights: Meshy's joints summed onto ours
    names = [b.name for b in arm.bones]; col = {n: i for i, n in enumerate(names)}
    src_groups = {g.index: group_map(g.name) for g in lo.vertex_groups}
    W = np.zeros((len(lo.data.vertices), len(names)), dtype=np.float32)
    for v in lo.data.vertices:
        for g in v.groups:
            for t, s in src_groups[g.group].items(): W[v.index, col[t]] += g.weight * s
    # four at most, normalised (the game's skin takes four)
    top = np.argsort(-W, axis=1)[:, :4]; keep = np.zeros_like(W); rows = np.arange(len(W))[:, None]
    keep[rows, top] = W[rows, top]; keep[keep < .01] = 0; s = keep.sum(1, keepdims=True); keep /= np.maximum(s, 1e-6)
    lone = np.nonzero(s[:, 0] < 1e-6)[0]
    if len(lone): log('points with no weight:', len(lone), '-> Hips'); keep[lone, col['Hips']] = 1
    lo.vertex_groups.clear()
    for n in names:
        g = lo.vertex_groups.new(name=n); w = keep[:, col[n]]
        for val in np.unique(np.round(w[w > 0], 3)):
            g.add(np.nonzero(np.round(w, 3) == val)[0].tolist(), float(val), 'REPLACE')
    for m in [m for m in lo.modifiers if m.type == 'ARMATURE']: lo.modifiers.remove(m)
    m = lo.modifiers.new('Armature', 'ARMATURE'); m.object = rig
    rig.show_in_front = True
    log('rig', len(names), 'bones; weights from', len(src_groups), 'joints')


# ── hang: the arms lowered from the A-pose to hang at the sides (the clips' rest), applied as the new rest ──
HANG_OUT = math.radians(9)
HANG_FWD = math.radians(4)
ELBOW = math.radians(6)   # the forearm a little forward of the upper arm (a soft elbow)


def stage_hang():
    lo = bpy.data.objects[name('Low')]; rig = bpy.data.objects[name('Rig')]
    select_only(rig); bpy.ops.object.mode_set(mode='POSE')
    for s, X in ((1, 'L'), (-1, 'R')):
        for bn, extra in (('UpperArm', 0), ('LowerArm', ELBOW)):
            bpy.context.view_layer.update()
            pb = rig.pose.bones[bn + X]
            cur = (pb.tail - pb.head).normalized()   # in the armature's space, as posed so far
            want = Vector((s * math.sin(HANG_OUT), -math.sin(HANG_FWD + extra), -math.cos(HANG_OUT))).normalized()
            rot = cur.rotation_difference(want).to_matrix().to_4x4()
            pb.rotation_mode = 'QUATERNION'
            M = pb.matrix.copy(); loc = M.translation.copy()
            Mn = rot @ Matrix.Translation(-loc) @ M; Mn.translation = loc
            pb.matrix = Mn
    bpy.context.view_layer.update()
    bpy.ops.object.mode_set(mode='OBJECT')
    select_only(lo)
    mod = next(m for m in lo.modifiers if m.type == 'ARMATURE'); bpy.ops.object.modifier_apply(modifier=mod.name)
    select_only(rig); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    m = lo.modifiers.new('Armature', 'ARMATURE'); m.object = rig
    log('arms hung')


# ── face: the lids (a shell of the eyelid's own paint over each eye, folded into the lash line at rest, spread down over
# the eye by the shape `blink`), a dark mouth behind parted lips, and the shapes the game's face drives by name
# (kit/face-rig.ts): smile, open, press, browUp, browSad. The painted eyes cannot turn. ──
LID = {'cols': 12, 'rows': 6, 'over': 1.15, 'lift': .0016,
       # (task AN4) the lid's ends come to a point at the eye's corners (a floor of a quarter of its height left a square
       # step there: jagged close up)
       'corner': .06, 'fold': .00005}


def tri_uv(me, poly_i, p):
    """the UV at point p on triangle poly_i (barycentric)"""
    poly = me.polygons[poly_i]; vs = [me.vertices[i].co for i in poly.vertices[:3]]; ls = list(poly.loop_indices)[:3]
    uv = me.uv_layers.active.data
    a, b, c = (np.array(v) for v in vs); pp = np.array(p)
    v0, v1, v2 = b - a, c - a, pp - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
    den = d00 * d11 - d01 * d01 or 1e-12; w1 = (d11 * d20 - d01 * d21) / den; w2 = (d00 * d21 - d01 * d20) / den; w0 = 1 - w1 - w2
    return tuple(w0 * np.array(uv[ls[0]].uv) + w1 * np.array(uv[ls[1]].uv) + w2 * np.array(uv[ls[2]].uv))


def surface(bvh, x, z):
    hit = bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)), 2)
    return (hit[0], hit[1], hit[2]) if hit[0] is not None else (None, None, None)


def darkest_uv(lo):
    """a texel of the darkest paint (for the inside of the mouth)"""
    im = bpy.data.images[name('Colour')]; n = im.size[0]
    px = np.empty(n * n * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(n, n, 4)[:, :, :3]
    s = 16; sm = px[:n // s * s, :n // s * s].reshape(n // s, s, n // s, s, 3)
    lum = sm.mean(4); m = lum.mean((1, 3)) + lum.std((1, 3)) * 2
    i, j = np.unravel_index(np.argmin(m), m.shape)
    return ((j + .5) * s / n, (i + .5) * s / n)


_PX = {}
def map_at(uv, which='Normal', r=0):
    """(task AN4) a map's value at a UV, and (r > 0) how much it varies in the (2r+1)^2 texels round it"""
    if which not in _PX:
        im = bpy.data.images[name(which)]; n = im.size[0]; px = np.empty(n * n * 4, dtype=np.float32); im.pixels.foreach_get(px)
        _PX[which] = px.reshape(n, n, 4)[:, :, :3]
    a = _PX[which]; n = a.shape[0]; y, x = min(n - 1, max(0, int(uv[1] * n))), min(n - 1, max(0, int(uv[0] * n)))
    if not r: return a[y, x]
    w = a[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1].reshape(-1, 3); return a[y, x], float(w.std(0).mean())


def paint_at(uv):
    """the colour paint at a UV (the reduced colour map)"""
    if 'px' not in _PX:
        im = bpy.data.images[name('Colour')]; n = im.size[0]; px = np.empty(n * n * 4, dtype=np.float32); im.pixels.foreach_get(px)
        _PX['px'] = px.reshape(n, n, 4)[:, :, :3]; _PX['n'] = n
    n = _PX['n']; return _PX['px'][min(n - 1, max(0, int(uv[1] * n))), min(n - 1, max(0, int(uv[0] * n)))]


def stage_face():
    _PX.clear()
    lo = bpy.data.objects[name('Low')]
    for n in ('LidL', 'LidR', 'MouthIn'):
        if name(n) in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[name(n)])
    if lo.data.shape_keys:
        select_only(lo); bpy.ops.object.shape_key_remove(all=True)
    tmp = lo.copy(); tmp.data = lo.data.copy(); tmp.modifiers.clear(); bpy.context.scene.collection.objects.link(tmp)
    bvh = BVHTree.FromObject(tmp, bpy.context.evaluated_depsgraph_get()); me = tmp.data
    exR, exL, ez, hw, hh = P['eyes']
    parts = []
    lid_basis, lid_blink = [], []
    shared = {}   # (AN4 third pass) the lid's skin point, chosen over both eyes' surroundings at once and used for both
    for side, ex in (('R', exR), ('L', exL)):
        C, R = LID['cols'], P.get('lidRows', LID['rows']); HW, HH = hw * LID['over'], hh * LID['over']
        verts, uvs, closed, nrms = [], [], [], []
        for i in range(C + 1):
            u = -1 + 2 * i / C; x = ex + u * HW; cap = math.sqrt(max(0., 1 - u * u)) ** .8
            top = ez + HH * max(cap, LID['corner']); bot = ez - HH * max(cap, LID['corner']) * 1.02
            for j in range(R + 1):
                t = j / R
                # where it lies, closed: from the lash line at the top down to the lower lid
                pz = top + (bot - top) * t; hit, nrm, fi = surface(bvh, x, pz)
                if hit is None: hit, nrm = Vector((x, -.08, pz)), Vector((0, -1, 0))
                closed.append(hit + nrm * P.get('lidLift', LID['lift'])); nrms.append(nrm.normalized())
                # at rest: folded into the lash line
                h0, n0, _ = surface(bvh, x, top); h0 = h0 if h0 is not None else hit
                # (task AN4) its rows a hair apart (.05 mm), not one line: folded flat the triangles had no area, so no normal
                # could be kept on them (the closed lid was lit at random)
                verts.append((h0 + (n0 if n0 is not None else nrm) * P.get('lidLift', LID['lift']) + Vector((0, 0, -j * LID['fold']))))
                uvs.append(j == R)
        # its paint: the eyelid's skin (one point above the eye) and, on its lower edge, the painted lash line (one point at
        # the top of the eye): one colour and a lash, so no seam of the atlas can cross it
        # (the eyelid's skin: of the points above the eye, the one whose paint is nearest the cheek's, so no liner, shadow
        # or crease is taken; the lash: the darkest of the points along the eye's top edge)
        cands = [surface(bvh, ex, ez + hh * (1.2 + .2 * i)) for i in range(10)]
        cands = [tri_uv(me, c[2], c[0]) for c in cands if c[0] is not None]
        ck = surface(bvh, ex, ez - hh * 3.2); cheek = paint_at(tri_uv(me, ck[2], ck[0])) if ck[0] is not None else np.array([.7, .5, .4])
        uv_skin = min(cands, key=lambda u: np.linalg.norm(paint_at(u) - cheek)) if cands else (0, 0)
        # (task AN4) the whole lid is one point of the maps, so that point decides how the closed eye reads: one of the face's
        # skin round the eye (above it, beside it, the cheek), nearest the cheek's colour, where the paint does not change
        # nearby (the compressed, filtered map blends a point's neighbours in) and where the normal map is flat (a tilted
        # normal there lit the whole lid as one pale or grey disc)
        if P.get('lidPick', True):
            pool = []
            for gx in np.linspace(-2.6, 2.6, 9):
                for gz in np.linspace(-4.2, 3.4, 13):
                    if abs(gx) < 1.25 and abs(gz) < 1.4: continue   # not the painted eye itself
                    c = surface(bvh, ex + gx * hw, ez + gz * hh)
                    if c[0] is not None: pool.append(tri_uv(me, c[2], c[0]))
            # the colour wanted: the skin round the eye as a whole (the median of the ring: Meshy baked light into the paint,
            # and the cheek below the eye is its brightest, so a lid of the cheek's paint read as a pale disc)
            ring = np.median(np.array([map_at(u, 'Colour') for u in pool]), axis=0) if pool else cheek
            def cost(u):
                col, cs = map_at(u, 'Colour', 2); nr, ns = map_at(u, 'Normal', 2)
                return float(np.linalg.norm(col - ring)) + 1.5 * cs + 2 * float(np.linalg.norm(nr - np.array([.5, .5, 1.]))) + 2 * ns
            # (AN4 third pass) one skin point for both lids: each side alone could pick its own (the child's left took a
            # redder, brighter spot than its right: one lid read dark and warm against the other); the second eye weighs the
            # first's choice against its own and keeps it unless clearly worse
            if pool: uv_skin = min(pool + [uv_skin], key=cost)
            if 'skin' in shared and cost(shared['skin']) < cost(uv_skin) + .12: uv_skin = shared['skin']
            shared.setdefault('skin', uv_skin)
        las = [surface(bvh, ex, ez + hh * (.5 + .1 * i)) for i in range(8)]
        las = [tri_uv(me, c[2], c[0]) for c in las if c[0] is not None]
        uv_lash = min(las, key=lambda u: float(paint_at(u).sum())) if las else uv_skin
        if P.get('lidPick', True):
            if las: uv_lash = min(las, key=lambda u: float(paint_at(u).sum()) + 3 * map_at(u, 'Colour', 2)[1] + float(np.linalg.norm(map_at(u) - np.array([.5, .5, 1.]))))
            log('lid', side, 'skin', np.round(map_at(uv_skin, 'Colour'), 2), 'normal', np.round(map_at(uv_skin), 2), 'cheek', np.round(cheek, 2), 'ring', np.round(ring, 2))
        uvs = [uv_lash if q else uv_skin for q in uvs]
        bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
        bv = [bm.verts.new(v) for v in verts]
        for i in range(C):
            for j in range(R):
                a, b, c, d = i * (R + 1) + j, (i + 1) * (R + 1) + j, (i + 1) * (R + 1) + j + 1, i * (R + 1) + j + 1
                # (task AN4) wound to face out of the head (-y), as its normals do: wound the other way it was a back face
                # seen from the front, and the people's two-sided material turned its normal inward (unlit, rim-washed: a
                # pale or grey disc where the eye closed)
                for tri in ((a, c, b), (a, d, c)):
                    f = bm.faces.new([bv[q] for q in tri])
                    # (task PM3, `lidBand`) one paint per face: the skin, and the last row the lash (a face with both
                    # spread the atlas between them over the lid: a mosaic)
                    for l, q in zip(f.loops, tri): l[uvl].uv = (uv_lash if j == R - 1 else uv_skin) if P.get('lidBand') else uvs[q]
        mm = bpy.data.meshes.new(name('Lid') + side); bm.to_mesh(mm); bm.free()
        if P.get('lidNormals'):
            # (task PM3) the lid is lit as the skin it closes over: smooth, its normals the face's at the closed place (the
            # file's normals are the rest shape's, where the shell lies folded into the lash line and they mean nothing)
            mm.shade_smooth(); mm.normals_split_custom_set_from_vertices([tuple(n) for n in nrms])
        o = bpy.data.objects.new(name('Lid') + side, mm); bpy.context.scene.collection.objects.link(o); parts.append(o)
        o['closed'] = [c for v in closed for c in v]
    # the mouth's dark (behind parted lips)
    if P['slit']:
        cx, m0, k, mw = mouth_line(); hit, _, _ = surface(bvh, cx, m0); yl = hit.y if hit is not None else -.08
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=1)
        for v in bm.verts: v.co = Vector((cx + v.co.x * mw * .85, yl + .022 + v.co.y * .012, m0 - .004 + v.co.z * .009))
        uvl = bm.loops.layers.uv.new('UVMap'); du = darkest_uv(lo)
        for f in bm.faces:
            for l in f.loops: l[uvl].uv = du
        mm = bpy.data.meshes.new(name('MouthIn')); bm.to_mesh(mm); bm.free()
        o = bpy.data.objects.new(name('MouthIn'), mm); bpy.context.scene.collection.objects.link(o); parts.append(o)
    bpy.data.objects.remove(tmp)
    # joined in, rigid to the head, the body's material
    nbody = len(lo.data.vertices)
    for o in parts:
        g = o.vertex_groups.new(name='Head'); g.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
        o.data.materials.clear()
        for mt in lo.data.materials: o.data.materials.append(mt)
    lidpts = {}
    off = nbody
    for o in parts:
        if 'closed' in o: lidpts[off] = np.array(o['closed']).reshape(-1, 3)
        off += len(o.data.vertices)
    select_only(lo, *parts); bpy.context.view_layer.objects.active = lo; bpy.ops.object.join()
    for o in [lo]: o.data.shade_smooth() if False else None
    log('lids and mouth joined;', len(lo.data.polygons), 'tris')
    # ── the shapes ──
    co = coords(lo.data); x, y, z = co[:, 0], co[:, 1], co[:, 2]
    head = np.zeros(len(co), bool); head[nbody:] = True   # the parts just joined (kept out of the skin's shapes)
    fy = float(co[:nbody][(np.abs(x[:nbody] - (exR + exL) / 2) < .01) & (np.abs(z[:nbody] - ez) < .01)][:, 1].min()) if True else -.08
    cx, m0, k, mw = mouth_line(); line = m0 + k * (x - cx) ** 2; mcx = cx
    skin = (y < fy + .045) & (np.abs(x - (exR + exL) / 2) < .09) & (z > P['chin'] - .04) & (z < P['brow'] + .04) & ~head
    def add_key(nm, disp):
        if not lo.data.shape_keys: lo.shape_key_add(name='Basis', from_mix=False)
        kb = lo.shape_key_add(name=nm, from_mix=False)
        kb.data.foreach_set('co', (co + disp).astype(np.float32).ravel()); kb.value = 0
    def gauss(gx, gz, rx, rz): return np.exp(-(((x - gx) / rx) ** 2 + ((z - gz) / rz) ** 2))
    # blink: the lids spread from the lash line over the eyes
    d = np.zeros_like(co)
    for o0, pts in lidpts.items(): d[o0:o0 + len(pts)] = pts - co[o0:o0 + len(pts)]
    add_key('blink', d)
    # smile: the corners up, out and back; the cheeks lift
    d = np.zeros_like(co)
    for s in (1, -1):
        w = gauss(mcx + s * mw, m0 + k * mw * mw, .013, .011) * skin
        d += np.outer(w, (s * .0022, .0016, .0040))
        w2 = gauss(mcx + s * (mw + .01), m0 + .016, .016, .012) * skin
        d += np.outer(w2, (0, -.0008, .0016))
    add_key('smile', d)
    # open: below the parting the jaw turns down about a hinge under the ears; with a slit the two lips part, without one
    # the skin between them stretches (a beard or a painted grin)
    side = np.zeros(len(co)); cnt = np.zeros(len(co))
    for poly in lo.data.polygons:
        c = poly.center; dz = c.z - (m0 + k * (c.x - cx) ** 2)
        for vi in poly.vertices: side[vi] += dz; cnt[vi] += 1
    side /= np.maximum(cnt, 1)
    below = np.where(np.abs(z - line) < .006, side < 0, z < line)   # (near the parting, by the faces a point belongs to)
    if 'lip' in lo.data.attributes:   # (task PM3) the mouth's middle: which lip, by the mesh (stage_lips lipFlood)
        lip = np.zeros(len(co), dtype=np.int32); lo.data.attributes['lip'].data.foreach_get('value', lip)
        below = np.where(lip == 2, True, np.where(lip == 1, False, below))
    jawreg = (z > P['chin'] - .035) & (y < fy + .06) & (np.abs(x - mcx) < .085) & ~(head & ~np.isin(np.arange(len(co)), []))
    soft = 1.0 if P['slit'] else smooth(line + .001, line - .006, z)
    wj = smooth(.08, .05, np.abs(x - mcx)) * smooth(P['chin'] - .04, P['chin'] - .01, z) * jawreg * np.where(P['slit'], below, 1) * soft
    if P.get('lipTaper'):
        # (task PM3) the cut's ends stay closed and the lower lip opens most in the middle (a lens, not a box)
        nearl = smooth(.014, .004, np.abs(z - line)); taper = smooth(mw * 1.08, mw * .4, np.abs(x - mcx))
        wj = wj * (1 - nearl * (1 - taper))
    mouth_in = np.zeros(len(co), bool)
    if P['slit']:
        mi0 = nbody + sum(len(o_) for o_ in lidpts.values()); mouth_in[mi0:] = True
        wj = np.where(mouth_in, (z < m0 - .004).astype(float), wj)
    wj = np.where(head & ~mouth_in, 0, wj)
    J = src_joints(); piv = np.array([mcx, J['Head'][1], m0 + .012]); a = math.radians(10 if P['slit'] else 7)
    rel = co - piv; ry = rel[:, 1] * math.cos(a) - rel[:, 2] * math.sin(a); rz = rel[:, 1] * math.sin(a) + rel[:, 2] * math.cos(a)
    d = (np.stack([rel[:, 0], ry, rz], 1) + piv - co) * wj[:, None]
    if P['slit']:
        up = smooth(.0001, 0, np.abs(z - line) - .004) * ~below * skin * (np.abs(x - mcx) < mw); d[:, 2] += up * .0012
    add_key('open', d)
    # press: the lips drawn together and thinned toward the line, the corners in a little
    near = (np.abs(z - line) < .009) & (np.abs(x - mcx) < mw * 1.15) & skin
    d = np.zeros_like(co); d[:, 2] = (line - z) * .4 * near * smooth(mw * 1.15, mw * .7, np.abs(x - mcx))
    d[:, 0] = -np.sign(x - mcx) * .0015 * near * smooth(mw * .3, mw, np.abs(x - mcx)); d[:, 1] = -.0005 * near
    add_key('press', d)
    # brows
    bz = P['brow']; bw = hw * 1.25
    d = np.zeros_like(co)
    for ex in (exR, exL): d += np.outer(gauss(ex, bz, bw * 1.4, .02) * skin, (0, -.0004, .0034))
    add_key('browUp', d)
    d = np.zeros_like(co); mid = (exR + exL) / 2
    for ex in (exR, exL):
        g = gauss(ex, bz, bw * 1.4, .02) * skin; inner = np.clip(1 - np.abs(x - mid) / np.abs(ex - mid), 0, 1)
        d[:, 2] += g * (inner * .0038 - (1 - inner) * .001); d[:, 0] += g * np.sign(mid - x) * .0008 * inner
    add_key('browSad', d)
    lo['nbody'] = nbody
    log('face shapes', [kb.name for kb in lo.data.shape_keys.key_blocks])


# ── mask: where the cloth is (a vertex colour, 1 cloth, 0 skin, hair and face), for the crowd's tint: the head whole,
# and wherever the paint is near the person's own skin colour (sampled on the cheeks) ──
def stage_mask():
    lo = bpy.data.objects[name('Low')]; me = lo.data
    im = bpy.data.images[name('Colour')]; n = im.size[0]
    px = np.empty(n * n * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(n, n, 4)[:, :, :3]
    uv = np.empty(len(me.loops) * 2, dtype=np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(len(me.loops), dtype=np.int64); me.loops.foreach_get('vertex_index', vi)
    col = px[np.clip((uv[:, 1] * n).astype(int), 0, n - 1), np.clip((uv[:, 0] * n).astype(int), 0, n - 1)]
    co = coords(me); J = src_joints()
    # the skin's colour: the cheeks, below each eye and out
    exR, exL, ez, hw, hh = P['eyes']
    cheek = (np.abs(co[vi, 2] - (ez - .025)) < .01) & ((np.abs(co[vi, 0] - exR) < .012) | (np.abs(co[vi, 0] - exL) < .012)) & (co[vi, 1] < -.03)
    skin = np.median(col[cheek], axis=0) if cheek.sum() > 3 else np.array([.75, .5, .38])
    d = np.linalg.norm(col - skin, axis=1) / max(np.linalg.norm(skin), .2)
    m = smooth(.18, .32, d)
    m = m * smooth(J['Neck'][2] + .01, J['Neck'][2] - .04, co[vi, 2])   # nothing above the neck
    per = np.zeros(len(co)); cnt = np.zeros(len(co)); np.add.at(per, vi, m); np.add.at(cnt, vi, 1); per /= np.maximum(cnt, 1)
    nb = lo.get('nbody', len(co)); per[nb:] = 0
    for a in [a.name for a in me.color_attributes]: me.color_attributes.remove(me.color_attributes[a])
    ca = me.color_attributes.new('Cloth', 'FLOAT_COLOR', 'POINT')
    rgba = np.zeros((len(co), 4), dtype=np.float32); rgba[:, 0] = per; rgba[:, 1] = per; rgba[:, 2] = per; rgba[:, 3] = 1
    ca.data.foreach_set('color', rgba.ravel()); me.color_attributes.active_color = ca
    log('cloth mask: skin', np.round(skin, 3), 'cloth share', round(float((per > .5).mean()), 3))


# ── material: Meshy's colour and normal maps at TEX (its roughness and metal are not used by the game's painted look) ──
def stage_material():
    lo = bpy.data.objects[name('Low')]; src = bpy.data.objects[name('Src')]
    sm = src.data.materials[0]; nt = sm.node_tree; bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    def tex_into(sock):
        l = next(l for l in nt.links if l.to_node == bsdf and l.to_socket.name == sock); n = l.from_node
        while n.type != 'TEX_IMAGE': n = n.inputs[next(i for i, s in enumerate(n.inputs) if s.is_linked)].links[0].from_node
        return n.image
    out = {}
    for key, sock in (('Colour', 'Base Color'), ('Normal', 'Normal')):
        im = tex_into(sock); nm = name(key); old = bpy.data.images.get(nm)
        if old: bpy.data.images.remove(old)
        c = im.copy(); c.name = nm; c.scale(TEX, TEX); c.pack(); out[key] = c
        if key == 'Normal': c.colorspace_settings.name = 'Non-Color'
    mat = bpy.data.materials.get(P['Name']) or bpy.data.materials.new(P['Name']); mat.use_nodes = True; nt2 = mat.node_tree
    for n in list(nt2.nodes): nt2.nodes.remove(n)
    o = nt2.nodes.new('ShaderNodeOutputMaterial'); b = nt2.nodes.new('ShaderNodeBsdfPrincipled'); nt2.links.new(b.outputs[0], o.inputs['Surface'])
    tc = nt2.nodes.new('ShaderNodeTexImage'); tc.image = out['Colour']; tn = nt2.nodes.new('ShaderNodeTexImage'); tn.image = out['Normal']
    nm = nt2.nodes.new('ShaderNodeNormalMap'); nt2.links.new(tc.outputs['Color'], b.inputs['Base Color'])
    nt2.links.new(tn.outputs['Color'], nm.inputs['Color']); nt2.links.new(nm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .6; b.inputs['Metallic'].default_value = 0
    mat.use_backface_culling = False   # (Meshy's cloth and hair are single sheets: drawn both sides)
    lo.data.materials.clear(); lo.data.materials.append(mat)
    log('material: maps at', TEX)


# ── export: the GLB (Draco, WebP, at rest, the shapes as morph targets), Meshy's embedded record carried into it, the
# sidecar the game reads, and the rig as code ──
def meshy_xmp():
    b = open(src_file(), 'rb').read(); m = re.search(rb'<\?xpacket begin=.*?<\?xpacket end=[^>]*>', b, re.S)
    return m.group(0).decode('utf-8', 'replace') if m else None


def glb_patch(path, extras):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
    j.setdefault('asset', {}).setdefault('extras', {}).update(extras)
    js = json.dumps(j, separators=(',', ':')).encode('utf-8'); js += b' ' * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + len(rest)
    with open(path, 'wb') as f: f.write(b[:8] + struct.pack('<I', total) + struct.pack('<I', len(js)) + b'JSON' + js + rest)


def stage_export():
    lo = bpy.data.objects[name('Low')]; rig = bpy.data.objects[name('Rig')]
    out = os.path.join(GAME, 'public', 'characters', P['who'] + '.glb')
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    if lo.data.shape_keys:
        for kb in lo.data.shape_keys.key_blocks: kb.value = 0
    bad = lo.data.validate(verbose=True)
    if bad: log('mesh corrected by validate')
    select_only(rig, lo)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False,
                              export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False,
                              export_yup=True, export_image_format='WEBP', export_image_quality=86,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                              export_tangents=False, export_extras=False, export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False)
    tid = re.search(r'rig-town-[a-z]+-([0-9a-f-]+)', src_file()).group(1)
    glb_patch(out, {'source': 'Meshy (Pro, customer-owned), rigging task ' + tid + '; reduced in authoring/characters/people/build_meshy_person.py',
                    'meshyXmp': meshy_xmp()})
    g = lambda v: [round(float(v[0]), 5), round(float(v[2]), 5), round(float(-v[1]), 5)]
    exR, exL, ez, hw, hh = P['eyes']; J = src_joints(); cx, m0, k, mw = mouth_line()
    info = {'height': P['height'], 'tris': len(lo.data.polygons), 'hips': round(rig.data.bones['Hips'].head_local.z, 5),
            'bones': {b.name: g(b.head_local) for b in rig.data.bones},
            'parents': {b.name: (b.parent.name if b.parent else None) for b in rig.data.bones},
            'eyes': {'R': g((exR, -.08, ez)), 'L': g((exL, -.08, ez))},
            'mouth': g((cx, -.1, m0)), 'headTop': g((0, 0, J['HeadTop_End'][2])),
            'shapes': [kb.name for kb in lo.data.shape_keys.key_blocks[1:]] if lo.data.shape_keys else [],
            'cloth': [c[0] for c in P.get('cloth', [])], 'curl': {}, 'painted': True, 'slit': P['slit']}
    co = coords(lo.data); gi = {gg.name: gg.index for gg in lo.vertex_groups}
    for X in 'LR':
        ids = {gi['Hand' + X], gi['Fingers' + X], gi['FingerTips' + X]}
        pts = np.array([co[v.index] for v in lo.data.vertices if sum(gg.weight for gg in v.groups if gg.group in ids) > .6])
        c = pts.mean(0); _, _, vt = np.linalg.svd(pts - c, full_matrices=False)
        hb = rig.data.bones['Hand' + X]; d = np.array(rig.data.bones['FingerTips' + X].tail_local - hb.head_local); d /= np.linalg.norm(d)
        nn = vt[2] - d * (vt[2] @ d); nn /= np.linalg.norm(nn)
        if nn[0] * np.sign(c[0]) > 0: nn = -nn
        a = np.cross(d, nn); a /= np.linalg.norm(a); info['curl'][X] = g(a)
    with open(out.replace('.glb', '.json'), 'w', encoding='utf-8', newline='\n') as f: json.dump(info, f, indent=1)
    ts = os.path.join(GAME, 'src', 'people', 'rigs', P['who'] + '.ts')
    body = ('// Written by authoring/characters/people/build_meshy_person.py (stage export): the rig of public/characters/'
            + P['who'] + '.glb, in the file\'s frame (glTF: y up, the person faces +z, their left is +x).\n'
            + 'import type { PersonRig } from \'../person-rig\';\n\nexport const ' + P['who'].upper() + '_RIG: PersonRig = '
            + json.dumps(info) + ';\n')
    with open(ts, 'w', encoding='utf-8', newline='\n') as f: f.write(body)
    log('exported', out, os.path.getsize(out), 'bytes;', len(lo.data.polygons), 'tris;', len(rig.data.bones), 'bones')


# ── save: the .blend keeps the finished low model, its rig and maps (Meshy's source mesh is removed from it: it stays
# in assets/third-party, read only) ──
def stage_save():
    for n in ('Src', 'SrcRig'):
        o = bpy.data.objects.get(name(n))
        if o: bpy.data.objects.remove(o)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, P['who'] + '.blend'), compress=True)
    log('saved', P['who'] + '.blend')


STAGES = ['load', 'low', 'lips', 'rig', 'hang', 'material', 'face', 'mask', 'export', 'save']


def setup(who):
    global P
    P = dict(PEOPLE[who]); P['Name'] = who.capitalize(); P['who'] = who; _J.clear()
    # (task AN4) every face's lids as PM3 made the child's: one paint per row with the lash on the last (no mosaic of the
    # atlas across it), nine rows, lit as the skin they close over (the rest shape folds them into one line: no normals)
    for k, v in (('lidBand', True), ('lidRows', 9), ('lidNormals', True)): P.setdefault(k, v)


def run(who, upto='save', start='load'):
    setup(who); go = False
    for s in STAGES:
        if s == start: go = True
        if go: globals()['stage_' + s]()
        if s == upto: break


if 'WHO' in globals():
    run(globals()['WHO'], globals().get('UPTO', 'save'), globals().get('START', 'load'))
elif __name__ == '__main__' and '--' in sys.argv:
    a = sys.argv[sys.argv.index('--') + 1:]
    run(a[0], a[1] if len(a) > 1 else 'save', a[2] if len(a) > 2 else 'load')
