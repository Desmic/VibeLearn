"""Chime Isle's bell tower (Stop 3), built from parameters (8 Nov 2026; Blender 4.2+ / 5.x).

A stone plinth with a lit vault (a plank door with a brass lock wheel, a glowing bell window above it),
four posts rising through three tiers of bells hung from timber bars, and a swept purple roof with a
glowing finial. Painted in vertex colours (warm light above, cool shade and moss below).
Inspired by the craft of painted feature animation, not copied from any.

The game moves three kinds of part, each an empty at its pivot with the meshes as children:
  chime-bell-0..5   a bell, origin = where it hangs (the game swings it about Z, 1 / 2 / 3 bells per tier)
  chime-door        the vault door, origin = its centre (0, .77, 1.12); the game slides it down; the lock is its child
  chime-lock        the brass wheel, origin = its centre; the game spins it about Z
Fixed meshes: Stone, Brass, Glow (lit: emissive), Wood.  Origin = ground centre, the door faces +Z.
Run inside Blender:
  import runpy; runpy.run_path(r".../build_chime_tower.py", init_globals={"OUT": r".../public/props/chime-tower.glb"})
"""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix

P = dict(tiers=3, W=1.9, H=6.4,
         stone=(.93, .86, .74), stone_warm=(.97, .83, .66), stone_cool=(.78, .76, .84), stone_dark=(.6, .55, .6),
         moss=(.42, .55, .36), roof=(.5, .42, .72), roof_hi=(.74, .64, .92), roof_lo=(.3, .25, .5),
         brass=(.86, .6, .27), brass_hi=(1.0, .86, .52), brass_lo=(.42, .27, .16),
         wood=(.52, .34, .21), wood_hi=(.68, .46, .29), wood_lo=(.3, .2, .14),
         glow=(1.0, .84, .5), glow_emit=(1.0, .68, .28))
P.update(globals().get("PARAMS", {}))
OUT = globals().get("OUT")
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
rng = random.Random(41)
W, H, TIERS = P["W"], P["H"], P["tiers"]


def fresh_scene(name):
    old = bpy.data.scenes.get(name)
    if old:
        for o in list(old.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.scenes.remove(old)
    scene = bpy.data.scenes.new(name)
    bpy.context.window.scene = scene
    col = bpy.data.collections.new(name)
    scene.collection.children.link(col)
    bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children[col.name]
    return col


def material(name, emissive=None, strength=1.0, rough=.85, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    a = nt.nodes.new("ShaderNodeVertexColor")
    a.layer_name = "Col"
    nt.links.new(a.outputs["Color"], bsdf.inputs["Base Color"])
    if emissive:
        bsdf.inputs["Emission Color"].default_value = (*emissive, 1)
        bsdf.inputs["Emission Strength"].default_value = strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m


def merge(bm, other):
    me = bpy.data.meshes.new("tmp")
    other.to_mesh(me)
    other.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)


def box(bm, c, size, rot=0.0, axis="Z", bevel=.03, segs=1):
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1)
    bmesh.ops.scale(tmp, vec=size, verts=tmp.verts)
    if bevel:
        bmesh.ops.bevel(tmp, geom=tmp.verts[:] + tmp.edges[:], offset=bevel, segments=segs, affect="EDGES", profile=.5)
    if rot:
        bmesh.ops.rotate(tmp, cent=(0, 0, 0), matrix=Matrix.Rotation(rot, 3, axis), verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=Vector(c), verts=tmp.verts)
    merge(bm, tmp)


def ball(bm, c, r, sub=1):
    g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    bmesh.ops.translate(bm, vec=Vector(c), verts=g["verts"])


