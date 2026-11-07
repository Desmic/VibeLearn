"""Blossom Isle's talking Gate, second edition (7 Nov 2026; Blender 4.2+ / 5.x), built from parameters.

A crafted landmark rather than a stack of blocks: stepped plinths, chamfered courses bound by brass
bands, glowing glass runes set into the pillars, a brass-rimmed arch of thirteen voussoirs with a line
of light along its face, brass medallions with a glowing heart where the arch springs, and a crown
frame (where the game mounts the Gate's face) trimmed in brass under a finial with a lit orb.
Painted in vertex colours: warm light from above, cool shade below, worn edges catching the light.
Inspired by the craft of painted feature animation (brass, stone, glass, light), not copied from any.

Parts (the game finds them by name): Stone, Brass, Glow (lit glass: emissive), Ivy, Flowers.
Origin = ground centre; the opening faces +Z/-Z; inner radius `radius`, springing at `spring`;
the face panel sits at y 3.05, its front at z .23 (the face is mounted at z .32), as before.
Run inside Blender:
  import runpy; runpy.run_path(r".../build_gate.py", init_globals={"OUT": r".../public/props/gate-arch.glb"})
"""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix

P = dict(radius=1.7, spring=1.4, depth=.6, voussoirs=13,
         stone=(.93, .86, .74), stone_warm=(.95, .82, .66), stone_cool=(.78, .76, .82), stone_dark=(.62, .56, .58),
         brass=(.86, .6, .27), brass_hi=(1.0, .86, .52), brass_lo=(.42, .27, .16),
         glow=(.62, 1.0, .9), glow_emit=(.35, 1.0, .85),
         ivy=(.3, .5, .34), ivy_light=(.48, .68, .42), flower=(.98, .64, .76))
P.update(globals().get("PARAMS", {}))
OUT = globals().get("OUT")
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
rng = random.Random(23)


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


def box(bm, c, size, rot=0.0, axis="Z", bevel=.035, segs=1):
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1)
    bmesh.ops.scale(tmp, vec=size, verts=tmp.verts)
    if bevel:
        bmesh.ops.bevel(tmp, geom=tmp.verts[:] + tmp.edges[:], offset=bevel, segments=segs, affect="EDGES", profile=.5)
    if rot:
        bmesh.ops.rotate(tmp, cent=(0, 0, 0), matrix=Matrix.Rotation(rot, 3, axis), verts=tmp.verts)
    bmesh.ops.translate(tmp, vec=Vector(c), verts=tmp.verts)
    merge(bm, tmp)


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


