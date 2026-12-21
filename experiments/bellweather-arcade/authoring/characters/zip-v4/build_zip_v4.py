# Zip v4 (task ZC5, 20 Dec 2026): the game's Zip remade from the model Meshy made from our reference sheet 49
# (assets/third-party/meshy/20261220/rig-zip-v4-trial-*/output.rigged_character_glb_url.glb: 30,000 triangles, 4K
# maps, Meshy's skin on a Mixamo-named skeleton of 66 joints; read only, git-ignored). Builds
# public/characters/zip-v4.glb + zip-v4.json in the same contract as zip-v3 (src/zip/zip-v3.ts builds both): the
# clip skeleton's names (Hips .. FootR, fingers 1-2), EyeL/R, Jaw, the crown's Lock bones, the scarf's ScarfKnot and
# ScarfA/B 1-3; the pieces ZipBody, ZipHead (skin and hair of the head, every face shape), ZipEyes (balls, lids, the
# mouth's inside), ZipRing, ZipScarf; the face shapes by v3's names (and a few more); the pattern fields (uv1, Color).
#
# Run (Blender 5.2, background; each stage saves a checkpoint .blend in CKPT so a later stage can start from it):
#   blender -b --factory-startup --python build_zip_v4.py -- [upto] [start]
# Stages, in order: STAGES below.
#
# Frame (as v3's): Blender Z up, he faces +Y, his left is -x, feet at z 0, metres. (Meshy's file faces -Y: turned.)
import bpy, bmesh, os, sys, glob, math, json, struct, re, heapq, time
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

HERE = os.path.dirname(os.path.abspath(globals().get('__file__', r'E:/Projects/VibeLearn/experiments/bellweather-arcade/authoring/characters/zip-v4/build_zip_v4.py')))
GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
REPO = os.path.normpath(os.path.join(GAME, '..', '..'))
MESHY = os.path.join(REPO, 'assets', 'third-party', 'meshy', '20261220')
SRC_RIG = glob.glob(os.path.join(MESHY, 'rig-zip-v4-trial-*', 'output.rigged_character_glb_url.glb'))[0]
SRC_HIGH = glob.glob(os.path.join(MESHY, 'zip-v4-trial-*', 'output.model_urls.pre_remeshed_glb.glb'))[0]
CKPT = os.environ.get('ZC5_CKPT', os.path.join(os.environ.get('TEMP', HERE), 'zc5-ckpt'))
OUT = os.environ.get('ZC5_OUT', os.path.join(GAME, 'public', 'characters', 'zip-v4.glb'))
TEX = 2048


def log(*a):
    print('[zip-v4]', *a, flush=True)


def coords(me):
    co = np.empty(len(me.vertices) * 3, dtype=np.float64); me.vertices.foreach_get('co', co); return co.reshape(-1, 3)


def set_coords(me, co):
    me.vertices.foreach_set('co', np.asarray(co, dtype=np.float32).ravel()); me.update()


def smooth(a, b, v):
    t = np.clip((np.asarray(v, dtype=np.float64) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def select_only(*objs):
    for x in bpy.data.objects: x.select_set(x in objs)
    bpy.context.view_layer.objects.active = objs[0]


def obj(n):
    return bpy.data.objects.get(n)


# ── load: Meshy's rigged file, turned to face +Y; welded (the file splits at its UV seams); its joints kept (turned) ──
def stage_load():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=SRC_RIG)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type == 'MESH' and len(o.data.vertices) < 100: bpy.data.objects.remove(o)
    me = next(o for o in bpy.data.objects if o.type == 'MESH'); arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    turn = Matrix.Rotation(math.pi, 4, 'Z')
    J = {}
    for b in arm.data.bones: J[b.name.replace('mixamorig:', '')] = list(turn @ (arm.matrix_world @ b.head_local))
    bpy.context.scene['srcJoints'] = json.dumps(J)
    body = me.copy(); body.data = me.data.copy(); body.name = body.data.name = 'Skin'
    bpy.context.scene.collection.objects.link(body)
    for m in list(body.modifiers): body.modifiers.remove(m)
    body.parent = None; body.matrix_world = Matrix.Identity(4)
    body.data.transform(turn @ me.matrix_world)
    for o in (me, arm): bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(body.data); n0 = len(bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(body.data); bm.free()
    select_only(body)
    try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    except Exception as e: log('normals', e)
    body.data.shade_smooth()
    co = coords(body.data)
    log('loaded', len(body.data.polygons), 'tris;', n0, '->', len(body.data.vertices), 'points; z', co[:, 2].min().round(4), co[:, 2].max().round(4))


def src_joints():
    return {k: Vector(v) for k, v in json.loads(bpy.context.scene['srcJoints']).items()}


# ── paint pictures: front orthographic renders of the colour alone (emission), for measuring the face's features ──
def paint_render(path, centre, size, res=1400, yaw=0):
    sc = bpy.context.scene
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: sc.render.engine = e; break
        except TypeError: pass
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.view_settings.view_transform = 'Standard'
    sc.render.film_transparent = True
    cam = obj('MeasureCam')
    if not cam:
        cam = bpy.data.objects.new('MeasureCam', bpy.data.cameras.new('MeasureCam')); sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = size; sc.camera = cam
    d = Vector((math.sin(math.radians(yaw)), math.cos(math.radians(yaw)), 0))
    cam.location = Vector(centre) + d * 2; cam.rotation_euler = (math.radians(90), 0, math.radians(180 - yaw))
    cam.data.clip_end = 5
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)


def emission_view(on):
    """the skin's material shown as its colour alone (on) or lit (off)"""
    sk = obj('Skin'); m = sk.data.materials[0]; nt = m.node_tree
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    em = nt.nodes.get('ZC5Emit') or nt.nodes.new('ShaderNodeEmission'); em.name = 'ZC5Emit'
    src = next(l.from_socket for l in nt.links if l.to_node == bsdf and l.to_socket.name == 'Base Color')
    if on:
        nt.links.new(src, em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
    else:
        nt.links.new(bsdf.outputs[0], out.inputs['Surface'])


def stage_measure():
    d = os.path.join(CKPT, 'measure'); os.makedirs(d, exist_ok=True)
    emission_view(True)
    paint_render(os.path.join(d, 'face-paint.png'), (0, 0, 1.42), .16)
    paint_render(os.path.join(d, 'head-paint.png'), (0, 0, 1.43), .32)
    paint_render(os.path.join(d, 'chest-paint.png'), (0, 0, 1.12), .24)
    paint_render(os.path.join(d, 'head-side-paint.png'), (0, 0, 1.43), .32, yaw=90)
    emission_view(False)


# ── high: the full-detail mesh (1.4M triangles, no paint) brought onto the rigged one (scale, turn, then the small
# shift that best lays it on the 30k surface: 0.15 mm apart on average), cut to the head above the neck, its ears
# taken off (Desmic: Zip has no ears) and the skull under them made whole ──
NECK_Z = 1.275          # the cut: the body below, the head above (the head's own cut NECK_GAP higher; a strip joins them)
NECK_GAP = .002
EARS = {'c': (-.010, 1.391), 'r': (.026, .032)}   # each ear's place: (y, z) centre and radii


def load_high():
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=SRC_HIGH)
    new = [o for o in bpy.data.objects if o not in before]
    hi = next(o for o in new if o.type == 'MESH')
    for o in new:
        if o is not hi: bpy.data.objects.remove(o)
    hi.name = hi.data.name = 'High'
    select_only(hi)
    try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    except Exception as e: log('normals', e)
    hi.data.transform(hi.matrix_world); hi.matrix_world = Matrix.Identity(4); hi.parent = None
    co = coords(hi.data); lo = coords(obj('Skin').data)
    s = (lo[:, 2].max() - lo[:, 2].min()) / (co[:, 2].max() - co[:, 2].min())
    c2 = co.copy(); c2[:, :2] *= -1
    t = (lo.max(0) + lo.min(0)) / 2 - s * (c2.max(0) + c2.min(0)) / 2; t[2] = lo[:, 2].min() - s * c2[:, 2].min()
    hi.data.transform(Matrix.Translation(Vector(t)) @ Matrix.Scale(s, 4) @ Matrix.Rotation(math.pi, 4, 'Z'))
    for it in range(4):
        bvh = BVHTree.FromObject(hi, bpy.context.evaluated_depsgraph_get())
        off = np.array([np.array(bvh.find_nearest(Vector(p))[0]) - p for p in lo[::5]])
        hi.data.transform(Matrix.Translation(Vector(-off.mean(0))))
    d = [bvh.find_nearest(Vector(p))[3] for p in lo[::9]]
    log('high laid on the rigged mesh: scale %.5f, mean gap %.3f mm' % (s, np.mean(d) * 1000))
    return hi


def skull_fit(co, ring):
    """|x| of the skull beside an ear as a quadric in (y, z), fitted on the ring round it"""
    y, z = co[ring, 1], co[ring, 2]
    A = np.stack([np.ones_like(y), y, z, y * y, y * z, z * z], 1)
    k, *_ = np.linalg.lstsq(A, np.abs(co[ring, 0]), rcond=None)
    return lambda yy, zz: k[0] + k[1] * yy + k[2] * zz + k[3] * yy * yy + k[4] * yy * zz + k[5] * zz * zz


def zipper(bm, A, B, ca, cb, key):
    """join two closed loops of points (A inner, B outer) by triangles, walking round both by angle (key: point ->
    2D for the angle about centres ca, cb)"""
    ang = lambda v, c: math.atan2(key(v)[1] - c[1], key(v)[0] - c[0])
    A = sorted(A, key=lambda v: ang(v, ca)); B = sorted(B, key=lambda v: ang(v, cb))
    aa = [ang(v, ca) for v in A]; bb = [ang(v, cb) for v in B]; na, nb = len(A), len(B); i = j = 0; out = []
    while i < na or j < nb:
        an = aa[(i + 1) % na] + (2 * math.pi if i + 1 >= na else 0) if i < na else 1e9
        bn = bb[(j + 1) % nb] + (2 * math.pi if j + 1 >= nb else 0) if j < nb else 1e9
        f = (A[i % na], A[(i + 1) % na], B[j % nb]) if an <= bn else (A[i % na], B[(j + 1) % nb], B[j % nb])
        if an <= bn: i += 1
        else: j += 1
        try: out.append(bm.faces.new(f))
        except ValueError: pass
    return out


def remove_ears(hi):
    """each ear's place (an ellipse in y, z on his side) cut out of the surface and filled by a regular grid laid on
    the skull's quadric (fitted on the ring round it), joined to the cut's edge by a strip"""
    E = EARS; cy, cz = E['c']; ry, rz = E['r']; st = .0015
    bm = bmesh.new(); bm.from_mesh(hi.data)
    for side in (1, -1):
        bm.verts.ensure_lookup_table()
        co = np.array([v.co[:] for v in bm.verts])
        e = ((co[:, 1] - cy) / ry) ** 2 + ((co[:, 2] - cz) / rz) ** 2
        ear = (e < 1) & (co[:, 0] * side > .03)
        ringm = (e >= 1.05) & (e < 1.8) & (co[:, 0] * side > .03)
        # (the ring's skull: its outermost surface beside the ear, not hair hanging over it)
        fit = skull_fit(co, np.nonzero(ringm)[0])
        bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(ear)[0]], context='VERTS')
        # loose bits the cut left (pieces no longer joined to the head)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        rimv = list({v for ed in bm.edges if ed.is_boundary for v in ed.verts
                     if ((v.co.y - cy) / ry) ** 2 + ((v.co.z - cz) / rz) ** 2 < 1.25 and v.co.x * side > .03})
        # the grid inside, a margin from the edge
        ys = np.arange(cy - ry, cy + ry + 1e-9, st); zs = np.arange(cz - rz, cz + rz + 1e-9, st)
        grid = {}
        for i, y in enumerate(ys):
            for j, z in enumerate(zs):
                if ((y - cy) / (ry - .0025)) ** 2 + ((z - cz) / (rz - .0025)) ** 2 < 1:
                    grid[i, j] = bm.verts.new((side * fit(y, z), y, z))
        gf = []
        for (i, j), v in grid.items():
            q = [grid.get(k) for k in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            if all(q): gf += [bm.faces.new((q[0], q[1], q[2])), bm.faces.new((q[0], q[2], q[3]))]
        gb = list({v for f in gf for ed in f.edges if len(ed.link_faces) == 1 for v in ed.verts})
        strip = zipper(bm, gb, rimv, (cy, cz), (cy, cz), lambda v: (v.co.y, v.co.z))
        log('ear', side, 'cut:', int(ear.sum()), 'points; grid', len(grid), '; strip', len(strip), 'to', len(rimv), 'edge points')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(hi.data); bm.free(); hi.data.update()


def cut_eyes_high(hi):
    """the painted eyes' openings cut out of the full-detail surface (its faces in front whose middle is inside)"""
    me = hi.data; fc = face_centres(me)
    dead = np.zeros(len(fc), bool)
    for s in (1, -1): dead |= inside_poly(fc[:, [0, 2]], eye_outline(s)) & (fc[:, 1] > .03)
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.nonzero(dead)[0]], context='FACES_ONLY')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.to_mesh(me); bm.free(); me.update()
    log('eye openings cut:', int(dead.sum()), 'faces')


def stage_high():
    hi = load_high()
    bm = bmesh.new(); bm.from_mesh(hi.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, NECK_Z + NECK_GAP), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(hi.data); bm.free()
    hi_full = hi.copy(); hi_full.data = hi.data.copy(); hi_full.name = hi_full.data.name = 'HighFull'
    bpy.context.scene.collection.objects.link(hi_full); hi_full.hide_render = True     # (uncut: the sockets, for the balls)
    remove_ears(hi)
    cut_eyes_high(hi)
    hi.data.shade_smooth()
    log('head high:', len(hi.data.polygons), 'faces')


# ── low: the head decimated from the full detail (the face's region and the rest each to its own count: the collapse
# keeps its points where the forms turn: lids, lips, nose, the locks' edges), the body from the rigged mesh (Meshy's
# UVs, paint and skin weights carried) a little reduced away from the hands ──
HEAD_TRIS = {'face': 5600, 'rest': 4400}
BODY_TRIS = 22000


def face_zone(co):
    """the face's front, brows to chin, cheek to cheek (the head's own frame)"""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    return (np.abs(x) < .072) & (z > 1.315) & (z < 1.47) & (y > .015)


def decimate_selected(o, sel_faces, target):
    """the collapse on the chosen faces only, to about `target` of them"""
    select_only(o); me = o.data
    n = int(sel_faces.sum())
    if n <= target: return
    me.polygons.foreach_set('select', sel_faces)
    me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool)); me.edges.foreach_set('select', np.zeros(len(me.edges), bool))
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE')
    bpy.ops.object.mode_set(mode='OBJECT'); me.polygons.foreach_set('select', sel_faces); me.update()
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.decimate(ratio=target / n, use_symmetry=False)
    bpy.ops.mesh.quads_convert_to_tris(quad_method='BEAUTY', ngon_method='BEAUTY')
    bpy.ops.object.mode_set(mode='OBJECT')


def face_centres(me):
    c = np.empty(len(me.polygons) * 3); me.polygons.foreach_get('center', c); return c.reshape(-1, 3)


def stage_low():
    hi = obj('High')
    hd = hi.copy(); hd.data = hi.data.copy(); hd.name = hd.data.name = 'ZipHead'; bpy.context.scene.collection.objects.link(hd)
    fz = face_zone(face_centres(hd.data))
    decimate_selected(hd, ~fz, HEAD_TRIS['rest'])
    fz = face_zone(face_centres(hd.data))
    decimate_selected(hd, fz, HEAD_TRIS['face'])
    bm = bmesh.new(); bm.from_mesh(hd.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(hd.data); bm.free()
    hd.data.shade_smooth()
    log('head low:', len(hd.data.polygons), 'tris (face', int(face_zone(face_centres(hd.data)).sum()), ')')
    # the body: the rigged mesh below the neck's cut
    sk = obj('Skin')
    src = sk.copy(); src.data = sk.data.copy(); src.name = src.data.name = 'Src'; bpy.context.scene.collection.objects.link(src)
    src.hide_render = True
    sk.name = sk.data.name = 'ZipBody'
    bm = bmesh.new(); bm.from_mesh(sk.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, NECK_Z), plane_no=(0, 0, 1), clear_outer=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bm.to_mesh(sk.data); bm.free()
    J = src_joints(); hx = min(abs(J['LeftHand'][0]), abs(J['RightHand'][0])) - .015
    c = face_centres(sk.data)
    keep = (np.abs(c[:, 0]) > hx) | (c[:, 2] > NECK_Z - .012)      # the hands, and the neck's cut ring
    n0 = len(sk.data.polygons)
    decimate_selected(sk, ~keep, int((~keep).sum() - (n0 - BODY_TRIS)))
    sk.data.shade_smooth()
    log('body:', n0, '->', len(sk.data.polygons), 'tris')


# ── stitch: the head's open neck (NECK_GAP over the body's) joined to the body's cut by a strip of triangles, its lower
# points copies of the body's (same place), so the two meshes meet without a crack ──
def orient(faces, out):
    """faces turned so their normal agrees with out(centre) (a direction that points out of the surface there)"""
    n = 0
    for f in faces:
        if f.is_valid and f.normal.dot(out(f.calc_center_median())) < 0: f.normal_flip(); n += 1
    return n


def boundary_loops(verts):
    """the closed loops of boundary edges through the given boundary vertices, longest first (as vertex lists)"""
    left = set(verts); loops = []
    while left:
        v0 = left.pop(); loop = [v0]; prev = None; v = v0
        while True:
            nxt = [e.other_vert(v) for e in v.link_edges if e.is_boundary and e.other_vert(v) is not prev]
            nxt = [w for w in nxt if w in left or (w is v0 and len(loop) > 2)]
            if not nxt or nxt[0] is v0: break
            prev, v = v, nxt[0]; left.discard(v); loop.append(v)
        loops.append(loop)
    return sorted(loops, key=len, reverse=True)


def drop_islands(bm, keep_min=200):
    """pieces of the surface no longer joined to the rest (bits a cut left) removed"""
    seen = set(); dead = []
    for f0 in bm.faces:
        if f0 in seen: continue
        comp = [f0]; seen.add(f0); i = 0
        while i < len(comp):
            for e in comp[i].edges:
                for g in e.link_faces:
                    if g not in seen: seen.add(g); comp.append(g)
            i += 1
        if len(comp) < keep_min: dead += comp
    if dead:
        bmesh.ops.delete(bm, geom=dead, context='FACES')
    return len(dead)


def boundary_loop(me, z, tol=.0015):
    bm = bmesh.new(); bm.from_mesh(me)
    es = [e for e in bm.edges if e.is_boundary and all(abs(v.co.z - z) < tol for v in e.verts)]
    vs = {v.index: v.co.copy() for e in es for v in e.verts}
    bm.free()
    c = sum(vs.values(), Vector()) / len(vs)
    order = sorted(vs, key=lambda i: math.atan2(vs[i].y - c.y, vs[i].x - c.x))
    return order, [vs[i] for i in order], c


def stage_stitch():
    hd = obj('ZipHead'); bd = obj('ZipBody')
    # the head's neck ring made as fine as the body's (the collapse left it coarse)
    bm = bmesh.new(); bm.from_mesh(hd.data)
    for it in range(4):
        es = [e for e in bm.edges if e.is_boundary and e.calc_length() > .0055 and all(v.co.z < NECK_Z + NECK_GAP + .0015 for v in e.verts)]
        if not es: break
        bmesh.ops.subdivide_edges(bm, edges=es, cuts=1)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method='BEAUTY', ngon_method='BEAUTY')
    refine(bm, lambda p: p.z < NECK_Z + .03, .009, passes=3)
    bm.to_mesh(hd.data); bm.free()
    hi_, hp, hc = boundary_loop(hd.data, NECK_Z + NECK_GAP)
    bi_, bp, bc = boundary_loop(bd.data, NECK_Z)
    bm = bmesh.new(); bm.from_mesh(hd.data); seam = bm.verts.layers.int.new('seam'); bm.verts.ensure_lookup_table()
    H = [bm.verts[i] for i in hi_]
    B = [bm.verts.new(p) for p in bp]
    ang = lambda p, c: math.atan2(p.y - c.y, p.x - c.x)
    ha = [ang(v.co, hc) for v in H]; ba = [ang(v.co, bc) for v in B]
    nh, nb = len(H), len(B); i = j = 0; faces = 0; new = []
    # walk round both loops by angle, always adding the triangle that advances the one that lags
    while i < nh or j < nb:
        a_next = ha[(i + 1) % nh] + (2 * math.pi if i + 1 >= nh else 0) if i < nh else 1e9
        b_next = ba[(j + 1) % nb] + (2 * math.pi if j + 1 >= nb else 0) if j < nb else 1e9
        if a_next <= b_next:
            f = (H[i % nh], H[(i + 1) % nh], B[j % nb]); i += 1
        else:
            f = (H[i % nh], B[(j + 1) % nb], B[j % nb]); j += 1
        try: new.append(bm.faces.new(f)); faces += 1
        except ValueError: pass
    for f in new: f.normal_update()
    orient(new, lambda c: Vector((c.x - hc.x, c.y - hc.y, 0)))
    for k, v in enumerate(B): v[seam] = bi_[k] + 1          # the body point it copies (+1; 0 = none)
    bm.to_mesh(hd.data); bm.free(); hd.data.update()
    log('stitched: head ring', nh, 'body ring', nb, ';', faces, 'strip faces')


