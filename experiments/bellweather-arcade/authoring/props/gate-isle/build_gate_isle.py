"""(task OR1) The Gate's isle, built from src/worlds/first-words-gate-isle.ts, and its stills: the arrangements of the crimson one
after the other in one scene. Everything beyond the isle (court, halls, water, clouds) is a STAND-IN.
usage: blender -b -t 4 --factory-startup --python build_gate_isle.py -- <outdir> [quick] [only=lean,wave] [shots=last,behind] [face=gate-face.glb]"""
import sys, os, re, json, math, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "town"))
from town_lib import *
import town_lib, way_lib
way_lib.OUT = os.path.join(ROOT, "public", "props", "gate-isle"); way_lib.SCRATCH = os.path.normpath(os.path.join(ROOT, "..", "..", "_scratch_review", "or1"))
a = sys.argv[sys.argv.index("--") + 1:]; OUTD = a[0]; Q = "quick" in a; os.makedirs(OUTD, exist_ok=True)
opt = {x.split("=")[0]: x.split("=")[1] for x in a if "=" in x}
src = open(os.path.join(ROOT, "src", "worlds", "first-words-gate-isle.ts"), encoding="utf8").read()
D = json.loads(re.sub(r"(?m)^\s*//.*$", "", src.split("/*plan*/")[1].split("/*end*/")[0]))
Y = D["y"]; K = {k: srgb(v) for k, v in D["colours"].items()}; SUN = np.array(D["sun"], float); SUN /= np.linalg.norm(SUN)
sc = fresh("gate-isle"); NOW = [None]; SETS = {}


def keep(o):
    if NOW[0]: SETS.setdefault(NOW[0], []).append(o)
    return o


# ── leaves: a spray of pointed folded leaves, thrown on shelves. Drawn here as one mesh; the game places the same sprays by instance
RAMP = {"crimson": np.array([srgb(h) for h in D["crimsonRamp"]]), "dark": np.array([srgb(h) for h in D["darkRamp"]])}
LV = np.array([[0, 0, 0], [-.30, .42, -.05], [0, .40, .07], [.30, .42, -.05], [0, 1, -.10]])      # across, along, up
LF = np.array([[0, 3, 2], [0, 2, 1], [1, 2, 4], [2, 3, 4]])


def sprays(pads, seed, tone="crimson"):
    """pads: [(middle, half sizes, count)] in the world. gives (place, outward, size, light 0..1) for each spray"""
    r = random.Random(seed); out = []; top = max(c[1] + s[1] for c, s, _ in pads); low = min(c[1] - s[1] for c, s, _ in pads)
    for c, s, n in pads:
        ground = c[1] <= Y + .01
        for i in range(n):
            az = i * 2.39996 + r.uniform(-.3, .3); h = (math.sqrt(1 - r.random()) if i % 2 else r.uniform(.02, .98)) if ground else 1 - r.random() ** .8 * 1.35       # the shelf's upper side, and a little under its lip
            k = math.sqrt(max(0, 1 - h * h)); rr = r.uniform(.84, 1.02) if ground else r.uniform(.80, 1.10)
            d = np.array([math.cos(az) * k, h, math.sin(az) * k]); p = np.array(c) + d * np.array(s) * rr * np.array([1.05 if d[0] > 0 else .95, 1, 1])
            nn = d / np.array(s); nn /= np.linalg.norm(nn); hh = (p[1] - low) / max(top - low, .1)
            lit = .34 + .42 * nn.dot(SUN) + .22 * nn[1] + (.10 * (hh - .5) if not ground else .35 * (hh - .55)) + r.gauss(0, .07)
            out.append((p, nn, r.uniform(*D["leaf"]["size"]) * (1 if tone == "crimson" else 1.05), min(max(lit, 0), 1)))
    return out