def tube(bm, pts, radii, segs=8, cap=True):
    pts = [Vector(p) for p in pts]
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = d.cross(Vector((0, 0, 1)))
        if a.length < 1e-3:
            a = d.cross(Vector((1, 0, 0)))
        a.normalize()
        b = d.cross(a).normalized()
        r = radii[i] if isinstance(radii, (list, tuple)) else radii
        rings.append([bm.verts.new(p + (a * math.cos(2 * math.pi * k / segs) + b * math.sin(2 * math.pi * k / segs)) * r) for k in range(segs)])
    for i in range(len(rings) - 1):
        for k in range(segs):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % segs], rings[i + 1][(k + 1) % segs], rings[i + 1][k]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])


def lathe(bm, prof, segs=12, c=(0, 0, 0), start=0.0, close=False):
    """a surface of revolution about the vertical axis; prof = [(radius, y)...]; radius 0 = one vertex"""
    rings = []
    for r, y in prof:
        if r < 1e-6:
            rings.append([bm.verts.new((c[0], c[1] + y, c[2]))])
        else:
            rings.append([bm.verts.new((c[0] + r * math.cos(start + 2 * math.pi * k / segs), c[1] + y,
                                        c[2] + r * math.sin(start + 2 * math.pi * k / segs))) for k in range(segs)])
    pairs = list(zip(rings[:-1], rings[1:]))
    if close:
        pairs.append((rings[-1], rings[0]))
    for a, b in pairs:
        for k in range(segs):
            k2 = (k + 1) % segs
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                bm.faces.new((a[0], b[k2], b[k]))
            elif len(b) == 1:
                bm.faces.new((a[k], a[k2], b[0]))
            else:
                bm.faces.new((a[k], a[k2], b[k2], b[k]))


def rot_for(face):
    return {"+z": 0.0, "-z": math.pi, "+x": math.pi / 2, "-x": -math.pi / 2}[face]


def gem(bm, c, w, h, depth, face="+z"):
    """a diamond of glass set flush into a wall; `face` is the wall's outward direction"""
    tmp = bmesh.new()
    pts = [(0, h, 0), (w, 0, 0), (0, -h, 0), (-w, 0, 0)]
    back = [tmp.verts.new(p) for p in pts]
    front = [tmp.verts.new((p[0] * .7, p[1] * .7, depth)) for p in pts]
    tip = tmp.verts.new((0, 0, depth * 1.6))
    for i in range(4):
        j = (i + 1) % 4
        tmp.faces.new((back[i], back[j], front[j], front[i]))
        tmp.faces.new((front[i], front[j], tip))
    bmesh.ops.rotate(tmp, cent=(0, 0, 0), matrix=Matrix.Rotation(rot_for(face), 3, "Y"), verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=Vector(c), verts=tmp.verts)
    merge(bm, tmp)