# ── shared: point in polygon, the full-detail surface, finer triangles in a region ──
def inside_poly(P, poly):
    """points P (n, 2) inside polygon poly (m, 2): even-odd rule, vectorised"""
    x, y = P[:, 0][:, None], P[:, 1][:, None]
    x0, y0 = poly[:, 0][None, :], poly[:, 1][None, :]
    x1, y1 = np.roll(poly[:, 0], -1)[None, :], np.roll(poly[:, 1], -1)[None, :]
    c = ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / np.where(y1 == y0, 1e-12, y1 - y0) + x0)
    return (c.sum(1) % 2) == 1


_BVH = {}
def high_bvh():
    if 'h' not in _BVH:
        _BVH['h'] = BVHTree.FromObject(obj('High'), bpy.context.evaluated_depsgraph_get())
    return _BVH['h']


def front_hit(x, z, y0=.3):
    """the full-detail surface seen from the front at (x, z)"""
    hit = high_bvh().ray_cast(Vector((x, y0, z)), Vector((0, -1, 0)), 1)
    return hit[0]


def refine(bm, region, edge_max, passes=5, project=True):
    """halve the edges in a region longer than edge_max (new points laid on the full-detail surface)"""
    bvh = high_bvh()
    for it in range(passes):
        edges = [e for e in bm.edges if e.calc_length() > edge_max and region((e.verts[0].co + e.verts[1].co) / 2)]
        if not edges: break
        r = bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method='BEAUTY', ngon_method='BEAUTY')
        if project:
            for v in r['geom_inner'] + r['geom_split']:
                if isinstance(v, bmesh.types.BMVert):
                    h = bvh.find_nearest(v.co)
                    if h[0] is not None and h[3] < .0006: v.co = h[0]      # (farther: a fold of the surface, left be)
    return bm


# ── eyes: the painted eyes cut out to openings (the outline measured on the paint, both eyes averaged), the edge turned
# in toward a ball behind it (the rim: its upper part the lash line), balls fitted to the sculpt's socket, lids (a
# shell just outside each ball, turned up out of sight at rest, turned down over the ball by its bone on a blink) ──
EYE = {'inner': (.0204, 1.4058), 'outer': (.0540, 1.4136), 'top': .0141, 'top_k': .45, 'bot': .0062, 'bot_k': .55,
       'n': 72, 'fine': .0011, 'ball': .030, 'ball_c': (.0365, .0300, 1.4130),   # (y: the sculpt's eye is a painted dish ~3 cm deep in a pit under the brow's shelf; at .040 the balls stood out like marbles, at .0245 the pit's walls read as a dark crescent)
         # (r5: was (.031, .030, 1.406): the balls sat 6 mm in from the openings' middles and low, so the irises
       # sat off-centre and drifted outward when he looked aside; now each ball is under its opening and looks straight ahead)
       'hug': (.0012, .0035), 'hug_fall': .009, 'fold_pass': 40, 'rim': .0011, 'rim_deep': -.0025, 'lid': .0028}     # (r5 lid .0006 -> .0028: shut, it lies over the rim's lash line, which showed as an outline)


def eye_outline(s, n=None, grow=0.):
    """the opening (x, z) of his eye on side s (+1 his right, -1 his left): top inner -> outer, then bottom back"""
    n = n or EYE['n']; xi, zi = EYE['inner']; xo, zo = EYE['outer']; h = n // 2; pts = []
    for k in range(n):
        top = k < h; u = k / h if top else 1 - (k - h) / h
        x = xi + (xo - xi) * u; zb = zi + (zo - zi) * u; sn = max(0., math.sin(math.pi * u))
        z = zb + (EYE['top'] * sn ** EYE['top_k'] + grow if top else -EYE['bot'] * sn ** EYE['bot_k'] - grow)
        if u in (0, 1): x += (-grow if u == 0 else grow)
        pts.append((s * x, z))
    return np.array(pts)


def eye_top_z(s, x):
    """the opening's top edge (z) over x on side s, and its bottom"""
    xi, zi = EYE['inner']; xo, zo = EYE['outer']; u = np.clip((np.abs(x) - xi) / (xo - xi), 0, 1)
    zb = zi + (zo - zi) * u; sn = np.sin(np.pi * u).clip(0)
    return zb + EYE['top'] * sn ** EYE['top_k'], zb - EYE['bot'] * sn ** EYE['bot_k'], zb


def fit_sphere(P):
    A = np.c_[2 * P, np.ones(len(P))]; b = (P * P).sum(1)
    k, *_ = np.linalg.lstsq(A, b, rcond=None); c = k[:3]; r = math.sqrt(k[3] + c @ c)
    return c, r


def sym_eye_region(me):
    co = coords(me); bmx = bmesh.new(); bmx.from_mesh(me); tree = BVHTree.FromBMesh(bmx)
    # only the face's own skin (the largest piece): the brows and the hair are pieces of their own lying over it, and
    # moving them with the skin folded them (holes over the brows)
    bmx.verts.ensure_lookup_table(); lab = np.full(len(bmx.verts), -1); k_ = 0
    for v0 in bmx.verts:
        if lab[v0.index] >= 0: continue
        st = [v0]; lab[v0.index] = k_
        while st:
            v = st.pop()
            for e in v.link_edges:
                w_ = e.other_vert(v)
                if lab[w_.index] < 0: lab[w_.index] = k_; st.append(w_)
        k_ += 1
    bmx.free(); main = lab == np.bincount(lab).argmax()
    def ry(x, z):
        h = tree.ray_cast(Vector((x, .3, z)), Vector((0, -1, 0)), 1); return h[0]
    ax_, z_ = np.abs(co[:, 0]), co[:, 2]
    w = main * smooth(.004, .012, ax_) * smooth(.085, .07, ax_) * smooth(1.372, 1.385, z_) * smooth(1.440, 1.432, z_) * (co[:, 1] > .035)
    # (r5: not up into the brows, and only the face's own skin: the brows lie over it as pieces of their own: holes)
    new = co.copy(); n_ = 0
    for i in np.nonzero(w > 0)[0]:
        a = ry(co[i, 0], co[i, 2]); b = ry(-co[i, 0], co[i, 2])
        if a is None or b is None or abs(a.y - co[i, 1]) > .004 or abs(b.y - a.y) > .014: continue       # (only points on the front surface, and not where the mirror point falls in the hole)
        new[i, 1] = co[i, 1] + w[i] * ((a.y + b.y) / 2 - co[i, 1]); n_ += 1
    # the fold over each eye: between the opening's top and the brow, depth smoothed (y only) a few passes
    bm = bmesh.new(); bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    for v in bm.verts: v.co.y = new[v.index, 1]
    band = {}
    for v in bm.verts:
        if v.co.y < .035 or not main[v.index]: continue
        for s in (1, -1):
            if not (.014 < s * v.co.x < .068) or v.co.z > 1.438: continue
            zt = float(eye_top_z(s, np.array([v.co.x]))[0][0])
            if zt + .001 < v.co.z < zt + .018: band[v] = smooth(zt + .001, zt + .0035, v.co.z) * smooth(zt + .018, zt + .012, v.co.z) * smooth(1.438, 1.432, v.co.z) * smooth(.068, .060, s * v.co.x)
    # the fold is a rolled lip (its underside faces down), which smoothing alone does not undo: first each side's band is
    # laid toward one smooth surface fitted to the skin round it (just above the band, and at the opening's top edge)
    for s in (1, -1):
        A, Y = [], []
        for v in bm.verts:
            if v.co.y < .035 or not main[v.index] or not (.014 < s * v.co.x < .07) or v.co.z > 1.44: continue
            zt = float(eye_top_z(s, np.array([v.co.x]))[0][0])
            if zt + .018 < v.co.z < zt + .026 or (v.is_boundary and zt - .002 < v.co.z < zt + .0015):
                x_, z_ = s * v.co.x - .037, v.co.z - 1.43; A.append((1, x_, z_, x_ * x_, x_ * z_, z_ * z_)); Y.append(v.co.y)
        if len(A) < 12: log('eyes: fold surface: too few points', len(A)); continue
        cf, *_ = np.linalg.lstsq(np.array(A), np.array(Y), rcond=None)
        for v, k in band.items():
            if v.co.x * s <= 0: continue
            x_, z_ = s * v.co.x - .037, v.co.z - 1.43
            v.co.y += .85 * k * (float(np.dot(cf, (1, x_, z_, x_ * x_, x_ * z_, z_ * z_))) - v.co.y)
        log('eyes: fold laid toward a surface fitted to', len(A), 'points, side', s)
    for _ in range(EYE['fold_pass']):
        ys = {}
        for v, k in band.items():
            nb = [e.other_vert(v) for e in v.link_edges]
            if nb: ys[v] = v.co.y + .7 * k * (sum(u.co.y for u in nb) / len(nb) - v.co.y)
        for v, y in ys.items(): v.co.y = y
    bm.to_mesh(me); bm.free(); me.update()
    log('eyes: region mirrored at', n_, 'points; the fold eased at', len(band), 'points')


def stage_eyes():
    hd = obj('ZipHead'); me = hd.data
    full = BVHTree.FromObject(obj('HighFull'), bpy.context.evaluated_depsgraph_get())
    def hit1(x, z):
        h = full.ray_cast(Vector((x, .3, z)), Vector((0, -1, 0)), 1); return h[0]
    # (r5) the sculpt is not a mirror round the eyes (his left inner corner stands 11 mm prouder than his right): every
    # depth read here is the mean of both sides, so the openings, rims and balls are true mirror images
    def hit(x, z):
        a, b = hit1(x, z), hit1(-x, z)
        if a is None or b is None or abs(a.y - b.y) > .02: return a
        return Vector((x, (a.y + b.y) / 2, z))
    # and the cut surface round the eyes made a mirror the same way; the fold over each eye (a ridge Meshy painted dark,
    # the heavy crescent at the close-up) eased to a soft crease
    sym_eye_region(me)
    # the balls: a sphere fitted to the sculpt's socket on each side (inside the opening, its edges left out), the two
    # made mirror images of each other
    fits = {}
    for s in (1, -1):
        poly = eye_outline(s); inner = eye_outline(s, grow=-.0025)
        xs = np.linspace(poly[:, 0].min(), poly[:, 0].max(), 30); zs = np.linspace(poly[:, 1].min(), poly[:, 1].max(), 20)
        G = np.array([(x, z) for x in xs for z in zs]); G = G[inside_poly(G, inner)]
        P = np.array([h[:] for h in (hit(x, z) for x, z in G) if h is not None])
        C, Rf = fit_sphere(P); fits[s] = (C, Rf)
        log('eye', s, 'socket sphere', C.round(4), 'r %.4f' % Rf, 'rms %.2f mm' % (np.sqrt(((np.linalg.norm(P - C, axis=1) - Rf) ** 2).mean()) * 1000))
    # (the socket's own sphere, r ~34 mm, is flatter than the face round it: a ball that size stood out through the
    # cheeks and brow. The ball is smaller, just behind the socket's middle; the rim turns in to meet it)
    R = EYE['ball']; cxm = (EYE['inner'][0] + EYE['outer'][0]) / 2; czm = (EYE['inner'][1] + EYE['outer'][1]) / 2 + .003
    fronts = [hit(s * cxm, czm).y for s in (1, -1)]
    C0 = np.array(EYE['ball_c'])
    log('eye balls: r %.4f, centre' % R, C0.round(4), '; socket fronts', np.round(fronts, 4))
    bm = bmesh.new(); bm.from_mesh(me)
    log('eye cut: loose bits removed:', drop_islands(bm), 'faces')
    part = bm.faces.layers.int.get('part') or bm.faces.layers.int.new('part')
    eyes = {}
    for s in (1, -1):
        Cv = Vector((s * C0[0], C0[1], C0[2]))
        cx = s * (EYE['inner'][0] + EYE['outer'][0]) / 2; cz = (EYE['inner'][1] + EYE['outer'][1]) / 2 + .003
        inring = lambda v: v.co.y > .03 and ((v.co.x - cx) / .026) ** 2 + ((v.co.z - cz) / .02) ** 2 < 1
        # points where the cut's edge touches itself (more than two edge sides meet): their faces taken out, until the
        # edge is one clean loop; small holes left beside it closed
        for it in range(12):
            bad = [v for v in bm.verts if v.is_boundary and inring(v) and sum(e.is_boundary for e in v.link_edges) > 2]
            if not bad: break
            bmesh.ops.delete(bm, geom=list({f for v in bad for f in v.link_faces}), context='FACES')
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        ring = [v for v in bm.verts if v.is_boundary and inring(v)]
        loops = boundary_loops(ring)
        for small in loops[1:]:
            es = [e for v in small for e in v.link_edges if e.is_boundary]
            if len(small) <= 12:
                r = bmesh.ops.holes_fill(bm, edges=list(set(es)), sides=0)
                for f in r['faces']: f.normal_update()
        ring = [v for v in bm.verts if v.is_boundary and inring(v)]
        loops = boundary_loops(ring)
        log('eye', s, 'edge loops', [len(l) for l in loops[:5]])
        order = loops[0]          # (in its walk order; turned to run the same way as the angle about the middle)
        ang = np.unwrap([math.atan2(v.co.z - cz, (v.co.x - cx) * s) for v in order])
        if ang[-1] < ang[0]: order = order[::-1]
        k0 = int(np.argmin([abs(math.atan2(v.co.z - cz, (v.co.x - cx) * s) + math.pi) for v in order])); order = order[k0:] + order[:k0]
        # the edge laid on the outline (the cut through the fine surface left a saw edge): each point moved along the
        # line from the middle to the outline at its own angle, the angles first made to run one way (no folds)
        dense = eye_outline(s, n=1440); da = np.unwrap(np.arctan2(dense[:, 1] - cz, (dense[:, 0] - cx) * s))
        if da[-1] < da[0]: dense = dense[::-1]; da = da[::-1]
        da = np.unwrap(np.arctan2(dense[:, 1] - cz, (dense[:, 0] - cx) * s))
        va = np.unwrap([math.atan2(v.co.z - cz, (v.co.x - cx) * s) for v in order])
        va = np.maximum.accumulate(va)
        for v, t in zip(order, va):
            t = (t - da[0]) % (2 * math.pi) + da[0]
            k = int(np.clip(np.searchsorted(da, t), 1, len(da) - 1)); f = (t - da[k - 1]) / max(da[k] - da[k - 1], 1e-9)
            x, z = dense[k - 1] * (1 - f) + dense[k] * f; h = hit(x, z); v.co = Vector((x, h.y if h else v.co.y, z))
        poly = eye_outline(s)
        # skin points just outside the edge that fall inside the outline: laid on it (along the line from the middle)
        out = eye_outline(s, grow=.0003)
        for v in {w for u in order for e in u.link_edges for w in (e.other_vert(u),)} - set(order):
            d = Vector((v.co.x - cx, 0, v.co.z - cz))
            if d.length > 1e-6 and inside_poly(np.array([[v.co.x, v.co.z]]), out)[0]:
                ks = np.linspace(1, 1.5, 51); pts = np.array([[cx + d.x * k, cz + d.z * k] for k in ks])
                ins = inside_poly(pts, out); k = ks[np.argmin(ins)] if not ins.all() else None
                if k is not None:
                    h = hit(cx + d.x * k, cz + d.z * k); v.co = Vector((cx + d.x * k, h.y if h else v.co.y, cz + d.z * k))
        # the edge made to hug the ball (between hug[0] and hug[1] outside it): moved along the view, the skin round it
        # following with a falloff (the sculpt's eye was a painted dish; the inner corner stood far in front of any ball)
        dys = {}
        for v in order:
            p = v.co; d = Vector((p.x - Cv.x, 0, p.z - Cv.z)); rr = R + EYE['hug'][0]
            if d.length >= rr: continue
            yb = Cv.y + math.sqrt(rr * rr - d.length_squared)                # (on the ball's shell at this x, z)
            lo, hi_ = yb, Cv.y + math.sqrt(max((R + EYE['hug'][1]) ** 2 - d.length_squared, 0))
            ny = min(max(p.y, lo), hi_)
            if abs(ny - p.y) > 1e-6: dys[v] = ny - p.y
        if dys:
            kd = KDTree(len(dys)); ks = list(dys)
            for i, v in enumerate(ks): kd.insert(v.co, i)
            kd.balance(); F = EYE['hug_fall']; edge = set(order)
            moved = 0
            for v in bm.verts:
                if v in edge or v.co.y < .02 or abs(v.co.x - Cv.x) > .05: continue
                near = kd.find_range(v.co, F)
                if not near: continue
                w = [(1 - dd / F) ** 2 for _, _, dd in near]; dy = sum(wi * dys[ks[i]] for wi, (_, i, _) in zip(w, near)) / max(sum(w), 1e-9)
                v.co.y += dy * max(w); moved += 1
            for v, dy in dys.items(): v.co.y += dy
            log('eye', s, 'edge moved to hug the ball at', len(dys), 'points (most %.1f mm); skin round it:' % (max(abs(x) for x in dys.values()) * 1000), moved, 'points')
        zt, zb_, zmid = eye_top_z(s, np.array([v.co.x for v in order]))
        tops = [v.co.z > zm for v, zm in zip(order, zmid)]
        # the rim: a short lip turned in from the edge, then down to just under the ball (tucked, no gap to see through)
        # (straight back from the edge, along the view, to the ball a little under its surface)
        def lip(p):
            d = Vector((p.x - Cv.x, 0, p.z - Cv.z)); return p + Vector((0, -EYE['rim'], 0)) - d.normalized() * EYE['rim'] * .5
        def under(p):
            rr = R + EYE['rim_deep']; d = Vector((p.x - Cv.x, 0, p.z - Cv.z))
            if d.length > rr * .97: d = d.normalized() * rr * .97
            return Vector((Cv.x + d.x, Cv.y + math.sqrt(rr * rr - d.length_squared), Cv.z + d.z))
        R1 = [bm.verts.new(lip(v.co)) for v in order]
        R2 = [bm.verts.new(under(r1.co)) for r1 in R1]
        n = len(order); rimf = []
        for a in range(n):
            b = (a + 1) % n
            for A_, B_, tag in ((order, R1, 1), (R1, R2, 2)):
                try:
                    f = bm.faces.new((A_[a], A_[b], B_[b], B_[a])); f[part] = tag + (10 if tops[a] and tops[b] else 0); rimf.append(f)
                except ValueError: pass
        for f in rimf: f.normal_update()
        front = Cv + Vector((0, R + .012, 0))
        orient(rimf, lambda c: front - c)                  # (the rim's walls face the opening's middle, in front of the ball)
        eyes['R' if s > 0 else 'L'] = {'c': list(Cv), 'r': R}
        log('eye', s, 'opening edge', n, 'points; ball r %.4f' % R)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method='BEAUTY', ngon_method='BEAUTY')
    bm.to_mesh(me); bm.free(); me.update()
    bpy.context.scene['eyes'] = json.dumps(eyes)
    log('head with eye rims:', len(me.polygons), 'tris')


# ── the balls (ZipEyes: the iris and pupil painted as on the model, sheet 52: a teal iris with a dark ring, a large
# pupil, a highlight; seen from the front through a cap the picture is laid on) and the upper lids (in ZipHead: a
# shell of skin just outside each ball, its edge the lash line; built closed over the eye and turned up out of sight
# for the rest; the game turns it down by its bone, LidL / LidR) ──
IRIS = {'tex': 1024, 'cap': .0125, 'iris': .0076, 'pupil': .0034, 'ring': .0011, 'look': 0,     # (r5: the ball is under its opening now, so it looks straight ahead; r4: .12, was .55 toward the openings' middles, which sit 6 mm outward: the eyes splayed)
       
        'col': {'sclera': (.95, .94, .93), 'iris_in': (.22, .78, .78), 'iris_out': (.06, .50, .55), 'ring': (.03, .12, .15),
                'pupil': (.02, .03, .04), 'shine': (1, 1, 1)}}


def eye_axis(side, eyes):
    """where a ball looks at rest: between straight ahead and the middle of its opening"""
    E = eyes[side]; C = Vector(E['c']); s = 1 if side == 'R' else -1
    cx = s * (EYE['inner'][0] + EYE['outer'][0]) / 2; cz = (EYE['inner'][1] + EYE['outer'][1]) / 2 + .003
    to = (Vector((cx, C.y + E['r'], cz)) - C).normalized()
    return Vector((0, 1, 0)).lerp(to, IRIS['look']).normalized() if IRIS['look'] else Vector((0, 1, 0))


