"""Loom Isle's Word Loom, second edition (8 Nov 2026; Blender 4.2+ / 5.x), built from parameters.

The first edition (build_island_props.py) is a plain weaver's loom. This one is the same loom made precious:
carved posts with brass collars and capped finials, a brass-trimmed beater, warp threads that carry beads of
light (the words travelling), a woven band of patterned pieces on the cloth beam, a shuttle and spools, and a
brass rail of six sockets whose slots glow violet, each under a small gem keystone.
Painted in vertex colours (warm light above, cool shade below). Inspired by the craft of painted feature
animation, not copied from any.

Parts (the game finds them by name): Wood, Threads (double-sided), Band (double-sided), Brass,
Slots (violet glow), Glow (lit beads and gems). Origin = ground centre; the cloth faces +Z, the weaver's
bench is at -Z. Same footprint and slot positions as the first edition.
Run inside Blender:
  import runpy; runpy.run_path(r".../build_word_loom.py", init_globals={"OUT": r".../public/props/word-loom.glb"})
"""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix

P = dict(loom_w=2.6, loom_h=2.3, slots=6,
         wood=(.5, .35, .26), wood_dark=(.32, .22, .17), wood_light=(.68, .5, .35),
         thread=(.96, .92, .84), brass=(.86, .62, .3), brass_hi=(1.0, .86, .52), brass_lo=(.42, .27, .16),
         slot=(.3, .24, .42), slot_emit=(.69, .48, 1.0), glow=(.82, .7, 1.0), glow_emit=(.7, .5, 1.0),
         band=((.91, .44, .44), (.94, .75, .35), (.44, .72, .91), (.69, .48, 1.0), (.49, .79, .54), (.95, .6, .75)))
P.update(globals().get("PARAMS", {}))
OUT = globals().get("OUT")
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
rng = random.Random(53)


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


def wood_paint(co, cen, f):
    h = hash((round(cen.x * 4), round(cen.z * 4), round(cen.y * 3))) % 1000 / 1000
    c = mix(P["wood"], P["wood_light"], h * .5)
    t = min(1, max(0, co.y / 2.4))
    c = mix(mix(P["wood_dark"], c, .6), c, .4 + .6 * t)
    if f.normal.y > .6:
        c = mix(c, (1.0, .9, .74), .3)
    elif f.normal.y < -.5:
        c = mix(c, P["wood_dark"], .4)
    return c


def brass_paint(co, cen, f):
    up = f.normal.y
    return mix(P["brass"], P["brass_hi"], max(0, up) * .8) if up >= 0 else mix(P["brass"], P["brass_lo"], -up * .7)


M_WOOD = material("LoomWood", rough=.8)
M_THREAD = material("LoomThread")
M_BRASS = material("LoomBrass", rough=.4, metal=.55)
M_SLOT = material("LoomSlot", emissive=P["slot_emit"], strength=.45)
M_GLOW = material("LoomGlow", emissive=P["glow_emit"], strength=2.4, rough=.25)

col = fresh_scene("Prop_word_loom")
W, H = P["loom_w"], P["loom_h"]
wood, brass, glow = bmesh.new(), bmesh.new(), bmesh.new()

# --- frame: four carved posts (turned, with brass collars and capped finials), feet, rails, braces
post_prof = [(0, 0), (.11, 0), (.11, .06), (.085, .1), (.075, .3), (.085, .34), (.075, .38), (.07, H - .4), (.1, H - .3),
             (.085, H - .22), (.075, H - .08), (0, H - .08)]
for s in (-1, 1):
    x = s * W / 2
    for z in (-.42, .42):
        lathe(wood, post_prof, 10, c=(x, 0, z))
        for y in (.9, 1.7, H - .32):                                    # brass collars
            lathe(brass, [(.088, y - .03), (.088, y + .03)], 10, c=(x, 0, z))
        g = bmesh.new()                                                  # turned finial
        lathe(g, [(0, 0), (.07, 0), (.085, .04), (.055, .1), (.07, .15), (.03, .21), (0, .24)], 10, c=(x, H - .08, z))
        merge(wood, g)
        lathe(brass, [(.04, H + .14), (.034, H + .18), (0, H + .22)], 8, c=(x, 0, z))
    box(wood, (x, .08, 0), (.22, .14, 1.3), bevel=.035, segs=2)           # foot
    for z in (-.6, .6):                                                    # a brass shoe at each end of the foot
        box(brass, (x, .09, z), (.24, .1, .05), bevel=.01)
    box(wood, (x, 1.25, 0), (.1, .1, .84), bevel=.015)
    box(wood, (x, H - .25, 0), (.1, .1, .84), bevel=.015)
    tube(wood, [(x, .2, -.42), (x, 1.2, .42)], [.035, .035], 6)
    box(brass, (x, .72, 0), (.13, .13, .13), rot=math.pi / 4, axis="X", bevel=.01)      # a brass lozenge on the side
    gem(glow, (x + s * .066, .72, 0), .05, .08, .02, "+x" if s > 0 else "-x")
for (y, z, r) in ((H - .12, 0, .07), (.92, .5, .06), (.62, .45, .09), (.62, -.45, .09)):
    tube(wood, [(-W / 2 - .1, y, z), (W / 2 + .1, y, z)], [r, r], 12)
    for s in (-1, 1):
        lathe(brass, [(r + .018, y - .035), (r + .018, y + .035)], 12, c=(s * (W / 2 + .1 - .03), 0, z), start=0)
