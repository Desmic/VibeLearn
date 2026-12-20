# The Warden's game model (task WD1, 20 Dec 2026): builds public/characters/warden.glb from the generator's raw model
# (../ai/warden/warden-hy3d-oneshot-20261220.glb, 1.5M triangles, textured; kept out of git, never shipped).
#
# Run in Blender 5.2:
#   import runpy; runpy.run_path(path, init_globals={"UPTO": "export", "__file__": path})
# Stages, in order: high, fix, low, unwrap, bake, material, rig, export. UPTO stops after the one named. Each stage is a
# function of this file; the live warden.blend was built by them in this order.
#
# Frame: Blender Z up, he faces -Y, his feet at z 0, 1.144 m tall as generated (the game scales him to his height).
import bpy, bmesh, os, time, math
import numpy as np
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
RAW = os.path.normpath(os.path.join(HERE, '..', 'ai', 'warden', 'warden-hy3d-oneshot-20261220.glb'))
OUT_GLB = os.path.join(GAME, 'public', 'characters', 'warden.glb')

# the low model's triangle budget and where it goes: a weight per vertex multiplies the collapse cost's allowance
# (1 = decimated as the robe, lower = kept finer). Hands (with their separate fingers) and the head (mask, hood rim, lenses).
LOW_TRIS = 16000
KEEP = {'hand': .9, 'head': .95}
TEX = 2048


def log(*a):
    print('[warden]', *a)


def coords(me):
    co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co); return co.reshape(-1, 3)


def ref_coords():
    """the points the hands' frames are measured on: the high model's, or the low's when the high is not loaded"""
    o = bpy.data.objects.get('WardenHigh') or bpy.data.objects['WardenLow']
    return coords(o.data)


def regions(co):
    """soft masks (0..1) of the hands and the head on a set of points"""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    hand = np.clip((np.abs(x) - .225) / .02, 0, 1) * np.clip((.68 - z) / .03, 0, 1)
    head = np.clip((z - .90) / .03, 0, 1) * np.clip((.13 - np.abs(x)) / .03, 0, 1) * np.clip((.06 - y) / .03, 0, 1)
    return hand, head


