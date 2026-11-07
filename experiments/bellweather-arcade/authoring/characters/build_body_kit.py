"""Body kit (Blender 4.2+ / 5.x): a library of character parts on the shared
humanoid skeleton, so the game can assemble many people (and Mira) from one file
and animate all of them with the same clip library.

Output: body-kit.glb with
  BodyRig          - the 17-bone skeleton (names and rest joints as townsfolk-rig.ts)
  <slot>.<variant> - one skinned mesh per part, e.g. head.round, hair.bob, hat.wide,
                     top.vest, lower.coat, shoes.boot ...
Every part shares one vertex-colour material. Colours are mostly light "detail"
values the game multiplies by a palette colour; UV u says which:
  u = 0  fixed colour (eyes, mouth, soles)
  u = 1  tint with the part's main slot (skin for a head, cloth for a coat)
  u = 2  tint with the part's accent slot (hair for brows, ribbon for a hat)
Parts are authored in GAME coordinates (front -Z, up +Y, feet at y = 0) through G();
the script converts to Blender's Z-up axes, and the exporter converts back.

Run inside Blender:
  import runpy; runpy.run_path(r".../build_body_kit.py", init_globals={"OUT": r".../public/characters/body-kit.glb"})
"""
import bpy, bmesh, math, os
from mathutils import Vector, Matrix

OUT = globals().get("OUT")

# skeleton: name -> (x, y, z, parent) in game coordinates (same as src/townsfolk-rig.ts)
J = {
    "Hips": (0, .95, 0, None), "Spine": (0, 1.08, 0, "Hips"), "Chest": (0, 1.25, 0, "Spine"), "Neck": (0, 1.45, 0, "Chest"), "Head": (0, 1.53, 0, "Neck"),
    "UpperArmL": (-.2, 1.42, 0, "Chest"), "LowerArmL": (-.25, 1.15, .01, "UpperArmL"), "HandL": (-.27, .9, 0, "LowerArmL"),
    "UpperArmR": (.2, 1.42, 0, "Chest"), "LowerArmR": (.25, 1.15, .01, "UpperArmR"), "HandR": (.27, .9, 0, "LowerArmR"),
    "UpperLegL": (-.1, .9, 0, "Hips"), "LowerLegL": (-.11, .5, .01, "UpperLegL"), "FootL": (-.12, .1, 0, "LowerLegL"),
    "UpperLegR": (.1, .9, 0, "Hips"), "LowerLegR": (.11, .5, .01, "UpperLegR"), "FootR": (.12, .1, 0, "LowerLegR"),
}
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # game (x, y, z) -> blender (x, -z, y)


def G(x, y, z):
    return Vector((x, -z, y))


# ---------------------------------------------------------------- scene
scene_name = "Char_body_kit"
old = bpy.data.scenes.get(scene_name)
if old:
    for o in list(old.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.scenes.remove(old)
scene = bpy.data.scenes.new(scene_name)
bpy.context.window.scene = scene
col = bpy.data.collections.new(scene_name)
scene.collection.children.link(col)
bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children[col.name]

mat = bpy.data.materials.get("BodyKit") or bpy.data.materials.new("BodyKit")
mat.use_nodes = True
nt = mat.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
o_ = nt.nodes.new("ShaderNodeOutputMaterial")
b_ = nt.nodes.new("ShaderNodeBsdfPrincipled")
b_.inputs["Roughness"].default_value = 0.9
vc = nt.nodes.new("ShaderNodeVertexColor")
vc.layer_name = "Col"
nt.links.new(vc.outputs["Color"], b_.inputs["Base Color"])
nt.links.new(b_.outputs["BSDF"], o_.inputs["Surface"])

# armature
arm_data = bpy.data.armatures.new("BodyRig")
rig = bpy.data.objects.new("BodyRig", arm_data)
col.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
children = {}
for n, (x, y, z, p) in J.items():
    children.setdefault(p, []).append(n)
for n, (x, y, z, p) in J.items():
    eb = arm_data.edit_bones.new(n)
    eb.head = G(x, y, z)
    kids = children.get(n, [])
    if len(kids) == 1:
        cx, cy, cz, _ = J[kids[0]]
        tail = G(cx, cy, cz)
    elif n == "Head":
        tail = G(x, y + .25, z)
    elif n.startswith("Foot"):
        tail = G(x, y - .05, z - .14)
    elif n.startswith("Hand"):
        tail = G(x, y - .12, z)
    else:
        tail = G(x, y + .12, z)
    if (tail - eb.head).length < 1e-3:
        tail = eb.head + Vector((0, 0, .1))
    eb.tail = tail
for n, (x, y, z, p) in J.items():
    if p:
        arm_data.edit_bones[n].parent = arm_data.edit_bones[p]
bpy.ops.object.mode_set(mode="OBJECT")


# ---------------------------------------------------------------- geometry helpers (game coordinates)
def ellipsoid(bm, c, r, segs=16, rings=10, pow_=1.0):
    """an ellipsoid (pow_ < 1 makes it boxier); returns its verts"""
    c = Vector(c)
    top = bm.verts.new(c + Vector((0, r[1], 0)))
    bot = bm.verts.new(c - Vector((0, r[1], 0)))
    rows = []
    for i in range(1, rings):
        th = math.pi * i / rings
        sy, cy = math.sin(th), math.cos(th)
        row = []
        for k in range(segs):
            a = 2 * math.pi * k / segs
            ca, sa = math.cos(a), math.sin(a)
            f = lambda v: math.copysign(abs(v) ** pow_, v)
            row.append(bm.verts.new(c + Vector((r[0] * f(sy) * f(ca), r[1] * f(cy), r[2] * f(sy) * f(sa)))))
        rows.append(row)
    for k in range(segs):
        bm.faces.new((top, rows[0][(k + 1) % segs], rows[0][k]))
        bm.faces.new((bot, rows[-1][k], rows[-1][(k + 1) % segs]))
    for i in range(len(rows) - 1):
        for k in range(segs):
            bm.faces.new((rows[i][k], rows[i][(k + 1) % segs], rows[i + 1][(k + 1) % segs], rows[i + 1][k]))
    return [top, bot] + [v for r_ in rows for v in r_]


def tube(bm, pts, radii, segs=8, cap=True, flat=1.0, wob=None):
    """wob(i, angle) -> radius scale per ring and angle (folds, flares)"""
    pts = [Vector(p) for p in pts]
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = d.cross(Vector((0, 0, 1)))
        if a.length < 1e-3:
            a = d.cross(Vector((1, 0, 0)))
        a.normalize()
        b = d.cross(a).normalized()
        rings.append([bm.verts.new(p + (a * math.cos(2 * math.pi * k / segs) + b * math.sin(2 * math.pi * k / segs) * flat) * radii[i] * (wob(i, 2 * math.pi * k / segs) if wob else 1)) for k in range(segs)])
    for i in range(len(rings) - 1):
        for k in range(segs):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % segs], rings[i + 1][(k + 1) % segs], rings[i + 1][k]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    return rings