def iris_image():
    n = IRIS['tex']; I = IRIS; c = I['col']
    yy, xx = np.mgrid[0:n, 0:n]; u = (xx + .5) / n * 2 - 1; v = (yy + .5) / n * 2 - 1
    r = np.sqrt(u * u + v * v) * I['cap']; a = np.arctan2(v, u)
    col = np.zeros((n, n, 3)) + np.array(c['sclera'])
    # the sclera a touch cooler and darker toward its edge (it turns away)
    col *= (1 - .10 * smooth(I['iris'], I['cap'], r))[..., None]
    t = np.clip((r - I['pupil']) / (I['iris'] - I['pupil']), 0, 1)
    fib = .5 + .5 * np.sin(a * 37) * np.sin(a * 11 + 2) ; fib = .82 + .18 * fib
    irisc = (np.array(c['iris_in'])[None, None] * (1 - t[..., None]) + np.array(c['iris_out'])[None, None] * t[..., None]) * fib[..., None]
    irisc *= (1 - .25 * smooth(.0, .25, -(v)) [..., None] * 0)                       # (no painted shade: the light does it)
    m = r < I['iris']; col[m] = irisc[m]
    ring = smooth(I['iris'] - I['ring'] * 1.8, I['iris'] - I['ring'] * .2, r) * (r < I['iris'] + .0004)
    col = col * (1 - ring[..., None]) + np.array(c['ring']) * ring[..., None]
    pm = smooth(I['pupil'] + .0003, I['pupil'] - .0002, r)
    col = col * (1 - pm[..., None]) + np.array(c['pupil']) * pm[..., None]
    # the highlight (upper, toward his right as seen) and a small second one below
    for hx, hy, hr, k in ((-.0030, .0034, .0014, 1.), (.0024, -.0026, .0006, .7)):
        d = np.sqrt((u * I['cap'] - hx) ** 2 + (v * I['cap'] - hy) ** 2); w = smooth(hr, hr * .55, d) * k
        col = col * (1 - w[..., None]) + np.array(c['shine']) * w[..., None]
    im = bpy.data.images.get('ZipEyeIris') or bpy.data.images.new('ZipEyeIris', n, n)
    if im.size[0] != n: im.scale(n, n)
    px = np.ones((n, n, 4)); px[..., :3] = np.clip(col, 0, 1) ** 2.2        # (sRGB picture, linear pixels)
    im.pixels.foreach_set(px.astype(np.float32).ravel()); im.pack()
    return im


def new_mat(name, color=(.8, .8, .8), image=None, rough=.6, normal=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True; nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0], o.inputs['Surface'])
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0
    if image:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = image; nt.links.new(t.outputs['Color'], b.inputs['Base Color']); nt.nodes.active = t
    if normal:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = normal; nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(t.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    return m


LID_HIDE = .20      # (r5: how far past the opening's top the lid rests, in radians; it came through the eased fold at .05)


def stage_eyeparts():
    eyes = json.loads(bpy.context.scene['eyes'])
    # the balls
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    for side in ('R', 'L'):
        E = eyes[side]; C = Vector(E['c']); R = E['r']; ax = eye_axis(side, eyes)
        q = Vector((0, 0, 1)).rotation_difference(ax)
        e1 = q @ Vector((1, 0, 0)); e2 = q @ Vector((0, 1, 0))
        res = bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=28, radius=R)
        vs = res['verts']
        for v in vs: v.co = C + q @ v.co
        for f in {f for v in vs for f in v.link_faces}:
            for l in f.loops:
                d = l.vert.co - C
                front = d.dot(ax) > 0
                uu, vv = d.dot(e1) / IRIS['cap'], d.dot(e2) / IRIS['cap']
                k = max(1., math.hypot(uu, vv)) if front else 1e9
                l[uvl].uv = (.5 + .5 * uu / k, .5 + .5 * vv / k) if front else (.995, .5)
    me = bpy.data.meshes.new('ZipEyes'); bm.to_mesh(me); bm.free(); me.shade_smooth()
    o = obj('ZipEyes')
    if o: bpy.data.objects.remove(o)
    o = bpy.data.objects.new('ZipEyes', me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(new_mat('ZipEye', image=iris_image(), rough=.25))
    # the upper lids, closed: a grid over the opening on a sphere just outside the ball; then turned up for the rest
    hd = obj('ZipHead'); bm = bmesh.new(); bm.from_mesh(hd.data)
    part = bm.faces.layers.int.get('part') or bm.faces.layers.int.new('part')
    lid = bm.verts.layers.int.get('lid') or bm.verts.layers.int.new('lid')
    lids = {}
    for side in ('R', 'L'):
        s = 1 if side == 'R' else -1; E = eyes[side]; C = Vector(E['c']); r = E['r'] + EYE['lid']
        xi, xo = EYE['inner'][0] - .002, EYE['outer'][0] + .0006      # (r4: the outer end barely past the corner: it showed there as a fold)
        cols, rows = 22, 14; grid = []
        for i in range(cols + 1):
            ax_ = xi + (xo - xi) * i / cols; x = s * ax_
            zt, zb, zm = eye_top_z(s, np.array([x]))
            top, bot = float(zt[0]) + .0022, min(float(zb[0]) - .0010, float(zm[0]) - .0012)
            col_ = []
            for j in range(rows + 1):
                z = top + (bot - top) * j / rows
                dx, dz = x - C.x, z - C.z; yy = math.sqrt(max(r * r - dx * dx - dz * dz, 0))
                col_.append(Vector((x, C.y + yy, z)))
            grid.append(col_)
        # the turn that hides it: its lower edge (mid column) up past the opening's top
        mid = grid[cols // 2]; ang = lambda p: math.atan2(p.z - C.z, p.y - C.y)
        zt = float(eye_top_z(s, np.array([s * (EYE['inner'][0] + EYE['outer'][0]) / 2]))[0][0])
        topp = Vector((0, C.y + math.sqrt(max(r * r - (zt - C.z) ** 2, 0)), zt))
        close = ang(topp) - ang(mid[-1]) + LID_HIDE       # (r5: further past the opening at rest: the lid now lies wider, and came through the fold)
        rot = Matrix.Translation(C) @ Matrix.Rotation(close, 4, 'X') @ Matrix.Translation(-C)
        V = [[bm.verts.new(rot @ p) for p in c_] for c_ in grid]
        for c_ in V:
            for v in c_: v[lid] = 1 if s > 0 else 2
        for i in range(cols):
            for j in range(rows):
                a, b, c, d = V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]
                for tri in ((a, b, c), (a, c, d)):
                    f = bm.faces.new(tri if s > 0 else tri[::-1]); f[part] = 30 if (j >= rows - 1 and 1 <= i < cols - 1) else 20     # (r4: one fine row for the lash, not at the corners)
        lids[side] = {'c': list(C), 'close': close, 'hide': LID_HIDE / close}
        log('lid', side, 'turns %.1f deg to close' % math.degrees(close))
    bm.to_mesh(hd.data); bm.free(); hd.data.update()
    bpy.context.scene['lids'] = json.dumps(lids)


# ── the mouth: the sculpt's closed smile parted along its line (measured on the full-detail surface: the groove's
# bottom), the lips' edges curled in, a soft dark bag behind them, a row of teeth under each lip and a tongue. Parts
# (face int 'part'): 40 the bag, 41 the upper teeth, 42 the lower teeth, 43 the tongue, 44 the lips' inner side ──
MOUTH = {'xs': (0, .006, .010, .014, .018, .022, .026, .030, .033),
         'zs': (1.3543, 1.3545, 1.3550, 1.3550, 1.3560, 1.3570, 1.3585, 1.3620, 1.3632),
         'corner': .0325, 'fine': .0014, 'curl': (.0011, .0034), 'bag': (.010, .017), 'teeth': .0045}


def mouth_z(x):
    return float(np.interp(abs(x), MOUTH['xs'], MOUTH['zs']))


def stage_mouth():
    hd = obj('ZipHead'); me = hd.data; M = MOUTH; mw = M['corner']
    bm = bmesh.new(); bm.from_mesh(me)
    part = bm.faces.layers.int.get('part') or bm.faces.layers.int.new('part')
    lipL = bm.verts.layers.int.get('lip') or bm.verts.layers.int.new('lip')
    near = lambda p: p.y > .06 and abs(p.x) < mw + .006 and abs(p.z - mouth_z(p.x)) < .006
    refine(bm, near, M['fine'], passes=4)
    # the parting: the shortest way along edges from corner to corner that keeps to the line
    reg = [v for v in bm.verts if v.co.y > .06 and abs(v.co.x) < mw * 1.06 and abs(v.co.z - mouth_z(v.co.x)) < .004]
    ends = [min(reg, key=lambda v: (v.co.x - s * mw) ** 2 + (v.co.z - mouth_z(mw)) ** 2) for s in (-1, 1)]
    inreg = set(reg); dist = {ends[0]: 0.}; prev = {}; pq = [(0., id(ends[0]), ends[0])]; done = set()
    while pq:
        dv, _, v = heapq.heappop(pq)
        if v in done: continue
        done.add(v)
        if v is ends[1]: break
        for e in v.link_edges:
            w = e.other_vert(v)
            if w not in inreg or w in done: continue
            dev = (abs(v.co.z - mouth_z(v.co.x)) + abs(w.co.z - mouth_z(w.co.x))) / 2
            nd = dv + e.calc_length() * (1 + (dev / .0005) ** 2)
            if nd < dist.get(w, 1e9): dist[w] = nd; prev[w] = (v, e); heapq.heappush(pq, (nd, id(w), w))
    chain = []; v = ends[1]
    while v in prev: u, e = prev[v]; chain.append(e); v = u
    # (the chain's points laid exactly on the line, so the closed lips meet on it)
    for e in chain:
        for w in e.verts: w.co.z = mouth_z(w.co.x)
    # which lip each point near the parting belongs to: the faces filled from one well under the line, across every edge
    # but the parting
    R = {f for f in bm.faces if all(abs(w.co.x) < mw * .95 and abs(w.co.z - mouth_z(w.co.x)) < .016 and w.co.y > .05 for w in f.verts)}
    cut = set(chain); mid = lambda f: f.calc_center_median()
    seed = min((f for f in R if mid(f).z < mouth_z(mid(f).x) - .006), key=lambda f: abs(mid(f).x) + abs(mid(f).z - (mouth_z(0) - .009)))
    low = set(); todo = [seed]
    while todo:
        f = todo.pop()
        if f in low: continue
        low.add(f)
        for e in f.edges:
            if e in cut: continue
            for g in e.link_faces:
                if g in R and g not in low and mid(g).z < mouth_z(mid(g).x) + .0025: todo.append(g)
    # the rip: each point of the parting (not the corners) doubled, the copy taken by the lower lip's faces
    cv = [ends[1]]
    for e in chain: cv.append(e.other_vert(cv[-1]))
    cv = cv[::-1]                                              # (corner to corner, from his left -x)
    if cv[0].co.x > cv[-1].co.x: cv = cv[::-1]
    # (the upper lip's faces flooded too, from one well over the line: a face reached by neither goes by its middle)
    seed2 = min((f for f in R if mid(f).z > mouth_z(mid(f).x) + .006), key=lambda f: abs(mid(f).x) + abs(mid(f).z - (mouth_z(0) + .008)))
    upf = set(); todo = [seed2]
    while todo:
        f = todo.pop()
        if f in upf: continue
        upf.add(f)
        for e in f.edges:
            if e in cut: continue
            for g in e.link_faces:
                if g in R and g not in upf and g not in low: todo.append(g)
    # (each point's fan of faces parted by its two parting edges; the side under the line walked from one to the other)
    ce = set(chain); lowfaces = set()
    for i in range(1, len(cv) - 1):
        w = cv[i]; ep = next(e for e in w.link_edges if e in ce and e.other_vert(w) is cv[i - 1]); en = next(e for e in w.link_edges if e in ce and e.other_vert(w) is cv[i + 1])
        cand = list(ep.link_faces)
        if not cand: continue
        f = min(cand, key=lambda g: mid(g).z - mouth_z(mid(g).x)); came = ep; guard = 0
        while guard < 40:
            guard += 1; lowfaces.add(f)
            e2 = next((e for e in f.edges if w in e.verts and e is not came), None)
            if e2 is None or e2 is en: break
            nxt = [g for g in e2.link_faces if g is not f]
            if not nxt: break
            f = nxt[0]; came = e2
    lowf = lambda f: f in lowfaces
    dup = {}
    for w in cv[1:-1]:
        q = bm.verts.new(w.co); dup[w] = q
    for f in {f for w in cv[1:-1] for f in w.link_faces if lowf(f)}:
        vs = [dup.get(w, w) for w in f.verts]; pt = f[part]; sm = f.smooth
        bm.faces.remove(f)
        try: g = bm.faces.new(vs); g[part] = pt; g.smooth = sm
        except ValueError: log('mouth rip: a face could not be made again at', [tuple(round(c, 4) for c in w.co) for w in vs])
    # which lip each point belongs to, now the slit parts them: the faces round the mouth filled from one under it
    inR = lambda f: all(abs(w.co.x) < mw * .95 and abs(w.co.z - mouth_z(w.co.x)) < .016 and w.co.y > .05 for w in f.verts)
    R2 = {f for f in bm.faces if inR(f)}
    s0 = min((f for f in R2 if mid(f).z < mouth_z(mid(f).x) - .006), key=lambda f: abs(mid(f).x) + abs(mid(f).z - (mouth_z(0) - .009)))
    lowset = set(); todo = [s0]
    while todo:
        f = todo.pop()
        if f in lowset: continue
        lowset.add(f)
        for e in f.edges:
            for g in e.link_faces:
                if g in R2 and g not in lowset: todo.append(g)
    for f in R2 - lowset:
        for w in f.verts: w[lipL] = 1
    for f in lowset:
        for w in f.verts: w[lipL] = 2
    log('mouth: after the rip', len(lowset), 'faces under the slit,', len(R2 - lowset), 'over')
    for w in cv[1:-1]: w[lipL] = 1
    cv[0][lipL] = cv[-1][lipL] = 0
    upper = cv; lower = [cv[0]] + [dup[w] for w in cv[1:-1]] + [cv[-1]]
    loop = upper + lower[-2:0:-1]
    side = [0] + [1] * (len(cv) - 2) + [0] + [2] * (len(cv) - 2)
    log('lips parted along', len(chain), 'edges; the slit a loop of', len(loop), 'points')
    # the inner side of each lip: two rings turned in from the edge (back, and toward its own lip)
    c1, c2 = M['curl']
    def ring(dy, dz):
        out = []
        for w, sd in zip(loop, side):
            k = smooth(mw, mw * .55, abs(w.co.x))                    # (at the corners the lips meet: no curl there)
            sz = 1 if sd == 1 else -1 if sd == 2 else 0
            out.append(bm.verts.new(w.co + Vector((0, -dy, sz * dz * k))))
        return out
    r1 = ring(c1, .0007); r2 = ring(c2, .0016)
    newf = []
    n = len(loop)
    for A_, B_, tag in ((loop, r1, 44), (r1, r2, 44)):
        for a in range(n):
            b = (a + 1) % n
            try: f = bm.faces.new((A_[a], A_[b], B_[b], B_[a])); f[part] = tag; newf.append(f)
            except ValueError: pass
    for w, sd in zip(r1 + r2, side + side): w[lipL] = sd
    # the bag: from the inner ring back and out (taller, behind the teeth), then closed at the back
    cz = mouth_z(0); yf = max(w.co.y for w in loop)
    def bagring(dy, sx, sz, zoff):
        out = []
        for w, sd in zip(r2, side):
            p = Vector((w.co.x * sx, w.co.y - dy, cz + zoff + (w.co.z - cz) * sz + (-.006 if sd == 2 else .004 if sd == 1 else 0) * min(1, sz)))
            q = bm.verts.new(p); q[lipL] = sd; out.append(q)
        return out
    b1 = bagring(M['bag'][0] * .45, .92, 1.0, 0); b2 = bagring(M['bag'][0], .85, 1.6, -.002); b3 = bagring(M['bag'][1], .62, 1.3, -.003)
    for A_, B_ in ((r2, b1), (b1, b2), (b2, b3)):
        for a in range(n):
            b = (a + 1) % n
            try: f = bm.faces.new((A_[a], A_[b], B_[b], B_[a])); f[part] = 40; newf.append(f)
            except ValueError: pass
    back = bm.verts.new(sum((w.co for w in b3), Vector()) / n + Vector((0, -.004, 0))); back[lipL] = 0
    for a in range(n):
        try: f = bm.faces.new((b3[a], b3[(a + 1) % n], back)); f[part] = 40; newf.append(f)
        except ValueError: pass
    for f in newf: f.normal_update()
    axis = lambda c: Vector((0, c.y, cz))
    orient([f for f in newf if f[part] == 44], lambda c: Vector((0, .3, 0)) + (axis(c) - c) * 30)   # (the lips' inside: toward the slit)
    orient([f for f in newf if f[part] == 40], lambda c: axis(c) + Vector((0, .004, 0)) - c)        # (the bag: inward)
    # teeth: a curved row under each lip, a little behind it (at rest hidden by the lips), and the tongue on the floor
    T_ = M['teeth']
    def teeth(top, z0, z1, tag, sd, half):
        xs = np.linspace(-half, half, 17); rows = []
        for zz in (z0, z1):
            row = []
            for x in xs:
                h = front_hit(x, mouth_z(x) + (.002 if top else -.002)); yy = (h.y if h else yf) - T_ - .006 * (x / half) ** 2
                q = bm.verts.new((x, yy, mouth_z(x) * 0 + cz + zz * (1 - .25 * (x / half) ** 6 if top else 1))); q[lipL] = sd; row.append(q)   # (r4: the row's very ends eased: they read as fangs)
            rows.append(row)
        fs = []
        for i in range(len(xs) - 1):
            f = bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i])); f[part] = tag; fs.append(f)
        for f in fs: f.normal_update()
        orient(fs, lambda c: Vector((0, 1, 0)))
    teeth(True, .0046, -.0008, 41, 1, .0185)        # (r4: taller and wider, so one clean row reaches the corners in a smile)
    teeth(False, -.0002, -.0026, 42, 2, .0150)
    tg = bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=8, radius=1)
    tc = Vector((0, yf - .015, cz - .0062))
    for w in tg['verts']:
        w.co = tc + Vector((w.co.x * .0125, w.co.y * .011, w.co.z * .0035 if w.co.z > 0 else w.co.z * .002)); w[lipL] = 2
    for f in {f for w in tg['verts'] for f in w.link_faces}: f[part] = 43
    # (r4) a dark cup behind it all: where the bag's rings pinch at the corners some faces could not be made, and the
    # world showed through; this backs every gap with the bag's colour
    cup = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)
    cc_ = Vector((0, yf - .0160, cz - .0015))     # (r5: deeper and narrower: opened wide, its corners came through the chin by the mouth's corners)
    for w in cup['verts']:
        w.co = cc_ + Vector((w.co.x * .0195, w.co.y * .0095, w.co.z * .0105)); w[lipL] = 0
    # (r5) only its back half, a bowl: the front half, seen from outside at the mouth's corners, let the sky through
    # (the white sliver by the teeth's end)
    front_ = [f for f in {f for w in cup['verts'] for f in w.link_faces} if f.calc_center_median().y > cc_.y + .002]
    bmesh.ops.delete(bm, geom=front_, context='FACES')
    bmesh.ops.delete(bm, geom=[w for w in cup['verts'] if w.is_valid and not w.link_faces], context='VERTS')
    cfs = list({f for w in cup['verts'] if w.is_valid for f in w.link_faces})
    for f in cfs: f[part] = 45; f.normal_update()          # (45: the cup, the bag's colour)
    bmesh.ops.reverse_faces(bm, faces=cfs)                             # (inward, all alike: seen from the mouth; r5: one-by-one turning left a face the wrong way, and the sky showed through it as a white sliver)
    # (r5) skin faces left bridging the parting (a point of the upper lip and of the lower in one face, by his right
    # corner): opened wide they stretched into a thin pale sliver beside the teeth's end; taken out
    bridge = [f for f in bm.faces if f[part] == 0 and {w[lipL] for w in f.verts} >= {1, 2}]
    bmesh.ops.delete(bm, geom=bridge, context='FACES')
    log('mouth: faces bridging the lips taken out:', len(bridge))
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method='BEAUTY', ngon_method='BEAUTY')
    bm.to_mesh(me); bm.free(); me.update()
    log('mouth: head now', len(me.polygons), 'tris')


# ── the face's shapes (v3's names, so the game's expressions and mouths drive him as they are, plus `fv`: the lower lip
# to the upper teeth). The lids are bones (LidL, LidR); `blink` here is only the skin round the eye following them ──
FACE = {'eye_x': .0395, 'eye_z': 1.414, 'brow_z': 1.450, 'brow_x': (.016, .072), 'jaw': (0, -.010, 1.372), 'open': 10.,
        'chin': 1.300}
SHAPE_FLOOR = .0003
SHAPES = ['blink', 'blinkL', 'blinkR', 'wide', 'squint', 'open', 'smile', 'frown', 'pucker', 'ee', 'press', 'browUp',
          'browSad', 'browAngry', 'smileL', 'smileR', 'browUpL', 'browUpR', 'fv']


def vert_parts(me):
    """each point's part (the largest of its faces' 'part')"""
    fp = np.zeros(len(me.polygons), dtype=np.int32)
    if 'part' in me.attributes: me.attributes['part'].data.foreach_get('value', fp)
    vp = np.zeros(len(me.vertices), dtype=np.int32)
    for poly, p in zip(me.polygons, fp):
        for vi in poly.vertices: vp[vi] = max(vp[vi], p)
    return vp


