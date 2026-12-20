"""Zip v3's head (task ZC3, 20 Dec 2026): the head-only generation grafted onto the body built by build_zip_v3.py.

Stage `head` of build_zip_v3.py (after `rig`, before `export`); it runs in that script's globals. It can also run on
the saved zip-v3.blend (the body, rig and pieces as `rig` left them):

    import runpy; runpy.run_path(r".../build_zip_v3_head.py", init_globals={"__file__": r".../build_zip_v3_head.py"})

Steps (each a function below, in this order):

  import_head   the raw head (ai/zip-v3/zip-v3-head-hy3d-oneshot-20261220.glb, 1.5M triangles, not in git), welded
                (the file splits points at UV seams), turned to face +Y and placed on the body (HEAD_PLACE)
  head_low      decimated evenly to HEAD_TRIS, the face (eyes, nose, mouth) split once more and laid back on the source
  remove_ears   Zip has no ears (Desmic, 20 Dec): each ear's faces go and the hole is filled on the head's own side surface
  cut_neck      body and head cut at the neck (NECK_Z); the head's lowest few centimetres eased onto the body's neck, the
                gap closed by a strip whose bottom edge is the body's own edge (no crack, the same normals both sides)
  bake_head     its own 2048 colour and normal pictures (colour from the generation's paint, forms from its 1.5M source);
                where the ears were, flat normal and the skin round them
  eyes          openings cut where the paint's eyes are, lids turned in onto two eyeballs fitted to the sculpted eyes
  mouth         the smile's crease parted into lips, a dark mouth behind
  face_shapes   blink, blinkL/R, wide, squint, open, smile, frown, pucker, ee, press, browUp, browSad, browAngry
  head_rig      eye, crown and jaw bones moved onto the new head; weights (the neck from the body's, the locks soft)
  head_fields   the living-pattern fields carried over the neck onto the head (the hair out of the patterns' reach),
                the crown's tips in Color A
  match_tone    the body's paint round the neck brought to the head's skin
"""
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix, Quaternion, kdtree
from mathutils.bvhtree import BVHTree

G = globals()
HERE = os.path.dirname(os.path.abspath(G.get("__file__", r"E:/Projects/VibeLearn/experiments/bellweather-arcade/authoring/characters/zip-v3/build_zip_v3_head.py")))
GAME = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
HEAD_RAW = os.path.join(GAME, "authoring", "characters", "ai", "zip-v3", "zip-v3-head-hy3d-oneshot-20261220.glb")
HTEX = 2048

# the raw head (Blender frame after import: front -Y, up +Z) onto the body: turned to face +Y, its face's middle line
# (x -.0423 once turned) to x 0, scaled .41 (eye to chin .11 m, as the body's own head), its chin (z .215) to the body's
# chin (1.325), its neck's middle (y .0085 at the cut) over the body's neck (y -.007)
HEAD_PLACE = {"mid_x": .0423, "scale": .41, "chin": .215, "chin_z": 1.325, "neck_y": -.007 - .0085 * .41}
HEAD_TRIS = 11000           # the decimation (it spends its points where the forms turn: eyes, lids, lips, locks)
FACE_SPLIT = False          # split the face once more after it (not needed: the decimation already keeps the face dense)
NECK_Z = 1.300              # the cut (the body below, the head above)
NECK_EASE = .028            # how far up the head's neck eases onto the body's
NECK_C = Vector((0, -.007, 0))   # the neck's middle (x, y) at the cut
EAR = {"y": (-.046, .021), "z": (1.368, 1.455), "x": .045, "out": .0025, "hair_z": 1.446}


def hlog(*a):
    print("[zip-v3 head]", *a)


def mesh_co(me):
    co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get("co", co)
    return co.reshape(-1, 3).astype(np.float64)


def set_co(me, co):
    me.vertices.foreach_set("co", np.asarray(co, dtype=np.float32).ravel()); me.update()


def select_only(ob):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob


# ---------------------------------------------------------------------------------------------------- import
def import_head():
    src = bpy.data.objects.get("HeadSrc")
    if src is not None and src.get("placed"):
        return src
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=HEAD_RAW)
    new = [o for o in bpy.data.objects if o not in before]
    src = next(o for o in new if o.type == "MESH")
    for o in new:
        if o is not src:
            bpy.data.objects.remove(o, do_unlink=True)
    me = src.data
    me.transform(src.matrix_world); src.parent = None; src.matrix_world = Matrix.Identity(4)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me); bm.free()
    if "custom_normal" in me.attributes:
        me.attributes.remove(me.attributes["custom_normal"])
    P = HEAD_PLACE
    M = (Matrix.Translation((0, P["neck_y"], P["chin_z"])) @ Matrix.Scale(P["scale"], 4)
         @ Matrix.Translation((P["mid_x"], 0, -P["chin"])) @ Matrix.Rotation(math.pi, 4, "Z"))
    me.transform(M); me.update()
    src.name = me.name = "HeadSrc"; src["placed"] = 1
    src.data.materials[0].name = "HeadRawPaint"
    src.hide_set(True); src.hide_render = True
    hlog("head source: %d points, %d triangles" % (len(me.vertices), len(me.polygons)))
    return src


def src_colour(src):
    """the paint's colour at every source point (first corner's UV)"""
    me = src.data
    img = next(n.image for n in src.data.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and n.image
               and n.image.colorspace_settings.name != "Non-Color" and "normal" not in n.image.name and "metal" not in n.image.name)
    W, H = img.size
    px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
    uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2)
    lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv)
    first = np.full(len(me.vertices), -1); first[lv[::-1]] = np.arange(len(lv))[::-1]
    u = uv[first]
    return px[np.clip((u[:, 1] * H).astype(int), 0, H - 1), np.clip((u[:, 0] * W).astype(int), 0, W - 1), :3].astype(np.float64)


# ---------------------------------------------------------------------------------------------------- low
def in_face(c):
    """the front of the face: brows, eyes, nose, mouth, chin"""
    return (c[:, 0] / .072) ** 2 + ((c[:, 2] - 1.405) / .072) ** 2 < 1 if c.ndim == 2 else None


def head_low(src):
    old = bpy.data.objects.get("ZipHead")
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    me = src.data.copy(); me.name = "ZipHead"
    for a in [a.name for a in me.attributes if a.name.startswith("_")]:
        me.attributes.remove(me.attributes[a])
    ob = bpy.data.objects.new("ZipHead", me); bpy.context.scene.collection.objects.link(ob)
    ob.hide_render = False
    select_only(ob)
    ntri = sum(len(p.vertices) - 2 for p in me.polygons)
    m = ob.modifiers.new("dec", "DECIMATE"); m.ratio = HEAD_TRIS / ntri; m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=m.name)
    bm = bmesh.new(); bm.from_mesh(me)
    fe = [] if not FACE_SPLIT else [f for f in bm.faces if (lambda c: c.y > .03 and (c.x / .072) ** 2 + ((c.z - 1.405) / .072) ** 2 < 1)(f.calc_center_median())]
    bmesh.ops.subdivide_edges(bm, edges=list({e for f in fe for e in f.edges}), cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bm.to_mesh(me); bm.free()
    vg = ob.vertex_groups.new(name="_face")
    co = mesh_co(me)
    vg.add([int(i) for i in np.flatnonzero((co[:, 1] > .02) & ((co[:, 0] / .08) ** 2 + ((co[:, 2] - 1.405) / .08) ** 2 < 1))], 1.0, "REPLACE")
    sw = ob.modifiers.new("sw", "SHRINKWRAP"); sw.target = src; sw.wrap_method = "NEAREST_SURFACEPOINT"; sw.vertex_group = "_face"
    bpy.ops.object.modifier_apply(modifier=sw.name)
    for g in list(ob.vertex_groups):
        ob.vertex_groups.remove(g)
    # where the ears were: a few rounds of smoothing (the pressed ear's last ridge under the hair's lip)
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    co = np.array([v.co[:] for v in bm.verts])
    w = np.maximum(ear_weight(co, -1), ear_weight(co, 1))
    sel = [(bm.verts[i], float(w[i])) for i in np.flatnonzero(w > .05)]
    for it in range(6):
        new_ = [(v, sum((e.other_vert(v).co for e in v.link_edges), Vector()) / len(v.link_edges)) for v, _ in sel]
        for (v, k), (_, m) in zip(sel, new_):
            v.co = v.co.lerp(m, .5 * k)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    hlog("head (low): %d triangles" % len(me.polygons))
    return ob


def all_loops(edges):
    """the closed chains of the given (boundary) edges, each a list of BMVerts in order, longest first"""
    adj = {}
    for e in edges:
        a, b = e.verts
        adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
    seen, best = set(), []
    for s in adj:
        if s in seen:
            continue
        loop = [s]; seen.add(s); prev = None; cur = s
        while True:
            nxt = [w for w in adj[cur] if w is not prev and w not in seen]
            if not nxt:
                break
            prev, cur = cur, nxt[0]; loop.append(cur); seen.add(cur)
        if len(loop) > 2:
            best.append(loop)
    return sorted(best, key=len, reverse=True)


def fill_hole(bm, loop, lift, axes, step=.0035):
    """close a hole: its outline projected on two axes (0 x, 1 y, 2 z), points on a grid of `step` inside it, a
    constrained Delaunay triangulation of both; each new point placed by lift(a, b) -> Vector. Returns (faces, new points)"""
    from mathutils.geometry import delaunay_2d_cdt
    i0, i1 = axes
    poly = np.array([(v.co[i0], v.co[i1]) for v in loop])
    ga = np.arange(poly[:, 0].min(), poly[:, 0].max(), step); gb = np.arange(poly[:, 1].min(), poly[:, 1].max(), step)
    P = np.array([(a, b) for a in ga for b in gb]).reshape(-1, 2)
    if len(P):
        P = P[inside_poly(P, poly)]
    if len(P):
        dmin = np.min(np.linalg.norm(P[:, None, :] - poly[None, :, :], axis=2), axis=1)
        P = P[dmin > step * .6]
    pts = [Vector((a, b)) for a, b in poly] + [Vector((a, b)) for a, b in P]
    n0 = len(loop)
    out = delaunay_2d_cdt(pts, [], [list(range(n0))], 1, 1e-7)
    ov, of, orig_v = out[0], out[2], out[3]
    vmap, inner = {}, []
    for k, o in enumerate(orig_v):
        src_i = [i for i in o if i < len(pts)]
        if src_i and src_i[0] < n0:
            vmap[k] = loop[src_i[0]]
        else:
            nv = bm.verts.new(lift(ov[k][0], ov[k][1])); vmap[k] = nv; inner.append(nv)
    faces = []
    for fc in of:
        try:
            f_ = bm.faces.new([vmap[i] for i in fc])
        except ValueError:
            continue
        faces.append(f_)
    return faces, inner


def inside_poly(P, poly):
    """points P (n, 2) inside the closed polygon poly (m, 2): even-odd rule"""
    x, y = P[:, 0], P[:, 1]
    ins = np.zeros(len(P), bool)
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]; xj, yj = poly[j]
        c = ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi)
        ins ^= c
        j = i
    return ins


# ---------------------------------------------------------------------------------------------------- ears
def side_fit(co, sd):
    """the head's side round the ear as |x| = f(y, z) (a quadratic), fitted on the outermost points of a ring round
    the ear box (the ear itself and the hair behind and over it left out)"""
    E = EAR
    s = co[co[:, 0] * sd > E["x"]]
    y, z, ax = s[:, 1], s[:, 2], np.abs(s[:, 0])
    key = np.round(y / .002).astype(np.int64) * 100000 + np.round(z / .002).astype(np.int64)
    order = np.lexsort((-ax, key)); k2 = key[order]; first = np.r_[True, k2[1:] != k2[:-1]]
    o = order[first]; Y, Z, X = y[o], z[o], ax[o]
    y0, y1 = E["y"]; z0, z1 = E["z"]
    ring = (Y > y0 - .018) & (Y < y1 + .018) & (Z > z0 - .014) & (Z < z1 + .004)
    box = (Y > y0) & (Y < y1) & (Z > z0) & (Z < z1)
    hair = (Z > 1.452) & (Y < -.015)
    m = ring & ~box & ~hair
    A = np.c_[np.ones(m.sum()), Y[m], Z[m], Y[m] ** 2, Z[m] ** 2, Y[m] * Z[m]]
    coef = np.linalg.lstsq(A, X[m], rcond=None)[0]
    res = X[m] - A @ coef
    hlog("ear side fit", sd, "points", int(m.sum()), "residual rms %.4f" % float(np.sqrt((res ** 2).mean())))
    return lambda yy, zz: coef[0] + coef[1] * yy + coef[2] * zz + coef[3] * yy ** 2 + coef[4] * zz ** 2 + coef[5] * yy * zz


