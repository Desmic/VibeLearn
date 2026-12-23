"""(task AS1) Look at a made thing as the game has it: reads the GLB back. blender -b -t 4 --factory-startup --python sheet.py -- <glb> <out folder> <height m> <views|quick|strip> [moves.json word]"""
import bpy, sys, math, json, os
from mathutils import Vector as V
a = sys.argv[sys.argv.index('--') + 1:]
glb, out, height, mode = a[0], a[1], float(a[2]), a[3]
os.makedirs(out, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=glb)
thing = [o for o in bpy.data.objects]
# the file's own colour times the vertex colour, as the game draws it
import struct
d = open(glb, 'rb').read(); J = json.loads(d[20:20 + struct.unpack('<I', d[12:16])[0]])
for m in J['materials']:
    x = bpy.data.materials.get(m['name']); nt = x.node_tree
    bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    for l in list(bs.inputs['Base Color'].links): nt.links.remove(l)
    vc = nt.nodes.new('ShaderNodeVertexColor'); ob = next(o for o in thing if o.type == 'MESH' and any(s.material == x for s in o.material_slots)); vc.layer_name = ob.data.color_attributes[0].name
    mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = m['pbrMetallicRoughness'].get('baseColorFactor', [1, 1, 1, 1])[:3]
    nt.links.new(vc.outputs['Color'], mul.inputs[0]); nt.links.new(mul.outputs[0], bs.inputs['Base Color'])
    bs.inputs['Specular IOR Level'].default_value = 0
    if m.get('alphaMode') == 'BLEND':   # (task AS1)
        for l in list(bs.inputs['Alpha'].links): nt.links.remove(l)
        nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha'])
bpy.context.view_layer.update()
def box():
    P = [o.matrix_world @ V(c) for o in thing if o.type == 'MESH' for c in o.bound_box]
    return V([min(p[i] for p in P) for i in range(3)]), V([max(p[i] for p in P) for i in range(3)])
lo, hi = box(); k = height / (hi.z - lo.z)
root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
for o in thing:
    if not o.parent: o.parent = root
root.scale = (k, k, k); root.location.z = -lo.z * k
bpy.context.view_layer.update(); lo, hi = box(); mid = (lo + hi) / 2; size = hi - lo
print('SIZE m (length, width, height)', [round(x, 2) for x in size], flush=True)
def mat(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Specular IOR Level'].default_value = 0; return m
def add(op, m, **kw):
    getattr(bpy.ops.mesh, op)(**kw); o = bpy.context.object; o.data.materials.append(m); return o
floor = add('primitive_plane_add', mat('floor', (.42, .36, .40)), size=80)
man = mat('man', (.16, .13, .22)); fy = hi.y + .7; fx = mid.x - size.x * .1
fig = [add('primitive_uv_sphere_add', man, radius=.12, location=(fx, fy, 1.58)), add('primitive_cone_add', man, radius1=.13, radius2=.21, depth=.62, location=(fx, fy, 1.13)), add('primitive_cone_add', man, radius1=.07, radius2=.15, depth=.84, location=(fx, fy, .42))]
for o in fig: o.location.y = fy
# the court: a warm sun from high on one side, a blue sky, violet from below (src/main.ts)
s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 3.4; s.data.color = (1, .77, .47); s.data.angle = .02; sc.collection.objects.link(s); s.rotation_euler = V((.55, -.45, .75)).to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.36, .52, .95, 1); bg.inputs[1].default_value = .75
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 14; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3
sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
def shot(name, dirv, res=(760, 540), zoom=1.0, at=None, figure=True, both=False):
    for o in fig: o.hide_render = not figure
    dv = V(dirv).normalized(); at = V(at) if at else mid; sc.render.resolution_x, sc.render.resolution_y = res
    cam.rotation_euler = dv.to_track_quat('Z', 'Y').to_euler(); cam.location = at + dv; bpy.context.view_layer.update()
    # far enough that every corner of its box is in
    q = cam.matrix_world.to_3x3().inverted(); tx = 18 / 50; ty = tx * res[1] / res[0]; D = 0
    if both: at = V((mid.x, (lo.y + fy) / 2, max(hi.z, 1.7) / 2))
    lo_, hi_ = (V((min(lo.x, fx - .2), lo.y, 0)), V((max(hi.x, fx + .2), fy + .2, max(hi.z, 1.7)))) if both else (lo, hi)
    for i in range(8):
        c = q @ (V((hi_.x if i & 1 else lo_.x, hi_.y if i & 2 else lo_.y, hi_.z if i & 4 else lo_.z)) - at); D = max(D, abs(c.x) / tx + c.z, abs(c.y) / ty + c.z)
    cam.location = at + dv * D * 1.06 / zoom; sc.render.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
if mode == 'quick':
    shot('34', (1, .9, .35)); shot('side', (0.02, 1, .1), figure=False)
elif mode == 'views':
    shot('front', (1, .02, .08)); shot('side', (.02, 1, .08), figure=False); shot('34', (1, .9, .35)); shot('back', (-1, .5, .75)); shot('small', (.7, 1, .2), (150, 107), figure=False)
    hd = next((o for o in thing if o.name == 'Head'), None)
    if hd: shot('face', (1, .8, .15), zoom=float(os.environ.get('FACE', 3.4)), at=hd.matrix_world.translation + V((size.x * .04, 0, 0)), figure=False)
elif mode == 'figure':   # beside a person 1.7 m tall; and the side a flat thing turns to the player
    shot('figure', (1, .12, .1), both=True); shot('player', (.35, -1, .1), figure=False); shot('near', (.3, float(os.environ.get("NEARY", -1)), .02), zoom=2.4, at=(mid.x + size.x * .02, mid.y, size.z * .27), figure=False) if os.environ.get('NEAR') else None   # (task AS1)
elif mode == 'strip':
    M = json.load(open(a[4]))[a[5]]; by = {o.name: o for o in thing}; rest = {o.name: (o.location.copy(), o.rotation_mode) for o in thing}
    for o in thing: o.rotation_mode = 'XYZ'
    base = {o.name: o.rotation_euler.copy() for o in thing}
    for kk, tag in ((0, 'still'), (1, 'going')):
        for f in range(6):
            for n, o in by.items(): o.location = rest[n][0]; o.rotation_euler = base[n]
            for m in M['parts']:
                o = by.get(m['part'])
                if not o: print('NO PART', m['part']); continue
                L = m.get('lean', 0) if not kk else m.get('goLean', m.get('lean', 0)); amp = m['go'] if kk else m['rest']
                hz = m['goHz'] if kk else m['hz']; lead = max(x['goHz'] if kk else x['hz'] for x in M['parts'])
                v = L + amp * math.sin((f / 6 * (hz / lead if lead else 1) + m.get('at', 0)) * math.tau)
                i, sg = {'x': (0, 1), 'y': (2, 1), 'z': (1, -1)}[m['axis']]   # the game's y is up, its z is Blender's -y
                if m.get('slide'): o.location[i] += sg * v
                else: o.rotation_euler[i] += sg * v
            shot(f'{tag}{f}', (.55, 1, .22), (420, 300), zoom=.92, figure=False)
