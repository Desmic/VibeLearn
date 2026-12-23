"""AS2 (23 Dec 2026): what the three models of the way share. Blender 5.x, background only.

Everything is written in the game's own axes (x right, y up, z to the front, metres) and turned to Blender's on the way
in. A model is a list of pieces; each piece is (points, faces) plus how each shape key moves its points, so a key can
never change the topology. The paint is made once in Cycles (tone, dabs, worn edges, cool undersides, shut-in dark) and
baked into one picture per model; the exported materials are plain colour maps, because the game drops metal and gloss.
"""
import bpy, bmesh, math, os, random, sys
import numpy as np
from mathutils import Vector, Matrix, geometry
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
OUT = os.path.join(ROOT, "public", "props", "way")
SCRATCH = os.path.normpath(os.path.join(ROOT, "..", "..", "_scratch_review", "as2"))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
QUICK = "quick" in argv


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def fresh(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.name = name
    return bpy.context.scene


def smooth01(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Piece:
    """points in game axes, faces, a tone per face, a round/flat flag, and the moved points of each shape key"""
    def __init__(self, v, f, tone, smooth=False, local=False, keys=None, rough=1.0):
        self.v = np.asarray(v, float).reshape(-1, 3); self.f = [tuple(q) for q in f]
        self.tone = tone if isinstance(tone, list) else [tone] * len(self.f)
        self.smooth, self.local, self.keys, self.rough = smooth, local, dict(keys or {}), rough
        self.posed = None                        # another pose to unwrap and paint it in (a shut mouth hides its own throat)
        self.canvas = None                       # how much of its colour each face takes from the painted canvas (one number a face)
        self.away = 0                            # moving parts are painted standing apart, so none leaves its shadow on another

    def key(self, name, fn):
        self.keys[name] = np.asarray(fn(self.v.copy()), float); return self

    def move(self, fn):
        self.v = np.asarray(fn(self.v), float)
        for k in self.keys: self.keys[k] = np.asarray(fn(self.keys[k]), float)
        if self.posed is not None: self.posed = np.asarray(fn(self.posed), float)
        return self

    def mirrored(self, rename=None):
        m = np.array([-1, 1, 1.])
        ks = {(rename or {}).get(k, k): v * m for k, v in self.keys.items()}
        p = Piece(self.v * m, [tuple(reversed(q)) for q in self.f], list(self.tone), self.smooth, self.local, ks, self.rough); p.away = self.away; return p


def from_bm(bm, tone, **kw):
    bm.verts.ensure_lookup_table(); bm.verts.index_update()
    p = Piece([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], tone, **kw)
    bm.free(); return p


def plate(outline, inner=(), back=.12, bevel=.012, tone=(.8, .6, .3), jitter=.10, seed=1, segs=2, spread=1.0, extra=(), **kw):
    """a folded leaf: an outline and a few inner points, each with its height, drawn into facets; a back `back` behind;
    every edge bevelled. Each facet has its own tone a little off the leaf's (that is the painting's hand)."""
    pts = list(outline) + list(inner); n = len(outline)
    e = [(i, (i + 1) % n) for i in range(n)] + [tuple(x) for x in extra]
    _, _, tri, *_ = geometry.delaunay_2d_cdt([Vector(p[:2]) for p in pts], e, [list(range(n))], 1, 1e-5)
    bm = bmesh.new()
    front = [bm.verts.new(p) for p in pts]
    c = np.mean(np.array([p[:2] for p in outline]), axis=0)
    backv = [bm.verts.new((c[0] + (p[0] - c[0]) * spread, c[1] + (p[1] - c[1]) * spread, p[2] - back)) for p in outline]
    for t in tri: bm.faces.new([front[i] for i in t])
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((front[j], front[i], backv[i], backv[j]))
    bm.faces.new(list(reversed(backv)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # is the front facing out?
    if sum(f.normal.z * f.calc_area() for f in bm.faces if any(v in front for v in f.verts) and abs(f.normal.z) > .2) < 0:
        pass
    # nearly flat neighbours stay one facet
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(2.5), verts=bm.verts[:], edges=bm.edges[:])
    lay = bm.faces.layers.int.new("fac")
    for i, f in enumerate(bm.faces): f[lay] = i + 1
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bevel, segments=segs, affect="EDGES", profile=.5, clamp_overlap=True)
    r = random.Random(seed); tones = {}
    def tn(i):
        if i not in tones:
            k = 1 + r.uniform(-jitter, jitter); w = r.uniform(-jitter, jitter) * .5
            tones[i] = (tone[0] * k * (1 + w), tone[1] * k, tone[2] * k * (1 - w))
        return tones[i]
    bm.faces.index_update()
    tl = [tn(f[lay]) for f in bm.faces]
    return from_bm(bm, tl, **kw)


def ball(c, r, tone, u=20, v=12, **kw):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1)
    r = (r, r, r) if np.isscalar(r) else r
    for q in bm.verts: q.co = Vector((c[0] + q.co.x * r[0], c[1] + q.co.z * r[1], c[2] - q.co.y * r[2]))
    return from_bm(bm, tone, smooth=True, **kw)


def grid_faces(rows, cols, loop=False, flip=False):
    f = []
    for i in range(rows - 1):
        for j in range(cols if loop else cols - 1):
            k = (j + 1) % cols; q = (i * cols + j, i * cols + k, (i + 1) * cols + k, (i + 1) * cols + j)
            f.append(tuple(reversed(q)) if flip else q)
    return f


def tube(path, radii, tone, seg=8, up=(0, 0, 1), flat=1.0, cap=True, smooth=True, **kw):
    """a rod along a path; `flat` squashes it across `up` (a ribbon at .15)"""
    P = [Vector(p) for p in path]; n = len(P); rad = radii if hasattr(radii, "__len__") else [radii] * n
    v, f = [], []; upv = Vector(up)
    for i, p in enumerate(P):
        d = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        a = d.cross(upv)
        if a.length < 1e-4: a = d.cross(Vector((1, .01, 0)))
        a.normalize(); b = a.cross(d).normalized()
        for k in range(seg):
            t = 2 * math.pi * k / seg; v.append(p + a * math.cos(t) * rad[i] + b * math.sin(t) * rad[i] * flat)
    f = grid_faces(n, seg, loop=True, flip=False)
    if cap: f += [tuple(reversed(range(seg))), tuple(range((n - 1) * seg, n * seg))]
    # outward
    q = f[0]; c = sum((P[0], P[1]), Vector()) / 2; nn = (Vector(v[q[1]]) - Vector(v[q[0]])).cross(Vector(v[q[2]]) - Vector(v[q[0]]))
    if nn.dot(sum((Vector(v[i]) for i in q), Vector()) / 4 - c) < 0: f = [tuple(reversed(x)) for x in f]
    return Piece([tuple(x) for x in v], f, tone, smooth=smooth, **kw)


def fold(rails, bevel, tones, seed, closed=True, ends=True, jitter=.09, tone_fn=None, **kw):
    """a folded band: `rails` is a list of sections (each a ring of points); every strip is creased across, every facet
    toned by itself. tones: [(colour, share)]"""
    bm = bmesh.new(); rv = [[bm.verts.new(q) for q in r] for r in rails]; lay = bm.faces.layers.int.new("fac"); m = len(rails[0]); k = 1; cen = {}
    def add(vs):
        nonlocal k
        if len({tuple(round(c, 5) for c in v.co) for v in vs}) < 3: return
        f = bm.faces.new(vs); f[lay] = k; cen[k] = f.calc_center_median().copy(); k += 1
    for i in range(len(rv) - 1):
        for j in range(m if closed else m - 1):
            q = (rv[i][j], rv[i][(j + 1) % m], rv[i + 1][(j + 1) % m], rv[i + 1][j])
            for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])) if (i + j) % 2 else ((q[0], q[1], q[3]), (q[1], q[2], q[3])): add(t)
    if ends: add(rv[0]); add(rv[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.5), verts=bm.verts[:], edges=bm.edges[:])
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bevel, segments=2, affect="EDGES", profile=.5, clamp_overlap=True)
    r = random.Random(seed); tn = {}; tl = []
    for f in bm.faces:
        i = f[lay]
        if i not in tn:
            x, acc, base = r.random() * sum(w for _, w in tones), 0, tones[-1][0]
            for c, w in tones:
                acc += w
                if x <= acc: base = c; break
            if tone_fn and i in cen: base = tone_fn(cen[i], base)
            kk = r.uniform(1 - jitter, 1 + jitter); tn[i] = tuple(c * kk for c in base)
        tl.append(tn[i])
    return from_bm(bm, tl, **kw)


