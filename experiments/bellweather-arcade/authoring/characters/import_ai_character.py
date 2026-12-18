"""Make a generated character (tools/gen3d: a textured GLB from Pixal3D / TRELLIS.2) game-ready (Blender 4.2+/5.x).

  runpy.run_path(r".../import_ai_character.py", init_globals={
      "SRC": r".../authoring/characters/ai/<name>/raw.glb", "NAME": "<name>",
      "OUT": r".../public/characters/ai-<name>.glb"})

Steps (each printed): import and join -> stand it on the ground facing the game's front, scaled to the
body kit's height -> decimate to FACES -> bake the texture's colour into vertex colour (the body kit's
one-material, vertex-colour style: one draw per person, painted shading in the game) -> occlusion like the
kit -> skin to the shared 17-bone skeleton (the body kit's rig, automatic weights) -> export one skinned
part named `body.<NAME>` (uv.x = 0: colour kept as is), so a look can use it with the shared clips.

Arms: the skeleton rests with arms nearly straight down. A figure with its arms held out (an A-pose, as
pictures usually come) is skinned with the kit's arms raised to match, then lowered into the rest pose
(ARMS: degrees to raise; measured from the mesh when not given, and that fit is fooled by wide clothes at
the hips: check its answer against the picture. ARMS_KEEP: degrees left out at rest. PALMS: forearms turned in at rest). Characters are original designs.
"""
import bpy, bmesh, math, os, runpy
from mathutils import Vector, Matrix

SRC = globals().get("SRC")
NAME = globals().get("NAME", "ai")
OUT = globals().get("OUT")
FACES = globals().get("FACES", 9000)          # triangles after decimation
HEIGHT = globals().get("HEIGHT", 1.93)        # the kit's head top (feet at 0)
TURN = globals().get("TURN", 180.0)           # degrees about up so the face looks along the game's -z
HERE = os.path.dirname(globals().get("__file__", SRC or "."))
KIT = os.path.join(os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else HERE, "build_body_kit.py")


def log(*a):
    print("[ai-char]", *a)


# ---------------------------------------------------------------- the kit's rig, and a weight donor
# The kit's parts are skinned by hand-written rules (sleeves bend at the elbow, coats blend from the hips
# to the legs). Bone-heat weighting fails on generated meshes (shells, intersections), so the generated
# body takes its weights from the nearest kit surface instead: same skeleton, same clips, sound bends.
DONOR = ["head.round", "neck.skin", "top.tunic", "arms.sleeve", "hands.bare", "legs.trousers", "shoes.boot", "lower.coat", "hair.long"]
kit = runpy.run_path(KIT, init_globals={"OUT": None, "BAKE": False})
rig = bpy.data.objects["BodyRig"]
col = rig.users_collection[0]
for o in list(col.objects):
    if o.type == "MESH" and o.name.split(".0")[0] not in DONOR:
        bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.select_all(action="DESELECT")
donors = [o for o in col.objects if o.type == "MESH"]
for o in donors:
    o.select_set(True)
bpy.context.view_layer.objects.active = donors[0]
bpy.ops.object.join()
donor = bpy.context.view_layer.objects.active
donor.name = "weight-donor"
donor.modifiers.clear()
dm = donor.modifiers.new("Armature", "ARMATURE"); dm.object = rig   # the donor follows the rig's pose

# ---------------------------------------------------------------- import and join
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=SRC)
new = [o for o in bpy.data.objects if o not in before]
meshes = [o for o in new if o.type == "MESH"]
for o in new:
    if o not in meshes:
        bpy.data.objects.remove(o, do_unlink=True) if o.type != "MESH" and not o.children else None
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    for c in o.users_collection:
        c.objects.unlink(o)
    col.objects.link(o)
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
body = bpy.context.view_layer.objects.active
body.parent = None
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
body.name = "body." + NAME
log("imported", len(meshes), "meshes,", len(body.data.polygons), "faces")

