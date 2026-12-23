"""AS2: stills of the exported GLBs (from look_glb.py, with a perspective lens, poses and two lights like the game's).
usage: blender -b -t 4 --factory-startup --python look_way.py -- <outdir> <job.json>
job: {"load": [[file, [x,y,z], yaw]], "light": "shade|warm|day", "shots": [{"name","pos","look","fov","res",
      "keys":{}, "eyes":[yaw,pitch], "move":{node:{"rot":[x,y,z] deg,"pos":[dx,dy,dz]}}, "light", "ortho", "hide": []}]}
All in the game's axes. The gloss is taken off after the import, as the game's own lambertize does."""
import bpy, sys, os, math, json
import numpy as np
RN = {}
from mathutils import Vector, Euler
a = sys.argv[sys.argv.index("--") + 1:]; outdir = a[0]; job = json.load(open(a[1])); os.makedirs(outdir, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
B = lambda p: Vector((p[0], -p[2], p[1]))
for f, at, yaw in job["load"]:
    before = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f)
    root = bpy.data.objects.new("root", None); sc.collection.objects.link(root)
    for o in set(sc.objects) - before - {root}:
        if o.parent is None: o.parent = root
    root.location = B(at); root.rotation_euler = (0, 0, math.radians(yaw))
for o in sc.objects:
    if o.type == "MESH":
        o.data.calc_loop_triangles()
        print("MESH", o.name, "tris", len(o.data.loop_triangles), "mats", [m.name for m in o.data.materials], "keys", [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else [], "at", [round(x, 3) for x in (o.matrix_world.translation.x, o.matrix_world.translation.z, -o.matrix_world.translation.y)])
    elif o.type == "EMPTY": print("EMPTY", o.name, [round(x, 3) for x in o.location])
for i in bpy.data.images:
    if i.size[0]: print("IMAGE", i.name, i.size[0], i.size[1])
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED": n.inputs["Specular IOR Level"].default_value = 0; n.inputs["Roughness"].default_value = 1; n.inputs["Metallic"].default_value = 0
def simple(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"); n.inputs["Base Color"].default_value = (*c, 1); n.inputs["Roughness"].default_value = 1; n.inputs["Specular IOR Level"].default_value = 0; return m
def person(at, h=1.7):
    import bmesh
    bm = bmesh.new(); m = simple("figure", (.10, .09, .15))
    def ell(c, r): 
        g = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)["verts"]
        for v in g: v.co = Vector((c[0] + v.co.x * r[0], c[1] + v.co.y * r[1], c[2] + v.co.z * r[2]))
    k = h / 1.7
    ell((0, 0, 1.57 * k), (.10 * k, .11 * k, .13 * k)); ell((0, 0, 1.2 * k), (.2 * k, .12 * k, .28 * k)); ell((0, 0, .92 * k), (.15 * k, .11 * k, .16 * k))
    for s in (-1, 1): ell((s * .09 * k, 0, .45 * k), (.075 * k, .085 * k, .47 * k)); ell((s * .25 * k, 0, 1.08 * k), (.05 * k, .055 * k, .34 * k))
    me = bpy.data.meshes.new("figure"); bm.to_mesh(me); me.materials.append(m); o = bpy.data.objects.new("figure", me); sc.collection.objects.link(o); o.location = B(at); return o
for p in job.get("people", []): person(p[:3], p[3] if len(p) > 3 else 1.7)
if job.get("ground", True):
    me = bpy.data.meshes.new("ground"); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(simple("ground", (.62, .45, .40))); o = bpy.data.objects.new("ground", me); sc.collection.objects.link(o); o.location.z = -.005
for b in job.get("boxes", []):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = bpy.data.meshes.new("b"); bm.to_mesh(me); me.materials.append(simple("b", tuple(b[2]))); o = bpy.data.objects.new("stand-in", me); sc.collection.objects.link(o); o.location = B(b[0]); o.scale = (b[1][0], b[1][2], b[1][1])
if "disc" in job:                                # a stand-in for the seal: a pale disc and its ring
    x, y, z, r, yaw = job["disc"]
    for q, th in ((r, .1), (r * 1.18, .03)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=q, depth=th, location=B((x, y, z - (.08 if th < .05 else 0))), rotation=(math.pi / 2, 0, math.radians(yaw))); bpy.context.object.data.materials.append(simple("disc", (.84, .76, .62) if th > .05 else (.95, .93, .9)))
for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try: sc.render.engine = e; break
    except TypeError: pass
try: sc.eevee.taa_render_samples = 24
except Exception: pass
sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 92
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = next((n for n in w.node_tree.nodes if n.type == "BACKGROUND"), None)
sky = job.get("sky", (.30, .45, .80))
nt = w.node_tree; lp = nt.nodes.new("ShaderNodeLightPath"); b2 = nt.nodes.new("ShaderNodeBackground"); b2.inputs[0].default_value = (*sky, 1); mx = nt.nodes.new("ShaderNodeMixShader"); out = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(b2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
sd = bpy.data.lights.new("sun", "SUN"); so = bpy.data.objects.new("sun", sd); sc.collection.objects.link(so); fd = bpy.data.lights.new("fill", "SUN"); fd.use_shadow = False; fo = bpy.data.objects.new("fill", fd); sc.collection.objects.link(fo)
LIGHT = {  # the direction the light travels, colour, strength; the fill the same; the sky's own light
    "shade": ((-.5, -.75, .7), (1, .80, .58), 4.2, (.35, -.6, -1), (.62, .66, 1.0), .75, (.50, .52, .86), .62),
    "warm": ((.55, -.45, -.8), (1, .72, .42), 4.4, (-.6, -.3, -.6), (.7, .55, .95), .5, (.62, .52, .78), .50),
    "day": ((-.5, -.8, -.62), (1, .88, .70), 3.4, (.7, -.2, -.6), (.6, .66, 1.0), .5, (.56, .60, .86), .60)}
def light(n):
    d, c, e, d2, c2, e2, wc, ws = LIGHT[n]; so.rotation_euler = B(d).to_track_quat("-Z", "Y").to_euler(); sd.color = c; sd.energy = e; sd.angle = .02
    fo.rotation_euler = B(d2).to_track_quat("-Z", "Y").to_euler(); fd.color = c2; fd.energy = e2; bg.inputs[0].default_value = (*wc, 1); bg.inputs[1].default_value = ws
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam; cd.clip_start = .05; cd.clip_end = 200; cd.sensor_fit = "VERTICAL"
rest = {o.name: (o.location.copy(), o.rotation_euler.copy()) for o in sc.objects}
for o in sc.objects: o.rotation_mode = "XYZ"; 
rest = {o.name: (o.location.copy(), o.rotation_euler.copy()) for o in sc.objects}
for s in job["shots"]:
    light(s.get("light", job.get("light", "day")))
    for n, (l, r) in rest.items():
        if n in ("sun", "fill", "cam"): continue
        o = sc.objects.get(n)
        if not o: continue
        o.location = l; o.rotation_euler = r; o.hide_render = any(h in n for h in s.get("hide", []))
    for o in sc.objects:
        if o.type == "MESH" and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]: k.slider_min = -2; k.slider_max = 2; k.value = s.get("keys", {}).get(k.name, 0)
    mv = dict(s.get("move", {}))
    if "eyes" in s:
        for n in ("GateEyeL", "GateEyeR"): mv[n] = {"rot": [s["eyes"][1], s["eyes"][0], 0]}
    for n, t in mv.items():
        o = sc.objects[n]
        if "rot" in t: rx, ry, rz = [math.radians(q) for q in t["rot"]]; o.rotation_euler = Euler((rx, -rz, ry), "XYZ")
        if "pos" in t: o.location = rest[n][0] + B(t["pos"])
    for o in [o for o in sc.objects if o.name.endswith("~still")]: bpy.data.objects.remove(o)
    if job.get("restnormals"):
        for o in [o for o in sc.objects if o.type == "MESH" and o.data.shape_keys]:
            kb = o.data.shape_keys.key_blocks; n = len(o.data.vertices); base = np.empty(n * 3); kb[0].data.foreach_get("co", base); co = base.copy()
            for k in kb[1:]:
                if k.value: d = np.empty(n * 3); k.data.foreach_get("co", d); co += k.value * (d - base)
            for k in kb: k.value = 0
            if o.name not in RN: bpy.context.view_layer.update(); nn = np.empty(len(o.data.loops) * 3); o.data.corner_normals.foreach_get("vector", nn); RN[o.name] = nn.reshape(-1, 3).copy()
            c = o.copy(); c.data = o.data.copy(); c.name = o.name + "~still"; sc.collection.objects.link(c); c.shape_key_clear(); c.data.vertices.foreach_set("co", co); c.data.update(); c.data.normals_split_custom_set(RN[o.name]); c.hide_render = False; o.hide_render = True
    p, q = B(s["pos"]), B(s["look"]); cam.location = p; cam.rotation_euler = (q - p).to_track_quat("-Z", "Y").to_euler()
    if s.get("ortho"): cd.type = "ORTHO"; cd.ortho_scale = s["ortho"]
    else: cd.type = "PERSP"; cd.angle_y = math.radians(s.get("fov", 40))
    sc.render.resolution_x, sc.render.resolution_y = s.get("res", [700, 700]); sc.render.filepath = os.path.join(outdir, s["name"] + ".jpg"); bpy.ops.render.render(write_still=True)