def disc(bm, c, r, thick, segs=20, axis_z=True):
    """a short cylinder facing +Z (a medallion)"""
    tmp = bmesh.new()
    bmesh.ops.create_cone(tmp, cap_ends=True, segments=segs, radius1=r, radius2=r * .92, depth=thick)
    bmesh.ops.rotate(tmp, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"), verts=tmp.verts) if not axis_z else None
    bmesh.ops.translate(tmp, vec=Vector(c), verts=tmp.verts)
    merge(bm, tmp)


def gem(bm, c, w, h, depth):
    """a diamond of glass set flush into a face that points +Z or -Z (sign of depth)"""
    tmp = bmesh.new()
    s = 1 if depth > 0 else -1
    pts = [(0, h, 0), (w, 0, 0), (0, -h, 0), (-w, 0, 0)]
    back = [tmp.verts.new(Vector(c) + Vector(p)) for p in pts]
    front = [tmp.verts.new(Vector(c) + Vector((p[0] * .7, p[1] * .7, abs(depth) * s))) for p in pts]
    tip = tmp.verts.new(Vector(c) + Vector((0, 0, abs(depth) * 1.6 * s)))
    for i in range(4):
        j = (i + 1) % 4
        tmp.faces.new((back[i], back[j], front[j], front[i]))
        tmp.faces.new((front[i], front[j], tip))
    bmesh.ops.translate(tmp, vec=(0, 0, 0), verts=tmp.verts)
    merge(bm, tmp)


def finish(col, name, bm, mat, paint, smooth=False):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    lay = bm.loops.layers.color.new("Col")
    for f in bm.faces:
        c = f.calc_center_median()
        for l in f.loops:
            l[lay] = (*paint(l.vert.co, c, f), 1)
    bmesh.ops.transform(bm, matrix=TO_BLENDER, verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    o = bpy.data.objects.new(name, me)
    col.objects.link(o)
    return o


def tris_of(col):
    n = 0
    for o in col.objects:
        if o.type == "MESH":
            o.data.calc_loop_triangles()
            n += len(o.data.loop_triangles)
    return n


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


# ------------------------------------------------------------------------------------------------
col = fresh_scene("Prop_gate_arch")
M_STONE, M_BRASS = material("GateStone", rough=.9), material("GateBrass", rough=.45, metal=.6)
M_GLOW = material("GateGlow", emissive=P["glow_emit"], strength=2.4, rough=.2)
M_IVY = material("GateIvy")
R, SY, D = P["radius"], P["spring"], P["depth"]
PX = R + .1
stone, brass, glow = bmesh.new(), bmesh.new(), bmesh.new()
tone = {}

for s in (-1, 1):
    # stepped plinth
    box(stone, (s * PX, .06, 0), (.94, .12, .96), bevel=.025)
    box(stone, (s * PX, .19, 0), (.8, .14, .82), bevel=.03)
    # three chamfered courses, bound by brass bands
    y = .26
    for k in range(3):
        h = .36
        box(stone, (s * PX + rng.uniform(-.01, .01), y + h / 2, 0), (.6, h - .02, .64), bevel=.05, segs=2)
        y += h
        if k < 2:
            box(brass, (s * PX, y, 0), (.66, .045, .7), bevel=.012)
    # glass runes on both faces of the middle course
    for fz in (-1, 1):
        gem(glow, (s * PX, .26 + .36 * 1.5, fz * .33), .07, .12, fz * .035)
        # a brass setting round each rune
        tube(brass, [(s * PX + math.cos(a) * .11, .26 + .54 + math.sin(a) * .16, fz * .335) for a in [i * math.pi / 8 for i in range(17)]], .012, 5, cap=False)
    # capital and springer
    box(stone, (s * PX, 1.36 + .02, 0), (.76, .14, .78), bevel=.035)
    # brass medallion with a lit heart where the arch springs, on both faces
    for fz in (-1, 1):
        c = (s * (R + .19), SY + .16, fz * (D / 2 + .02))
        disc(brass, c, .17, .05, 24)
        for t in range(12):
            a = t * math.pi / 6
            box(brass, (c[0] + math.cos(a) * .19, c[1] + math.sin(a) * .19, c[2]), (.05, .05, .05), rot=a, axis="Z", bevel=.008)
        disc(glow, (c[0], c[1], c[2] + fz * .03), .07, .04, 16)

# the arch: thirteen chamfered voussoirs (the keystone deeper and taller)
n = P["voussoirs"]
for i in range(n):
    a0, a1 = math.pi * i / n, math.pi * (i + 1) / n
    key = i == n // 2
    r0, r1 = R, R + (.52 if key else .4)
    vb = bmesh.new()
    gap = .014
    for a in (a0 + gap, a1 - gap):
        for r in (r0, r1):
            for z in (-D / 2 - (.05 if key else 0), D / 2 + (.05 if key else 0)):
                vb.verts.new((math.cos(a) * r, SY + math.sin(a) * r, z))
    bmesh.ops.convex_hull(vb, input=vb.verts)
    bmesh.ops.bevel(vb, geom=vb.edges[:], offset=.025, segments=1, affect="EDGES", profile=.5)
    merge(stone, vb)
# brass rims along the arch's outer edge (both faces), riveted at every joint
for fz in (-1, 1):
    arc = [(math.cos(math.pi * t / 48) * (R + .42), SY + math.sin(math.pi * t / 48) * (R + .42), fz * (D / 2 + .015)) for t in range(49)]
    tube(brass, arc, .03, 6)
    for i in range(1, n):
        a = math.pi * i / n
        r = bmesh.ops.create_icosphere(brass, subdivisions=1, radius=.035)
        bmesh.ops.translate(brass, vec=(math.cos(a) * (R + .42), SY + math.sin(a) * (R + .42), fz * (D / 2 + .04)), verts=r["verts"])
    # a line of light along the face of the arch
    line = [(math.cos(math.pi * t / 48) * (R + .07), SY + math.sin(math.pi * t / 48) * (R + .07), fz * (D / 2 + .012)) for t in range(49)]
    tube(glow, line, .014, 5)

# the crown: a stone frame for the Gate's face, trimmed in brass, under a finial with a lit orb
box(stone, (0, 3.05, .12), (1.66, .98, .22), bevel=.05, segs=2)
box(stone, (0, 3.62, .1), (1.1, .14, .32), bevel=.04)
frame = [(-.86, 2.53, .24), (.86, 2.53, .24), (.86, 3.57, .24), (-.86, 3.57, .24), (-.86, 2.53, .24)]
tube(brass, frame, .025, 6)
for x, yv in ((-.86, 2.53), (.86, 2.53), (.86, 3.57), (-.86, 3.57)):
    r = bmesh.ops.create_icosphere(brass, subdivisions=1, radius=.05)
    bmesh.ops.translate(brass, vec=(x, yv, .26), verts=r["verts"])
prof = [(.0, 3.69), (.16, 3.69), (.13, 3.75), (.06, 3.8), (.05, 3.95), (.09, 4.0), (.0, 4.02)]
fin = bmesh.new()
rings = []
for k in range(12):
    a = 2 * math.pi * k / 12
    rings.append([fin.verts.new((r * math.cos(a), yy, .1 + r * math.sin(a))) for r, yy in prof])
for k in range(12):
    a, b = rings[k], rings[(k + 1) % 12]
    for m in range(len(prof) - 1):
        fin.faces.new((a[m], a[m + 1], b[m + 1], b[m]))
merge(brass, fin)
orb = bmesh.ops.create_icosphere(glow, subdivisions=2, radius=.11)
bmesh.ops.translate(glow, vec=(0, 4.13, .1), verts=orb["verts"])
# brass leaves cradling the orb
for k in range(5):
    a = k * 2 * math.pi / 5
    tube(brass, [(0, 4.0, .1), (math.cos(a) * .1, 4.08, .1 + math.sin(a) * .1), (math.cos(a) * .12, 4.2, .1 + math.sin(a) * .12)], [.018, .014, .006], 4)


def stone_paint(co, cen, f):
    # a tone per block (by its centre), warm light from above, cool shade below, worn edges lit
    h = hash((round(cen.x * 3), round(cen.y * 3), round(cen.z * 3))) % 1000 / 1000
    base = mix(P["stone"], P["stone_warm"], h) if h > .35 else mix(P["stone"], P["stone_cool"], h * 2)
    up = f.normal.y
    t = min(1, max(0, co.y / 3.6))
    c = mix(mix(P["stone_dark"], base, .55), base, .5 + .5 * t)
    if up > .6:
        c = mix(c, (1.0, .95, .84), .25)                   # tops catch the sun
    elif up < -.5:
        c = mix(c, P["stone_cool"], .45)                   # undersides in cool shade
    n = f.normal
    if .15 < abs(n.x) < .95 and .15 < max(abs(n.y), abs(n.z)) < .95:
        c = mix(c, (1.0, .96, .88), .35)                   # chamfers: worn edges catch the light
    return c


def brass_paint(co, cen, f):
    up = f.normal.y
    return mix(P["brass"], P["brass_hi"], max(0, up) * .8) if up >= 0 else mix(P["brass"], P["brass_lo"], -up * .7)


finish(col, "Stone", stone, M_STONE, stone_paint)
finish(col, "Brass", brass, M_BRASS, brass_paint, smooth=True)
finish(col, "Glow", glow, M_GLOW, lambda co, cen, f: P["glow"], smooth=True)

# ivy climbing the pillars (mostly the player's side), a vine strand, and a few flowers
ivy = bmesh.new()
for s in (-1, 1):
    for k in range(46):
        side = rng.choice((1, 1, 1, -1))
        y = rng.uniform(.15, 1.3) ** 1.3 * 1.05 + .12
        x = s * PX + rng.uniform(-.32, .32) * (1 - y / 2.2)
        z = side * (.34 + rng.uniform(0, .02))
        size = rng.uniform(.07, .12)
        a = rng.uniform(0, math.pi * 2)
        c = Vector((x, y, z))
        u = Vector((math.cos(a), math.sin(a), 0)) * size
        v = Vector((-math.sin(a), math.cos(a), 0)) * size * .7
        vs = [ivy.verts.new(c + w + Vector((0, 0, side * rng.uniform(0, .03)))) for w in (u, v, -u * .6, -v)]
        ivy.faces.new(vs)
    pts = [Vector((s * (PX - .22) + rng.uniform(-.05, .05), .12 + t * 1.25, .35)) for t in (0, .3, .6, .9, 1.0)]
    tube(ivy, pts, [.012] * len(pts), 4)
finish(col, "Ivy", ivy, M_IVY, lambda co, cen, f: P["ivy_light"] if (hash((round(cen.x, 2), round(cen.y, 2))) % 3 == 0) else P["ivy"])
flowers = bmesh.new()
for s in (-1, 1):
    for k in range(8):
        g = bmesh.ops.create_icosphere(flowers, subdivisions=1, radius=.035)
        bmesh.ops.translate(flowers, vec=(s * PX + rng.uniform(-.27, .27), rng.uniform(.3, 1.35), .38), verts=g["verts"])
finish(col, "Flowers", flowers, M_IVY, lambda co, cen, f: P["flower"])

print("gate tris", tris_of(col))
if OUT:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_active_scene=True, use_active_collection=True,
                              export_apply=True, export_yup=True, export_extras=True, export_materials="EXPORT",
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
    print("exported", OUT, os.path.getsize(OUT))
