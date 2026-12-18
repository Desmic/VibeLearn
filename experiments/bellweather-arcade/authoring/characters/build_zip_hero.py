"""Make a generated Zip (a textured GLB of the whole figure, standing in an A-pose) game-ready (Blender 4.2+/5.x).

  blender -b --factory-startup --python build_zip_hero.py -- <src.glb> <out.glb> [key=value ...]

Writes <out.glb> (one skinned, textured mesh) and <out>.json (his joints and form, in the game's frame: metres, feet at
y 0, front -z, his left -x). Check pictures go beside <out> when shots=<prefix> is given.

Why not import_ai_character.py: that script borrows the townspeople's weights and their human joint places. Zip's
head, legs, hands and ears are not theirs, so here his joints are measured on his own mesh:
- the mesh is cut by level planes; each cut falls into separate outlines (arm, body, arm; leg, leg), and the middle of
  each outline, level by level, is a limb's centre line;
- the neck, wrists and ankles are where their outline is thinnest; elbows and knees are where the centre line bends
  most (or half-way, if it hardly bends); hips, spine and chest are shares of the way from the legs' top to the shoulders.
The bones have the clip library's names (src/zip-rig.ts BoneName), and the game builds its skeleton from the JSON, so
the shared clips move him. Those clips turn each bone from an arms-down, legs-straight rest; the figure is therefore
skinned as drawn and then lowered into that rest (the directions below are zip-rig.ts JOINTS'), and that is the mesh
the file holds. Options: head_top (metres to the crown, ears not counted), subdiv (0 or 1), tex (pixels), faces,
smooth (weight smoothing passes), back_star (the generator painted the back panel's star as a plain dark diamond).
"""
import bpy, bmesh, math, os, sys, json
from mathutils import Vector, Matrix, Quaternion

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SRC, OUT = argv[0], argv[1]
OPT = dict(a.split("=", 1) for a in argv[2:])
HEAD_TOP = float(OPT.get("head_top", 1.25))
SUBDIV = int(OPT.get("subdiv", 1))
TEX = int(OPT.get("tex", 2048))
FACES = int(OPT.get("faces", 0))            # decimate to this many triangles first (0: keep)
LEGS = float(OPT.get("legs", 1.0))          # how far the legs go to the clips' rest (0: as drawn, 1: all the way)
SHOTS = OPT.get("shots")
SMOOTH = int(OPT.get("smooth", 0))          # passes of weight smoothing after the heat (softer shoulders and hips)
PADS = float(OPT.get("pads", 1))            # how much of the shoulder pads (what lies above the shoulder joint) stays with the chest
BACK_STAR = float(OPT.get("back_star", 0))  # paint the star of the model sheet into the dark panel on his back (its size, 1 = as drawn)
PANEL = float(OPT.get("panel", 2))          # with back_star: the dark panel is painted this many times its own width (the mesh has a thin slit; the sheet a broad diamond)
CLEAN = int(OPT.get("clean", 0))            # lift small dark specks (up to this many texels across) out of the paint of forearms, hands and lower legs


def log(*a):
    print("[zip-hero]", *a)


# ---------------------------------------------------------------- import, join, stand up
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
for o in list(bpy.data.objects):
    if o.type != "MESH":
        bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
body = bpy.context.view_layer.objects.active
mw = body.matrix_world.copy()
body.parent = None
body.matrix_world = mw
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
body.name = "ZipHero"
me = body.data
log("imported", len(me.vertices), "vertices,", sum(len(p.vertices) - 2 for p in me.polygons), "triangles")

if FACES:
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    if tris > FACES:
        d = body.modifiers.new("Decimate", "DECIMATE"); d.ratio = FACES / tris
        bpy.ops.object.modifier_apply(modifier=d.name)
        log("decimated", tris, "->", sum(len(p.vertices) - 2 for p in me.polygons))

# the picture's front is -Y after import; the game's front (-z) is Blender +Y: turn him about, feet at 0, middle at x 0
xs = [v.co.x for v in me.vertices]; zs = [v.co.z for v in me.vertices]
me.transform(Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Translation((-(max(xs) + min(xs)) / 2, 0, -min(zs))))
top = max(v.co.z for v in me.vertices)
# the crown: the top of the head on his middle line. The ears stand either side of it and a tip may lean over the
# middle, so climb the middle line's points from half-way up and stop at the first empty stretch (head, air, ear tip)
mz = sorted(v.co.z for v in me.vertices if abs(v.co.x) < .02 * top and v.co.z > .5 * top)
crown = mz[0]
for z in mz[1:]:
    if z - crown > .03 * top:
        break
    crown = z
