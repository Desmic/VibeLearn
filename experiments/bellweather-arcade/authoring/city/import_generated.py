"""Bring a generated model into the city (task C2): a raw mesh from Tencent HY 3D Studio (retopologised and UV-unwrapped
there) cleaned, turned, scaled, baked and written as public/city/city-gen-<name>.glb (and -low.glb, a decimated copy for the
Low tier), with its maps, when given, as public/city/tex/gen-<name>-<map><size>.jpg (C2c: a albedo, n normal, mr metallic-
roughness, e emission; the High size per model in HIGH, 1024 for Medium, a 512 albedo for Low).

    python3 authoring/city/import_generated.py <name> [--tex <file>] [--in <dir>] [--height <m>] [--key <palette>]
        [--turn <deg>] [--out <dir>] [--no-provenance]

Generator-agnostic: any FBX or GLB with one UV set (and, with --tex, an albedo feeding Base Color); --source and --license
say where it came from (the defaults are the five HY 3D heroes').
The raw file is <dir>/<name>-uv.fbx (dir: --in, else $VL_HY3D_IN, else /tmp/claude-0/hy3d/in); with --tex the textured file
(FBX or GLB: the same mesh and UVs with an albedo image) is read instead, and its image becomes the albedo. Raw third-party
files are read only: nothing of them is copied into the repo but this script's output.

What it does, in order (each step reports its numbers, `[gen]` lines):
  1. import; every mesh joined into one, transforms applied (Blender: Z up, front toward -Y, as city_common.py's families);
  2. hygiene (and a High copy over MAX_TRIS collapsed to it, after the bake): weld (by distance, 1/2000 of the height), degenerate faces dissolved, loose islands whose box is under
     ISLAND_MIN of the height dropped (crumbs the generator leaves), face normals made consistent (outward);
  3. origin at the centre of the base (the middle of the footprint's box: the vertices in the bottom 3% of the height),
     the base plane at z 0 (no face below it: the lowest vertex is the base); the base is left open: it stands on its
     terrace, and nothing in the game looks up at it;
  4. scaled to the height of the scripted hero it replaces (public/city/city-hero-<name>.glb, measured here) or --height;
     turned by GEN[name]['turn'] (the side the concept cut-out shows faces -Y, which the game's +z: the scripted heroes' front);
  5. vertex colour: with no texture a stand-in, one flat palette colour per building (GEN[name]['key']) with the families'
     soft top-light; with a texture near white with the same top-light (the albedo carries the colour); then real ambient
     occlusion baked by raycasting (city_common.Geo.bake_ao, as every family); shading smooth with edges over 40 degrees sharp;
  6. one material, `city_gen_<name>` (src/city/city.ts gives it the game's painted material path), no image in the GLB;
  7. exported (glTF Y up), quantized as quantize.py does, then positions and UVs as shorts (shrink) and meshopt-compressed
     (meshopt_pack.mjs; lossless on the quantized data); the Low copy decimated to LOW_RATIO;
  8. (C2c: every map at full size and below, filled outside the charts by push-pull; the GLB's own images are read: --tex must be
     a GLB; the rest of this step as before, the teal glass now warm glass with an emission mask)
     the textures (when given): the albedo averaged over its UV charts to 1024 and 512 and each chart dilated outward (the
     atlas is thousands of small islands: mips would bleed the gaps in), JPEG; the packed metallic-roughness the same at
     MR_SIZE (gen-<name>-mr.jpg); how much light is baked into the albedo is measured (mean luminance of the texels on
     faces that look up against those that look down) and, past FLATTEN_AT, divided out;
  9. recorded in public/PROVENANCE-authored.json (origin 'generated', with where it came from).
Later models (isles, street buildings) come in the same way with a name and --height (and --key for the stand-in)."""
import sys, os, math, json, hashlib, collections, subprocess, argparse
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import bpy, bmesh
from mathutils import Vector, Matrix
import city_common as cc
import quantize

# the five heroes: the scripted model each replaces (its height is measured), the stand-in's palette colour, and a turn
# about z (degrees) if the generated front is not the cut-out's front
GEN = {
    'foundry': {'replaces': 'city-hero-foundry', 'key': 'stone', 'turn': 0},
    'market': {'replaces': 'city-hero-market', 'key': 'stone_lit', 'turn': 0},
    'courier': {'replaces': 'city-hero-courier', 'key': 'stone_lit', 'turn': 0},
    'signworks': {'replaces': 'city-hero-signworks', 'key': 'stone', 'turn': 0},
    'homestack': {'replaces': 'city-hero-homestack', 'key': 'stone', 'turn': 0},
}
ISLAND_MIN = .02      # a loose island whose box diagonal is under 2% of the height is a crumb
LOW_RATIO = .4        # the Low tier's copy: 40% of the triangles
MAX_TRIS = None       # (C2c: none. C2 collapsed a High copy over the phone budget, 20,000; the owner withdrew the caps on High, 14 Dec 13:53)
SHARP_DEG = 60        # edges sharper than this shade hard (C2: 40; C2b: 60, the brackets shaded faceted at 40: with weighted normals, WEIGHTED, below)
WEIGHTED = 50         # (C2b) weighted normals (Blender's modifier, face area, sharp edges kept) at this weight; 0: plain smooth
AO_TEXTURED = .3      # (C2b) a textured model's occlusion toward shadow ink (the families' .62 is for flat colour: the albedo already
                      # carries painted occlusion, and the two multiplied made the shade black)