def loft(bm, sections, segs=16, cap_top=True, cap_bottom=True, sq=0.8, wob=None):
    """rings along +Y: sections = [(y, rx, rz, cz)], superellipse cross-sections (sq < 1 boxier);
    wob(y, angle) -> radius scale (cloth folds)"""
    rings = []
    for y, rx, rz, cz in sections:
        row = []
        for k in range(segs):
            a = 2 * math.pi * k / segs
            ca, sa = math.cos(a), math.sin(a)
            w = wob(y, a) if wob else 1
            row.append(bm.verts.new((rx * w * math.copysign(abs(ca) ** sq, ca), y, cz + rz * w * math.copysign(abs(sa) ** sq, sa))))
        rings.append(row)
    for i in range(len(rings) - 1):
        for k in range(segs):
            bm.faces.new((rings[i][k], rings[i + 1][k], rings[i + 1][(k + 1) % segs], rings[i][(k + 1) % segs]))
    if cap_bottom:
        bm.faces.new(rings[0])
    if cap_top:
        bm.faces.new(list(reversed(rings[-1])))
    return rings


def lathe(bm, prof, segs, c=(0, 0, 0)):
    """revolve (r, y) around the Y axis"""
    c = Vector(c)
    rings = []
    for k in range(segs):
        a = 2 * math.pi * k / segs
        rings.append([bm.verts.new(c + Vector((r * math.cos(a), y, r * math.sin(a)))) for r, y in prof])
    for k in range(segs):
        a, b = rings[k], rings[(k + 1) % segs]
        for m in range(len(prof) - 1):
            bm.faces.new((a[m], a[m + 1], b[m + 1], b[m]))
    return rings