s = HEAD_TOP / crown
me.transform(Matrix.Scale(s, 4))
ys = [v.co.y for v in me.vertices]
me.transform(Matrix.Translation((0, -(max(ys) + min(ys)) / 2, 0)))
me.update()
log("crown", round(crown, 4), "-> scale", round(s, 4), "; ear tips at", round(top * s, 3), "m")
H = crown = HEAD_TOP
top *= s

if SUBDIV:
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.tris_convert_to_quads(face_threshold=math.radians(60), shape_threshold=math.radians(60), uvs=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    m = body.modifiers.new("Subdiv", "SUBSURF"); m.levels = SUBDIV; m.render_levels = SUBDIV
    m.uv_smooth = "PRESERVE_BOUNDARIES"
    bpy.ops.object.modifier_apply(modifier=m.name)
    log("subdivided:", len(me.vertices), "vertices,", sum(len(p.vertices) - 2 for p in me.polygons), "triangles")
for p in me.polygons:
    p.use_smooth = True

# ---------------------------------------------------------------- cuts
me.calc_loop_triangles()
TRI = [[me.vertices[i].co.copy() for i in t.vertices] for t in me.loop_triangles]
TRI.sort(key=lambda t: min(p.z for p in t))


def cut(z, gap=.03):
    """the outlines of the mesh at height z: [{x0, x1, cx, cy, n}], left to right. Points closer than `gap` (a share
    of his height) along x are one outline, so the fingers of a hand are one and an arm beside a leg is two."""
    pts = []
    for t in TRI:
        lo = min(p.z for p in t)
        if lo > z:
            break
        if max(p.z for p in t) < z:
            continue
        hit = []
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if (a.z - z) * (b.z - z) < 0:
                k = (z - a.z) / (b.z - a.z)
                hit.append(a.lerp(b, k))
        if len(hit) == 2:
            pts.append(((hit[0] + hit[1]) / 2, (hit[0] - hit[1]).length))
    pts.sort(key=lambda p: p[0].x)
    out, cur = [], []
    for p in pts:
        if cur and p[0].x - cur[-1][0].x > gap * H:
            out.append(cur); cur = []
        cur.append(p)
    if cur:
        out.append(cur)
    res = []
    for c in out:
        w = sum(l for _, l in c) or 1
        res.append({"x0": c[0][0].x, "x1": c[-1][0].x, "cx": sum(p.x * l for p, l in c) / w, "cy": sum(p.y * l for p, l in c) / w,
                    "y0": min(p.y for p, _ in c), "y1": max(p.y for p, _ in c), "n": len(c), "z": z})
    return res


STEP = .006 * H
levels = [i * STEP for i in range(2, int(top / STEP))]
CUTS = {z: cut(z) for z in levels}


def mid(c):
    return Vector((c["cx"], c["cy"], c["z"]))


def width(c):
    return c["x1"] - c["x0"]


# arms: the outermost outlines where a level has an arm each side of something (3 or more outlines, the outer two clear of
# the middle); legs: the two outlines of the levels under the body
armL, armR, legL, legR, trunk = [], [], [], [], []
for z in levels:
    cs = CUTS[z]
    if z > crown * .93:
        continue
    inner = cs
    if len(cs) >= 3 and cs[0]["x1"] < -.02 * H and cs[-1]["x0"] > .02 * H:
        armL.append(cs[0]); armR.append(cs[-1]); inner = cs[1:-1]
    if len(inner) == 2 and inner[0]["cx"] < 0 < inner[1]["cx"]:
        legL.append(inner[0]); legR.append(inner[1])
    elif len(inner) == 1:
        trunk.append(inner[0])
if OPT.get("debug"):
    for z in levels:
        log("cut", round(z, 3), [(round(c["x0"], 3), round(c["x1"], 3)) for c in CUTS[z]])
assert armL and legL and trunk, "could not tell arms, legs and body apart"
z_armpit = max(c["z"] for c in armL + armR)
z_hand = min(c["z"] for c in armL + armR)
z_crotch = max(c["z"] for c in legL)
trunk = [c for c in trunk if c["z"] > z_crotch]
log("armpit", round(z_armpit, 3), "hand tips", round(z_hand, 3), "crotch", round(z_crotch, 3))


def at_z(line, z):
    """a centre line's point at height z (between its nearest two levels)"""
    line = sorted(line, key=lambda c: c["z"])
    if z <= line[0]["z"]:
        return mid(line[0])
    for a, b in zip(line, line[1:]):
        if a["z"] <= z <= b["z"]:
            return mid(a).lerp(mid(b), (z - a["z"]) / max(1e-9, b["z"] - a["z"]))
    return mid(line[-1])


def thinnest(line, z0, z1, tol=1.0):
    """the thinnest level of a centre line between two heights; with tol, the lowest level within that share of it (a
    shin or a forearm stays thin for a way: the joint is at the end of the thin stretch nearest the foot or hand)"""
    cand = [c for c in line if z0 <= c["z"] <= z1]
    w = width(min(cand, key=width)) * tol
    return min((c for c in cand if width(c) <= w), key=lambda c: c["z"])


def bend(line, a, b):
    """the point of the centre line furthest from the straight line a-b, and how far (None if it hardly bends)"""
    ab = (b - a).normalized()
    best, far = None, 0
    for c in line:
        p = mid(c)
        t = (p - a).dot(ab)
        if t < .25 * (b - a).length or t > .75 * (b - a).length:
            continue
        d = (p - a - ab * t).length
        if d > far:
            best, far = p, d
    return best, far


# the trunk: neck = its thinnest level between the shoulders and the head's middle
z_sh = z_armpit + .045 * H
neck_c = thinnest(trunk, z_armpit + .02 * H, crown - .12 * H)
z_neck = neck_c["z"]
head_c = [c for c in trunk if c["z"] > z_neck]
z_headmid = (z_neck + crown) / 2


def trunk_at(z):
    p = at_z(trunk, z)
    return Vector((0, p.y, z))


J = {}
P = {}   # parents
z_hips = z_crotch + .05 * H


def put(name, p, parent):
    J[name] = Vector(p); P[name] = parent


put("Hips", trunk_at(z_hips), None)
put("Spine", trunk_at(z_hips + .40 * (z_sh - z_hips)), "Hips")
put("Chest", trunk_at(z_hips + .72 * (z_sh - z_hips)), "Spine")
put("Neck", trunk_at(z_neck - .035 * H), "Chest")
put("Head", trunk_at(z_neck + .01 * H), "Neck")
for side, arm, leg in (("L", armL, legL), ("R", armR, legR)):
    sg = -1 if side == "L" else 1
    arm = sorted(arm, key=lambda c: -c["z"])
    # the shoulder: the upper arm's line carried up to the shoulders' height
    upper = arm[:max(3, len(arm) // 3)]
    a0, a1 = mid(upper[0]), mid(upper[-1])
    d = (a0 - a1)
    sh = a0 + d * ((z_sh - a0.z) / max(1e-6, d.z)) if d.z > 1e-6 else Vector((a0.x, a0.y, z_sh))
    sh.x = sg * max(abs(sh.x) * 1.0, .05 * H)
    tip = mid(arm[-1])
    wrist_c = thinnest(arm, z_hand + .08 * (z_armpit - z_hand), z_hand + .5 * (z_armpit - z_hand), 1.12)
    wrist = mid(wrist_c)
    el, far = bend([c for c in arm if c["z"] > wrist.z], sh, wrist)
    if el is None or far < .01 * H:
        el = at_z(arm, (sh.z + wrist.z) / 2)
    put("UpperArm" + side, sh, "Chest"); put("LowerArm" + side, el, "UpperArm" + side); put("Hand" + side, wrist, "LowerArm" + side)
    P["_tipHand" + side] = tip
    leg = sorted(leg, key=lambda c: -c["z"])
    hip = mid(leg[min(2, len(leg) - 1)]); hip.z = z_crotch + .02 * H
    ankle_c = thinnest(leg, .035 * H, .2 * H, 1.12)
    ankle = mid(ankle_c)
    kn, far = bend([c for c in leg if c["z"] > ankle.z], hip, ankle)
    zk = (hip.z + ankle.z) / 2
    knee = at_z(leg, zk)
    put("UpperLeg" + side, hip, "Hips"); put("LowerLeg" + side, knee, "UpperLeg" + side); put("Foot" + side, ankle, "LowerLeg" + side)
    log(side, "wrist width", round(width(wrist_c), 3), "ankle width", round(width(ankle_c), 3), "arm bend", round(far, 3))
# ears: the outlines above the crown, one each side
for side in ("L", "R"):
    sg = -1 if side == "L" else 1
    ear = [c for z in levels if z > crown + .004 * H for c in cut(z, .012) if c["cx"] * sg > 0]
    top_z = max(c["z"] for c in ear)
    # (one outline a level: where a leaning tip crosses to the other side, the wider outline is this ear's)
    ear = [max((c for c in ear if c["z"] == z), key=width) for z in sorted({c["z"] for c in ear})]
    ear.sort(key=lambda c: c["z"])
    root = mid(ear[0]); root.z = crown - .02 * H
    tip = mid(ear[-1])
    put("Ear" + side, root, "Head")
    put("Ear" + side + "2", at_z(ear, root.z + .5 * (tip.z - root.z)), "Ear" + side)
    P["_tipEar" + side] = tip
for n, p in J.items():
    log("joint", n, [round(x, 3) for x in p])

# ---------------------------------------------------------------- armature
ORDER = ["Hips", "Spine", "Chest", "Neck", "Head", "EarL", "EarR", "UpperArmL", "LowerArmL", "HandL", "UpperArmR", "LowerArmR", "HandR",
         "UpperLegL", "LowerLegL", "FootL", "UpperLegR", "LowerLegR", "FootR", "EarL2", "EarR2"]
CHILD = {"Hips": "Spine", "Spine": "Chest", "Chest": "Neck", "Neck": "Head", "EarL": "EarL2", "EarR": "EarR2",
         "UpperArmL": "LowerArmL", "LowerArmL": "HandL", "UpperArmR": "LowerArmR", "LowerArmR": "HandR",
         "UpperLegL": "LowerLegL", "LowerLegL": "FootL", "UpperLegR": "LowerLegR", "LowerLegR": "FootR"}
arm_data = bpy.data.armatures.new("ZipHeroRig")
rig = bpy.data.objects.new("ZipHeroRig", arm_data)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
for n in ORDER:
    eb = arm_data.edit_bones.new(n)
    eb.head = J[n]
    if n in CHILD:
        tail = J[CHILD[n]]
    elif n == "Head":
        tail = Vector((0, J[n].y, crown))
    elif n.startswith("Hand"):
        tail = J[n].lerp(P["_tipHand" + n[-1]], .7)
    elif n.startswith("Foot"):
        tail = Vector((J[n].x, J[n].y + .12 * H, .02 * H))     # toward the toes (his front is +Y here)
    else:
        tail = P["_tipEar" + n[3]]
    if (tail - eb.head).length < 1e-3:
        tail = eb.head + Vector((0, 0, .05))
    eb.tail = tail
for n in ORDER:
    if P[n]:
        arm_data.edit_bones[n].parent = arm_data.edit_bones[P[n]]
bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------- weights (bone heat)
bpy.ops.object.select_all(action="DESELECT")
body.select_set(True); rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type="ARMATURE_AUTO")
unw = sum(1 for v in me.vertices if not any(g.weight > 0 for g in v.groups))
log("bone heat done; vertices without weight:", unw)
if unw > len(me.vertices) * .01:
    # A generated mesh that is not one closed skin (a one-shot model cut down from 1.5M triangles) defeats the heat.
    # A closed stand-in of the same shape (voxel remesh) takes the heat instead, and each point of the real mesh
    # takes its weights from the nearest part of the stand-in.
    log("bone heat failed on the mesh itself; weighting a closed stand-in and carrying the weights over")
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); bpy.context.view_layer.objects.active = body
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    for m in list(body.modifiers):
        if m.type == "ARMATURE":
            body.modifiers.remove(m)
    body.vertex_groups.clear()
    proxy = body.copy(); proxy.data = body.data.copy(); proxy.name = "ZipHeroProxy"
    bpy.context.collection.objects.link(proxy)
    bpy.ops.object.select_all(action="DESELECT")
    proxy.select_set(True); bpy.context.view_layer.objects.active = proxy
    rm = proxy.modifiers.new("Remesh", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = H * .006; rm.adaptivity = 0
    bpy.ops.object.modifier_apply(modifier=rm.name)
    log("stand-in:", len(proxy.data.vertices), "vertices")
    bpy.ops.object.select_all(action="DESELECT")
    proxy.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    punw = sum(1 for v in proxy.data.vertices if not any(g.weight > 0 for g in v.groups))
    log("stand-in vertices without weight:", punw)
    assert punw < len(proxy.data.vertices) * .02, "automatic weights failed on the stand-in too"
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_NAME")      # empty groups, one per bone, and the armature modifier
    dt = body.modifiers.new("Weights", "DATA_TRANSFER"); dt.object = proxy
    dt.use_vert_data = True; dt.data_types_verts = {"VGROUP_WEIGHTS"}; dt.vert_mapping = "POLYINTERP_NEAREST"
    dt.layers_vgroup_select_src = "ALL"; dt.layers_vgroup_select_dst = "NAME"
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); bpy.context.view_layer.objects.active = body
    while body.modifiers[0].name != dt.name:
        bpy.ops.object.modifier_move_up(modifier=dt.name)
    bpy.ops.object.modifier_apply(modifier=dt.name)
    bpy.data.objects.remove(proxy, do_unlink=True)
    unw = sum(1 for v in me.vertices if not any(g.weight > 0 for g in v.groups))
    log("carried over; vertices without weight:", unw)
    assert unw < len(me.vertices) * .01, "weights did not carry over"
if unw:
    # the few the heat did not reach (points inside folds) take the weights of the nearest point that has them
    from mathutils import kdtree
    have = [v for v in me.vertices if any(g.weight > 0 for g in v.groups)]
    kd = kdtree.KDTree(len(have))
    for i, v in enumerate(have):
        kd.insert(v.co, i)
    kd.balance()
    for v in me.vertices:
        if not any(g.weight > 0 for g in v.groups):
            src = have[kd.find(v.co)[1]]
            for g in src.groups:
                body.vertex_groups[g.group].add([v.index], g.weight, "REPLACE")
# His shoulders are pads of the trunk's shell and the arms come out from under them (the model sheet). The heat gives
# the pad to the upper arm, and lowering the arm then lifts the pad's tip off the trunk as a spike: what lies above
# the shoulder joint goes to the chest instead, eased in over 4% of his height.
if PADS:
    gc = body.vertex_groups["Chest"]
    for side in ("L", "R"):
        ga = body.vertex_groups["UpperArm" + side]; zs = J["UpperArm" + side].z
        moved = 0
        for v in me.vertices:
            w = next((g.weight for g in v.groups if g.group == ga.index), 0)
            f = min(1, max(0, (v.co.z - (zs - .01 * H)) / (.04 * H))) * PADS
            if w > 0 and f > 0:
                ga.add([v.index], w * (1 - f), "REPLACE"); gc.add([v.index], w * f, "ADD"); moved += 1
        log("shoulder pad", side, ":", moved, "points eased to the chest")
bpy.context.view_layer.objects.active = body
bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)
if SMOOTH:
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")      # (the smoothing only runs there)
    bpy.ops.object.vertex_group_smooth(group_select_mode="ALL", factor=.5, repeat=SMOOTH, expand=0)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)
    log("weights smoothed,", SMOOTH, "passes")