def leaves(name, S, seed, tone="crimson"):
    r = np.random.default_rng(seed); V, F, C_, n = [], [], [], 0; ramp = RAMP[tone]; q = D["leaf"]["perSpray"]
    for p, nn, size, lit in S:
        up = nn + np.array([0, .5, 0]); up /= np.linalg.norm(up); s = np.cross(up, [.3, .1, 1.]); s /= np.linalg.norm(s); t = np.cross(up, s); b0 = r.random() * 6.28
        for k in range(q):
            ang = b0 + k * 6.283 / q + r.normal(0, .2); d = s * math.cos(ang) + t * math.sin(ang) + up * (r.uniform(-.25, .55) if tone == "crimson" else r.uniform(.2, 1.1)); d /= np.linalg.norm(d)
            sd = np.cross(d, up); sd /= np.linalg.norm(sd); u = np.cross(sd, d); L = size * r.uniform(.8, 1.25)
            V.append(p + (sd[None] * LV[:, :1] * (1 if tone == "crimson" else .72) + d[None] * LV[:, 1:2] + u[None] * LV[:, 2:]) * L); F.append(LF + n); n += 5
            x = min(max(lit + r.normal(0, .06), 0), .999) * (len(ramp) - 1); i = int(x); f = x - i; f = 0 if f < .3 else 1 if f > .7 else f
            c = ramp[i] * (1 - f) + ramp[i + 1] * f; C_.append(np.tile(np.append(c, 1), (12, 1)))
    me = bpy.data.meshes.new(name); me.from_pydata(to_b(np.concatenate(V)).tolist(), [], np.concatenate(F).tolist()); me.update()
    at = me.attributes.new("Tone", "FLOAT_COLOR", "CORNER"); at.data.foreach_set("color", np.concatenate(C_).astype(np.float32).ravel())
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(LEAF); print("LEAVES", name, "sprays", len(S), "tris", len(S) * q * 4, flush=True); return keep(o)


def leaf_mat():
    m = bpy.data.materials.new("leaf"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new
    t = N("ShaderNodeAttribute"); t.attribute_name = "Tone"; d = N("ShaderNodeBsdfDiffuse"); tr = N("ShaderNodeBsdfTranslucent"); e = N("ShaderNodeEmission"); e.inputs[1].default_value = .42
    m1 = N("ShaderNodeMixShader"); m1.inputs[0].default_value = .35; ad = N("ShaderNodeAddShader"); o = N("ShaderNodeOutputMaterial")
    for x in (d, tr, e): L(t.outputs["Color"], x.inputs[0])
    L(d.outputs[0], m1.inputs[1]); L(tr.outputs[0], m1.inputs[2]); L(m1.outputs[0], ad.inputs[0]); L(e.outputs[0], ad.inputs[1]); L(ad.outputs[0], o.inputs[0]); return m


LEAF = leaf_mat(); PAINT = paint(size=1.0, lit=True, edge=0, ao=.8, ao_k=.7); WALLP = paint(size=1.5, lit=True, edge=0, ao=.5, ao_k=.6, bold=.5); PATHP = paint(size=1.3, lit=True, edge=0, ao=.25, ao_k=.5, bold=.55); FLOORP = paint(size=2.6, lit=True, edge=0, ao=.8, ao_k=.5, bold=.6)


def solid(name, parts, mat, angle=17): o = join(name, parts, angle); o.data.materials.append(mat); return keep(o)


def place(t, p):
    c, s = math.cos(math.radians(t["turn"])), math.sin(math.radians(t["turn"])); k = t["scale"]; x, y, z = np.array(p, float) * k
    return (t["at"][0] + x * c + z * s, Y + y, t["at"][1] - x * s + z * c)


def tree(name, t, seed):
    T = D["trees"][t["tree"]]; P = []; bark = ((K["bark"], K["bark"]), (K["barkLit"], K["barkLit"]), (K["bark"], K["barkLit"]), (K["bark"], K["bark"]), (K["barkLit"], K["bark"]))
    r = random.Random(seed)
    for b in T["boughs"]:
        pts = [Vector(place(t, p)) for p in b["pts"]]; rows = []
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); s = d.cross(Vector((0, 0, 1))).normalized(); u = s.cross(d); R = b["r"][i] * t["scale"]
            rows.append([tuple(p + (s * math.cos(q) + u * math.sin(q)) * R * w) for q, w in zip([k * 1.2566 + i * .25 for k in range(5)], [r.uniform(.85, 1.2) for _ in range(5)])])
        P.append(limb(rows, bark, n=max(8, len(pts) * 5), sub=2, hollow=.04))
    solid(name + "-wood", P, PAINT); leaves(name + "-leaves", sprays([(place(t, p["at"]), [x * t["scale"] for x in p["r"]], p["n"]) for p in T["pads"]], seed), seed)


