# Task OA1: the opening area's six buildings as game pieces, from the supervisor's Meshy generations (Meshy Pro,
# customer-owned; assets/third-party/meshy/20261220/place-*, read only).
#   "E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --python authoring/place/build_place.py -- [names...]
# For each piece: import Meshy's GLB, centre it (x/z on its footprint's middle, its lowest point at y 0), two copies:
#   near: Collapse-decimated to `near` triangles, colour map at `tex` px and normal map at `ntex` px (WebP), Draco;
#   far:  decimated to `far` triangles, colour at `ftex` px, no normal map, Draco.
#   mini: (OA1 second pass) where a piece has `mini`: decimated to `mini` triangles, colour at `mtex` px, for the far
#         shore on the wall of water (hundreds instanced), place-<name>-mini.glb.
# Writes public/props/place/place-<name>.glb and place-<name>-far.glb, and public/props/place/place.json (each piece's size
# in its own units, its triangles and bytes). Meshy's embedded record (XMP) is carried into each GLB's asset.extras.
# The game scales them to metres (src/worlds/first-words-city.ts PLACE_*). Colour as generated (the strokes are painted in
# the maps); the game's light and haze sit on top.
import bpy, os, sys, re, json, struct, glob

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.abspath(os.path.join(HERE, '..', '..'))
REPO = os.path.abspath(os.path.join(GAME, '..', '..'))
SRC = os.path.join(REPO, 'assets', 'third-party', 'meshy', '20261220')
OUT = os.path.join(GAME, 'public', 'props', 'place')

PIECES = {
    # name: near tris, far tris, colour px near, normal px near, colour px far
    'hall':     dict(near=14000, far=1800, tex=1024, ntex=512, ftex=512, mini=700, mtex=256),
    'shell':    dict(near=9000, far=1200, tex=1024, ntex=512, ftex=512, mini=500, mtex=256),
    'tree':     dict(near=14000, far=1600, tex=1024, ntex=1024, ftex=512, mini=500, mtex=256),
    'nestwall': dict(near=9000, far=1200, tex=1024, ntex=512, ftex=256),
    'isle':     dict(near=8000, far=1200, tex=1024, ntex=512, ftex=512),
    'stall':    dict(near=10000, far=1200, tex=1024, ntex=512, ftex=256),
}


def log(*a):
    print('[place]', *a, flush=True)


def src_dir(name):
    d = glob.glob(os.path.join(SRC, 'place-' + name + '-*'))
    if not d:
        raise SystemExit('no source for ' + name)
    return d[0]


def meshy_xmp(path):
    b = open(path, 'rb').read(); m = re.search(rb'<\?xpacket begin=.*?<\?xpacket end=[^>]*>', b, re.S)
    return m.group(0).decode('utf-8', 'replace') if m else None


def glb_patch(path, extras):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
    j.setdefault('asset', {}).setdefault('extras', {}).update(extras)
    js = json.dumps(j, separators=(',', ':')).encode('utf-8'); js += b' ' * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + len(rest)
    with open(path, 'wb') as f:
        f.write(b[:8] + struct.pack('<I', total) + struct.pack('<I', len(js)) + b'JSON' + js + rest)


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def image(path, px, nm, data=False):
    im = bpy.data.images.load(path); c = im.copy(); c.name = nm
    if c.size[0] != px:
        c.scale(px, px)
    if data:
        c.colorspace_settings.name = 'Non-Color'
    c.pack(); bpy.data.images.remove(im)
    return c


def material(name, col, nrm):
    mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0], o.inputs['Surface'])
    tc = nt.nodes.new('ShaderNodeTexImage'); tc.image = col; nt.links.new(tc.outputs['Color'], b.inputs['Base Color'])
    if nrm is not None:
        tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = nrm; nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .8; b.inputs['Metallic'].default_value = 0
    mat.use_backface_culling = False
    return mat


def build(name, P):
    d = src_dir(name); glb = os.path.join(d, 'output.model_urls.glb.glb')
    clear()
    bpy.ops.import_scene.gltf(filepath=glb)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in bpy.context.scene.objects:
        o.select_set(o.type == 'MESH')
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    # apply the import's transforms, then centre: footprint middle at the origin, lowest point at 0 (Blender z up)
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    xs = [v.co.x for v in ob.data.vertices]; ys = [v.co.y for v in ob.data.vertices]; zs = [v.co.z for v in ob.data.vertices]
    cx, cy, z0 = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)
    for v in ob.data.vertices:
        v.co.x -= cx; v.co.y -= cy; v.co.z -= z0
    size = [max(xs) - min(xs), max(zs) - min(zs), max(ys) - min(ys)]   # glTF axes: x, y (up), z
    src_tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    for o in list(bpy.context.scene.objects):
        if o is not ob:
            bpy.data.objects.remove(o)
    info = {'size': [round(s, 4) for s in size], 'srcTris': src_tris}
    base = ob.data.copy()
    for kind in ('near', 'far') + (('mini',) if 'mini' in P else ()):
        me = base.copy(); o2 = bpy.data.objects.new('place-' + name + ('' if kind == 'near' else '-' + kind), me)
        bpy.context.scene.collection.objects.link(o2)
        for o in bpy.context.scene.objects:
            o.select_set(o is o2)
        bpy.context.view_layer.objects.active = o2
        want = P[kind]
        if want < src_tris:
            m = o2.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = want / src_tris; m.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier='dec')
        col = image(os.path.join(d, 'output.texture_urls.0.base_color.png'), P[{'near': 'tex', 'far': 'ftex', 'mini': 'mtex'}[kind]], name + '-' + kind + '-colour')
        nrm = image(os.path.join(d, 'output.texture_urls.0.normal.png'), P['ntex'], name + '-' + kind + '-normal', True) if kind == 'near' else None
        o2.data.materials.clear(); o2.data.materials.append(material('place_' + name, col, nrm))
        out = os.path.join(OUT, o2.name + '.glb')
        bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True,
                                  export_image_format='WEBP', export_image_quality=76,
                                  export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                                  export_tangents=False, export_extras=False, export_animations=False, export_skins=False,
                                  export_morph=False)
        glb_patch(out, {'source': 'Meshy (Pro, customer-owned), task ' + os.path.basename(d).split('-', 2)[2]
                        + '; reduced in authoring/place/build_place.py (task OA1)', 'meshyXmp': meshy_xmp(glb)})
        tris = sum(len(p.vertices) - 2 for p in o2.data.polygons)
        info[kind] = {'tris': tris, 'bytes': os.path.getsize(out)}
        log(name, kind, tris, 'tris', os.path.getsize(out), 'bytes')
        bpy.data.objects.remove(o2)
    return info


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    names = argv or list(PIECES)
    os.makedirs(OUT, exist_ok=True)
    jp = os.path.join(OUT, 'place.json')
    table = json.load(open(jp)) if os.path.exists(jp) else {}
    for n in names:
        table[n] = build(n, PIECES[n])
    with open(jp, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(table, f, indent=1)
    log('done', jp)


main()