def remove_faces(bm, keep):
    """delete faces whose centre fails keep(centre)"""
    dead = [f for f in bm.faces if not keep(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=dead, context="FACES")


def smooth_step(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


ss = smooth_step


# ---------------------------------------------------------------- parts
def make_part(name, bm, weights, paint, smooth=True, solidify=0.0, post=None):
    """weights(co) -> {bone: w}; paint(co, face) -> (rgb, code). co in game coordinates.
    post(bm) adds closed shapes after the solidify (hair locks, buttons)"""
    if globals().get("RIG_ONLY"):   # import_ai_character.py wants the rig and helpers, not the parts
        bm.free()
        return None
    if solidify:
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=solidify)
    if post:
        post(bm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.verts.index_update()
    vw = [weights(v.co.copy()) for v in bm.verts]
    lay = bm.loops.layers.color.new("Col")
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        cen = f.calc_center_median()
        for l in f.loops:
            rgb, code = paint(l.vert.co, cen)
            l[lay] = (*rgb, 1)
            l[uv].uv = (code, 0)
    bmesh.ops.transform(bm, matrix=TO_BLENDER, verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    o = bpy.data.objects.new(name, me)
    col.objects.link(o)
    o.parent = rig
    md = o.modifiers.new("Armature", "ARMATURE")
    md.object = rig
    groups = {}
    for i, w in enumerate(vw):
        tot = sum(w.values()) or 1
        for bn, x in w.items():
            if x <= 0:
                continue
            g = groups.get(bn) or o.vertex_groups.new(name=bn)
            groups[bn] = g
            g.add([i], x / tot, "REPLACE")
    return o


rigid = lambda bone: (lambda co: {bone: 1.0})
WHITE = (1, 1, 1)


def solid(code, rgb=WHITE):
    return lambda co, cen: (rgb, code)


def torso_w(co):
    t = smooth_step(1.1, 1.3, co.y)
    return {"Spine": 1 - t, "Chest": t}


def hem_w(top):
    """skirts and coats: hips above `top`, the hem follows the legs below it"""
    def w(co):
        if co.y > top:
            return {"Hips": 1.0}
        k = max(0.0, min(1.0, (top - co.y) / .75)) * .75
        leg = "UpperLegL" if co.x < 0 else "UpperLegR"
        return {"Hips": 1 - k, leg: k}
    return w


HR = .205                      # a big, friendly head (the skeleton's head bone is at 1.53)
HEAD_C = Vector((0, 1.53 + HR * .93, 0))
k = HR / .175                  # face features scale with the head


def F(x, y, z):
    """a point on the face, relative to the head centre, in head units"""
    return HEAD_C + Vector((x * k, y * k, z))


# head: a shaped face (a softer jaw and chin, full cheeks, a rounder skull at the back) with painted
# cheeks and lids (skin), separate eyes, brows (hair), nose, mouth, ears. Feature positions are the
# same as before, so the face rig (kit/face-rig.ts) needs nothing new.
def shape_head(v):
    d = (v - HEAD_C) / HR
    x, y, z = d.x, d.y, d.z
    j = ss(-.2, -.95, y)                       # the jaw narrows under the mouth line
    x *= 1 - .17 * j
    z *= 1 - .07 * ss(-.55, -.98, y)           # the chin tucks a little
    ch = math.exp(-(((abs(x) - .52) / .26) ** 2 + ((y + .3) / .24) ** 2)) if z < 0 else 0
    if z > 0:
        z *= 1 + .08 * ss(-.3, .45, y)         # a rounder back of the skull
    y *= 1 + .035 * ss(.3, 1, y)
    r = 1 + .045 * ch
    return HEAD_C + Vector((x * r, y, z * r)) * HR


bm = bmesh.new()
ellipsoid(bm, HEAD_C, (HR, HR * .97, HR * .95), 28, 20)
for v in bm.verts:
    v.co = shape_head(v.co)
EYE = [(s, F(s * .064, .0, -HR * .9)) for s in (-1, 1)]
ERX, ERY = .027 * k, .037 * k
for s, E in EYE:
    # a soft upper lid over each eye (gives the face a gaze and lets it look tired, cross, pleased)
    lid = [E + Vector((ERX * 1.18 * math.cos(t), ERY * 1.04 * math.sin(t), -.003)) for t in [math.radians(a_) for a_ in (200, 150, 115, 90, 65, 30, -20)]]
    tube(bm, lid, [.002, .0045, .006, .0065, .006, .0045, .002], 6)
# ears: flattened shells set back on the jaw line, with an inner fold
for s in (-1, 1):
    c = HEAD_C + Vector((s * HR * .95, -.012 * k, .012))
    ellipsoid(bm, c, (.012 * k, .036 * k, .027 * k), 10, 8)
    ellipsoid(bm, c + Vector((s * .006, -.002, -.002)), (.006 * k, .024 * k, .016 * k), 8, 6)


def head_paint(co, cen):
    d = (co - HEAD_C) / k
    cheek = math.exp(-(((abs(d.x) - .088) / .035) ** 2 + ((d.y + .045) / .03) ** 2)) if d.z < 0 else 0
    lid = 0
    for s, E in EYE:
        e = co - E
        if abs(e.x) < ERX * 1.4 and 0 < e.y < ERY * 1.3 and e.z < 0:
            lid = .1
    # warm light from above, a cooler underside of the jaw; the inner ear in shade
    top = ss(-.12, .12, d.y)
    ear = .14 if abs(d.x) > .16 else 0
    v = .9 + .1 * top - ear - lid
    return ((v, v * (1 - .22 * cheek) - .01, v * (1 - .24 * cheek) + .01 * (1 - top)), 1)


make_part("head.round", bm, rigid("Head"), head_paint)


def eye_paint(co, cen):
    # a dark pupil, a warm brown iris that brightens at the bottom (where light pools), a dark rim
    E = EYE[0][1] if co.x < 0 else EYE[1][1]
    e = co - E
    ex, ey = e.x / ERX, e.y / ERY
    r = math.hypot(ex, ey)
    if e.z > 0 or r >= .84:
        return ((.04, .035, .05), 0)
    if r < .42:
        return ((.025, .025, .04), 0)
    lo = ss(.2, -.6, ey)
    return ((.16 + .2 * lo, .09 + .12 * lo, .06 + .05 * lo), 0)


bm = bmesh.new()
for s, E in EYE:
    ellipsoid(bm, E, (ERX, ERY, .014 * k), 14, 10)
make_part("face.eyes", bm, rigid("Head"), eye_paint)
bm = bmesh.new()
for s in (-1, 1):
    ellipsoid(bm, F(s * .057, .014, -HR * .985), (.009 * k, .01 * k, .005 * k), 6, 4)
    ellipsoid(bm, F(s * .073, -.016, -HR * .975), (.004 * k, .004 * k, .003 * k), 5, 3)   # a second, small catch-light
make_part("face.glints", bm, rigid("Head"), solid(0, (1, 1, 1)))
bm = bmesh.new()
for s in (-1, 1):
    tube(bm, [F(s * .03, .053, -HR * .93), F(s * .05, .062, -HR * .915), F(s * .075, .066, -HR * .88), F(s * .1, .056, -HR * .8)], [.007 * k, .0105 * k, .009 * k, .005 * k], 6)
make_part("face.brows", bm, rigid("Head"), solid(2, (.85, .85, .85)))
bm = bmesh.new()
# a small button nose with a soft bridge
ellipsoid(bm, F(0, -.028, -HR * .985), (.018 * k, .015 * k, .017 * k), 10, 8)
make_part("face.nose-ears", bm, rigid("Head"), lambda co, cen: (((1, .93, .92) if co.y > F(0, -.04, 0).y else (.93, .87, .87)), 1))
bm = bmesh.new()
tube(bm, [F(-.034, -.06, -HR * .89), F(-.017, -.071, -HR * .925), F(0, -.075, -HR * .935), F(.017, -.071, -HR * .925), F(.034, -.06, -HR * .89)], [.003 * k, .0055 * k, .0065 * k, .0055 * k, .003 * k], 6)
make_part("face.smile", bm, rigid("Head"), solid(0, (.36, .16, .16)))

# neck (skin) and hands: a palm, four fingers resting in a soft curl, a thumb in front
bm = bmesh.new()
tube(bm, [(0, 1.4, 0), (0, 1.5, .004), (0, 1.58, .006)], [.052, .047, .05], 12)
make_part("neck.skin", bm, lambda co: {"Neck": 1.0}, lambda co, cen: (((.86, .8, .82) if co.y < 1.47 else WHITE), 1))
bm = bmesh.new()
for s in (-1, 1):
    hx = s * .274
    ellipsoid(bm, (hx, .878, 0), (.024, .046, .042), 12, 8)                     # palm (thin across, the hand hangs at the side)
    for i, fz in enumerate((-.027, -.009, .009, .026)):                          # fingers, front to back
        L = (.05, .056, .053, .044)[i]
        p0 = Vector((hx, .845, fz))
        pts = [p0, p0 + Vector((-s * .004, -L * .55, fz * .08)), p0 + Vector((-s * .016, -L * .95, fz * .1)), p0 + Vector((-s * .03, -L * 1.15, fz * .1))]
        tube(bm, pts, [.0125, .0115, .0105, .006], 7)
    tp = Vector((hx - s * .006, .87, -.035))                                      # thumb, forward and down
    tube(bm, [tp, tp + Vector((-s * .006, -.022, -.016)), tp + Vector((-s * .012, -.044, -.02)), tp + Vector((-s * .014, -.054, -.018))], [.0145, .0125, .011, .006], 7)
make_part("hands.bare", bm, lambda co: {"HandL" if co.x < 0 else "HandR": 1.0}, lambda co, cen: (((.9, .84, .84) if abs(co.x) < .262 else WHITE), 1))


# ---------------------------------------------------------------- hair (main slot = hair)
def hair_shell(keep, r=1.09, extra=None, face=None):
    """a shell over the head; keep(d) trims it, face(d) in 0..1 tucks it inside the head
    (a smooth hairline instead of a jagged cut)"""
    bm = bmesh.new()
    ellipsoid(bm, HEAD_C + Vector((0, .008, .008)), (HR * r, HR * r * 1.01, HR * r * .99), 22, 15)
    if face:
        for v in bm.verts:
            m = face((v.co - HEAD_C) / k)
            v.co = HEAD_C + (v.co - HEAD_C) * (1 - .22 * m)
    remove_faces(bm, lambda c: keep((c - HEAD_C) / k))
    if extra:
        extra(bm)
    return bm


def hair_paint(co, cen):
    # soft strands: lighter on top, darker underneath
    d = (co - HEAD_C) / k
    v = .8 + .2 * max(0, min(1, (d.y + .1) / .25))
    return ((v, v, v), 1)


HU = .175   # head units: keep() tests run on a head of radius .175


def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def lock(bm, th0, ph0, th1, ph1, r0, r1, w, n=6, lift=.05):
    """a lock of hair laid over the head: from (azimuth th0, elevation ph0) to (th1, ph1), at radii r0..r1
    (head radii), w wide at the root tapering to a point; azimuth 0 is the face (-z)"""
    pts, rad = [], []
    for i in range(n):
        t = i / (n - 1)
        th, ph = th0 + (th1 - th0) * t, ph0 + (ph1 - ph0) * t
        r = HR * (r0 + (r1 - r0) * t) * (1 + lift * math.sin(math.pi * t))
        pts.append(HEAD_C + Vector((math.sin(th) * math.cos(ph), math.sin(ph), -math.cos(th) * math.cos(ph))) * r)
        rad.append(w * (1 - .8 * t ** 1.5) + .002)
    tube(bm, pts, rad, 5, flat=.55)


def crown_locks(bm, n=10, r=1.09, low=-.25, spread=(.9, 5.4)):
    """locks from the crown down over the shell, so the hair reads as clumps, not a cap"""
    for i in range(n):
        th = spread[0] + (spread[1] - spread[0]) * i / max(1, n - 1)
        lock(bm, th * .92, 1.25, th, low, r * .96, r * .97, .045, 6, .015)


# bob with a side-swept fringe (Mira's): the face shows through a soft hairline
def bob_face(d):
    fringe = .05 - .035 * max(-.3, d.x / HU)
    return ss(-HU * .2, -HU * .5, d.z) * ss(fringe + .012, fringe - .012, d.y) * ss(HU * .9, HU * .72, abs(d.x))


def bob_keep(d):
    return d.y > -.15 + .05 * max(0, -d.z / HU) and not (d.z < -HU * .6 and d.y < 0)


def bob_locks(bm):
    # the side-swept fringe: locks from the crown across the forehead, rising toward the far side
    for th0, th1, ph1 in ((.55, .18, .3), (.38, .0, .34), (.22, -.2, .4), (.05, -.38, .48), (-.12, -.56, .56)):
        lock(bm, th0, .78, th1, ph1, 1.05, 1.03, .045, 6, .02)
    crown_locks(bm, 11, 1.09, -.55, (1.0, 5.3))
    # the ends turn under at the jaw line, back and sides only
    for i in range(12):
        th = 1.2 + (2 * math.pi - 2.4) * i / 11
        lock(bm, th, -.38, th + .05, -.92, 1.1, 1.03, .036, 6, .03)


make_part("hair.bob", hair_shell(bob_keep, face=bob_face), rigid("Head"), hair_paint, solidify=.02, post=bob_locks)
# bun: tidy hair with a knot on top
make_part("hair.bun", hair_shell(lambda d: d.y > -.06, face=lambda d: ss(-HU * .1, -HU * .45, d.z) * ss(.085, .06, d.y),
          extra=lambda bm: ellipsoid(bm, HEAD_C + Vector((0, .155 * k, .085 * k)), (.08 * k, .07 * k, .075 * k), 12, 8)), rigid("Head"), hair_paint, solidify=.016,
          post=lambda bm: ([lock(bm, th, .3, th * .3, 1.15, 1.08, 1.06, .04, 6, .04) for th in (-.9, -.45, 0, .45, .9)], crown_locks(bm, 8, 1.07, -.1, (1.6, 4.7))))
# short crop
def short_tufts(bm):
    # tufts lifting off the crown, swept forward
    for i in range(13):
        th = -1.3 + 2.6 * i / 12 + (.12 if i % 2 else -.05)
        lock(bm, th * .4 + math.pi, .5 + .25 * (i % 3) / 2, th, .62 + .1 * (i % 2), 1.05, 1.12, .038, 6, .1)


make_part("hair.short", hair_shell(lambda d: d.y > -.03 - .04 * max(0, d.z / HU), r=1.05, face=lambda d: ss(-HU * .05, -HU * .4, d.z) * ss(.095, .07, d.y)), rigid("Head"), hair_paint, solidify=.013, post=short_tufts)
# long: bob plus a fall down the back
def long_fall(bm):
    bob_locks(bm)
    for i in range(9):   # strands down the back
        x = -.13 + .26 * i / 8
        z0 = .11 * k + .05 * math.cos(x * 9)
        tube(bm, [(x * .8, 1.7, z0 - .01), (x, 1.55, z0 + .05), (x * 1.05, 1.42, z0 + .045), (x * 1.08, 1.32, z0 + .02)], [.032, .036, .03, .006], 5, flat=.5)


make_part("hair.long", hair_shell(bob_keep, face=bob_face, extra=lambda bm: ellipsoid(bm, (0, 1.5, .11 * k), (.16, .2, .07), 14, 8)), rigid("Head"), hair_paint, solidify=.017, post=long_fall)


# ---------------------------------------------------------------- hats (main = hat, accent = band)
TIP = Matrix.Rotation(.24, 3, "X")   # hats sit tipped back, so the face shows under the brim
crown_y = HEAD_C.y + HR * .62


def tipped(bm):
    bmesh.ops.rotate(bm, cent=HEAD_C, matrix=TIP, verts=bm.verts)


def untip(c):
    return TIP.inverted() @ (c - HEAD_C) + HEAD_C


# Mira's wide sun hat: soft drooping brim, round crown, a ribbon band
bm = bmesh.new()
hy = crown_y
cr = HR * .98
prof = [(.0, hy + .17), (.09, hy + .165), (cr * .82, hy + .13), (cr * .97, hy + .06), (cr, hy + .01), (cr + .01, hy), (cr + .09, hy - .012), (cr + .16, hy - .036), (cr + .185, hy - .056),
        (cr + .18, hy - .066), (cr + .15, hy - .05), (cr + .08, hy - .026), (cr + .01, hy - .016)]
lathe(bm, prof, 28)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
tipped(bm)
make_part("hat.wide", bm, rigid("Head"), lambda co, cen: (WHITE, 2) if hy + .012 < untip(cen).y < hy + .055 and Vector((untip(cen).x, 0, untip(cen).z)).length < cr + .02 else (((.92, .92, .92) if int(math.atan2(cen.z, cen.x) * 12) % 2 else WHITE), 1))

# woven cone hat (the town's signature)
bm = bmesh.new()
cy = crown_y - .02
lathe(bm, [(0, cy + .2), (.12, cy + .13), (.3, cy + .04), (.45, cy - .02), (.44, cy - .035), (.3, cy + .02), (cr * .95, cy + .05), (cr * .9, cy + .0)], 24)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
tipped(bm)
make_part("hat.cone", bm, rigid("Head"), lambda co, cen: ((.86, .86, .86) if int((untip(co) - Vector((0, cy, 0))).length * 40) % 2 else WHITE, 1))

# beret
bm = bmesh.new()
ellipsoid(bm, HEAD_C + Vector((.02, HR * .78, .01)), (HR * 1.12, .06, HR * 1.08), 18, 8)
ellipsoid(bm, HEAD_C + Vector((.02, HR * .78 + .065, .01)), (.015, .02, .015), 6, 4)
bmesh.ops.rotate(bm, cent=HEAD_C, matrix=Matrix.Rotation(.22, 3, "Z"), verts=bm.verts)
make_part("hat.beret", bm, rigid("Head"), solid(1))

# ---------------------------------------------------------------- tops (main = shirt, accent = vest/trim)
# a shaped torso: a fuller chest, a waist, sloping shoulders; cloth gathers in soft folds below the belt
TORSO = [(.88, .172, .122, 0), (.94, .176, .124, 0), (1.02, .168, .117, 0), (1.1, .172, .12, -.003), (1.2, .19, .128, -.009),
         (1.29, .204, .131, -.008), (1.37, .207, .124, -.002), (1.42, .192, .112, .004), (1.46, .135, .092, .005), (1.49, .068, .062, 0)]
skirt_folds = lambda y, a: 1 + .035 * math.sin(7 * a + .8) * ss(1.0, .88, y)


def cloth_shade(co, base=1.0):
    """light from above: cloth a little darker toward its hem"""
    return base * (.86 + .14 * ss(.2, 1.4, co.y))


def collar(bm, y=1.475, r=.078):
    pts = [(r * math.cos(t), y + .004 * math.cos(t), .9 * r * math.sin(t) + .004) for t in [2 * math.pi * i / 20 for i in range(21)]]
    tube(bm, pts, [.012] * len(pts), 6, cap=False, flat=1.6)


bm = bmesh.new()
loft(bm, TORSO, 24, cap_top=False, wob=skirt_folds)
collar(bm)
# a belt with a buckle (accent)
pts = [(.183 * math.cos(t), .985, .127 * math.sin(t)) for t in [2 * math.pi * i / 24 for i in range(25)]]
tube(bm, pts, [.017] * len(pts), 6, cap=False, flat=.45)
ellipsoid(bm, (0, .985, -.133), (.026, .022, .008), 8, 6, pow_=.4)


def tunic_paint(co, cen):
    if abs(cen.y - .985) < .022 and Vector((cen.x, 0, cen.z)).length > .15:
        return (((.95, .82, .5) if cen.z < -.125 and abs(cen.x) < .03 else (.52, .48, .5)), 2 if not (cen.z < -.125 and abs(cen.x) < .03) else 0)
    v = cloth_shade(co) * (.8 if co.y < .91 else 1)
    return ((v, v, v * 1.02), 1)


make_part("top.tunic", bm, torso_w, tunic_paint)

bm = bmesh.new()
loft(bm, TORSO, 24, cap_top=False, wob=skirt_folds)
collar(bm)


def vest_paint(co, cen):
    shirt = (abs(cen.x) < .05 + .03 * ss(1.2, 1.42, cen.y) and cen.z < 0) or cen.y > 1.42
    v = cloth_shade(co)
    if shirt:
        return ((v, v, v), 1)
    edge = abs(abs(cen.x) - (.05 + .03 * ss(1.2, 1.42, cen.y))) < .012 and cen.z < 0
    return (((v * 1.12, v * 1.08, v) if edge else (v, v, v)), 2)


def vest_buttons(bm):
    for y in (1.02, 1.1, 1.18, 1.26):
        ellipsoid(bm, (-.058 - .02 * ss(1.0, 1.3, y), y, -.13 - .008 * ss(1.0, 1.25, y)), (.009, .009, .005), 6, 4)


make_part("top.vest", bm, torso_w, lambda co, cen: (((1, .82, .45), 0) if co.y < 1.3 and co.z < -.127 and co.x < -.045 and abs(co.x) < .09 and min(abs(co.y - y) for y in (1.02, 1.1, 1.18, 1.26)) < .012 else vest_paint(co, cen)), post=vest_buttons)
# a wrapped shawl around the shoulders (main = shawl): a thick folded roll, a knot, two tails
bm = bmesh.new()
pts = [(.172 * math.cos(a), 1.41 - .03 * math.cos(a) ** 2, .127 * math.sin(a)) for a in [2 * math.pi * k / 24 for k in range(25)]]
tube(bm, pts, [.05] * len(pts), 10, cap=False, wob=lambda i, a: 1 + .12 * math.sin(3 * a + i * .9))
ellipsoid(bm, (.0, 1.33, -.13), (.055, .065, .035), 10, 8)  # the knot
for s_ in (-1, 1):
    tube(bm, [(s_ * .02, 1.31, -.14), (s_ * .045, 1.22, -.15), (s_ * .05, 1.13, -.148)], [.03, .034, .022], 8, flat=.4)
make_part("shawl.wrap", bm, rigid("Chest"), lambda co, cen: ((cloth_shade(co, .97),) * 3, 1))

# sleeves (main = sleeve) with flared cuffs (accent); cloth bunches at the elbow
SLEEVE_Y = [1.45, 1.4, 1.3, 1.2, 1.15, 1.08, 1.0, .955, .935, .922]
SLEEVE_R = [.072, .07, .064, .057, .056, .052, .049, .05, .06, .054]


def sleeve_path(s_):
    return [(s_ * (.19 + .085 * (1.45 - y) / .53), y, .012 * math.sin((1.45 - y) / .53 * math.pi)) for y in SLEEVE_Y]


bm = bmesh.new()
for s_ in (-1, 1):
    tube(bm, sleeve_path(s_), SLEEVE_R, 12, wob=lambda i, a: 1 + (.09 * max(0, math.sin(2 * a + i * 1.9)) if 3 <= i <= 5 else 0) + (.05 * math.sin(5 * a) if i >= 7 else 0))
make_part("arms.sleeve", bm, lambda co: (lambda sd: {f"UpperArm{sd}": 1 - smooth_step(1.12, 1.2, -co.y + 2.32), f"LowerArm{sd}": smooth_step(1.12, 1.2, -co.y + 2.32)})("L" if co.x < 0 else "R"),
          lambda co, cen: ((WHITE, 2) if cen.y < .965 else ((cloth_shade(co),) * 3, 1)))
bm = bmesh.new()
for s_ in (-1, 1):
    vs = ellipsoid(bm, (s_ * .205, 1.42, 0), (.085, .07, .08), 14, 10)  # puffed shoulders, gathered in pleats
    for v in vs:
        a_ = math.atan2(v.co.z, v.co.x - s_ * .205)
        v.co = Vector((s_ * .205, 1.42, 0)) + (v.co - Vector((s_ * .205, 1.42, 0))) * (1 + .07 * math.sin(8 * a_))
make_part("arms.puff", bm, lambda co: {"UpperArmL" if co.x < 0 else "UpperArmR": 1.0}, lambda co, cen: ((cloth_shade(co, .98),) * 3, 1))

# ---------------------------------------------------------------- lower body
coat_folds = lambda y, a: 1 + (.045 * math.sin(8 * a + .4) + .02 * math.sin(13 * a + 1.1)) * ss(.85, .12, y)
bm = bmesh.new()
loft(bm, [(.1, .34, .27, 0), (.2, .325, .258, 0), (.35, .3, .24, 0), (.52, .27, .21, 0), (.7, .24, .18, 0), (.85, .21, .152, 0), (.95, .2, .14, 0), (1.02, .19, .135, 0)], 28,
     cap_top=False, cap_bottom=False, sq=.9, wob=coat_folds)
make_part("lower.coat", bm, hem_w(.82), lambda co, cen: (((.74, .74, .76) if co.y < .15 else (.82, .82, .84) if abs(co.x) < .012 and co.z < 0 else (cloth_shade(co),) * 3), 1), solidify=.012)
skirt_wob = lambda y, a: 1 + (.06 * math.sin(9 * a + .6) + .02 * math.sin(14 * a)) * ss(.9, .46, y)
bm = bmesh.new()
loft(bm, [(.46, .31, .26, 0), (.53, .29, .24, 0), (.62, .265, .215, 0), (.72, .235, .185, 0), (.82, .207, .158, 0), (.9, .19, .138, 0), (.97, .185, .13, 0)], 28,
     cap_top=False, cap_bottom=False, sq=.9, wob=skirt_wob)
pts = [(.188 * math.cos(t), .95, .133 * math.sin(t)) for t in [2 * math.pi * i / 24 for i in range(25)]]
tube(bm, pts, [.016] * len(pts), 6, cap=False, flat=.5)     # waistband (accent)
make_part("lower.skirt", bm, hem_w(.85), lambda co, cen: (((WHITE if co.y > .5 else (.9, .9, .9)), 2) if co.y < .52 or cen.y > .935 else ((cloth_shade(co),) * 3, 1)), solidify=.012)
# trousers: a knee, a little taper, folds gathering over the boot
LEG_Y = [.95, .85, .72, .6, .52, .45, .35, .26, .19, .14]
LEG_R = [.088, .085, .075, .066, .064, .061, .057, .055, .058, .056]
bm = bmesh.new()
for s_ in (-1, 1):
    tube(bm, [(s_ * (.1 + .02 * (.95 - y)), y, .012 * math.sin((.95 - y) * 3.6) - .008 * math.exp(-((y - .52) / .05) ** 2)) for y in LEG_Y], LEG_R, 12,
         wob=lambda i, a: 1 + (.07 * math.sin(3 * a + i * 2.1) if i >= 7 else 0) + (.04 * max(0, math.sin(2 * a)) if i == 4 else 0))
legw = lambda co: (lambda sd: {f"UpperLeg{sd}": smooth_step(.44, .56, co.y), f"LowerLeg{sd}": 1 - smooth_step(.44, .56, co.y)})("L" if co.x < 0 else "R")
make_part("legs.trousers", bm, legw, lambda co, cen: ((cloth_shade(co, .97),) * 3, 1))
bm = bmesh.new()
for s_ in (-1, 1):
    tube(bm, [(s_ * (.095 + .025 * (.9 - y) / .77), y, .01 * math.sin((.9 - y) * 3.6)) for y in (.9, .8, .7, .6, .52, .45, .35, .25, .13)], [.06, .058, .053, .048, .046, .047, .045, .041, .04], 12)
make_part("legs.stockings", bm, legw, lambda co, cen: ((cloth_shade(co),) * 3, 1))
# boots: a toe, a sole and heel (darker), a turned-down cuff at the top
bm = bmesh.new()
for s_ in (-1, 1):
    x = s_ * .12
    ellipsoid(bm, (x, .07, -.05), (.062, .062, .118), 16, 10, pow_=.75)                 # foot
    ellipsoid(bm, (x, .018, -.045), (.066, .02, .124), 16, 6, pow_=.4)                  # sole
    ellipsoid(bm, (x, .03, .055), (.05, .03, .035), 10, 6, pow_=.5)                     # heel
    tube(bm, [(x, .09, .005), (x, .17, 0), (x, .225, 0)], [.06, .056, .058], 14)       # shaft
    tube(bm, [(x, .21, 0), (x, .245, 0)], [.068, .066], 14)                            # cuff


def boot_paint(co, cen):
    if cen.y < .034:
        return ((.42, .4, .42), 1)
    if cen.y > .205:
        return ((1.08, 1.06, 1.02), 1)
    toe = ss(-.08, -.15, cen.z)
    v = .88 + .14 * toe     # polished toe catches the light
    return ((v, v, v), 1)


make_part("shoes.boot", bm, lambda co: {"FootL" if co.x < 0 else "FootR": 1.0}, boot_paint)

# ---------------------------------------------------------------- accessories
# satchel on the right hip, strap over the left shoulder (main = leather, accent = buckle)
bm = bmesh.new()
ellipsoid(bm, (.235, .93, -.02), (.05, .1, .12), 10, 8, pow_=.6)
make_part("bag.satchel", bm, rigid("Hips"), lambda co, cen: ((WHITE, 2) if cen.x > .28 and abs(cen.y - .95) < .03 else (WHITE, 1)))
bm = bmesh.new()
strap = [(.22, 1.02, -.04), (.1, 1.18, -.15), (-.06, 1.34, -.14), (-.17, 1.45, -.02), (-.1, 1.38, .12), (.06, 1.2, .13), (.2, 1.02, .05)]
tube(bm, strap, [.012] * len(strap), 4, cap=False, flat=2.4)
make_part("bag.strap", bm, torso_w, solid(1))
# an apron (main = apron)
bm = bmesh.new()
loft(bm, [(.35, .2, .02, -.29), (.6, .19, .02, -.21), (.95, .17, .02, -.15)], 8, sq=.4)
make_part("lower.apron", bm, hem_w(.85), solid(1))

# ---------------------------------------------------------------- painted occlusion
# Bake each part's own ambient occlusion (Cycles) into its vertex colour: folds, the underside of a
# brim, the roots of hair locks and the inside of a collar go a cool violet, as a painter shades them
# (the same violet as the game's contact shadow). Parts are baked alone, so any combination works.
def bake_occlusion(strength=.6, tint=(.66, .63, .8), dist=.1, samples=96):
    sc = bpy.context.scene
    engine = sc.render.engine
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    if not sc.world:
        sc.world = bpy.data.worlds.get("KitWorld") or bpy.data.worlds.new("KitWorld")
    sc.world.light_settings.distance = dist
    meshes = [o for o in col.objects if o.type == "MESH"]
    for o in meshes:
        o.hide_render = True
    for o in meshes:
        if o.name.startswith("face."):
            continue
        me = o.data
        ao = me.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
        me.color_attributes.active_color = ao
        o.hide_render = False
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        o.hide_render = True
        bm = bmesh.new()
        bm.from_mesh(me)
        cl, al = bm.loops.layers.color["Col"], bm.loops.layers.float_color["AO"]
        # per-corner bakes are noisy: average per vertex, then twice over neighbours, so the shade
        # is soft paint, not a patchwork of faces
        ao_v = {}
        for v in bm.verts:
            ls = list(v.link_loops)
            ao_v[v] = sum(min(1.0, l[al][0]) for l in ls) / max(1, len(ls))
        for _ in range(2):
            ao_v = {v: .5 * a_ + .5 * (sum(ao_v[e.other_vert(v)] for e in v.link_edges) / max(1, len(v.link_edges))) for v, a_ in ao_v.items()}
        for f in bm.faces:
            for l in f.loops:
                a = 1 - strength * (1 - ao_v[l.vert] ** .8)
                c = l[cl]
                l[cl] = (c[0] * (tint[0] + (1 - tint[0]) * a), c[1] * (tint[1] + (1 - tint[1]) * a), c[2] * (tint[2] + (1 - tint[2]) * a), 1)
        bm.to_mesh(me)
        bm.free()
        me.color_attributes.remove(me.color_attributes["AO"])
        me.color_attributes.active_color = me.color_attributes["Col"]
    for o in meshes:
        o.hide_render = False
    sc.render.engine = engine


if globals().get("BAKE", True):
    bake_occlusion()

tris = 0
for o in col.objects:
    if o.type == "MESH":
        o.data.calc_loop_triangles()
        tris += len(o.data.loop_triangles)
print("body kit parts", len([o for o in col.objects if o.type == "MESH"]), "tris", tris)

if OUT:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_active_scene=True, use_active_collection=True,
                              export_apply=True, export_yup=True, export_extras=True, export_materials="EXPORT", export_skins=True,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    print("exported", OUT, os.path.getsize(OUT))