# (C2b) a per-hero colour grade of the albedo (sRGB values, HSV): `teal` [hue deg, saturation x, value x] what the generator
# painted teal (hue 150-200; teal is live speech only) turns to; then `hue` (deg, limited: +-20; saturated brass, hue 32-58, is
# spared), `sat` x, value `lift` + `gain` x v
# (C2c) `glass` [hue deg, saturation, value x]: the teal window glass becomes warm lamp-gold glass (the target pictures' lit
# windows; teal is live speech only) and, with EMIT, an emission mask of the same texels (tex/gen-<name>-e<size>.jpg: the game
# tints it lumen gold, faint by day, bright at dusk). C2b's `teal` (to navy glass) is replaced.
_G = {'hue': -12, 'glass': [38, .62, .8]}   # (14 Dec: rose, not orange, under the warm sun)
GRADE = {'foundry': _G, 'market': {'hue': -15, 'glass': [38, .62, .8]}, 'courier': _G, 'signworks': _G, 'homestack': _G}
EMIT = {'foundry', 'market', 'courier', 'signworks', 'homestack'}   # (the isles' teal-green is vines and leaves, not windows)
FLATTEN_AT = 1.35     # up-facing texels this much brighter than down-facing ones: light is baked into the albedo (below it, the difference is as likely the materials: cream floors over violet cloth)
DILATE = 16          # texels a chart is padded outward at 1024 (the atlas is thousands of small islands: mips would bleed)
JPEG_Q = 90           # (C2c: 85 before)
# (C2c) every map the generator gave, at full size and below: albedo (a), normal (n), packed metallic-roughness (mr), emission (e).
# The sizes written per map: HIGH[name] (the High tier's, chosen per model by comparing views at 1024, 2048 and 4096 at 2560x1440;
# TASK-C2c-NOTES.md), plus the Medium (1024) and Low (512 albedo only) copies; `--sizes all` writes every size for that comparison.
ALL_SIZES = {'a': (4096, 2048, 1024, 512), 'n': (4096, 2048, 1024), 'mr': (4096, 2048, 1024), 'e': (4096, 2048, 1024, 512)}
TIER_SIZES = {'a': (1024, 512), 'n': (1024,), 'mr': (1024,), 'e': (1024, 512)}
# (C2c, chosen 14 Dec from /tmp/claude-0/C2c/sizes: close views at 2560x1440 show 4096 against 2048 on every hero (p99 difference
# 13-40 levels: courses, cloth weave, brass wear; looked at); the isles' 2048 against 4096 hardly (mean 1-3, 2048 kept: they stand
# at 70 m and more in the game); the emission mask at 2048 (soft-edged panes: not compared alone)
_HERO = {'a': 4096, 'n': 4096, 'mr': 4096, 'e': 2048}; _ISLE = {'a': 2048, 'n': 2048, 'mr': 2048, 'e': 512}
HIGH = {'foundry': _HERO, 'market': _HERO, 'courier': _HERO, 'signworks': _HERO, 'homestack': _HERO, 'isle-l': _ISLE, 'isle-m': _ISLE, 'isle-s': _ISLE, 'town-main': _ISLE}   # (C3: town-main, the whole town isle of concept 24, seen only from the middle distance and beyond)   # name: {'a': px, 'n': px, 'mr': px, 'e': px}; a name not here writes every size
# (C2c) the isles' generated canopies (blobs; the medium isle's floated on a thread of a trunk) are cut at import: every face
# whose centre is more than CUT_OVER m above the walking top (--top) goes; the trees' trunk feet are reported (`trees`, game
# axes) and the game's own blossom trees stand there (CITY_GEN_ISLES.trees)
CUT_OVER = 1.6
# (C2c) where the generator's metalness is not a mask of its metal, it is rebuilt from the albedo's brass (hue 14-62, saturated,
# not dark; the warm window glass excluded): the market's marks 98% of its texels metal (cream stone and violet cloth read
# as chrome under the sky probe), the foundry's is a flat half-metal everywhere (.33-.64), the homestack's none (its brass too);
# the courier, sign-works and isles keep the generator's. The roughness stays the generator's.
METAL_FROM = {'market': 'brass', 'foundry': 'brass', 'homestack': 'brass'}
SOURCE = ('generated with Tencent HY 3D Studio (hy3d.tencent.ai, "3D Generation - V3.1", 14 Dec 2026) from our own concept '
          'cut-out (authoring/concepts/hy3d-in/{name}.png), retopology and UVs by the same tool, cleaned and baked by '
          'authoring/city/import_generated.py. Terms: the owner has read the site\'s terms and says they are permissive '
          '(Desmic, 14 Dec 2026, 10:37 IST: "terms are permissive, don\'t worry later we plan to use meshy or tripo"); the '
          'site\'s footer reads "All content is generated by AI for reference only"')   # (another generator: --source)
LICENSE = 'permissive per the owner (Desmic, 14 Dec 2026); see source'


def log(*a):
    print('[gen]', *a, flush=True)


def scripted_height(piece):
    """the height (m) of the scripted hero `piece` (public/city/<piece>.glb, its `-a` variant)"""
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    bpy.ops.import_scene.gltf(filepath=os.path.join(GAME, 'public', 'city', piece + '.glb'))
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and (o.name.startswith(piece + '-a') or o.parent and o.parent.name.startswith(piece + '-a'))]
    zs = [(o.matrix_world @ Vector(c)).z for o in obs for c in o.bound_box]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
    return max(zs) - min(zs)


def import_raw(path):
    """the generated mesh (every mesh the file holds but strays: when any is named mesh_rep*, the generator's name, only
    those; a textured GLB also carries Blender's default cube), joined, transforms applied; and its images: the albedo (the
    image feeding Base Color) and the packed metallic-roughness (glTF's: green roughness, blue metalness)"""
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    if path.lower().endswith('.fbx'): bpy.ops.import_scene.fbx(filepath=path)
    else: bpy.ops.import_scene.gltf(filepath=path)
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    gen = [o for o in obs if o.name.startswith('mesh_rep')]
    strays = [o.name for o in obs if gen and not o.name.startswith('mesh_rep')]
    obs = gen or obs
    if not obs: raise SystemExit(f'no mesh in {path}')
    imgs = {}
    for o in obs:
        for m in o.data.materials:
            if not (m and m.use_nodes): continue
            for n in m.node_tree.nodes:
                if n.type != 'TEX_IMAGE' or not n.image: continue
                to = [l.to_socket.name + '@' + l.to_node.type for l in n.outputs[0].links]
                if any(t.startswith('Base Color') for t in to): imgs.setdefault('albedo', n.image)
                elif any(t.endswith('SEPARATE_COLOR') or t.endswith('SEPRGB') for t in to) or 'rough' in n.image.name.lower(): imgs.setdefault('mr', n.image)
    bm = bmesh.new()
    for o in obs:
        me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
    return bm, imgs, len(obs), strays