def setting(bm, c, r, face="+z"):
    """a thin brass ring round a gem"""
    pts = [Vector((math.cos(a) * r * .8, math.sin(a) * r * 1.3, .004)) for a in [i * math.pi / 8 for i in range(17)]]
    m = Matrix.Rotation(rot_for(face), 3, "Y")
    tube(bm, [Vector(c) + m @ p for p in pts], .011, 5, cap=False)


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def finish(col, name, bm, mat, paint, pivot=(0, 0, 0), parent=None, smooth=False):
    """a mesh object; vertices stored relative to `pivot` (game coordinates), the object placed there"""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    lay = bm.loops.layers.color.new("Col")
    for f in bm.faces:
        c = f.calc_center_median()
        for l in f.loops:
            l[lay] = (*paint(l.vert.co, c, f), 1)
    bmesh.ops.translate(bm, vec=-Vector(pivot), verts=bm.verts)
    bmesh.ops.transform(bm, matrix=TO_BLENDER, verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    o = bpy.data.objects.new(name, me)
    col.objects.link(o)
    if parent is not None:
        o.parent = parent
    else:
        o.location = TO_BLENDER @ Vector(pivot)
    return o


def empty(col, name, pivot, parent=None, parent_pivot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    col.objects.link(e)
    e.empty_display_type = "PLAIN_AXES"
    e.empty_display_size = .1
    if parent is not None:
        e.parent = parent
        e.location = TO_BLENDER @ (Vector(pivot) - Vector(parent_pivot))
    else:
        e.location = TO_BLENDER @ Vector(pivot)
    return e


def tris_of(col):
    n = 0
    for o in col.objects:
        if o.type == "MESH":
            o.data.calc_loop_triangles()
            n += len(o.data.loop_triangles)
    return n


# ---------------------------------------------------------------- paints
def stone_paint(co, cen, f):
    if co.y > H + .0:                                           # the swept roof
        t = min(1, max(0, (co.y - H) / 1.9))
        c = mix(P["roof_lo"], P["roof"], .4 + .6 * t)
        if f.normal.y > .35:
            c = mix(c, P["roof_hi"], .35 * (1 - t) + .15)
        return c
    h = hash((round(cen.x * 3), round(cen.y * 3), round(cen.z * 3))) % 1000 / 1000
    base = mix(P["stone"], P["stone_warm"], h) if h > .35 else mix(P["stone"], P["stone_cool"], h * 2)
    t = min(1, max(0, co.y / 5.5))
    c = mix(mix(P["stone_dark"], base, .55), base, .5 + .5 * t)
    if f.normal.y > .6:
        c = mix(c, (1.0, .95, .84), .25)
    elif f.normal.y < -.5:
        c = mix(c, P["stone_cool"], .45)
    n = f.normal
    if .15 < abs(n.x) < .95 and .15 < max(abs(n.y), abs(n.z)) < .95:
        c = mix(c, (1.0, .96, .88), .3)
    if co.y < .5:
        c = mix(c, P["moss"], .35 * (1 - co.y / .5))             # damp moss at the foot
    return c


def brass_paint(co, cen, f):
    up = f.normal.y
    return mix(P["brass"], P["brass_hi"], max(0, up) * .8) if up >= 0 else mix(P["brass"], P["brass_lo"], -up * .7)


def wood_paint(co, cen, f):
    h = hash((round(cen.x * 4), round(cen.z * 4), round(cen.y * 2))) % 1000 / 1000
    c = mix(P["wood"], P["wood_hi"], h * .6)
    if f.normal.y < -.5:
        c = mix(c, P["wood_lo"], .5)
    if f.normal.y > .5:
        c = mix(c, P["wood_hi"], .3)
    return c


M_STONE = material("ChimeStone", rough=.9)
M_BRASS = material("ChimeBrass", rough=.42, metal=.6)
M_GLOW = material("ChimeGlow", emissive=P["glow_emit"], strength=2.2, rough=.25)
M_WOOD = material("ChimeWood", rough=.8)

# ================================================================ build
col = fresh_scene("Prop_chime_tower")
stone, brass, glow, wood = bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new()

# --- steps and plinth (the vault is a recess in the face; the door and its lock are separate)
box(stone, (0, .08, 0), (3.0, .16, 3.0), bevel=.035)
box(stone, (0, .24, 0), (2.62, .16, 2.62), bevel=.035)
DY0, DY1, FACE = .32, 1.345, 1.1                                  # vault floor, vault top, wall face
for x in (-.8, .8):
    box(stone, (x, (DY0 + 2.2) / 2, 0), (.6, 2.2 - DY0, 2.2), bevel=.03, segs=2)
box(stone, (0, (DY1 + 2.2) / 2, 0), (1.0, 2.2 - DY1, 2.2), bevel=.03, segs=2)
box(stone, (0, (DY0 + DY1) / 2, -.125), (1.0, DY1 - DY0, 1.95), bevel=.03, segs=2)
# corner buttresses with brass caps, then the cornice
for sx in (-1, 1):
    for sz in (-1, 1):
        box(stone, (sx * 1.1, 1.27, sz * 1.1), (.32, 1.9, .32), bevel=.045, segs=2)
        box(brass, (sx * 1.1, 2.23, sz * 1.1), (.38, .05, .38), bevel=.012)
        box(brass, (sx * 1.1, .36, sz * 1.1), (.38, .05, .38), bevel=.012)
box(brass, (0, 1.2, 0), (2.24, .04, 2.24), bevel=.01)               # a brass belt round the plinth
box(stone, (0, 2.29, 0), (2.5, .16, 2.5), bevel=.04, segs=2)
box(brass, (0, 2.19, 0), (2.34, .04, 2.34), bevel=.01)
DECK = 2.37
box(stone, (0, DECK - .04, 0), (2.3, .08, 2.3), bevel=.02)

# --- the vault: jamb trim, a glowing window with a bell above it, and the lit chamber behind the door
for x in (-.53, .53):
    box(brass, (x, (DY0 + DY1) / 2, FACE + .01), (.05, DY1 - DY0, .045), bevel=.01)
box(brass, (0, DY1 + .025, FACE + .01), (1.12, .05, .045), bevel=.01)
nv, r0, r1 = 9, .47, .67
for i in range(nv):
    a0, a1 = math.pi * i / nv, math.pi * (i + 1) / nv
    key = i == nv // 2
    rr1 = r1 + (.07 if key else 0)
    vb = bmesh.new()
    for a in (a0 + .015, a1 - .015):
        for r in (r0, rr1):
            for z in (FACE - .04, FACE + (.1 if key else .075)):
                vb.verts.new((math.cos(a) * r, DY1 + .06 + math.sin(a) * r, z))
    bmesh.ops.convex_hull(vb, input=vb.verts)
    bmesh.ops.bevel(vb, geom=vb.edges[:], offset=.015, segments=1, affect="EDGES", profile=.5)
    merge(stone, vb)
win = bmesh.new()
for k in range(0, 25):
    a = math.pi * k / 24
    for z in (FACE - .01, FACE + .018):
        win.verts.new((math.cos(a) * (r0 - .02), DY1 + .06 + math.sin(a) * (r0 - .02), z))
win.verts.new((0, DY1 + .06, FACE - .01))
win.verts.new((0, DY1 + .06, FACE + .018))
bmesh.ops.convex_hull(win, input=win.verts)
merge(glow, win)
bell_prof = [(0, 0), (.1, -.01), (.22, -.07), (.3, -.2), (.36, -.42), (.44, -.7), (.58, -.98), (.76, -1.14), (.9, -1.22),
             (.93, -1.27), (.86, -1.28), (.82, -1.24), (.7, -1.12), (.5, -.9), (.34, -.55), (.2, -.25), (.1, -.1), (0, -.08)]
bb = bmesh.new()                                                    # a brass bell silhouette on the glass
lathe(bb, [(r * .3, y * .3) for r, y in bell_prof], 10, c=(0, DY1 + .06 + .33, FACE + .03))
bmesh.ops.scale(bb, vec=(1, 1, .3), verts=bb.verts, space=Matrix.Translation(-Vector((0, 0, FACE + .03))))
merge(brass, bb)
chamber = bmesh.new()
box(chamber, (0, .86, .87), (.78, .86, .03), bevel=0)
merge(glow, chamber)
# runes: three on each side of the door, three on each of the other faces
for x in (-.82, .82):
    for y in (.75, 1.15, 1.55):
        gem(glow, (x, y, FACE), .06, .11, .03, "+z")
        setting(brass, (x, y, FACE + .003), .1, "+z")
for sx in (-1, 1):
    for y in (.75, 1.15, 1.55):
        gem(glow, (sx * FACE, y, 0), .06, .11, .03, "+x" if sx > 0 else "-x")
        setting(brass, (sx * FACE + sx * .003, y, 0), .1, "+x" if sx > 0 else "-x")
for x in (-.5, 0, .5):
    gem(glow, (x, 1.15, -FACE), .06, .11, .03, "-z")
    setting(brass, (x, 1.15, -FACE - .003), .1, "-z")

# --- the open frame: four posts, timber bars at each tier, a brass top ring
PX = W / 2 * .8
HP = H - .03 - DECK
post_prof = [(0, 0), (.17, 0), (.17, .1), (.12, .17), (.098, .3), (.088, HP - .45), (.1, HP - .3), (.14, HP - .2),
             (.17, HP - .12), (.17, HP - .02), (0, HP - .02)]


def tier_y(i):
    return 3.0 + i * (H - 3.4) / TIERS


for sx in (-1, 1):
    for sz in (-1, 1):
        lathe(stone, post_prof, 8, c=(sx * PX, DECK, sz * PX), start=math.pi / 8)
        for i in range(TIERS):
            by = tier_y(i) + .55
            lathe(brass, [(.118, -.03), (.118, .03)], 8, c=(sx * PX, by, sz * PX), start=math.pi / 8)
            box(brass, (sx * PX, by, sz * PX), (.25, .04, .25), bevel=.01)
for i in range(TIERS):
    by = tier_y(i) + .55
    for s in (-1, 1):
        box(wood, (0, by, s * PX), (W * .8 * 2 * .5 + .05 + .6, .1, .11), bevel=.02)
        box(wood, (s * PX, by, 0), (.11, .1, W * .8 * 2 * .5 + .05 + .6), bevel=.02)
    box(wood, (0, by + .01, 0), (PX * 2 + .1, .11, .13), bevel=.02)    # the bar the bells hang from
    for sx in (-1, 1):                                                  # corbels under each bar end
        box(wood, (sx * (PX - .16), by - .13, 0), (.2, .07, .11), rot=sx * .8, axis="Z", bevel=.012)
RING_X = PX * 2 + .25
for s in (-1, 1):
    box(brass, (0, H, s * PX), (RING_X, .08, .12), bevel=.02)
    box(brass, (s * PX, H, 0), (.12, .08, RING_X), bevel=.02)

# --- the swept roof, with a brass rib down each corner, and the finial
RY = H + .04
roof_prof = [(1.5, -.04), (1.64, -.04), (1.67, .04), (1.55, .12), (1.2, .32), (.8, .62), (.5, .97), (.28, 1.37), (.1, 1.77), (0, 1.92),
             (.09, 1.72), (.26, 1.32), (.46, .93), (.76, .57), (1.15, .26), (1.46, .02)]
lathe(stone, [(r, y + RY) for r, y in roof_prof], 4, start=math.pi / 4, close=True)
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2
    pts = [(math.cos(a) * r, RY + y + .025, math.sin(a) * r) for r, y in roof_prof[2:9]]
    tube(brass, pts, .03, 5)
    ball(brass, (math.cos(a) * 1.67, RY + .05, math.sin(a) * 1.67), .06)
fin_prof = [(0, 0), (.08, 0), (.08, .06), (.05, .14), (.035, .42), (.07, .48), (.05, .55), (0, .55)]
lathe(brass, fin_prof, 10, c=(0, RY + 1.9, 0))
ball(glow, (0, RY + 1.9 + .7, 0), .14, 2)
for k in range(5):
    a = k * 2 * math.pi / 5
    tube(brass, [(0, RY + 2.42, 0), (math.cos(a) * .1, RY + 2.5, math.sin(a) * .1), (math.cos(a) * .12, RY + 2.64, math.sin(a) * .12)], [.016, .013, .006], 4)

finish(col, "Stone", stone, M_STONE, stone_paint)
finish(col, "Brass", brass, M_BRASS, brass_paint, smooth=True)
finish(col, "Glow", glow, M_GLOW, lambda co, cen, f: P["glow"], smooth=True)
finish(col, "Wood", wood, M_WOOD, wood_paint)

# --- the vault door (an empty with the planks and straps as children) and its lock wheel
DOOR_AT = (0, .77, 1.12)
door = empty(col, "chime-door", DOOR_AT)
dw, db = bmesh.new(), bmesh.new()
for k in range(5):
    box(dw, (DOOR_AT[0] + (k - 2) * .2, DOOR_AT[1], DOOR_AT[2]), (.185, 1.15, .06), bevel=.012)
for y in (-.36, .36):
    box(db, (DOOR_AT[0], DOOR_AT[1] + y, DOOR_AT[2] + .03), (1.0, .075, .03), bevel=.01)
    for k in range(5):
        ball(db, (DOOR_AT[0] + (k - 2) * .2, DOOR_AT[1] + y, DOOR_AT[2] + .05), .022)
finish(col, "DoorWood", dw, M_WOOD, wood_paint, pivot=DOOR_AT, parent=door)
finish(col, "DoorBrass", db, M_BRASS, brass_paint, pivot=DOOR_AT, parent=door, smooth=True)

LOCK_AT = (0, 1.0, 1.18)
lock = empty(col, "chime-lock", LOCK_AT, parent=door, parent_pivot=DOOR_AT)
lb, lg = bmesh.new(), bmesh.new()
cz = LOCK_AT[2]
circ = [(LOCK_AT[0] + math.cos(a) * .22, LOCK_AT[1] + math.sin(a) * .22, cz) for a in [i * math.pi / 12 for i in range(25)]]
tube(lb, circ, .045, 8, cap=False)
for k in range(8):
    a = k * math.pi / 4
    box(lb, (LOCK_AT[0] + math.cos(a) * .125, LOCK_AT[1] + math.sin(a) * .125, cz), (.25, .035, .035), rot=a, axis="Z", bevel=.008)
    ball(lb, (LOCK_AT[0] + math.cos(a) * .285, LOCK_AT[1] + math.sin(a) * .285, cz), .045)
plate = bmesh.new()                                              # a backplate on the door, facing +Z
lathe(plate, [(0, 0), (.3, 0), (.3, .03), (0, .03)], 24)
bmesh.ops.rotate(plate, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"), verts=plate.verts)
bmesh.ops.translate(plate, vec=(LOCK_AT[0], LOCK_AT[1], cz - .045), verts=plate.verts)
merge(lb, plate)
ball(lg, (LOCK_AT[0], LOCK_AT[1], cz + .03), .075, 2)
finish(col, "LockBrass", lb, M_BRASS, brass_paint, pivot=LOCK_AT, parent=lock, smooth=True)
finish(col, "LockGlow", lg, M_GLOW, lambda co, cen, f: P["glow"], pivot=LOCK_AT, parent=lock, smooth=True)

# --- the bells: one big one low, two above, three at the top (the game swings chime-bell-<i> about Z)
bi = 0
for i in range(TIERS):
    n = 1 if i == 0 else 2 if i == 1 else 3
    size = .5 - i * .1
    for k in range(n):
        piv = ((k - (n - 1) / 2) * W * .34, tier_y(i) + .5, 0)
        e = empty(col, "chime-bell-%d" % bi, piv)
        b = bmesh.new()
        lathe(b, [(r * size, y * size) for r, y in bell_prof], 14, c=piv)
        box(b, (piv[0], piv[1] + .05, piv[2]), (.16 * size * 2, .1, .12), bevel=.015)
        tube(b, [(piv[0], piv[1] - .1 * size, piv[2]), (piv[0], piv[1] - 1.0 * size, piv[2])], .02, 5)
        ball(b, (piv[0], piv[1] - 1.12 * size, piv[2]), .11 * size, 1)

        def bell_paint(co, cen, f, size=size):
            y = -co.y / size
            if math.hypot(co.x, co.z) < .16 * size * 1.2 and .12 < y < 1.25:
                return (.3, .24, .22)                               # the clapper
            c = brass_paint(co, cen, f)
            if .93 < y < 1.0 or .52 < y < .58 or 1.17 < y < 1.2:
                c = mix(c, P["brass_lo"], .4)                       # cast bands
            return c
        finish(col, "Bell%d" % bi, b, M_BRASS, bell_paint, pivot=piv, parent=e, smooth=True)
        bi += 1

print("chime tower tris", tris_of(col))
if OUT:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_active_scene=True, use_active_collection=True,
                              export_apply=True, export_yup=True, export_extras=True, export_materials="EXPORT",
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    print("exported", OUT, os.path.getsize(OUT))