def leaf(c, s, d, up, tone):
    d = Vector(d).normalized(); u = Vector(up).normalized(); sd = d.cross(u).normalized(); u = sd.cross(d); c = Vector(c); h = [0, .35, .72, 1]; w = [.06, .42, .30, 0]
    v = [c + d * s * h[0]]
    for i in (1, 2): v += [c + d * s * h[i] - sd * s * w[i] - u * s * .10, c + d * s * h[i] + u * s * .04, c + d * s * h[i] + sd * s * w[i] - u * s * .10]
    v.append(c + d * s - u * s * .15); f = [(0, 2, 1), (0, 3, 2), (1, 2, 5, 4), (2, 3, 6, 5), (4, 5, 7), (5, 6, 7)]
    return Piece([tuple(x) for x in v] * 2, f + [tuple(i + 8 for i in reversed(q)) for q in f], tone, local=True)


REDS = [srgb(h) for h in ("#d92f3f", "#e8483a", "#b61f4a", "#f0654a", "#c42a5e")]; GREENS = [srgb(h) for h in ("#4e7d3f", "#7da34a", "#2f6b57")]


def surface(pieces):
    """the stone as something to lay things on: ask it for the nearest point, or cast a ray"""
    v, f = [], []
    for p in pieces: n = len(v); v += [Vector(q) for q in p.v]; f += [tuple(i + n for i in q) for q in p.f]
    return BVHTree.FromPolygons(v, f)


