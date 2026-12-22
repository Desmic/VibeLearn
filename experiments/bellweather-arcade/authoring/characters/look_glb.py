# Blender, background: import one GLB, print what is in it, render stills.
# usage: blender -b --python look_glb.py -- <file.glb> <outdir> <label> <mode: model|anim>
import bpy, sys, os, math, json
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
path, outdir, label, mode = argv[0], argv[1], argv[2], argv[3]
os.makedirs(outdir, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=path)
scene = bpy.context.scene

meshes = [o for o in scene.objects if o.type == "MESH"]
arms = [o for o in scene.objects if o.type == "ARMATURE"]
info = {"file": os.path.basename(path), "meshes": [], "bones": 0, "actions": []}
lo = Vector((1e9, 1e9, 1e9)); hi = Vector((-1e9, -1e9, -1e9))
dg = bpy.context.evaluated_depsgraph_get()
for o in meshes:
    me = o.data
    me.calc_loop_triangles()
    info["meshes"].append({"name": o.name, "tris": len(me.loop_triangles), "verts": len(me.vertices),
                           "mats": [m.name for m in me.materials if m], "groups": len(o.vertex_groups)})
    ev = o.evaluated_get(dg)
    for c in ev.bound_box:
        w = ev.matrix_world @ Vector(c)
        lo = Vector((min(lo.x, w.x), min(lo.y, w.y), min(lo.z, w.z)))
        hi = Vector((max(hi.x, w.x), max(hi.y, w.y), max(hi.z, w.z)))
for a in arms:
    info["bones"] = len(a.data.bones)
    info["bone_names"] = [b.name for b in a.data.bones]
for img in bpy.data.images:
    if img.size[0]:
        info.setdefault("images", []).append([img.name, img.size[0], img.size[1]])
for act in bpy.data.actions:
    info["actions"].append({"name": act.name, "range": [act.frame_range[0], act.frame_range[1]]})
info["lo"] = list(lo); info["hi"] = list(hi); info["fps"] = scene.render.fps
print("LOOKINFO " + json.dumps(info))
json.dump(info, open(os.path.join(outdir, label + "-info.json"), "w"), indent=1)

# light and render set-up
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT", "BLENDER_WORKBENCH"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        continue
world = bpy.data.worlds.new("w"); scene.world = world
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.42, 0.44, 0.47, 1.0); bg.inputs[1].default_value = 0.9
def sun(name, rot, energy):
    d = bpy.data.lights.new(name, "SUN"); d.energy = energy
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o)
    o.rotation_euler = rot
sun("key", (math.radians(55), 0, math.radians(-35)), 3.2)
sun("rim", (math.radians(60), 0, math.radians(150)), 1.6)
cam_d = bpy.data.cameras.new("cam"); cam_d.type = "ORTHO"
cam = bpy.data.objects.new("cam", cam_d); scene.collection.objects.link(cam); scene.camera = cam
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 90
try:
    scene.view_settings.view_transform = "Standard"
except Exception:
    pass

def shot(name, direction, centre, scale, res=(900, 900)):
    d = Vector(direction).normalized()
    cam.location = Vector(centre) - d * 12.0
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam_d.ortho_scale = scale
    cam_d.clip_start = 0.1; cam_d.clip_end = 40
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.filepath = os.path.join(outdir, f"{label}-{name}.jpg")
    bpy.ops.render.render(write_still=True)

c = (lo + hi) / 2
H = hi.z - lo.z
if mode == "model":
    full = max(hi.x - lo.x, H) * 1.06
    shot("front", (0, 1, 0), c, full)
    shot("back", (0, -1, 0), c, full)
    shot("side", (-1, 0, 0), c, full)
    shot("three-quarter", (0.6, 1, -0.15), c, full)
    top = Vector((c.x, c.y, lo.z + H * 0.80))
    shot("chest", (0.25, 1, -0.05), top, H * 0.48)
    head = Vector((c.x, c.y, lo.z + H * 0.925))
    shot("face", (0.15, 1, 0), head, H * 0.2)
    shot("head-side", (-1, 0.1, 0), head, H * 0.22)
    hand = Vector((hi.x - (hi.x - lo.x) * 0.08, c.y, lo.z + H * 0.76))
    shot("hand", (0, 0.4, -1), hand, H * 0.2)
    feet = Vector((c.x, c.y, lo.z + H * 0.1))
    shot("feet", (0.3, 1, -0.3), feet, H * 0.3)
else:
    act = bpy.data.actions[0] if bpy.data.actions else None
    f0, f1 = (act.frame_range if act else (1, 1))
    centre = Vector((0, 0, 0.95))
    n = 8
    for i in range(n):
        f = f0 + (f1 - f0) * i / (n - 1)
        scene.frame_set(int(round(f)))
        shot(f"f{i}", (0.55, 1, -0.12), centre, 3.0, (420, 420))