def islands(bm):
    """connected face sets (by shared edges)"""
    seen, out = set(), []
    for f in bm.faces:
        if f.index in seen: continue
        stack, comp = [f], []
        seen.add(f.index)
        while stack:
            g = stack.pop(); comp.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen: seen.add(h.index); stack.append(h)
        out.append(comp)
    return out


def orient(bm, height_raw, rays=8):
    """consistent outward normals. Blender's recalc (by winding) turns most of these meshes inside out (they are not closed:
    thin sheets, open feet, generator seams), so each face is judged by what it sees: rays over the hemisphere of its normal
    and of its back; a face whose back sees the open sky more than its front by half the rays is turned. Thin sheets (both
    sides open) keep their winding. Returns how many faces were turned."""
    from mathutils.bvhtree import BVHTree
    import random
    bm.normal_update(); tree = BVHTree.FromBMesh(bm); rnd = random.Random(7); far = height_raw * 4
    dirs = []
    for i in range(rays):
        u, v = (i + .5) / rays, rnd.random(); r, a = math.sqrt(u), 2 * math.pi * (v + i * .618)
        dirs.append((r * math.cos(a), r * math.sin(a), math.sqrt(max(0., 1 - u))))
    flip = []
    for f in bm.faces:
        n = f.normal
        if n.length < .5: continue
        c = f.calc_center_median(); t1 = n.orthogonal().normalized(); t2 = n.cross(t1); eps = height_raw * 1e-4
        def open_(s):
            k = 0
            for dx, dy, dz in dirs:
                d = (t1 * dx + t2 * dy + n * dz * s)
                if tree.ray_cast(c + n * eps * s, d, far)[0] is None: k += 1
            return k
        if open_(-1) - open_(1) >= rays / 2: flip.append(f)
    for f in flip: f.normal_flip()
    bm.normal_update()
    return len(flip)


def clean(bm, height_raw):
    rep = {}
    bm.faces.ensure_lookup_table()
    rep['tris_in'] = sum(len(f.verts) - 2 for f in bm.faces)
    nv = len(bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=height_raw / 2000)
    rep['welded_verts'] = nv - len(bm.verts)
    nf = len(bm.faces)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=height_raw / 20000)
    rep['degenerate_faces'] = nf - len(bm.faces)
    bm.faces.ensure_lookup_table(); bm.faces.index_update()
    comps = islands(bm); drop = []
    for comp in comps:
        vs = {v for f in comp for v in f.verts}
        lo = Vector((min(v.co.x for v in vs), min(v.co.y for v in vs), min(v.co.z for v in vs)))
        hi = Vector((max(v.co.x for v in vs), max(v.co.y for v in vs), max(v.co.z for v in vs)))
        if (hi - lo).length < ISLAND_MIN * height_raw: drop.append(comp)
    rep['islands'] = len(comps); rep['islands_dropped'] = len(drop); rep['island_tris_dropped'] = sum(len(c) for c in drop)
    bmesh.ops.delete(bm, geom=[f for c in drop for f in c], context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=loose, context='VERTS')
    rep['faces_flipped'] = orient(bm, height_raw)
    rep['non_manifold_edges'] = sum(1 for e in bm.edges if not e.is_manifold)
    rep['boundary_edges'] = sum(1 for e in bm.edges if e.is_boundary)
    return rep


def place(bm, height, turn_deg):
    zs = [v.co.z for v in bm.verts]; z0, z1 = min(zs), max(zs)
    foot = [v.co for v in bm.verts if v.co.z <= z0 + .03 * (z1 - z0)]
    cx = (min(p.x for p in foot) + max(p.x for p in foot)) / 2; cy = (min(p.y for p in foot) + max(p.y for p in foot)) / 2
    k = height / (z1 - z0)
    M = Matrix.Rotation(math.radians(turn_deg), 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -cy, -z0))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    bm.normal_update()
    return {'scale': round(k, 3), 'base_z_raw': round(z0, 4), 'foot_centre_raw': [round(cx, 4), round(cy, 4)], 'faces_below_base': sum(1 for f in bm.faces if any(v.co.z < -1e-4 for v in f.verts))}


def colour(bm, key, height, textured):
    """the stand-in's (or the texture's) vertex colours, then real occlusion; returns the mean occlusion"""
    g = cc.Geo(seed=sum(map(ord, key)) * 31); g.bm.free()
    g.bm = bm; g.uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.active
    g.col = bm.loops.layers.float_color.new('Col')
    for f in bm.faces: f.material_index = 0; f.smooth = True
    # the stand-in: the palette colour with the families' soft top-light; textured: near white with the same light
    paint = g.paint(key, z0=0., z1=height, jit=False) if not textured else g.paint('#f4f4f4', top='#ffffff', bottom='#e4dcec', z0=0., z1=height, jit=False)
    for f in bm.faces:
        for l in f.loops: l[g.col] = (*paint(l.vert.co), 1.)
    return g.bake_ao(dist=2.5, rays=24, skip=(), **({'strength': AO_TEXTURED} if textured else {}))


def to_object(bm, name, matname):
    me = bpy.data.meshes.new(name); bm.to_mesh(me)
    mat = bpy.data.materials.get(matname) or bpy.data.materials.new(matname)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    me.color_attributes.active_color = me.color_attributes['Col']; me.color_attributes.render_color_index = 0
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(SHARP_DEG))
    if WEIGHTED:   # (C2b) weighted normals: big faces keep their own normal, small bevels bend (the retopology shaded faceted)
        m = ob.modifiers.new('wn', 'WEIGHTED_NORMAL'); m.mode = 'FACE_AREA'; m.weight = WEIGHTED; m.keep_sharp = True
        bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='wn')
    return ob


def export(ob, path):
    for o in bpy.context.scene.objects: o.select_set(o == ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_materials='EXPORT', export_texcoords=True, export_normals=True, export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_image_format='NONE', export_draco_mesh_compression_enable=False)
    quantize.quantize(path)
    shrink(path)
    subprocess.run(['node', os.path.join(HERE, 'meshopt_pack.mjs'), path], check=True)   # (EXT_meshopt_compression: about 40% fewer bytes)
    return os.path.getsize(path)