def spray(path, count, size, greens, seed, spreadr=.09, stem=.014, fwd=1., on=None, taper=False):
    """a creeper: its stem lies on the stone (`on`), short twigs leave the stem, every leaf leaves a twig (AS2-R18)"""
    r = random.Random(seed); pts, nor = [], []; q = [Vector(p) for p in path]; q = [a.lerp(b, k / 3) for a, b in zip(q, q[1:]) for k in range(3)] + [q[-1]]
    for p in q:
        n = Vector((0, .25, fwd))
        if on:
            co, nn, _, dist = on.find_nearest(p)
            if co is not None and dist < .7: p = co + nn * .018; n = nn + Vector((0, .25, 0))
        pts.append(p); nor.append(n.normalized())
    N = [tube(pts, [stem * (.3 if taper else 1)] + [stem] * (len(pts) - 2) + [stem * .3], srgb("#5f3a3a"), seg=5)]; nt = max(3, round(count / 7))
    for i in range(nt):
        t = min((i + r.random()) / nt, .999) * (len(pts) - 1) if i < nt - 1 else len(pts) - 1.001; k = int(t); p = pts[k].lerp(pts[k + 1], t - k); n = nor[k]
        d = (n * .75 + Vector((r.gauss(0, .7), r.gauss(.05, .6), r.gauss(0, .5)))).normalized(); w = spreadr * r.uniform(.9, 2.0); m = p + d * w * .55; e = p + d * w - Vector((0, w * .25, 0))
        N.append(tube([p, m, e], [stem * .45, stem * .32, stem * .15], srgb("#6d3a36"), seg=3, cap=False))
        for j in range(7):
            s = .15 + .85 * j / 6; b = p.lerp(m, s * 2) if s < .5 else m.lerp(e, s * 2 - 1); ld = d * (.5 + .7 * (j == 6)) + n * .25 + Vector((r.gauss(0, .75), r.gauss(-.05, .7), r.gauss(0, .55)))
            N.append(leaf(b, size * r.uniform(.8, 1.3), ld, (n.x + r.gauss(0, .3), n.y + .5, n.z + r.gauss(0, .2)), r.choice(GREENS if r.random() < greens else REDS)))
    return N


def rot(axis, deg, about):
    m = np.array(Matrix.Rotation(math.radians(deg), 3, axis)); a = np.array(about, float)
    return lambda v: (np.asarray(v, float) - a) @ m.T + a


def to_b(v):
    v = np.asarray(v, float).reshape(-1, 3); return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)