def side_membrane(co, sd, step=.001):
    """the head's side under the ear as a smooth membrane: |x| over a (y, z) grid, known outside the ear's ellipse
    (the outermost source point in each cell), solved inside it (biharmonic relaxation: it meets the surrounding skin
    in place and in slope). Returns F(y, z) for arrays."""
    E = EAR
    cy, cz = (E["y"][0] + E["y"][1]) / 2, (E["z"][0] + E["z"][1]) / 2
    ry, rz = (E["y"][1] - E["y"][0]) / 2, (E["z"][1] - E["z"][0]) / 2
    ys = np.arange(cy - ry * 1.6, cy + ry * 1.6 + step, step); zs = np.arange(cz - rz * 1.6, cz + rz * 1.6 + step, step)
    s = co[(co[:, 0] * sd > E["x"] - .015) & (np.abs(co[:, 1] - cy) < ry * 1.7) & (np.abs(co[:, 2] - cz) < rz * 1.7)]
    iy = np.clip(np.round((s[:, 1] - ys[0]) / step).astype(int), 0, len(ys) - 1)
    iz = np.clip(np.round((s[:, 2] - zs[0]) / step).astype(int), 0, len(zs) - 1)
    Fg = np.full((len(zs), len(ys)), np.nan)
    np.fmax.at(Fg, (iz, iy), np.abs(s[:, 0]))
    YY, ZZ = np.meshgrid(ys, zs)
    d = np.sqrt(((YY - cy) / ry) ** 2 + ((ZZ - cz) / rz) ** 2)
    # over the ear the outermost points are the hair's lip, not skin: there the side is free too, and carried straight
    # up from the skin under it (no slope across the window's top edge)
    top = int(np.searchsorted(zs, E["hair_z"]))
    free = (d < 1.0) | np.isnan(Fg)
    free[top:, ys < .002] = True
    F = np.where(np.isnan(Fg), np.nanmean(Fg), Fg)
    upd = free.copy(); upd[:2, :] = False; upd[:, :2] = upd[:, -2:] = False
    for it in range(3000):          # harmonic first (a good start), then biharmonic
        L = F.copy()
        L[1:-1, 1:-1] = (F[:-2, 1:-1] + F[2:, 1:-1] + F[1:-1, :-2] + F[1:-1, 2:]) / 4
        F = np.where(upd, L, F); F[-2:, ys < .002] = F[-3, ys < .002]
    for it in range(4000):
        Lp = np.zeros_like(F); Lp[1:-1, 1:-1] = F[:-2, 1:-1] + F[2:, 1:-1] + F[1:-1, :-2] + F[1:-1, 2:] - 4 * F[1:-1, 1:-1]
        B = np.zeros_like(F); B[1:-1, 1:-1] = Lp[:-2, 1:-1] + Lp[2:, 1:-1] + Lp[1:-1, :-2] + Lp[1:-1, 2:] - 4 * Lp[1:-1, 1:-1]
        F = np.where(upd, F - B / 40, F); F[-2:, ys < .002] = F[-3, ys < .002]
    def at(yy, zz):
        fy = np.clip((yy - ys[0]) / step, 0, len(ys) - 1.001); fz = np.clip((zz - zs[0]) / step, 0, len(zs) - 1.001)
        y0 = fy.astype(int); z0 = fz.astype(int); ty = fy - y0; tz = fz - z0
        return (F[z0, y0] * (1 - ty) * (1 - tz) + F[z0, y0 + 1] * ty * (1 - tz) + F[z0 + 1, y0] * (1 - ty) * tz + F[z0 + 1, y0 + 1] * ty * tz)
    return at


def ear_weight(co, sd):
    """1 over the ear (an ellipse round it in y, z), easing to 0 a few millimetres outside it"""
    E = EAR
    cy, cz = (E["y"][0] + E["y"][1]) / 2, (E["z"][0] + E["z"][1]) / 2
    ry, rz = (E["y"][1] - E["y"][0]) / 2, (E["z"][1] - E["z"][0]) / 2
    d = np.sqrt(((co[:, 1] - cy) / ry) ** 2 + ((co[:, 2] - cz) / rz) ** 2)
    w = np.clip((1.25 - d) / .3, 0, 1)
    return w * w * (3 - 2 * w) * (co[:, 0] * sd > E["x"])


def flatten_ears(src):
    """HeadHigh: the source with each ear pressed onto the head's fitted side (every point standing off it, or a
    little under it in the ear's groove, eased onto it) and voxel-remeshed, so the folded-flat ear becomes plain skin.
    It gives the game mesh its forms; the source keeps the paint."""
    old = bpy.data.objects.get("HeadHigh")
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    sco = mesh_co(src.data)
    me = src.data.copy(); me.name = "HeadHigh"
    hi = bpy.data.objects.new("HeadHigh", me); bpy.context.scene.collection.objects.link(hi)
    co = sco.copy(); n = 0
    for sd in (-1, 1):
        f = side_membrane(sco, sd)
        fx = f(co[:, 1], co[:, 2]); off = np.abs(co[:, 0]) - fx
        w = ear_weight(co, sd) * ((off > -.008) & (off < .03) & ((co[:, 2] < 1.449) | (off < .012)))
        co[:, 0] = co[:, 0] + (sd * fx - co[:, 0]) * w; n += int((w > 0).sum())
    set_co(me, co)
    select_only(hi)
    r = hi.modifiers.new("rm", "REMESH"); r.mode = "VOXEL"; r.voxel_size = .0009; r.adaptivity = 0
    bpy.ops.object.modifier_apply(modifier=r.name)
    sm = hi.modifiers.new("sm", "SMOOTH"); sm.factor = .5; sm.iterations = 2
    bpy.ops.object.modifier_apply(modifier=sm.name)
    hi.hide_set(True); hi.hide_render = True
    hlog("ears pressed flat (%d points), remeshed: %d faces" % (n, len(me.polygons)))
    return hi


def remove_ears(ob, src):
    """each ear's faces go (the points standing more than EAR['out'] off the fitted side, in the ear's box, and one
    ring more), the hole is closed and its points laid on the fitted side, then relaxed"""
    sco = mesh_co(src.data)
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    E = EAR
    patch_faces = []
    for sd in (-1, 1):
        f = side_fit(sco, sd)
        inbox = lambda v: E["y"][0] < v.co.y < E["y"][1] and E["z"][0] < v.co.z < E["z"][1] and v.co.x * sd > E["x"]
        off = lambda v: abs(v.co.x) - f(v.co.y, v.co.z)
        ear = {v for v in bm.verts if inbox(v) and E["out"] < off(v) < .02}
        for _ in range(2):          # the ear's root and the groove round it
            ear |= {w for v in ear for e in v.link_edges for w in [e.other_vert(v)] if inbox(w) and -.003 < off(w) < .02}
        kill = list({fc for v in ear for fc in v.link_faces})
        bmesh.ops.delete(bm, geom=kill, context="FACES")
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
        bnd = [e for e in bm.edges if e.is_boundary and all(v.co.x * sd > E["x"] - .01 and E["z"][0] - .02 < v.co.z < E["z"][1] + .02 for v in e.verts)]
        patch, inner, nl = [], [], 0
        for loop in all_loops(bnd):
            p_, i_ = fill_hole(bm, loop, lambda y_, z_: Vector((sd * f(y_, z_), y_, z_)), (1, 2))
            patch += p_; inner += i_; nl += 1
        for it in range(40):
            for v in inner:
                nb = [e.other_vert(v) for e in v.link_edges]
                if not nb:
                    continue
                m = sum((w.co for w in nb), Vector()) / len(nb)
                v.co.y, v.co.z = v.co.y + (m.y - v.co.y) * .6, v.co.z + (m.z - v.co.z) * .6
                v.co.x = sd * f(v.co.y, v.co.z)
        ring = [v for fc in patch for v in fc.verts if v not in set(inner)]
        patch_faces += patch
        hlog("ear", sd, ": %d points off, hole ring %d, %d points laid in, %d faces" % (len(ear), len(ring), len(inner), len(patch)))
    for fc in bm.faces:
        fc.smooth = True
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    pv = {v for fc in patch_faces if fc.is_valid for v in fc.verts}
    bm.verts.index_update()
    G["EAR_PATCH"] = sorted(v.index for v in pv)
    bm.to_mesh(me); bm.free(); me.update()
    return G["EAR_PATCH"]


# ---------------------------------------------------------------------------------------------------- neck
def ring_sorted(verts, c):
    """verts sorted by their angle round c (x, y) from -pi; with the angles"""
    a = [math.atan2(v.co.y - c.y, v.co.x - c.x) for v in verts]
    o = sorted(range(len(verts)), key=lambda i: a[i])
    return [verts[i] for i in o], [a[i] for i in o]


def zipper(bm, A, aa, B, ab):
    """triangles between two closed rings sorted by angle (A above, B below): each step advances the ring whose next
    point comes first round the neck"""
    nA, nB = len(A), len(B)
    i = j = 0
    faces = []
    tA = lambda k: aa[k % nA] + 2 * math.pi * (k // nA)
    tB = lambda k: ab[k % nB] + 2 * math.pi * (k // nB)
    while i < nA or j < nB:
        if j >= nB or (i < nA and tA(i + 1) < tB(j + 1)):
            f = (A[i % nA], B[j % nB], A[(i + 1) % nA]); i += 1
        else:
            f = (A[i % nA], B[j % nB], B[(j + 1) % nB]); j += 1
        try:
            faces.append(bm.faces.new(f))
        except ValueError:
            pass
    return faces


def cut_neck(body, head):
    """the body loses everything over NECK_Z (its old head: its face shapes go with it); the head everything under
    NECK_Z + 2 mm. The head's lowest NECK_EASE is eased onto the body's neck (radially, round the neck's middle), and the
    last 2 mm closed by a strip whose bottom points are copies of the body's own edge (attribute 'seam' = the same
    number on both). Keeps 'BodyPre' (the uncut body, for weights and fields)."""
    pre = bpy.data.objects.get("BodyPre")
    if pre is None:
        me0 = body.data.copy(); me0.name = "BodyPre"
        pre = bpy.data.objects.new("BodyPre", me0); bpy.context.scene.collection.objects.link(pre)
        if me0.shape_keys:
            pre.shape_key_clear()
        pre.hide_set(True); pre.hide_render = True
        for g in body.vertex_groups:
            pre.vertex_groups.new(name=g.name)
    if body.data.shape_keys:
        body.shape_key_clear()
    # the body
    bm = bmesh.new(); bm.from_mesh(body.data)
    sl = bm.verts.layers.int.get("seam") or bm.verts.layers.int.new("seam")
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(0, 0, NECK_Z), plane_no=(0, 0, 1), clear_outer=True)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bnd = [e for e in bm.edges if e.is_boundary and all(abs(v.co.z - NECK_Z) < 1e-4 for v in e.verts)]
    ring_b = all_loops(bnd)[0]
    c = sum((v.co for v in ring_b), Vector()) / len(ring_b); c.z = 0
    B, ab = ring_sorted(ring_b, c)
    for k, v in enumerate(B):
        v[sl] = k + 1
    nb = [v.normal.copy() for v in B]
    Bco = [v.co.copy() for v in B]
    bm.to_mesh(body.data); bm.free(); body.data.update()
    # the head
    zt = NECK_Z + .002
    bm = bmesh.new(); bm.from_mesh(head.data)
    sl = bm.verts.layers.int.get("seam") or bm.verts.layers.int.new("seam")
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(0, 0, zt), plane_no=(0, 0, -1), clear_outer=True)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bnd = [e for e in bm.edges if e.is_boundary and all(abs(v.co.z - zt) < 1e-4 for v in e.verts)]
    A, aa = ring_sorted(all_loops(bnd)[0], c)
    # the body's edge as a radius round c per angle; the head's edge's radial misfit, eased in over NECK_EASE
    rb = np.array([math.hypot(p.x - c.x, p.y - c.y) for p in Bco]); abn = np.array(ab)
    rb_at = lambda t: np.interp(t, np.r_[abn - 2 * np.pi, abn, abn + 2 * np.pi], np.r_[rb, rb, rb])
    da = np.array([rb_at(t) - math.hypot(v.co.x - c.x, v.co.y - c.y) for v, t in zip(A, aa)]); aan = np.array(aa)
    d_at = lambda t: np.interp(t, np.r_[aan - 2 * np.pi, aan, aan + 2 * np.pi], np.r_[da, da, da])
    for v in bm.verts:
        if v.co.z < zt + NECK_EASE:
            w = 1 - (v.co.z - zt) / NECK_EASE; w = w * w * (3 - 2 * w)
            t = math.atan2(v.co.y - c.y, v.co.x - c.x)
            r = Vector((v.co.x - c.x, v.co.y - c.y, 0))
            if r.length > 1e-6:
                v.co += r.normalized() * float(d_at(t)) * w
    Bc = []
    for k, p in enumerate(Bco):
        nv = bm.verts.new(p); nv[sl] = k + 1; Bc.append(nv)
    for f in zipper(bm, A, aa, Bc, ab):       # (each strip face outward, away from the neck's middle)
        f.normal_update()
        cc = f.calc_center_median()
        if f.normal.dot(Vector((cc.x - c.x, cc.y - c.y, 0))) < 0:
            f.normal_flip()
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(head.data); bm.free(); head.data.update()
    G["NECK_RING"] = {"c": (c.x, c.y), "n": len(Bco), "normals": [tuple(n) for n in nb]}
    hlog("neck: body edge %d points, head edge %d points, misfit before easing %.4f .. %.4f m" % (len(Bco), len(A), da.min(), da.max()))