def shrink(path):
    """past quantize.py (byte normals and colours): positions as normalized shorts with the node's scale and translation
    giving the metres back, and UVs (all inside 0..1) as normalized unsigned shorts (KHR_mesh_quantization; three's
    GLTFLoader reads both, src/city/city.ts turns them into floats through the node's matrix): 20 bytes a vertex, not 28,
    to keep public/city/ under its 12 MB"""
    import struct, numpy as np
    js, bin_ = quantize.read(path)
    out = bytearray(); views = []; accs = js['accessors']
    def put(arr, stride=None):
        while len(out) % 4: out.append(0)
        v = {'buffer': 0, 'byteOffset': len(out)}
        if stride:
            n = arr.shape[0]; es = arr.dtype.itemsize * arr.shape[1]; buf = np.zeros((n, stride), np.uint8); buf[:, :es] = arr.view(np.uint8).reshape(n, es)
            data = buf.tobytes(); v['byteStride'] = stride; v['target'] = 34962
        else: data = arr.tobytes()
        v['byteLength'] = len(data); out.extend(data); views.append(v); return len(views) - 1
    raw = {}
    for i, a in enumerate(accs):   # every accessor's data as stored, to be rewritten
        bv = js['bufferViews'][a['bufferView']]; dt = quantize.CT[a['componentType']]; n = quantize.NC[a['type']]; st = bv.get('byteStride', 0); es = np.dtype(dt).itemsize * n
        start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        raw[i] = (np.frombuffer(bin_, np.uint8, a['count'] * st, start).reshape(a['count'], st)[:, :es].copy().view(dt).reshape(a['count'], n) if st and st != es
                  else np.frombuffer(bin_, dt, a['count'] * n, start).reshape(a['count'], n).copy())
    mesh_node = next(nd for nd in js['nodes'] if 'mesh' in nd)
    assert not any(k in mesh_node for k in ('matrix', 'rotation', 'scale', 'translation')) or mesh_node.get('scale') is None, 'shrink: the mesh node already has a transform'
    done = set()
    for m in js['meshes']:
        for p in m['primitives']:
            for name, i in p['attributes'].items():
                if i in done: continue
                a = accs[i]; arr = raw[i]
                if name == 'POSITION' and a['componentType'] == 5126:
                    lo, hi = arr.min(0), arr.max(0); c = (lo + hi) / 2; h = np.maximum((hi - lo) / 2, 1e-6)
                    q = np.clip(np.round((arr - c) / h * 32767), -32767, 32767).astype(np.int16)
                    a.update(componentType=5122, normalized=True, min=[int(x) for x in q.min(0)], max=[int(x) for x in q.max(0)])
                    a['bufferView'] = put(q, 8); a.pop('byteOffset', None)
                    mesh_node['translation'] = [float(x) for x in c]; mesh_node['scale'] = [float(x) for x in h]
                elif name.startswith('TEXCOORD') and a['componentType'] == 5126 and arr.min() >= 0 and arr.max() <= 1:
                    q = np.clip(np.round(arr * 65535), 0, 65535).astype(np.uint16)
                    a.update(componentType=5123, normalized=True); a['bufferView'] = put(q); views[-1]['target'] = 34962; a.pop('byteOffset', None)
                else:
                    a['bufferView'] = put(arr, 4 if arr.dtype.itemsize * arr.shape[1] % 4 else None) if True else None; a.pop('byteOffset', None)
                    if 'byteStride' not in views[-1]: views[-1]['target'] = 34962
                done.add(i)
            i = p['indices']
            if i not in done:
                accs[i]['bufferView'] = put(raw[i]); views[-1]['target'] = 34963; accs[i].pop('byteOffset', None); done.add(i)
    js['bufferViews'] = views
    while len(out) % 4: out.append(0)
    js['buffers'] = [{'byteLength': len(out)}]
    j = json.dumps(js, separators=(',', ':')).encode()
    while len(j) % 4: j += b' '
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + 8 + len(out))); f.write(struct.pack('<II', len(j), 0x4E4F534A)); f.write(j)
        f.write(struct.pack('<II', len(out), 0x004E4942)); f.write(out)


def tris_of(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)


def uv_mask(bm, size):
    """which texels the UV charts cover (the triangles drawn with their outlines), at size x size"""
    from PIL import Image, ImageDraw
    uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.active
    im = Image.new('L', (size, size), 0); d = ImageDraw.Draw(im)
    for f in bm.faces:
        pts = [(l[uv].uv.x * size, (1 - l[uv].uv.y) * size) for l in f.loops]
        d.polygon(pts, fill=255, outline=255)
    return im


def downsize(px, mask, size, pad):
    """px (H x W x C floats) to size x size: an average over the covered texels only (premultiplied by the charts' mask, so
    the empty atlas never bleeds into a chart's edge), then each chart dilated `pad` texels outward (empty texels take the
    mean of their covered neighbours, ring by ring), so mip levels sample the chart's own colour, not the gap"""
    import numpy as np
    from PIL import Image
    m = np.asarray(mask, np.float32) / 255
    def rs(a): return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((size, size), Image.BOX), np.float32)
    cov = rs(m); out = np.stack([rs(px[:, :, c] * m) for c in range(px.shape[2])], -1)
    ok = cov > 1e-3; out[ok] /= cov[ok][:, None]; out[~ok] = 0
    covered = float(ok.mean())
    w = ok.astype(np.float32)
    for _ in range(pad):
        if w.min() > 0: break
        acc = np.zeros_like(out); n = np.zeros_like(w)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0: continue
                acc += np.roll(np.roll(out * w[:, :, None], dy, 0), dx, 1); n += np.roll(np.roll(w, dy, 0), dx, 1)
        fill = (w == 0) & (n > 0)
        out[fill] = acc[fill] / n[fill][:, None]; w = np.where(fill, 1., w)
    if w.min() == 0: out[w == 0] = out[w > 0].mean(0)
    return out, covered