# ---------------------------------------------------------------- stand it up: feet at 0, centred, scaled, facing front
me = body.data
xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zs = [v.co.z for v in me.vertices]
h = max(zs) - min(zs)
s = HEIGHT / h
M = Matrix.Rotation(math.radians(TURN), 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation((-(max(xs) + min(xs)) / 2, -(max(ys) + min(ys)) / 2, -min(zs)))
me.transform(M)
me.update()
log("height", round(h, 3), "-> scale", round(s, 3))

# ---------------------------------------------------------------- decimate
tris = sum(len(p.vertices) - 2 for p in me.polygons)
if tris > FACES:
    d = body.modifiers.new("Decimate", "DECIMATE")
    d.ratio = FACES / tris
    bpy.ops.object.modifier_apply(modifier=d.name)
    log("decimated", tris, "->", sum(len(p.vertices) - 2 for p in me.polygons))

# ---------------------------------------------------------------- texture colour -> vertex colour "Col", uv.x = 0
sc = bpy.context.scene
engine = sc.render.engine
sc.render.engine = "CYCLES"
sc.cycles.samples = 8
if not me.color_attributes.get("Col"):
    me.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
me.color_attributes.active_color = me.color_attributes["Col"]
has_tex = any(m and m.use_nodes and any(n.type == "TEX_IMAGE" for n in m.node_tree.nodes) for m in me.materials)
if has_tex:
    bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); bpy.context.view_layer.objects.active = body
    sc.render.bake.use_pass_direct = False
    sc.render.bake.use_pass_indirect = False
    sc.render.bake.use_pass_color = True
    bpy.ops.object.bake(type="DIFFUSE", target="VERTEX_COLORS")
    log("baked texture colour into vertex colour")
else:
    log("no texture: keeping the mesh's own vertex colour")
sc.render.engine = engine
# average per vertex (no seams of per-corner noise), then the uv code
bm = bmesh.new(); bm.from_mesh(me)
cl = bm.loops.layers.color["Col"]
for v in bm.verts:
    ls = list(v.link_loops)
    if not ls:
        continue
    avg = [sum(l[cl][i] for l in ls) / len(ls) for i in range(3)]
    for l in ls:
        l[cl] = (*avg, 1)
for lay in list(bm.loops.layers.uv):
    bm.loops.layers.uv.remove(lay)
uv = bm.loops.layers.uv.new("UVMap")
for f in bm.faces:
    for l in f.loops:
        l[uv].uv = (0, 0)
bm.to_mesh(me); bm.free()
me.materials.clear()
me.materials.append(bpy.data.materials["BodyKit"])
for p in me.polygons:
    p.use_smooth = True

# ---------------------------------------------------------------- occlusion as the kit's parts, then skin
kit["bake_occlusion"]()
# ---------------------------------------------------------------- arms: match the figure's pose
J = kit["J"]
pb = rig.pose.bones


def set_arms(deg):
    """raise both upper arms outward by deg (negative lowers), about the front-back axis"""
    for side, sgn in (("L", -1), ("R", 1)):
        b = pb["UpperArm" + side]
        b.rotation_mode = "QUATERNION"
        R = Matrix.Rotation(math.radians(deg) * sgn, 3, "Y")      # Blender Y is the game's front-back axis
        rest = b.bone.matrix_local.to_3x3()
        b.rotation_quaternion = (rest.inverted() @ R @ rest).to_quaternion()
    bpy.context.view_layer.update()


def hand_out():
    return (rig.matrix_world @ pb["HandR"].tail).x