# the beater (reed frame): a timber with brass end caps, and the lower lath
box(wood, (0, 1.45, .2), (W - .2, .09, .07), bevel=.015)
box(wood, (0, 1.2, .2), (W - .2, .06, .05), bevel=.01)
for s in (-1, 1):
    box(brass, (s * (W / 2 - .1), 1.45, .2), (.06, .12, .09), bevel=.012)
    tube(wood, [(s * (W / 2 - .1), 1.2, .2), (s * (W / 2 - .1), 1.45, .2)], .02, 5)
# the weaver's bench and a spool peg
box(wood, (0, .45, -.95), (1.3, .08, .34), bevel=.02)
box(brass, (0, .405, -.95), (1.34, .02, .02), bevel=.004)
for s in (-1, 1):
    box(wood, (s * .55, .22, -.95), (.08, .44, .28), bevel=.015)
# the shuttle resting on the breast beam, spools of coloured thread on pegs
shuttle = bmesh.new()
lathe(shuttle, [(0, -.28), (.035, -.22), (.05, -.1), (.05, .1), (.035, .22), (0, .28)], 8)
bmesh.ops.rotate(shuttle, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Z"), verts=shuttle.verts)
bmesh.ops.translate(shuttle, vec=(.5, .995, .5), verts=shuttle.verts)
merge(wood, shuttle)
for k, sx in enumerate((-1.0, -.82, -.64)):
    c = P["band"][k]
    spool = bmesh.new()
    lathe(spool, [(0, 0), (.07, 0), (.07, .03), (.04, .035), (.04, .13), (.07, .135), (.07, .165), (0, .165)], 10, c=(sx, .49, -.95))
    merge(wood, spool)

# --- warp threads, with beads of light travelling up them (the words in the loom)
threads = bmesh.new()
nw = 28
beads = []
for i in range(nw):
    x = -W / 2 + .18 + i * (W - .36) / (nw - 1)
    pts = [(x, H - .12, .05), (x, 1.45, .2), (x, .92, .55), (x, .62, .53)]
    for a, b in zip(pts, pts[1:]):
        w = .006
        vs = [threads.verts.new(v) for v in ((a[0] - w, a[1], a[2]), (a[0] + w, a[1], a[2]), (b[0] + w, b[1], b[2]), (b[0] - w, b[1], b[2]))]
        threads.faces.new(vs)
    if i % 2 == 1:
        for t in (rng.uniform(.08, .25), rng.uniform(.4, .6), rng.uniform(.7, .9)):
            y = (H - .12) + (1.45 - (H - .12)) * t
            z = .05 + (.2 - .05) * t
            beads.append((x, y, z))
for b in beads:
    ball(glow, b, .026, 1)

# --- the woven band: patterned pieces of uneven width (pieces are not whole words) round the cloth beam
band = bmesh.new()
x = -W / 2 + .2
face_col = {}
while x < W / 2 - .25:
    w = min(.14 + rng.random() * .3, W / 2 - .2 - x)
    c = P["band"][rng.randrange(len(P["band"]))]
    for (y0, y1, z0, z1) in ((.93, 1.12, .56, .5), (.7, .93, .6, .56)):
        n = 4
        for k in range(n):                                              # stripes within each piece
            ya, yb = y0 + (y1 - y0) * k / n, y0 + (y1 - y0) * (k + 1) / n
            za, zb = z0 + (z1 - z0) * k / n, z0 + (z1 - z0) * (k + 1) / n
            vs = [band.verts.new(v) for v in ((x, ya, za), (x + w, ya, za), (x + w, yb, zb), (x, yb, zb))]
            face_col[band.faces.new(vs)] = mix(c, (1, 1, 1), .22) if k % 2 else c
    x += w + .015

# --- the brass rail and its six sockets (each under a gem keystone); the slots glow violet
slots = bmesh.new()
box(brass, (0, H + .08, 0), (W + .1, .05, .12), bevel=.01)
ns = P["slots"]
for i in range(ns):
    sx = -W / 2 + .35 + i * (W - .7) / (ns - 1)
    for dx in (-.17, .17):
        box(brass, (sx + dx, H + .23, 0), (.03, .26, .1), bevel=.006)
    box(brass, (sx, H + .36, 0), (.37, .03, .1), bevel=.006)
    box(slots, (sx, H + .22, 0), (.3, .2, .05), bevel=.01)
    gem(glow, (sx, H + .43, .05), .035, .05, .02, "+z")                  # gem keystone on the socket lid
    ball(brass, (sx, H + .395, 0), .02, 1)
for s in (-1, 1):
    ball(brass, (s * (W / 2 + .05), H + .08, 0), .05, 1)
    for k in range(3):                                                  # brass tassel on each rail end
        tube(brass, [(s * (W / 2 + .05), H + .04, 0), (s * (W / 2 + .05), H - .06 - k * .03, 0)], .008, 4)

finish(col, "Wood", wood, M_WOOD, wood_paint)
finish(col, "Threads", threads, M_THREAD, lambda co, cen, f: P["thread"])
finish(col, "Band", band, M_THREAD, lambda co, cen, f: face_col.get(f, P["thread"]))
finish(col, "Brass", brass, M_BRASS, brass_paint, smooth=True)
finish(col, "Slots", slots, M_SLOT, lambda co, cen, f: P["slot"])
finish(col, "Glow", glow, M_GLOW, lambda co, cen, f: P["glow"], smooth=True)

print("word loom tris", tris_of(col))
if OUT:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_active_scene=True, use_active_collection=True,
                              export_apply=True, export_yup=True, export_extras=True, export_materials="EXPORT",
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    print("exported", OUT, os.path.getsize(OUT))
