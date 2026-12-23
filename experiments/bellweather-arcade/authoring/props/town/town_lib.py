"""TN1 (23 Dec 2026): the town's one hand. Blender 5.x, background only. (task TN1)

Everything here is made from one form: a sheet folded once, with one side that curls and an end that runs out to a point.
`sail` is that sheet; `limb` is the same fold standing up as a leg, a post or a wall. Both are smooth along their length and
creased only where they are folded. The paint follows the fold: every surface carries its own along / across in metres, so
strokes lie the way a painter would have pulled them.

Written in the game's axes (x right, y up, z to the front, metres), as way_lib is; way_lib gives the leaves, bake and export.
"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "way"))
import way_lib
from way_lib import srgb, to_b, leaf, uv_all, flat_mat, export, bake, fresh, REDS, GREENS, ROOT
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector
way_lib.OUT = os.path.join(ROOT, "public", "props", "town")
way_lib.SCRATCH = os.path.normpath(os.path.join(ROOT, "..", "..", "_scratch_review", "tn1"))
SCRATCH = way_lib.SCRATCH

C = {k: srgb(v) for k, v in dict(
    cream="#fbdcae", stone="#f6cba2", blush="#ea9a7c", lilac="#ad97cc", slate="#7c84c0", sea="#7fb0bd",
    red="#e63f2c", ember="#f4693a", wine="#b3233f", plum="#6e2a5c", rim="#ffe9c4", ink="#33264f", gold="#ffc25e", soil="#4a2f3d").items()}


class Part:
    """points, faces, and per corner: colour, and where it lies on its own sheet (along, across, sheet)"""
    def __init__(self, v, f, col, flow, own=0.):
        self.v = np.asarray(v, float); self.f = f; self.col = col; self.flow = flow; self.own = own

    def move(self, fn): self.v = np.asarray(fn(self.v), float); return self


_id = [0]


class Turn:
    """a side that changes its colour where the wall turns into the roof: (foot, up to the turn, from the turn, the end)"""
    def __init__(self, *q): self.q = [C[x] if isinstance(x, str) else x for x in q]; self.at = .5
    def at_(self, t, tm): a, b, c, d = self.q; r = self.at; s = t / r if tm < r else (t - r) / (1 - r); u, v = (a, b) if tm < r else (c, d); return tuple(u[i] + (v[i] - u[i]) * s for i in range(3))


def spline(K, n, crisp=False, turn=None):
    """a smooth way through the key rows K (k, m, 3), n rows"""
    K = np.asarray(K, float); k = len(K)
    if crisp:                                                  # straight from key to key: a fold across as well, at every key
        r = max(2, round((n - 1) / (k - 1))); return np.array([K[i] + (K[i + 1] - K[i]) * j / r for i in range(k - 1) for j in range(r)] + [K[-1]])
    if turn:                                                  # smooth to the fold and smooth after it, broken only there
        r = turn_row(k, n, turn); return np.concatenate([spline(K[:turn + 1], r + 1), spline(K[turn:], n - r)[1:]])
    P = np.concatenate([[2 * K[0] - K[1]], K, [2 * K[-1] - K[-2]]]); out = []
    for t in np.linspace(0, k - 1, n):
        i = min(int(t), k - 2); s = t - i; a, b, c, d = P[i:i + 4]
        out.append(.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s ** 3))
    return np.array(out)


def turn_row(k, n, turn): return max(2, round((n - 1) * turn / (k - 1)))


def skin(rows, side, tones, own=0.):
    """close a grid of rings. side[j]: which fold the strip j to j+1 belongs to. tones[s]: (colour at the start, colour at the end)"""
    n, m = rows.shape[:2]; _id[0] += 1; sid = _id[0]
    v = rows.reshape(-1, 3); f, col, flow = [], [], []
    al = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(rows.mean(1), axis=0), axis=1))])
    wd = np.linalg.norm(np.roll(rows, -1, 1) - rows, axis=2); ac = np.concatenate([np.zeros((n, 1)), np.cumsum(wd, 1)], 1)
    ac = ac - ac[:, -1:] / 2
    def tone(s, t, tm):
        if isinstance(tones[s], Turn): return tones[s].at_(t, tm)
        a, b = tones[s]; return tuple(a[q] + (b[q] - a[q]) * t for q in range(3))
    for i in range(n - 1):
        for j in range(m):
            k = (j + 1) % m; s = side[j]
            f.append((i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j)); t0, t1 = i / (n - 1), (i + 1) / (n - 1)
            tm = (t0 + t1) / 2; col.append([tone(s, t0, tm), tone(s, t0, tm), tone(s, t1, tm), tone(s, t1, tm)])
            flow.append([(al[i], ac[i, j], sid * 3.1 + s * 1.7), (al[i], ac[i, j + 1], sid * 3.1 + s * 1.7), (al[i + 1], ac[i + 1, j + 1], sid * 3.1 + s * 1.7), (al[i + 1], ac[i + 1, j], sid * 3.1 + s * 1.7)])
    for i, r in ((0, range(m - 1, -1, -1)), (n - 1, range(m))):
        c = tuple(i * m + j for j in r); f.append(c); t = i / (n - 1)
        col.append([tone(side[0], t, t)] * m); flow.append([(v[q][0] + v[q][2], v[q][1] + v[q][2], sid * 3.1 + 9) for q in c])
    P = v; vol = 0.
    for q in f:
        a = P[q[0]]
        for x, y in zip(q[1:], q[2:]): vol += np.dot(a, np.cross(P[x], P[y]))
    if vol < 0: f = [tuple(reversed(q)) for q in f]; col = [list(reversed(q)) for q in col]; flow = [list(reversed(q)) for q in flow]
    return Part(v, f, col, flow, own)


def sheet(lines, top, under, thick=.12, n=40, sub=4, sag=0., rim="rim", edge=.35, crisp=False, turn=None):
    """the folded sheet: `lines` are its creases from the back edge to the front one, each a list of the same number of points; between
    two lines lies one side of a fold, with its colour on top and below (start, end). sag hollows each side (one number, or one a side)"""
    L = [spline(np.asarray(q, float)[:, None, :], n, crisp, turn)[:, 0] for q in lines]; F = len(L) - 1; sg = sag if hasattr(sag, "__len__") else [sag] * F
    def c(q):
        if isinstance(q, Turn): q.at = turn_row(len(lines[0]), n, turn) / (n - 1); return q
        return tuple(C[x] if isinstance(x, str) else x for x in q)
    N, W = [], []                                                 # (with a turn the first side of the sheet is the wall's outside and the roof's top)
    tan = np.gradient(sum(L) / len(L), axis=0)
    for j in range(F):
        x = np.cross(L[j + 1] - L[j], tan); l = np.linalg.norm(x, axis=1, keepdims=True); x = x / np.maximum(l, 1e-6)
        N.append(x if turn else np.where(x[:, 1:2] < 0, -x, x)); W.append(np.linalg.norm(L[j + 1] - L[j], axis=1))
    def ease(A, reach, times):                                    # round the turn a little, or the inside of the fold crosses itself
        r = turn_row(len(lines[0]), n, turn)
        for _ in range(times): q = A.copy(); i = np.arange(max(1, r - reach), min(len(A) - 1, r + reach + 1)); q[i] = A[i] * .5 + (A[i - 1] + A[i + 1]) * .25; A = q
        return A
    if turn: N = [(lambda q: q / np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-6))(ease(q, 5, 8)) for q in N]
    cols, nn = [L[0]], [N[0]]
    for j in range(F):
        for i in range(1, sub + 1):
            t = i / sub; cols.append(L[j] + (L[j + 1] - L[j]) * t - N[j] * (W[j] * sg[j] * 4 * t * (1 - t))[:, None]); nn.append(N[j] if i < sub or j == F - 1 else (N[j] + N[j + 1]) / 2)
    top_ = np.stack(cols, 1); nn = np.stack(nn, 1); m = top_.shape[1]; w = sum(W)
    prof = np.array([edge + (1 - edge) * min(1, 2.2 * min(j, m - 1 - j) / (m - 1)) for j in range(m)]); ends = np.minimum(1, w / max(w.max() * .45, 1e-6))
    bot = top_ - nn * ((np.interp(np.linspace(0, 1, len(ends)), np.linspace(0, 1, len(thick)), thick) if hasattr(thick, '__len__') else np.full(len(ends), thick))[:, None] * prof[None, :] * ends[:, None])[:, :, None]
    if turn: bot = ease(bot, 4, 4)
    ring = np.concatenate([top_, bot[:, ::-1]], 1)
    side = [j for j in range(F) for _ in range(sub)] + [99] + [50 + j for j in reversed(range(F)) for _ in range(sub)] + [99]
    tn = {99: c((rim, rim))}; tn.update({j: c(q) for j, q in enumerate(top)}); tn.update({50 + j: c(q) for j, q in enumerate(under)})
    return skin(ring, side, tn)


def sail(A, K, B, thick=.12, n=40, sub=5, sag=(.0, .0), top=(("ember", "red"), ("red", "wine")), under=(("plum", "blush"), ("wine", "gold")), rim=("rim", "rim"), edge=.35):
    """the simplest sheet: one edge, the crease, the other edge"""
    return sheet([A, K, B], top, under, thick, n, sub, sag, rim[0], edge)


def limb(keys, tones, n=28, sub=4, hollow=.05, own=0., crisp=False):
    """the fold standing: rings of corner points from the foot up; the corners are the creases. tones: one (start, end) a side.
    hollow bends each side in between its creases (one number, or one a side)"""
    R = spline(np.asarray(keys, float), n, crisp); m = R.shape[1]; cols, side = [], []; cen = R.mean(1, keepdims=True)[:, 0]
    hw = hollow if hasattr(hollow, "__len__") else [hollow] * m
    for j in range(m):
        p, q = R[:, j], R[:, (j + 1) % m]; mid = (p + q) / 2; inn = cen - mid; inn /= np.maximum(np.linalg.norm(inn, axis=1, keepdims=True), 1e-6); w = np.linalg.norm(q - p, axis=1, keepdims=True)
        for t in np.linspace(0, 1, sub, endpoint=False): cols.append(p + (q - p) * t + inn * w * hw[j] * 4 * t * (1 - t)); side.append(j)
    return skin(np.stack(cols, 1), side, {j: tuple(C[x] if isinstance(x, str) else x for x in tones[j]) for j in range(m)}, own)


def loose(piece, own=1.):
    """a way_lib Piece (a leaf) as a part"""
    f = [tuple(q) for q in piece.f]
    return Part(piece.v, f, [[t] * len(q) for q, t in zip(f, piece.tone)], [[(piece.v[i][0], piece.v[i][1], piece.v[i][2]) for i in q] for q in f], own)


def bush(at, r, count, size, seed, greens=.12, flat=.6, lean=(0, 0, 0)):
    """crimson planting: pointed leaves in tilted hands of five, the way the painting's trees are cut"""
    q = random.Random(seed); out = []
    for i in range(count):
        a, h = q.random() * 6.283, q.random(); rr = math.sqrt(1 - (h * .92) ** 2) * q.uniform(.55, 1)
        d = Vector((math.cos(a) * rr, h, math.sin(a) * rr)); c = Vector(at) + Vector((d.x * r, d.y * r * flat, d.z * r)) + Vector(lean) * h
        up = (d + Vector((0, .6, 0))).normalized(); g = q.random() < greens; pal = GREENS if g else REDS
        side = up.cross(Vector((math.cos(a + 1), .1, math.sin(a + 1)))).normalized(); b0 = q.random() * 6
        for k in range(5):
            t = b0 + k * 1.2566; ld = (side * math.cos(t) + up.cross(side) * math.sin(t) + up * .15 + d * .75).normalized()
            out.append(loose(leaf(c, size * q.uniform(.75, 1.25), ld, up, q.choice(pal))))
    return out