am = next(m for m in body.modifiers if m.type == "ARMATURE")

# ---------------------------------------------------------------- into the clips' rest
pb = rig.pose.bones
for b in pb:
    b.rotation_mode = "QUATERNION"


def g2b(v):
    """the game's frame (x, up, back) -> Blender's here (x, front +Y, up)"""
    return Vector((v[0], -v[2], v[1]))


# zip-rig.ts JOINTS, his left side: each bone's direction to its child at the clips' rest
REST = {"UpperArm": g2b((-.055, -.26, .015)), "LowerArm": g2b((.01, -.20, -.02)), "UpperLeg": g2b((-.02, -.28, .005)), "LowerLeg": g2b((-.02, -.29, -.005))}


def head_w(n):
    return rig.matrix_world @ pb[n].head


def turn_world(n, q):
    """turn pose bone n by world rotation q about its own head"""
    b = pb[n]
    h = head_w(n)
    M = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h)
    b.matrix = rig.matrix_world.inverted() @ M @ rig.matrix_world @ b.matrix
    bpy.context.view_layer.update()


for side, sg in (("L", 1), ("R", -1)):
    for part, child, share in (("UpperArm", "LowerArm", 1), ("LowerArm", "Hand", 1), ("UpperLeg", "LowerLeg", LEGS), ("LowerLeg", "Foot", LEGS)):
        n, c = part + side, child + side
        want = REST[part].copy(); want.x *= sg
        have = (head_w(c) - head_w(n)).normalized()
        q = have.rotation_difference(want.normalized())
        q = Quaternion().slerp(q, share)
        turn_world(n, q)
        log("to rest:", n, round(math.degrees(q.angle), 1), "deg")
    # the foot stays as drawn (its sole flat): undo what the leg turned it by
    f = pb["Foot" + side]
    rest_w = (rig.matrix_world @ f.bone.matrix_local).to_quaternion()
    now_w = (rig.matrix_world @ f.matrix).to_quaternion()
    turn_world("Foot" + side, rest_w @ now_w.inverted())