def stage_shapes():
    hd = obj('ZipHead'); me = hd.data; F = FACE; mw = MOUTH['corner']
    if me.shape_keys:
        select_only(hd); bpy.ops.object.shape_key_remove(all=True)
    co = coords(me); x, y, z = co[:, 0], co[:, 1], co[:, 2]
    vp = vert_parts(me)
    lip = np.zeros(len(co), dtype=np.int32)
    if 'lip' in me.attributes: me.attributes['lip'].data.foreach_get('value', lip)
    line = np.array([mouth_z(v) for v in x])
    lid = (vp == 20) | (vp == 30)
    inner = (vp >= 40) & (vp <= 43)                 # the bag, teeth, tongue
    skin = (y > .02) & ~lid & ~inner & (z > 1.27)
    keys = {}
    def gauss(gx, gz, rx, rz): return np.exp(-(((x - gx) / rx) ** 2 + ((z - gz) / rz) ** 2))
    # ── the eyes' skin
    def eye_skin(sides, top, bot):
        d = np.zeros_like(co)
        for s in sides:
            ex = s * F['eye_x']
            up = gauss(ex, F['eye_z'] + .013, .024, .009) * skin; dn = gauss(ex, F['eye_z'] - .010, .022, .008) * skin
            d[:, 2] += up * top + dn * bot
        return d
    keys['blink'] = eye_skin((1, -1), -.0008, .0004)
    keys['blinkR'] = eye_skin((1,), -.0008, .0004); keys['blinkL'] = eye_skin((-1,), -.0008, .0004)
    keys['wide'] = eye_skin((1, -1), .0011, -.0006)
    sq = eye_skin((1, -1), -.0006, .0017); sq[:, 1] += np.sum([gauss(s * F['eye_x'], F['eye_z'] - .016, .02, .01) for s in (1, -1)], 0) * skin * .0008
    keys['squint'] = sq
    # ── the jaw (open): below the slit, turned down about a hinge under the ears; the corners stay together
    below = (lip == 2) | ((lip == 0) & (z < line - .0008))
    wj = below * smooth(.07, .046, np.abs(x)) * smooth(1.275, 1.30, z) * smooth(-.03, .02, y)
    wj = np.where(inner, (lip == 2).astype(float), wj)
    taper = 1 - smooth(.012, .002, np.abs(z - line)) * (1 - smooth(mw * 1.02, mw * .35, np.abs(x)))
    wj = np.where(inner, wj, wj * taper)
    piv = np.array(F['jaw']); a = math.radians(F['open'])
    rel = co - piv; ry = rel[:, 1] * math.cos(a) + rel[:, 2] * math.sin(a); rz = -rel[:, 1] * math.sin(a) + rel[:, 2] * math.cos(a)
    d = (np.stack([rel[:, 0], ry, rz], 1) + piv - co) * wj[:, None]
    upl = (lip == 1) & ~inner; d[:, 2] += upl * smooth(mw * 1.02, mw * .4, np.abs(x)) * .0010
    keys['open'] = d
    # ── the corners: smile (up, out, back; the cheeks lift), frown (down, a little out)
    def corner(sides, v, cheek):
        d = np.zeros_like(co)
        for s in sides:
            w = gauss(s * mw, mouth_z(mw), .012, .010) * skin
            d += np.outer(w, (s * v[0], v[1], v[2]))
            if cheek: d += np.outer(gauss(s * (mw + .012), mouth_z(mw) + .018, .016, .013) * skin, (0, .0006, cheek))
        return d
    keys['smile'] = corner((1, -1), (.0022, -.0016, .0038), .0018)
    keys['smileR'] = corner((1,), (.0022, -.0016, .0038), .0018); keys['smileL'] = corner((-1,), (.0022, -.0016, .0038), .0018)
    # (in game the sculpt's own resting smile beat a 3.4 mm frown: the corners down further, over a wider fall, and the
    # lower lip's middle pushed up into a pout, so the line of the mouth bends down)
    d = corner((1, -1), (.0006, -.0003, -.0050), 0)
    for s_ in (1, -1): d[:, 2] -= gauss(s_ * mw, mouth_z(mw) - .004, .022, .018) * skin * .0022
    d[:, 2] += ((lip == 2) & ~inner) * smooth(mw * .9, mw * .2, np.abs(x)) * smooth(.012, .002, np.abs(z - line)) * .0010
    keys['frown'] = d
    nearm = skin * smooth(mw * 1.35, mw * .85, np.abs(x)) * smooth(.013, .004, np.abs(z - line))
    # ── pucker: the lips forward and gathered to the middle
    d = np.zeros_like(co); d[:, 0] = -x * .38 * nearm; d[:, 1] = .0042 * nearm; d[:, 2] = (line - z) * .15 * nearm
    keys['pucker'] = d
    # ── ee: the corners wide and back, the lips a little apart (teeth seen)
    d = corner((1, -1), (.0034, -.0022, .0012), .0008)
    d[:, 2] += ((lip == 1) & ~inner) * smooth(mw * 1.02, mw * .3, np.abs(x)) * .0007 - ((lip == 2) & ~inner) * smooth(mw * 1.02, mw * .3, np.abs(x)) * .0011
    keys['ee'] = d
    # ── press: the lips drawn together and in, thinned
    near = skin * (np.abs(z - line) < .009) * smooth(mw * 1.15, mw * .7, np.abs(x))
    d = np.zeros_like(co); d[:, 2] = (line - z) * .38 * near; d[:, 1] = -.0007 * near; d[:, 0] = -np.sign(x) * .0012 * near * smooth(mw * .3, mw, np.abs(x))
    keys['press'] = d
    # ── fv: the lower lip up and back under the upper teeth
    lowl = ((lip == 2) & ~inner) * smooth(mw * 1.02, mw * .45, np.abs(x)) * smooth(.012, .002, np.abs(z - line))
    d = np.zeros_like(co); d[:, 1] = -.0036 * lowl; d[:, 2] = .0016 * lowl
    d[:, 2] += ((lip == 1) & ~inner) * smooth(mw * 1.02, mw * .4, np.abs(x)) * .0006
    keys['fv'] = d
    # ── brows: up, sad (the inner ends up), angry (the inner ends down and in)
    bz = F['brow_z']; bx0, bx1 = F['brow_x']; bc = (bx0 + bx1) / 2; bwid = (bx1 - bx0) / 2
    def brow(sides, inner_v, outer_v, inward=0.):
        d = np.zeros_like(co)
        for s in sides:
            g = gauss(s * bc, bz, bwid * 1.45, .016) * skin
            t = np.clip((np.abs(x) - bx0) / (bx1 - bx0), 0, 1)          # 0 inner .. 1 outer
            dz = inner_v * (1 - t) + outer_v * t
            d[:, 2] += g * dz * (np.sign(x) == s); d[:, 0] += g * (np.sign(x) == s) * (-s) * inward * (1 - t); d[:, 1] -= g * (np.sign(x) == s) * .0004 * abs(inner_v + outer_v) / .006
        return d
    keys['browUp'] = brow((1, -1), .0052, .0042)
    keys['browUpR'] = brow((1,), .0052, .0042); keys['browUpL'] = brow((-1,), .0052, .0042)
    keys['browSad'] = brow((1, -1), .0058, -.0014)
    keys['browAngry'] = brow((1, -1), -.0052, .0010, .0026)
    hd.shape_key_add(name='Basis', from_mix=False)
    for n in SHAPES:
        d = keys[n]; d[np.linalg.norm(d, axis=1) < SHAPE_FLOOR] = 0     # (r2: moves under .3 mm dropped: sparse targets)
        kb = hd.shape_key_add(name=n, from_mix=False); kb.data.foreach_set('co', (co + d).astype(np.float32).ravel()); kb.value = 0
    log('face shapes:', [n for n in SHAPES], '; most moved (mm):', {n: round(float(np.abs(keys[n]).max()) * 1000, 1) for n in SHAPES})


# ── the head's paint: unwrapped (the strip u > .95 kept for flat swatches: the mouth's inside, the lids, the rims),
# its colour baked from Meshy's painted 30k model and its normals from the full-detail sculpt ──
SW = {40: ('bag', .05), 41: ('teeth', .15), 42: ('teeth', .15), 43: ('tongue', .25), 44: ('inlip', .35), 20: ('lid', .45),
      45: ('bag', .05), 30: ('lash', .55), 11: ('lash', .55), 12: ('rim', .65), 1: ('lowlid', .75), 2: ('lowlid', .75)}   # (r4: the upper rims a shaded skin, not lash: the lash line is the lid's own edge)
# (r2: the inside a deep warm rose-brown, not black; the teeth a clear pale band; the tongue's colour seen)
SWATCH = {'bag': (.34, .16, .16), 'teeth': (.96, .94, .90), 'tongue': (.74, .38, .40), 'inlip': (.64, .36, .35),
          'lash': (.16, .11, .09)}


def stage_unwrap():
    hd = obj('ZipHead'); me = hd.data
    fp = np.zeros(len(me.polygons), dtype=np.int32); me.attributes['part'].data.foreach_get('value', fp)
    select_only(hd); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for poly, p in zip(me.polygons, fp): poly.select = bool(p == 0)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004, area_weight=0., correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = me.uv_layers.active.data
    for poly, p in zip(me.polygons, fp):
        for li in poly.loop_indices:
            if p == 0: uv[li].uv = (uv[li].uv[0] * .945, uv[li].uv[1])
            else: uv[li].uv = (.975, SW.get(p, ('lowlid', .75))[1])
    log('head unwrapped; swatched faces:', int((fp != 0).sum()))


def bake_setup(target, img):
    m = bpy.data.materials.new(target.name); m.use_nodes = True; nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t
    target.data.materials.clear(); target.data.materials.append(m)
    return m


def stage_bake():
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 4
    hd = obj('ZipHead'); src = obj('Src'); hi = obj('High')
    col = bpy.data.images.new('ZipHeadColour', TEX, TEX); col.colorspace_settings.name = 'sRGB'
    nrm = bpy.data.images.new('ZipHeadNormal', TEX, TEX); nrm.colorspace_settings.name = 'Non-Color'
    mat = bake_setup(hd, col)
    # (shape keys off for the bake; the head as it rests)
    for o in (src, hi): o.hide_render = False; o.hide_set(False)
    b = sc.render.bake; b.use_selected_to_active = True; b.cage_extrusion = .006; b.max_ray_distance = .03; b.margin = 48; b.margin_type = 'EXTEND'
    select_only(hd); src.select_set(True); bpy.context.view_layer.objects.active = hd
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=.006, max_ray_distance=.03, margin=48, margin_type='EXTEND')
    log('colour baked from the painted model')
    mat.node_tree.nodes.active.image = nrm
    select_only(hd); hi.select_set(True); bpy.context.view_layer.objects.active = hd
    bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', use_selected_to_active=True, cage_extrusion=.003, max_ray_distance=.012, margin=12, margin_type='EXTEND')
    log('normals baked from the sculpt')
    for o in (src, hi): o.hide_render = True
    for im, nm_ in ((col, 'ZipHeadColour'), (nrm, 'ZipHeadNormal')): im.pack(); im.name = nm_
    mat.node_tree.nodes.active.image = col


# ── paint: the bake's faults mended in the picture itself: where the ears were (Meshy's paint still has the ear there),
# the painted eyes' white and teal left round the cut openings, and the flat swatches for the mouth's inside, the
# lids and the rims ──
def tri_pixels(uv3, n):
    """the pixels (rows, cols) inside a triangle given in uv"""
    P = np.array(uv3) * n; lo = np.floor(P.min(0)).astype(int); hi = np.ceil(P.max(0)).astype(int)
    lo = np.clip(lo, 0, n - 1); hi = np.clip(hi, 0, n - 1)
    xs, ys = np.meshgrid(np.arange(lo[0], hi[0] + 1) + .5, np.arange(lo[1], hi[1] + 1) + .5)
    a, b, c = P; v0, v1 = b - a, c - a; d = v0[0] * v1[1] - v0[1] * v1[0]
    if abs(d) < 1e-9: return np.zeros(0, int), np.zeros(0, int)
    px, py = xs - a[0], ys - a[1]
    s = (px * v1[1] - py * v1[0]) / d; t = (v0[0] * py - v0[1] * px) / d
    m = (s >= -.02) & (t >= -.02) & (s + t <= 1.04)
    return ys[m].astype(int), xs[m].astype(int)