def join(name, parts, angle=17):
    """one object; smooth but for the folds"""
    V, F, CO, FL, OW, n = [], [], [], [], [], 0
    for p in parts:
        V.append(p.v); F += [tuple(i + n for i in q) for q in p.f]; n += len(p.v)
        for q in p.col: CO += [(*c, 1.) for c in q]
        for q in p.flow: FL += list(q)
        OW += [p.own] * len(p.f)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in to_b(np.concatenate(V))], [], F); me.update()
    a = me.attributes.new("Tone", "FLOAT_COLOR", "CORNER"); a.data.foreach_set("color", np.array(CO, np.float32).ravel())
    a = me.attributes.new("Flow", "FLOAT_VECTOR", "CORNER"); a.data.foreach_set("vector", np.array(FL, np.float32).ravel())
    a = me.attributes.new("Own", "FLOAT", "FACE"); a.data.foreach_set("value", np.array(OW, np.float32))
    me.polygons.foreach_set("use_smooth", [True] * len(F))
    bm = bmesh.new(); bm.from_mesh(me)
    for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < math.radians(angle)
    bm.to_mesh(me); bm.free(); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def paint(size=1., lit=False, edge=.02, ao=.6, ao_k=.8, bold=1.):
    """the painter. Broad flat strokes along the fold with broken ends, a few of a neighbour's colour, a pale worn crease, cool
    undersides, violet-blue where it is shut in. lit=False emits the finished colour (for the bake); lit=True is lit (for a still)."""
    m = bpy.data.materials.new("town-paint"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, Lk = nt.nodes.new, nt.links.new
    def put(sock, x):
        if isinstance(x, (int, float)): sock.default_value = x
        elif isinstance(x, tuple): sock.default_value = (*x, 1) if len(sock.default_value) == 4 else x
        else: Lk(x, sock)
    def mt(op, *a, clamp=False):
        n = N("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate(a): put(n.inputs[i], x)
        return n.outputs[0]
    def mix(f, a, b, mode="MIX"):
        n = N("ShaderNodeMix"); n.data_type = "RGBA"; n.blend_type = mode; s = [i for i in n.inputs if i.enabled]
        for q, x in zip(s, (f, a, b)): put(q, x)
        return next(o for o in n.outputs if o.enabled)
    def ramp(x, a, b):
        n = N("ShaderNodeMapRange"); n.interpolation_type = "SMOOTHSTEP"; Lk(x, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
    def attr(k, o): n = N("ShaderNodeAttribute"); n.attribute_name = k; return n.outputs[o]
    def noise(v, s, det=2.): n = N("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = s; n.inputs["Detail"].default_value = det; Lk(v, n.inputs["Vector"]); return n
    def cells(v, sc, turn, off, s):                            # long cells: (random a, random b, random c, distance to the edge)
        mp = N("ShaderNodeMapping"); Lk(v, mp.inputs["Vector"]); mp.inputs["Scale"].default_value = (sc[0] * s, sc[1] * s, 1); mp.inputs["Rotation"].default_value = (0, 0, turn); mp.inputs["Location"].default_value = (off, off * .7, off)
        o = N("ShaderNodeTexVoronoi"); o.inputs["Scale"].default_value = 1; Lk(mp.outputs[0], o.inputs["Vector"]); q = N("ShaderNodeSeparateColor"); Lk(o.outputs["Color"], q.inputs[0]); return q.outputs
    tone, own, flow = attr("Tone", "Color"), attr("Own", "Fac"), attr("Flow", "Vector"); s = 1 / size
    geo = N("ShaderNodeNewGeometry"); plain = mt("LESS_THAN", own, .5)
    w = noise(flow, 1.6 * s); f2 = N("ShaderNodeVectorMath"); f2.operation = "MULTIPLY_ADD"; Lk(w.outputs["Color"], f2.inputs[0]); f2.inputs[1].default_value = (.12 * size, .07 * size, 0); Lk(flow, f2.inputs[2]); fv = f2.outputs[0]
    # a dry brush: strokes break up along their own direction
    dm = N("ShaderNodeMapping"); Lk(flow, dm.inputs["Vector"]); dm.inputs["Scale"].default_value = (2.2 * s, 26 * s, 1); dry = noise(dm.outputs[0], 1., 3.).outputs[0]
    c = tone; bw = N("ShaderNodeRGBToBW"); Lk(tone, bw.inputs[0]); lum = N("ShaderNodeCombineColor"); lv = mt("ADD", mt("MULTIPLY", bw.outputs[0], 1.15), .12)
    for i in range(3): Lk(lv, lum.inputs[i])
    # the big planes, then the strokes over them
    A, Bc = cells(fv, (.42, .95), .62, 0, s), cells(fv, (1.2, 3.1), -.38, 5.3, s)
    k = mt("ADD", mt("MULTIPLY", mt("SUBTRACT", A[0], .5), .30 * bold), mt("MULTIPLY", mt("SUBTRACT", Bc[0], .5), .20 * bold)); g = N("ShaderNodeCombineColor"); kk = mt("ADD", 1., k)
    put(g.inputs[0], mt("ADD", 1., mt("MULTIPLY", k, .8))); put(g.inputs[1], kk); put(g.inputs[2], mt("ADD", 1., mt("MULTIPLY", k, 1.1)))
    c = mix(plain, c, mix(1., c, g.outputs[0], "MULTIPLY"))
    def stroke(c, cell, ch, share, col, power, brk=.42):
        q = mt("MULTIPLY", mt("GREATER_THAN", cell[ch], 1 - share), ramp(dry, brk - .02, brk + .02)); q = mt("MULTIPLY", mt("MULTIPLY", q, plain), power)
        return mix(q, c, mix(1., c, col, "MULTIPLY"))
    c = stroke(c, A, 1, .20, (1.12, .72, .52), .80 * bold, .31); c = stroke(c, A, 2, .22, (.78, .78, 1.45), .85 * bold, .31)
    c = stroke(c, Bc, 1, .13, (1.2, .56, .36), .9 * bold, .40); c = stroke(c, Bc, 2, .10, (.62, .62, 1.45), .75 * bold, .40)
    D = cells(fv, (1.7, 5.2), .5, 11.1, s); c = stroke(c, D, 0, .08, (1.25, 1.25, 1.2), .9 * bold, .46); c = stroke(c, D, 1, .035, (.62, .22, .38), .7 * bold, .46)
    # sky on what looks up, cool below
    z = N("ShaderNodeSeparateXYZ"); Lk(geo.outputs["Normal"], z.inputs[0]); z = z.outputs[2]
    c = mix(mt("MULTIPLY", mt("MULTIPLY", ramp(z, .1, .95), .06), plain), c, srgb("#ffeccb"))
    c = mix(mt("MULTIPLY", ramp(mt("MULTIPLY", z, -1.), .05, .9), .30), c, mix(1., c, srgb("#a08cd8"), "MULTIPLY"))
    if edge:                                                   # the crease, worn pale
        bv = N("ShaderNodeBevel"); bv.samples = 8; bv.inputs["Radius"].default_value = edge; dt = N("ShaderNodeVectorMath"); dt.operation = "DOT_PRODUCT"; Lk(bv.outputs[0], dt.inputs[0]); Lk(geo.outputs["Normal"], dt.inputs[1])
        ai = N("ShaderNodeAmbientOcclusion"); ai.inside = True; ai.samples = 8; ai.only_local = True; ai.inputs["Distance"].default_value = edge * 2.5
        e = mt("MULTIPLY", ramp(mt("SUBTRACT", 1., dt.outputs["Value"]), .006, .05), ramp(ai.outputs["AO"], .3, .7)); e = mt("MULTIPLY", mt("MULTIPLY", e, ramp(dry, .36, .44)), plain)
        c = mix(mt("MULTIPLY", e, .85), c, srgb("#fff0d2"))
    a1 = N("ShaderNodeAmbientOcclusion"); a1.samples = 12; a1.inputs["Distance"].default_value = ao
    oc = mt("MULTIPLY", mt("SUBTRACT", 1., ramp(a1.outputs["AO"], .15, .9)), ao_k)
    c = mix(oc, c, mix(.45, mix(1., c, srgb("#7c66c0"), "MULTIPLY"), srgb("#33264f")))
    em = N("ShaderNodeEmission"); Lk(c, em.inputs[0]); out = N("ShaderNodeOutputMaterial")
    if lit: d = N("ShaderNodeBsdfDiffuse"); Lk(c, d.inputs[0]); Lk(d.outputs[0], out.inputs[0])
    else: Lk(em.outputs[0], out.inputs[0])
    return m


def lit_mat(name, size=1., k=1.):
    """a warm room behind paper or glass: its own tone, in uneven panes"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new
    a, f = N("ShaderNodeAttribute"), N("ShaderNodeAttribute"); a.attribute_name = "Tone"; f.attribute_name = "Flow"; mp = N("ShaderNodeMapping"); L(f.outputs["Vector"], mp.inputs["Vector"]); mp.inputs["Scale"].default_value = (2.2 / size, 1.6 / size, 1); mp.inputs["Rotation"].default_value = (0, 0, .5)
    v = N("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 1; L(mp.outputs[0], v.inputs["Vector"]); s = N("ShaderNodeSeparateColor"); L(v.outputs["Color"], s.inputs[0]); r = N("ShaderNodeMapRange"); L(s.outputs[0], r.inputs[0]); r.inputs[3].default_value = .62 * k; r.inputs[4].default_value = 1.12 * k
    e = N("ShaderNodeEmission"); L(a.outputs["Color"], e.inputs[0]); L(r.outputs[0], e.inputs[1]); o = N("ShaderNodeOutputMaterial"); L(e.outputs[0], o.inputs[0]); return m


def glow_mat(name, colour, k=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*colour, 1); e.inputs[1].default_value = k
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0]); return m


def plain_mat(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); d = nt.nodes.new("ShaderNodeBsdfDiffuse"); d.inputs[0].default_value = (*c, 1)
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(d.outputs[0], o.inputs[0]); return m


def person(at, mat, h=1.7):
    """somebody 1.7 m tall, for size"""
    bm = bmesh.new(); k = h / 1.7
    def ell(c, r):
        for v in bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)["verts"]: v.co = Vector((c[0] + v.co.x * r[0], c[1] + v.co.y * r[1], c[2] + v.co.z * r[2])) * k
    ell((0, 0, 1.57), (.10, .11, .13)); ell((0, 0, 1.2), (.2, .12, .28)); ell((0, 0, .92), (.15, .11, .16))
    for s in (-1, 1): ell((s * .09, 0, .45), (.075, .085, .47)); ell((s * .25, 0, 1.08), (.05, .055, .34))
    me = bpy.data.meshes.new("figure"); bm.to_mesh(me); bm.free(); me.materials.append(mat); o = bpy.data.objects.new("figure", me); bpy.context.scene.collection.objects.link(o); o.location = to_b(at)[0]; return o
