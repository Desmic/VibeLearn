"""TN1: the court's gate as a model: public/props/town/court-gate.glb, a lighter copy for phones, its table and its stills. (task TN1)
usage: blender -b -t 4 --factory-startup --python build_court_gate.py -- <outdir> [quick] [stills] (stills: the files as they lie, no baking)
Origin: 1.1, .13, -4.4 in the game (src/worlds/first-words-town-shapes.ts). The shape is `gate_stone` in build_shapes.py."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_shapes import *
import town_lib, way_lib
STILLS = "stills" in a

# the court's own (game coordinates less the origin): the two big solids, the bells' posts and the old canopy's posts, the dark, the bells
SOLIDS = {"west": (-3.40, -2.33, -.88, .88), "east": (2.33, 3.40, -.88, .88)}
DARK = (-1.7, 3.1, -1.9, 1.0, 3.6)
THREAD_FOOT = 3.0


def make(fname, k, size, tag):
    sc = fresh("gate"); random.seed(4); stone = gate_stone(k)
    o = join("TownGate", stone + gate_bars(stone)); l = join("TownGateLit", [gate_lit(k)]); t = join("TownGateThreads", threads(stone, [b_[0] for b_ in GATE_BELLS], 2.3, THREAD_FOOT))
    uv_all([o]); uv_all([l])
    img = bake([([o], paint(size=1.0, lit=False, edge=.03, ao=.9))], "court-gate-" + tag, size); lim = bake([([l], lit_mat("room", 1.0, .8))], "court-gate-lit-" + tag, 256 if tag == "high" else 128)
    m = flat_mat("TownLit", lim); b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); tx = next(n for n in m.node_tree.nodes if n.type == "TEX_IMAGE"); m.node_tree.links.new(tx.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1
    for q, mt in ((o, flat_mat("TownStone", img)), (l, m), (t, flat_mat("TownThread", color=C["ink"]))):
        for n in ("Tone", "Own", "Flow"):
            if n in q.data.attributes: q.data.attributes.remove(q.data.attributes[n])
        q.data.materials.clear(); q.data.materials.append(mt)
    return export(fname)


def bring(path, at=(0, 0, 0), scale=1., yaw=0):
    sc = bpy.context.scene; was = set(sc.objects); bpy.ops.import_scene.gltf(filepath=path); r = bpy.data.objects.new("root", None); sc.collection.objects.link(r); new = [x for x in sc.objects if x not in was and x is not r]
    for x in new:
        if x.parent is None: x.parent = r
    r.location = to_b(at)[0]; r.scale = (scale,) * 3; r.rotation_euler = (0, 0, yaw); bpy.context.view_layer.update()
    for mt in bpy.data.materials:
        if mt.use_nodes:
            for n in mt.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED": n.inputs["Specular IOR Level"].default_value = 0; n.inputs["Roughness"].default_value = 1; n.inputs["Metallic"].default_value = 0
    return [x for x in new if x.type == "MESH"]


def table(fname):
    fresh("table"); p = os.path.join(way_lib.OUT, fname); ms = bring(p); print(f"\nTABLE {fname}  {os.path.getsize(p)} bytes"); V, F, allt = [], [], 0
    for x in ms:
        x.data.calc_loop_triangles(); n = len(x.data.loop_triangles); allt += n; w = [x.matrix_world @ v.co for v in x.data.vertices]; print(f"  {x.name:18s} {n:6d} triangles  material {[m.name for m in x.data.materials]}")
        if "Stone" in x.data.materials[0].name: k = len(V); V += w; F += [tuple(k + i for i in t.vertices) for t in x.data.loop_triangles]
    for i in bpy.data.images:
        if i.size[0]: print(f"  picture {i.name} {i.size[0]}x{i.size[1]}")
    g = np.array([(v.x, v.z, -v.y) for v in V]); print(f"  all: {allt} triangles; stone x {g[:, 0].min():.2f}..{g[:, 0].max():.2f}  y {g[:, 1].min():.2f}..{g[:, 1].max():.2f}  z {g[:, 2].min():.2f}..{g[:, 2].max():.2f}  (add 1.10, .13, -4.40 for the game)")
    from mathutils.bvhtree import BVHTree
    T = BVHTree.FromPolygons([Vector(q) for q in g], F); cast = lambda o, d, far=30: (lambda h: (h[3] if h[0] is not None else None))(T.ray_cast(Vector(o), Vector(d), far)); s = lambda v: "open" if v is None else f"{v:.2f}"
    print("  the way through (from the middle, x .4): clear to the west / to the east / overhead")
    for z in (2.6, 1.5, .8, 0, -.8, -1.8, -3.0):
        print(f"    z {z:5.1f}: " + "   ".join(f"y {y}: {s(cast((.4, y, z), (-1, 0, 0), 12))} / {s(cast((.4, y, z), (1, 0, 0), 12))}" for y in (1.0, 2.0, 3.0)) + f"   overhead {s(cast((.4, .05, z), (0, 1, 0)))}")
    print("  the sides: from the outside, stone met between z -4 and 4 at 1 m up (the rest is open to the light)")
    for nm, x, d in (("west", -8, 1), ("east", 9, -1)):
        zs = [z for z in np.arange(-4, 4.01, .1) if cast((x, 1.0, z), (d, 0, 0), 8 if nm == "west" else 7) is not None]; print(f"    {nm}: " + (f"z {min(zs):.1f} to {max(zs):.1f}" if zs else "none"))
    print("  stone against solid (what he bumps into): the stone's own reach at each height, and how far it stands out of the solid (+) or lies inside it (-)")
    for nm, (x0, x1, z0, z1) in SOLIDS.items():
        side = -1 if nm == "west" else 1
        for y in (.1, .6, 1.2, 1.8, 2.2):
            P = []
            for t in F:
                q = g[list(t)]
                if q[:, 1].min() > y or q[:, 1].max() < y: continue
                for i in range(3):
                    A, B_ = q[i], q[(i + 1) % 3]
                    if (A[1] - y) * (B_[1] - y) < 0: P.append(A + (B_ - A) * (y - A[1]) / (B_[1] - A[1]))
            P = np.array([c for c in P if c[0] * side > 0])
            if len(P): print(f"    {nm} y {y}: stone x {P[:, 0].min():.2f}..{P[:, 0].max():.2f} z {P[:, 2].min():.2f}..{P[:, 2].max():.2f} | out of the solid: west {x0 - P[:, 0].min():+.2f} east {P[:, 0].max() - x1:+.2f} north {z0 - P[:, 2].min():+.2f} south {P[:, 2].max() - z1:+.2f}")
    print("  roof heights over the paving at x, z (top, for HP1): " + "  ".join(f"({x}, {z}) {30 - cast((x, 30, z), (0, -1, 0), 40) if cast((x, 30, z), (0, -1, 0), 40) else 0:.2f}" for x, z in ((-2.4, 0), (0, 0), (0, 2.5), (2.5, 0), (4, 0), (4, 2), (5.6, -.5), (7, -.6), (8.1, -.8))), flush=True)


def block(size, at, mt):
    bpy.ops.mesh.primitive_cube_add(size=1, location=to_b(at)[0]); o = bpy.context.object; o.scale = (size[0], size[2], size[1]); o.data.materials.append(mt); return o


def brown_box():
    """the old one, at its own size (way-dress.ts buildArcade and OA_ARCADE; its leaves are not drawn)"""
    mt = plain_mat("brown", srgb("#a98068")); out = []; x0, x1, z0, z1, H = -2.42, 3.82, -3.1, 1.6, 3.9
    def slab(pts, depth, turn, at):
        bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, 0, y)) for x, y in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, -depth, 0), verts=[q for q in r["geom"] if isinstance(q, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new("old"); bm.to_mesh(me); bm.free(); me.materials.append(mt); o = bpy.data.objects.new("old", me); bpy.context.scene.collection.objects.link(o); o.location = to_b(at)[0]; o.rotation_euler = (0, 0, turn); out.append(o)
    def arch(L, piers, spring, rise):
        pts = [(0, 0)]
        for a_, b_ in piers: c = (a_ + b_) / 2; pts += [(a_, 0), (a_, spring)] + [(c - (b_ - a_) / 2 * math.cos(t), spring + rise * math.sin(t)) for t in np.linspace(0, math.pi, 14)[1:-1]] + [(b_, spring), (b_, 0)]
        return pts + [(L, 0), (L, H), (0, H)]
    for z in (z0, z1 - .35): slab(arch(x1 - x0, [(.9, x1 - x0 - .9)], 2.6, .9), .35, 0, (x0, 0, z))
    L = z1 - z0; w = (L - 4 * .46) / 3
    for x in (x0 + .35, x1): slab(arch(L, [(.46 + i * (.46 + w), .46 + i * (.46 + w) + w) for i in range(3)], 2.2, w / 2), .35, -math.pi / 2, (x - .35, 0, z0))
    out.append(block((x1 - x0 + .3, .22, L + .3), ((x0 + x1) / 2, H + .11, (z0 + z1) / 2), mt)); out.append(block((3.4, .14, .2), (.15, 3.13, 2.3), mt))
    for x in (-1.35, 1.65): out.append(block((.16, 3.1, .16), (x, 1.55, 2.3), mt))
    return out


VIEWS = {   # name: position, look, fov at 16:9 (a phone's wider picture keeps the height), people
    "court": ((-1.2, 1.55, 11.5), (.5, 3.2, 0), 46, 0), "wide": ((-6.5, 2.0, 17.5), (1.5, 4.2, 0), 36, 0), "bells": ((1.0, 1.5, 4.7), (.05, 3.35, .6), 62, 0),
    "inside": ((.9, 1.5, -1.4), (-.2, 2.1, 6), 62, 0), "behind": ((-1.8, 1.6, -11), (1.4, 3.4, 0), 46, 0), "side": ((11, 1.7, 7.5), (.8, 3.2, 0), 42, 0), "dark": ((-1.2, 1.55, 11.5), (.5, 3.2, 0), 46, 1), "far": ((-9, 2.2, 27), (6.5, 7.4, 0), 36, 2)}
SUNS = {"day": ((.736, -.643, .211), (1, .84, .64), 3.6), "morning": ((.623, -.5, .60), (1, .78, .52), 4.4)}      # (task LT1's two: 74 round and 40 up while he is about the court; 46 round and 30 up at the hand-over)


def stage():
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.render.threads_mode = "FIXED"; sc.render.threads = 4; sc.cycles.samples = 10 if Q else 24; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 12
    try: sc.cycles.use_denoising = True
    except Exception as e: print(e)
    sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 90
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new; lp, b1, b2, mx, ow = N("ShaderNodeLightPath"), N("ShaderNodeBackground"), N("ShaderNodeBackground"), N("ShaderNodeMixShader"), N("ShaderNodeOutputWorld")
    b1.inputs[0].default_value = (.46, .50, .95, 1); b1.inputs[1].default_value = .62; b2.inputs[0].default_value = (*srgb("#8fb6dc"), 1)
    nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); nt.links.new(b1.outputs[0], mx.inputs[1]); nt.links.new(b2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], ow.inputs[0])
    s = bpy.data.lights.new("sun", "SUN"); s.angle = .015; so = bpy.data.objects.new("sun", s); sc.collection.objects.link(so); cd = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cd); sc.collection.objects.link(co); sc.camera = co; cd.sensor_fit = "VERTICAL"; cd.clip_start = .05; cd.clip_end = 600
    me = bpy.data.meshes.new("ground"); me.from_pydata([(-300, -300, -.004), (300, -300, -.004), (300, 300, -.004), (-300, 300, -.004)], [], [(0, 1, 2, 3)]); me.materials.append(plain_mat("ground", srgb("#cfa892"))); gr = bpy.data.objects.new("ground", me); sc.collection.objects.link(gr); return sc, b2, so, co, gr


def shoot(sc, so, co, name, view, res, sun="day", pct=100):
    p, q, fov, _ = VIEWS[view]; d, col, e = SUNS[sun]; so.rotation_euler = Vector(to_b(d)[0]).to_track_quat("-Z", "Y").to_euler(); so.data.color = col; so.data.energy = e; p, q = Vector(to_b(p)[0]), Vector(to_b(q)[0]); co.location = p; co.rotation_euler = (q - p).to_track_quat("-Z", "Y").to_euler(); co.data.angle_y = math.radians(fov)
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = pct; sc.render.filepath = os.path.join(OUTD, name + ".jpg"); bpy.ops.render.render(write_still=True)


def bells_and_people():
    P = []
    for x, r, y in GATE_BELLS: P += bell(x, y, 2.3, r)
    P += [limb([[(x + a_ * .006, y0, 2.3 + b_ * .006) for a_, b_ in ((1, 0), (0, 1), (-1, 0), (0, -1))] for y0 in (y, THREAD_FOOT + .05)], (("ink", "ink"),) * 4, n=2, sub=1, own=1.) for x, r, y in GATE_BELLS]
    o = join("bells", P); o.data.materials.append(paint(lit=True, edge=0)); fig = plain_mat("figure", srgb("#33294d")); return [o], [person(p, fig, h) for p, h in (((-1.5, 0, 3.7), 1.7), ((1.9, 0, 3.0), 1.7), ((.7, 0, .3), 1.7), ((2.6, 0, 4.6), 1.1))]


def stills():
    BIG, SMALL = (1920, 1080), (844, 390); black = lambda: glow_mat("black", (.004, .003, .008))
    for tag, load in (("new", lambda: bring(os.path.join(way_lib.OUT, "court-gate.glb"))), ("low", lambda: bring(os.path.join(way_lib.OUT, "court-gate-low.glb"))), ("old", brown_box)):
        fresh(tag); sc, sky, so, co, gr = stage(); ms = load(); bl, ppl = bells_and_people()
        shoot(sc, so, co, tag + "-court", "court", BIG, pct=50 if tag != "new" else 100)
        if tag == "old": shoot(sc, so, co, "old-wide", "wide", BIG, pct=50)
        if tag != "new": continue
        for v in ("wide", "bells", "inside", "behind", "side"): shoot(sc, so, co, "new-" + v, v, BIG, pct=60)
        for v in ("court", "bells", "inside", "behind"): shoot(sc, so, co, "phone-" + v, v, SMALL)
        for v in ("court", "wide"): shoot(sc, so, co, "morning-" + v, v, BIG, "morning", 60)
        x0, x1, z0, z1, h = DARK; sm = block((x1 - x0, h, z1 - z0), ((x0 + x1) / 2, h / 2, (z0 + z1) / 2), plain_mat("smoke", (.006, .004, .012)))
        shoot(sc, so, co, "new-dark", "dark", BIG, pct=60); shoot(sc, so, co, "phone-dark", "dark", SMALL); shoot(sc, so, co, "new-dark-behind", "behind", BIG, pct=60); sm.hide_render = True
        # the town behind it: the hall and the shell at a true distance and their own true size
        Z = json.load(open(os.path.join(ROOT, "public", "props", "place", "place.json"))); H = os.path.join(ROOT, "public", "props", "place", "place-%s.glb"); far = []
        for kind, size, at, yaw in (("hall", 46, (62, 1.5, -66), .0), ("shell", 19, (4, 0, -44), .4), ("shell", 17, (24, 3, -84), -.5)): far += bring(H % kind, at, size / Z[kind]["size"][0], yaw)
        shoot(sc, so, co, "new-far", "far", BIG)
        gr.hide_render = True; sky.inputs[0].default_value = (*srgb("#efe6da"), 1); k = black()
        for x in ppl: x.hide_render = True
        for x in ms + far + bl: x.data.materials.clear(); x.data.materials.append(k)
        sc.cycles.samples = 8; sc.cycles.use_denoising = False; shoot(sc, so, co, "black-far", "far", BIG, pct=50)
        for x in far: x.hide_render = True
        shoot(sc, so, co, "black-wide", "wide", BIG, pct=50)


if not STILLS:
    for f, k, size, tag in (("court-gate.glb", 1., 2048, "high"), ("court-gate-low.glb", .5, 1024, "low")): make(f, k, size, tag)
for f in ("court-gate.glb", "court-gate-low.glb"): table(f)
stills()