def face_uvs(me):
    uv = np.empty(len(me.loops) * 2, dtype=np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    return [[uv[li] for li in p.loop_indices] for p in me.polygons]


def stage_paint():
    hd = obj('ZipHead'); me = hd.data; im = bpy.data.images['ZipHeadColour']; n = im.size[0]
    px = np.empty(n * n * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(n, n, 4)
    fp = np.zeros(len(me.polygons), dtype=np.int32); me.attributes['part'].data.foreach_get('value', fp)
    fuv = face_uvs(me); fc = face_centres(me)
    def sample(sel):
        cols = []
        for i in np.nonzero(sel)[0][:400]:
            u = np.mean(fuv[i], 0); cols.append(px[min(n - 1, int(u[1] * n)), min(n - 1, int(u[0] * n)), :3])
        return np.median(np.array(cols), 0) if cols else np.array([.6, .55, .5])
    def fill(sel, colour, keep=None, noise=0.):
        for i in np.nonzero(sel)[0]:
            r, c = tri_pixels(fuv[i], n)
            if not len(r): continue
            if keep is not None:
                m = keep(px[r, c, :3]); r, c = r[m], c[m]
            col = np.asarray(colour)[None] if np.ndim(colour) == 1 else colour
            px[r, c, :3] = col * (1 + noise * (np.random.rand(len(r), 1) - .5)); px[r, c, 3] = 1
    # the ears' places: the ring round each patch's colour (the patch is laid flat on the skull; its paint was the ear's)
    E = EARS; cy, cz = E['c']; ry, rz = E['r']
    e = ((fc[:, 1] - cy) / ry) ** 2 + ((fc[:, 2] - cz) / rz) ** 2
    for s in (1, -1):
        patch = (e < 1.15) & (fc[:, 0] * s > .03) & (fp == 0)
        ring = (e > 1.5) & (e < 2.6) & (fc[:, 0] * s > .03) & (fp == 0)
        col = sample(ring); fill(patch, col, noise=.0)
        # (r2: the flat colour read as a patch from the side: the ring's own paint grown in over it, a diffusion from
        # the patch's edge, so its shading and tone carry on)
        M = np.zeros((n, n), bool)
        for i in np.nonzero(patch | ((e < 1.5) & (fc[:, 0] * s > .03) & (fp == 0)))[0]:
            r, c = tri_pixels(fuv[i], n); M[r, c] = True
        if M.any():
            rr, cc = np.nonzero(M); r0, r1, c0, c1 = max(rr.min() - 4, 0), min(rr.max() + 5, n), max(cc.min() - 4, 0), min(cc.max() + 5, n)
            A = px[r0:r1, c0:c1, :3].copy(); m = M[r0:r1, c0:c1]
            for _ in range(400):
                B = (np.roll(A, 1, 0) + np.roll(A, -1, 0) + np.roll(A, 1, 1) + np.roll(A, -1, 1)) / 4
                A[m] = B[m]
            px[r0:r1, c0:c1, :3] = A
        log('paint: ear place', s, int(patch.sum()), 'faces, grown in from', col.round(3))
    # round the eyes: the painted eye's white and teal (bluer than skin, or near white) turned to the skin round it
    eye_skin_cols = []
    for s in (1, -1):
        out = eye_outline(s, grow=.0035); out2 = eye_outline(s, grow=.0075)
        zone = inside_poly(fc[:, [0, 2]], out) & (fc[:, 1] > .03) & (fp == 0)
        ring = inside_poly(fc[:, [0, 2]], out2) & ~inside_poly(fc[:, [0, 2]], eye_outline(s, grow=.005)) & (fc[:, 1] > .03) & (fp == 0)
        col = sample(ring)
        eyeish = lambda c: (c[:, 2] > c[:, 0] * .92) | (c.sum(1) > 2.45)
        fill(zone, col, keep=eyeish)
        log('paint: round eye', s, int(zone.sum()), 'faces; skin', col.round(3))
        # (r4) Meshy's painted liner above the opening (a thick brown band at the close-up): to the skin round it; the
        # lash line is the lid's own fine edge
        top = inside_poly(fc[:, [0, 2]], eye_outline(s, grow=.0048)) & (fc[:, 2] > (EYE['inner'][1] + EYE['outer'][1]) / 2 - .001) & (fc[:, 1] > .03) & (fp == 0)
        fill(top, col, keep=lambda c: c.sum(1) < 1.55)
        log('paint: liner above eye', s, int(top.sum()), 'faces')
        # (r5) the whole fold over the eye (Meshy's brown socket shadow, the crescent) to the skin round the eye; a soft
        # warm crease painted back along the fold, and the white and teal shards at the corners taken too
        fold = inside_poly(fc[:, [0, 2]], eye_outline(s, grow=.017)) & ~inside_poly(fc[:, [0, 2]], eye_outline(s, grow=.0004)) & (fc[:, 1] > .03) & (fp == 0)
        fold &= (fc[:, 2] > (EYE['inner'][1] + EYE['outer'][1]) / 2 - .002) & (fc[:, 2] < 1.437)
        fill(fold, col)
        wing = (s * fc[:, 0] > .048) & (s * fc[:, 0] < .074) & (fc[:, 2] > 1.408) & (fc[:, 2] < 1.437) & (fc[:, 1] > .03) & (fp == 0)
        fill(wing, col, keep=lambda c: c.sum(1) < 1.95)                   # (the dark wing Meshy painted past each outer corner)
        crease = inside_poly(fc[:, [0, 2]], eye_outline(s, grow=.0062)) & ~inside_poly(fc[:, [0, 2]], eye_outline(s, grow=.0048)) & (fc[:, 1] > .03) & (fp == 0)
        cx_ = s * (EYE['inner'][0] + EYE['outer'][0]) / 2
        crease &= (fc[:, 2] > (EYE['inner'][1] + EYE['outer'][1]) / 2 + .004) & (np.abs(fc[:, 0] - cx_) < .013)
        for i in np.nonzero(crease)[0]:
            r_, c_ = tri_pixels(fuv[i], n)
            if not len(r_): continue
            k = .16 * (1 - min(1, abs(fc[i, 0] - cx_) / .013) ** 2)
            px[r_, c_, :3] = px[r_, c_, :3] * (1 - k) + np.array(col) * np.array((.62, .48, .42)) * k
        eye_skin_cols.append(np.asarray(col))
        log('paint: fold over eye', s, int(fold.sum()), 'faces to skin; crease', int(crease.sum()))
    # the brows: the bake's light streaks along their top edges turned to the brows' own brown
    bz = (fc[:, 2] > 1.437) & (fc[:, 2] < 1.468) & (np.abs(fc[:, 0]) > .012) & (np.abs(fc[:, 0]) < .08) & (fc[:, 1] > .03) & (fp == 0)
    cols = []
    for i in np.nonzero(bz)[0]:
        u = np.mean(fuv[i], 0); c_ = px[min(n - 1, int(u[1] * n)), min(n - 1, int(u[0] * n)), :3]
        if c_.sum() < 1.0: cols.append(c_)
    if cols:
        brown = np.median(np.array(cols), 0)
        # (only on faces that are mostly brow: some of their pixels already dark)
        for i in np.nonzero(bz)[0]:
            r, c = tri_pixels(fuv[i], n)
            if not len(r): continue
            cc = px[r, c, :3]; dark = (cc.sum(1) < 1.0).mean()
            if dark > .25:
                m = cc.sum(1) > 1.6; px[r[m], c[m], :3] = brown
        log('paint: brows mended with', brown.round(3))
    # (r2) the brows softer and thinner, as the sheets: their dark edge (2 px) turned to the skin round them, the rest
    # toward a warm mid brown
    skin = sample((fc[:, 2] > 1.47) & (fc[:, 2] < 1.485) & (np.abs(fc[:, 0]) < .03) & (fc[:, 1] > .03) & (fp == 0))
    BR = np.zeros((n, n), bool)
    for i in np.nonzero(bz)[0]:
        r, c = tri_pixels(fuv[i], n); BR[r, c] = True
    dk = BR & (px[:, :, :3].sum(2) < 1.15)
    er = dk.copy()
    for _ in range(3): er = er & np.roll(er, 1, 0) & np.roll(er, -1, 0) & np.roll(er, 1, 1) & np.roll(er, -1, 1)
    edge = dk & ~er
    px[edge, :3] = px[edge, :3] * .25 + skin * .75
    warm = np.array([.50, .36, .26])
    px[er, :3] = px[er, :3] * .3 + warm * .7
    log('paint: brows thinned (%d edge px to skin) and warmed (%d px)' % (edge.sum(), er.sum()))
    # (r2) the hair: Meshy's grey turned to a warm pearl a shade paler and warmer than the skin, its shading kept and
    # its shadows going to the sheet's soft pink-violet
    hair_m, hidx, _, _ = hair_locks(hd)
    hv = np.zeros(len(me.vertices), bool); hv[hidx] = True
    hf = np.array([all(hv[vi] for vi in poly.vertices) for poly in me.polygons]) & (fp == 0)
    # (and the scalp's grey round the back and sides, under the locks: Meshy painted it as hair)
    back = (fc[:, 2] > 1.38) & ((fc[:, 1] < .0) | (fc[:, 2] > 1.47) | (np.abs(fc[:, 0]) > .062)) & (fp == 0) & ~hf
    for i in np.nonzero(back)[0]:
        r, c = tri_pixels(fuv[i], n)
        if not len(r): continue
        cc = px[r, c, :3]; grey = (cc.max(1) - cc.min(1)) < .07
        if grey.mean() > .5: hf[i] = True
    HM = np.zeros((n, n), bool)
    for i in np.nonzero(hf)[0]:
        r, c = tri_pixels(fuv[i], n); HM[r, c] = True
    hp = px[HM, :3]; lum = hp.mean(1); med = np.median(lum)
    l = np.clip(lum / max(med, 1e-3), .55, 1.2)[:, None]
    pearl = np.clip(skin * np.array([1.03, 1.02, 1.04]) + .06, 0, 1); violet = np.array([.80, .68, .76])
    shade = np.clip((1 - l) * 1.4, 0, .5)
    px[HM, :3] = np.clip((pearl * (1 - shade) + violet * shade) * (.85 + .15 * l), 0, 1)
    log('paint: hair %d faces, %d px to pearl' % (hf.sum(), HM.sum()), pearl.round(3))
    # (r4) the brows drawn again: the film's close-up showed Meshy's as flat blocks with a ragged lower edge. Their
    # place is measured (the dark paint's height across the brow), cleared to the forehead's skin (grown in from round
    # it), and a new brow painted on it in the face's own space: tapered from the inner end to a fine tail, soft-edged,
    # a warm pearl-brown that sits with the hair
    hco = coords(me); B = BROW
    box = (fc[:, 2] > 1.428) & (fc[:, 2] < 1.49) & (np.abs(fc[:, 0]) > .004) & (np.abs(fc[:, 0]) < .095) & (fc[:, 1] > .02) & (fp == 0)
    pix = []                                                       # (rows, cols, xyz) per face in the box
    for i in np.nonzero(box)[0]:
        vs = list(me.polygons[i].vertices); uvs = fuv[i]
        for k in range(1, len(vs) - 1):
            R_ = tri_bary([uvs[0], uvs[k], uvs[k + 1]], n)
            if R_ is None or not len(R_[0]): continue
            r, c, wa, wb, wc = R_
            pix.append((r, c, wa[:, None] * hco[vs[0]] + wb[:, None] * hco[vs[k]] + wc[:, None] * hco[vs[k + 1]]))
    rr = np.concatenate([q[0] for q in pix]); cc = np.concatenate([q[1] for q in pix]); P3 = np.concatenate([q[2] for q in pix])
    lumS = float(np.mean(skin)); lum = px[rr, cc, :3].mean(1)
    dark = (lum < lumS * .8) & (P3[:, 2] > 1.432) & (P3[:, 2] < 1.475)
    fit = {}
    for sd in (1, -1):
        m_ = dark & (np.abs(P3[:, 0]) < .082)           # (both sides together: one brow shape, mirrored)
        ax = np.abs(P3[m_, 0]); zz = P3[m_, 2]
        bins = np.linspace(.012, .085, 12); mid = []; xs_ = []
        for b0, b1 in zip(bins[:-1], bins[1:]):
            k_ = (ax >= b0) & (ax < b1)
            if k_.sum() > 20: mid.append(np.median(zz[k_])); xs_.append((b0 + b1) / 2)
        cf = np.polyfit(xs_, mid, 2) if len(xs_) >= 3 else np.array([0, 0, 1.452])
        x_in = float(np.percentile(ax, 3)) if len(ax) else .016; x_out = float(np.percentile(ax, 97)) if len(ax) else .075
        fit[sd] = (cf, x_in, x_out)
        log('paint: brow', sd, 'from x %.4f to %.4f, centre z at the middle %.4f' % (x_in, x_out, np.polyval(cf, (x_in + x_out) / 2)))
    # clear: the dark paint and a few pixels round it (its pale halo too), grown in from the skin round it
    M = np.zeros((n, n), bool); M[rr[dark], cc[dark]] = True
    for _ in range(B['grow']): M = M | np.roll(M, 1, 0) | np.roll(M, -1, 0) | np.roll(M, 1, 1) | np.roll(M, -1, 1)
    inbox = np.zeros((n, n), bool); inbox[rr, cc] = True; M &= inbox
    if M.any():
        ys_, xs2 = np.nonzero(M); r0, r1, c0, c1 = max(ys_.min() - 4, 0), min(ys_.max() + 5, n), max(xs2.min() - 4, 0), min(xs2.max() + 5, n)
        A = px[r0:r1, c0:c1, :3].copy(); m_ = M[r0:r1, c0:c1]; A[m_] = skin
        for _ in range(500):
            Bv = (np.roll(A, 1, 0) + np.roll(A, -1, 0) + np.roll(A, 1, 1) + np.roll(A, -1, 1)) / 4
            A[m_] = Bv[m_]
        px[r0:r1, c0:c1, :3] = A
    # (r6) the skin round the eyes, from the lash to the brow and out to the temple, one even tone: the film's close-up
    # showed a mottled purple-grey patch there with hard edges and a pale streak (Meshy's socket paint and what the r5
    # fills left of it), read as bruising. Laid over in the face's own space with a soft edge: the skin of the forehead
    # and cheek, a shade warmer and deeper toward the lash; after the old brows are cleared and before the new are drawn, so it runs up under them
    # and a little past, and they are drawn on top
    hco_ = coords(me)
    reg = (fc[:, 2] > 1.395) & (fc[:, 2] < 1.485) & (np.abs(fc[:, 0]) > .002) & (np.abs(fc[:, 0]) < .092) & (fc[:, 1] > .02) & (fp == 0)
    pr, pc_, pP = [], [], []
    for i in np.nonzero(reg)[0]:
        vs = list(me.polygons[i].vertices); uvs = fuv[i]
        for k in range(1, len(vs) - 1):
            R_ = tri_bary([uvs[0], uvs[k], uvs[k + 1]], n)
            if R_ is None or not len(R_[0]): continue
            r, c, wa, wb, wc = R_
            pr.append(r); pc_.append(c); pP.append(wa[:, None] * hco_[vs[0]] + wb[:, None] * hco_[vs[k]] + wc[:, None] * hco_[vs[k + 1]])
    if pr:
        rr_, cc_, P_ = np.concatenate(pr), np.concatenate(pc_), np.concatenate(pP)
        ax_ = np.abs(P_[:, 0]); zz_ = P_[:, 2]; zt_, _, zm_ = eye_top_z(1, ax_)
        base = (sample((fc[:, 2] > 1.47) & (fc[:, 2] < 1.485) & (np.abs(fc[:, 0]) < .03) & (fc[:, 1] > .03) & (fp == 0)) * .5
                + sample((fc[:, 2] > 1.378) & (fc[:, 2] < 1.395) & (np.abs(fc[:, 0]) > .03) & (np.abs(fc[:, 0]) < .058) & (fc[:, 1] > .03) & (fp == 0)) * .5)
        zb_ = np.where(P_[:, 0] > 0, np.polyval(fit[1][0], np.clip(ax_, fit[1][1], fit[1][2])), np.polyval(fit[-1][0], np.clip(ax_, fit[-1][1], fit[-1][2])))
        w_ = smooth(.003, .011, ax_) * smooth(.092, .078, ax_) * smooth(zb_ + .020, zb_ + .011, zz_)
        # (below: down to the opening's top over the eye, and past the outer corner down the temple to the cheek's level)
        lowz = np.where(ax_ < .054, zt_ - .0015, zm_ - .010 * smooth(.054, .066, ax_))
        w_ *= smooth(lowz - .003, lowz + .001, zz_)
        g_ = smooth(.016, .001, zz_ - zt_) * smooth(.072, .050, ax_)          # (nearer the lash: a shade warmer and deeper)
        T_ = base[None] * (1 - g_[:, None] * np.array([.07, .11, .13]))
        k_ = (w_ * .96)[:, None]
        px[rr_, cc_, :3] = px[rr_, cc_, :3] * (1 - k_) + T_ * k_
        # (the pixels on the triangles' shared edges that no triangle covers kept the old paint: dotted lines; filled
        # from the covered pixels round them)
        W_ = np.zeros((n, n), np.float32); np.maximum.at(W_, (rr_, cc_), (w_ * .96).astype(np.float32))
        cov_ = np.zeros((n, n), bool); cov_[rr_, cc_] = True
        Wd_ = W_.copy()
        for _ in range(2):
            Wd_ = np.maximum.reduce([Wd_, np.roll(Wd_, 1, 0), np.roll(Wd_, -1, 0), np.roll(Wd_, 1, 1), np.roll(Wd_, -1, 1)])
        def boxb_(A, r=2):
            for ax in (0, 1): A = sum(np.roll(A, k, ax) for k in range(-r, r + 1)) / (2 * r + 1)
            return A
        Mc_ = (cov_ & (W_ > .3)).astype(np.float32)
        num_ = boxb_(px[:, :, :3] * Mc_[:, :, None]); den_ = boxb_(Mc_)[:, :, None]
        gap_ = (Wd_ > .3) & ~cov_ & (den_[:, :, 0] > .15)
        px[gap_, :3] = (num_ / np.maximum(den_, 1e-6))[gap_]
        for _ in range(3):                    # (and any pixel left darker than the even skin round it: the same)
            lm_ = px[:, :, :3].mean(2); ok_ = ((Wd_ > .3) & (lm_ > base.mean() * .8)).astype(np.float32)
            num_ = boxb_(px[:, :, :3] * ok_[:, :, None], 3); den_ = boxb_(ok_, 3)[:, :, None]; bl_ = num_ / np.maximum(den_, 1e-6)
            dot_ = (Wd_ > .3) & (den_[:, :, 0] > .15) & (lm_ < bl_.mean(2) - .015)
            px[dot_, :3] = bl_[dot_]; gap_ |= dot_
        log('paint: round the eyes, %d uncovered px between triangles filled' % gap_.sum())
        log('paint: skin round the eyes laid even over', int((w_ > .5).sum()), 'px, from', np.asarray(base).round(3))
    # paint the new brows
    col = np.array(B['colour'])
    for sd in (1, -1):
        cf, x_in, x_out = fit[sd]
        ax = P3[:, 0] * sd; t = (ax - x_in) / max(x_out - x_in, 1e-3)
        zc = np.polyval(cf, np.clip(ax, x_in, x_out)) + B['lift']
        hh = B['half'] * (1 - B['taper'] * np.clip(t, 0, 1) ** 1.4)
        a_ = np.clip((hh + B['soft'] - np.abs(P3[:, 2] - zc)) / (2 * B['soft']), 0, 1)
        a_ *= np.clip((t + .04) / .1, 0, 1) * np.clip((1.04 - t) / .12, 0, 1) * B['alpha']
        a_ = a_ * a_ * (3 - 2 * a_)
        k_ = a_ > .003
        px[rr[k_], cc[k_], :3] = px[rr[k_], cc[k_], :3] * (1 - a_[k_, None]) + col * a_[k_, None]
    log('paint: brows drawn again (%d px cleared)' % M.sum())
    # (r4) the neck: Meshy's paint ran in vertical streaks there; under the jaw it eases to the neck's own even tone
    nk = ((fc[:, 2] < 1.335) | ((fc[:, 2] < 1.39) & (fc[:, 1] < .03))) & (fp == 0) & ~hf      # (under the chin, and the neck's sides and back: not the mouth)
    npx = []
    for i in np.nonzero(nk)[0]:
        vs = list(me.polygons[i].vertices); uvs = fuv[i]
        for k in range(1, len(vs) - 1):
            R_ = tri_bary([uvs[0], uvs[k], uvs[k + 1]], n)
            if R_ is None or not len(R_[0]): continue
            r, c, wa, wb, wc = R_
            npx.append((r, c, (wa[:, None] * hco[vs[0]] + wb[:, None] * hco[vs[k]] + wc[:, None] * hco[vs[k + 1]])))
    if npx:
        nr_ = np.concatenate([q[0] for q in npx]); nc_ = np.concatenate([q[1] for q in npx]); nz_ = np.concatenate([q[2] for q in npx])
        tone = np.median(px[nr_, nc_, :3], 0)
        tone = np.array((.83, .75, .69)) / 1.06            # (r4 after3: the region's own median read grey; the body's seam tone, warm)
        # (its fine scratches too: the region smoothed by diffusion within itself, then eased toward the even tone)
        Mn = np.zeros((n, n), bool); Mn[nr_, nc_] = True
        ys_, xs2 = np.nonzero(Mn)
        for _ in range(1):
            r0, r1, c0, c1 = max(ys_.min() - 2, 0), min(ys_.max() + 3, n), max(xs2.min() - 2, 0), min(xs2.max() + 3, n)
            A = px[r0:r1, c0:c1, :3].copy(); m_ = Mn[r0:r1, c0:c1]
            for _ in range(60):
                Bv = (np.roll(A, 1, 0) + np.roll(A, -1, 0) + np.roll(A, 1, 1) + np.roll(A, -1, 1)) / 4
                A[m_] = Bv[m_]
            sm_ = px.copy(); sm_[r0:r1, c0:c1, :3] = A
        k2 = np.clip((1.352 - nz_[:, 2]) / .03, 0, 1)[:, None]        # (feathered: a hard jagged edge showed along the jaw)
        k2 = np.maximum(k2, (nz_[:, 1] < .03)[:, None] * np.clip((1.39 - nz_[:, 2]) / .02, 0, 1)[:, None])
        px[nr_, nc_, :3] = px[nr_, nc_, :3] * (1 - k2) + sm_[nr_, nc_, :3] * k2
        k_ = np.clip((1.345 - nz_[:, 2]) / .04, 0, 1)[:, None] * .8
        k_ = k_ * np.clip((nz_[:, 1] + .2) / .2, 0, 1)[:, None]
        px[nr_, nc_, :3] = px[nr_, nc_, :3] * (1 - k_) + tone * k_
        log('paint: neck evened', len(nr_), 'px to', tone.round(3))
        # (r6) the faint crack lines left under the chin (the film's close-up): Meshy's thin dark facet lines, and the
        # pixels between the neck's triangles that no triangle covers. Within the neck (its own pixels and one round
        # them), a pixel darker than its masked neighbourhood, or covered by no triangle, takes that neighbourhood
        K = np.zeros((n, n), np.float32); K[nr_, nc_] = np.maximum(k2[:, 0], .0)
        Kd = K.copy()
        for ax in (0, 1):
            for sh in (1, -1): Kd = np.maximum(Kd, np.roll(K, sh, ax))
        cov = np.zeros((n, n), bool); cov[nr_, nc_] = True
        def boxb(A, r=3):
            for ax in (0, 1):
                A = sum(np.roll(A, k, ax) for k in range(-r, r + 1)) / (2 * r + 1)
            return A
        Mw = (Kd > .05).astype(np.float32); Mc = Mw * cov
        line = np.zeros((n, n), bool)
        for r_b in (3, 5):                                               # (a second, wider pass for the broader lines)
            num = boxb(boxb(px[:, :, :3] * Mc[:, :, None], r_b), r_b); den = boxb(boxb(Mc, r_b), r_b)[:, :, None]
            blur = num / np.maximum(den, 1e-6)
            lum_ = px[:, :, :3].mean(2); lumb = blur.mean(2)
            ln = (Mw > 0) & (den[:, :, 0] > .2) & ((lum_ < lumb - .006) | ~cov)
            kk = np.clip(Kd, 0, 1)[ln][:, None]
            px[ln, :3] = px[ln, :3] * (1 - kk) + blur[ln] * kk; line |= ln
        log('paint: neck lines evened at', int(line.sum()), 'px')
    # (r4) Meshy's orange dabs on the face (the nose's bridge, over the lip, the chin): to the skin round them
    fz = (fc[:, 1] > .05) & (fc[:, 2] > 1.31) & (fc[:, 2] < 1.43) & (np.abs(fc[:, 0]) < .04) & (fp == 0)
    fz &= ~((np.abs(fc[:, 2] - 1.362) < .006) & (np.abs(fc[:, 0]) < .034))          # (not the lips)
    fill(fz, sample(fz), keep=lambda c: (c[:, 0] - c[:, 2] > .40) & (c[:, 1] > c[:, 2] * 1.15))
    log('paint: orange dabs cleared in', int(fz.sum()), 'faces')
    # the swatches (u > .95): their faces' own uv is one point each; paint the strip's bands
    # (r5) the lids the skin round the eyes (both eyes' mean: one colour for both); the inner walls that skin shaded; the
    # lower rims near it (they showed as a dark ring round the shut lid)
    lidcol = np.mean(eye_skin_cols, 0)
    sw = dict(SWATCH); sw['lid'] = tuple(lidcol); sw['lowlid'] = tuple(np.array(lidcol) * .86); sw['rim'] = tuple(np.array(lidcol) * np.array([.72, .66, .64]))
    lin = lambda c: np.asarray(c)        # (the picture's pixels are stored as they show)
    for key, v in {'bag': .05, 'teeth': .15, 'tongue': .25, 'inlip': .35, 'lid': .45, 'lash': .55, 'rim': .65, 'lowlid': .75}.items():
        r0, r1 = int((v - .035) * n), int((v + .035) * n); c0 = int(.95 * n)
        px[r0:r1, c0:, :3] = lin(sw[key]); px[r0:r1, c0:, 3] = 1
    im.pixels.foreach_set(px.ravel()); im.pack()
    log('paint: mended; swatches', {k: tuple(round(float(x), 3) for x in v) for k, v in sw.items()})


# ── the body's material (Meshy's maps, 2K) and the chest ring: found on Meshy's paint (its teal points on the chest),
# a circle fitted to them, and a slim lit torus laid on it (ZipRing: the game lights it by feeling) ──
def mat_image(m, sock):
    nt = m.node_tree; bsdf = next(nd for nd in nt.nodes if nd.type == 'BSDF_PRINCIPLED')
    l = next(l for l in nt.links if l.to_node == bsdf and l.to_socket.name == sock); nd = l.from_node
    while nd.type != 'TEX_IMAGE': nd = nd.inputs[next(i for i, s_ in enumerate(nd.inputs) if s_.is_linked)].links[0].from_node
    return nd.image


# (r3) the body's paint cleaned: Meshy baked light and grime into it (grey and blue-grey blotches, darker smears).
# Its low frequencies are measured on the surface (each face's mean, carried to the vertices and smoothed over the
# mesh, so no blur runs across the atlas's islands), and taken out; what is left (the scale pattern's fine lines) is
# laid on one warm pearl, the head's own skin at the neck.
BROW = {'grow': 4, 'colour': (.60, .47, .39), 'half': .0027, 'taper': .7, 'soft': .0008, 'lift': .0004, 'alpha': .92}
SPINE = {'cell': .011, 'w': .07, 'half': .055, 'deep': .15}   # (r4: the body's cells' size and depth)
BODY_CLEAN = {'iters': 40, 'line': 2, 'gain': 1.4, 'deep': .32, 'keep': .22, 'mix': 1.0}
CELLS = {'cell': .011, 'w': .07, 'deep': .13, 'from': .10, 'to': .22}
def tri_bary(uv3, n):
    P = np.array(uv3) * n; lo = np.clip(np.floor(P.min(0)).astype(int) - 1, 0, n - 1); hi = np.clip(np.ceil(P.max(0)).astype(int) + 1, 0, n - 1)
    xs, ys = np.meshgrid(np.arange(lo[0], hi[0] + 1) + .5, np.arange(lo[1], hi[1] + 1) + .5)
    a, b, c = P; v0, v1 = b - a, c - a; d = v0[0] * v1[1] - v0[1] * v1[0]
    if abs(d) < 1e-9: return None
    px, py = xs - a[0], ys - a[1]
    s_ = (px * v1[1] - py * v1[0]) / d; t_ = (v0[0] * py - v0[1] * px) / d
    m = (s_ >= -.03) & (t_ >= -.03) & (s_ + t_ <= 1.06)
    return ys[m].astype(int), xs[m].astype(int), np.clip(1 - s_[m] - t_[m], 0, 1), np.clip(s_[m], 0, 1), np.clip(t_[m], 0, 1)


def clean_body_paint(bd, img, target):
    C = BODY_CLEAN; me = bd.data; n = img.size[0]
    px = np.empty(n * n * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(n, n, 4); src = px[:, :, :3].copy()
    uv = np.empty(len(me.loops) * 2, dtype=np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    tris = []      # (loop a, loop b, loop c) fanned
    for p_ in me.polygons:
        L = list(p_.loop_indices)
        for k in range(1, len(L) - 1): tris.append((L[0], L[k], L[k + 1]))
    lv = np.empty(len(me.loops), dtype=np.int32); me.loops.foreach_get('vertex_index', lv)
    nv = len(me.vertices); acc = np.zeros((nv, 3)); w = np.zeros(nv); rast = []
    for (a, b, c) in tris:
        R = tri_bary([uv[a], uv[b], uv[c]], n); rast.append(R)
        if R is None or not len(R[0]): continue
        m_ = src[R[0], R[1]].mean(0); k_ = len(R[0])
        for l in (a, b, c): acc[lv[l]] += m_ * k_; w[lv[l]] += k_
    low = acc / np.maximum(w, 1)[:, None]; has = w > 0
    # (smoothed over the mesh: the edges' neighbours, vertices without paint take their neighbours')
    ed = np.empty(len(me.edges) * 2, dtype=np.int32); me.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2)
    for _ in range(C['iters']):
        S = np.zeros_like(low); K = np.zeros(nv)
        np.add.at(S, ed[:, 0], low[ed[:, 1]] * has[ed[:, 1], None]); np.add.at(K, ed[:, 0], has[ed[:, 1]])
        np.add.at(S, ed[:, 1], low[ed[:, 0]] * has[ed[:, 0], None]); np.add.at(K, ed[:, 1], has[ed[:, 0]])
        nb = S / np.maximum(K, 1)[:, None]; upd = K > 0
        low[upd] = np.where(has[upd, None], low[upd] * .5 + nb[upd] * .5, nb[upd]); has = has | upd
    # (the grime is painted strokes with hard edges, so a high-pass keeps it: what is kept instead is only the dark
    # lines thinner than ~5 px, a black top-hat (closing minus the paint), the scale pattern's line work)
    lum = src.mean(2)
    def mx(a_, r_):
        o_ = a_.copy()
        for ax in (0, 1):
            b_ = o_.copy()
            for k in range(1, r_ + 1): b_ = np.maximum(b_, np.maximum(np.roll(o_, k, ax), np.roll(o_, -k, ax)))
            o_ = b_
        return o_
    closing = -mx(-mx(lum, C['line']), C['line'])
    line = np.clip((closing - lum) * C['gain'], 0, C['deep'])
    out = src.copy(); done = np.zeros((n, n), bool); tgt = np.asarray(target); co = coords(me)
    # (r4) where Meshy drew scale cells (many lines close together) they read as cracked stone close up, uneven from
    # limb to limb: there its lines give way to even hex cells of one size, faint, laid in the body's own space on the
    # plane each face mostly faces; elsewhere (the suit's trim lines) its lines stay, lighter
    dacc = np.zeros(nv); dw = np.zeros(nv)
    for (a, b, c), R in zip(tris, rast):
        if R is None or not len(R[0]): continue
        dn = float((line[R[0], R[1]] > .06).mean()); k_ = len(R[0])
        for l in (a, b, c): dacc[lv[l]] += dn * k_; dw[lv[l]] += k_
    dens = dacc / np.maximum(dw, 1)
    for _ in range(25):
        S_ = np.zeros(nv); K_ = np.zeros(nv)
        np.add.at(S_, ed[:, 0], dens[ed[:, 1]]); np.add.at(K_, ed[:, 0], 1); np.add.at(S_, ed[:, 1], dens[ed[:, 0]]); np.add.at(K_, ed[:, 1], 1)
        dens = dens * .5 + S_ / np.maximum(K_, 1) * .5
    log('body cells: line density over the body, percentiles 50/75/90/97', np.percentile(dens, [50, 75, 90, 97]).round(3))
    CL = CELLS
    def hexedge(q2, w_):
        rr_ = np.array([1., 3 ** .5]); d1 = np.mod(q2, rr_) - rr_ / 2; d2 = np.mod(q2 - rr_ / 2, rr_) - rr_ / 2
        qq_ = np.where((np.linalg.norm(d1, axis=1) < np.linalg.norm(d2, axis=1))[:, None], d1, d2)
        hx_ = np.maximum(np.abs(qq_[:, 0]) * .5 + np.abs(qq_[:, 1]) * 3 ** .5 / 2, np.abs(qq_[:, 0]))
        return 1 - np.clip((.5 - hx_) / w_, 0, 1)
    for (a, b, c), R in zip(tris, rast):
        if R is None or not len(R[0]): continue
        r, cc, wa, wb, wc = R
        P3c = wa[:, None] * co[lv[a]] + wb[:, None] * co[lv[b]] + wc[:, None] * co[lv[c]]
        Dm = wa * dens[lv[a]] + wb * dens[lv[b]] + wc * dens[lv[c]]
        mk = np.clip((Dm - CL['from']) / (CL['to'] - CL['from']), 0, 1); mk = mk * mk * (3 - 2 * mk)
        nrm_ = np.cross(co[lv[b]] - co[lv[a]], co[lv[c]] - co[lv[a]]); ax_ = int(np.argmax(np.abs(nrm_)))
        pl = [k for k in range(3) if k != ax_]
        cells = hexedge(P3c[:, pl] / CL['cell'], CL['w']) * CL['deep']
        ln = np.minimum(line[r, cc], C['keep']) * (1 - mk) + cells * mk
        ln = ln * np.clip((1.255 - P3c[:, 2]) / .03, .15, 1)          # (r4: the neck clear of lines)
        # (the back was painted plain: the sheet's scale line work down the spine, a band of hex cells from the nape
        # to the small of the back, drawn in the body's own space so it runs on over the islands' seams)
        P3 = wa[:, None] * co[lv[a]] + wb[:, None] * co[lv[b]] + wc[:, None] * co[lv[c]]
        if P3[:, 1].max() < .02 and P3[:, 2].max() > .95 and P3[:, 2].min() < 1.36:
            S = SPINE; q = np.stack([P3[:, 0], P3[:, 2]], 1) / S['cell']; rr = np.array([1., 3 ** .5])
            d1 = np.mod(q, rr) - rr / 2; d2 = np.mod(q - rr / 2, rr) - rr / 2
            qq = np.where((np.linalg.norm(d1, axis=1) < np.linalg.norm(d2, axis=1))[:, None], d1, d2)
            hx = np.maximum(np.abs(qq[:, 0]) * .5 + np.abs(qq[:, 1]) * 3 ** .5 / 2, np.abs(qq[:, 0]))
            edge = 1 - np.clip((.5 - hx) / S['w'], 0, 1)
            half = S['half'] * (1 - .35 * np.clip((1.30 - P3[:, 2]) / .3, 0, 1))      # (wider at the shoulders)
            band = np.clip((half - np.abs(P3[:, 0])) / .012, 0, 1) * np.clip((P3[:, 2] - .98) / .04, 0, 1) * np.clip((1.335 - P3[:, 2]) / .03, 0, 1) * np.clip(-P3[:, 1] / .02, 0, 1)
            ln = np.maximum(ln, edge * band * S['deep'])
        out[r, cc] = np.clip(tgt * (1 - ln[:, None]), 0, 1)
        done[r, cc] = True
    # the islands' margins: the nearest cleaned pixel carried out (so the mips and the filter see no old paint)
    for _ in range(6):
        for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)):
            nd = np.roll(done, sh, ax); fill_ = nd & ~done
            out[fill_] = np.roll(out, sh, ax)[fill_]; done = done | fill_
    px[:, :, :3] = src * (1 - C['mix']) + out * C['mix']
    img.pixels.foreach_set(px.ravel()); img.pack()
    log('body paint cleaned: %d tris, target' % len(tris), np.round(tgt, 3), 'low range', low.min(0).round(2), low.max(0).round(2))


def stage_ring():
    bd = obj('ZipBody'); src = obj('Src'); sm = src.data.materials[0]
    col = mat_image(sm, 'Base Color'); nrm = mat_image(sm, 'Normal')
    out = {}
    for key, im in (('Colour', col), ('Normal', nrm)):
        sz = TEX if key == 'Colour' else TEX // 2          # (r2: the body's normal at 1K: its facets are large)
        c = im.copy(); c.name = 'ZipBody' + key; c.scale(sz, sz); c.pack(); out[key] = c
    out['Normal'].colorspace_settings.name = 'Non-Color'
    # (r3) the pearl: the head's skin at the neck seam (one material where they meet)
    hd = obj('ZipHead'); hm = hd.data; hi = bpy.data.images['ZipHeadColour']; hn = hi.size[0]
    hp = np.empty(hn * hn * 4, dtype=np.float32); hi.pixels.foreach_get(hp); hp = hp.reshape(hn, hn, 4)
    huv = np.empty(len(hm.loops) * 2, dtype=np.float32); hm.uv_layers.active.data.foreach_get('uv', huv); huv = huv.reshape(-1, 2)
    hlv = np.empty(len(hm.loops), dtype=np.int32); hm.loops.foreach_get('vertex_index', hlv); hco = coords(hm)
    neck = [hp[min(hn - 1, int(huv[l, 1] * hn)), min(hn - 1, int(huv[l, 0] * hn)), :3] for l in range(len(hlv)) if 1.27 < hco[hlv[l], 2] < 1.33]
    pearl = np.median(np.array(neck), 0) if neck else np.array([.86, .76, .68])
    log('ring: the pearl from the neck', len(neck), 'samples', pearl.round(3))
    pearl = np.clip(pearl * 1.06, 0, 1)
    clean_body_paint(bd, out['Colour'], pearl)
    m = bpy.data.materials.get('ZipBody') or bpy.data.materials.new('ZipBody'); m.use_nodes = True; nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    o_ = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0], o_.inputs['Surface'])
    tc = nt.nodes.new('ShaderNodeTexImage'); tc.image = out['Colour']; tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = out['Normal']
    nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tc.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .55; b.inputs['Metallic'].default_value = 0
    bd.data.materials.clear(); bd.data.materials.append(m)
    # the ring: teal points of the paint on his chest
    n = col.size[0]; px = np.empty(n * n * 4, dtype=np.float32); col.pixels.foreach_get(px); px = px.reshape(n, n, 4)
    me = src.data; uv = np.empty(len(me.loops) * 2, dtype=np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    vi = np.empty(len(me.loops), dtype=np.int32); me.loops.foreach_get('vertex_index', vi)
    co = coords(me); pts = []
    for li in range(len(vi)):
        p = co[vi[li]]
        if not (.95 < p[2] < 1.25 and p[1] > 0 and abs(p[0]) < .12): continue
        c_ = px[min(n - 1, int(uv[li, 1] * n)), min(n - 1, int(uv[li, 0] * n)), :3]
        if c_[1] > .35 and c_[2] > .3 and c_[0] < c_[1] * .7 and c_[1] - c_[0] > .15: pts.append(p)
    pts = np.unique(np.round(np.array(pts), 5), axis=0)
    c = pts.mean(0); _, _, vt = np.linalg.svd(pts - c); nn = vt[2] if vt[2][1] > 0 else -vt[2]
    d = pts - c; d -= np.outer(d @ nn, nn); r = float(np.median(np.linalg.norm(d, axis=1)))
    log('ring: %d teal points; centre' % len(pts), c.round(4), 'normal', nn.round(3), 'r %.4f' % r)
    bpy.context.scene['ring'] = json.dumps({'c': c.tolist(), 'n': nn.tolist(), 'r': r})
    # the torus, on the paint, a little proud of the chest
    bm = bmesh.new(); C = Vector(c); N = Vector(nn); q = Vector((0, 0, 1)).rotation_difference(N)
    seg, sec, R0, r0 = 48, 8, r, .0030; rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; ca = Vector((math.cos(a), math.sin(a), 0))
        rings.append([bm.verts.new(C + N * .0028 + q @ (ca * (R0 + r0 * math.cos(2 * math.pi * j / sec)) + Vector((0, 0, r0 * .7 * math.sin(2 * math.pi * j / sec))))) for j in range(sec)])
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for j in range(sec): bm.faces.new((A[j], B[j], B[(j + 1) % sec], A[(j + 1) % sec]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    mr = bpy.data.meshes.new('ZipRing'); bm.to_mesh(mr); bm.free(); mr.shade_smooth()
    old = obj('ZipRing')
    if old: bpy.data.objects.remove(old)
    ob = bpy.data.objects.new('ZipRing', mr); bpy.context.scene.collection.objects.link(ob)
    mr.materials.append(new_mat('ZipRing', (.12, .80, .76), rough=.3))


# ── rig: v3's bone names at Meshy's joints (his left -x), the eyes' and lids' bones at the balls, the hair's locks
# (k-means of the crown's spikes), the scarf's bones (added with the scarf); Meshy's weights summed onto ours ──
FINGERS = ('Thumb', 'Index', 'Middle', 'Ring', 'Little')


def zip_group(src_name):
    n = src_name.replace('mixamorig:', '')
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
        if r == 'Hand': return {'Hand' + X: 1}
        if r == 'HandThumb1': return {'Hand' + X: 1}
        if r == 'HandThumb2': return {'Thumb' + X + '1': 1}
        if r.startswith('HandThumb'): return {'Thumb' + X + '2': 1}
        for f, ours in (('Index', 'Index'), ('Middle', 'Middle'), ('Ring', 'Ring'), ('Pinky', 'Little')):
            if r == 'Hand' + f + '1': return {ours + X + '1': 1}
            if r.startswith('Hand' + f): return {ours + X + '2': 1}
        if r == 'UpLeg': return {'UpperLeg' + X: 1}
        if r == 'Leg': return {'LowerLeg' + X: 1}
        if r in ('Foot', 'ToeBase', 'Toe_End'): return {'Foot' + X: 1}
    return {'Hips': 1}


def zip_bones():
    J = src_joints(); B = []
    B += [('Hips', J['Hips'], J['Spine'], None), ('Spine', J['Spine'], J['Spine2'], 'Hips'), ('Chest', J['Spine2'], J['Neck'], 'Spine'),
          ('Neck', J['Neck'], J['Head'], 'Chest'), ('Head', J['Head'], J['HeadTop_End'], 'Neck')]
    for side, X in (('Left', 'L'), ('Right', 'R')):
        j = lambda r: J[side + r]
        B += [('UpperArm' + X, j('Arm'), j('ForeArm'), 'Chest'), ('LowerArm' + X, j('ForeArm'), j('Hand'), 'UpperArm' + X),
              ('Hand' + X, j('Hand'), j('HandMiddle1'), 'LowerArm' + X),
              ('Thumb' + X + '1', j('HandThumb2'), j('HandThumb3'), 'Hand' + X), ('Thumb' + X + '2', j('HandThumb3'), j('HandThumb4'), 'Thumb' + X + '1')]
        for f, ours in (('Index', 'Index'), ('Middle', 'Middle'), ('Ring', 'Ring'), ('Pinky', 'Little')):
            B += [(ours + X + '1', j('Hand' + f + '1'), j('Hand' + f + '2'), 'Hand' + X), (ours + X + '2', j('Hand' + f + '2'), j('Hand' + f + '4'), ours + X + '1')]
        B += [('UpperLeg' + X, j('UpLeg'), j('Leg'), 'Hips'), ('LowerLeg' + X, j('Leg'), j('Foot'), 'UpperLeg' + X),
              ('Foot' + X, j('Foot'), j('ToeBase'), 'LowerLeg' + X)]
    eyes = json.loads(bpy.context.scene['eyes'])
    for X, k in (('L', 'L'), ('R', 'R')):
        c = Vector(eyes[k]['c'])
        B += [('Eye' + X, c, c + Vector((0, .02, 0)), 'Head'), ('Lid' + X, c, c + Vector((.02 if X == 'R' else -.02, 0, 0)), 'Head')]
    B += [('Jaw', Vector((0, .0, 1.372)), Vector((0, .07, 1.33)), 'Head')]
    return B


def hair_locks(hd, k=8):
    """the crown's spikes: points of the head high above the brow (or behind the ears, high), clustered by k-means"""
    co = coords(hd.data); vp = vert_parts(hd.data)
    hair = (vp == 0) & ((co[:, 2] > 1.49) | ((co[:, 1] < -.03) & (co[:, 2] > 1.42)))
    P = co[hair]; rng = np.random.default_rng(3)
    C = P[rng.choice(len(P), k, replace=False)]
    for it in range(30):
        lab = np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1)
        C = np.array([P[lab == i].mean(0) if (lab == i).any() else C[i] for i in range(k)])
    head_c = np.array([0, -.005, 1.44]); locks = []
    for i in range(k):
        Q = P[lab == i]; d = np.linalg.norm(Q - head_c, axis=1)
        root = Q[d < np.percentile(d, 15)].mean(0); tip = Q[d > np.percentile(d, 92)].mean(0)
        locks.append((root, (root + tip) / 2, tip))
    return hair, np.nonzero(hair)[0], lab, locks


def bary_weights(src, dst_co, names):
    """each point's weights from the nearest point on src's surface (src's groups already summed into names)"""
    me = src.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.faces.ensure_lookup_table()
    tree = BVHTree.FromBMesh(bm)
    col = {n_: i for i, n_ in enumerate(names)}; sg = {g.index: zip_group(g.name) for g in src.vertex_groups}
    Wv = np.zeros((len(me.vertices), len(names)), dtype=np.float32)
    for v in me.vertices:
        for g in v.groups:
            for t, s_ in sg[g.group].items(): Wv[v.index, col[t]] += g.weight * s_
    out = np.zeros((len(dst_co), len(names)), dtype=np.float32)
    for i, p in enumerate(dst_co):
        loc, _, fi, _ = tree.find_nearest(Vector(p))
        if fi is None: continue
        f = bm.faces[fi]; a, b_, c_ = [v.co for v in f.verts]
        w = mathutils_bary(Vector(loc), a, b_, c_)
        out[i] = sum(w[k_] * Wv[f.verts[k_].index] for k_ in range(3))
    bm.free()
    return out


def mathutils_bary(p, a, b, c):
    v0, v1, v2 = b - a, c - a, p - a
    d00, d01, d11, d20, d21 = v0.dot(v0), v0.dot(v1), v1.dot(v1), v2.dot(v0), v2.dot(v1)
    den = d00 * d11 - d01 * d01
    if abs(den) < 1e-14: return (1, 0, 0)
    v = (d11 * d20 - d01 * d21) / den; w = (d00 * d21 - d01 * d20) / den
    return (max(0, 1 - v - w), max(0, v), max(0, w))


def set_weights(o, names, W):
    top = np.argsort(-W, axis=1)[:, :4]; keep = np.zeros_like(W); rows = np.arange(len(W))[:, None]
    keep[rows, top] = W[rows, top]; keep[keep < .01] = 0; s = keep.sum(1, keepdims=True); keep /= np.maximum(s, 1e-6)
    lone = np.nonzero(s[:, 0] < 1e-6)[0]
    if len(lone): keep[lone, names.index('Head' if o.name == 'ZipHead' else 'Hips')] = 1
    o.vertex_groups.clear()
    for j, n_ in enumerate(names):
        w = keep[:, j]
        if not (w > 0).any(): continue
        g = o.vertex_groups.new(name=n_)
        for val in np.unique(np.round(w[w > 0], 3)):
            g.add(np.nonzero(np.round(w, 3) == val)[0].tolist(), float(val), 'REPLACE')
    return keep


def stage_rig():
    old = obj('ZipRig')
    if old: bpy.data.objects.remove(old)
    ad = bpy.data.armatures.new('ZipRig'); rig = bpy.data.objects.new('ZipRig', ad); bpy.context.scene.collection.objects.link(rig)
    hd = obj('ZipHead'); bd = obj('ZipBody'); src = obj('Src')
    hair, hidx, lab, locks = hair_locks(hd)
    select_only(rig); bpy.ops.object.mode_set(mode='EDIT')
    def bone(n_, h, t, p):
        b = ad.edit_bones.new(n_); b.head = Vector(h); b.tail = Vector(t) if (Vector(t) - Vector(h)).length > 1e-4 else Vector(h) + Vector((0, 0, .03)); b.roll = 0
        if p: b.parent = ad.edit_bones[p]
    for n_, h, t, p in zip_bones(): bone(n_, h, t, p)
    for i, (r, m_, t) in enumerate(locks):
        bone('Lock%d1' % i, r, m_, 'Head'); bone('Lock%d2' % i, m_, t, 'Lock%d1' % i)
    bpy.ops.object.mode_set(mode='OBJECT')
    names = [b.name for b in ad.bones]; col = {n_: i for i, n_ in enumerate(names)}
    # body: Meshy's weights summed
    sg = {g.index: zip_group(g.name) for g in bd.vertex_groups}
    W = np.zeros((len(bd.data.vertices), len(names)), dtype=np.float32)
    for v in bd.data.vertices:
        for g in v.groups:
            for t, s_ in sg[g.group].items(): W[v.index, col[t]] += g.weight * s_
    Wb = set_weights(bd, names, W)
    # head: from Meshy's surface; the seam's points exactly the body's; the face's insides and the lids rigid; the hair
    # on its locks
    co = coords(hd.data); Wh = bary_weights(src, co, names)
    vp = vert_parts(hd.data)
    lidl = np.zeros(len(co), dtype=np.int32)
    if 'lid' in hd.data.attributes: hd.data.attributes['lid'].data.foreach_get('value', lidl)
    head_only = (co[:, 2] > 1.33) | (vp >= 40)
    Wh[head_only] = 0; Wh[head_only, col['Head']] = 1
    for side, X in ((1, 'R'), (2, 'L')):
        m_ = lidl == side; Wh[m_] = 0; Wh[m_, col['Lid' + X]] = 1
    head_c = np.array([0, -.005, 1.44])
    for k_, i in enumerate(hidx):
        r, m_, t = locks[lab[k_]]; u = np.clip(np.dot(co[i] - r, t - r) / max(np.dot(t - r, t - r), 1e-9), 0, 1)
        Wh[i] = 0; Wh[i, col['Head']] = 1 - smooth(.05, .45, u); Wh[i, col['Lock%d1' % lab[k_]]] = smooth(.05, .45, u) * (1 - smooth(.45, .9, u))
        Wh[i, col['Lock%d2' % lab[k_]]] = smooth(.45, .9, u)
    if 'seam' in hd.data.attributes:
        seam = np.zeros(len(co), dtype=np.int32); hd.data.attributes['seam'].data.foreach_get('value', seam)
        for i in np.nonzero(seam)[0]: Wh[i] = Wb[seam[i] - 1]
    set_weights(hd, names, Wh)
    ey = obj('ZipEyes'); ce = coords(ey.data)
    We = np.zeros((len(ce), len(names)), dtype=np.float32); We[:, col['EyeR']] = ce[:, 0] > 0; We[:, col['EyeL']] = ce[:, 0] <= 0
    set_weights(ey, names, We)
    rg = obj('ZipRing'); Wr = np.zeros((len(rg.data.vertices), len(names)), dtype=np.float32); Wr[:, col['Chest']] = 1; set_weights(rg, names, Wr)
    for o in (bd, hd, ey, rg):
        for m_ in [m_ for m_ in o.modifiers if m_.type == 'ARMATURE']: o.modifiers.remove(m_)
        mm = o.modifiers.new('Armature', 'ARMATURE'); mm.object = rig; o.parent = None
    log('rig:', len(names), 'bones;', len(locks), 'locks over', len(hidx), 'hair points')


# ── hang: the arms lowered from Meshy's pose to hang at the sides (as PM1), applied as the new rest. (His left is -x,
# his front +y.) The head has shape keys: its points do not follow the arms, so it is only re-bound ──
HANG_OUT = math.radians(9); HANG_FWD = math.radians(4); ELBOW = math.radians(6)


def stage_hang():
    rig = obj('ZipRig')
    select_only(rig); bpy.ops.object.mode_set(mode='POSE')
    for s, X in ((-1, 'L'), (1, 'R')):
        for bn, extra in (('UpperArm', 0), ('LowerArm', ELBOW)):
            bpy.context.view_layer.update()
            pb = rig.pose.bones[bn + X]
            cur = (pb.tail - pb.head).normalized()
            want = Vector((s * math.sin(HANG_OUT), math.sin(HANG_FWD + extra), -math.cos(HANG_OUT))).normalized()
            rot = cur.rotation_difference(want).to_matrix().to_4x4()
            pb.rotation_mode = 'QUATERNION'
            M = pb.matrix.copy(); loc = M.translation.copy()
            Mn = rot @ Matrix.Translation(-loc) @ M; Mn.translation = loc
            pb.matrix = Mn
    bpy.context.view_layer.update(); bpy.ops.object.mode_set(mode='OBJECT')
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and any(m_.type == 'ARMATURE' and m_.object is rig for m_ in o.modifiers)]:
        mod = next(m_ for m_ in o.modifiers if m_.type == 'ARMATURE')
        if o.data.shape_keys: o.modifiers.remove(mod); continue
        select_only(o); bpy.ops.object.modifier_apply(modifier=mod.name)
    select_only(rig); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('Zip')]:
        if not any(m_.type == 'ARMATURE' for m_ in o.modifiers): m_ = o.modifiers.new('Armature', 'ARMATURE'); m_.object = rig
    log('arms hung')