# ---------------------------------------------------------------------------------------------------- bake
def head_material():
    """the head's own material: colour and normal pictures (HTEX), the body's soft pearl (a little coat and sheen)"""
    mat = bpy.data.materials.get("ZipHead") or bpy.data.materials.new("ZipHead")
    mat.use_nodes = True
    nt = mat.node_tree
    for n in [n for n in nt.nodes if n.type == "TEX_IMAGE" or n.type == "NORMAL_MAP"]:
        nt.nodes.remove(n)
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    col = bpy.data.images.get("ZipHeadPaint") or bpy.data.images.new("ZipHeadPaint", HTEX, HTEX, alpha=False)
    nrm = bpy.data.images.get("ZipHeadNormal") or bpy.data.images.new("ZipHeadNormal", HTEX, HTEX, alpha=False, is_data=True)
    nrm.colorspace_settings.name = "Non-Color"
    tc = nt.nodes.new("ShaderNodeTexImage"); tc.image = col; tc.location = (-600, 300)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = nrm; tn.location = (-600, -100)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.location = (-300, -100)
    nt.links.new(tc.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value = .48
    for nm_, v in (("Coat Weight", .25), ("Coat Roughness", .3), ("Sheen Weight", .25), ("Sheen Roughness", .4)):
        if nm_ in bsdf.inputs:
            bsdf.inputs[nm_].default_value = v
    G["HEADMAT"] = {"mat": mat, "col": col, "nrm": nrm, "tc": tc, "tn": tn}
    return mat


def bake_to(target, source, kind, image_node, clear=True, cage=.006, dist=.03):
    sc = bpy.context.scene
    try:
        sc.render.engine = "CYCLES"
    except TypeError:
        pass
    sc.cycles.device = "CPU"; sc.cycles.samples = 1
    target.data.materials[0].node_tree.nodes.active = image_node
    for o in bpy.context.selected_objects:
        o.select_set(False)
    hid = source.hide_get()
    source.hide_set(False); source.hide_render = False; source.select_set(True)
    target.select_set(True); bpy.context.view_layer.objects.active = target
    kw = dict(type=kind, use_selected_to_active=True, cage_extrusion=cage, max_ray_distance=dist, margin=8, use_clear=clear,
              target="IMAGE_TEXTURES")
    if kind == "DIFFUSE":
        kw["pass_filter"] = {"COLOR"}
    import time; t = time.time()
    bpy.ops.object.bake(**kw)
    source.hide_set(hid); source.hide_render = True
    hlog("baked", kind, "onto", target.name, "from", source.name, "in %.1f s" % (time.time() - t))


def raster(me, uvname, vals, W, H, faces=None):
    """per-vertex values (dict index -> value) drawn into a (H, W) map over the faces that touch them (linear across
    each triangle); NaN where nothing was drawn"""
    out = np.full((H, W), np.nan)
    uv = me.uv_layers[uvname].data
    me.calc_loop_triangles()
    for lt in me.loop_triangles:
        vi = lt.vertices
        if not any(i in vals for i in vi):
            continue
        P = np.array([uv[l].uv[:] for l in lt.loops]) * [W, H]
        V = np.array([vals.get(i, 0.) for i in vi])
        x0, y0 = np.floor(P.min(0)).astype(int); x1, y1 = np.ceil(P.max(0)).astype(int)
        x0, y0 = max(x0 - 1, 0), max(y0 - 1, 0); x1, y1 = min(x1 + 1, W - 1), min(y1 + 1, H - 1)
        if x1 < x0 or y1 < y0:
            continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        (ax, ay), (bx, by), (cx, cy) = P
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12:
            continue
        l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den
        l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den
        l3 = 1 - l1 - l2
        m = (l1 > -.02) & (l2 > -.02) & (l3 > -.02)
        v = l1 * V[0] + l2 * V[1] + l3 * V[2]
        sub = out[y0:y1 + 1, x0:x1 + 1]
        sub[m] = np.where(np.isnan(sub[m]), v[m], np.maximum(sub[m], v[m]))
    return out


def img_np(img):
    W, H = img.size
    a = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(a)
    return a.reshape(H, W, 4)


def np_img(img, a):
    img.pixels.foreach_set(a.astype(np.float32).ravel()); img.update()


def inpaint(px, mask, it=300):
    """fill the masked pixels from their unmasked, painted surroundings (repeated neighbour averaging, in the mask's
    own box; the black outside the UV islands counts as unknown)"""
    ys, xs = np.nonzero(mask)
    y0, y1 = max(ys.min() - 16, 0), min(ys.max() + 17, mask.shape[0]); x0, x1 = max(xs.min() - 16, 0), min(xs.max() + 17, mask.shape[1])
    acc = px[y0:y1, x0:x1].copy(); mk = mask[y0:y1, x0:x1]
    known = ~mk & (acc.max(-1) > .08)
    todo = mk.copy()
    for _ in range(it):
        s = np.zeros_like(acc); n = np.zeros(mk.shape)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(np.roll(acc, dy, 0), dx, 1); kn = np.roll(np.roll(known, dy, 0), dx, 1)
            s += sh * kn[..., None]; n += kn
        upd = todo & (n > 0)
        acc[upd] = s[upd] / n[upd][:, None]
        known = known | upd
    # then smooth what was drawn in, so it carries no streaks
    for _ in range(60):
        s = (np.roll(acc, 1, 0) + np.roll(acc, -1, 0) + np.roll(acc, 1, 1) + np.roll(acc, -1, 1)) / 4
        acc[mk] = s[mk]
    out = px.copy(); out[y0:y1, x0:x1] = acc
    return out


def bake_head(head, src, hi):
    mat = head_material()
    head.data.materials.clear(); head.data.materials.append(mat)
    if not head.data.uv_layers:
        head.data.uv_layers.new(name="UVMap")
    select_only(head)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    H = G["HEADMAT"]
    bake_to(head, src, "DIFFUSE", H["tc"], True)
    bake_to(head, hi, "NORMAL", H["tn"], True)
    me = head.data
    W, Hh = H["col"].size
    co = mesh_co(me)
    # where the ears were: the skin round them, drawn in (the paint still has the ear)
    ew = np.maximum(ear_weight(co, -1), ear_weight(co, 1))
    mask = raster(me, "UVMap", {int(i): 1. for i in np.flatnonzero(ew > .3)}, W, Hh)
    px = img_np(H["col"])
    m = ~np.isnan(mask)
    if m.any():
        px[..., :3] = inpaint(px[..., :3], m)
    np_img(H["col"], px)
    # the eased neck: the source's neck lies a few millimetres off it there, so its normals fade to flat toward the cut
    zt = NECK_Z + .002
    wv = {int(i): float(1 - min(1, max(0, (co[i, 2] - zt) / NECK_EASE))) for i in np.flatnonzero(co[:, 2] < zt + NECK_EASE)}
    nw = raster(me, "UVMap", wv, W, Hh)
    nx = img_np(H["nrm"])
    k = np.nan_to_num(nw)[..., None]
    nx[..., :3] = nx[..., :3] * (1 - k) + np.array([.5, .5, 1.]) * k
    np_img(H["nrm"], nx)
    for im in (H["col"], H["nrm"]):
        im.pack()
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try:
            bpy.context.scene.render.engine = eng; break
        except TypeError:
            pass
    hlog("head pictures: ear skin %d px drawn in, neck normals eased over %d px" % (int(m.sum()), int((nw > 0).sum())))


# ---------------------------------------------------------------------------------------------------- eyes
# measured on the generation's paint (20 Dec): each eye's opening (its white and its iris, seen from the front) spans
# x .025 .. .065 and z 1.421 .. 1.444 (his two eyes mirror within 1 mm); the painted eye lies deep under a heavy upper
# lid (the lid's skin 11 mm in front of it) and the opening faces out to the side by about 25 degrees.
EYE2 = {"tilt": math.radians(25), "front": .093, "r": .032, "behind": .0012, "iris": .0122, "rim_gap": .0004}


def frontmost(co, col, sd, st=.0006):
    """the source's frontmost point (and its paint) per st x st cell in x, z round one eye"""
    reg = (co[:, 0] * sd > 0) & (co[:, 0] * sd < .085) & (np.abs(co[:, 2] - 1.433) < .032) & (co[:, 1] > .03)
    P = co[reg]; C = col[reg]
    ix = np.round(P[:, 0] / st).astype(np.int64); iz = np.round(P[:, 2] / st).astype(np.int64)
    key = ix * 100000 + iz; o = np.lexsort((-P[:, 1], key)); k2 = key[o]; f = np.r_[True, k2[1:] != k2[:-1]]; o = o[f]
    return P[o], C[o]


def measure_eyes(src):
    """each eye's opening on the paint (its white, iris and pupil, flood-filled from the iris on the frontmost
    surface), as a polar outline round its middle in front view; and the eyeball fitted behind it"""
    from collections import deque
    co = mesh_co(src.data); col = src_colour(src)
    st = .0006
    E = {}
    for sd in (-1, 1):
        FP, FC = frontmost(co, col, sd, st)
        lum = FC.mean(1); sat = FC.max(1) - FC.min(1)
        teal = (FC[:, 2] > FC[:, 0] * 1.3) & (FC[:, 1] > FC[:, 0] * 1.25); white = (lum > .70) & (sat < .17) & ~teal
        dark = lum < .3
        gx = np.round(FP[:, 0] / st).astype(int); gz = np.round(FP[:, 2] / st).astype(int)
        x0, z0 = gx.min(), gz.min(); Wd, Hd = gx.max() - x0 + 1, gz.max() - z0 + 1
        lab = np.zeros((Hd, Wd), int)
        lab[gz - z0, gx - x0] = np.where(teal | white, 1, np.where(dark, 3, 2))
        tc = FP[teal].mean(0)
        s = (int(round(tc[2] / st)) - z0, int(round(tc[0] / st)) - x0)
        seen = np.zeros_like(lab, bool); q = deque([s]); seen[s] = True; cells = []
        while q:
            a, b = q.popleft(); cells.append((a, b))
            for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                u, v = a + da, b + db
                if 0 <= u < Hd and 0 <= v < Wd and not seen[u, v]:
                    L = lab[u, v]; dd = math.hypot((u + z0) * st - tc[2], (v + x0) * st - tc[0])
                    if L == 1 or (L == 3 and dd < .006) or (L == 0 and dd < .012):
                        seen[u, v] = True; q.append((u, v))
        cells = np.array(cells); X = (cells[:, 1] + x0) * st; Z = (cells[:, 0] + z0) * st
        cx, cz = (X.min() + X.max()) / 2, (Z.min() + Z.max()) / 2
        hw = (X.max() - X.min()) / 2
        # the outline: per angle round (cx, cz), the farthest cell (then smoothed round the loop)
        phi = np.arctan2(Z - cz, (X - cx) * sd)          # 0 toward the outer corner, pi/2 up
        nb = 90; bins = np.linspace(-np.pi, np.pi, nb + 1)
        rr = np.zeros(nb)
        for i in range(nb):
            m = (phi >= bins[i]) & (phi < bins[i + 1])
            rr[i] = np.hypot(X[m] - cx, Z[m] - cz).max() if m.any() else np.nan
        ok = ~np.isnan(rr); ang = (bins[:-1] + bins[1:]) / 2
        rr = np.interp(ang, ang[ok], rr[ok], period=2 * np.pi)
        rr = np.convolve(np.r_[rr[-3:], rr, rr[:3]], np.ones(7) / 7, mode="same")[3:-3]
        th = EYE2["tilt"]; n = Vector((sd * math.sin(th), math.cos(th), 0))
        r = EYE2["r"]
        c = Vector((cx, EYE2["front"], cz)) - n * r          # (a first guess: cut_eyes fits it to the lids' edge)
        E[sd] = {"cx": float(cx), "cz": float(cz), "hw": float(hw), "ang": ang, "rad": rr, "c": c, "r": r, "n": n,
                 "t": Vector((math.cos(th), -sd * math.sin(th), 0))}
        hlog("eye", sd, ": opening x %.4f .. %.4f, z %.4f .. %.4f; ball at %s r %.4f" % (X.min(), X.max(), Z.min(), Z.max(), tuple(round(v, 4) for v in c), r))
    G["EYES"] = E
    return E


def eye_inside(E, x, z, pad=0.):
    """<0 inside the eye's opening (front view), in metres from its outline along the ray from its middle"""
    sd = 1 if x > 0 else -1
    e = E[sd]
    dx, dz = (x - e["cx"]) * sd, z - e["cz"]
    p = math.atan2(dz, dx); R = float(np.interp(p, e["ang"], e["rad"], period=2 * np.pi))
    return math.hypot(dx, dz) - R - pad


def eye_margin(E, sd, x):
    """the opening's upper and lower edge (z) at x"""
    e = E[sd]
    dx = (x - e["cx"]) * sd
    zs = []
    for p in np.linspace(-np.pi, np.pi, 721):
        R = float(np.interp(p, e["ang"], e["rad"], period=2 * np.pi))
        zs.append((R * math.cos(p), e["cz"] + R * math.sin(p)))
    zs = np.array(zs)
    near = zs[np.abs(zs[:, 0] - dx) < .0009]
    if not len(near):
        return e["cz"], e["cz"]
    return float(near[:, 1].max()), float(near[:, 1].min())


def eye_swatches(head):
    """two UVs on the head's own paint for the lids' turned-in rims: the darkest of the lash line just over each eye,
    and plain skin a centimetre under it"""
    me = head.data; img = G["HEADMAT"]["col"]; W, H = img.size; px = img_np(img)
    uv = me.uv_layers["UVMap"].data
    E = G["EYES"]
    best, skin = None, []
    for p in me.polygons:
        c = p.center; sd = 1 if c.x > 0 else -1; e = E[sd]
        if abs(c.x - e["cx"]) > e["hw"] * .6 or c.y < .06:
            continue
        u = sum((Vector(uv[l].uv) for l in p.loop_indices), Vector((0, 0))) / p.loop_total
        t = px[min(H - 1, int(u.y * H)), min(W - 1, int(u.x * W)), :3]
        top, bot = eye_margin(E, sd, c.x)
        if top < c.z < top + .004:
            if best is None or t.sum() < best[0]:
                best = (float(t.sum()), (u.x, u.y))
        if bot - .014 < c.z < bot - .008:
            skin.append((float(t.sum()), (u.x, u.y)))
    skin.sort()
    return {"lash": best[1], "skin": skin[len(skin) // 2][1]}


def orient(f, want):
    """turn a face so its normal goes along want (no global recalculation: that flips whole regions here)"""
    f.normal_update()
    if f.normal.dot(want) < 0:
        f.normal_flip()


def propagate_winding(bm, new):
    """new faces take the winding of the old faces round them (spreading face to face across shared edges)"""
    from collections import deque
    new = set(f for f in new if f.is_valid)
    done = set(f for f in bm.faces if f not in new)
    q = deque(f for f in new if any(g in done for e in f.edges for g in e.link_faces))
    seen = set(q); flipped = 0
    while q:
        f = q.popleft()
        for e in f.edges:
            for g in e.link_faces:
                if g is f or g not in done or len(e.link_faces) != 2:
                    continue
                la = next(l for l in e.link_loops if l.face is f); lb = next(l for l in e.link_loops if l.face is g)
                if la.vert is lb.vert:
                    f.normal_flip(); flipped += 1
                break
            else:
                continue
            break
        done.add(f)
        for e in f.edges:
            for g in e.link_faces:
                if g in new and g not in seen:
                    seen.add(g); q.append(g)
    return flipped


def mend_folds(bm, rounds=4, tag=None):
    """where the rebuilt region folds over itself (the upper lid's shell seen from the front overlaps the skin
    under it) the winding cannot agree: those faces go and the holes are filled flat"""
    total = 0
    for _ in range(rounds):
        be = [e for e in bm.edges if len(e.link_faces) == 2 and e.link_loops[0].vert is e.link_loops[1].vert]
        if not be:
            break
        kill = list({f for e in be for f in e.link_faces
                     if tag is None or not any(v[tag] == PART["eye_rim"] for v in f.verts)})
        total += len(kill)
        bmesh.ops.delete(bm, geom=kill, context="FACES_ONLY")
        bnd = [e for e in bm.edges if e.is_boundary]
        before = set(bm.faces)
        loops = [L for L in all_loops(bnd) if len(L) <= 24]
        for L in loops:
            sl = set(L)
            es = [e for e in bnd if e.verts[0] in sl and e.verts[1] in sl]
            bmesh.ops.holes_fill(bm, edges=es, sides=0)
        new = [f for f in bm.faces if f not in before]
        bmesh.ops.triangulate(bm, faces=new)
        new = [f for f in bm.faces if f not in before]
        propagate_winding(bm, new)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    return total


def ray_front(T, x, z, y0=.3):
    """the first surface of the source met coming in from the front at (x, z)"""
    h = T.ray_cast(Vector((x, y0, z)), Vector((0, -1, 0)), 1.)
    return h[0].y if h[0] is not None else None


PART = {"eye_ring": 1, "eye_rim": 2, "lip_up": 3, "lip_down": 4, "lip_in_up": 5, "lip_in_down": 6, "mouth_back": 7,
        "mouth_corner": 8, "lid": 9, "hair": 10}


def part_of(me):
    a = me.attributes.get("part")
    out = np.zeros(len(me.vertices), np.int32)
    if a:
        a.data.foreach_get("value", out)
    return out


EYE_RING = {"n": 56, "margin": .0045, "step": .0022}


def cut_eyes(head, hi):
    """each eye's region (the opening and EYE_RING['margin'] round it, the socket behind) is rebuilt: a ring of points
    on the opening's outline, the margin's points on a grid, a constrained Delaunay fill between them and the head's
    edge, all laid on the source's surface (coming in from the front). Then the ball is fitted under the ring and the
    ring turned in onto it as the lids' rim. Runs before the bake (the new faces get their own paint)."""
    E = G["EYES"]
    T = BVHTree.FromObject(hi, bpy.context.evaluated_depsgraph_get())
    from mathutils.geometry import delaunay_2d_cdt
    me = head.data
    bm = bmesh.new(); bm.from_mesh(me)
    tag = bm.verts.layers.int.get("part") or bm.verts.layers.int.new("part")   # (before any point is held)
    R = EYE_RING
    kill = [f for f in bm.faces if (lambda c: c.y > .03 and abs(c.z - 1.433) < .035 and eye_inside(E, c.x, c.z) < R["margin"])(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    rims = {}
    newf = []
    for sd in (-1, 1):
        e = E[sd]
        bnd = [ed for ed in bm.edges if ed.is_boundary and all(v.co.x * sd > 0 and abs(v.co.z - e["cz"]) < .04 and v.co.y > .0 for v in ed.verts)]
        loops = all_loops(bnd)
        score = lambda L: np.mean([abs(eye_inside(E, v.co.x, v.co.z) - R["margin"]) for v in L]) - .1 * np.mean([v.co.y for v in L])
        loops.sort(key=score)
        outer = loops[0]
        for other in loops[1:]:          # leftovers of the socket: closed where they are (behind the ball)
            so = set(other)
            oe = [ed for ed in bm.edges if ed.is_boundary and ed.verts[0] in so and ed.verts[1] in so]
            if oe:
                bmesh.ops.holes_fill(bm, edges=oe, sides=0)
        # the ring on the outline
        ring2 = []
        for k in range(R["n"]):
            p = -math.pi + 2 * math.pi * k / R["n"]
            Rr = float(np.interp(p, e["ang"], e["rad"], period=2 * np.pi))
            ring2.append((e["cx"] + sd * Rr * math.cos(p), e["cz"] + Rr * math.sin(p)))
        if sd < 0:
            ring2 = ring2[::-1]
        outer2 = [(v.co.x, v.co.z) for v in outer]
        poly_o = np.array(outer2)
        ga = np.arange(poly_o[:, 0].min(), poly_o[:, 0].max(), R["step"]); gb = np.arange(poly_o[:, 1].min(), poly_o[:, 1].max(), R["step"])
        P = np.array([(a_, b_) for a_ in ga for b_ in gb]).reshape(-1, 2)
        if len(P):
            P = P[inside_poly(P, poly_o) & ~inside_poly(P, np.array(ring2))]
        if len(P):
            dmin = np.minimum(np.min(np.linalg.norm(P[:, None, :] - poly_o[None], axis=2), axis=1),
                              np.min(np.linalg.norm(P[:, None, :] - np.array(ring2)[None], axis=2), axis=1))
            P = P[dmin > R["step"] * .6]
        pts = [Vector(q) for q in outer2] + [Vector(q) for q in ring2] + [Vector(q) for q in P]
        no, nr = len(outer2), len(ring2)
        out = delaunay_2d_cdt(pts, [], [list(range(no)), list(range(no, no + nr))], 2, 1e-7)
        ov, of, orig_v = out[0], out[2], out[3]
        vmap, ring_v, made = {}, {}, []
        for k, o in enumerate(orig_v):
            src_i = [i for i in o if i < len(pts)]
            if src_i and src_i[0] < no:
                vmap[k] = outer[src_i[0]]; continue
            x_, z_ = ov[k]
            is_ring = bool(src_i and no <= src_i[0] < no + nr)
            if is_ring:          # (on the edge itself a ray may slip past the lid onto the recessed eye: the lid's
                ux, uz = (x_ - e["cx"]), (z_ - e["cz"]); L_ = math.hypot(ux, uz) or 1   # front, just outside it)
                ys_ = [ray_front(T, x_ + ux / L_ * o_, z_ + uz / L_ * o_) for o_ in (.0005, .001, .0015)]
                ys_ = [q for q in ys_ if q is not None]
                y_ = max(ys_) if ys_ else None
            else:
                y_ = ray_front(T, x_, z_)
            if y_ is None:
                y_ = e["c"].y + e["r"]
            nv = bm.verts.new((x_, y_, z_)); vmap[k] = nv; made.append(nv)
            if is_ring:
                ring_v[src_i[0] - no] = nv
        for fc in of:
            try:
                f_ = bm.faces.new([vmap[i] for i in fc])
            except ValueError:
                continue
            newf.append(f_)
        loop = [ring_v[k] for k in sorted(ring_v)]
        # rays near the lids' edge land on the lid's shell or on the recessed eye under it by turns: the ring's depth is
        # smoothed along the loop, and the margin's points take the depth that runs evenly from the head's edge to it
        yl = np.array([v.co.y for v in loop])
        for it in range(4):
            yl = .25 * np.roll(yl, 1) + .5 * yl + .25 * np.roll(yl, -1)
        for v, y_ in zip(loop, yl):
            v.co.y = float(y_)
        sring = set(loop)
        free = [v for v in made if v not in sring]
        for it in range(80):
            ny = {v: sum(w.co.y for w in (ed.other_vert(v) for ed in v.link_edges)) / max(1, len(v.link_edges)) for v in free}
            for v, y_ in ny.items():
                v.co.y = y_
        # the ball: a fixed radius, its middle fitted so its surface runs EYE2['behind'] under the ring all round
        Pp = np.array([v.co[:] for v in loop]); r = EYE2["r"]
        c = np.array(e["c"][:])
        for it in range(80):
            d = Pp - c; L = np.linalg.norm(d, axis=1)
            res = L - (r + EYE2["behind"])
            J = -d / L[:, None]
            c = c - np.linalg.lstsq(J, res, rcond=None)[0]
        e["c"] = Vector(c); e["r"] = r
        hlog("eye", sd, "ring", len(loop), "made", len(made), "ball", tuple(round(float(x), 4) for x in c), "fit rms %.4f" % float(np.sqrt((res ** 2).mean())))
        sl = set(loop)
        redges = [ed for ed in bm.edges if ed.verts[0] in sl and ed.verts[1] in sl and ed.is_boundary]
        ext = bmesh.ops.extrude_edge_only(bm, edges=redges)
        inner = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]
        cc = e["c"]
        for v in inner:                   # onto the ball, a hair outside it
            d = v.co - cc
            v.co = cc + d.normalized() * (e["r"] + EYE2["rim_gap"])
        rimf = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMFace)]
        newf += rimf
        rims[sd] = (loop, inner, rimf)
    for s_, (o, i, fs) in rims.items():
        for v in o:
            v[tag] = PART["eye_ring"]
        for v in i:
            v[tag] = PART["eye_rim"]
    hlog("eyes: %d faces turned to their neighbours' winding" % propagate_winding(bm, newf))
    for f in bm.faces:
        f.smooth = True
    # where the rebuilt region folds over itself (the upper lid's shell, seen from the front, overlaps the skin under
    # it) the winding cannot agree; those few faces are drawn flat so no smoothed normal flares there
    fold = {f for e in bm.edges if len(e.link_faces) == 2 and e.link_loops[0].vert is e.link_loops[1].vert for f in e.link_faces}
    for f in fold:
        f.smooth = False
    hlog("eyes: %d folded faces drawn flat" % len(fold))
    rims = {s_: ([v for v in o if v.is_valid], [v for v in i if v.is_valid], [f for f in fs if f.is_valid]) for s_, (o, i, fs) in rims.items()}
    bm.verts.index_update(); bm.faces.index_update()
    out = {s: ([v.index for v in o], [v.index for v in i], [f.index for f in fs]) for s, (o, i, fs) in rims.items()}
    bm.to_mesh(me); bm.free(); me.update()
    G["EYE_RIMS"] = out
    hlog("eyes cut: %d faces off" % len(kill))
    return out


def rim_uvs(head):
    """after the bake: the lids' turned-in rims take two flat colours of the head's paint (upper: the lash line's
    dark; lower: the skin under the eye)"""
    SW = eye_swatches(head)
    me = head.data; uv = me.uv_layers["UVMap"].data
    E = G["EYES"]
    pt = part_of(me)
    for p in me.polygons:
        if not all(pt[v] in (PART["eye_ring"], PART["eye_rim"]) for v in p.vertices) or not any(pt[v] == PART["eye_rim"] for v in p.vertices):
            continue
        sd = 1 if p.center.x > 0 else -1
        if True:
            up = p.center.z > E[sd]["cz"] - .001
            for l in p.loop_indices:
                uv[l].uv = G["ZC4_SW"]["lid"] if up else G["ZC4_SW"]["skin"]
    hlog("rim colours", SW)


def iris_picture(n=512):
    """his eye, front view, painted: the sclera (a cool pearl white), a big teal iris (lighter below, a dark rim,
    fine fibres), a large pupil, one soft catch-light"""
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    r = np.hypot(x, y); a = np.arctan2(y, x)
    img = np.zeros((n, n, 4), np.float32); img[..., 3] = 1
    img[..., :3] = np.array([.92, .93, .95]) - (np.clip(r - .5, 0, 1) * .3)[..., None] * np.array([.25, .22, .16])
    RI, RP = .5, .21
    t = np.clip(r / RI, 0, 1)
    deep, mid, light = np.array([.02, .22, .27]), np.array([.08, .60, .62]), np.array([.50, .92, .86])
    base = deep + (mid - deep) * np.clip((1 - t) * 1.7, 0, 1)[..., None]
    base = base + (light - base) * (np.clip(-y * .9, 0, 1) * np.clip(t * 1.4 - .25, 0, 1) * .6)[..., None]
    fib = (np.sin(a * 40 + np.sin(a * 7) * 2) * .5 + .5) * np.clip((t - .3) / .5, 0, 1) * (1 - t)
    base = base * (1 + .2 * fib[..., None])
    base = base * (1 - (np.clip((t - .84) / .16, 0, 1) ** 1.5) * .7)[..., None]
    iris = np.clip((RI - r) / .012, 0, 1)
    img[..., :3] = img[..., :3] * (1 - iris[..., None]) + base * iris[..., None]
    pupil = np.clip((RP - r) / .01, 0, 1)
    img[..., :3] = img[..., :3] * (1 - pupil[..., None]) + np.array([.012, .025, .035]) * pupil[..., None]
    cl = np.exp(-(((x + .2) ** 2 + (y - .22) ** 2) / .005))
    img[..., :3] = img[..., :3] + cl[..., None] * .95
    img = np.clip(img, 0, 1)
    old = bpy.data.images.get("ZipHeadIris")
    if old and tuple(old.size) != (n, n):
        old.name = "ZipHeadIris_old"; old.use_fake_user = False
    im = bpy.data.images.get("ZipHeadIris") or bpy.data.images.new("ZipHeadIris", n, n, alpha=False)
    im.colorspace_settings.name = "sRGB"
    im.pixels.foreach_set(img.ravel()); im.update(); im.pack()
    return im


def make_eyeballs():
    """ZipEyes: two balls, the front of each mapped flat onto the iris picture (gaze straight ahead, +y); each turns
    about its own middle (bones EyeL, EyeR)"""
    old = bpy.data.objects.get("ZipEyes")
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    E = G["EYES"]
    im = iris_picture()
    mat = bpy.data.materials.get("ZipEye") or bpy.data.materials.new("ZipEye")
    mat.use_nodes = True
    nt = mat.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = next((n for n in nt.nodes if n.type == "TEX_IMAGE"), None) or nt.nodes.new("ShaderNodeTexImage")
    tex.image = im; nt.links.new(tex.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .12
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new("UVMap")
    for sd in (-1, 1):
        e = E[sd]; c, r = e["c"], e["r"]
        vs = bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=24, radius=r)["verts"]
        # the ball looks (at rest) through the middle of its opening
        g = (Vector((e["cx"], EYE2["front"], e["cz"])) - c).normalized()
        # (ZC4) the ball keeps its turn (its back cut away behind the opening), but he looks straight ahead at rest: the
        # iris is drawn on it as seen from the front, round and in the middle of the opening (ZC3's iris faced out
        # through the opening, 35 degrees to each side: he squinted outward)
        e["gaze"] = Vector((0, 1, 0))
        M = Vector((0, 1, 0)).rotation_difference(g).to_matrix().to_4x4() @ Matrix.Rotation(-math.pi / 2, 4, "X")
        Mi = Vector((0, 1, 0)).rotation_difference(g).to_matrix().inverted()
        for v in vs:
            v.co = M @ v.co
        bmesh.ops.delete(bm, geom=[v for v in vs if (Mi @ v.co).y < -.35 * r], context="VERTS")
        vs = [v for v in vs if v.is_valid]
        k = .25 / EYE2["iris"]         # the picture's iris (radius .5 = a quarter of its width) is EYE2['iris'] across the ball
        ix, iz = e["cx"] - c.x, e["cz"] + ZC4["iris_dz"] - c.z
        for f in {f for v in vs for f in v.link_faces}:
            for l in f.loops:
                p = l.vert.co
                fr = p.y / r > .2
                l[uvl].uv = (min(.99, max(.01, .5 + (p.x - ix) * k)), min(.99, max(.01, .5 + (p.z - iz) * k))) if fr else (.02, .02)
        for v in vs:
            v.co += c
    me = bpy.data.meshes.new("ZipEyes"); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("ZipEyes", me); bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return ob


# ---------------------------------------------------------------------------------------------------- mouth
# measured on the generation's paint (20 Dec): the lips' parting line runs z 1.3699 at the middle up to 1.377 at the
# corners (x +-.034): z = z0 + a x^2. The region round it is rebuilt with the line as an edge, the line ripped (upper
# and lower lip get their own points), and a pocket put behind it (the inside of the mouth).
MOUTH = {"z0": 1.3699, "a": 6.14, "w": .034, "mx": .011, "mz": .0095, "n": 29, "step": .002, "depth": .017}


def lip_z(x):
    return MOUTH["z0"] + MOUTH["a"] * min(abs(x), MOUTH["w"]) ** 2


def in_mouth(x, z, pad=0.):
    """<1 inside the mouth's rebuilt region (an ellipse bent along the lip line)"""
    M = MOUTH
    return (x / (M["w"] + M["mx"] + pad)) ** 2 + ((z - lip_z(x)) / (M["mz"] + pad)) ** 2


def strip(bm, A, B):
    """faces between two chains of the same length (shared points at an end make triangles)"""
    out = []
    for i in range(len(A) - 1):
        q = [A[i], A[i + 1], B[i + 1], B[i]]
        u = []
        for v in q:
            if v not in u:
                u.append(v)
        if len(u) >= 3:
            try:
                out.append(bm.faces.new(u))
            except ValueError:
                pass
    return out


def cut_mouth(head, hi):
    """the region round the lips rebuilt (on the source's surface), the parting line ripped, a pocket behind.
    Leaves G['MOUTH_V'] = {'up': [...], 'down': [...], 'pocket': [...] (face indices), 'corner': [...]}"""
    from mathutils.geometry import delaunay_2d_cdt
    T = BVHTree.FromObject(hi, bpy.context.evaluated_depsgraph_get())
    M = MOUTH
    me = head.data
    bm = bmesh.new(); bm.from_mesh(me)
    tag = bm.verts.layers.int.get("part") or bm.verts.layers.int.new("part")   # (before any point is held)
    kill = [f for f in bm.faces if (lambda c: c.y > .05 and in_mouth(c.x, c.z) < 1)(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bnd = [ed for ed in bm.edges if ed.is_boundary and all(abs(v.co.x) < .07 and abs(v.co.z - 1.372) < .03 and v.co.y > .05 for v in ed.verts)]
    outer = sorted(all_loops(bnd), key=lambda L: np.mean([abs(in_mouth(v.co.x, v.co.z) - 1) for v in L]))[0]
    outer2 = [(v.co.x, v.co.z) for v in outer]
    xs = np.linspace(-M["w"], M["w"], M["n"])
    lip2 = [(float(x), lip_z(x)) for x in xs]
    poly_o = np.array(outer2)
    ga = np.arange(poly_o[:, 0].min(), poly_o[:, 0].max(), M["step"]); gb = np.arange(poly_o[:, 1].min(), poly_o[:, 1].max(), M["step"])
    P = np.array([(a_, b_) for a_ in ga for b_ in gb]).reshape(-1, 2)
    P = P[inside_poly(P, poly_o)]
    L2 = np.array(lip2)
    dmin = np.minimum(np.min(np.linalg.norm(P[:, None, :] - poly_o[None], axis=2), axis=1),
                      np.min(np.linalg.norm(P[:, None, :] - L2[None], axis=2), axis=1))
    P = P[dmin > M["step"] * .6]
    pts = [Vector(q) for q in outer2] + [Vector(q) for q in lip2] + [Vector(q) for q in P]
    no, nl = len(outer2), len(lip2)
    edges = [(no + i, no + i + 1) for i in range(nl - 1)]
    out = delaunay_2d_cdt(pts, edges, [list(range(no))], 2, 1e-7)
    ov, of, orig_v = out[0], out[2], out[3]
    vmap, lipv, made = {}, {}, []
    for k, o in enumerate(orig_v):
        si = [i for i in o if i < len(pts)]
        if si and si[0] < no:
            vmap[k] = outer[si[0]]; continue
        x_, z_ = ov[k]
        y_ = ray_front(T, x_, z_)
        nv = bm.verts.new((x_, y_ if y_ is not None else .1, z_)); vmap[k] = nv; made.append(nv)
        if si and no <= si[0] < no + nl:
            lipv[si[0] - no] = nv
    up = [lipv[i] for i in range(nl)]
    # the parting line's depth smoothed along it; the rest of the region evened out between it and the head's edge
    yl = np.array([v.co.y for v in up])
    for it in range(3):
        yl[1:-1] = .25 * yl[:-2] + .5 * yl[1:-1] + .25 * yl[2:]
    for v, y_ in zip(up, yl):
        v.co.y = float(y_)
    faces = []
    for fc in of:
        try:
            f_ = bm.faces.new([vmap[i] for i in fc])
        except ValueError:
            continue
        faces.append(f_)
    free = [v for v in made if v not in set(up)]
    for it in range(25):
        ny = {v: sum(w.co.y for w in (ed.other_vert(v) for ed in v.link_edges)) / max(1, len(v.link_edges)) for v in free}
        for v, y_ in ny.items():
            v.co.y = .5 * v.co.y + .5 * y_
    # rip: the lower lip's faces take copies of the line's inner points
    down = [up[0]] + [bm.verts.new(v.co) for v in up[1:-1]] + [up[-1]]
    swap = {a: b for a, b in zip(up[1:-1], down[1:-1])}
    lower = [f for f in faces if f.is_valid and any(v in swap for v in f.verts) and
             (lambda c: c.z < lip_z(c.x))(f.calc_center_median())]
    for f in lower:
        vs = [swap.get(v, v) for v in f.verts]
        bm.faces.remove(f)
        faces.append(bm.faces.new(vs))
    # the pocket: lips' inner faces, then the back
    dep = M["depth"]
    def chain(src, dy, dz, keep_ends=True):
        ch = []
        for i, v in enumerate(src):
            if keep_ends and i in (0, len(src) - 1):
                ch.append(None)
            else:
                ch.append(bm.verts.new(v.co + Vector((0, dy, dz))))
        return ch
    cL = bm.verts.new(up[0].co + Vector((.002, -.004, 0))); cR = bm.verts.new(up[-1].co + Vector((-.002, -.004, 0)))
    def ends(ch):
        ch[0], ch[-1] = cL, cR
        return ch
    t = np.linspace(-1, 1, nl)
    U1 = ends(chain(up, -.005, .0025)); D1 = ends(chain(down, -.005, -.0025))
    Bk = ends([None] + [bm.verts.new(Vector((up[i].co.x * .85, up[i].co.y - dep * (1 - .5 * t[i] ** 2), up[i].co.z))) for i in range(1, nl - 1)] + [None])
    pocket = []
    pocket += strip(bm, up, U1); pocket += strip(bm, U1, Bk); pocket += strip(bm, Bk, D1); pocket += strip(bm, D1, down)
    hlog("mouth: %d faces turned to their neighbours' winding" % propagate_winding(bm, faces + pocket))
    for f in bm.faces:
        f.smooth = True
    for name, ch in (("lip_up", up[1:-1]), ("lip_down", down[1:-1]), ("lip_in_up", U1[1:-1]), ("lip_in_down", D1[1:-1]),
                     ("mouth_back", Bk[1:-1]), ("mouth_corner", [up[0], up[-1], cL, cR])):
        for v in ch:
            v[tag] = PART[name]
    bm.verts.index_update(); bm.faces.index_update()
    G["MOUTH_V"] = {"up": [v.index for v in up], "down": [v.index for v in down], "U1": [v.index for v in U1],
                    "D1": [v.index for v in D1], "Bk": [v.index for v in Bk], "pocket": [f.index for f in pocket]}
    bm.to_mesh(me); bm.free(); me.update()
    hlog("mouth cut: %d faces off, %d made, line %d, pocket %d faces" % (len(kill), len(made), nl, len(pocket)))


def mouth_uvs(head):
    """after the bake: the pocket takes the darkest of the lips' parting line"""
    me = head.data; img = G["HEADMAT"]["col"]; W, H = img.size; px = img_np(img)
    uv = me.uv_layers["UVMap"].data
    pt = part_of(me)
    inner = {PART[k] for k in ("lip_in_up", "lip_in_down", "mouth_back", "mouth_corner")}
    up = set(np.flatnonzero(pt == PART["lip_up"]).tolist()); best = None
    pk = {p.index for p in me.polygons if sum(pt[v] in inner for v in p.vertices) >= 2 or all(pt[v] in inner | {PART["lip_up"], PART["lip_down"]} for v in p.vertices) and any(pt[v] in inner for v in p.vertices)}
    for p in me.polygons:
        if p.index in pk or not any(v in up for v in p.vertices):
            continue
        for l in p.loop_indices:
            u = uv[l].uv; t = px[min(H - 1, int(u.y * H)), min(W - 1, int(u.x * W)), :3]
            if best is None or t.sum() < best[0]:
                best = (float(t.sum()), (u.x, u.y))
    for fi in pk:
        for l in me.polygons[fi].loop_indices:
            uv[l].uv = G["ZC4_SW"]["pocket"] if G.get("ZC4_SW") else best[1]
    # that texel (and a few round it, all on the parting line's dark) becomes the mouth's deep warm dark
    cx, cy = int(best[1][0] * W), int(best[1][1] * H)
    px[max(0, cy - 2):cy + 3, max(0, cx - 2):cx + 3, :3] = ZC4["pocket"]
    np_img(img, px); img.pack()
    hlog("mouth inside colour at", best[1])


# ---------------------------------------------------------------------------------------------------- face shapes
# The same names as the old face (the game and FEELINGS/VISEMES in build_zip_v3.py read them), all on ZipHead now:
# lids (blink, blinkL, blinkR, wide, squint) turn about each eyeball's middle, so the lid slides over the ball with its
# lashes; brows (browUp, browSad, browAngry) move the painted brows with their skin; mouth (open: the jaw turns,
# smile, frown, pucker, ee, press). L is x < 0 (as the old build).
FACE = {"lid_above": .016, "lid_full": .005, "jaw_axis": (.03, 1.392), "jaw_open": .26, "brow_w": .072}


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def vertex_colours_from_paint(head):
    me = head.data; img = G["HEADMAT"]["col"]; W, H = img.size; px = img_np(img)
    uv = me.uv_layers["UVMap"].data
    col = np.zeros((len(me.vertices), 3)); n = np.zeros(len(me.vertices))
    for l in me.loops:
        u = uv[l.index].uv
        col[l.vertex_index] += px[min(H - 1, max(0, int(u.y * H))), min(W - 1, max(0, int(u.x * W))), :3]
        n[l.vertex_index] += 1
    return col / np.maximum(1, n)[:, None]


def neighbours(me):
    nb = [[] for _ in me.vertices]
    for e in me.edges:
        a, b = e.vertices
        nb[a].append(b); nb[b].append(a)
    return nb


def spread(w, nb, it=4):
    w = w.copy()
    for _ in range(it):
        w = np.maximum(w, np.array([w[n].mean() if n else 0 for n in nb]) * .999)
        w = .5 * w + .5 * np.array([w[n].mean() if n else w[i] for i, n in enumerate(nb)])
    return w


def rot_about(P, c, axis, ang):
    """points P (n x 3) turned by ang (n) about the line through c along axis"""
    k = np.array(axis) / np.linalg.norm(axis)
    v = P - c
    cs, sn = np.cos(ang)[:, None], np.sin(ang)[:, None]
    return c + v * cs + np.cross(k, v) * sn + k * (v @ k)[:, None] * (1 - cs)


def face_shapes(head):
    me = head.data
    if me.shape_keys:
        head.shape_key_clear()
    co, lid_shut, pt = lid_positions(head); n = len(co)
    nb = neighbours(me)
    E = G["EYES"]
    keys = {}
    # ---- lids
    for sd, nm in ((-1, "blinkL"), (1, "blinkR")):
        e = E[sd]; c = np.array(e["c"][:]); R = e["r"] + EYE2["rim_gap"]
        axis = np.array((1., 0, 0))                          # (the lids turn about the side-to-side line through the ball)
        near = (co[:, 0] * sd > 0) & (np.abs(co[:, 0] - e["cx"]) < e["hw"] + .009) & (co[:, 1] > c[1] - .004) & \
               (np.abs(co[:, 2] - e["cz"]) < .035)
        top = np.zeros(n); bot = np.zeros(n)
        for i in np.flatnonzero(near):
            xx = min(max(co[i, 0], e["cx"] - e["hw"] + .0005), e["cx"] + e["hw"] - .0005) if sd > 0 else \
                 max(min(co[i, 0], e["cx"] + e["hw"] - .0005), e["cx"] - e["hw"] + .0005)
            top[i], bot[i] = eye_margin(E, sd, xx)
        near &= pt != PART["lid"]
        ring = near & np.isin(pt, (PART["eye_ring"], PART["eye_rim"]))
        upper = near & (co[:, 2] > e["cz"])
        lower = near & ~upper
        # how far the lid reaches: whole on the ring, rim and lashes (within lid_full of the edge), none past lid_above
        dz = co[:, 2] - top
        wU = np.where(ring, 1., 1 - sm(FACE["lid_full"], FACE["lid_above"], dz)) * upper
        wL = np.where(ring, 1., 1 - sm(.002, .011, bot - co[:, 2])) * lower
        hx = 1 - sm(e["hw"] - .002, e["hw"] + .009, np.abs(co[:, 0] - e["cx"]))
        wU *= hx; wL *= hx
        rb = np.sqrt(np.maximum(R ** 2 - (co[:, 0] - c[0]) ** 2, (.4 * R) ** 2))     # the ball's section at each x
        phi = lambda z: np.arcsin(np.clip((z - c[2]) / rb, -1, 1))
        meet = bot + .3 * (top - bot)
        thU = phi(top) - phi(meet); thL = phi(meet) - phi(bot)
        # the blink: the lid cap slides down over the ball; the lashes follow a little, the lower lid rises a little
        P = co.copy()
        P = np.where(upper[:, None], rot_about(co, c, axis, -.03 * thU * wU), P)
        P = np.where(lower[:, None], rot_about(co, c, axis, .15 * thL * wL), P)
        lid = (pt == PART["lid"]) & (np.sign(co[:, 0]) == sd)
        P[lid] = lid_shut[lid]
        keys[nm] = P
        Pw = co.copy()
        Pw = np.where(upper[:, None], rot_about(co, c, axis, .12 * wU), Pw)
        Pw = np.where(lower[:, None], rot_about(co, c, axis, -.05 * wL), Pw)
        keys.setdefault("wide", co.copy()); keys["wide"][near] = Pw[near]
        Ps = co.copy()
        Ps = np.where(upper[:, None], rot_about(co, c, axis, -.06 * thU * wU), Ps)
        Ps = np.where(lower[:, None], rot_about(co, c, axis, .5 * thL * wL), Ps)
        keys.setdefault("squint", co.copy()); keys["squint"][near] = Ps[near]
        hlog("lids", nm, "upper", int(upper.sum()), "lower", int(lower.sum()), "turn up to %.2f rad" % float((thU * wU).max()))
    keys["blink"] = keys["blinkL"] + keys["blinkR"] - co
    # ---- brows: the painted brows (darker than the skin round them, over the eyes), spread a little into the skin
    col = vertex_colours_from_paint(head); lum = col.mean(1)
    wb = np.zeros(n)
    for sd in (-1, 1):
        e = E[sd]
        win = (co[:, 0] * sd > .006) & (co[:, 0] * sd < .085) & (co[:, 1] > .04) & (co[:, 2] > e["cz"] + .014) & (co[:, 2] < e["cz"] + .05)
        skin = np.median(lum[win])
        wb[win & (lum < skin * .8) & (pt == 0)] = 1
    wb = np.clip(spread(wb, nb, 5) * 1.6, 0, 1) * (pt == 0)
    # (ZC4) nothing moves up at the hairline (its skin and hair points are split there: the skin alone tore from it)
    wb *= 1 - sm(E[1]["cz"] + .045, E[1]["cz"] + .058, co[:, 2])
    ax = np.abs(co[:, 0])
    inner = 1 - sm(.012, FACE["brow_w"], ax)
    sgn = np.sign(co[:, 0])
    keys["browUp"] = co + wb[:, None] * np.c_[0 * ax, np.full(n, .0006), .0045 * (.7 + .3 * inner)]
    keys["browSad"] = co + wb[:, None] * np.c_[sgn * -.0008 * inner, .0004 * inner, .0075 * inner - .0022 * (1 - inner)]
    keys["browAngry"] = co + wb[:, None] * np.c_[-sgn * .0022 * inner, .0008 * inner, -.0038 * inner + .0008 * (1 - inner)]
    hlog("brows: %d points move" % int((wb > .05).sum()))
    # ---- mouth
    M = MOUTH
    lz = np.array([lip_z(x) for x in co[:, 0]])
    below = lz - co[:, 2]
    front = sm(-.01, .03, co[:, 1])
    # the lower lip and chin go with the jaw whole; only past the corners (where the skin runs on unbroken) does the
    # turn fade in over a widening band, so nothing tears there
    ramp = .0008 + np.maximum(0, ax - M["w"]) * .8
    wj = np.clip(below / ramp, 0, 1) * (1 - sm(.045, .075, ax)) * front * (co[:, 2] > 1.30)
    # under the chin the turn fades into the neck (which stays with the body at the seam)
    wj *= 1 - (1 - sm(1.305, 1.345, co[:, 2])) * (1 - sm(.05, .095, co[:, 1]))
    for name, w in (("lip_down", 1), ("lip_in_down", 1), ("mouth_back", .45), ("mouth_corner", .3), ("lip_up", 0), ("lip_in_up", 0)):
        wj[pt == PART[name]] = w
    ja = FACE["jaw_axis"]; jc = np.array((0, ja[0], ja[1]))
    keys["open"] = rot_about(co, jc, (1, 0, 0), -FACE["jaw_open"] * wj)
    # corners
    def corner_w(sig):
        w = np.zeros(n)
        for s in (-1, 1):
            d2 = (co[:, 0] - s * M["w"]) ** 2 + (co[:, 2] - lip_z(M["w"])) ** 2
            w = np.maximum(w, np.exp(-d2 / sig ** 2))
        return w * front
    wc = corner_w(.011); wk = corner_w(.022)
    keys["smile"] = co + np.c_[sgn * .0025 * wc, -.0025 * wc, .0042 * wc + .0012 * wk]
    keys["frown"] = co + np.c_[sgn * .001 * wc, -.0008 * wc, -.0075 * wc - .0015 * wk]
    keys["ee"] = co + np.c_[sgn * .0045 * wc, -.002 * wc, .0008 * wc]
    wl = np.clip(1 - np.array([in_mouth(x, z) for x, z in co[:, [0, 2]]]), 0, 1) ** .7 * front
    inside = np.isin(pt, [PART[k] for k in ("lip_in_up", "lip_in_down", "mouth_back", "mouth_corner")])
    wl[inside] = 1
    keys["pucker"] = co + np.c_[-co[:, 0] * .4 * wl, .006 * wl, 0 * wl]
    sz = np.where(co[:, 2] > lz, -1., 1.)
    keys["press"] = co + np.c_[0 * wl, -.0016 * wl, .0007 * sz * wl * (1 - inside)]
    # (ZC4) the lid caps: wide lifts them out of sight under the brow, squint brings them down; the smile and the
    # raised brow on one side only (L is x < 0, his left), soft across the middle
    for sd in (-1, 1):
        e = E[sd]; c = np.array(e["c"][:])
        lid = (pt == PART["lid"]) & (np.sign(co[:, 0]) == sd)
        keys["wide"][lid] = rot_about(co[lid], c, (1, 0, 0), np.full(int(lid.sum()), -LID["hide"] + .06))
        keys["squint"][lid] = rot_about(co[lid], c, (1, 0, 0), np.full(int(lid.sum()), -.13))
    # (ZC4) stronger, so each reads at play distance (3 m on 844x390): each shape's move scaled
    for nm, g in ZC4["gain"].items():
        keys[nm] = co + (keys[nm] - co) * g
    for sd, nm in ((-1, "L"), (1, "R")):
        side = sm(-.006, .006, co[:, 0] * sd)[:, None]
        keys["smile" + nm] = co + (keys["smile"] - co) * side
        keys["browUp" + nm] = co + (keys["browUp"] - co) * side
    head.shape_key_add(name="Basis", from_mix=False)
    for nm in ("blink", "blinkL", "blinkR", "wide", "squint", "open", "smile", "frown", "pucker", "ee", "press",
               "browUp", "browSad", "browAngry", "smileL", "smileR", "browUpL", "browUpR"):
        k = head.shape_key_add(name=nm, from_mix=False)
        k.data.foreach_set("co", keys[nm].astype(np.float32).ravel()); k.value = 0
    hlog("face shapes on ZipHead:", len(me.shape_keys.key_blocks) - 1)


# ---------------------------------------------------------------------------------------------------- lids
# The generation's upper lid is a shell of lashes over a recessed eye: turning it down shows its dark underside. So each
# eye gets a lid of its own: a cap of skin just outside the ball (inside the rim), hidden under the brow's skin at rest,
# that slides down over the ball to the lower edge on a blink (its last row the lash line's dark).
LID = {"cols": 18, "rows": 7, "span": .95, "hide": .10, "gap": .0002, "past": .002}
# (ZC4) the lid caps rest lowered over the top of the iris (`rest` below the opening's upper edge, rad round the ball):
# they are his upper lids now, skin with a thin dark lash row at the edge (`lash`, rad), not the generation's shell
LID.update({"hide": -.13, "lash": .04})


def lid_angles(e, c, R, x):
    """the opening's upper and lower edge at x, as angles round the ball (in its y-z section at x)"""
    E = G["EYES"]
    sd = 1 if e["cx"] > 0 else -1
    xx = min(max(x, e["cx"] - e["hw"] + .0006), e["cx"] + e["hw"] - .0006)
    top, bot = eye_margin(E, sd, xx)
    rb = math.sqrt(max(R ** 2 - (x - c.x) ** 2, (.4 * R) ** 2))
    a = lambda z: math.asin(max(-1, min(1, (z - c.z) / rb)))
    return a(top), a(bot), rb


def add_lids(head):
    """adds the two lid caps to ZipHead (part 'lid'); their rest and blink positions are kept in G['LIDS']"""
    SW = eye_swatches(head)
    me = head.data
    bm = bmesh.new(); bm.from_mesh(me)
    tag = bm.verts.layers.int.get("part") or bm.verts.layers.int.new("part")
    uvl = bm.loops.layers.uv.active
    E = G["EYES"]; L = LID
    G["LIDS"] = {}
    for sd in (-1, 1):
        e = E[sd]; c = e["c"]; R = e["r"] + L["gap"]
        xs = np.linspace(e["cx"] - e["hw"] - L["past"], e["cx"] + e["hw"] + L["past"], L["cols"])
        grid, rest, shut = [], [], []
        offs = [0., L.get("lash", 0)] + list(np.linspace(L.get("lash", 0), L["span"], L["rows"] - 1)[1:]) if L.get("lash") else \
            [L["span"] * i / (L["rows"] - 1) for i in range(L["rows"])]
        for j, x in enumerate(xs):
            at, ab, rb = lid_angles(e, c, R, float(x))
            col = []
            for i in range(len(offs)):
                a0 = at + L["hide"] + offs[i]
                p = Vector((x, c.y + rb * math.cos(a0), c.z + rb * math.sin(a0)))
                a1 = a0 - (at + L["hide"] - ab + .03)
                q = Vector((x, c.y + rb * math.cos(a1), c.z + rb * math.sin(a1)))
                v = bm.verts.new(p); v[tag] = PART["lid"]
                col.append(v); rest.append(p); shut.append(q)
            grid.append(col)
        for j in range(L["cols"] - 1):
            for i in range(len(offs) - 1):
                f = bm.faces.new([grid[j][i], grid[j + 1][i], grid[j + 1][i + 1], grid[j][i + 1]])
                f.normal_update()
                if f.normal.dot(f.calc_center_median() - c) < 0:
                    f.normal_flip()
                f.smooth = True
                for l in f.loops:
                    l[uvl].uv = G["ZC4_SW"]["lash"] if i == 0 else G["ZC4_SW"]["lid"] if i == 1 else G["ZC4_SW"]["skin"]
        G["LIDS"][sd] = [v for col in grid for v in col]
    bm.verts.index_update()
    G["LIDS"] = {sd: [v.index for v in vs] for sd, vs in G["LIDS"].items()}
    bm.to_mesh(me); bm.free(); me.update()
    hlog("lids: 2 x %d faces" % ((L["cols"] - 1) * (len(offs) - 1)))


def lid_positions(head):
    """the lid caps' rest and shut positions (recomputed from the mesh: indices may move)"""
    me = head.data; co = mesh_co(me); pt = part_of(me)
    E = G["EYES"]; L = LID
    shut = co.copy()
    for sd in (-1, 1):
        e = E[sd]; c = e["c"]; R = e["r"] + L["gap"]
        idx = np.flatnonzero((pt == PART["lid"]) & (np.sign(co[:, 0]) == sd))
        for i in idx:
            x, y, z = co[i]
            at, ab, rb = lid_angles(e, c, R, float(x))
            a0 = math.atan2(z - c.z, y - c.y)
            a1 = a0 - (at + L["hide"] - ab + .03)
            shut[i] = (x, c.y + rb * math.cos(a1), c.z + rb * math.sin(a1))
    return co, shut, pt


# ---------------------------------------------------------------------------------------------------- rig and fields
CROWN = {"k": 8, "lock_max": .62, "lock_from": .22, "hair_lum": .74, "hair_sat": .14, "hair_z": 1.43}
HEAD_C = Vector((0, -.012, 1.47))          # the skull's middle (for the crown's heights)


def hair_mask(head, col=None):
    """the hair: the pale, cool paint over the brow line and round the back (and never the face's skin, eyes or mouth);
    once split_hairline has run, the points it tagged"""
    me = head.data; co = mesh_co(me); pt = part_of(me)
    if (pt == PART["hair"]).any():
        return pt == PART["hair"]
    col = vertex_colours_from_paint(head) if col is None else col
    lum = col.mean(1); sat = col.max(1) - col.min(1); warm = col[:, 0] - col[:, 2]
    hair = (lum > CROWN["hair_lum"]) & (warm < .14) & (pt == 0) & (co[:, 2] > CROWN["hair_z"])
    hair |= (pt == 0) & (co[:, 2] > 1.50)
    # (a point alone among skin is paint noise; a point of skin alone in the hair too)
    nb = neighbours(me)
    for _ in range(2):
        f = np.array([np.mean(hair[n]) if n else 0 for n in nb])
        hair = np.where(f > .6, True, np.where(f < .3, False, hair))
    return hair


def crown_heights(co, hair):
    """each hair point's height over the skull under it: its distance from HEAD_C less the least distance of any point
    in its direction (10 degree cells)"""
    d = co - np.array(HEAD_C); r = np.linalg.norm(d, axis=1); u = d / r[:, None]
    az = np.floor((np.arctan2(u[:, 1], u[:, 0]) + np.pi) / np.radians(10)).astype(int)
    el = np.floor((np.arcsin(np.clip(u[:, 2], -1, 1)) + np.pi / 2) / np.radians(10)).astype(int)
    key = az * 100 + el
    base = {}
    for k in np.unique(key):
        m = key == k
        base[k] = np.percentile(r[m], 8)
    rb = np.array([base[k] for k in key])
    return np.where(hair, np.maximum(0, r - rb), 0), u


def head_rig(head, rig, body, pre):
    """moves EyeL/EyeR to the new balls and the eight Lock bones onto the new crown's clumps; weights for ZipHead
    (Head; the neck from the body's own; the locks soft, at most CROWN['lock_max'] at a tip, so they sway a little and
    never fold into the head) and for ZipEyes; both parented to the rig"""
    me = head.data; co = mesh_co(me)
    hair = hair_mask(head)
    h, u = crown_heights(co, hair)
    hm = max(.01, float(np.percentile(h[hair], 99)))
    t = np.clip(h / hm, 0, 1)
    k = CROWN["k"]
    hi = np.flatnonzero(hair & (t > .35))
    rng = np.random.default_rng(3)
    cen = [u[hi[rng.integers(len(hi))]]]
    for _ in range(k - 1):
        dd = np.min([1 - u[hi] @ c for c in cen], axis=0); cen.append(u[hi[np.argmax(dd)]])
    cen = np.array(cen)
    for _ in range(25):
        lab = np.argmax(u[hi] @ cen.T, axis=1)
        for j in range(k):
            if (lab == j).any():
                m = u[hi][lab == j].mean(0); cen[j] = m / np.linalg.norm(m)
    lab_all = np.argmax(u @ cen.T, axis=1)
    info = []
    for j in range(k):
        m = hair & (lab_all == j)
        if not m.any():
            m = lab_all == j
        top = m & (t >= np.percentile(t[m], 85))
        tip = Vector(co[top].mean(0))
        root_r = float(np.percentile(np.linalg.norm(co[m] - np.array(HEAD_C), axis=1), 8))
        root = HEAD_C + Vector(cen[j]) * root_r
        mid = root.lerp(tip, .5) + Vector(cen[j]) * .006
        info.append({"root": root, "mid": mid, "tip": tip})
    E = G["EYES"]
    # bones
    bpy.ops.object.select_all(action="DESELECT")
    rig.hide_set(False); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    eb = rig.data.edit_bones
    Mi = rig.matrix_world.inverted()
    for s, sd in (("L", -1), ("R", 1)):
        c = E[sd]["c"]; g = E[sd]["gaze"]
        b = eb["Eye" + s]; b.head = Mi @ c; b.tail = Mi @ (c + g * .02); b.roll = 0
    for j, I in enumerate(info):
        b1, b2 = eb["Lock%d1" % j], eb["Lock%d2" % j]
        b1.head = Mi @ I["root"]; b1.tail = Mi @ I["mid"]; b2.head = Mi @ I["mid"]; b2.tail = Mi @ I["tip"]
    bpy.ops.object.mode_set(mode="OBJECT")
    # weights: Head everywhere; the neck below 1.40 takes the uncut body's (eased in); the seam's copies the body's own
    W = [dict(Head=1.) for _ in range(len(co))]
    pco = mesh_co(pre.data)
    kd = kdtree.KDTree(len(pco))
    for i, p in enumerate(pco):
        kd.insert(p, i)
    kd.balance()
    pg = {g.index: g.name for g in pre.vertex_groups}
    def wts(me_, i, names):
        return {names[g.group]: g.weight for g in me_.vertices[i].groups if g.weight > 0}
    for i in range(len(co)):
        if co[i, 2] < 1.40 and hair[i] == 0:
            a = float(sm(1.40, 1.345, co[i, 2]))
            if a <= 0:
                continue
            _, j, _ = kd.find(co[i])
            bw = wts(pre.data, j, pg)
            if not bw:
                continue
            s_ = sum(bw.values())
            w = {n: a * x / s_ for n, x in bw.items()}
            w["Head"] = w.get("Head", 0) + (1 - a)
            W[i] = w
    seam_h = head.data.attributes.get("seam"); seam_b = body.data.attributes.get("seam")
    sh = np.zeros(len(co), np.int32); seam_h.data.foreach_get("value", sh)
    sb = np.zeros(len(body.data.vertices), np.int32); seam_b.data.foreach_get("value", sb)
    bg = {g.index: g.name for g in body.vertex_groups}
    body_of = {int(sb[i]): i for i in np.flatnonzero(sb)}
    for i in np.flatnonzero(sh):
        bw = wts(body.data, body_of[int(sh[i])], bg)
        s_ = sum(bw.values())
        W[i] = {n: x / s_ for n, x in bw.items()}
    # the locks: soft, from lock_from of the height up to lock_max at the tips
    for i in np.flatnonzero(hair):
        j = int(lab_all[i]); tt = float(t[i])
        wl = CROWN["lock_max"] * float(sm(CROWN["lock_from"], 1, tt))
        if wl <= 0:
            continue
        w2 = wl * float(sm(.55, 1, tt)); w1 = wl - w2
        W[i] = {"Head": 1 - wl, "Lock%d1" % j: w1, "Lock%d2" % j: w2}
    for g in list(head.vertex_groups):
        head.vertex_groups.remove(g)
    groups = {}
    for i, ws in enumerate(W):
        for n, w in ws.items():
            if w <= 1e-4:
                continue
            g = groups.get(n) or head.vertex_groups.new(name=n); groups[n] = g
            g.add([i], w, "REPLACE")
    for ob in (head, bpy.data.objects["ZipEyes"]):
        mw = ob.matrix_world.copy()
        ob.parent = rig; ob.matrix_world = mw
        am = ob.modifiers.get("Armature") or ob.modifiers.new("Armature", "ARMATURE"); am.object = rig
    eyes = bpy.data.objects["ZipEyes"]
    for g in list(eyes.vertex_groups):
        eyes.vertex_groups.remove(g)
    gl, gr = eyes.vertex_groups.new(name="EyeL"), eyes.vertex_groups.new(name="EyeR")
    gl.add([v.index for v in eyes.data.vertices if v.co.x < 0], 1, "REPLACE")
    gr.add([v.index for v in eyes.data.vertices if v.co.x >= 0], 1, "REPLACE")
    G["CROWN_T"] = t; G["HAIR"] = hair
    hlog("head rig: %d hair points in %d locks" % (int(hair.sum()), k), np.bincount(lab_all[hair], minlength=k).tolist(),
         "neck points from the body", int(sum(1 for w in W if "Neck" in w or "Chest" in w)))


def head_fields(head, body):
    """UV 'Field' and colour 'Color' as the body's (the living patterns read them): u carried over the neck from the
    body's own edge (Dijkstra over the head from the seam's copies, which take the body's u); v the angle round the
    Head bone. The hair: u 9 (no pattern reaches it) and v = its height in the crown, 0 root .. 1 tip (the crown's light).
    Colour: R 0 (no cells on the head), G .75 head and neck, 1 face; B 0; A 1."""
    import heapq
    me = head.data; co = mesh_co(me); n = len(co)
    hair = G.get("HAIR"); t = G.get("CROWN_T")
    if hair is None:
        hair = hair_mask(head); h, _ = crown_heights(co, hair); t = np.clip(h / max(.01, np.percentile(h[hair], 99)), 0, 1)
    bfu = body.data.uv_layers["Field"].data
    bu = np.zeros(len(body.data.vertices)); bv = np.zeros(len(body.data.vertices))
    for l in body.data.loops:
        bu[l.vertex_index], bv[l.vertex_index] = bfu[l.index].uv
    sb = np.zeros(len(body.data.vertices), np.int32); body.data.attributes["seam"].data.foreach_get("value", sb)
    sh = np.zeros(n, np.int32); me.attributes["seam"].data.foreach_get("value", sh)
    body_of = {int(sb[i]): i for i in np.flatnonzero(sb)}
    dist = np.full(n, 1e9)
    heap = []
    for i in np.flatnonzero(sh):
        dist[i] = bu[body_of[int(sh[i])]]; heapq.heappush(heap, (dist[i], int(i)))
    nb = neighbours(me)
    while heap:
        d, i = heapq.heappop(heap)
        if d > dist[i]:
            continue
        for j in nb[i]:
            nd = d + float(np.linalg.norm(co[i] - co[j]))
            if nd < dist[j]:
                dist[j] = nd; heapq.heappush(heap, (nd, j))
    rigob = head.parent
    hb = rigob.data.bones["Head"]; M = rigob.matrix_world
    hh, ht = M @ hb.head_local, M @ hb.tail_local
    ax = (ht - hh).normalized(); ref = (Vector((0, 1, 0)) - ax * ax.y).normalized(); side = ax.cross(ref)
    p = co - np.array(hh)
    lane = (np.arctan2(p @ np.array(side), p @ np.array(ref)) / (2 * np.pi)) % 1
    for i in np.flatnonzero(sh):
        lane[i] = bv[body_of[int(sh[i])]]
    U = np.where(hair, 9., np.minimum(dist, 8.)); V = np.where(hair, t, lane)
    uv = me.uv_layers.get("Field") or me.uv_layers.new(name="Field")
    for l in me.loops:
        uv.data[l.index].uv = (U[l.vertex_index], V[l.vertex_index])
    me.uv_layers.active_index = 0
    for lay in me.uv_layers:
        lay.active_render = lay.name != "Field"
    face = (co[:, 1] > .035) & (co[:, 2] > 1.335) & (np.abs(co[:, 0]) < .075) & ~hair
    ca = me.color_attributes.get("Color") or me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    cols = np.zeros((n, 4), np.float32); cols[:, 1] = np.where(face, 1., .75); cols[:, 3] = 1
    ca.data.foreach_set("color", cols.ravel())
    hlog("head fields: u at the seam %.3f, at the crown's root %.3f" % (float(dist[sh > 0].mean()), float(np.median(np.minimum(dist[hair], 9))) if hair.any() else -1))


def match_tone(body, head):
    """the body's paint round the neck brought to the head's skin at the join: the mean colour of each side's texels
    along the seam, the body's shifted toward the head's over a band (stronger at the seam, none 6 cm down)"""
    bimg = None
    for m in body.data.materials:
        if m and m.use_nodes:
            for nd in m.node_tree.nodes:
                if nd.type == "TEX_IMAGE" and nd.image and "Normal" not in nd.image.name:
                    bimg = nd.image
    himg = G["HEADMAT"]["col"]
    def mean_at(ob, img, sel):
        W_, H_ = img.size; px = img_np(img); uv = ob.data.uv_layers[0].data; acc = []
        for l in ob.data.loops:
            if sel[l.vertex_index]:
                u = uv[l.index].uv; acc.append(px[min(H_ - 1, int(u.y * H_)), min(W_ - 1, int(u.x * W_)), :3])
        return np.mean(acc, 0)
    hco = mesh_co(head.data); bco = mesh_co(body.data)
    hsel = (hco[:, 2] < NECK_Z + .03) & (hco[:, 2] > NECK_Z + .006)
    bsel = (bco[:, 2] > NECK_Z - .02) & (bco[:, 2] < NECK_Z - .004)
    ch, cb = mean_at(head, himg, hsel), mean_at(body, bimg, bsel)
    diff = ch - cb
    W_, H_ = bimg.size; px = img_np(bimg)
    w = np.clip(1 - (NECK_Z - bco[:, 2]) / .06, 0, 1) * (bco[:, 2] > NECK_Z - .06)
    w = w * w * (3 - 2 * w)
    me = body.data; uv = me.uv_layers[0].data
    wpx = np.nan_to_num(raster(me, me.uv_layers[0].name, {int(i): float(w[i]) for i in np.flatnonzero(w > 0)}, W_, H_))
    px[..., :3] = np.clip(px[..., :3] + wpx[..., None] * diff[None, None, :], 0, 1)
    np_img(bimg, px); bimg.pack()
    hlog("tone: head skin at the join", ch.round(3), "body", cb.round(3), "body's neck shifted by", diff.round(3))


# ---------------------------------------------------------------------------------------------------- ZC4: the face at rest
# (task ZC4, 20 Dec) rest is neutral (the mouth closed and level, not the generation's smile), the lids skin with a
# thin lash line (the generation's black lash shell painted out), the eyes straight ahead, the mouth's inside warm, the
# hair the sheets' pale pink-cream (sheet 52), not yellow.
ZC4 = {"gain": {"browUp": 1.8, "browSad": 1.6, "browAngry": 2.4, "smile": 1.6, "frown": 1.35, "squint": 1.2},
       "lid_gap": .0016, "lid_reach": .004, "lid_smooth": .009, "lid_rounds": 25, "mouth_a": .5, "mouth_sig": .009, "iris_dz": .0012, "pocket": (.40, .15, .14),
       "lash": (.11, .075, .08), "lid_shade": .86, "lip": (1.0, .9, .9), "lip_k": .35,
       "hair": (.925, .86, .83), "hair_k": .9, "shell_pad": .012}


def own_swatches(head):
    """flat colours of the head's own, in texels no face uses (after fill_empty): the lash line, the lid's skin in
    shade, plain skin (the median under the eyes). G['ZC4_SW'] = their UVs"""
    me = head.data; img = G["HEADMAT"]["col"]; W, H = img.size; px = img_np(img)
    cov = ~np.isnan(raster(me, "UVMap", {i: 1. for i in range(len(me.vertices))}, W, H))
    co = mesh_co(me); col = vertex_colours_from_paint(head); E = G["EYES"]
    sk = [col[i] for sd in (-1, 1) for i in np.flatnonzero((co[:, 0] * sd > 0) & (co[:, 1] > .05) & (np.abs(co[:, 0] - E[sd]["cx"]) < .012)
                                                           & (co[:, 2] < E[sd]["cz"] - .016) & (co[:, 2] > E[sd]["cz"] - .026))]
    skin = np.median(np.array(sk), 0)
    want = {"lash": np.array(ZC4["lash"]), "lid": skin * ZC4["lid_shade"], "skin": skin, "pocket": np.array(ZC4["pocket"])}
    B = 24; out = {}; spots = []
    for y in range(8, H - B - 8, B):
        for x in range(8, W - B - 8, B):
            if not cov[y - 6:y + B + 6, x - 6:x + B + 6].any():
                spots.append((y, x))
            if len(spots) >= len(want):
                break
        if len(spots) >= len(want):
            break
    for (y, x), (k, c) in zip(spots, want.items()):
        px[y:y + B, x:x + B, :3] = c
        out[k] = ((x + B / 2) / W, (y + B / 2) / H)
    np_img(img, px); img.pack()
    G["ZC4_SW"] = out; G["ZC4_SKIN"] = skin
    hlog("own swatches", {k: tuple(round(v, 3) for v in uv) for k, uv in out.items()}, "skin", skin.round(3))
    return out


def clear_lash_shell(head):
    """the generation's upper lid is a shell painted with thick black lashes: round each opening (out to the ring's
    margin and a little past) its paint becomes the skin's, a little in shade above the eye, its normals flat-ish"""
    me = head.data; co = mesh_co(me); E = G["EYES"]; H_ = G["HEADMAT"]
    img = H_["col"]; W, H = img.size; px = img_np(img); nx = img_np(H_["nrm"])
    skin = G["ZC4_SKIN"]
    vals = {}
    for sd in (-1, 1):
        e = E[sd]
        for i in np.flatnonzero((co[:, 0] * sd > 0) & (co[:, 1] > .035) & (np.abs(co[:, 2] - e["cz"]) < .04)):
            x, y, z = co[i]
            d = eye_inside(E, x, z)
            pad = .002 + (ZC4["shell_pad"] - .002) * float(sm(e["cz"] - .007, e["cz"] + .002, z))
            w = 1 - sm(EYE_RING["margin"] + pad * .5, EYE_RING["margin"] + pad, d)
            if w > 0:
                vals[int(i)] = float(w)
    m = np.nan_to_num(raster(me, "UVMap", vals, W, H))[..., None]
    shade = np.where(True, 1., 1.)
    px[..., :3] = px[..., :3] * (1 - m) + (skin * .95) * m
    nx[..., :3] = nx[..., :3] * (1 - m * .9) + np.array([.5, .5, 1.]) * m * .9
    np_img(img, px); np_img(H_["nrm"], nx); img.pack(); H_["nrm"].pack()
    hlog("lash shell painted out: %d points, %d texels" % (len(vals), int((m[..., 0] > .5).sum())))


def level_mouth(head):
    """the generation's mouth is a smile (its parting line rises 7 mm to the corners): the corners and the skin round
    them are brought down until the line rises only ZC4['mouth_a'] (x^2), the lips' paint and forms with them; then the
    lips' region is smoothed (the rebuilt region carried spikes at the corners and a flap at the middle)"""
    me = head.data; co = mesh_co(me); pt = part_of(me); M = MOUTH
    a0 = M.setdefault("a_sculpt", M["a"]); a1 = ZC4["mouth_a"]
    ax = np.minimum(np.abs(co[:, 0]), M["w"])
    lz = M["z0"] + a0 * ax ** 2
    inner = np.isin(pt, [PART[k] for k in ("lip_up", "lip_down", "lip_in_up", "lip_in_down", "mouth_back", "mouth_corner")])
    w = np.exp(-((co[:, 2] - lz) / ZC4["mouth_sig"]) ** 2) * (1 - sm(M["w"] + .004, M["w"] + .022, np.abs(co[:, 0]))) * sm(.02, .05, co[:, 1])
    w[inner] = 1
    co[:, 2] += (a1 - a0) * ax ** 2 * w
    M["a"] = a1
    # smoothing: the lips' region (not the inside, not the parting line's points), a few rounds toward the neighbours
    nb = neighbours(me)
    reg = (pt == 0) & (co[:, 1] > .05) & (np.array([in_mouth(x, z, .006) for x, z in co[:, [0, 2]]]) < 1)
    line = np.isin(pt, [PART["lip_up"], PART["lip_down"]])
    idx = np.flatnonzero(reg | line)
    for it in range(8):
        avg = np.array([co[nb[i]].mean(0) if nb[i] else co[i] for i in idx])
        k = np.where(line[idx], .0, .5)[:, None]
        # (the line's points keep x and z, their depth follows the lips round them)
        co[idx] = co[idx] * (1 - k) + avg * k
        ly = line[idx]
        co[idx[ly], 1] = co[idx[ly], 1] * .5 + avg[ly, 1] * .5
    set_co(me, co)
    hlog("mouth levelled: corners down %.1f mm, %d points smoothed" % ((a0 - a1) * M["w"] ** 2 * 1000, len(idx)))


def ease_upper_lid(head):
    """the generation's upper lid hangs ~1 cm in front of the eye (its lash shell): seen through the opening that
    overhang is a crumpled wall of skin over the lid. The ring round each opening and the skin just outside it are
    brought back toward the ball (radially, about its middle), to ZC4['lid_gap'] over it at the edge, easing out to
    where they were across the margin; below the middle of the eye nothing moves"""
    me = head.data; co = mesh_co(me); pt = part_of(me); E = G["EYES"]
    gap = ZC4["lid_gap"]; reach = EYE_RING["margin"] + ZC4["lid_reach"]
    moved = 0
    for sd in (-1, 1):
        e = E[sd]; c = np.array(e["c"][:]); r = e["r"]
        for i in np.flatnonzero((co[:, 0] * sd > 0) & (co[:, 1] > .035) & (np.abs(co[:, 2] - e["cz"]) < .04) &
                                np.isin(pt, (0, PART["eye_ring"]))):
            x, y, z = co[i]
            d = 0. if pt[i] == PART["eye_ring"] else max(0., eye_inside(E, x, z))
            w = (1 - sm(0, reach, d)) * sm(e["cz"] - .004, e["cz"] + .003, z)
            if w <= 0:
                continue
            v = co[i] - c; L = np.linalg.norm(v)
            want = r + gap + (L - r - gap) * (1 - w)
            if want < L:
                co[i] = c + v / L * want; moved += 1
    # then the region smoothed (the shell's crumples): the points within `smooth` of the opening, over the eye's middle,
    # move toward their neighbours' mean, those past it hold; none goes inside the ball
    nb = neighbours(me); sel = np.zeros(len(co), bool); wsm = np.zeros(len(co))
    for sd in (-1, 1):
        e = E[sd]
        for i in np.flatnonzero((co[:, 0] * sd > 0) & (co[:, 1] > .035) & (np.abs(co[:, 2] - e["cz"]) < .045) &
                                np.isin(pt, (0, PART["eye_ring"]))):
            x, y, z = co[i]
            d = 0. if pt[i] == PART["eye_ring"] else max(0., eye_inside(E, x, z))
            w = (1 - sm(EYE_RING["margin"], EYE_RING["margin"] + ZC4["lid_smooth"], d)) * sm(e["cz"] - .006, e["cz"] + .002, z)
            if w > 0:
                sel[i] = True; wsm[i] = w
    idx = np.flatnonzero(sel); k = (.6 * wsm[idx])[:, None]
    for it in range(ZC4["lid_rounds"]):
        avg = np.array([co[nb[i]].mean(0) if nb[i] else co[i] for i in idx])
        co[idx] = co[idx] * (1 - k) + avg * k
        for sd in (-1, 1):
            e = E[sd]; c = np.array(e["c"][:]); m_ = idx[np.sign(co[idx, 0]) == sd]
            v = co[m_] - c; L = np.linalg.norm(v, axis=1); lo = e["r"] + gap * .7
            co[m_] = np.where((L < lo)[:, None], c + v / L[:, None] * lo, co[m_])
    set_co(me, co)
    hlog("upper lids eased back: %d points; %d smoothed" % (moved, len(idx)))


def repaint_mouth(head):
    """the lips' paint and normals evened out (the bake carried dark specks along the old crease and smears): skin,
    the lower lip a touch rosier; the line itself is the geometry's parting"""
    me = head.data; co = mesh_co(me); pt = part_of(me); H_ = G["HEADMAT"]
    img = H_["col"]; W, H = img.size; px = img_np(img); nx = img_np(H_["nrm"])
    skin = G["ZC4_SKIN"]; M = MOUTH
    inner = np.isin(pt, [PART[k] for k in ("lip_in_up", "lip_in_down", "mouth_back", "mouth_corner")])
    vals, lip = {}, {}
    for i in np.flatnonzero((co[:, 1] > .045) & ~inner):
        x, z = co[i, 0], co[i, 2]
        d = in_mouth(x, z, .004)
        if d < 1.6:
            vals[int(i)] = float(1 - sm(1., 1.7, d))
            if z < lip_z(x) and in_mouth(x, z) < 1:
                lip[int(i)] = float(1 - sm(.6, 1., in_mouth(x, z)))
    m = np.nan_to_num(raster(me, "UVMap", vals, W, H))[..., None]
    l_ = np.nan_to_num(raster(me, "UVMap", lip, W, H))[..., None] * ZC4["lip_k"]
    tone = skin * (1 - l_) + skin * np.array(ZC4["lip"]) * l_
    px[..., :3] = px[..., :3] * (1 - m) + tone * m
    nx[..., :3] = nx[..., :3] * (1 - m * .85) + np.array([.5, .5, 1.]) * m * .85
    np_img(img, px); np_img(H_["nrm"], nx); img.pack(); H_["nrm"].pack()
    hlog("mouth repainted: %d points" % len(vals))


def hair_tone(head):
    """the hair's paint (yellow-cream in the game's light) turned to sheet 52's pale pink-cream, its light and shade
    kept (each texel keeps its brightness)"""
    me = head.data; H_ = G["HEADMAT"]; img = H_["col"]; W, H = img.size; px = img_np(img)
    hair = part_of(me) == PART["hair"]
    m = np.nan_to_num(raster(me, "UVMap", {int(i): 1. for i in np.flatnonzero(hair)}, W, H))[..., None]
    tgt = np.array(ZC4["hair"]); L = px[..., :3] @ LUMA
    new = np.clip(L[..., None] * (tgt / (tgt @ LUMA)), 0, 1)
    k = m * ZC4["hair_k"]
    before = (px[..., :3] * m).sum((0, 1)) / max(1, m.sum())
    px[..., :3] = px[..., :3] * (1 - k) + new * k
    after = (px[..., :3] * m).sum((0, 1)) / max(1, m.sum())
    np_img(img, px); img.pack()
    hlog("hair tone: mean", before.round(3), "->", after.round(3))


LUMA = np.array([.299, .587, .114])


def zc4_state():
    """what later steps need from the earlier ones, kept on ZipHead as JSON (so a step can be re-run on the saved file)"""
    import json
    E = G["EYES"]
    st = {"EYES": {str(sd): {k: (list(v) if hasattr(v, "__len__") else v) for k, v in e.items()} for sd, e in E.items()},
          "MOUTH": MOUTH, "LID": LID, "ZC4_SW": G.get("ZC4_SW")}
    bpy.data.objects["ZipHead"]["zc4_state"] = json.dumps(st, default=lambda o: o.tolist() if hasattr(o, "tolist") else list(o))


# ---------------------------------------------------------------------------------------------------- the stage
def fill_empty(head, names=("ZipHeadPaint", "ZipHeadNormal")):
    """every texel no face covers takes the colour of the nearest covered ones (push-pull over a pyramid), so the
    smaller mip levels the game samples at a distance never pull the black between islands into the hair's edges"""
    me = head.data
    W, H = bpy.data.images[names[0]].size
    cov = ~np.isnan(raster(me, "UVMap", {i: 1. for i in range(len(me.vertices))}, W, H))
    for nm in names:
        img = bpy.data.images[nm]; px = img_np(img)
        a = px[..., :3] * cov[..., None]; w = cov.astype(np.float32)
        levels = []
        while a.shape[0] > 4:
            levels.append((a, w))
            h2, w2 = a.shape[0] // 2, a.shape[1] // 2
            a = a[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2, 3).sum((1, 3)); w = w[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2).sum((1, 3))
        fill = a / np.maximum(w, 1e-6)[..., None]
        for a_, w_ in reversed(levels):
            up = np.repeat(np.repeat(fill, 2, 0), 2, 1)[:a_.shape[0], :a_.shape[1]]
            own = a_ / np.maximum(w_, 1e-6)[..., None]
            fill = np.where((w_ > 0)[..., None], own, up)
        px[..., :3] = np.where(cov[..., None], px[..., :3], fill)
        np_img(img, px); img.pack()
    hlog("empty texels filled: %.0f %% of the pictures" % (100 * (1 - cov.mean())))


def split_hairline(head):
    """the hair's faces and the skin's no longer share points along the hairline (the points are doubled in place):
    the patterns' distance can then jump there (skin: over the skin from the neck; hair: out of reach) without a
    triangle that sweeps through every distance between, which drew a dashed line along his hairline. Shading stays
    whole (smooth_seams)."""
    hair = hair_mask(head)
    me = head.data
    bm = bmesh.new(); bm.from_mesh(me)
    tag = bm.verts.layers.int.get("part") or bm.verts.layers.int.new("part")
    bm.verts.ensure_lookup_table()
    hv = set(np.flatnonzero(hair).tolist())
    fh = {f: sum(v.index in hv for v in f.verts) * 2 > len(f.verts) for f in bm.faces}
    edges = [e for e in bm.edges if len(e.link_faces) == 2 and fh[e.link_faces[0]] != fh[e.link_faces[1]]]
    hf = [f for f, h in fh.items() if h]
    bmesh.ops.split_edges(bm, edges=edges)
    for f in hf:
        for v in f.verts:
            v[tag] = PART["hair"]
    bm.to_mesh(me); bm.free(); me.update()
    hlog("hairline split along %d edges; %d hair points" % (len(edges), int((part_of(me) == PART["hair"]).sum())))


def smooth_seams(head):
    """points doubled in place (the hairline) share one normal: custom normals, the average of each place's own"""
    me = head.data; co = mesh_co(me)
    vn = np.array([v.normal[:] for v in me.vertices])
    key = np.round(co / 1e-6).astype(np.int64)
    _, inv = np.unique(key, axis=0, return_inverse=True)
    inv = inv.ravel()
    acc = np.zeros((inv.max() + 1, 3)); np.add.at(acc, inv, vn)
    n = acc[inv]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
    me.normals_split_custom_set_from_vertices([tuple(x) for x in n])
    hlog("seam normals: %d places shared by more than one point" % int((np.bincount(inv) > 1).sum()))


def run_head(keep_sources=False):
    """the whole stage, on a scene as build_zip_v3.py's `rig` stage leaves it (ZipBody bound to ZipRig, with its
    fields; the old head pieces ZipCrown, ZipBrows, ZipEyes, ZipMouth). About 5 minutes, most of it the bakes."""
    O = bpy.data.objects
    body, rig = O["ZipBody"], O["ZipRig"]
    for n in ("ZipCrown", "ZipBrows", "ZipEyes", "ZipMouth"):
        if O.get(n):
            bpy.data.objects.remove(O[n], do_unlink=True)
    src = import_head()
    hi = flatten_ears(src)
    head = head_low(hi)
    cut_neck(body, head)
    measure_eyes(src)
    cut_eyes(head, hi)
    cut_mouth(head, hi)
    bake_head(head, src, hi)
    fill_empty(head)
    own_swatches(head)
    clear_lash_shell(head)
    split_hairline(head)
    hair_tone(head)
    rim_uvs(head)
    mouth_uvs(head)
    level_mouth(head)
    ease_upper_lid(head)
    repaint_mouth(head)
    add_lids(head)
    make_eyeballs()
    face_shapes(head)
    head_rig(head, rig, body, O["BodyPre"])
    head_fields(head, body)
    match_tone(body, head)
    smooth_seams(head)
    zc4_state()
    if not keep_sources:
        for n in ("HeadSrc", "HeadHigh", "BodyPre"):
            if O.get(n):
                me = O[n].data
                bpy.data.objects.remove(O[n], do_unlink=True)
                if me and me.users == 0:
                    bpy.data.meshes.remove(me)
    me = head.data; me.calc_loop_triangles()
    hlog("head stage done: ZipHead %d triangles, %d shape keys; ZipEyes %d triangles" % (
        len(me.loop_triangles), len(me.shape_keys.key_blocks) - 1, sum(len(p.vertices) - 2 for p in O["ZipEyes"].data.polygons)))
    return head


if G.get("RUN_HEAD"):
    run_head(G.get("KEEP_SOURCES", False))