def build(name, pieces, pivot=(0, 0, 0), keys=(), smooth_angle=None):
    """one object from pieces; its origin at `pivot` (game axes)"""
    off = np.array(pivot, float); V, F, T, S, L, AW = [], [], [], [], [], []; CV, FP = [], []; K = {k: [] for k in keys}; n = 0
    for p in pieces:
        V.append(p.v - off); F += [tuple(i + n for i in q) for q in p.f]; T += p.tone; S += [p.smooth] * len(p.f); L += [p.local] * len(p.f); CV += list(p.canvas) if p.canvas is not None else [0.] * len(p.f); FP.append(getattr(p, "front", p.v))
        for k in keys: K[k].append(p.keys.get(k, p.v) - off)
        AW.append(np.tile([0, 0, 6. * p.away], (len(p.v), 1)) + (p.posed - p.v if p.posed is not None else 0)); n += len(p.v)
    V = to_b(np.concatenate(V)); me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in V], [], F); me.update()
    me.polygons.foreach_set("use_smooth", S)
    a = me.attributes.new("Tone", "FLOAT_COLOR", "FACE"); a.data.foreach_set("color", [c for t in T for c in (*t, 1)])
    b = me.attributes.new("Own", "FLOAT", "FACE"); b.data.foreach_set("value", [float(x) for x in L])
    if any(CV):                                  # where each point lies on the canvas, and how much of it shows
        a = me.attributes.new("Canv", "FLOAT", "FACE"); a.data.foreach_set("value", [float(x) for x in CV])
        a = me.attributes.new("Front", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", np.concatenate(FP).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = to_b(off)[0]
    rest = V.copy(); K = {k: to_b(np.concatenate(K[k])) for k in keys}; aw = np.concatenate(AW)
    if aw.any(): me.vertices.foreach_set("co", (V + to_b(aw)).ravel()); me.update()
    STORE[name] = (rest, K); 
    if not aw.any(): settle(o)
    return o


STORE = {}


def settle(o):
    """after the bake: every part back in its place, and the shape keys on"""
    if o.name not in STORE: return
    rest, K = STORE.pop(o.name); o.data.vertices.foreach_set("co", rest.ravel()); o.data.update()
    if K:
        o.shape_key_add(name="Basis")
        for k, v in K.items(): sk = o.shape_key_add(name=k); sk.data.foreach_set("co", v.ravel()); sk.value = 0


def uv_all(objs, margin=.004):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
        if not o.data.uv_layers: o.data.uv_layers.new(name="UVMap")
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin, area_weight=.3, correct_aspect=True)
    bpy.ops.object.mode_set(mode="OBJECT")