def blur(a, r, passes=3):
    """a box blur of radius r, three times (near a Gaussian), wrapping at the edges, on a 2-D float array"""
    import numpy as np
    for _ in range(passes):
        for ax in (0, 1):
            c = np.cumsum(np.concatenate([a.take(range(-r - 1, 0), ax), a, a.take(range(0, r), ax)], ax), ax)
            a = (c.take(range(2 * r + 1, c.shape[ax]), ax) - c.take(range(0, c.shape[ax] - 2 * r - 1), ax)) / (2 * r + 1)
    return a


def image_px(img):
    import numpy as np
    w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a)
    return a.reshape(h, w, 4)[::-1, :, :3].copy()   # Blender rows go bottom up; the values as stored (sRGB for the albedo)


def rgb_hsv(a):
    import numpy as np
    mx, mn = a.max(-1), a.min(-1); d = mx - mn; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(d < 1e-6, 0, np.where(mx == r, ((g - b) / np.maximum(d, 1e-6)) % 6, np.where(mx == g, (b - r) / np.maximum(d, 1e-6) + 2, (r - g) / np.maximum(d, 1e-6) + 4))) * 60
    return np.stack([h % 360, np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0), mx], -1)


def hsv_rgb(a):
    import numpy as np
    h, s, v = a[..., 0] % 360 / 60, np.clip(a[..., 1], 0, 1), np.clip(a[..., 2], 0, 1)
    i = np.floor(h).astype(int) % 6; f = h - np.floor(h); p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    r = np.choose(i, [v, q, p, p, t, v]); g = np.choose(i, [t, v, v, q, p, p]); b = np.choose(i, [p, p, t, v, v, q])
    return np.stack([r, g, b], -1)


# (C4) the window mask widened (the RTX's dusk showed almost no lit windows): the teal glass by a wider hue window and down to
# a paler saturation (`WIN_TEAL`: hue half-width deg, saturation from, over), and glass the generator painted dark or grey
# found by its roughness: smooth texels (the generator's roughness under WIN_ROUGH) that are not brass and not light, within
# WIN_NEAR of the texture's width from teal glass (the same windows' panes and mullion gaps), at WIN_SMOOTH of full weight;
# the mask then grown by WIN_GROW of the width (so a pane survives the mip levels at 100 m) and its value floor raised
WIN_TEAL = (48, .035, .06); WIN_ROUGH = .32; WIN_NEAR = 1 / 160; WIN_SMOOTH = .85; WIN_GROW = 1 / 2048; WIN_FLOOR = .55


def glass_weight(px, rough):
    """(C4) the window glass's weight over the whole albedo (0..1): the teal glass (hue and saturation, WIN_TEAL) and, with the
    generator's roughness (`rough`, W x W, 0..1), the smooth dark glass near it; grown by WIN_GROW"""
    import numpy as np
    from scipy import ndimage
    W = px.shape[0]; w = np.zeros(px.shape[:2], np.float32); hw, s0, s1 = WIN_TEAL
    for r0 in range(0, W, 512):
        hsv = rgb_hsv(px[r0:r0 + 512]); d = np.abs((hsv[..., 0] - 178 + 180) % 360 - 180)
        w[r0:r0 + 512] = np.clip((hw - d) / 12, 0, 1) * np.clip((hsv[..., 1] - s0) / s1, 0, 1)
    if rough is not None:
        teal = w > .5
        near = ndimage.binary_dilation(teal, iterations=max(1, int(W * WIN_NEAR)))
        sm = np.zeros_like(w)
        for r0 in range(0, W, 512):
            hsv = rgb_hsv(px[r0:r0 + 512]); db = np.abs((hsv[..., 0] - 40 + 180) % 360 - 180)
            brass = (db < 22) & (hsv[..., 1] > .35) & (hsv[..., 2] > .3)
            sm[r0:r0 + 512] = np.clip((WIN_ROUGH - rough[r0:r0 + 512]) / .08, 0, 1) * (~brass) * np.clip((.72 - hsv[..., 2]) / .12, 0, 1)
        w = np.maximum(w, sm * near * WIN_SMOOTH)
    g = max(1, int(round(W * WIN_GROW)))
    return ndimage.grey_dilation(w, size=(2 * g + 1, 2 * g + 1))


def grade(px, g, emit=False, rough=None):
    """(C2b) the albedo graded (GRADE[name]): (C2c) the teal window glass turned to warm glass (`glass`), a limited hue turn,
    saturation, lift and gain; returns px, what moved (the teal share, mean luminance and saturation before and after) and,
    with `emit`, the glass's emission mask (0..1: the glass weight times its painted value, so the mullions stay dark).
    (C4) the glass's weight from glass_weight (wider, and by the generator's roughness `rough`). Worked in bands of rows."""
    import numpy as np
    if not g: return px, None, None
    assert abs(g.get('hue', 0)) <= 20, 'a limited hue turn: at most 20 degrees'
    W = px.shape[0]; out = np.empty_like(px); em = np.zeros(px.shape[:2], np.float32) if emit else None
    acc = collections.Counter(); GW = glass_weight(px, rough)
    for r0 in range(0, W, 512):
        a = px[r0:r0 + 512]; hsv = rgb_hsv(a); n = a.shape[0] * a.shape[1]
        acc['sat_in'] += float(hsv[..., 1].sum()) / n; acc['lum_in'] += float((a @ np.array([.2126, .7152, .0722], np.float32)).sum()) / n
        # (C2c: wider than C2b's 175 +-32 deg, saturation from .12: the pale teal at the panes' edges stayed teal; C4: glass_weight)
        w = GW[r0:r0 + 512]
        acc['teal_share'] += float((w > .5).mean())
        if emit: em[r0:r0 + 512] = w * np.clip(hsv[..., 2] / .8, WIN_FLOOR, 1)   # (C4: floor .35 -> WIN_FLOOR: the dark glass lights too)
        if 'glass' in g:
            th, ts, tv = g['glass']
            hsv[..., 0] = hsv[..., 0] + w * (((th - hsv[..., 0] + 180) % 360) - 180)
            hsv[..., 1] += w * (ts - hsv[..., 1]); hsv[..., 2] *= 1 + w * (tv - 1)
        # the turn spares brass (hue 32-58, saturated: it stays brass) and the new glass, fading over 8 degrees
        db = np.abs((hsv[..., 0] - 45 + 180) % 360 - 180); spare = np.maximum(np.clip((21 - db) / 8, 0, 1) * np.clip((hsv[..., 1] - .35) / .15, 0, 1), w)
        hsv[..., 0] += g.get('hue', 0) * (1 - spare); hsv[..., 1] *= g.get('sat', 1); hsv[..., 2] = g.get('lift', 0) + hsv[..., 2] * g.get('gain', 1)
        o = np.clip(hsv_rgb(hsv), 0, 1).astype(np.float32); out[r0:r0 + 512] = o
        acc['sat_out'] += float(rgb_hsv(o)[..., 1].sum()) / n; acc['lum_out'] += float((o @ np.array([.2126, .7152, .0722], np.float32)).sum()) / n
    k = 512 / W
    rep = {key: round(v * k, 4 if key == 'teal_share' else 3) for key, v in acc.items()}
    return out, rep, em