# keep that pose as the mesh and as the rig's rest
bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.object.modifier_apply(modifier=am.name)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="POSE")
bpy.ops.pose.select_all(action="SELECT")
bpy.ops.pose.armature_apply(selected=False)
bpy.ops.object.mode_set(mode="OBJECT")
am = body.modifiers.new("Armature", "ARMATURE"); am.object = rig
# stand on the ground again, hips over x 0
lowest = min(v.co.z for v in me.vertices)
hx = (rig.matrix_world @ rig.data.bones["Hips"].head_local).x
shift = Matrix.Translation((-hx, 0, -lowest))
me.transform(shift); me.update()
rig.data.transform(shift)
bpy.context.view_layer.update()
JR = {n: (rig.matrix_world @ rig.data.bones[n].head_local) for n in ORDER}
top = max(v.co.z for v in me.vertices)
crown2 = crown - lowest

# ---------------------------------------------------------------- the star on his back
# The model sheet has a four-pointed star in the dark panel between his shoulder blades; the generator painted the
# panel plain. The panel is found on the mesh (dark paint, facing back, between hips and neck, near the middle) and
# the star is painted into the colour picture there, texel by texel through the panel's own triangles.
if BACK_STAR or CLEAN:
    import numpy as np
    bsdf = next(n for n in me.materials[0].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    img = bsdf.inputs["Base Color"].links[0].from_node.image
    W, Hh = img.size
    px = np.empty(W * Hh * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(Hh, W, 4)
    me.calc_loop_triangles()
    uvl = me.uv_layers.active.data

    def texels(want):
        """the colour picture's texels under the triangles `want` picks: rows, cols, and each texel's x and z on him"""
        hit = []
        for t in me.loop_triangles:
            co = [me.vertices[i].co for i in t.vertices]
            if not want(t, co):
                continue
            uv = np.array([[uvl[l].uv.x * W, uvl[l].uv.y * Hh] for l in t.loops])
            lo = np.floor(uv.min(0)).astype(int); hi = np.ceil(uv.max(0)).astype(int)
            gx, gy = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
            d = (uv[1, 1] - uv[2, 1]) * (uv[0, 0] - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (uv[0, 1] - uv[2, 1])
            if abs(d) < 1e-9:
                continue
            a = ((uv[1, 1] - uv[2, 1]) * (gx + .5 - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (gy + .5 - uv[2, 1])) / d
            b = ((uv[2, 1] - uv[0, 1]) * (gx + .5 - uv[2, 0]) + (uv[0, 0] - uv[2, 0]) * (gy + .5 - uv[2, 1])) / d
            c = 1 - a - b
            inside = (a >= -.02) & (b >= -.02) & (c >= -.02)
            a, b, c = a[inside], b[inside], c[inside]
            hit.append((gy[inside] % Hh, gx[inside] % W, a * co[0].x + b * co[1].x + c * co[2].x, a * co[0].z + b * co[1].z + c * co[2].z))
        return [np.concatenate([h[i] for h in hit]) for i in range(4)]

if CLEAN:
    # The generator left small dark specks in the pale paint of his calves and a wrist (seen in the game, ZV1). Within
    # the texels of forearms, hands and lower legs, anything dark and narrower than CLEAN texels takes the colour
    # round it (a grey closing: widest light, then widest dark, CLEAN/2 times each); broad dark paint is untouched.
    limb = {g.index for g in body.vertex_groups if g.name.startswith(("LowerArm", "Hand", "LowerLeg"))}

    def on_limb(t, co):
        n = 0
        for i in t.vertices:
            gs = me.vertices[i].groups
            n += bool(gs) and max(gs, key=lambda g: g.weight).group in limb
        return n == 3

    rows, cols, _, _ = texels(on_limb)
    rgb = px[:, :, :3]; closed = rgb.copy()
    for op in (np.maximum, np.minimum):
        for _ in range(max(1, CLEAN // 2)):
            closed[1:] = op(closed[1:], closed[:-1]); closed[:-1] = op(closed[:-1], closed[1:])
            closed[:, 1:] = op(closed[:, 1:], closed[:, :-1]); closed[:, :-1] = op(closed[:, :-1], closed[:, 1:])
    was, now = rgb[rows, cols], closed[rows, cols]
    speck = (now.sum(1) - was.sum(1)) > .3
    px[rows[speck], cols[speck], :3] = now[speck]
    log("specks lifted:", int(speck.sum()), "texels of", len(rows), "on forearms, hands and lower legs")
    if not BACK_STAR:
        img.pixels.foreach_set(px.ravel()); img.update()

if BACK_STAR:
    z0, z1 = JR["Chest"].z - .01 * H, JR["Neck"].z
    # the texels of each back-facing triangle near the middle of his back
    rows, cols, xs, zs = texels(lambda t, co: t.normal.y <= -.35 and all(z0 < c.z < z1 and abs(c.x) < .09 * H for c in co))
    rgb = px[rows, cols, :3]
    # (the picture's values are as painted, not linear: his navy is about .12 .17 .28, his cream .85 .75 .68)
    isdark = lambda c: (c.max(1) < .45) & (c[:, 0] < c[:, 2] + .05)
    dark = isdark(rgb) & (np.abs(xs) < .05 * H)
    assert dark.sum() > 200, "no dark panel found on his back"
    # (the panel: the dark texels round the middle of them; his dark waist, further down, is left out)
    cx = float(np.median(xs[dark])); cz = float(np.median(zs[dark]))
    near = dark & (np.abs(zs - cz) < .09 * H) & (np.abs(xs - cx) < .05 * H)
    cx, cz = float(xs[near].mean()), float(zs[near].mean())
    hw = float(np.percentile(np.abs(xs[near] - cx), 95)); hh = float(np.percentile(np.abs(zs[near] - cz), 95))
    log("back panel at x %.3f z %.3f, half width %.3f, half height %.3f, %d texels" % (cx, cz, hw, hh, int(near.sum())))
    # the panel as the sheet has it: a broad diamond (the mesh's is a slit), painted over the pale paint beside it
    deep = np.array([.03, .16, .24]); teal = np.array([.2, .92, .86]); warm = np.array([1., .93, .62]); navy = np.array([.10, .14, .25])
    pw, ph = hw * PANEL, hh * 1.08
    dmd = np.abs(xs - cx) / pw + np.abs(zs - cz) / ph          # 1 on the diamond's edge
    inpanel = np.clip((1 - dmd) / .1, 0, 1) if PANEL > 1 else ((np.abs(xs - cx) < hw * 1.25) & (np.abs(zs - cz) < hh * 1.25) & isdark(rgb)) * 1.
    out = rgb.copy()
    if PANEL > 1:
        k = (inpanel * ~isdark(rgb))[:, None]; out = out * (1 - k) + navy * k
    # the star: four points, the upright pair longer; a warm core in a teal glow, over a panel deepened to teal-navy
    u = (xs - cx) / (pw * .58 * BACK_STAR); v = (zs - cz) / (ph * .5 * BACK_STAR)
    r = np.sqrt(np.abs(u)) + np.sqrt(np.abs(v))          # 1 on the star's outline (an astroid, sharper)
    core = np.clip((1 - r) / .35, 0, 1)
    glow = np.exp(-(u * u + v * v) * 2.2) * .7
    k = (inpanel * .55)[:, None]; out = out * (1 - k) + deep * k
    k = (inpanel * glow)[:, None]; out = out * (1 - k) + teal * k
    k = (inpanel * core)[:, None]; out = out * (1 - k) + warm * k
    px[rows, cols, :3] = out
    img.pixels.foreach_set(px.ravel()); img.update()
    log("star painted:", int(((inpanel > 0) & (core > 0)).sum()), "texels of core")

# ---------------------------------------------------------------- pictures for the check
def shots(prefix, tag):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.display.shading.light = "STUDIO"; sc.display.shading.color_type = "TEXTURE"
    sc.render.resolution_x = 800; sc.render.resolution_y = 1000
    sc.view_settings.view_transform = "Standard"
    if not sc.world:
        sc.world = bpy.data.worlds.new("w")
    sc.world.color = (.33, .33, .36)
    cd = bpy.data.cameras.get("shotcam") or bpy.data.cameras.new("shotcam"); cd.type = "ORTHO"; cd.ortho_scale = top * 1.25
    cam = bpy.data.objects.get("shotcam") or bpy.data.objects.new("shotcam", cd)
    if cam.name not in sc.collection.objects:
        sc.collection.objects.link(cam)
    sc.camera = cam
    for name, ang in (("front", 0), ("side", 90), ("back", 180), ("q", 35)):
        a = math.radians(ang)
        cam.location = Vector((math.sin(a) * 5, math.cos(a) * 5, top * .5))     # his front is +Y
        cam.rotation_euler = (math.radians(90), 0, math.pi - a)
        sc.render.filepath = f"{prefix}-{tag}-{name}.png"
        bpy.ops.render.render(write_still=True)


def pose(d):
    for b in pb:
        b.rotation_quaternion = (1, 0, 0, 0)
    bpy.context.view_layer.update()
    # turns are the game's: about its x (left-right), y (up), z (back) axes, at each bone, parents first
    for n in ORDER:
        if n in d:
            rx, ry, rz = d[n]
            q = Quaternion((0, 0, 1), ry) @ Quaternion((1, 0, 0), rx) @ Quaternion((0, -1, 0), rz)
            turn_world(n, q)


if SHOTS:
    shots(SHOTS, "rest")
    # a jog's passing pose (the procedural gait's numbers at one moment) and a wave: how the joints bend
    pose({"UpperLegR": (.6, 0, 0), "LowerLegR": (-.3, 0, 0), "UpperLegL": (-.6, 0, 0), "LowerLegL": (-1.1, 0, 0),
          "UpperArmR": (-.6, 0, .1), "LowerArmR": (1.0, 0, 0), "UpperArmL": (.6, 0, -.1), "LowerArmL": (1.3, 0, 0),
          "Spine": (.1, 0, 0), "Chest": (.1, -.1, 0), "Head": (-.05, .3, 0), "EarL": (-.3, 0, 0), "EarR2": (-.5, 0, 0)})
    shots(SHOTS, "jog")
    pose({"UpperArmR": (.05, 0, 2.5), "LowerArmR": (0, 0, .5), "Head": (0, .12, .1), "UpperArmL": (0, 0, -.5)})
    shots(SHOTS, "wave")
    pose({})

# ---------------------------------------------------------------- textures, export
for im in bpy.data.images:
    if im.size[0] > TEX:
        im.scale(TEX, TEX)
mat = me.materials[0] if me.materials else None
if mat and mat.use_nodes:
    mat.name = "ZipHero"
me.name = "ZipHero"
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action="DESELECT")
body.select_set(True); rig.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_apply=False, export_yup=True,
                          export_skins=True, export_animations=False, export_image_format="JPEG", export_image_quality=88,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=12)


def b2g(v):
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


neck_y = JR["Head"].z
info = {"height": round(top, 4), "headTop": round(crown2, 4), "head": round((neck_y + crown2) / 2, 4), "chest": round(JR["Chest"].z + .04 * H, 4),
        "order": ORDER, "joints": {n: [*b2g(JR[n]), P[n]] for n in ORDER},
        "earTips": {s: b2g(rig.matrix_world @ rig.data.bones["Ear" + s + "2"].tail_local) for s in ("L", "R")},
        "source": os.path.basename(SRC)}
me.calc_loop_triangles()
info["triangles"] = len(me.loop_triangles)
with open(os.path.splitext(OUT)[0] + ".json", "w", newline="\n") as f:
    json.dump(info, f, indent=1)
log("exported", OUT, os.path.getsize(OUT), "bytes;", info["triangles"], "triangles; height", info["height"], "crown", info["headTop"])