# ── the scarf (v3's, ZC4's shape: collar, knot, two tails thrown back over his left shoulder) refitted to this neck;
# its bones ScarfKnot, ScarfA1-3, ScarfB1-3. The game shows it or not (absent, then tied on in the film) ──
SCARF_V3 = {'c': (0, -.004, 1.272), 'r': (.074, .068), 'h': .05, 't': .012, 'droop': .045, 'knot': (-.046, .062, 1.246), 'knot_r': (.03, .022, .027),
            'tails': [[(-.046, .060, 1.250), (-.072, .042, 1.292), (-.094, -.008, 1.302), (-.090, -.070, 1.255), (-.078, -.105, 1.150), (-.066, -.118, 1.030)],
                      [(-.040, .058, 1.246), (-.060, .036, 1.286), (-.076, -.014, 1.296), (-.068, -.068, 1.245), (-.054, -.096, 1.160), (-.044, -.104, 1.085)]],
            'width': (.052, .044), 'neck': (.052, .048)}      # (v3's neck half-widths at the collar, for the refit)
PERSIMMON = (.86, .33, .13)


def ribbon(bm, pts, widths, nrms, thick):
    rings = []; n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized(); nr = nrms[i]
        side = t.cross(nr).normalized(); up = side.cross(t).normalized(); w = widths[i]; h = thick[i]
        sec = [(-1, 0), (-.5, .9), (.5, .9), (1, 0), (.5, -.9), (-.5, -.9)]
        rings.append([bm.verts.new(p + side * (a * w * .5) + up * (b * h * .5)) for a, b in sec])
    for a, b in zip(rings, rings[1:]):
        for j in range(6): bm.faces.new((a[j], a[(j + 1) % 6], b[(j + 1) % 6], b[j]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    return rings


def stage_scarf():
    bd = obj('ZipBody'); co = coords(bd.data); S = dict(SCARF_V3)
    zc = S['c'][2] - .01; band = co[np.abs(co[:, 2] - zc) < .006]
    band = band[np.hypot(band[:, 0], band[:, 1]) < .09]
    cx, cy = (band[:, 0].max() + band[:, 0].min()) / 2, (band[:, 1].max() + band[:, 1].min()) / 2
    rx, ry = (band[:, 0].max() - band[:, 0].min()) / 2, (band[:, 1].max() - band[:, 1].min()) / 2
    sx, sy = rx / S['neck'][0], ry / S['neck'][1]
    log('scarf: neck at %.3f: centre (%.4f, %.4f), half-widths %.4f %.4f (x%.2f, x%.2f of v3)' % (zc, cx, cy, rx, ry, sx, sy))
    c0 = Vector(S['c'])
    fit = lambda p: Vector((cx + (p[0] - c0.x) * sx, cy + (p[1] - c0.y) * sy, p[2]))
    c = Vector((cx, cy, c0.z)); R = (S['r'][0] * sx, S['r'][1] * sy)
    # (r6) cloth, not a rolled tube (his sheets 45, 52): two thin layers wound round the neck, each draped on the body
    # (cast in from outside at every angle and height, never closer in going down, so it hangs and flares over the
    # collar), with folds that deepen toward the lower edge and a lower edge that dips in front; a flattened two-lobed
    # knot at the front left and two flat tails that twist as they hang from it (on the old tail bones, so they swing)
    tbm = bmesh.new(); tbm.from_mesh(bd.data); tree = BVHTree.FromBMesh(tbm)
    hd_ = obj('ZipHead'); hbm = bmesh.new(); hbm.from_mesh(hd_.data); htree = BVHTree.FromBMesh(hbm)
    def body_r(a, z):
        d = Vector((math.cos(a), math.sin(a), 0)); best = None
        for tr in (tree, htree):
            hit = tr.ray_cast(Vector((c.x, c.y, z)) + d * .3, -d, .3)
            if hit[0] is not None:
                r_ = .3 - hit[3]; best = r_ if best is None else max(best, r_)
        return best if best is not None else math.hypot(R[0] * math.cos(a), R[1] * math.sin(a))
    def fold(a, k):
        return .5 * math.sin(9 * a + 1.3 + k) + .3 * math.sin(14 * a + .4 + 2 * k) + .2 * math.sin(5 * a + 3 * k)
    bm = bmesh.new(); N = 64; parts = {'wrap': [], 'knot': [], 'A': [], 'B': []}
    LAYERS = [dict(top=.032, bot=-.006, droop=.012, gap=.005, lev=7, amp=.007, flare=.008),
              dict(top=.016, bot=-.026, droop=.026, gap=.013, lev=9, amp=.012, flare=.014)]
    radii = []
    for k, L in enumerate(LAYERS):
        outer, inner = [], []
        ztop = c.z + L['top']
        rt = [body_r(2 * math.pi * i / N, ztop) for i in range(N)]
        rt = [sum(rt[(i + j) % N] * w for j, w in ((-2, .1), (-1, .2), (0, .4), (1, .2), (2, .1))) for i in range(N)]
        zprev = [ztop + .002] * N; prev = [0.0] * N
        sm = lambda arr: [sum(arr[(i + j) % N] * w for j, w in ((-2, .12), (-1, .22), (0, .32), (1, .22), (2, .12))) for i in range(N)]
        for li in range(L['lev']):
            t = li / (L['lev'] - 1); amp = L['amp'] * (.2 + .8 * t); ro, ri = [], []
            A = [2 * math.pi * i / N for i in range(N)]; F = [fold(a, k) for a in A]
            Z, RR = [], []
            for i, a in enumerate(A):
                fr = max(0, math.sin(a)) ** 2
                z = ztop + (L['bot'] - L['top']) * t - L['droop'] * fr * t - .006 * t * t * (F[i] + 1)
                z = min(z, zprev[i] - .0018)
                r_ = rt[i] + L['gap'] + amp + L['flare'] * t + .009 * math.sin(math.pi * t)
                # where the shoulder rises under it, the cloth rests on it: its edge rides up rather than sinking in
                while z < zprev[i] - .0018 and body_r(a, z) + .004 + amp > r_: z += .002
                Z.append(z); RR.append(r_)
            Z = sm(sm(Z)); RR = sm(RR)                                         # no steps along the edge
            for i, a in enumerate(A):
                z = min(Z[i], zprev[i] - .0015)
                r_ = max(RR[i], body_r(a, z) + .004 + amp, prev[i]); prev[i] = r_; zprev[i] = z
                rr = r_ + amp * F[i]; d = Vector((math.cos(a), math.sin(a), 0))
                ro.append(bm.verts.new(Vector((c.x, c.y, z)) + d * rr)); ri.append(bm.verts.new(Vector((c.x, c.y, z)) + d * (rr - .0032)))
            outer.append(ro); inner.append(ri)
        radii.append(prev[:])
        for A_, B_ in zip(outer, outer[1:]):
            for i in range(N): bm.faces.new((A_[i], A_[(i + 1) % N], B_[(i + 1) % N], B_[i]))
        for A_, B_ in zip(inner, inner[1:]):
            for i in range(N): bm.faces.new((B_[i], B_[(i + 1) % N], A_[(i + 1) % N], A_[i]))
        for A_, B_ in ((outer[0], inner[0]), (inner[-1], outer[-1])):
            for i in range(N): bm.faces.new((A_[i], B_[i], B_[(i + 1) % N], A_[(i + 1) % N]))
        parts['wrap'] += [v for row in outer + inner for v in row]
    # the knot on the outer layer, front left
    ak = math.radians(118); dk = Vector((math.cos(ak), math.sin(ak), 0)); k0 = Vector((0, 0, c.z - .004))
    tk = Vector((-math.sin(ak), math.cos(ak), 0)); ik = int(round(ak / (2 * math.pi) * N)) % N
    kc = Vector((c.x, c.y, k0.z)) + dk * (radii[1][ik] + .010)
    for side, (off, zo, sc_) in enumerate(((-.011, -.010, 1.45), (.011, -.015, 1.25), (0, -.012, .8))):
        vs = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)['verts']
        for v in vs:
            x, y, z = v.co; wob = 1 + .14 * math.sin(5 * x + 3 * z + side) * math.cos(4 * y - 2 * z)
            v.co = kc + tk * (off + x * .016 * sc_ * wob) + dk * (y * .008 * sc_) + Vector((0, 0, zo + z * .012 * sc_ * wob))
        parts['knot'] += [v for v in vs if v.is_valid]
    def catmull(P, n):
        P = [Vector(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
        for i in range(1, len(P) - 2):
            for k_ in range(n):
                t = k_ / n; p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
                out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
        out.append(P[-2]); return out
    # the two ends hang from the knot down his front, one long and one shorter, splayed outward
    TAILS = [[(0, 0, 0), (-.004, .006, -.035), (-.010, .006, -.075), (-.014, .002, -.115), (-.016, -.002, -.155)],
             [(0, 0, 0), (-.020, .002, -.030), (-.034, -.004, -.062), (-.044, -.010, -.095)]]
    tails = []
    for k, ctrl in enumerate(TAILS):
        raw = catmull([kc + Vector(q) for q in ctrl], 5); pts, frames = [], []; n = len(raw)
        for i, p in enumerate(raw):
            u = i / (n - 1); loc, nr, _, dd = tree.find_nearest(p)
            lift = .010 + .004 * k + .020 * min(1, max(0, (p.z - (c.z - .085)) / .05))
            q = loc + nr * lift if (dd is not None and dd < .06) else p
            if u < .15: q = p.lerp(q, u / .15)
            pts.append(q); frames.append(nr if nr else dk)
        rows = []
        for i, p in enumerate(pts):
            u = i / (n - 1); tg = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            nr = frames[i]; side = tg.cross(nr).normalized()
            tw = .45 * math.sin(u * 5.5 + k * 1.7) * u                      # the cloth turns as it hangs
            side = (Quaternion(tg, tw) @ side).normalized(); up = side.cross(tg).normalized()
            w = (.048, .040)[k] * (.9 + .35 * u) * (1 if u < .82 else max(.08, 1 - (u - .82) / .18))
            sag = .004 * math.sin(u * 9 + k)                                  # a soft fold down its middle
            row = []
            for a_, b_ in ((-1, .9), (0, .9 + sag * 400), (1, .9), (1, -.9), (0, -.9 + sag * 400), (-1, -.9)):
                row.append(bm.verts.new(p + side * (a_ * w * .5) + up * (b_ * .0016) + up * (abs(a_) * -.004)))
            rows.append(row); parts['AB'[k]] += row
        for A_, B_ in zip(rows, rows[1:]):
            for j in range(6): bm.faces.new((A_[j], A_[(j + 1) % 6], B_[(j + 1) % 6], B_[j]))
        bm.faces.new(list(reversed(rows[0]))); bm.faces.new(rows[-1])
        tails.append(pts)
    hbm.free()
    tbm.free()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update(); part_of = {}
    for nm_, vs in parts.items():
        for v in vs:
            if v.is_valid: part_of[v.index] = nm_
    me = bpy.data.meshes.new('ZipScarf'); bm.to_mesh(me); bm.free(); me.shade_smooth()
    old = obj('ZipScarf')
    if old: bpy.data.objects.remove(old)
    ob = bpy.data.objects.new('ZipScarf', me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(new_mat('ZipScarf', tuple(x ** 2.2 for x in PERSIMMON), rough=.8))
    # its bones and weights
    rig = obj('ZipRig'); select_only(rig); bpy.ops.object.mode_set(mode='EDIT'); eb = rig.data.edit_bones
    for b in [b for b in eb if b.name.startswith('Scarf')]: eb.remove(b)
    k_ = eb.new('ScarfKnot'); k_.head = kc; k_.tail = kc + Vector((.02, 0, -.02)); k_.parent = eb['Neck']
    for ti, tail in enumerate(tails):
        m_ = len(tail) - 1; P = [tail[0], tail[m_ // 3], tail[2 * m_ // 3], tail[-1]]
        for i in range(3):
            b = eb.new('Scarf' + 'AB'[ti] + str(i + 1)); b.head = P[i]; b.tail = P[i + 1]
            b.parent = eb['ScarfKnot'] if i == 0 else eb['Scarf' + 'AB'[ti] + str(i)]
    bpy.ops.object.mode_set(mode='OBJECT')
    groups = {}
    def add(n_, i, w):
        g = groups.get(n_) or ob.vertex_groups.new(name=n_); groups[n_] = g; g.add([i], w, 'REPLACE')
    for v in me.vertices:
        pt = part_of.get(v.index, 'wrap'); p = v.co
        if pt == 'knot': add('ScarfKnot', v.index, 1)
        elif pt in ('A', 'B'):
            tail = tails['AB'.index(pt)]; j = min(range(len(tail)), key=lambda j: (p - tail[j]).length)
            seg = j / (len(tail) - 1) * 3
            if seg < .35: add('ScarfKnot', v.index, 1 - seg / .35); add('Scarf' + pt + '1', v.index, seg / .35)
            else: add('Scarf' + pt + str(min(2, int(seg)) + 1), v.index, 1)
        else:
            up_ = min(1, max(0, (p.z - (c.z - .03)) / .06)); add('Neck', v.index, .25 + .5 * up_); add('Chest', v.index, .75 - .5 * up_)
    m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = rig
    log('scarf:', len(me.polygons), 'faces')


# ── fields, as v3's (the game's living patterns): uv1 'Field' u = metres over the skin from the chest ring, v = lane;
# Color R cells (none: Meshy's paint has its own), G region, B bend. The head: its skin carries on from the neck; its
# hair is out of reach (u 9) with its height in the crown in v ──
def stage_fields():
    import heapq
    R_ = json.loads(bpy.context.scene['ring']); c = Vector(R_['c']); nrm = Vector(R_['n']); rr = R_['r']
    q = Vector((0, 0, 1)).rotation_difference(nrm); ax1 = q @ Vector((1, 0, 0)); ax2 = q @ Vector((0, 1, 0))
    rig = obj('ZipRig')
    axes = {}
    for b in rig.data.bones:
        h, t = b.head_local, b.tail_local; ax = (t - h).normalized(); ref = Vector((0, 1, 0)) - ax * ax.y
        if ref.length < 1e-3: ref = Vector((1, 0, 0)) - ax * ax.x
        ref.normalize(); axes[b.name] = (h, ax, ref, ax.cross(ref))
    def dijkstra(me, seeds):
        bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
        dist = [1e9] * len(bm.verts); heap = []
        for i, d0 in seeds.items(): dist[i] = d0; heapq.heappush(heap, (d0, i))
        while heap:
            d, i = heapq.heappop(heap)
            if d > dist[i]: continue
            for e in bm.verts[i].link_edges:
                w = e.other_vert(bm.verts[i]); nd = d + e.calc_length()
                if nd < dist[w.index]: dist[w.index] = nd; heapq.heappush(heap, (nd, w.index))
        bm.free(); return dist
    def fields(o, dist, hair=None):
        me = o.data; vgn = {g.index: g.name for g in o.vertex_groups}; lane = [0.] * len(me.vertices); cols = []
        # (r2, v4) the patterns kept off the face's middle (they read as scratches close up): there u is carried past
        # their reach, eased in from the forehead's edge, the jaw and the cheeks' sides so the fade has no step
        faceoff = None
        if o.name == 'ZipHead':
            P_ = coords(me); ee = (P_[:, 0] / .058) ** 2 + ((P_[:, 2] - 1.392) / .07) ** 2
            faceoff = 1.6 * smooth(1.25, .55, ee) * smooth(.0, .04, P_[:, 1])
        for v in me.vertices:
            gs = sorted(((g.weight, vgn[g.group]) for g in v.groups), reverse=True); top = gs[0][1] if gs else 'Chest'
            if top in ('Chest', 'Spine', 'Hips') or top not in axes:
                d = v.co - c; lane[v.index] = (math.atan2(d.dot(ax2), d.dot(ax1)) / (2 * math.pi)) % 1
            else:
                h, ax, ref, side = axes[top]; p = v.co - h; lane[v.index] = (math.atan2(p.dot(side), p.dot(ref)) / (2 * math.pi)) % 1
            face = o.name == 'ZipHead' and v.co.y > .03 and v.co.z < 1.46
            region = 1. if face else .75 if top in ('Head', 'Neck') or top.startswith(('Lock', 'Eye', 'Lid')) else .5 if top.startswith(('Hand',) + FINGERS) else .25 if 'Arm' in top else 0.
            # (B: the bend on the body; on the head the hair's height in the crown, 0 elsewhere: the game's crown light)
            b_ = (hair[v.index] if hair[v.index] >= 0 else 0.) if hair is not None else min(1, (1 - (gs[0][0] if gs else 1)) * 2)
            cols.append((0., region, b_, 1.))
        uvl = me.uv_layers.get('Field') or me.uv_layers.new(name='Field')
        for l in me.loops:
            i = l.vertex_index
            # (the hair: the distance runs on from its root, then climbs ever faster up the lock (h squared: no step at the
            # hairline, where v3's jump to u 9 and a steep ramp both drew a line), so the patterns fade out up the hair)
            uvl.data[l.index].uv = (min(dist[i], 4.) + (3. * hair[i] ** 2 if hair is not None and hair[i] >= 0 else 0.) + (faceoff[i] if faceoff is not None else 0.), lane[i])
        me.uv_layers.active_index = 0
        for lay in me.uv_layers: lay.active_render = lay.name != 'Field'
        ca = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        for i, col in enumerate(cols): ca.data[i].color = col
        me.color_attributes.active_color = ca
    bd = obj('ZipBody'); seeds = {}
    for v in bd.data.vertices:
        d = v.co - c
        if abs(d.dot(nrm)) < .02 and (d - nrm * d.dot(nrm)).length < rr * 1.4: seeds[v.index] = 0.
    dist = dijkstra(bd.data, seeds); fields(bd, dist)
    hd = obj('ZipHead'); co = coords(hd.data)
    seam = np.zeros(len(co), dtype=np.int32); hd.data.attributes['seam'].data.foreach_get('value', seam)
    hs = {int(i): dist[seam[i] - 1] for i in np.nonzero(seam)[0]}
    hdist = dijkstra(hd.data, hs)
    hair_m, hidx, lab, locks = hair_locks(hd)
    hair = np.full(len(co), -1.)
    z0, z1 = co[hidx, 2].min(), co[:, 2].max()
    hair[hidx] = np.clip((co[hidx, 2] - z0) / max(z1 - z0, 1e-6), 0, 1)
    fields(hd, hdist, hair)
    log('fields: %d ring seeds; farthest %.3f m; head from %d seam points; hair %d points' % (len(seeds), max(d for d in dist if d < 1e8), len(hs), len(hidx)))


# ── export: the GLB (Draco, WebP) with the shapes as morph targets, the sidecar the game reads (v3's keys and the lids),
# Meshy's embedded record carried into it ──
def meshy_xmp():
    b = open(SRC_RIG, 'rb').read(); m = re.search(rb'<\?xpacket begin=.*?<\?xpacket end=[^>]*>', b, re.S)
    return m.group(0).decode('utf-8', 'replace') if m else None


def glb_patch(path, extras):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
    j.setdefault('asset', {}).setdefault('extras', {}).update(extras)
    js = json.dumps(j, separators=(',', ':')).encode('utf-8'); js += b' ' * ((4 - len(js) % 4) % 4)
    with open(path, 'wb') as f: f.write(b[:8] + struct.pack('<I', 20 + len(js) + len(rest)) + struct.pack('<I', len(js)) + b'JSON' + js + rest)


def quantize_morphs(path):
    """(r2) the morph targets' sparse values from float32 to normalised int16 (KHR_mesh_quantization: 1/32767 m, 0.03 mm a
    step), and the binary chunk packed again. three's GLTFLoader reads them as they are"""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n])
    o = 20 + n; bl = struct.unpack('<I', b[o:o + 4])[0]; binc = b[o + 8:o + 8 + bl]
    views = [bytearray(binc[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in j['bufferViews']]
    done = 0
    for m in j['meshes']:
        for p_ in m['primitives']:
            for tg in p_.get('targets', []):
                for k_, ai in tg.items():
                    A = j['accessors'][ai]; sp = A.get('sparse')
                    if not sp or A['componentType'] != 5126: continue
                    vi = sp['values']['bufferView']; off = sp['values'].get('byteOffset', 0)
                    f = np.frombuffer(bytes(views[vi][off:off + sp['count'] * 12]), dtype='<f4')
                    q = np.clip(np.round(f * 32767), -32767, 32767).astype('<i2')
                    views[vi] = bytearray(q.tobytes()); sp['values']['byteOffset'] = 0
                    A['componentType'] = 5122; A['normalized'] = True
                    if 'min' in A: A['min'] = [int(np.clip(round(x * 32767), -32767, 32767)) for x in A['min']]
                    if 'max' in A: A['max'] = [int(np.clip(round(x * 32767), -32767, 32767)) for x in A['max']]
                    done += 1
    out = bytearray()
    for v, data in zip(j['bufferViews'], views):
        while len(out) % 4: out.append(0)
        v['byteOffset'] = len(out); v['byteLength'] = len(data); out += data
    while len(out) % 4: out.append(0)
    j['buffers'][0]['byteLength'] = len(out)
    for key in ('extensionsUsed', 'extensionsRequired'):
        j.setdefault(key, [])
        if 'KHR_mesh_quantization' not in j[key]: j[key].append('KHR_mesh_quantization')
    js = json.dumps(j, separators=(',', ':')).encode('utf-8'); js += b' ' * ((4 - len(js) % 4) % 4)
    with open(path, 'wb') as fo:
        fo.write(b[:4] + struct.pack('<I', 2) + struct.pack('<I', 12 + 8 + len(js) + 8 + len(out)))
        fo.write(struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\x00' + bytes(out))
    log('morph targets quantised:', done, 'accessors')


def stage_export():
    rig = obj('ZipRig'); bd = obj('ZipBody'); hd = obj('ZipHead')
    pieces = [o for o in (bd, hd, obj('ZipEyes'), obj('ZipRing'), obj('ZipScarf')) if o]
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    for o in pieces:
        o.parent = rig
        if o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks: kb.value = 0
    lowest = min(v.co.z for v in bd.data.vertices)
    log('lowest point %.4f (left as is)' % lowest)
    # the head's material: its baked pictures
    imgs = {im.name: im for im in bpy.data.images}
    col = imgs.get('ZipHeadColour'); nrmi = imgs.get('ZipHeadNormal') or next((im for im in imgs.values() if tuple(im.size) == (TEX, TEX) and im.colorspace_settings.name == 'Non-Color' and not im.name.startswith('ZipBody')), None)
    if nrmi: nrmi.name = 'ZipHeadNormal'
    log('head pictures:', col and col.name, nrmi and nrmi.name)
    if nrmi: nrmi.colorspace_settings.name = 'Non-Color'
    # (r4) no normal map on the head: the film's close-up showed the sculpt's bake as scratches on the chin and neck and
    # grime round the eyes (seen with it off: the face clean and young, as the sheets); its bytes go to the pictures' quality
    hd.data.materials.clear(); hd.data.materials.append(new_mat('ZipHead', image=col, normal=None, rough=.55))
    # (r6) the shading over each eye's fold smoothed: the shelf over the eye caught a dark band in the film's light.
    # The skin's normals there are its neighbours' mean over about a centimetre, eased in and out, so the light rolls
    # over the fold; the shape itself is left as r5 made it (the lids are fitted to it)
    me = hd.data; co = coords(me); nv = len(me.vertices)
    vn = np.empty(nv * 3, dtype=np.float32); me.vertex_normals.foreach_get('vector', vn); vn = vn.reshape(-1, 3).astype(np.float64)
    fpart = np.zeros(len(me.polygons), dtype=np.int32); me.attributes['part'].data.foreach_get('value', fpart)
    skinv = np.zeros(nv, bool)
    for poly in me.polygons:
        if fpart[poly.index] == 0: skinv[list(poly.vertices)] = True
    # (r6) the skin over each ball kept outside it: the ball's white showed through the fold above each opening as a
    # pale streak. Skin points (all of whose faces are skin) within the ball and a millimetre are moved out along its
    # radius, in every face shape alike
    allskin = np.ones(nv, bool)
    for poly in me.polygons:
        if fpart[poly.index] != 0: allskin[list(poly.vertices)] = False
    allskin &= skinv; delta = np.zeros((nv, 3)); rb_ = EYE['ball'] + .0012
    for sd in (1, -1):
        C_ = np.array((sd * EYE['ball_c'][0], EYE['ball_c'][1], EYE['ball_c'][2])); d_ = co - C_; L_ = np.linalg.norm(d_, axis=1)
        m_ = allskin & (L_ < rb_) & (d_[:, 1] > 0)
        delta[m_] = d_[m_] / L_[m_, None] * (rb_ - L_[m_, None])
    if np.any(delta):
        idx = np.nonzero(np.abs(delta).sum(1))[0]
        blocks = me.shape_keys.key_blocks if me.shape_keys else []
        for kb in blocks:
            for i in idx: kb.data[i].co = Vector(kb.data[i].co) + Vector(delta[i])
        for i in idx: me.vertices[i].co = Vector(me.vertices[i].co) + Vector(delta[i])
        me.update(); co = coords(me); me.vertex_normals.foreach_get('vector', vn := np.empty(nv * 3, dtype=np.float32)); vn = vn.reshape(-1, 3).astype(np.float64)
        log('export: skin over the balls moved out at', len(idx), 'points, up to %.4f' % np.linalg.norm(delta, axis=1).max())
    ax_ = np.abs(co[:, 0]); zt_, _, _ = eye_top_z(1, ax_)
    w_ = smooth(.006, .014, ax_) * smooth(.082, .070, ax_) * smooth(1.456, 1.446, co[:, 2]) * smooth(zt_ - .0015, zt_ + .003, co[:, 2])
    w_ *= skinv * (co[:, 1] > .03)
    kd_ = KDTree(nv)
    for i in np.nonzero(skinv)[0]: kd_.insert(co[i], int(i))
    kd_.balance(); new_n = vn.copy(); moved = 0
    for i in np.nonzero(w_ > .01)[0]:
        acc = np.zeros(3)
        for p_, j, d in kd_.find_range(co[i], .016):
            acc += vn[j] * math.exp(-(d / .009) ** 2)
        if np.linalg.norm(acc) > 1e-9:
            m_ = vn[i] * (1 - w_[i]) + acc / np.linalg.norm(acc) * w_[i]; new_n[i] = m_ / np.linalg.norm(m_); moved += 1
    me.normals_split_custom_set_from_vertices([tuple(v) for v in new_n])
    log('export: head normals over the eyes\' folds smoothed at', moved, 'points')
    tris = 0; mats = set()
    for o in pieces:
        o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles); mats |= {m.name for m in o.data.materials if m}
    bpy.ops.object.select_all(action='DESELECT')
    for o in pieces + [rig]: o.select_set(True)
    bpy.context.view_layer.objects.active = bd
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=False, export_yup=True,
                              export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False,
                              export_vertex_color='NAME', export_vertex_color_name='Color', export_all_vertex_colors=False,
                              export_image_format='WEBP', export_image_quality=80,   # (r4: 82 -> 80; the head's normal map is gone)
                             
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                              export_draco_position_quantization=14, export_draco_normal_quantization=8,
                              export_draco_texcoord_quantization=12, export_draco_generic_quantization=8)
    glb_patch(OUT, {'source': 'Meshy (Pro, customer-owned), ' + os.path.basename(os.path.dirname(SRC_RIG)) + '; built in authoring/characters/zip-v4/build_zip_v4.py',
                    'meshyXmp': meshy_xmp()})
    quantize_morphs(OUT)
    g = lambda v: [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]
    W = lambda n_: rig.data.bones[n_].head_local
    names = [b.name for b in rig.data.bones]
    J = src_joints(); top = J['HeadTop_End'].z
    crown = max(v.co.z for v in hd.data.vertices)
    v3 = json.load(open(os.path.join(GAME, 'public', 'characters', 'zip-v3.json'), encoding='utf-8'))
    lids = json.loads(bpy.context.scene['lids'])
    info = {
        'height': round(crown, 4), 'headTop': round(top, 4), 'head': round((W('Head').z + top) / 2, 4), 'chest': round(W('Chest').z + .06, 4),
        'order': v3['order'], 'bones': names,
        'joints': {n_: [*g(W(n_)), rig.data.bones[n_].parent.name if rig.data.bones[n_].parent else None] for n_ in names},
        'fingerCurl': 'turn a finger bone about its own +x to curl it toward the palm',
        'fingerAxes': {n_: [round(c_, 4) for c_ in g(rig.data.bones[n_].matrix_local.to_3x3().col[0])] for n_ in names if n_.startswith(FINGERS)},
        'shapes': {o.name: [k.name for k in o.data.shape_keys.key_blocks[1:]] for o in pieces if o.data.shape_keys},
        'feelings': v3.get('feelings'), 'visemes': v3.get('visemes'), 'fields': v3.get('fields'),
        # (v4) the upper lids are bones: LidL/LidR turned about the file's +x by -close x (how shut) closes them
        'hairTip': 'colorB',
        'lids': {('Lid' + s): {'close': round(L['close'], 4), 'hide': round(L.get('hide', 0), 4)} for s, L in lids.items()},
        'triangles': tris, 'materials': sorted(mats), 'meshes': [o.name for o in pieces],
        'source': os.path.basename(os.path.dirname(SRC_RIG)), 'built': 'authoring/characters/zip-v4/build_zip_v4.py',
    }
    with open(os.path.splitext(OUT)[0] + '.json', 'w', encoding='utf-8', newline='\n') as f: json.dump(info, f, indent=1)
    log('exported', OUT, os.path.getsize(OUT), 'bytes;', tris, 'tris;', len(names), 'bones; height', info['height'], '; per piece',
        {o.name: len(o.data.loop_triangles) for o in pieces})


def stage_save():
    for n_ in ('Src', 'SrcRig', 'High', 'HighFull', 'MeasureCam'):
        o = obj(n_)
        if o: bpy.data.objects.remove(o)
    for o in [o for o in bpy.data.objects if o.type == 'ARMATURE' and o.name != 'ZipRig']: bpy.data.objects.remove(o)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'zip-v4.blend'), compress=True)
    log('saved zip-v4.blend')


# ── wind: every skin face turned to face out, as Meshy's surface at that place does (the game draws one side only: in
# Blender's pictures a face turned in still shows); the lids out from their ball; points no face uses dropped ──
def stage_wind():
    """each skin face's own vote (its normal against Meshy's surface where that is near and plainly agrees or disagrees)
    seeds the winding; it is carried from face to face over shared edges (two faces wound alike cross an edge in
    opposite directions), so faces where Meshy's surface is ambiguous (under the hair's overhangs, in the eyes' and
    mouth's walls) follow their neighbours instead of a stray vote"""
    import heapq
    hd = obj('ZipHead'); src = obj('Src')
    sbm = bmesh.new(); sbm.from_mesh(src.data); tree = BVHTree.FromBMesh(sbm)
    lids = json.loads(bpy.context.scene['lids'])
    bm = bmesh.new(); bm.from_mesh(hd.data); part = bm.faces.layers.int.get('part'); bm.faces.ensure_lookup_table()
    loose = [v for v in bm.verts if not v.link_faces]
    if loose: bmesh.ops.delete(bm, geom=loose, context='VERTS'); bm.faces.ensure_lookup_table()
    want = {}; conf = {}
    for f in bm.faces:
        p = f[part]; c = f.calc_center_median(); f.normal_update()
        if p == 0:
            loc, nr, _, d = tree.find_nearest(c)
            if loc is None: continue
            dt = f.normal.dot(nr)
            if d < .004 and abs(dt) > .6: want[f.index] = dt > 0; conf[f.index] = abs(dt) * (1 - d / .004)
        elif p in (20, 30):
            L = lids['R' if c.x > 0 else 'L']; want[f.index] = f.normal.dot(c - Vector(L['c'])) > 0; conf[f.index] = 2.
    # carry: the most certain first
    keep = {}; heap = [(-conf[i], i, want[i]) for i in want]; heapq.heapify(heap)
    def edir(f, e):
        for l in f.loops:
            if l.edge is e: return l.vert
    carried = 0
    while heap:
        pr, i, k = heapq.heappop(heap)
        if i in keep: continue
        keep[i] = k; f = bm.faces[i]
        if f[part] not in (0, 20, 30): continue
        for e in f.edges:
            if len(e.link_faces) != 2: continue
            g = e.link_faces[0] if e.link_faces[1] is f else e.link_faces[1]
            if g.index in keep or g[part] != f[part]: continue
            same = edir(f, e) is not edir(g, e)          # (wound alike now)
            heapq.heappush(heap, (pr * .995, g.index, k if same else not k))
            carried += 1
    flips = [f for f in bm.faces if f[part] in (0, 20, 30) and f.index in keep and not keep[f.index]]
    bmesh.ops.reverse_faces(bm, faces=flips)
    # (r6) faces made twice on the same points (5 where the neck was stitched, 19 where the mouth's skin was refined):
    # the cause of the export's "Mesh ZipHead is not valid"; the later copy of each dropped
    bm.verts.index_update(); seen_, twice = set(), []
    for f in bm.faces:
        k_ = frozenset(v.index for v in f.verts)
        if k_ in seen_: twice.append(f)
        else: seen_.add(k_)
    bmesh.ops.delete(bm, geom=twice, context='FACES')
    log('wind: faces made twice on the same points dropped:', len(twice))
    # (r4) the mouth's inside seen from every side: its faces doubled, the copy turned the other way (the film's
    # close-up looked through a stretched or turned face of it at the isle behind him)
    ins = [f for f in bm.faces if f[part] in (40, 44)]          # (the bag and the lips' inside: the teeth and tongue are seen from the front only; (r5) not the cup: its outward copy hid the teeth)
    dup = bmesh.ops.duplicate(bm, geom=ins)
    bmesh.ops.reverse_faces(bm, faces=[g for g in dup['geom'] if isinstance(g, bmesh.types.BMFace)])
    log('wind: the mouth inside doubled,', len(ins), 'faces')
    bm.to_mesh(hd.data); bm.free(); sbm.free(); hd.data.update()
    log('wind: %d loose points dropped; %d faces voted, %d decided, %d turned' % (len(loose), len(want), len(keep), len(flips)))


# ── (task ZF1, 21 Dec) the face able to say dread and loss. The sculpt rests in a smile: its mouth line rises 9 mm from
# the middle to each corner (MOUTH['zs']), and `frown` 1 (5-7 mm down) only levelled it, so in the Warden's scene he
# watched Mira emptied with a small closed smile. Here, after the paint (the colours move with the points, so the painted
# lip follows), the rest is levelled: the skin round the mouth lowered by the line's rise at its x, full on the lips and
# eased out over the cheeks and chin; the same move in every shape. Then the shapes that carry feeling are scaled so they
# read at the scene's distances: frown and the sad brows stronger, the smiles stronger (they no longer stand on a smile)
FACE_GAIN = {'frown': 1.2, 'browSad': 1.9, 'browUp': 1.3, 'browUpL': 1.3, 'browUpR': 1.3, 'smile': 2.1, 'smileL': 3.0,
             'smileR': 3.0}     # (the one-sided smiles more: the joke's half smile hardly read at 2.1)
SAD_KNIT = .0016          # browSad's inner ends drawn in toward each other (m), with the lift


def stage_face():
    hd = obj('ZipHead'); me = hd.data; kbs = me.shape_keys.key_blocks
    co = coords(me); x, y, z = co[:, 0], co[:, 1], co[:, 2]; ax = np.abs(x)
    vp = vert_parts(me); mw = MOUTH['corner']; z0 = mouth_z(0)
    eye = np.isin(vp, (1, 2, 11, 12, 20, 30))
    line = np.array([mouth_z(v) for v in np.minimum(ax, mw)])
    rise = (line - z0) * (1 - smooth(mw, mw + .020, ax))
    dz = z - line
    w = np.where(dz > 0, 1 - smooth(.004, .017, dz), 1 - smooth(.005, .022, -dz)) * smooth(.0, .03, y) * ~eye
    R = np.zeros_like(co); R[:, 2] = -rise * w
    base = co + R
    D = {kb.name: np.array([v.co[:] for v in kb.data]) - co for kb in kbs[1:]}
    # the sad brows' inner ends drawn in a little as they lift
    F = FACE; bx0, bx1 = F['brow_x']; bc = (bx0 + bx1) / 2; bwid = (bx1 - bx0) / 2
    if 'browSad' in D:
        g = np.exp(-(((ax - bc) / (bwid * 1.45)) ** 2 + ((z - F['brow_z']) / .016) ** 2)) * (y > .02) * ~eye
        t = np.clip((ax - bx0) / (bx1 - bx0), 0, 1)
        D['browSad'][:, 0] += -np.sign(x) * g * (1 - t) * SAD_KNIT / FACE_GAIN['browSad']
    for kb in kbs[1:]:
        d = D[kb.name] * FACE_GAIN.get(kb.name, 1.)
        kb.data.foreach_set('co', (base + d).astype(np.float32).ravel())
    kbs[0].data.foreach_set('co', base.astype(np.float32).ravel())
    me.vertices.foreach_set('co', base.astype(np.float32).ravel()); me.update()
    log('face (ZF1): rest levelled, corners down %.1f mm at most over %d points; gains %s' % (float(-R[:, 2].min()) * 1000, int((w * rise > 1e-4).sum()), FACE_GAIN))


STAGES = ['load', 'measure', 'high', 'low', 'stitch', 'eyes', 'eyeparts', 'mouth', 'shapes', 'wind', 'unwrap', 'bake', 'paint', 'ring', 'rig', 'hang',
          'scarf', 'fields', 'face', 'export', 'save']


def ckpt(stage):
    os.makedirs(CKPT, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(CKPT, 'after-%s.blend' % stage), compress=False)


def run(upto=STAGES[-1], start=STAGES[0]):
    if start != STAGES[0]:
        prev = [s for s in STAGES[:STAGES.index(start)] if s != 'measure'][-1]
        bpy.ops.wm.open_mainfile(filepath=os.path.join(CKPT, 'after-%s.blend' % prev))
    go = False
    for s in STAGES:
        if s == start: go = True
        if go:
            t0 = time.time(); globals()['stage_' + s](); log('stage', s, 'done in %.1f s' % (time.time() - t0))
            if s != 'measure': ckpt(s)
        if s == upto: break


if __name__ == '__main__' and '--' in sys.argv:
    a = sys.argv[sys.argv.index('--') + 1:]
    run(a[0] if a else STAGES[-1], a[1] if len(a) > 1 else STAGES[0])