# ── high: the raw model, in place, welded (the file splits at its UV seams) ──
def stage_high():
    if 'WardenHigh' in bpy.data.objects: return bpy.data.objects['WardenHigh']
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=RAW)
    o = next(x for x in bpy.data.objects if x not in before and x.type == 'MESH'); o.name = 'WardenHigh'
    for x in bpy.data.objects: x.select_set(x == o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(o.data); bm.free()
    o.data.update(); log('high', len(o.data.polygons), 'faces')
    return o


# ── fix: the generator's fingers are as long as the palm; the sheet's are longer and slender. Each hand's points past
# the knuckles slide out along the hand's long axis (FINGER_STRETCH of their length beyond the knuckle line). ──
FINGER_STRETCH = .28
KNUCKLE_T = .012   # along the hand's axis from the hand's centre (m, generated scale), where the fingers start


def hand_frame(co, s):
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    m = (x * s > .235) & (z < .665) & (y < -.05)
    p = co[m]; c = p.mean(0); _, _, vt = np.linalg.svd(p - c, full_matrices=False)
    d = vt[0] * (1 if vt[0][2] < 0 else -1)   # toward the fingertips (down and forward)
    return c, d, vt[1], vt[2]


def stage_fix():
    hi = bpy.data.objects['WardenHigh']
    if hi.get('fingers_fixed'): return
    co = coords(hi.data)
    for s in (1, -1):
        c, d, e1, e2 = hand_frame(co, s)
        r = co - c; t = r @ d; rad = np.linalg.norm(r - np.outer(t, d), axis=1)
        near = np.clip((.045 - rad) / .01, 0, 1) * (co[:, 0] * s > .2) * np.clip((-.04 - co[:, 1]) / .01, 0, 1)
        k = t - KNUCKLE_T; ramp = np.where(k > 0, k, 0) + np.where(np.abs(k) < .006, (k + .006) ** 2 / .024 - np.where(k > 0, k, 0), 0)
        co += np.outer(FINGER_STRETCH * ramp * near, d).astype(np.float32)
    hi.data.vertices.foreach_set('co', co.ravel()); hi.data.update(); hi['fingers_fixed'] = 1
    log('fingers stretched', FINGER_STRETCH)


# ── low: one weighted collapse to LOW_TRIS ──
def stage_low():
    hi = bpy.data.objects['WardenHigh']
    old = bpy.data.objects.get('WardenLow')
    if old: bpy.data.objects.remove(old)
    lo = hi.copy(); lo.data = hi.data.copy(); lo.name = lo.data.name = 'WardenLow'; bpy.context.scene.collection.objects.link(lo)
    for m in list(lo.modifiers): lo.modifiers.remove(m)
    hand, head = regions(coords(lo.data))
    w = np.minimum(1 - (1 - KEEP['hand']) * hand, 1 - (1 - KEEP['head']) * head)
    vg = lo.vertex_groups.new(name='dec'); r = np.round(w, 2)
    for v in np.unique(r): vg.add(np.nonzero(r == v)[0].tolist(), float(v), 'REPLACE')
    m = lo.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = LOW_TRIS / len(hi.data.polygons)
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


# ── unwrap: smart islands, the slivers' tiny islands merged into their neighbours and unfolded again, the head's and
# hands' islands drawn larger (more texels where the eye goes), packed ──
UV_GAIN = {'head': 1.9, 'hand': 1.7}
UV_ANGLE = 72
UV_MARGIN = .002   # of the atlas: 4 texels at 2048
UV_MIN_ISLAND = 40   # islands smaller than this (faces) join a neighbour


def uv_islands(bm, uvl):
    """faces grouped into UV islands (joined where an edge's two sides share their UVs)"""
    key = lambda l: (l.vert.index, round(l[uvl].uv.x, 6), round(l[uvl].uv.y, 6))
    parent = list(range(len(bm.faces)))
    def find(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    owner = {}
    for f in bm.faces:
        for l in f.loops:
            k = key(l)
            if k in owner:
                a, b = find(owner[k]), find(f.index)
                if a != b: parent[a] = b
            else: owner[k] = f.index
    groups = {}
    for f in bm.faces: groups.setdefault(find(f.index), []).append(f)
    return list(groups.values())


def stage_unwrap():
    lo = bpy.data.objects['WardenLow']
    for x in bpy.data.objects: x.select_set(x == lo)
    bpy.context.view_layer.objects.active = lo
    while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
    lo.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(UV_ANGLE), island_margin=0, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    # the decimation's slivers make hundreds of one-triangle islands: give each small island to its largest neighbour,
    # mark the seams between what is left and unfold those charts again (angle based)
    bm = bmesh.new(); bm.from_mesh(lo.data); uvl = bm.loops.layers.uv.active; bm.faces.ensure_lookup_table()
    lab = np.zeros(len(bm.faces), dtype=np.int64); size = {}
    for k, isl in enumerate(uv_islands(bm, uvl)):
        for f in isl: lab[f.index] = k
        size[k] = len(isl)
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


# ── bake: colour, normal and the lenses' glints from the high model onto the low, TEX square ──
BAKE = {'extrusion': .003, 'ray': .008, 'samples': 8}
GLINT_RED = (1.0, .23, .18)


def lens_mask(co):
    """where the lenses are: the hood's dark behind the mask (generated scale)"""
    x, y, z = co[:, 0], co[:, 1], co[:, 2]
    # (kept inside the hood's rim: its red edge line must not glow)
    return (np.clip((.076 - np.abs(x)) / .01, 0, 1) * np.clip((y + .105) / .01, 0, 1) * np.clip((-.035 - y) / .01, 0, 1)
            * np.clip((z - .9) / .01, 0, 1) * np.clip((1.105 - z) / .01, 0, 1))


def new_image(name, colour, non_color=False):
    im = bpy.data.images.get(name)
    if im: bpy.data.images.remove(im)
    im = bpy.data.images.new(name, TEX, TEX, alpha=False, float_buffer=False)
    if non_color: im.colorspace_settings.name = 'Non-Color'
    im.generated_color = colour
    return im


def tint_glint(im):
    """the glint mask (grey) made the lenses' own red, so the glTF's emissive texture carries the colour"""
    px = np.empty(TEX * TEX * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(-1, 4)
    g = np.clip(px[:, 0] * 1.6, 0, 1)
    for i in range(3): px[:, i] = g * GLINT_RED[i]
    im.colorspace_settings.name = 'sRGB'; im.pixels.foreach_set(px.ravel()); im.update()


def stage_bake():
    sc = bpy.context.scene; hi = bpy.data.objects['WardenHigh']; lo = bpy.data.objects['WardenLow']
    hi.hide_set(False); hi.hide_render = False; lo.hide_set(False)
    try: sc.render.engine = 'CYCLES'
    except TypeError as e: log('engine', e)
    sc.cycles.samples = BAKE['samples']; sc.cycles.use_denoising = False
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = kind; prefs.get_devices()
                for dv in prefs.devices: dv.use = dv.type == kind
                sc.cycles.device = 'GPU'; break
            except Exception: continue
    except Exception as e: log('gpu', e)
    # the high's glint attribute (for the emissive bake)
    mh = hi.data
    if 'glint' not in mh.color_attributes: mh.color_attributes.new('glint', 'FLOAT_COLOR', 'POINT')
    g = lens_mask(coords(mh)); col = np.zeros((len(g), 4), dtype=np.float32); col[:, 0] = col[:, 1] = col[:, 2] = g; col[:, 3] = 1
    mh.color_attributes['glint'].data.foreach_set('color', col.ravel())
    # the low's bake material: one image node, active, per pass
    mat = bpy.data.materials.get('WardenBake') or bpy.data.materials.new('WardenBake'); mat.use_nodes = True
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
    t = time.time()
    # colour: the base colour as light (emission), so no shading enters it
    out_node = next(n for n in hn.nodes if n.type == 'OUTPUT_MATERIAL')
    em = hn.nodes.new('ShaderNodeEmission'); old = [(l.from_socket, l.to_socket) for l in hn.links if l.to_node == out_node]
    for l in [l for l in hn.links if l.to_node == out_node]: hn.links.remove(l)
    hn.links.new(base_tex.outputs['Color'], em.inputs['Color']); hn.links.new(em.outputs[0], out_node.inputs['Surface'])
    img_node.image = out['colour'] = new_image('WardenColour', (1, 1, 1, 1))
    sc.cycles.samples = 2
    bpy.ops.object.bake(type='EMIT'); log('colour baked', round(time.time() - t, 1))
    # glints: the colour's red where the lenses are (red minus green, times the lens attribute)
    attr = hn.nodes.new('ShaderNodeAttribute'); attr.attribute_name = 'glint'
    sep = hn.nodes.new('ShaderNodeSeparateColor'); hn.links.new(base_tex.outputs['Color'], sep.inputs[0])
    sub = hn.nodes.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; sub.use_clamp = True
    hn.links.new(sep.outputs[0], sub.inputs[0]); hn.links.new(sep.outputs[1], sub.inputs[1])
    mul = hn.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.use_clamp = True
    hn.links.new(sub.outputs[0], mul.inputs[0]); hn.links.new(attr.outputs['Fac'], mul.inputs[1])
    hn.links.new(mul.outputs[0], em.inputs['Color'])
    img_node.image = out['glint'] = new_image('WardenGlint', (0, 0, 0, 1), non_color=True)
    t = time.time(); bpy.ops.object.bake(type='EMIT'); log('glint baked', round(time.time() - t, 1))
    for n in (em, attr, sep, sub, mul): hn.nodes.remove(n)
    for a, b in old: hn.links.new(a, b)
    # normal: tangent space, from the high's forms only (its own normal map carries the generator's UV seams as bright
    # lines across the robe and the mask; the 1.5M forms carry the folds)
    sc.cycles.samples = BAKE['samples']
    nl = [(l.from_socket, l.to_socket) for l in hn.links if l.to_node == bsdf and l.to_socket.name == 'Normal']
    for l in [l for l in hn.links if l.to_node == bsdf and l.to_socket.name == 'Normal']: hn.links.remove(l)
    img_node.image = out['normal'] = new_image('WardenNormal', (.5, .5, 1, 1), non_color=True)
    t = time.time(); bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT'); log('normal baked', round(time.time() - t, 1))
    for a, b in nl: hn.links.new(a, b)
    tint_glint(out['glint'])
    for im in out.values(): im.pack()
    hi.hide_set(True); hi.hide_render = True
    return out


# ── the look in Blender (and what the glTF export carries): colour, normal, the glints as emission ──
LOOK = {'roughness': .42, 'glint': 2.5}


def stage_material():
    lo = bpy.data.objects['WardenLow']
    mat = bpy.data.materials.get('Warden') or bpy.data.materials.new('Warden'); mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs['Surface'])
    tc = nt.nodes.new('ShaderNodeTexImage'); tc.image = bpy.data.images['WardenColour']
    tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = bpy.data.images['WardenNormal']; tn.image.colorspace_settings.name = 'Non-Color'
    tg = nt.nodes.new('ShaderNodeTexImage'); tg.image = bpy.data.images['WardenGlint']
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nt.links.new(tc.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    nt.links.new(tg.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = LOOK['glint']
    b.inputs['Roughness'].default_value = LOOK['roughness']; b.inputs['Metallic'].default_value = 0
    lo.data.materials.clear(); lo.data.materials.append(mat)
    return mat


# ── rig: bones he acts with (exhaustion: breath, lean, the neck yielding, the head bowing and turning, the shoulders
# forward, the arms heavy, the hands opening, the fingers last), a jaw for the mask's chin as he speaks, the hem's sway.
# No legs (the robe hides them). Joints in the generated frame (m); his left is +x. ──
def joints():
    J = {'Root': ((0, 0, 0), (0, 0, .2), None),
         'Spine1': ((0, .01, .42), (0, .01, .62), 'Root'),
         'Spine2': ((0, .01, .62), (0, .01, .78), 'Spine1'),
         'Spine3': ((0, .01, .78), (0, .0, .87), 'Spine2'),
         'Neck': ((0, .0, .87), (0, -.02, .94), 'Spine3'),
         'Head': ((0, -.02, .94), (0, -.03, 1.13), 'Neck'),
         'Jaw': ((0, -.07, .99), (0, -.14, .955), 'Head')}
    co = ref_coords()
    for s, side in ((1, 'L'), (-1, 'R')):
        c, d, e1, e2 = hand_frame(co, s)
        wrist = c - d * .058; knuck = c + d * KNUCKLE_T; mid = c + d * .045; tip = c + d * .092
        elbow = Vector((s * .2, -.04, .75)); sh = Vector((s * .11, .0, .845)); cl = Vector((s * .03, .0, .85))
        J['Shoulder' + side] = (tuple(cl), tuple(sh), 'Spine3')
        J['UpperArm' + side] = (tuple(sh), tuple(elbow), 'Shoulder' + side)
        J['ForeArm' + side] = (tuple(elbow), tuple(wrist), 'UpperArm' + side)
        J['Hand' + side] = (tuple(wrist), tuple(knuck), 'ForeArm' + side)
        J['Fingers' + side] = (tuple(knuck), tuple(mid), 'Hand' + side)
        J['FingerTips' + side] = (tuple(mid), tuple(tip), 'Fingers' + side)
    for name, (x, y) in {'HemF': (0, -1), 'HemB': (0, 1), 'HemL': (1, 0), 'HemR': (-1, 0)}.items():
        J[name] = ((x * .07, y * .05, .36), (x * .16, y * .12, .02), 'Spine1')
    return J


def stage_rig():
    lo = bpy.data.objects['WardenLow']
    old = bpy.data.objects.get('WardenRig')
    if old: bpy.data.objects.remove(old)
    arm = bpy.data.armatures.new('WardenRig'); rig = bpy.data.objects.new('WardenRig', arm); bpy.context.scene.collection.objects.link(rig)
    for x in bpy.data.objects: x.select_set(x == rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    J = joints()
    for name, (h, t, p) in J.items():
        b = arm.edit_bones.new(name); b.head = h; b.tail = t; b.roll = 0
        if p: b.parent = arm.edit_bones[p]; b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    log('rig', len(J), 'bones')
    return rig


def stage_weights():
    """bone heat, then by hand where heat is wrong for a robe: the jaw and the hem by construction, the head whole"""
    lo = bpy.data.objects['WardenLow']; rig = bpy.data.objects['WardenRig']
    lo.vertex_groups.clear()
    for m in [m for m in lo.modifiers if m.type == 'ARMATURE']: lo.modifiers.remove(m)
    lo.parent = None
    for x in bpy.data.objects: x.select_set(x in (lo, rig))
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    log('heat weights', len(lo.vertex_groups), 'groups')
    # the jaw: only the mask's chin, below the mouth's line, eased in (heat gave it half the head)
    co = coords(lo.data); x, y, z = co[:, 0], co[:, 1], co[:, 2]
    jaw = np.clip((JAW_LINE - z) / .018, 0, 1) * np.clip((-.095 - y) / .012, 0, 1) * np.clip((.075 - np.abs(x)) / .01, 0, 1) * (z > .92)
    gj, gh = lo.vertex_groups['Jaw'], lo.vertex_groups['Head']
    for v in lo.data.vertices:
        wj = next((g.weight for g in v.groups if g.group == gj.index), 0.)
        if wj > 0: gh.add([v.index], wj, 'ADD'); gj.remove([v.index])
    for i in np.nonzero(jaw > 0)[0].tolist():
        v = lo.data.vertices[i]; tot = sum(g.weight for g in v.groups)
        for g in v.groups: g.weight *= (1 - jaw[i]) / max(tot, 1e-6)
        gj.add([i], float(jaw[i]), 'REPLACE')
    log('jaw', int((jaw > .5).sum()), 'points')
    # the fingers: by their distance past the knuckles along the hand (heat left some fingers on the hand)
    hco = ref_coords()
    for s, side in ((1, 'L'), (-1, 'R')):
        c, d, e1, e2 = hand_frame(hco, s)
        r = co - c; t = r @ d; rad = np.linalg.norm(r - np.outer(t, d), axis=1)
        inh = (rad < .05) & (co[:, 0] * s > .2) & (co[:, 1] < -.04) & (t > -.03)
        ss = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
        wt = ss(.036, .052, t); wf = ss(KNUCKLE_T - .006, KNUCKLE_T + .012, t) - wt; wh = 1 - wt - wf
        groups = {g: lo.vertex_groups[g + side] for g in ('Hand', 'Fingers', 'FingerTips')}
        for i in np.nonzero(inh)[0].tolist():
            v = lo.data.vertices[i]
            for g in list(v.groups): lo.vertex_groups[g.group].remove([i])
            for g, w in (('Hand', wh[i]), ('Fingers', wf[i]), ('FingerTips', wt[i])):
                if w > 1e-3: groups[g].add([i], float(w), 'REPLACE')
        log('hand', side, int(inh.sum()), 'points by construction')
    return lo


JAW_LINE = .976   # the mouth's line on the mask (generated z, measured on the front profile): below it the chin moves


# ── export: the low model and its rig, Draco, WEBP pictures (colour, normal, glint), at rest ──
def stage_export():
    lo = bpy.data.objects['WardenLow']; rig = bpy.data.objects['WardenRig']
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    for x in bpy.data.objects: x.select_set(x in (lo, rig))
    bpy.context.view_layer.objects.active = rig
    os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', use_selection=True, export_apply=False,
                              export_skins=True, export_animations=False, export_morph=False, export_yup=True,
                              export_image_format='WEBP', export_image_quality=88,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                              export_tangents=False, export_extras=False)
    log('exported', OUT_GLB, os.path.getsize(OUT_GLB), 'bytes;', len(lo.data.polygons), 'tris;', len(rig.data.bones), 'bones')
    # the sidecar: what the game needs to act him, in the game's frame (glTF: x, z, -y; he faces +z, his left is +x)
    import json
    g = lambda v: [round(float(v[0]), 5), round(float(v[2]), 5), round(float(-v[1]), 5)]
    hco = ref_coords()
    info = {'height': round(float(max(v.co.z for v in lo.data.vertices)), 5), 'tris': len(lo.data.polygons),
            'bones': [b.name for b in rig.data.bones], 'hinge': {}, 'curl': {},
            'head': g((0, -.04, 1.03)), 'heart': g((0, -.16, .6)), 'mouth': g((0, -.15, JAW_LINE))}
    for s, side in ((1, 'L'), (-1, 'R')):
        for n in ('UpperArm', 'ForeArm', 'Hand'):
            b = rig.data.bones[n + side]; d = (b.tail_local - b.head_local).normalized()
            info['hinge'][n + side] = g(Vector((0, 0, 1)).cross(d).normalized())   # a turn of + about it lowers the bone's tip
        c, d, e1, e2 = hand_frame(hco, s); n_ = e2 if e2[2] > 0 else -e2; a = np.cross(d, n_); a /= np.linalg.norm(a)
        info['curl'][side] = g(a)   # a turn of + about it curls the fingers toward the palm
    with open(OUT_GLB.replace('.glb', '.json'), 'w', encoding='utf-8', newline='\n') as f: json.dump(info, f, indent=1)
    log('sidecar', OUT_GLB.replace('.glb', '.json'))


STAGES = ['high', 'fix', 'low', 'unwrap', 'bake', 'material', 'rig', 'weights', 'export']


def run(upto='export'):
    for s in STAGES:
        globals()['stage_' + s]()
        if s == upto: break


if 'UPTO' in globals(): run(globals()['UPTO'])