ARMS = globals().get("ARMS")
ARMS_KEEP = globals().get("ARMS_KEEP", 0.0)   # degrees the arms stay out at rest (wide skirts and sashes: fully lowered arms sink into them)
PALMS = globals().get("PALMS", 0.0)           # degrees the forearms turn in at rest, thumbs forward (about 60 for a palms-forward picture)
x0 = hand_out(); set_arms(20); sgn = 1 if hand_out() > x0 else -1; set_arms(0)   # which way is "out"
if ARMS is None:
    # fit: raise the kit's arms until its sleeves and hands lie along the figure's arms (the mean distance
    # from each kit arm point to the nearest point of the figure is smallest)
    from mathutils import kdtree
    kd = kdtree.KDTree(len(me.vertices))
    for i, v in enumerate(me.vertices):
        kd.insert(v.co, i)
    kd.balance()
    arm_g = {donor.vertex_groups[n].index for n in ("LowerArmL", "HandL", "LowerArmR", "HandR") if n in donor.vertex_groups}
    arm_v = [v.index for v in donor.data.vertices if sum(g.weight for g in v.groups if g.group in arm_g) > .6]

    def miss(deg):
        set_arms(deg * sgn)
        ev = donor.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        return sum(kd.find(donor.matrix_world @ ev.vertices[i].co)[2] for i in arm_v) / max(1, len(arm_v))

    tries = {d: miss(d) for d in range(0, 50, 4)}
    best = min(tries, key=tries.get)
    tries.update({d: miss(d) for d in (best - 2, best - 1, best + 1, best + 2) if d >= 0})
    ARMS = float(min(tries, key=tries.get))
    log("arms fitted: raise", ARMS, "deg (mean miss", round(tries[int(ARMS)] * 100, 1), "cm; at 0:", round(tries[0] * 100, 1), "cm)")
ARMS *= sgn
set_arms(ARMS if abs(ARMS) > 3 else 0)
for n in kit["J"]:
    if n not in body.vertex_groups:
        body.vertex_groups.new(name=n)
dt = body.modifiers.new("Weights", "DATA_TRANSFER")
dt.object = donor
dt.use_vert_data = True
dt.data_types_verts = {"VGROUP_WEIGHTS"}
dt.vert_mapping = "POLYINTERP_NEAREST"
dt.layers_vgroup_select_src = "ALL"
dt.layers_vgroup_select_dst = "NAME"
bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.object.modifier_apply(modifier=dt.name)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.data.objects.remove(donor, do_unlink=True)
body.parent = rig
am = body.modifiers.new("Armature", "ARMATURE"); am.object = rig
if abs(ARMS) > 3:
    def keep_pose():
        """make the mesh as posed the new rest mesh, and put the rig back"""
        global am
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.modifier_apply(modifier=am.name)
        for b in pb:
            b.rotation_quaternion = (1, 0, 0, 0); b.rotation_euler = (0, 0, 0)
        bpy.context.view_layer.update()
        am = body.modifiers.new("Armature", "ARMATURE"); am.object = rig

    # skinned in the figure's pose; lower the arms by the same angle and keep that as the mesh
    set_arms(-ARMS)
    keep_pose()
    log("arms lowered into the rest pose by", round(abs(ARMS), 1), "deg")
    keep = math.copysign(min(abs(ARMS), ARMS_KEEP), ARMS)
    if keep or PALMS:
        # a second step, now that the arms lie along the bones: out a little, and the forearms turned in about their own
        # length (pictures come palms forward; hanging at the side that reads as presenting)
        from mathutils import Quaternion
        set_arms(keep)
        for side, turn in (("L", 1), ("R", -1)):
            pb["LowerArm" + side].rotation_mode = "QUATERNION"
            pb["LowerArm" + side].rotation_quaternion = Quaternion((0, 1, 0), math.radians(PALMS * turn))
        bpy.context.view_layer.update()
        keep_pose()
        log("arms left", round(abs(keep), 1), "deg out, forearms turned in", PALMS, "deg")
used = {body.vertex_groups[g.group].name for v in me.vertices for g in v.groups if g.weight > .01}
log("skinned from the kit:", len(used), "bones used; unused:", sorted(set(kit["J"]) - used))
me.calc_loop_triangles()
log("final tris", len(me.loop_triangles))

if OUT:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); rig.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, use_active_scene=True, export_apply=True, export_yup=True,
                              export_materials="EXPORT", export_skins=True,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    log("exported", OUT, os.path.getsize(OUT))