def paint_mat(scale=1.0, edge=.02, edge_tint="#ffe6b8", cool="#5b4a8e", dark="#2c2350", ao=.35, ao_k=.75, patch="#d98a6a", patch_k=.3, dab=.16, fleck=.5, cool_k=.2, strokes=(), cracks=None, hot=None, canvas=None):
    """the painter: emits the finished colour, for baking"""
    m = bpy.data.materials.new("paint"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, Lk = nt.nodes.new, nt.links.new
    def val(x): n = N("ShaderNodeValue"); n.outputs[0].default_value = x; return n.outputs[0]
    def math_(op, a, b=None, c=None, clamp=False):
        n = N("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate((a, b, c)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: Lk(x, n.inputs[i])
        return n.outputs[0]
    def mix(f, a, b, mode="MIX"):
        n = N("ShaderNodeMix"); n.data_type = "RGBA"; n.blend_type = mode
        s = [i for i in n.inputs if i.enabled]
        for sock, x in zip(s, (f, a, b)):
            if isinstance(x, (int, float)): sock.default_value = x
            elif isinstance(x, tuple): sock.default_value = (*x, 1)
            else: Lk(x, sock)
        return next(o for o in n.outputs if o.enabled)
    def step(x, a, b): return math_("SMOOTHSTEP", x, a, b) if False else ramp(x, a, b)
    def ramp(x, a, b):
        n = N("ShaderNodeMapRange"); n.interpolation_type = "SMOOTHSTEP"; Lk(x, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
    tone = N("ShaderNodeAttribute"); tone.attribute_name = "Tone"; own = N("ShaderNodeAttribute"); own.attribute_name = "Own"
    geo = N("ShaderNodeNewGeometry"); pos = geo.outputs["Position"]
    # a brush's wander
    w = N("ShaderNodeTexNoise"); w.inputs["Scale"].default_value = 3.2 * scale; Lk(pos, w.inputs["Vector"])
    wv = N("ShaderNodeVectorMath"); wv.operation = "MULTIPLY_ADD"; Lk(w.outputs["Color"], wv.inputs[0]); wv.inputs[1].default_value = (.22 / scale,) * 3; Lk(pos, wv.inputs[2])
    st = N("ShaderNodeMapping"); Lk(wv.outputs[0], st.inputs["Vector"]); st.inputs["Rotation"].default_value = (.3, .5, .6); st.inputs["Scale"].default_value = (1, 1, .42)
    vo = N("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 11 * scale; Lk(st.outputs[0], vo.inputs["Vector"])
    sep = N("ShaderNodeSeparateColor"); Lk(vo.outputs["Color"], sep.inputs[0])
    vb = N("ShaderNodeTexVoronoi"); vb.inputs["Scale"].default_value = 4.2 * scale; Lk(st.outputs[0], vb.inputs["Vector"]); sb = N("ShaderNodeSeparateColor"); Lk(vb.outputs["Color"], sb.inputs[0])
    c = tone.outputs["Color"]
    k = math_("ADD", math_("MULTIPLY", math_("SUBTRACT", sep.outputs[0], .5), dab * 2), math_("MULTIPLY", math_("SUBTRACT", sb.outputs[0], .5), dab * 1.6))
    g = N("ShaderNodeCombineColor"); kk = math_("ADD", 1.0, k)
    for i in range(3): Lk(kk, g.inputs[i])
    c = mix(1.0, c, g.outputs[0], "MULTIPLY")
    # patches of the neighbour's colour, warm and cool, with a hard painted border
    bw = N("ShaderNodeRGBToBW"); Lk(tone.outputs["Color"], bw.inputs[0]); lum = N("ShaderNodeCombineColor"); lv = math_("MULTIPLY", bw.outputs[0], 2.2, clamp=True)
    for i in range(3): Lk(lv, lum.inputs[i])     # a patch is never brighter than what it lies on
    c = mix(math_("MULTIPLY", ramp(sb.outputs[1], .72, .74), patch_k), c, mix(1.0, srgb(patch), lum.outputs[0], "MULTIPLY"))
    c = mix(math_("MULTIPLY", ramp(sep.outputs[1], .82, .84), cool_k), c, mix(1.0, srgb(cool), lum.outputs[0], "MULTIPLY"))
    # broken strokes, as in painting 34 and sheet 58: long hard-edged shards of a neighbour's colour, gathered in places
    # strokes: [(colour, share, strength, size, turn, stretch)]
    fine = N("ShaderNodeTexNoise"); fine.inputs["Scale"].default_value = 34 * scale; Lk(pos, fine.inputs["Vector"]); fv = fine.outputs[0]
    for i, (h, share, kk_, sz, turn, stretch) in enumerate(strokes):
        mp = N("ShaderNodeMapping"); Lk(wv.outputs[0], mp.inputs["Vector"]); mp.inputs["Rotation"].default_value = turn; mp.inputs["Scale"].default_value = (1, 1, stretch); mp.inputs["Location"].default_value = (i * 3.7, i * 1.3, i * 2.1)
        vs = N("ShaderNodeTexVoronoi"); vs.inputs["Scale"].default_value = sz * scale; Lk(mp.outputs[0], vs.inputs["Vector"]); ss = N("ShaderNodeSeparateColor"); Lk(vs.outputs["Color"], ss.inputs[0])
        gt = N("ShaderNodeTexNoise"); gt.inputs["Scale"].default_value = 1.7 * scale; Lk(mp.outputs[0], gt.inputs["Vector"])
        pick = math_("ADD", ss.outputs[0], math_("MULTIPLY", math_("SUBTRACT", gt.outputs[0], .5), .55)); m_ = math_("MULTIPLY", ramp(pick, 1 - share - .01, 1 - share + .01), ramp(fv, .27, .33))
        m_ = math_("MULTIPLY", m_, math_("LESS_THAN", own.outputs["Fac"], .95))      # brows, lids and pages keep their own plain colour
        c = mix(math_("MULTIPLY", m_, kk_), c, mix(1.0, srgb(h), lum.outputs[0], "MULTIPLY"))
    if cracks:                                   # thin drawn lines between the planes of colour: (size, width, strength, colour)
        ve = N("ShaderNodeTexVoronoi"); ve.feature = "DISTANCE_TO_EDGE"; ve.inputs["Scale"].default_value = cracks[0] * scale; Lk(st.outputs[0], ve.inputs["Vector"])
        cm = math_("MULTIPLY", math_("SUBTRACT", 1.0, ramp(ve.outputs["Distance"], cracks[1] * .5, cracks[1])), ramp(fv, .44, .56)); cm = math_("MULTIPLY", cm, math_("LESS_THAN", own.outputs["Fac"], .95)); c = mix(math_("MULTIPLY", cm, cracks[2]), c, mix(1.0, srgb(cracks[3]), lum.outputs[0], "MULTIPLY"))
    # a painted canvas (picture, x0, x1, y0, y1), laid on by the face's own front view; the brush above only breathes on it
    cw = None
    if canvas:
        ca = N("ShaderNodeAttribute"); ca.attribute_name = "Canv"; cw = ca.outputs["Fac"]; fr = N("ShaderNodeAttribute"); fr.attribute_name = "Front"
        mp = N("ShaderNodeMapping"); Lk(fr.outputs["Vector"], mp.inputs["Vector"]); im, x0, x1, y0, y1 = canvas
        mp.inputs["Scale"].default_value = (1 / (x1 - x0), 1 / (y1 - y0), 0); mp.inputs["Location"].default_value = (-x0 / (x1 - x0), -y0 / (y1 - y0), 0)
        ti = N("ShaderNodeTexImage"); ti.image = im; ti.extension = "EXTEND"; Lk(mp.outputs[0], ti.inputs["Vector"]); c = mix(cw, c, ti.outputs[0])
    nolid = math_("LESS_THAN", own.outputs["Fac"], 2.5)      # a lid (local=3) is painted as it looks when shut, so it takes no sky and no shade here
    # planes that look up are warmer and lighter, planes that look down cooler
    nz = N("ShaderNodeSeparateXYZ"); Lk(geo.outputs["Normal"], nz.inputs[0]); z = nz.outputs[2]
    c = mix(math_("MULTIPLY", math_("MULTIPLY", ramp(z, .15, .95), .22), nolid), c, srgb("#fff0cf"))
    under = math_("MULTIPLY", ramp(math_("MULTIPLY", z, -1), .05, .9), .42)
    cu = mix(1.0, c, srgb("#8f7fc0"), "MULTIPLY"); c = mix(math_("MULTIPLY", under, nolid), c, cu)
    # worn edges, broken by the brush
    if edge:
        bv = N("ShaderNodeBevel"); bv.samples = 8; bv.inputs["Radius"].default_value = edge
        dt = N("ShaderNodeVectorMath"); dt.operation = "DOT_PRODUCT"; Lk(bv.outputs[0], dt.inputs[0]); Lk(geo.outputs["Normal"], dt.inputs[1])
        em = math_("MULTIPLY", ramp(math_("SUBTRACT", 1.0, dt.outputs["Value"]), .008, .07), ramp(sep.outputs[2], .25, .45)); clean = math_("LESS_THAN", own.outputs["Fac"], 1.5); em = math_("MULTIPLY", em, clean); em = math_("MULTIPLY", em, math_("SUBTRACT", 1.0, math_("MULTIPLY", cw, .45))) if canvas else em      # (a piece with local=2, paper or a lid, has no worn edge)
        aoi = N("ShaderNodeAmbientOcclusion"); aoi.inside = True; aoi.samples = 8; aoi.only_local = True; aoi.inputs["Distance"].default_value = edge * 2.5
        c = mix(math_("MULTIPLY", math_("MULTIPLY", em, .75), ramp(aoi.outputs["AO"], .3, .75)), c, srgb(edge_tint))
        if hot:                                  # where the edge tint breaks off, a hot line of the painter's under-colour
            hm = math_("MULTIPLY", ramp(math_("SUBTRACT", 1.0, dt.outputs["Value"]), .02, .10), math_("SUBTRACT", 1.0, ramp(sep.outputs[2], .25, .45))); hm = math_("MULTIPLY", hm, clean); hm = math_("MULTIPLY", hm, math_("SUBTRACT", 1.0, math_("MULTIPLY", cw, .75))) if canvas else hm; c = mix(math_("MULTIPLY", hm, .8), c, srgb(hot))
    # flecks
    if fleck:
        vf = N("ShaderNodeTexVoronoi"); vf.inputs["Scale"].default_value = 26 * scale; Lk(st.outputs[0], vf.inputs["Vector"]); sf = N("ShaderNodeSeparateColor"); Lk(vf.outputs["Color"], sf.inputs[0])
        fm = math_("MULTIPLY", math_("SUBTRACT", 1.0, ramp(vf.outputs["Distance"], .16, .24)), ramp(sf.outputs[0], .84, .85))
        c = mix(math_("MULTIPLY", fm, fleck), c, srgb("#6b3f4a"))
    # the shut-in dark
    a1 = N("ShaderNodeAmbientOcclusion"); a1.samples = 16; a1.inputs["Distance"].default_value = ao
    a2 = N("ShaderNodeAmbientOcclusion"); a2.samples = 16; a2.only_local = True; a2.inputs["Distance"].default_value = ao * .25
    av = N("ShaderNodeMix"); av.data_type = "FLOAT"; s = [i for i in av.inputs if i.enabled]; Lk(own.outputs["Fac"], s[0]); Lk(a1.outputs["AO"], s[1]); s[2].default_value = .86
    occ = math_("MULTIPLY", math_("SUBTRACT", 1.0, ramp(next(o for o in av.outputs if o.enabled), .12, .92)), ao_k)
    cd = mix(.62, mix(1.0, c, srgb("#7a62a8"), "MULTIPLY"), srgb(dark)); c = mix(occ, c, cd)
    em = N("ShaderNodeEmission"); Lk(c, em.inputs[0]); out = N("ShaderNodeOutputMaterial"); Lk(em.outputs[0], out.inputs[0])
    return m


def bake(groups, img_name, size, margin=6, samples=24):
    """groups: [(objects, paint material)]; all into one picture"""
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 6 if QUICK else samples; sc.cycles.use_denoising = False
    sc.render.threads_mode = "FIXED"; sc.render.threads = 4
    if QUICK: size = size // 2
    img = bpy.data.images.new(img_name, size, size, alpha=False); img.generated_color = (.62, .36, .14, 1); img.pixels.foreach_set(np.tile(np.array([.62, .36, .14, 1], np.float32), size * size));      # (a sliver too thin for the bake keeps this, not black)
    img.colorspace_settings.name = "sRGB"
    for objs, mat in groups:
        nt = mat.node_tree; n = nt.nodes.new("ShaderNodeTexImage"); n.image = img; nt.nodes.active = n
        for o in objs: o.data.materials.clear(); o.data.materials.append(mat)
    for objs, mat in groups:
        for o in objs:
            bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type="EMIT", margin=margin, use_clear=False)
    os.makedirs(SCRATCH, exist_ok=True)
    img.filepath_raw = os.path.join(SCRATCH, img_name + ".png"); img.file_format = "PNG"; img.save()
    return img


def flat_mat(name, img=None, color=(1, 1, 1), emit=None, strength=1.0, double=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED") if nt.nodes else None
    if not b:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled"); o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(b.outputs[0], o.inputs[0])
    b.inputs["Roughness"].default_value = .95; b.inputs["Metallic"].default_value = 0; b.inputs["Base Color"].default_value = (*color, 1)
    if img:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = img; nt.links.new(t.outputs[0], b.inputs["Base Color"])
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    m.use_backface_culling = not double
    return m


def dress(objs, mat):
    for o in objs:
        o.data.materials.clear(); o.data.materials.append(mat)
        for a in ("Tone", "Own", "Canv", "Front"):
            if a in o.data.attributes: o.data.attributes.remove(o.data.attributes[a])


def export(fname, draco=True, morphs=False, morph_normals=True):
    os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, fname)
    kw = dict(export_format="GLB", export_yup=True, export_apply=not morphs, export_materials="EXPORT", export_image_format="JPEG", export_jpeg_quality=88, export_image_quality=88,
              export_animations=False, export_cameras=False, export_lights=False, export_draco_mesh_compression_enable=draco, export_draco_mesh_compression_level=6)
    if morphs: kw.update(export_morph=True, export_morph_normal=morph_normals, export_morph_tangent=False)
    known = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
    bpy.ops.export_scene.gltf(filepath=p, **{k: v for k, v in kw.items() if k in known})
    print("EXPORTED", p, os.path.getsize(p)); return p