def masses(name, M, seed):
    for tone in ("crimson", "dark"):
        m = [((q["at"][0], Y + q["at"][1], q["at"][2]), q["r"], q["n"]) for q in M if q.get("tone", "crimson") == tone]
        if m: leaves(f"{name}-{tone}", sprays(m, seed, tone), seed, tone)


# ── the ground: one quiet floor, its rim uneven, rock under it
cx, cz = D["centre"]; R0 = D["radius"]; r = random.Random(5); N_ = 72; wob = [1 + .035 * math.sin(i * .7) + r.uniform(-.018, .018) for i in range(N_)]
ring = lambda k, y, j=0: [(cx + math.cos(i / N_ * 6.2832) * R0 * k * (wob[i] if k > .9 else 1) * (1 + r.uniform(-j, j)), y + r.uniform(-j, j) * 3, cz + math.sin(i / N_ * 6.2832) * R0 * k * (wob[i] if k > .9 else 1) * (1 + r.uniform(-j, j))) for i in range(N_)]
rows = [ring(.02, Y), ring(.2, Y), ring(.35, Y), ring(.5, Y), ring(.65, Y), ring(.8, Y), ring(.9, Y), ring(1.0, Y), ring(1.04, Y - .22), ring(.98, Y - 1.4, .05), ring(.72, Y - 4.5, .08), ring(.3, Y - 9, .1)]
v = [p for q in rows for p in q]; f, col, flow = [], [], []
def mixc(a_, b_, t): return tuple(a_[i] + (b_[i] - a_[i]) * t for i in range(3))
def dusk(zz): t = min(max((zz - D["fore"][0]) / (D["fore"][1] - D["fore"][0]), 0), 1); return t * t * (3 - 2 * t)
def floor_tone(p, row): return K["rockDeep"] if row >= 10 else K["rock"] if row >= 8 else mixc(mixc(K["floorWarm"], K["floor"], min(row / 5, 1)), K["floorFore"], dusk(p[2]))
for i in range(len(rows) - 1):
    for j in range(N_):
        k = (j + 1) % N_; q = (i * N_ + j, i * N_ + k, (i + 1) * N_ + k, (i + 1) * N_ + j); f.append(q)
        col.append([floor_tone(v[w], w // N_) for w in q])
        flow.append([(v[w][0], v[w][2], 2.) if i < 7 else (v[w][1], v[w][0] + v[w][2], 5.) for w in q])
if np.cross(np.subtract(v[f[N_][1]], v[f[N_][0]]), np.subtract(v[f[N_][2]], v[f[N_][0]]))[1] < 0: f = [tuple(reversed(q)) for q in f]; col = [q[::-1] for q in col]; flow = [q[::-1] for q in flow]
solid("floor", [Part(v, f, col, flow)], FLOORP, 30)

# ── the path: open books, uneven, wider at the Gate
P = D["path"]; r = random.Random(12); z = P["from"]; parts = []; skew = 0.
while z > P["to"]:
    d = r.uniform(*P["page"]); z1 = max(z - d, P["to"]); near = max(0, 1 - abs((z + z1) / 2 - 46.6) / 3.2); w = (P["w"] + (P["wGate"] - P["w"]) * near) / 2; s1 = r.uniform(-.10, .10); g = P["gap"] / 2
    jl, jr = r.uniform(-.2, .2), r.uniform(-.2, .2); tint = mixc(K["page"] if r.random() < .6 else K["pageB"], K["pageFore"], dusk((z + z1) / 2))
    for sd, j in ((-1, jl), (1, jr)):
        W = w + j; line = lambda zz, sk: [(sd * x, Y + .016 + h, zz + sk * x / w) for x, h in ((.006, .012), (W * .3, .034), (W * .75, .046), (W, .10))]
        A, B = line(z - g, skew * sd), line(z1 + g, s1 * sd); vv = A + B + [(p[0], Y - .02, p[2]) for p in (A[0], A[-1], B[0], B[-1])]
        ff = [(i, i + 1, i + 5, i + 4) for i in range(3)] + [(8, 0, 1, 2, 3, 9), (10, 4, 5, 6, 7, 11), (9, 3, 7, 11), (8, 0, 4, 10)]
        if sd < 0: ff = [tuple(reversed(q)) for q in ff]
        parts.append(Part(vv, ff, [[tint] * 4] * 3 + [[mixc(tint, K["pageEdge"], .7)] * len(q) for q in ff[3:]], [[(vv[i][0], vv[i][2], z * 1.7 + sd) for i in q] for q in ff]))
    z, skew = z1, s1
solid("path", parts, PATHP, 12)

# ── the two walls, folds that lift out over the drop
W4 = ((K["wallShade"], K["wallShade"]), (K["wallShade"], K["wallWarm"]), (K["wall"], K["wallTop"]), (K["wallTop"], K["wallTop"]), (K["wallShade"], K["wallWarm"]))
for w in D["walls"]:
    rows = []; n = len(w["rows"])
    for i, q in enumerate(w["rows"]):
        x, (zf, zb), (hf, hb) = q["x"], q["z"], q["h"]; foot = -.1 if i < n - 1 else hf - .05; lean = .10 if i < n - 1 else 0
        rows.append([(x, Y + foot, zb), (x, Y + foot, zf - lean), (x + .5 * (1 if x > 0 else -1) * (i < n - 1), Y + foot + (hf - foot) * (.38 + .10 * (i % 2)), zf + lean * 1.6), (x, Y + hf, zf - lean * .6), (x, Y + hb, zb)])
    solid("wall-" + w["id"], [limb(rows, W4, n=34, hollow=(.0, .03, .05, .02, .05))], WALLP)

NOW[0] = "tree-left"
L = D["ladder"]; a0, b0 = np.array(L["foot"], float) + [0, Y, 0], np.array(L["head"], float) + [0, Y, 0]; sd = np.array([L["w"] / 2, 0, 0]); T1 = ((K["wood"], K["wood"]),) * 4
bar = lambda p, q, t: limb([[tuple(np.array(e) + o) for o in (np.array([-t, 0, 0]), np.array([0, t * .6, t]), np.array([t, 0, 0]), np.array([0, -t * .6, -t]))] for e in (p, q)], T1, n=2, sub=1, own=1.)
rung = lambda p, t: limb([[tuple(p + sd * s + np.array([0, dy, dz])) for dy, dz in ((-t, 0), (0, t), (t, 0), (0, -t))] for s in (-1, 1)], T1, n=2, sub=1, own=1.)
solid("ladder", [bar(a0 - sd, b0 - sd * .8, .035), bar(a0 + sd, b0 + sd * .8, .035)] + [rung(a0 + (b0 - a0) * (i + .7) / (L["rungs"] + .4), .02) for i in range(L["rungs"])], PAINT)
bk = b0 + np.array([.05, -.62, .22]); weave = np.array([[tuple(bk + np.array([math.cos(t) * q, h, math.sin(t) * q])) for t in np.linspace(0, 6.2832, 12, endpoint=False)] for q, h in ((.13, 0), (.20, .12), (.22, .26), (.19, .26), (.16, .14))])
solid("basket", [skin(weave, [0] * 12, {0: (srgb("#b98a4e"), srgb("#d9ac68"))}, own=1.), limb([[tuple(bk + np.array([x, y, z])) for x, z in ((-.01, 0), (0, .01), (.01, 0), (0, -.01))] for y in (.24, .60)], T1, n=2, sub=1, own=1.)], PAINT)
NOW[0] = None

tree("shade", D["shadeTree"], 31); masses("low", D["low"], 41)
names = [n for n in D["arrangements"] if not opt.get("only") or n in opt["only"].split(",")]
for n in names:
    NOW[0] = n; A = D["arrangements"][n]
    for i, t in enumerate(A["planted"]): tree(f"{n}-{i}", t, 60 + i)
    masses(n, A["masses"], 80)
NOW[0] = None
# a few leaves already down, on the side the wind leaves them
r = random.Random(3); fallen = []
for i in range(46):
    x, zz = r.uniform(1.0, 5.5), r.uniform(43.5, 53.5); fallen.append(((x, Y + .07, zz), leaf((x, Y + .075, zz), r.uniform(.12, .2), (r.uniform(-1, 1), .05, r.uniform(-1, 1)), (r.uniform(-.2, .2), 1, r.uniform(-.2, .2)), srgb(r.choice(D["crimsonRamp"][1:4])))))
solid("fallen", [loose(q) for _, q in fallen], PAINT)

# ── the Gate's own two files
for fn in ("gate-arch-grown.glb", opt.get("face", "gate-face.glb")):
    before = set(sc.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, "public", "props", "way", fn)); root = bpy.data.objects.new("gate", None); sc.collection.objects.link(root)
    for o in set(sc.objects) - before - {root}:
        if o.parent is None: o.parent = root
    root.location = to_b((0, Y, 46))[0]
for m in bpy.data.materials:
    if m.use_nodes:
        for nn in m.node_tree.nodes:
            if nn.type == "BSDF_PRINCIPLED": nn.inputs["Specular IOR Level"].default_value = 0; nn.inputs["Roughness"].default_value = 1; nn.inputs["Metallic"].default_value = 0

# ── STAND-INS beyond the isle: flat hazed colours, only to judge the isle against
def hazed(name, h, k=.86):
    return glow_mat(name, tuple(c * k for c in srgb(h)))
def ell(c, s, h, name="far"):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, location=to_b(c)[0]); o = bpy.context.object; o.scale = (s[0], s[2], s[1]); o.data.materials.append(hazed(name, h)); o.visible_shadow = False; bpy.ops.object.shade_smooth(); return o
def slab(pts, h):
    me = bpy.data.meshes.new("far"); me.from_pydata([tuple(x) for x in to_b(pts)], [], [tuple(range(len(pts)))]); me.materials.append(hazed("far", h)); o = bpy.data.objects.new("far", me); sc.collection.objects.link(o); o.visible_shadow = False
ell((0, -5, 0), (13, 5, 13), "#c9a3b8"); slab([(-11, .2, 13), (11, .2, 13), (11, .2, -13), (-11, .2, -13)], "#e8cdb8")
for c, s, h in (((-7, 7.2, -4), (6.5, 2.2, 5), "#d9685f"), ((-4, 9, -5), (4.5, 1.7, 4), "#e07a66"), ((-7, 3, -4), (.7, 4, .7), "#8a5a78"), ((4.2, .3, -2), (3.6, 3.8, 3.6), "#d6cfe0"), ((-34, -2, -14), (15, 16, 12), "#b3a5cc"), ((-20, -4, -30), (9, 12, 9), "#c0b2d0"), ((12, -4, -60), (14, 14, 6), "#c4bbd6")): ell(c, s, h)
slab([(-38, 9, -16), (-26, 12, -16), (-12, 21, -16), (-24, 15, -16)], "#cf9aa6"); slab([(-34, 14, -17), (-24, 17, -17), (-12, 27, -17), (-22, 20.5, -17)], "#c993a6")
rows = [[(26 + 9 * math.sin(t * 1.5) - 15 * t * t, -16 + 52 * t, z_) for t in np.linspace(0, 1, 14)] for z_ in np.linspace(75, -120, 22)]; g = np.array(rows); me = bpy.data.meshes.new("water"); m_ = 14
me.from_pydata([tuple(x) for x in to_b(g.reshape(-1, 3))], [], [(i * m_ + j, i * m_ + j + 1, (i + 1) * m_ + j + 1, (i + 1) * m_ + j) for i in range(21) for j in range(13)]); o = bpy.data.objects.new("water", me); sc.collection.objects.link(o); me.materials.append(hazed("w1", "#6bbcc3")); me.materials.append(hazed("w2", "#72c0c6")); me.materials.append(hazed("w3", "#9fd2ce")); o.visible_shadow = False
for i, p in enumerate(me.polygons): p.material_index = 2 if i % 13 > 10 else (i * 7 // 5 + i // 13) % 2; p.use_smooth = True
slab([(-400, -17, 400), (400, -17, 400), (400, -17, -400), (-400, -17, -400)], "#e6c3cc")

# ── him, for size
fig = plain_mat("figure", srgb("#e2b48e")); him = person((0, Y, 46), fig, 1.5)

# ── light and air: late, low, from the lens's left
E = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try: sc.render.engine = e; break
    except TypeError: pass
try: sc.eevee.taa_render_samples = 12 if Q else 32
except Exception: pass
sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 93
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new; Lk = nt.links.new
lp, b1, b2, mx, ow, tc, sx, cr = N("ShaderNodeLightPath"), N("ShaderNodeBackground"), N("ShaderNodeBackground"), N("ShaderNodeMixShader"), N("ShaderNodeOutputWorld"), N("ShaderNodeTexCoord"), N("ShaderNodeSeparateXYZ"), N("ShaderNodeValToRGB")
b1.inputs[0].default_value = (.42, .42, .86, 1); b1.inputs[1].default_value = .62; Lk(tc.outputs["Generated"], sx.inputs[0]); Lk(sx.outputs[2], cr.inputs[0]); Lk(cr.outputs[0], b2.inputs[0])
cr.color_ramp.elements[0].position = 0; cr.color_ramp.elements[0].color = (*srgb("#ffd9a4"), 1); cr.color_ramp.elements[1].position = .55; cr.color_ramp.elements[1].color = (*srgb("#3f74bd"), 1); e = cr.color_ramp.elements.new(.2); e.color = (*srgb("#b7c0de"), 1)
Lk(lp.outputs["Is Camera Ray"], mx.inputs[0]); Lk(b1.outputs[0], mx.inputs[1]); Lk(b2.outputs[0], mx.inputs[2]); Lk(mx.outputs[0], ow.inputs[0])
s = bpy.data.lights.new("sun", "SUN"); s.color = (1, .74, .46); s.energy = 4.3; s.angle = .012; so = bpy.data.objects.new("sun", s); sc.collection.objects.link(so); so.rotation_euler = Vector(to_b(-SUN)[0]).to_track_quat("-Z", "Y").to_euler()
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.clip_start = .05; cd.clip_end = 900

# the lens as GT2's trial has it (tools/probes/gt2-wire.py): name, his place (x, z), lens, look, vertical degrees
SHOTS = {"behind": ((-.3, 54.4), (.45, 1.38, 57.0), (0, 2.3, 46), 46), "wake": ((-.3, 53.2), (.42, 2.86, 49.55), (0, 3.2, 46.4), 40), "two": ((-.3, 50.3), (.75, 1.18, 52.4), (.1, 2.4, 46.3), 48),
         "last0": ((0, 46.2), (.85, 1.45, 51.7), (0, 2.5, 46), 40), "last": ((0, 43.7), (.3, 1.75, 55.6), (0, 2.0, 46), 40), "back": ((-.3, 50.3), (-1.0, 1.41, 48.4), (-.18, 1.43, 50.3), 32), "plan": ((-.3, 50.3), None, None, 0)}
SIZE = {"phone": (844, 390), "pc": (1920, 1080)}
want = opt.get("shots", "behind,two,last0,last,back,plan").split(","); pc = opt.get("pc", "last").split(",")
for n in names:
    for k, objs in SETS.items():
        for o in objs: o.hide_render = not (k == n or (k == "tree-left" and n == "lean"))
    for q in want:
        at, pos, look, fov = SHOTS[q]; him.location = to_b((at[0], Y, at[1]))[0]
        if pos is None:
            cd.type = "ORTHO"; cd.ortho_scale = 25; cam.location = to_b((0, 60, 48))[0]; cam.rotation_euler = (0, 0, 0)
        else:
            cd.type = "PERSP"; cd.angle_y = math.radians(fov); p, t = Vector(to_b(pos)[0]), Vector(to_b(look)[0]); cam.location = p; cam.rotation_euler = (t - p).to_track_quat("-Z", "Y").to_euler()
        for size in (["phone"] + (["pc"] if q in pc else [])) if q != "plan" else ["plan"]:
            sc.render.resolution_x, sc.render.resolution_y = SIZE.get(size, (800, 800)); sc.render.filepath = os.path.join(OUTD, f"{n}-{q}-{size}.jpg"); bpy.ops.render.render(write_still=True); print("STILL", n, q, size, flush=True)