def glb_images(path):
    """(C2c) the textured GLB's own images, as the generator stored them (PNG bytes, decoded by PIL): the albedo (Base Color),
    the normal map and the packed metallic-roughness (glTF: green roughness, blue metalness)"""
    import struct, io
    from PIL import Image
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; js = json.loads(b[20:20 + n]); off = 20 + n + 8
    def img(ti):
        im = js['images'][js['textures'][ti]['source']]; bv = js['bufferViews'][im['bufferView']]; o = off + bv.get('byteOffset', 0)
        return Image.open(io.BytesIO(b[o:o + bv['byteLength']]))
    m = js['materials'][0]; pb = m.get('pbrMetallicRoughness', {}); out = {}
    if 'baseColorTexture' in pb: out['a'] = img(pb['baseColorTexture']['index'])
    if 'normalTexture' in m: out['n'] = img(m['normalTexture']['index'])
    if 'metallicRoughnessTexture' in pb: out['mr'] = img(pb['metallicRoughnessTexture']['index'])
    return out


def pushpull(c, w):
    """(C2c) fill every texel outside the UV charts from its nearest charts: c (H x W x C, premultiplied by w), w (H x W, 0..1)
    halved level by level by sums, then filled back up (a texel's own colour where it is covered, the coarser level's
    elsewhere), so mip levels and filtering at a chart's edge read the chart's own colour, not the atlas gap"""
    import numpy as np
    levels = [(c, w)]
    while levels[-1][1].shape[0] > 1:
        c_, w_ = levels[-1]; h, wd = w_.shape
        levels.append((c_.reshape(h // 2, 2, wd // 2, 2, -1).sum((1, 3)), w_.reshape(h // 2, 2, wd // 2, 2).sum((1, 3))))
    c_, w_ = levels[-1]; out = c_ / np.maximum(w_, 1e-8)[..., None]
    for c_, w_ in reversed(levels[:-1]):
        up = np.repeat(np.repeat(out, 2, 0), 2, 1); k = np.minimum(w_, 1)[..., None]
        out = (c_ / np.maximum(w_, 1e-8)[..., None]) * k + up * (1 - k)
    return out.astype(np.float32)


def textures(path, bm, name, out_dir, sizes):
    """(C2c) every map the generator gave (albedo, normal, metallic-roughness) at full size and the sizes asked (JPEG, each
    filled outside its charts by pushpull, halved by box filtering: normals averaged as vectors and renormalised); the albedo
    with its baked light measured (the texels under faces that look up against those that look down) and, past FLATTEN_AT,
    divided out, then graded (GRADE: the teal window glass to warm glass) and, for EMIT, the glass's emission mask"""
    import numpy as np
    from PIL import Image
    os.makedirs(os.path.join(out_dir, 'tex'), exist_ok=True)
    src = glb_images(path)
    if 'a' not in src: raise SystemExit(f'{path}: no albedo image')
    W = src['a'].size[0]; rep = {'source_px': list(src['a'].size), 'maps': sorted(src)}
    mask = np.asarray(uv_mask(bm, W), np.float32) / 255; rep['chart_cover'] = round(float((mask > .5).mean()), 3)
    files = []
    def out(a, key, mode='RGB', q=JPEG_Q):
        """a: W x W float 0..1 (normals: unit vectors); written at each size in sizes[key]"""
        for sz in sizes[key]:
            b = a
            while b.shape[0] > sz:
                h = b.shape[0]; b = b.reshape(h // 2, 2, h // 2, 2, *b.shape[2:]).mean((1, 3))
                if key == 'n': b = b / np.maximum(np.linalg.norm(b, axis=-1, keepdims=True), 1e-6)
            px = (b * .5 + .5) if key == 'n' else b
            p = os.path.join(out_dir, 'tex', f'gen-{name}-{key}{sz}.jpg')
            Image.fromarray((np.clip(px, 0, 1) * 255 + .5).astype(np.uint8), mode).save(p, quality=q, optimize=True, progressive=True)
            files.append(p); rep[f'kb-{key}{sz}'] = round(os.path.getsize(p) / 1024)
    # the albedo: filled, light measured (and divided out past FLATTEN_AT), graded
    px = pushpull(np.asarray(src['a'].convert('RGB'), np.float32) / 255 * mask[..., None], mask)
    lum = px @ np.array([.2126, .7152, .0722], np.float32); h = w = W
    uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.active
    up, down, side = [], [], []
    for f in bm.faces:
        c = sum((l[uv].uv for l in f.loops), Vector((0, 0))) / len(f.loops)
        x = min(w - 1, max(0, int(c.x * w))); y = min(h - 1, max(0, int((1 - c.y) * h)))
        (up if f.normal.z > .6 else down if f.normal.z < -.6 else side).append(lum[y, x])
    del lum
    mean = lambda a: float(np.mean(a)) if a else float('nan')
    rep.update(lum_up=round(mean(up), 3), lum_side=round(mean(side), 3), lum_down=round(mean(down), 3))
    ratio = mean(up) / max(1e-3, mean(down)) if up and down else 1.
    rep['up_over_down'] = round(ratio, 3); rep['flattened'] = ratio > FLATTEN_AT
    # where the albedo glows (lumen gold: a kiln's mouth), the densest cluster's centre in the game's axes (CITY_GEN's accent)
    glow = []
    for f in bm.faces:
        c = sum((l[uv].uv for l in f.loops), Vector((0, 0))) / len(f.loops)
        r_, g_, b_ = px[min(h - 1, max(0, int((1 - c.y) * h))), min(w - 1, max(0, int(c.x * w)))]
        if r_ > .85 and .35 < g_ < .8 and b_ < .4 and r_ - b_ > .55: glow.append((f.calc_center_median(), f.calc_area()))
    if glow:
        best = max(glow, key=lambda q: sum(a2 for p2, a2 in glow if (p2 - q[0]).length < 2))
        near = [(p2, a2) for p2, a2 in glow if (p2 - best[0]).length < 2]; ws = sum(a2 for _, a2 in near)
        cen = sum((p2 * a2 for p2, a2 in near), Vector((0, 0, 0))) / ws
        rep['glow'] = {'faces': len(glow), 'cluster_faces': len(near), 'cluster_m2': round(ws, 2), 'at_game': [round(cen.x, 2), round(cen.z, 2), round(-cen.y, 2)]}
    if ratio > FLATTEN_AT:
        # a gain per face from its normal's z (up-facing faces darkened by the measured ratio, down-facing lifted), spread over
        # its chart by a blur normalised by coverage (at 1024, then up to full size)
        G = 1024; acc = np.zeros((G, G), np.float32); cnt = np.zeros((G, G), np.float32)
        for f in bm.faces:
            nz = f.normal.z; k = 1. / (1 + (ratio - 1) * max(0., nz)) if nz > 0 else 1. / (1 - (1 - 1 / ratio) * .5 * min(1., -nz))
            for l in f.loops:
                x = min(G - 1, max(0, int(l[uv].uv.x * G))); y = min(G - 1, max(0, int((1 - l[uv].uv.y) * G))); acc[y, x] += k; cnt[y, x] += 1
        g = np.where(cnt > 0, acc / np.maximum(cnt, 1), 0)
        gb = blur(g.astype(np.float32), 8); cb = blur((cnt > 0).astype(np.float32), 8)
        gain = np.where(cb > 1e-3, gb / np.maximum(cb, 1e-3), 1.).astype(np.float32)
        gain = np.asarray(Image.fromarray(gain, 'F').resize((W, W), Image.BILINEAR), np.float32)
        px = np.clip(px * gain[..., None], 0, 1); del gain
    rough = None
    if 'mr' in src and name in EMIT:   # (C4) the generator's roughness for the window mask, at the albedo's size
        rough = np.asarray(src['mr'].convert('RGB').resize((W, W), Image.BILINEAR), np.float32)[..., 1] / 255
    px, rep['grade'], emit = grade(px, GRADE.get(name), name in EMIT, rough); del rough
    brass = None
    if METAL_FROM.get(name) == 'brass':
        brass = np.empty(px.shape[:2], np.float32)
        for r0 in range(0, W, 512):
            hsv = rgb_hsv(px[r0:r0 + 512]); db = np.abs((hsv[..., 0] - 38 + 180) % 360 - 180)
            brass[r0:r0 + 512] = np.clip((24 - db) / 6, 0, 1) * np.clip((hsv[..., 1] - .38) / .12, 0, 1) * np.clip((hsv[..., 2] - .22) / .1, 0, 1)
        if emit is not None: brass *= 1 - np.clip(emit * 2, 0, 1)
        rep['brass_share'] = round(float((brass[mask > .5] > .5).mean()), 3)
    out(px, 'a'); del px
    if emit is not None: out(emit, 'e', 'L'); rep['emit_share'] = round(float((emit > .5).mean()), 4); del emit
    if 'n' in src:
        n = np.asarray(src['n'].convert('RGB'), np.float32) / 255 * 2 - 1
        rep['normal_mean'] = [round(float(x), 3) for x in (n * mask[..., None]).sum((0, 1)) / max(1, mask.sum())]
        n = pushpull(n * mask[..., None], mask); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
        out(n, 'n', q=95); del n
    if 'mr' in src:
        mr = np.asarray(src['mr'].convert('RGB'), np.float32) / 255
        if brass is not None: mr = mr.copy(); mr[..., 2] = brass; del brass
        mr = pushpull(mr * mask[..., None], mask)
        cov = mask > .5; rep['roughness_mean'] = round(float(mr[..., 1][cov].mean()), 3); rep['metal_mean'] = round(float(mr[..., 2][cov].mean()), 3)
        rep['metal_share'] = round(float((mr[..., 2][cov] > .5).mean()), 3)
        out(mr, 'mr'); del mr
    return rep, files


def cut_canopies(bm, top):
    """(C2c) the generated trees' canopies cut: every face whose centre is more than CUT_OVER m over the walking top `top` (m,
    model space, z up); returns the trunk feet (each cut piece's connected part, its lowest point's x y at the top) in the game's
    axes (x, y up, z = -y) and how many triangles went"""
    cut = [f for f in bm.faces if f.calc_center_median().z > top + CUT_OVER]
    # the cut faces in connected pieces (by shared vertices), each piece's foot: the mean of its vertices within .6 m of its lowest
    ids = {f.index: i for i, f in enumerate(cut)}; parent = list(range(len(cut)))
    def find(a):
        while parent[a] != a: parent[a] = parent[parent[a]]; a = parent[a]
        return a
    for i, f in enumerate(cut):
        for v in f.verts:
            for g in v.link_faces:
                j = ids.get(g.index)
                if j is not None: parent[find(i)] = find(j)
    groups = collections.defaultdict(list)
    for i, f in enumerate(cut): groups[find(i)].append(f)
    feet = []
    for fs in groups.values():
        area = sum(f.calc_area() for f in fs)
        vs = {v for f in fs for v in f.verts}
        if area < 2 or max(v.co.z for v in vs) - top < 3.5: continue   # (a stray leaf, a bush or a parapet's finial: not a tree)
        z0 = min(v.co.z for v in vs); low = [v.co for v in vs if v.co.z < z0 + .6]
        x = sum(p.x for p in low) / len(low); y = sum(p.y for p in low) / len(low)
        feet.append({'at_game': [round(x, 2), round(top, 2), round(-y, 2)], 'm2': round(area, 1), 'height': round(max(v.co.z for v in vs) - top, 1)})
    # a canopy and its trunk can come apart in pieces: feet within 2.5 m are one tree (the largest piece's foot, the tallest height)
    feet.sort(key=lambda t: -t['m2']); merged = []
    for t in feet:
        o = next((m for m in merged if math.hypot(m['at_game'][0] - t['at_game'][0], m['at_game'][2] - t['at_game'][2]) < 2.5), None)
        if o: o['m2'] = round(o['m2'] + t['m2'], 1); o['height'] = max(o['height'], t['height'])
        else: merged.append(dict(t))
    feet = merged
    n = sum(len(f.verts) - 2 for f in cut)
    bmesh.ops.delete(bm, geom=cut, context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=loose, context='VERTS')
    return sorted(feet, key=lambda t: -t['m2']), n


def provenance(files, name, rep, source=SOURCE, lic=LICENSE):
    p = os.path.join(GAME, 'public', 'PROVENANCE-authored.json')
    d = json.load(open(p, encoding='utf-8'), object_pairs_hook=collections.OrderedDict)
    for f in files:
        rel = os.path.relpath(f, os.path.join(GAME, 'public')).replace(os.sep, '/')
        d['files'][rel] = collections.OrderedDict(origin='generated', source=source.format(name=name), script='authoring/city/import_generated.py',
            tool='bpy 5.3.1 (Blender as a Python module, headless); quantized by authoring/city/quantize.py', license=lic,
            sha256=hashlib.sha256(open(f, 'rb').read()).hexdigest())
    raw = open(p, newline='', encoding='utf-8').read(); nl = '\r\n' if '\r\n' in raw else '\n'
    open(p, 'w', newline='', encoding='utf-8').write(json.dumps(d, indent=1, ensure_ascii=False).replace('\n', nl) + raw[len(raw.rstrip('\r\n')):])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('name'); ap.add_argument('--tex'); ap.add_argument('--in', dest='indir', default=os.environ.get('VL_HY3D_IN', '/tmp/claude-0/hy3d/in'))
    ap.add_argument('--height', type=float); ap.add_argument('--key'); ap.add_argument('--turn', type=float)
    ap.add_argument('--out', default=os.path.join(GAME, 'public', 'city')); ap.add_argument('--no-provenance', action='store_true')
    # any generator (Meshy, Tripo...): any FBX or GLB with one UV set and, with --tex, an albedo; say where it came from here
    ap.add_argument('--top', type=float, help='(C2c, isles) the walking top (m over the base, after scaling): the generated canopies above it are cut')
    ap.add_argument('--sizes', help="(C2c) 'all': every texture size (for the comparison), not HIGH's choice")
    ap.add_argument('--source', default=SOURCE, help='provenance text ({name} is the model name)'); ap.add_argument('--license', default=LICENSE)
    a = ap.parse_args()
    spec = GEN.get(a.name, {})
    height = a.height or (scripted_height(spec['replaces']) if 'replaces' in spec else None)
    if not height: raise SystemExit(f'{a.name}: no scripted hero to measure; give --height')
    key = a.key or spec.get('key', 'stone'); turn = a.turn if a.turn is not None else spec.get('turn', 0)
    src = a.tex or os.path.join(a.indir, f'{a.name}-uv.fbx')
    bm, imgs, nobs, strays = import_raw(src)
    if strays: log(a.name, 'left out (not the generated mesh):', strays)
    zs = [v.co.z for v in bm.verts]; hr = max(zs) - min(zs)
    log(a.name, 'from', src, f'({nobs} mesh, raw height {hr:.3f})', 'target height', round(height, 2), 'm')
    rep = clean(bm, hr); rep.update(place(bm, height, turn))
    if a.top is not None: rep['trees'], rep['canopy_tris_cut'] = cut_canopies(bm, a.top)
    rep['ao_mean'] = round(colour(bm, key, height, bool(a.tex)), 3)
    files = []
    tex_rep = None
    if a.tex:
        hi = HIGH.get(a.name); sizes = {k: (tuple(sorted({hi[k], *TIER_SIZES[k]}, reverse=True)) if hi and a.sizes != 'all' else v) for k, v in ALL_SIZES.items()}
        tex_rep, tf = textures(a.tex, bm, a.name, a.out, sizes); files += tf
    bm.verts.ensure_lookup_table()
    d = Vector((max(v.co.x for v in bm.verts) - min(v.co.x for v in bm.verts), max(v.co.y for v in bm.verts) - min(v.co.y for v in bm.verts), max(v.co.z for v in bm.verts)))
    ob = to_object(bm, f'city-gen-{a.name}', f'city_gen_{a.name}'); bm.free()
    if MAX_TRIS and tris_of(ob) > MAX_TRIS:   # (the market comes at 20,802: a light collapse to the phone budget)
        m = ob.modifiers.new('cap', 'DECIMATE'); m.ratio = (MAX_TRIS - 50) / tris_of(ob); m.use_collapse_triangulate = True
        bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='cap')
    rep['tris_out'] = tris_of(ob); rep['size_m'] = [round(x, 2) for x in d]
    path = os.path.join(a.out, f'city-gen-{a.name}.glb'); rep['kb'] = round(export(ob, path) / 1024); files.append(path)
    # the Low copy: decimated (collapse keeps the UVs and colours)
    low = ob.copy(); low.data = ob.data.copy(); low.name = f'city-gen-{a.name}-low'; bpy.context.scene.collection.objects.link(low)
    m = low.modifiers.new('dec', 'DECIMATE'); m.ratio = LOW_RATIO; m.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = low; bpy.ops.object.modifier_apply(modifier='dec')
    rep['tris_low'] = tris_of(low)
    lpath = os.path.join(a.out, f'city-gen-{a.name}-low.glb'); rep['kb_low'] = round(export(low, lpath) / 1024); files.append(lpath)
    if tex_rep: rep['albedo'] = tex_rep
    log(a.name, json.dumps(rep))
    if not a.no_provenance: provenance(files, a.name, rep, a.source, a.license)
    for f in files: log('wrote', os.path.relpath(f, GAME), f'{os.path.getsize(f) / 1024:.0f} KB')


if __name__ == '__main__':
    main()
