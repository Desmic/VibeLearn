"""Zip, third design (task ZC1): build the game model from the generated raw mesh, in the open Blender.

Run in Blender (MCP execute or the Python console):

    import runpy; runpy.run_path(r"E:/Projects/VibeLearn/experiments/bellweather-arcade/authoring/characters/zip-v3/build_zip_v3.py",
                                 init_globals={"UPTO": "all"})

or headless:  blender -b --factory-startup --python build_zip_v3.py -- [UPTO=all] [EXPORT=1]

It clears the scene of its own objects (names starting "Zip"), reads the raw generation
(authoring/characters/ai/zip-v3/zip-v3-hy3d-studio-20261220.glb, not in git) and builds, in order:

  body     orient (front +Y in Blender = -z in the game), scale (skull top 1.55 m), the generator's ears and spiky hair
           pressed back onto a clean skull, the face and hands densified
  paint    the colour picture repainted: cool pearl body, deeper pearl-grey at the joints, the hip line taken out,
           the painted eyes covered (real eyes are their own pieces), and the living-pattern fields baked (below)
  parts    eyes, lids, brows, mouth, chest ring, crown locks, scarf: each its own piece
  rig      the shared humanoid skeleton (src/zip-rig.ts BoneName) + fingers, crown, scarf, face bones; weights;
           lowered into the clips' rest (arms down) as build_zip_hero.py does; face shape keys
  export   public/characters/zip-v3.glb + zip-v3.json

The encoding of the fields for the living patterns is written in README.md beside this script.
"""
import bpy, bmesh, math, os, sys, json
import numpy as np
from mathutils import Vector, Matrix, Quaternion, kdtree

G = globals()
UPTO = G.get("UPTO", "all")
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
for a in argv:
    if "=" in a:
        k, v = a.split("=", 1); G[k] = v
STAGES = ["body", "paint", "parts", "rig", "head", "export"]
def want(stage):
    return UPTO == "all" or STAGES.index(stage) <= STAGES.index(UPTO)

HERE = os.path.dirname(os.path.abspath(G.get("__file__", r"E:/Projects/VibeLearn/experiments/bellweather-arcade/authoring/characters/zip-v3/build_zip_v3.py")))
GAME = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
RAW = os.path.join(GAME, "authoring", "characters", "ai", "zip-v3", "zip-v3-hy3d-studio-20261220.glb")
OUT = G.get("OUT", os.path.join(GAME, "public", "characters", "zip-v3.glb"))
SHOTS = G.get("SHOTS")

PAINTED = {"brow": {}, "ring": None, "mouth": []}     # features read off the paint or the sculpt
SKULL_TOP = 1.55          # metres to the top of his skull (crown locks not counted): ~0.9 of a townsperson
TEX = int(G.get("TEX", 2048))


def log(*a):
    print("[zip-v3]", *a)


# ============================================================================ body
def clear():
    for o in list(bpy.data.objects):
        if o.name.startswith("Zip") or o.name.startswith("mesh_rep"):
            bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.armatures, bpy.data.lights, bpy.data.actions):
        for d in list(coll):
            if d.users == 0:
                coll.remove(d)


def import_raw():
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=RAW)
    new = [o for o in bpy.data.objects if o not in before]
    body = next(o for o in new if o.type == "MESH")
    for o in new:
        if o is not body:
            bpy.data.objects.remove(o, do_unlink=True)
    body.parent = None
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); bpy.context.view_layer.objects.active = body
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    body.name = "ZipBody"; body.data.name = "ZipBody"
    bm = bmesh.new(); bm.from_mesh(body.data)        # the file splits points at UV seams: weld them (one closed skin)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(body.data); bm.free()
    if "custom_normal" in body.data.attributes:      # (the file's normals: stale once the mesh changes)
        body.data.attributes.remove(body.data.attributes["custom_normal"])
    mat = body.data.materials[0]; mat.name = "ZipRawPaint"
    for n in mat.node_tree.nodes:          # 4096 px as generated; the game's file carries TEX px
        if n.type == "TEX_IMAGE" and n.image and n.image.size[0] > TEX:
            n.image.scale(TEX, TEX)
    return body


def orient_scale(body):
    """front from -Y (as imported) to +Y; feet at z 0, middle at x 0, y 0; scaled so the skull top is SKULL_TOP"""
    me = body.data
    co = np.array([v.co[:] for v in me.vertices])
    M1 = Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Translation((-(co[:, 0].max() + co[:, 0].min()) / 2, 0, -co[:, 2].min()))
    me.transform(M1)
    # the skull top under the generated hair: eyes are at the head's middle, so skull top = eyes + (eyes - chin)
    co = np.array([v.co[:] for v in me.vertices])
    eyes_z, chin_z = 1.016, .935        # measured on the raw mesh (teal paint of the eyes; the chin on the middle line)
    raw_top = eyes_z + (eyes_z - chin_z) * 1.04
    s = SKULL_TOP / raw_top
    me.transform(Matrix.Scale(s, 4))
    co = np.array([v.co[:] for v in me.vertices])
    M3 = Matrix.Translation((0, -(co[:, 1].max() + co[:, 1].min()) / 2 + .0, 0))
    me.transform(M3)
    me.update()
    G["ORIENT"] = M3 @ Matrix.Scale(s, 4) @ M1        # the same move for the sculpt (same generation, same frame)
    log("scale", round(s, 4), "height with raw hair", round(co[:, 2].max(), 3))
    return s


def laplace(me, idx, it=6, k=.5, pin=None):
    """smooth the points `idx` toward their neighbours' mean (pin: points that never move)"""
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    sel = set(idx); pin = pin or set()
    nb = {i: [e.other_vert(bm.verts[i]).index for e in bm.verts[i].link_edges] for i in sel}
    co = {v.index: v.co.copy() for v in bm.verts}
    for _ in range(it):
        new = {}
        for i in sel:
            if i in pin or not nb[i]:
                continue
            m = sum((co[j] for j in nb[i]), Vector()) / len(nb[i])
            new[i] = co[i].lerp(m, k)
        co.update(new)
    for i in sel:
        me.vertices[i].co = co[i]
    bm.free(); me.update()


def on_skull(p):
    C, R = SKULL["c"], SKULL["r"]
    d = Vector(((p.x - C[0]) / R[0], (p.y - C[1]) / R[1], (p.z - C[2]) / R[2]))
    return Vector(C) + Vector((d.x * R[0], d.y * R[1], d.z * R[2])) / max(d.length, 1e-6)


FACE_OVAL = {"z": 1.395, "a": .075, "b": .085}     # his face seen from the front (x half width, z half height): skin


def scalp_cut(p):
    """the generated hair, scalp and ears: from just under the ears up, except his face (the front, inside the oval)"""
    return bool(hair_mask(np.array([[p.x, p.y, p.z]]))[0])


def skull_surface(p):
    """the new skull: the ellipsoid, turning in under the occiput to the neck behind the face"""
    C = SKULL["c"]
    q = on_skull(p)
    nz0, nz1 = C[2] - SKULL["occ"], SKULL["ear_z"] - SKULL["margin"]
    if q.z < nz0 and q.y < SKULL["face_y"] + SKULL["margin"]:
        k = min(1, (nz0 - q.z) / (nz0 - nz1)) ** 1.6
        ax = Vector((0, SKULL["neck"][0], q.z)); r = SKULL["neck"][1]
        d = q - ax; L = d.length
        q = ax + d * ((r + (L - r) * (1 - k)) / max(L, 1e-6))
    return q


def clean_skull(body):
    """The generator gave him human ears and a tall spiky crown of hair, all one skin with the head (sheet 49 drew
    the crown; the mesh fused it). Both go: the faces of the scalp, hair and ears are taken out, the opening (one clean
    loop: the welded raw mesh is one closed skin) is filled, subdivided to the body's density, laid on a skull surface
    and relaxed, and the rim round it blended. The new crown is its own pieces (parts). Returns the cap's indices."""
    me = body.data
    bm = bmesh.new(); bm.from_mesh(me)
    uvl = bm.loops.layers.uv.active
    fore = min((f for f in bm.faces if f.calc_center_median().y > .07), key=lambda f: (f.calc_center_median() - Vector((0, .1, 1.462))).length)
    cap_uv = fore.loops[0][uvl].uv.copy()
    kill = [f for f in bm.faces if sum(scalp_cut(v.co) for v in f.verts) >= 2]
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    # keep the one big piece (fragments of hair or ear left beside the face go)
    bm.verts.ensure_lookup_table()
    seen, comps = set(), []
    for v in bm.verts:
        if v in seen:
            continue
        st, comp = [v], []
        while st:
            x = st.pop()
            if x in seen:
                continue
            seen.add(x); comp.append(x); st += [e.other_vert(x) for e in x.link_edges]
        comps.append(comp)
    comps.sort(key=len)
    bmesh.ops.delete(bm, geom=[v for c in comps[:-1] for v in c], context="VERTS")
    bnd = [e for e in bm.edges if e.is_boundary]
    rim = {v for e in bnd for v in e.verts}
    # rim points sit on the skull where they stand outside it (the ragged cut is evened out)
    for v in rim:
        d = Vector(((v.co.x - SKULL["c"][0]) / SKULL["r"][0], (v.co.y - SKULL["c"][1]) / SKULL["r"][1], (v.co.z - SKULL["c"][2]) / SKULL["r"][2]))
        if d.length > 1:
            v.co = skull_surface(v.co)
    old = set(bm.faces)
    # the cap: the skull surface as a clean sphere grid, cut a little inside the opening, then bridged to its rim
    # (filling the opening and projecting the fill folded it onto the face)
    capv = set(bmesh.ops.create_uvsphere(bm, u_segments=SKULL["grid"][0], v_segments=SKULL["grid"][1], radius=1)["verts"])
    C, R = SKULL["c"], SKULL["r"]
    for v in capv:
        v.co = skull_surface(Vector((C[0] + v.co.x * R[0], C[1] + v.co.y * R[1], C[2] + v.co.z * R[2])))
    m = SKULL["inset"]
    inside = lambda p: p.z > SKULL["brow_z"] + m or (p.z > SKULL["ear_z"] + m and p.y < SKULL["face_y"] - m)
    sf = {f for v in capv for f in v.link_faces}
    bmesh.ops.delete(bm, geom=[f for f in sf if not all(inside(v.co) for v in f.verts)], context="FACES")
    capv = {v for v in capv if v.is_valid}
    bmesh.ops.delete(bm, geom=[v for v in capv if not v.link_faces], context="VERTS")
    capv = {v for v in capv if v.is_valid}
    inner = [e for e in bm.edges if e.is_boundary and e.verts[0] in capv]
    log("skull: rim", len(bnd), "edges, cap edge", len(inner))
    # (bridge_loops twisted the strip across the back of the head and left a hole there: the two loops are zipped by
    # hand instead. Seen from above both go once round the skull's axis, so each is ordered by its angle about it and
    # triangles are laid between them, always advancing the one that lags.)
    def ordered(edges):
        """the loop's points in walking order, the same way round for both loops (angle about the skull's axis
        rising), starting at the point nearest the back of the head; with each point's share of the loop's length"""
        adj = {}
        for e in edges:
            u, w = e.verts; adj.setdefault(u, []).append(w); adj.setdefault(w, []).append(u)
        start = min(adj, key=lambda v: (v.co - Vector((0, -1, SKULL["c"][2]))).length)
        seq, prev = [start], None
        while True:
            nx = [w for w in adj[seq[-1]] if w is not prev]
            if not nx or nx[0] is start:
                break
            prev = seq[-1]; seq.append(nx[0])
        ang = lambda v: math.atan2(v.co.x - SKULL["c"][0], v.co.y - SKULL["c"][1])
        k = max(1, len(seq) // 8)
        d = math.atan2(math.sin(ang(seq[k]) - ang(seq[0])), math.cos(ang(seq[k]) - ang(seq[0])))
        if d < 0:
            seq = [seq[0]] + seq[1:][::-1]
        L = [0.0]
        for u, w in zip(seq, seq[1:] + seq[:1]):
            L.append(L[-1] + (w.co - u.co).length)
        return seq, [x / L[-1] for x in L]
    A, ta = ordered(bnd); B, tb = ordered(inner)
    nA, nB = len(A), len(B)
    i = j = 0; made = 0
    while i < nA or j < nB:
        a0, a1, b0, b1 = A[i % nA], A[(i + 1) % nA], B[j % nB], B[(j + 1) % nB]
        if j >= nB or (i < nA and ta[i + 1] <= tb[j + 1]):
            try:
                bm.faces.new((a0, a1, b0)); made += 1
            except ValueError:
                pass
            i += 1
        else:
            try:
                bm.faces.new((a0, b1, b0)); made += 1
            except ValueError:
                pass
            j += 1
    cap = [f for f in bm.faces if f not in old]
    log("skull: zipped", made, "triangles between the rim and the cap")
    # relax the cap's edge rows on the skull (rim pinned)
    edge_rows = set(capv)
    for _ in range(25):
        new = {}
        for v in edge_rows:
            nb = [e.other_vert(v).co for e in v.link_edges]
            new[v] = skull_surface(v.co.lerp(sum(nb, Vector()) / len(nb), .5))
        for v, c in new.items():
            v.co = c
    # blend: the rim and two rings of the old skin round it relax a little toward their neighbours
    band = {v for v in rim if v.is_valid}
    for _ in range(3):
        band |= {e.other_vert(v) for v in list(band) for e in v.link_edges}
    band = {v for v in band if v.co.z > SKULL["ear_z"] - .03}
    for _ in range(10):
        new = {}
        for v in band:
            nb = [e.other_vert(v).co for e in v.link_edges]
            new[v] = v.co.lerp(sum(nb, Vector()) / len(nb), .35)
        for v, c in new.items():
            v.co = c
    for f in cap:
        f.smooth = True
        for l in f.loops:
            l[uvl].uv = cap_uv
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))     # (one closed skin again: outward is well defined)
    bm.normal_update()
    bm.verts.index_update()
    capi = {v.index for v in capv}
    bm.to_mesh(me); bm.free(); me.update()
    log("skull: removed", len(kill), "faces; cap of", len(cap), "faces;", len(comps) - 1, "fragments dropped")
    return capi


# the skull in the scaled frame (metres; front +Y); fitted to the raw face (eyes at the head's middle) and the back of
# the head of sheet 49
SKULL = {"c": (0, .002, 1.437), "r": (.073, .094, .113), "brow_z": 1.468, "ear_z": 1.372, "face_y": .028, "margin": .012, "inset": .012, "grid": (40, 28),
         "occ": .035, "neck": (.012, .05), "temple_x": .062}


def studio():
    """a plain grey world and a key, fill and rim for looking at him (not exported)"""
    sc = bpy.context.scene
    w = bpy.data.worlds.get("ZipStudio") or bpy.data.worlds.new("ZipStudio")
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (.32, .33, .36, 1); bg.inputs[1].default_value = .9
    sc.world = w
    for name, kind, rot, power, col in (("ZipKey", "SUN", (50, 0, 150), 3.2, (1, .96, .9)), ("ZipFill", "SUN", (70, 0, -40), 1.0, (.8, .88, 1)),
                                        ("ZipRim", "SUN", (60, 0, 20), 2.0, (.9, .95, 1))):
        L = bpy.data.lights.new(name, kind); L.energy = power; L.color = col
        ob = bpy.data.objects.new(name, L); sc.collection.objects.link(ob)
        ob.rotation_euler = [math.radians(a) for a in rot]


def densify(body, region, levels, smooth_ref=2):
    """the generator's face is coarse (the mouth is three triangles): the faces inside `region(p)` are split `levels`
    times and laid back on a smoothed copy of the original surface, so the face keeps its form and gains the points
    its acting needs. UVs follow the split (the paint stays where it was)."""
    from mathutils.bvhtree import BVHTree
    me = body.data
    ref = bmesh.new(); ref.from_mesh(me)
    for _ in range(smooth_ref):                 # a smoothed reference: Catmull-Clark-like rounding of the facets
        bmesh.ops.subdivide_edges(ref, edges=ref.edges[:], cuts=1, use_grid_fill=True, smooth=1.0)
    ref.verts.ensure_lookup_table()
    tree = BVHTree.FromBMesh(ref)
    bm = bmesh.new(); bm.from_mesh(me)
    for _ in range(levels):
        faces = [f for f in bm.faces if all(region(v.co) for v in f.verts)]
        edges = list({e for f in faces for e in f.edges})
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True, smooth=0)
        # (subdividing only some faces leaves ngons at the border: triangulate them)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    moved = 0
    for v in bm.verts:
        if region(v.co):
            loc, nrm, i, d = tree.find_nearest(v.co)
            if loc is not None:
                v.co = loc; moved += 1
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    bm.to_mesh(me); bm.free(); ref.free(); me.update()
    log("densified:", moved, "points laid on the smoothed face;", len(me.polygons), "triangles in all")


def face_region(p):
    return p.z > 1.315 and p.z < 1.50 and p.y > .035


def foot_region(p):
    return p.z < .09


def hand_region(p):
    """the fingers and knuckles (A pose): more points where they bend"""
    return abs(p.x) > .31 and p.z < .78


def mouth_eyes_region(p):
    eye = any(((p.x - sx * .045) ** 2 + ((p.z - 1.432) * 1.4) ** 2) ** .5 < .034 for sx in (-1, 1))
    mouth = abs(p.x) < .042 and 1.335 < p.z < 1.385
    return p.y > .05 and (eye or mouth)


def base_image(body):
    mat = body.data.materials[0]
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    return bsdf.inputs["Base Color"].links[0].from_node.image


def texel_map(body, want=None):
    """every texel of the colour picture that the mesh covers: (rows, cols, xyz on him, normal), through each triangle
    (barycentric). `want(tri_points)` limits the triangles."""
    me = body.data
    img = base_image(body); W, H = img.size
    me.calc_loop_triangles()
    uvl = me.uv_layers.active.data
    R, Cc, P, N = [], [], [], []
    for t in me.loop_triangles:
        co = [me.vertices[i].co for i in t.vertices]
        if want and not want(co):
            continue
        uv = np.array([[uvl[l].uv.x * W, uvl[l].uv.y * H] for l in t.loops])
        lo = np.floor(uv.min(0)).astype(int); hi = np.ceil(uv.max(0)).astype(int)
        if (hi - lo).max() > W // 2:
            continue
        gx, gy = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
        d = (uv[1, 1] - uv[2, 1]) * (uv[0, 0] - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (uv[0, 1] - uv[2, 1])
        if abs(d) < 1e-9:
            continue
        a = ((uv[1, 1] - uv[2, 1]) * (gx + .5 - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (gy + .5 - uv[2, 1])) / d
        b = ((uv[2, 1] - uv[0, 1]) * (gx + .5 - uv[2, 0]) + (uv[0, 0] - uv[2, 0]) * (gy + .5 - uv[2, 1])) / d
        c = 1 - a - b
        ins = (a >= -.03) & (b >= -.03) & (c >= -.03)
        if not ins.any():
            continue
        a, b, c = a[ins], b[ins], c[ins]
        pts = np.outer(a, co[0]) + np.outer(b, co[1]) + np.outer(c, co[2])
        R.append(gy[ins] % H); Cc.append(gx[ins] % W); P.append(pts); N.append(np.repeat([t.normal[:]], len(a), 0))
    return np.concatenate(R), np.concatenate(Cc), np.concatenate(P), np.concatenate(N)


def read_pixels(img):
    W, H = img.size
    px = np.empty(W * H * 4, dtype=np.float32); img.pixels.foreach_get(px)
    return px.reshape(H, W, 4)


# ============================================================================ face: eyes (holes, lids, balls)
# measured on the generator's paint (teal iris and white, 20 Dec): each eye's opening spans x .027 … .063, z 1.420 …
# 1.440, the skin over its middle at y ~.064. EYE: centre of the opening, half-width, half-height (upper, lower), the
# eyeball's radius and how far its front sits behind the opening's skin.
EYE = {"x": .045, "z": 1.4302, "hw": .0182, "hu": .0104, "hl": .0088, "tilt": .0015, "r": .0176, "behind": .0008}


def eye_open(side, x, z):
    """the almond of one eye in front view: <0 inside. A higher arch above, a flatter curve below, the outer corner a
    touch up (tilt)."""
    E = EYE
    u = (x - side * E["x"]) / E["hw"] * side          # -1 inner corner … +1 outer corner
    if abs(u) >= 1:
        return 1
    zc = E["z"] + E["tilt"] * u
    h = E["hu"] if z > zc else E["hl"]
    if EYE_PROF:          # the sculpt's own outline
        prof = float(np.interp(u, EYE_PROF["u"], EYE_PROF["top" if z > zc else "bot"], left=0, right=0))
    else:
        prof = (1 - u * u) ** (.85 if z > zc else 1.0)
    return abs(z - zc) / h - prof


def eye_centre(side):
    E = EYE
    return Vector((side * E["x"], SKIN_Y_EYE - E["behind"] - E["r"], E["z"]))


SKIN_Y_EYE = .0645
RIM_UV = {}
EYE_PROF = {}


def eye_holes(body):
    """open his eyes: the painted eyes' faces go, and each opening's edge is turned inward onto the eyeball as a lid
    rim (so no gap shows from the side). Returns {side: [rim vertex indices]} (outer edge, inner edge)."""
    me = body.data
    # two UVs for the rims, read off the paint before the eyes go: the darkest texel of the upper lash line, and the
    # skin a centimetre under the eye
    R, Cc, P, N = texel_map(body, lambda co: min(c.z for c in co) > 1.40 and max(c.y for c in co) > .045 and max(c.z for c in co) < 1.46)
    img = base_image(body); W, H = img.size; px = read_pixels(img); col = px[R, Cc, :3]
    lash = (np.abs(np.abs(P[:, 0]) - EYE["x"]) < .01) & (P[:, 2] > EYE["z"] + .006) & (P[:, 2] < EYE["z"] + .013)
    i = np.flatnonzero(lash)[np.argmin(col[lash].sum(1))]
    skin = (np.abs(np.abs(P[:, 0]) - EYE["x"]) < .006) & (np.abs(P[:, 2] - (EYE["z"] - .02)) < .003)
    j = np.flatnonzero(skin)[np.argsort(col[skin].sum(1))[len(np.flatnonzero(skin)) // 2]]
    RIM_UV["lash"] = ((Cc[i] + .5) / W, (R[i] + .5) / H); RIM_UV["skin"] = ((Cc[j] + .5) / W, (R[j] + .5) / H)
    if G.get("SWATCH"):         # flat colours of the atlas (the paint round the eyes is repainted later)
        RIM_UV["lash"] = G["SWATCH"]["lash"][:2]; RIM_UV["skin"] = G["SWATCH"]["skin"][:2]
    bm = bmesh.new(); bm.from_mesh(me)
    kill = []
    for f in bm.faces:
        c = f.calc_center_median()
        if c.y > .045 and c.z > 1.40 and c.z < 1.46:
            side = 1 if c.x > 0 else -1
            if eye_open(side, c.x, c.z) < 0:
                kill.append(f)
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    rims = {}
    for side in (-1, 1):
        bnd = [e for e in bm.edges if e.is_boundary and all(abs(v.co.x - side * EYE["x"]) < .03 and abs(v.co.z - EYE["z"]) < .02 for v in e.verts)]
        outer = {v for e in bnd for v in e.verts}
        # the edge laid on the almond exactly (the cut follows faces; the paint's lash line follows the almond)
        c = eye_centre(side)
        for v in outer:
            u = (v.co.x - side * EYE["x"]) / EYE["hw"]
            ang = math.atan2((v.co.z - EYE["z"]), u * EYE["hw"])
            # walk the point along its ray from the opening's middle to the almond's edge
            lo, hi = 0.0, 2.0
            dx, dz = v.co.x - side * EYE["x"], v.co.z - EYE["z"]
            for _ in range(30):
                m = (lo + hi) / 2
                if eye_open(side, side * EYE["x"] + dx * m, EYE["z"] + dz * m) < 0:
                    lo = m
                else:
                    hi = m
            v.co.x = side * EYE["x"] + dx * lo; v.co.z = EYE["z"] + dz * lo
        ext = bmesh.ops.extrude_edge_only(bm, edges=bnd)
        inner = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]
        for v in inner:          # onto the eyeball, a hair outside it, and a little in toward the eye's middle
            d = v.co - c
            v.co = c + d.normalized() * (EYE["r"] + .0004)
        # the rim's paint: the upper lid's edge takes the lash line's dark, the lower the skin under the eye
        uvl = bm.loops.layers.uv.active
        for f in [g for g in ext["geom"] if isinstance(g, bmesh.types.BMFace)]:
            up = f.calc_center_median().z > EYE["z"] + EYE["tilt"] * ((f.calc_center_median().x - side * EYE["x"]) / EYE["hw"] * side)
            for l in f.loops:
                l[uvl].uv = RIM_UV["lash" if up else "skin"]
        rims[side] = ([v for v in outer], inner)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.verts.index_update()
    out = {s: ([v.index for v in o], [v.index for v in i]) for s, (o, i) in rims.items()}
    bm.to_mesh(me); bm.free(); me.update()
    log("eyes opened:", len(kill), "faces; rims", {s: len(o) for s, (o, i) in out.items()})
    return out



# ---------------------------------------------------------------------------- the sculpt (high) and its pieces
# The generation's full sculpt (1.5M triangles, no UVs, the same frame as the raw model) gives every form: the body is
# laid onto it and its detail baked into a normal map; its hair becomes the crown (tamed toward sheet 48 version 1).
SCULPT = os.path.join(GAME, "authoring", "characters", "ai", "zip-v3", "zip-v3-hy3d-geometry-1500k-20261220.fbx")
CROWN_TAME = {"D": .045, "sweep": .45, "lift": .25}     # spikes: soft limit (m) of how far they stand off the skull; sweep back


def mesh_co(me):
    co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get("co", co)
    return co.reshape(-1, 3).astype(np.float64)


def sculpt_load():
    """the sculpt as 'SculptSrc' (kept between runs: importing takes a few seconds), moved as the raw model was"""
    src = bpy.data.objects.get("SculptSrc")
    if src is None:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=SCULPT)
        src = next(o for o in bpy.data.objects if o not in before and o.type == "MESH")
        bpy.ops.object.select_all(action="DESELECT"); src.select_set(True); bpy.context.view_layer.objects.active = src
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        src.data.transform(G["ORIENT"]); src.data.update()
        src.name = src.data.name = "SculptSrc"
    src.hide_set(True); src.hide_render = True
    return src


def hair_mask(c):
    """the sculpt's hair (and the scalp under it): above the brows, behind the face from the ears up, and the locks that
    hang beside the face"""
    x, y, z = c[:, 0], c[:, 1], c[:, 2]
    F = FACE_OVAL
    face = (y > SKULL["face_y"]) & ((x / F["a"]) ** 2 + ((z - F["z"]) / F["b"]) ** 2 < 1)
    return (z > SKULL["ear_z"]) & ~face


def split_copy(src, name, keep_mask_fn):
    me = src.data.copy(); me.name = name
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    n = len(me.polygons)
    cen = np.empty(n * 3, dtype=np.float32); me.polygons.foreach_get("center", cen); cen = cen.reshape(-1, 3)
    drop = ~keep_mask_fn(cen)
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.flatnonzero(drop)], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bm.to_mesh(me); bm.free(); me.update()
    ob.hide_render = True
    return ob


def tame(co):
    """the crown toward sheet 48 v1: every point's height off the skull is softly limited (long spikes come down to
    short locks) and its direction swept back and a little up, more the further it stands out"""
    C = np.array(SKULL["c"]); R = np.array(SKULL["r"])
    d = co - C
    u = d / np.linalg.norm(d, axis=1)[:, None]
    re = 1 / np.sqrt(((u / R) ** 2).sum(1))                 # the ellipsoid's radius along each direction
    h = np.linalg.norm(d, axis=1) - re                        # height off it
    D = CROWN_TAME["D"]
    h2 = np.where(h > 0, D * np.tanh(np.maximum(h, 0) / D), h)
    k = np.clip(h2 / D, 0, 1) ** 1.5
    back = np.array([0, -1, CROWN_TAME["lift"]]); back /= np.linalg.norm(back)
    u2 = u + (back * CROWN_TAME["sweep"])[None, :] * k[:, None] * (1 - np.clip(-u[:, 1], 0, 1))[:, None]
    u2 /= np.linalg.norm(u2, axis=1)[:, None]
    re2 = 1 / np.sqrt(((u2 / R) ** 2).sum(1))
    return C + u2 * (re2 + h2)[:, None], h2


def crown_high(src):
    """SculptCrown: the sculpt's hair, tamed"""
    old = bpy.data.objects.get("SculptCrown")
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    cr = split_copy(src, "SculptCrown", hair_mask)
    co = mesh_co(cr.data)
    t, h = tame(co)
    cr.data.vertices.foreach_set("co", t.astype(np.float32).ravel()); cr.data.update()
    G["CROWN_H"] = float(np.percentile(h, 99.5))
    log("crown (high): %d triangles, tallest lock %.3f m off the skull after taming" % (len(cr.data.polygons), G["CROWN_H"]))
    return cr


def body_high(src):
    ob = bpy.data.objects.get("SculptBody")
    if ob is None:
        ob = split_copy(src, "SculptBody", lambda c: ~hair_mask(c))
    ob.hide_set(True)
    return ob


def crown_low(high, tris=7000):
    """the game's crown: the tamed sculpt decimated (it keeps its open edge at the hairline: the body's skull lies under it)"""
    me = high.data.copy(); me.name = "ZipCrown"
    ob = bpy.data.objects.new("ZipCrown", me); bpy.context.scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new("dec", "DECIMATE"); m.ratio = tris / max(1, len(me.polygons)); m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=m.name)
    ob.hide_render = False
    log("crown (low):", len(ob.data.polygons), "faces")
    return ob


def project_body(body, high):
    """lay the game mesh on the sculpt: each point moves along its normal (either way, at most 1.5 cm) to the sculpt's
    surface. The skull cap (hidden under the crown) stays."""
    vg = body.vertex_groups.new(name="_proj")
    co = mesh_co(body.data)
    vg.add([int(i) for i in np.flatnonzero(~hair_mask(co))], 1.0, "REPLACE")
    m = body.modifiers.new("proj", "SHRINKWRAP"); m.target = high; m.wrap_method = "NEAREST_SURFACEPOINT"
    m.vertex_group = "_proj"
    bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); bpy.context.view_layer.objects.active = body
    before = mesh_co(body.data)
    bpy.ops.object.modifier_apply(modifier=m.name)
    after = mesh_co(body.data)
    if body.vertex_groups.get("_proj"):
        body.vertex_groups.remove(body.vertex_groups["_proj"])
    mv = np.linalg.norm(after - before, axis=1)
    log("projected on the sculpt: median move %.4f m, 99%% %.4f, %d points moved" % (np.median(mv), np.percentile(mv, 99), int((mv > 1e-5).sum())))


def measure_face(high):
    """the sculpt's eyes and mouth, read off a depth map of its face (rays from the front, 0.5 mm apart): each eye's
    opening (the socket's edge) as the almond's middle, half width and heights; the mouth's crease line"""
    from mathutils.bvhtree import BVHTree
    T = BVHTree.FromObject(high, bpy.context.evaluated_depsgraph_get())
    step = .0005
    xs = np.arange(-.08, .0801, step); zs = np.arange(1.33, 1.49, step)
    D = np.full((len(zs), len(xs)), np.nan)
    for i, z in enumerate(zs):
        for j, x in enumerate(xs):
            h = T.ray_cast(Vector((x, .5, z)), Vector((0, -1, 0)))
            if h[0]:
                D[i, j] = h[0].y
    G["FACE_DEPTH"] = (xs, zs, D)
    res = {}
    for sd in (-1, 1):
        # the socket: from a point in the eye, every point within 4 mm of its floor's depth (a flood fill)
        j0 = np.argmin(np.abs(xs - sd * EYE["x"])); i0 = np.argmin(np.abs(zs - EYE["z"]))
        # the floor is a tilted plane: fit it on a small patch round the middle
        pi_, pj = np.meshgrid(np.arange(i0 - 6, i0 + 7), np.arange(j0 - 10, j0 + 11), indexing="ij")
        A = np.c_[xs[pj].ravel(), zs[pi_].ravel(), np.ones(pi_.size)]
        coef = np.linalg.lstsq(A, D[pi_, pj].ravel(), rcond=None)[0]
        plane = lambda i, j: coef[0] * xs[j] + coef[1] * zs[i] + coef[2]
        seen = np.zeros(D.shape, bool); st = [(i0, j0)]; seen[i0, j0] = True; pts = []
        while st:
            i, j = st.pop(); pts.append((i, j))
            for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if (0 <= a < len(zs) and 0 <= b < len(xs) and not seen[a, b] and not np.isnan(D[a, b]) and D[a, b] < plane(a, b) + .0012
                        and abs(xs[b] - sd * .045) < .021 and abs(zs[a] - 1.431) < .02):
                    seen[a, b] = True; st.append((a, b))
        pts = np.array(pts)
        X = xs[pts[:, 1]]; Z = zs[pts[:, 0]]
        x0, x1 = X.min(), X.max()
        cx = (x0 + x1) / 2; hw = (x1 - x0) / 2
        mid = np.abs(X - cx) < hw * .25
        top, bot = Z[mid].max(), Z[mid].min()
        cz = (top + bot) / 2
        # the corners' heights: the tilt (the outer corner a touch up or down)
        outer = np.abs(X - (cx + sd * hw * .85)) < hw * .1; inner = np.abs(X - (cx - sd * hw * .85)) < hw * .1
        tilt = (Z[outer].mean() - Z[inner].mean()) / 2 if outer.any() and inner.any() else 0
        # the outline itself: top and bottom (relative to the middle, in units of hu/hl) across u = -1 inner .. 1 outer
        us = np.linspace(-.98, .98, 25); tp, bt = [], []
        for u in us:
            m = np.abs((X - cx) * sd / hw - u) < .045
            tp.append((Z[m].max() - cz) / (top - cz) if m.any() else 0); bt.append((cz - Z[m].min()) / (cz - bot) if m.any() else 0)
        res[sd] = dict(x=abs(cx), z=cz, hw=hw, hu=top - cz, hl=cz - bot, tilt=tilt, floor=float(plane(i0, j0)), n=len(pts),
                       prof=(us, np.clip(tp, 0, 1.05), np.clip(bt, 0, 1.05)))
    a, b = res[-1], res[1]
    for k in ("x", "z", "hw", "hu", "hl", "tilt"):
        EYE[k] = round((a[k] + b[k]) / 2, 5)
    G["EYE_FLOOR"] = (a["floor"] + b["floor"]) / 2
    EYE_PROF["u"] = a["prof"][0]; EYE_PROF["top"] = (a["prof"][1] + b["prof"][1]) / 2; EYE_PROF["bot"] = (a["prof"][2] + b["prof"][2]) / 2
    # the mouth: per column, the deepest crease (depth minus its 7 mm mean) under the nose
    from numpy.lib.stride_tricks import sliding_window_view
    k = 14
    Pd = np.pad(np.nan_to_num(D, nan=np.nanmin(D)), k, mode="edge")
    Hp = D - sliding_window_view(Pd, (2 * k + 1, 2 * k + 1)).mean((-1, -2))
    line = []
    for x in np.arange(-.04, .0401, .002):
        j = np.argmin(np.abs(xs - x))
        band = (zs > 1.352) & (zs < (1.377 if abs(x) < .016 else 1.385))
        col = Hp[band, j]; i = np.argmin(col)
        line.append((float(x), float(D[band][i, j]), float(zs[band][i]), float(-col[i])))
    PAINTED["mouth"] = line
    log("sculpt face: eyes", {k: round(v, 4) for k, v in EYE.items()}, "floor y %.4f" % G["EYE_FLOOR"],
        "; mouth", [(round(x, 3), round(z, 4)) for x, y, z, c in line[::4]])
    return res



def body_low(high, tris=20000):
    """the game's body: the sculpt (hair taken off) decimated evenly, its face (the front of the head) split once more
    and laid back on the sculpt, so the face keeps the sculpt's proportions in close shots"""
    me = high.data.copy(); me.name = "ZipBody"
    ob = bpy.data.objects.new("ZipBody", me); bpy.context.scene.collection.objects.link(ob)
    ob.hide_render = False
    bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new("dec", "DECIMATE"); m.ratio = tris / len(me.polygons); m.use_symmetry = True; m.symmetry_axis = "X"
    bpy.ops.object.modifier_apply(modifier=m.name)
    bm = bmesh.new(); bm.from_mesh(me)
    fe = [f for f in bm.faces if (lambda c: c.z > 1.33 and c.y > .02)(f.calc_center_median())]
    bmesh.ops.subdivide_edges(bm, edges=list({e for f in fe for e in f.edges}), cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bm.to_mesh(me); bm.free()
    sw = ob.modifiers.new("sw", "SHRINKWRAP"); sw.target = high; sw.wrap_method = "NEAREST_SURFACEPOINT"
    bpy.ops.object.modifier_apply(modifier=sw.name)
    me.uv_layers.new(name="UVMap")
    log("body (low): %d triangles from the sculpt's %d" % (len(me.polygons), len(high.data.polygons)))
    return ob


def atlas_material():
    """one material for body, crown and brows: colour and normal pictures (2048), a soft pearl (a little coat and sheen)"""
    mat = bpy.data.materials.new("ZipBody"); mat.use_nodes = True
    nt = mat.node_tree; bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    col = bpy.data.images.new("ZipPaint", TEX, TEX, alpha=False); col.generated_color = (.8, .8, .82, 1)
    nrm = bpy.data.images.new("ZipNormal", TEX, TEX, alpha=False, is_data=True); nrm.generated_color = (.5, .5, 1, 1)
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
    if "Sheen Tint" in bsdf.inputs:
        bsdf.inputs["Sheen Tint"].default_value = (1, .95, .9, 1)
    G["ATLAS"] = {"mat": mat, "col": col, "nrm": nrm, "tc": tc, "tn": tn}
    return mat


def unwrap(objs):
    """one UV layout for all the pieces that share the atlas (smart projection, packed together)"""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.003, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")


def bake(target, sources, kind, image_node, clear):
    sc = bpy.context.scene
    try:
        sc.render.engine = "CYCLES"
    except TypeError:
        pass
    sc.cycles.device = "CPU"; sc.cycles.samples = 1
    mat = target.data.materials[0]
    mat.node_tree.nodes.active = image_node
    bpy.ops.object.select_all(action="DESELECT")
    for s_ in sources:
        s_.hide_set(False); s_.hide_render = False; s_.select_set(True)
    target.select_set(True); bpy.context.view_layer.objects.active = target
    kw = dict(type=kind, use_selected_to_active=True, cage_extrusion=.006, max_ray_distance=.03, margin=6, use_clear=clear,
              target="IMAGE_TEXTURES")
    if kind == "DIFFUSE":
        kw["pass_filter"] = {"COLOR"}
    import time; t = time.time()
    bpy.ops.object.bake(**kw)
    for s_ in sources:
        s_.hide_set(True); s_.hide_render = True
    log("baked", kind, "onto", target.name, "from", [x.name for x in sources], "in %.1f s" % (time.time() - t))


def build_body():
    clear()
    studio()
    raw = import_raw()
    orient_scale(raw)
    raw.name = "ZipRawPaint"; raw.hide_set(True); raw.hide_render = True
    src = sculpt_load()
    high = body_high(src)
    measure_face(src)
    global SKIN_Y_EYE
    SKIN_Y_EYE = G["EYE_FLOOR"]; EYE["behind"] = -.0015; EYE["r"] = round(max(.021, EYE["hw"] + .0025), 4)
    body = body_low(high)
    capi = clean_skull(body)
    G["CROWN_HIGH"] = crown_high(src)
    G["CROWN_HIGH"].hide_set(True)
    under_crown(body, capi, G["CROWN_HIGH"])
    crown = crown_low(G["CROWN_HIGH"])
    mat = atlas_material()
    for o in (body, crown):
        o.data.materials.clear(); o.data.materials.append(mat)
        if not o.data.uv_layers:
            o.data.uv_layers.new(name="UVMap")
    unwrap([body, crown])
    A = G["ATLAS"]
    bake(body, [raw], "DIFFUSE", A["tc"], True)
    bake(body, [high], "NORMAL", A["tn"], True)
    bake(crown, [G["CROWN_HIGH"]], "NORMAL", A["tn"], False)
    for im in (A["col"], A["nrm"]):
        im.pack()
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):        # (back from the bakes: looks and stills use EEVEE)
        try:
            bpy.context.scene.render.engine = eng; break
        except TypeError:
            pass
    find_swatches([body, crown])
    G["EYE_RIMS"] = eye_holes(body)
    for o in (body, crown):
        for p in o.data.polygons:
            p.use_smooth = True
    return body


def under_crown(body, capi, crown):
    """the skull's cap (it only closes the skin under the crown) is laid 4 mm inside the crown's inner surface"""
    from mathutils.bvhtree import BVHTree
    T = BVHTree.FromObject(crown, bpy.context.evaluated_depsgraph_get())
    C = Vector(SKULL["c"]); n = 0
    for i in capi:
        v = body.data.vertices[i]; d = (v.co - C)
        h = T.ray_cast(C, d.normalized(), .3)
        if h[0] is not None:
            v.co = C + d.normalized() * min(d.length, (h[0] - C).length - .004); n += 1
        else:
            v.co = C + d * .95
    body.data.update()
    log("cap laid under the crown:", n, "of", len(capi), "points")


# ============================================================================ joints (measured on his own mesh)
def measure_joints(body):
    """his joints where his own mesh bends (method of build_zip_hero.py: level cuts split into arm, body, arm and leg,
    leg outlines; neck, wrists and ankles are where the outline is thinnest, elbows where the arm's centre line bends,
    knees half-way; hips, spine and chest are shares of the way from the legs' top to the shoulders). Blender frame,
    front +Y. Returns {name: Vector} and a few heights."""
    me = body.data
    me.calc_loop_triangles()
    TRI = [[me.vertices[i].co.copy() for i in t.vertices] for t in me.loop_triangles]
    TRI.sort(key=lambda t: min(p.z for p in t))
    H = SKULL_TOP
    top = max(v.co.z for v in me.vertices)

    def cut(z, gap=.03):
        pts = []
        for t in TRI:
            if min(p.z for p in t) > z:
                break
            if max(p.z for p in t) < z:
                continue
            hit = []
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                if (a.z - z) * (b.z - z) < 0:
                    hit.append(a.lerp(b, (z - a.z) / (b.z - a.z)))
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
            res.append({"x0": c[0][0].x, "x1": c[-1][0].x, "cx": sum(p.x * l for p, l in c) / w, "cy": sum(p.y * l for p, l in c) / w, "z": z})
        return res

    STEP = .006 * H
    levels = [i * STEP for i in range(2, int(top / STEP))]
    CUTS = {z: cut(z) for z in levels}
    mid = lambda c: Vector((c["cx"], c["cy"], c["z"]))
    width = lambda c: c["x1"] - c["x0"]
    armL, armR, legL, legR, trunk = [], [], [], [], []
    for z in levels:
        cs = CUTS[z]
        if z > SKULL["c"][2]:
            continue
        inner = cs
        if len(cs) >= 3 and cs[0]["x1"] < -.02 * H and cs[-1]["x0"] > .02 * H:
            armL.append(cs[0]); armR.append(cs[-1]); inner = cs[1:-1]
        if len(inner) == 2 and inner[0]["cx"] < 0 < inner[1]["cx"]:
            legL.append(inner[0]); legR.append(inner[1])
        elif len(inner) == 1:
            trunk.append(inner[0])
    z_armpit = max(c["z"] for c in armL + armR); z_hand = min(c["z"] for c in armL + armR); z_crotch = max(c["z"] for c in legL)
    trunk = [c for c in trunk if c["z"] > z_crotch]

    def at_z(line, z):
        line = sorted(line, key=lambda c: c["z"])
        if z <= line[0]["z"]:
            return mid(line[0])
        for a, b in zip(line, line[1:]):
            if a["z"] <= z <= b["z"]:
                return mid(a).lerp(mid(b), (z - a["z"]) / max(1e-9, b["z"] - a["z"]))
        return mid(line[-1])

    def thinnest(line, z0, z1, tol=1.0):
        cand = [c for c in line if z0 <= c["z"] <= z1]
        w = width(min(cand, key=width)) * tol
        return min((c for c in cand if width(c) <= w), key=lambda c: c["z"])

    def bend(line, a, b):
        ab = (b - a).normalized(); best, far = None, 0
        for c in line:
            p = mid(c); t = (p - a).dot(ab)
            if t < .25 * (b - a).length or t > .75 * (b - a).length:
                continue
            d = (p - a - ab * t).length
            if d > far:
                best, far = p, d
        return best, far

    z_sh = z_armpit + .045 * H
    neck_c = thinnest(trunk, z_armpit + .02 * H, SKULL["c"][2] - .07)
    z_neck = neck_c["z"]
    trunk_at = lambda z: Vector((0, at_z(trunk, z).y, z))
    J = {}
    z_hips = z_crotch + .05 * H
    J["Hips"] = trunk_at(z_hips)
    J["Spine"] = trunk_at(z_hips + .40 * (z_sh - z_hips))
    J["Chest"] = trunk_at(z_hips + .72 * (z_sh - z_hips))
    J["Neck"] = trunk_at(z_neck - .035 * H)
    J["Head"] = trunk_at(z_neck + .01 * H)
    tips = {}
    for side, arm, leg in (("L", armL, legL), ("R", armR, legR)):
        sg = -1 if side == "L" else 1
        arm = sorted(arm, key=lambda c: -c["z"])
        upper = arm[:max(3, len(arm) // 3)]
        a0, a1 = mid(upper[0]), mid(upper[-1]); d = a0 - a1
        sh = a0 + d * ((z_sh - a0.z) / max(1e-6, d.z)) if d.z > 1e-6 else Vector((a0.x, a0.y, z_sh))
        sh.x = sg * max(abs(sh.x), .05 * H)
        tip = mid(arm[-1])
        wrist = mid(thinnest(arm, z_hand + .08 * (z_armpit - z_hand), z_hand + .5 * (z_armpit - z_hand), 1.12))
        el, far = bend([c for c in arm if c["z"] > wrist.z], sh, wrist)
        if el is None or far < .01 * H:
            el = at_z(arm, (sh.z + wrist.z) / 2)
        J["UpperArm" + side] = sh; J["LowerArm" + side] = el; J["Hand" + side] = wrist; tips["Hand" + side] = tip
        leg = sorted(leg, key=lambda c: -c["z"])
        hip = mid(leg[min(2, len(leg) - 1)]); hip.z = z_crotch + .02 * H
        ankle = mid(thinnest(leg, .035 * H, .2 * H, 1.12))
        knee = at_z(leg, (hip.z + ankle.z) / 2)
        J["UpperLeg" + side] = hip; J["LowerLeg" + side] = knee; J["Foot" + side] = ankle
    # (his left is -x in the game; here the front is +Y after the turn, so his left is +x: the names follow the
    # game's convention below, where the export turns him about again)
    log("joints:", {n: tuple(round(x, 3) for x in p) for n, p in J.items()})
    return J, tips, {"neck": z_neck, "crotch": z_crotch, "armpit": z_armpit}


# ============================================================================ paint
PEARL = np.array([.885, .89, .915])       # his surface (as painted, sRGB): a cool pearl, clearly a made material
JOINT = np.array([.70, .72, .79])         # the deeper pearl-grey where he bends
LUMW = np.array([.299, .587, .114])


def closing(a, n, mask=None):
    """grey closing of an H x W x 3 picture (widest light, then widest dark, n times each): dark marks narrower than
    about 2n texels go, broad dark stays"""
    c = a.copy()
    for op in (np.maximum, np.minimum):
        for _ in range(n):
            c[1:] = op(c[1:], c[:-1]); c[:-1] = op(c[:-1], c[1:])
            c[:, 1:] = op(c[:, 1:], c[:, :-1]); c[:, :-1] = op(c[:, :-1], c[:, 1:])
    return c


PEARL_LIGHT = np.array([.93, .87, .82])     # his surface where the light falls (as painted, sRGB): the sheets' warm pearl (sheet 49, sampled)
PEARL_SHADE = np.array([.69, .62, .58])     # ... and turning from it (sheet 49's shade side)
PLATE = np.array([.66, .59, .57])           # the inlaid diamond plates at elbows, knees and ankles: a little deeper than the shade
SWATCH_COL = {"lash": np.array([.16, .15, .20]), "skin": np.array([.88, .82, .78]), "brow": np.array([.36, .34, .40])}


def find_swatches(objs, n=3, size=10):
    """small empty squares of the atlas (no triangle covers them) for flat colours: lash rims, lid skin, brows"""
    img = base_image(objs[0]); W, H = img.size
    cov = np.zeros((H, W), bool)
    for o in objs:
        R, C, _, _ = texel_map(o)
        cov[R, C] = True
    # grow the cover by the bake margin
    for _ in range(8):
        cov[1:] |= cov[:-1]; cov[:-1] |= cov[1:]; cov[:, 1:] |= cov[:, :-1]; cov[:, :-1] |= cov[:, 1:]
    found = []
    for r in range(4, H - size - 4, size):
        for c in range(4, W - size - 4, size):
            if not cov[r:r + size, c:c + size].any():
                found.append((r, c)); cov[r - 4:r + size + 4, c - 4:c + size + 4] = True
                if len(found) == n:
                    break
        if len(found) == n:
            break
    G["SWATCH"] = {k: ((c + size / 2) / W, (r + size / 2) / H, r, c, size) for k, (r, c) in zip(("lash", "skin", "brow"), found)}
    log("swatches at", {k: v[2:4] for k, v in G["SWATCH"].items()})


def dilate(img, cov, n):
    """grow the painted texels into the empty ones round each island (n px), so mip levels and filtering never pull
    in the colour between islands (it showed as dashed dark lines along the seams)"""
    img = img.copy(); cov = cov.copy()
    for _ in range(n):
        acc = np.zeros_like(img); cnt = np.zeros(cov.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            c2 = np.roll(cov, (dy, dx), (0, 1)); i2 = np.roll(img, (dy, dx), (0, 1))
            acc += i2 * c2[..., None]; cnt += c2
        grow = ~cov & (cnt > 0)
        img[grow] = acc[grow] / cnt[grow][:, None]; cov |= grow
    return img


def repaint(body, J):
    """The generator's paint (baked onto the new layout from the raw model) is a warm skin with a dark hip line (it
    reads as a leotard), the inlaid diamond plates at the joints, scale cells, a painted chest ring, brows and eyes.
    Kept: its tones (the form's shading, the cells, the plates). Changed: every colour to the pearl (a cool light, a
    little warmth in the shade), the plates a clean deeper grey; the hip line, the teal, the painted brows, the lash
    smudges and the old lip line taken out (ring, eyes, brows and lips are pieces or cuts of their own). The crown is
    painted pearl, lighter at the tips."""
    img = base_image(body); W, H = img.size
    px = read_pixels(img); src = px[..., :3].copy()
    R, C, P, N = texel_map(body)
    rgb = src[R, C]; L = rgb @ LUMW
    ref = float(np.median(L))
    def pearl(l):
        t = np.clip((l / ref - .55) / .5, 0, 1.15)[:, None]
        return PEARL_SHADE + (PEARL_LIGHT - PEARL_SHADE) * t
    new = pearl(L)
    face = (P[:, 2] > 1.30) & (P[:, 1] > .0) & (P[:, 2] < 1.50)
    teal = (np.minimum(rgb[:, 1], rgb[:, 2]) - rgb[:, 0] > .07)
    # plates: dark, on the limbs, in broad shapes (a closing of the dark leaves the thin cell lines out)
    dark = (L < ref * .72) & ~face & (P[:, 2] < 1.15)
    clean = closing(src, 6); Lc = clean[R, C] @ LUMW
    plate = dark & (Lc < ref * .85)
    new[plate] = PLATE * np.clip(L[plate] / (ref * .6), .85, 1.1)[:, None]
    # the hip line: thin dark marks in the band from the crotch up over the hips, taken to the closed (light) tone
    hip = (P[:, 2] > .60) & (P[:, 2] < .92) & ~plate & ((Lc - L) > ref * .08)
    new[hip] = pearl(Lc[hip])
    # teal off (ring and painted eyes)
    new[teal] = pearl(np.full(int(teal.sum()), ref))
    # face: painted brows, lash smudges round the new eye openings, the old lip line: lifted to the pearl's light
    brow = (rgb.max(1) < .42) & (P[:, 2] > EYE["z"] + .014) & (P[:, 2] < EYE["z"] + .045) & (np.abs(P[:, 0]) > .008) & (np.abs(P[:, 0]) < .075) & (P[:, 1] > .035)
    near_eye = face & (np.abs(np.abs(P[:, 0]) - EYE["x"]) < EYE["hw"] + .012) & (np.abs(P[:, 2] - EYE["z"]) < EYE["hu"] + .012)
    lips = face & (np.abs(P[:, 0]) < .045) & (P[:, 2] > 1.345) & (P[:, 2] < 1.39)
    lift = face & (brow | near_eye | lips | (L < ref * .8))
    lift |= (P[:, 2] > 1.42) & (P[:, 1] > -.03) & (L < ref * .85)        # (the hair's dark edge along his hairline)
    new[lift] = pearl(np.maximum(Lc[lift], ref * .95))
    # the skull's cap under the crown (and the seam at the hairline): pearl
    cap = hair_mask(P)
    new[cap] = pearl(np.full(int(cap.sum()), ref * .92))
    out = src.copy(); out[R, C] = new
    # the crown: pearl, a shade deeper at the roots, lighter toward the tips
    cr = bpy.data.objects.get("ZipCrown")
    if cr:
        Rk, Ck, Pk, Nk = texel_map(cr)
        Cs = np.array(SKULL["c"]); Rs = np.array(SKULL["r"])
        d = Pk - Cs; u = d / np.linalg.norm(d, axis=1)[:, None]
        h = np.linalg.norm(d, axis=1) - 1 / np.sqrt(((u / Rs) ** 2).sum(1))
        t = np.clip(h / .03, 0, 1)
        out[Rk, Ck] = (PEARL_SHADE * .35 + PEARL_LIGHT * .65) * (1 - t[:, None]) + (PEARL_LIGHT * 1.02) * t[:, None]
    cov = np.zeros((H, W), bool); cov[R, C] = True
    if cr:
        cov[Rk, Ck] = True
    for k, (u_, v_, r, c, sz) in G.get("SWATCH", {}).items():
        out[r:r + sz, c:c + sz] = SWATCH_COL[k]; cov[r:r + sz, c:c + sz] = True
    out = dilate(out, cov, 12)
    # what the pieces need from the old paint: the brows' line and the chest ring
    for sd in (-1, 1):
        b = brow & (np.sign(P[:, 0]) == sd)
        xs = np.linspace(np.percentile(np.abs(P[b, 0]), 3), np.percentile(np.abs(P[b, 0]), 97), 9)
        line = []
        for x in xs:
            m = b & (np.abs(np.abs(P[:, 0]) - x) < .004)
            if m.sum() > 3:
                line.append((sd * x, float(np.median(P[m, 1])), float(np.median(P[m, 2])), float(np.percentile(P[m, 2], 90) - np.percentile(P[m, 2], 10))))
        PAINTED["brow"][sd] = line
    ring = ~face & teal & (P[:, 2] > 1.0)
    rc = P[ring].mean(0); rr = float(np.median(np.linalg.norm(P[ring] - rc, axis=1)))
    PAINTED["ring"] = (Vector(rc), rr, Vector(N[ring].mean(0)).normalized())
    G["CELL_TEX"] = (src @ LUMW - (clean @ LUMW)) # (cells: thin dark lines, the closing minus the paint; read by the fields)
    pic = np.concatenate([np.clip(out, 0, 1), np.ones((H, W, 1), np.float32)], axis=2)
    img.pixels.foreach_set(pic.astype(np.float32).ravel()); img.update(); img.pack()
    log("repainted:", len(R), "texels; plates", int(plate.sum()), "; hip line", int(hip.sum()), "; face lifted", int(lift.sum()),
        "; ring r %.4f at %s" % (rr, tuple(round(x, 3) for x in rc)))
    return img


# ============================================================================ parts
# the crown (sheet 48, version 1): short swept-back locks of his own pearl, faceted, the tips breaking into cells.
# Each lock: a root and a tip as directions from the skull's centre (x his right, y front, z up), its width, its
# thickness at the root, how far its tip lifts off the skull, and a twist (rad). Ten clumps, each two bones.
CROWN = [
    ((0, .88, .47), (0, -.30, .95), .080, .022, .026, 0),           # the fringe: up from the hairline and back over the top
    ((-.50, .75, .43), (-.40, -.40, .82), .072, .020, .022, -.25),
    ((.50, .75, .43), (.38, -.42, .82), .072, .020, .022, .25),
    ((-.88, .38, .28), (-.70, -.62, .35), .066, .018, .012, -.35),   # over the temples, where the ears were
    ((.88, .38, .28), (.70, -.62, .35), .066, .018, .012, .35),
    ((-.30, .40, .87), (-.42, -.88, .22), .074, .020, .030, -.2),    # the crown, tips flicking out at the back
    ((.30, .40, .87), (.40, -.88, .25), .074, .020, .030, .2),
    ((0, .10, .99), (0, -.97, .05), .078, .020, .028, 0),
    ((-.55, -.55, .25), (-.34, -.86, -.38), .066, .018, .016, -.15),  # the back, down to the nape
    ((.55, -.55, .25), (.34, -.86, -.38), .066, .018, .016, .15),
]


def skull_at(d):
    """the skull's surface in direction d (from its centre) and its outward normal there"""
    C, R = Vector(SKULL["c"]), SKULL["r"]
    d = Vector(d).normalized()
    p = skull_surface(C + Vector((d.x * R[0], d.y * R[1], d.z * R[2])) * 1.5)
    n = Vector(((p.x - C.x) / R[0] ** 2, (p.y - C.y) / R[1] ** 2, (p.z - C.z) / R[2] ** 2)).normalized()
    return p, n


def make_crown():
    """the ten locks, one mesh (faceted: flat shading). Vertex colour R: how far along its lock a point is (0 root …
    1 tip: the game breaks the tips into cells and lifts them); the lock's own number is in G (bones)."""
    bm = bmesh.new()
    col = bm.loops.layers.color.new("Color")
    info = []
    SEG = 11
    # the crown's mass: a shell over the skull (where his hair was), 5 mm proud, so the locks lie on hair and not on
    # a bald head; its edge at the hairline is tucked in toward the skin
    body = bpy.data.objects["ZipBody"]
    src = bmesh.new(); src.from_mesh(body.data); src.normal_update()
    hl = lambda c: c.z > SKULL["brow_z"] + .006 or (c.z > SKULL["ear_z"] + .012 and c.y < -.004) or (c.z > SKULL["ear_z"] + .045 and c.y < .02)
    keep = [f for f in src.faces if hl(f.calc_center_median())]
    vmap = {}
    for f in keep:
        for v in f.verts:
            if v not in vmap:
                inner = sum(1 for g in v.link_faces if g in keep) / len(v.link_faces)
                vmap[v] = bm.verts.new(v.co + v.normal * (.0055 * inner ** 2 + .0005))
    for f in keep:
        try:
            nf = bm.faces.new([vmap[v] for v in f.verts]); nf.smooth = False
        except ValueError:
            pass
    src.free()
    for v in vmap.values():
        for l in v.link_loops:
            l[col] = (0, 0, 0, 1)
    for k, (rd, td, w, th, lift, tw) in enumerate(CROWN):
        a, b = Vector(rd).normalized(), Vector(td).normalized()
        pts, nrms, wid, thick, us = [], [], [], [], []
        for i in range(SEG + 1):
            u = i / SEG
            d = a.slerp(b, u) if a.angle(b) > 1e-3 else a
            p, n = skull_at(d)
            off = th * .45 * (1 - u) + lift * u ** 2.2 - .003 * (1 - u) ** 4      # (root sunk in the skull)
            pts.append(p + n * off); nrms.append(n)
            wid.append(w * (math.sin(math.pi * min(1, .25 + .75 * u)) ** .7) * (1 - .15 * u) + .002)
            thick.append(th * (1 - u) ** .8 + .0012)
            us.append(u)
        # a twist: the normal turned about the lock's direction along its length
        tn = []
        for i, n in enumerate(nrms):
            t = (pts[min(SEG, i + 1)] - pts[max(0, i - 1)]).normalized()
            tn.append(Quaternion(t, tw * us[i]) @ n)
        rings, faces = ribbon(bm, pts, wid, tn, thick)
        for r, u in zip(rings, us):
            for v in r:
                for l in v.link_loops:
                    l[col] = (u, 0, 0, 1)
        for f in faces:
            f.smooth = False
        info.append({"root": pts[0].copy(), "mid": pts[SEG // 2].copy(), "tip": pts[-1].copy(), "verts": [[v for v in r] for r in rings]})
    bm.verts.index_update()
    G["CROWN_INFO"] = [{"root": i["root"], "mid": i["mid"], "tip": i["tip"], "verts": [[v.index for v in r] for r in i["verts"]]} for i in info]
    ob = obj_from_bm("ZipCrown", bm, new_mat("ZipCrown", tuple(PEARL ** 2.2), rough=.5))
    for p in ob.data.polygons:
        p.use_smooth = False
    return ob


def crown_locks(crown, k=8):
    """the crown's clumps, found on the tamed sculpt: the points standing off the skull grouped by direction (k-means
    on the sphere); each clump gets two bones (root to middle, middle to tip). Weights: the roots and the scalp go with
    the head, the rest along its clump's two bones by height. Colour R: height off the skull, 0 root .. 1 tip."""
    me = crown.data
    co = mesh_co(me)
    Cs = np.array(SKULL["c"]); Rs = np.array(SKULL["r"])
    d = co - Cs; u = d / np.linalg.norm(d, axis=1)[:, None]
    h = np.linalg.norm(d, axis=1) - 1 / np.sqrt(((u / Rs) ** 2).sum(1))
    hm = max(.01, float(np.percentile(h, 99)))
    hi = np.flatnonzero(h > .35 * hm)
    rng = np.random.default_rng(3)
    cen = [u[hi[rng.integers(len(hi))]]]
    for _ in range(k - 1):                     # farthest-point start
        dd = np.min([1 - u[hi] @ c for c in cen], axis=0); cen.append(u[hi[np.argmax(dd)]])
    cen = np.array(cen)
    for _ in range(20):
        lab = np.argmax(u[hi] @ cen.T, axis=1)
        for j in range(k):
            if (lab == j).any():
                m = u[hi][lab == j].mean(0); cen[j] = m / np.linalg.norm(m)
    lab_all = np.argmax(u @ cen.T, axis=1)
    info, W = [], {}
    for j in range(k):
        m = lab_all == j
        top = m & (h > np.percentile(h[m], 85))
        tip = Vector(co[top].mean(0)) if top.any() else Vector(co[m].mean(0))
        root, nrm = skull_at(Vector(cen[j]))
        mid = root.lerp(tip, .5) + nrm * .006
        info.append({"root": root, "mid": mid, "tip": tip})
    ca = me.color_attributes.get("Color") or me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    for i in range(len(co)):
        j = int(lab_all[i]); t = float(np.clip(h[i] / hm, 0, 1))
        wh = min(1, max(0, 1 - t / .3)); w2 = min(1, max(0, (t - .55) / .45)); w1 = max(0, 1 - wh - w2)
        s_ = wh + w1 + w2
        W[i] = {"Head": wh / s_, "Lock%d1" % j: w1 / s_, "Lock%d2" % j: w2 / s_}
        ca.data[i].color = (t, 0, 0, 1)
    G["CROWN_INFO"] = info; G["CROWN_W"] = W
    log("crown: %d clumps; points per clump" % k, np.bincount(lab_all, minlength=k).tolist())


# the scarf: short, persimmon, knotted at his left by the throat, two tails
SCARF = {"c": (0, -.004, 1.272), "r": (.066, .060), "h": .042, "t": .012, "droop": .03, "knot": (-.046, .056, 1.248),
         # (ZC4, 20 Dec: "his scarf reads mostly as a collar from the front") the collar looser and deeper at the front,
         # the knot larger; one tail hangs down his chest from the knot, the other goes over his left shoulder and down
         # his back; both longer (about 30 cm) and wider, so they read as a scarf and trail when he runs
         "zc4": {"r": (.074, .068), "h": .05, "droop": .045, "knot_r": (.03, .022, .027),
                 "tails": [[(-.046, .062, 1.246), (-.058, .078, 1.215), (-.066, .090, 1.165), (-.068, .097, 1.11), (-.066, .100, 1.055), (-.062, .101, 1.0)],
                           [(-.040, .058, 1.246), (-.066, .040, 1.290), (-.088, -.010, 1.300), (-.084, -.070, 1.250), (-.072, -.104, 1.140), (-.062, -.114, 1.010)]],
                 "width": (.062, .056)},
         # both tails thrown back over his left shoulder (sheet 46): control points, his left is -x, front +y
         "tails": [[(-.046, .060, 1.250), (-.072, .042, 1.292), (-.094, -.008, 1.302), (-.090, -.070, 1.255), (-.078, -.105, 1.150), (-.066, -.118, 1.030)],
                   [(-.040, .058, 1.246), (-.060, .036, 1.286), (-.076, -.014, 1.296), (-.068, -.068, 1.245), (-.054, -.096, 1.160), (-.044, -.104, 1.085)]],
         "width": (.052, .044)}
PERSIMMON = (.86, .33, .13)


def make_scarf():
    """the collar (a faceted band round the neck's base, lower at the front), the knot, and two tails (ribbons that
    taper to a cut point). Bones: ScarfKnot, ScarfA1-3, ScarfB1-3. Vertex colour R: 0 on the collar, 0 … 1 along a tail."""
    bm = bmesh.new()
    col = bm.loops.layers.color.new("Color")
    S = dict(SCARF); S.update(SCARF["zc4"])
    c = Vector(S["c"])
    N = 28
    ringsets = []
    for lev in range(4):
        hh = (lev / 3 - .5) * S["h"]
        ring = []
        for i in range(N):
            a = 2 * math.pi * i / N
            fr = max(0, math.sin(a)) ** 2                    # 1 at the front (+y)
            bulge = 1 + .12 * math.sin(math.pi * lev / 3) + .03 * math.sin(a * 5 + lev)   # folds
            p = Vector((c.x + math.cos(a) * S["r"][0] * bulge, c.y + math.sin(a) * S["r"][1] * bulge, c.z + hh - S["droop"] * fr + .004 * (lev % 2)))
            ring.append(bm.verts.new(p))
        ringsets.append(ring)
    # thickness: an inner wall
    inner = []
    for lev in (3, 0):
        ring = []
        for i, v in enumerate(ringsets[lev]):
            d = Vector((v.co.x - c.x, v.co.y - c.y, 0)).normalized()
            ring.append(bm.verts.new(v.co - d * S["t"]))
        inner.append(ring)
    loops = ringsets + inner + [ringsets[0]]
    for A, B in zip(loops, loops[1:]):
        for i in range(N):
            bm.faces.new((A[i], A[(i + 1) % N], B[(i + 1) % N], B[i]))
    # the knot: a squashed faceted ball
    kc = Vector(S["knot"])
    kv = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)["verts"]
    for v in kv:
        v.co = kc + Vector((v.co.x * S["knot_r"][0], v.co.y * S["knot_r"][1], v.co.z * S["knot_r"][2]))
    tails = []
    tree, tbm = surface_tree(bpy.data.objects["ZipBody"])
    def catmull(P, n):
        P = [Vector(p) for p in P]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
        out = []
        for i in range(1, len(P) - 2):
            for k_ in range(n):
                t = k_ / n; p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
                out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
        out.append(P[-2])
        return out
    for k, ctrl in enumerate(S["tails"]):
        raw = catmull(ctrl, 4)
        pts, nrms, wid, thick = [], [], [], []
        n = len(raw)
        for i, p in enumerate(raw):
            u = i / (n - 1)
            loc, nr, _, dd = tree.find_nearest(p)
            gap = .007 + .006 * k + .004 * math.sin(u * 7 + k)          # lying on him, a little loose, the second over the first
            q = loc + nr * gap if dd < .05 else p
            pts.append(q); nrms.append(nr)
            wid.append(S["width"][k] * (1 - .15 * u) * (1 if i < n - 1 else .25) * (.9 + .1 * math.sin(u * 11 + k * 2)))
            thick.append(.0035)
        rings, faces = ribbon(bm, pts, wid, nrms, thick)
        for r, i in zip(rings, range(n)):
            for v in r:
                for l in v.link_loops:
                    l[col] = (i / (n - 1), 0, 0, 1)
        tails.append(pts)
    tbm.free()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    G["SCARF_TAILS"] = [[p.copy() for p in t] for t in tails]
    ob = obj_from_bm("ZipScarf", bm, new_mat("ZipScarf", tuple(x ** 2.2 for x in PERSIMMON), rough=.8))
    return ob


def surface_tree(body):
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new(); bm.from_mesh(body.data); bm.faces.ensure_lookup_table()
    t = BVHTree.FromBMesh(bm)
    return t, bm


def ribbon(bm, pts, widths, nrms, thick, uvl=None, sides=1.0):
    """a strip along pts (list of Vector), width per point (across, in the plane of the normal and the strip), with
    thickness: a closed flat lens in section (6 points), so it reads as a sculpted piece, not paper"""
    rings = []
    n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
        nr = nrms[i]
        side = t.cross(nr).normalized()
        up = side.cross(t).normalized()
        w = widths[i]; h = thick[i]
        sec = [(-1, 0), (-.5, .9), (.5, .9), (1, 0), (.5, -.9), (-.5, -.9)]
        rings.append([bm.verts.new(p + side * (a * w * .5) + up * (b * h * .5)) for a, b in sec])
    faces = []
    for a, b in zip(rings, rings[1:]):
        for j in range(6):
            faces.append(bm.faces.new((a[j], a[(j + 1) % 6], b[(j + 1) % 6], b[j])))
    faces.append(bm.faces.new(list(reversed(rings[0])))); faces.append(bm.faces.new(rings[-1]))
    return rings, faces


def make_brows(body):
    """two brows, one mesh: tapered sculpted strips along the painted brows' line, a little proud of the skin. Each is
    moved by three bones (inner, middle, outer: BrowL1..3, BrowR1..3)"""
    tree, tbm = surface_tree(body)
    bm = bmesh.new()
    groups = {}
    for sd, line in PAINTED["brow"].items():
        line = sorted(line, key=lambda q: abs(q[0]))
        # (the paint's brows sit high, at the hairline; brought down to the sculpt's brow ridge, ~1 cm over the eye)
        want_z = EYE["z"] + EYE["hu"] + .011
        dz = max(0., float(np.median([q[2] for q in line])) - want_z)
        line = [(x, y, z - dz, h) for x, y, z, h in line]
        pts, nrms, wid, th = [], [], [], []
        k = len(line)
        for i, (x, y, z, h) in enumerate(line):
            loc, nr, fi, d = tree.find_nearest(Vector((x, y + .01, z)))
            u = i / (k - 1)
            pts.append(loc + nr * .0016); nrms.append(nr)
            wid.append(.0074 * (1 - .55 * u ** 1.5) * (.8 + .2 * math.sin(math.pi * min(1, u * 1.6))))
            th.append(.0024 * (1 - .5 * u))
        rings, faces = ribbon(bm, pts, wid, nrms, th)
        groups[sd] = rings
    tbm.free()
    bm.verts.index_update()
    G["BROW_RINGS"] = {sd: [[v.index for v in r] for r in rings] for sd, rings in groups.items()}
    uvl = bm.loops.layers.uv.new("UVMap")
    sw = G["SWATCH"]["brow"][:2]
    for f in bm.faces:
        for l in f.loops:
            l[uvl].uv = sw
    return obj_from_bm("ZipBrows", bm, G["ATLAS"]["mat"])


def cut_mouth(body):
    """part his lips: the painted mouth line becomes a slit in the skin (a path of edges between the corners, the
    closest to the line), its two edges turned inward as the lips' thickness; behind it a small dark mouth whose back
    holds a faint teal light (his Stream, seen when he speaks). Returns the slit's upper and lower edge points."""
    line = [q for q in PAINTED["mouth"] if abs(q[0]) <= MOUTH["half"] + .0041]
    xs = np.array([q[0] for q in line]); zs = np.array([q[2] for q in line])
    zc = lambda x: float(np.interp(x, xs, zs))
    me = body.data
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    # the corners: the points nearest each end of the line
    region = [v for v in bm.verts if v.co.y > .07 and abs(v.co.x) < MOUTH["half"] + .006 and abs(v.co.z - 1.36) < .012]
    def nearest(x):
        return min(region, key=lambda v: (v.co.x - x) ** 2 + (v.co.z - zc(x)) ** 2)
    a, b = nearest(-MOUTH["half"]), nearest(MOUTH["half"])
    # Dijkstra over edges in the region, cost = length * (1 + distance from the line / 1 mm)
    import heapq
    rs = set(region)
    dist = {a: 0}; prev = {}; q = [(0, id(a), a)]
    while q:
        d, _, v = heapq.heappop(q)
        if v is b:
            break
        if d > dist.get(v, 1e9):
            continue
        for e in v.link_edges:
            w = e.other_vert(v)
            if w not in rs:
                continue
            m = (v.co + w.co) / 2
            c = e.calc_length() * (1 + abs(m.z - zc(m.x)) / .0007)
            if d + c < dist.get(w, 1e9):
                dist[w] = d + c; prev[w] = v; heapq.heappush(q, (d + c, id(w), w))
    path = [b]
    while path[-1] is not a:
        path.append(prev[path[-1]])
    path.reverse()
    for v in path[1:-1]:          # lay the path on the painted line
        v.co.z = zc(v.co.x)
    edges = [next(e for e in u.link_edges if e.other_vert(u) is w) for u, w in zip(path, path[1:])]
    bmesh.ops.split_edges(bm, edges=edges)
    # the two lips' edges: boundary edges near the line; upper = the side whose faces lie above
    bnd = [e for e in bm.edges if e.is_boundary and all(abs(v.co.x) < MOUTH["half"] + .002 and abs(v.co.z - 1.36) < .01 and v.co.y > .07 for v in e.verts)]
    up, lo = [], []
    for e in bnd:
        f = e.link_faces[0]
        (up if f.calc_center_median().z > (e.verts[0].co.z + e.verts[1].co.z) / 2 else lo).append(e)
    # the lips' thickness: each edge turned in toward his throat by a few millimetres
    uvl = bm.loops.layers.uv.active
    inner_up, inner_lo = [], []
    for es, sink, store in ((up, MOUTH["lip_up"], inner_up), (lo, MOUTH["lip_lo"], inner_lo)):
        ext = bmesh.ops.extrude_edge_only(bm, edges=es)
        nv = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]
        for v in nv:
            corner = 1 - min(1, (MOUTH["half"] - abs(v.co.x)) / .006)
            v.co += Vector((0, -sink * (1 - corner), (-.0012 if es is up else .0012) * (1 - corner)))
        store.extend(nv)
        for f in [g for g in ext["geom"] if isinstance(g, bmesh.types.BMFace)]:
            for l in f.loops:
                l[uvl].uv = RIM_UV["skin"]
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.verts.index_update()
    up_i = sorted({v.index for e in up for v in e.verts}); lo_i = sorted({v.index for e in lo for v in e.verts})
    res = {"up": up_i, "lo": lo_i, "in_up": [v.index for v in inner_up], "in_lo": [v.index for v in inner_lo], "zc": (xs.tolist(), zs.tolist())}
    bm.to_mesh(me); bm.free(); me.update()
    log("mouth: slit of", len(edges), "edges; lips", len(up_i), "/", len(lo_i), "points")
    # the mouth behind: a half ellipsoid shell, open toward the lips
    mb = bmesh.new()
    vs = bmesh.ops.create_uvsphere(mb, u_segments=20, v_segments=12, radius=1)["verts"]
    c = Vector((0, .072, 1.357))
    for v in vs:
        v.co = c + Vector((v.co.x * .031, v.co.y * .022, v.co.z * .017))
    bmesh.ops.delete(mb, geom=[v for v in mb.verts if v.co.y > c.y + .012], context="VERTS")
    bmesh.ops.reverse_faces(mb, faces=mb.faces[:])        # seen from inside
    mouth = obj_from_bm("ZipMouth", mb, new_mat("ZipMouthInside", (.10, .07, .09), rough=.9, emit=(.25, .85, .8), emit_k=.0))
    return res, mouth


MOUTH = {"half": .034, "lip_up": .004, "lip_lo": .0045}


def make_ring():
    """the chest ring (kept as drawn): a slim teal torus on the painted ring, a little proud of the chest"""
    c, r, n = PAINTED["ring"]
    bm = bmesh.new()
    seg, sec, R0, r0 = 40, 8, r * 1.3, .0032          # (a little bolder than the paint: sheet 49 shows it clearly)
    q = Vector((0, 0, 1)).rotation_difference(n)
    rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        ca = Vector((math.cos(a), math.sin(a), 0))
        rings.append([bm.verts.new(c + n * .0022 + q @ (ca * (R0 + r0 * math.cos(2 * math.pi * j / sec)) + Vector((0, 0, r0 * .7 * math.sin(2 * math.pi * j / sec))))) for j in range(sec)])
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for j in range(sec):
            bm.faces.new((A[j], B[j], B[(j + 1) % sec], A[(j + 1) % sec]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return obj_from_bm("ZipRing", bm, new_mat("ZipRing", (.12, .80, .76), rough=.3, emit=(.15, .95, .85), emit_k=2.0))


def new_mat(name, color, rough=.55, emit=None, emit_k=0., image=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    if emit is not None:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = emit_k
    if image is not None:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = image
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    return m


def obj_from_bm(name, bm, mat=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return ob


def iris_image(n=256):
    """his eye, front view, painted: a cool pearl-white ball, a big teal iris (lighter below, a dark rim, fine radial
    fibres), a deep pupil, one soft catch-light. Values as painted (sRGB)."""
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1           # -1 … 1, y up
    r = np.hypot(x, y); a = np.arctan2(y, x)
    img = np.zeros((n, n, 4), np.float32); img[..., 3] = 1
    sclera = np.array([.90, .93, .96]) - (np.clip(r - .55, 0, 1) * .25)[..., None] * np.array([.25, .2, .12])
    img[..., :3] = sclera
    RI, RP = .50, .19
    t = np.clip(r / RI, 0, 1)
    deep, mid, light = np.array([.02, .26, .30]), np.array([.10, .66, .66]), np.array([.55, .95, .86])
    base = deep + (mid - deep) * np.clip((1 - t) * 1.6, 0, 1)[..., None]
    base = base + (light - base) * (np.clip(-y * .9, 0, 1) * np.clip(t * 1.4 - .25, 0, 1) * .55)[..., None]
    fib = (np.sin(a * 34 + np.sin(a * 7) * 2) * .5 + .5) * np.clip((t - .25) / .5, 0, 1) * (1 - t)
    base = base * (1 + .22 * fib[..., None])
    rim = np.clip((t - .82) / .18, 0, 1) ** 1.5
    base = base * (1 - rim * .65)[..., None]
    iris = np.clip((RI - r) / .02, 0, 1)
    img[..., :3] = img[..., :3] * (1 - iris[..., None]) + base * iris[..., None]
    pupil = np.clip((RP - r) / .015, 0, 1)
    img[..., :3] = img[..., :3] * (1 - pupil[..., None]) + np.array([.015, .03, .04]) * pupil[..., None]
    cl = np.exp(-(((x + .16) ** 2 + (y - .2) ** 2) / .006))
    img[..., :3] = img[..., :3] + cl[..., None] * .9
    img = np.clip(img, 0, 1)
    im = bpy.data.images.get("ZipEyeIris") or bpy.data.images.new("ZipEyeIris", n, n, alpha=False)
    im.colorspace_settings.name = "sRGB"
    im.pixels.foreach_set(img.ravel()); im.update(); im.pack()
    return im


def make_eyes():
    """two eyeballs, one mesh: a UV sphere each, its front mapped flat onto the painted iris (u, v from the ball's own
    x and z), so the iris turns with the ball. Each ball turns about its centre (bones EyeL, EyeR)."""
    im = iris_image()
    mat = new_mat("ZipEye", (1, 1, 1), rough=.15, image=im)
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new("UVMap")
    for side in (-1, 1):
        c = eye_centre(side); r = EYE["r"]
        vs = bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=r)["verts"]
        # the sphere's pole along +Y (his front): rings round the gaze line, so the iris edge is a clean ring
        M = Matrix.Rotation(-math.pi / 2, 4, "X")
        for v in vs:
            v.co = M @ v.co
        # (only the front of the ball: its back would show through his temples)
        bmesh.ops.delete(bm, geom=[v for v in vs if v.co.y < -.45 * r], context="VERTS")
        vs = [v for v in vs if v.is_valid]
        fs = {f for v in vs for f in v.link_faces}
        for f in fs:
            for l in f.loops:
                p = l.vert.co
                k = .25 / (r * .52)       # the iris (radius .5 in the picture, a quarter of its width) covers .52 r of the ball
                l[uvl].uv = (.5 + p.x * k, .5 + p.z * k) if p.y > 0 else (.02, .02)
        for v in vs:
            v.co += c
    ob = obj_from_bm("ZipEyes", bm, mat)
    return ob


# ============================================================================ rig
# The shared humanoid skeleton (src/zip-rig.ts BoneName), plus: two bones a finger (thumb, index, middle, ring, little),
# the eyes, three a brow, two a crown lock, the scarf's knot and two tails of three. Body weights by bone heat (the body
# is one closed skin since the skull pass); the pieces are weighted by construction. Then the arms and legs are lowered
# into the clips' rest (arms down, as build_zip_hero.py does) and that pose becomes the mesh and the rest.
ORDER = ["Hips", "Spine", "Chest", "Neck", "Head", "UpperArmL", "LowerArmL", "HandL", "UpperArmR", "LowerArmR", "HandR",
         "UpperLegL", "LowerLegL", "FootL", "UpperLegR", "LowerLegR", "FootR"]
PARENT = {"Hips": None, "Spine": "Hips", "Chest": "Spine", "Neck": "Chest", "Head": "Neck",
          "UpperArmL": "Chest", "LowerArmL": "UpperArmL", "HandL": "LowerArmL", "UpperArmR": "Chest", "LowerArmR": "UpperArmR", "HandR": "LowerArmR",
          "UpperLegL": "Hips", "LowerLegL": "UpperLegL", "FootL": "LowerLegL", "UpperLegR": "Hips", "LowerLegR": "UpperLegR", "FootR": "LowerLegR"}
CHILD = {"Hips": "Spine", "Spine": "Chest", "Chest": "Neck", "Neck": "Head", "UpperArmL": "LowerArmL", "LowerArmL": "HandL",
         "UpperArmR": "LowerArmR", "LowerArmR": "HandR", "UpperLegL": "LowerLegL", "LowerLegL": "FootL", "UpperLegR": "LowerLegR", "LowerLegR": "FootR"}
FINGERS = ["Thumb", "Index", "Middle", "Ring", "Little"]
REST = {"UpperArm": Vector((-.055, -.015, -.26)), "LowerArm": Vector((.01, .02, -.20)),
        "UpperLeg": Vector((-.02, -.005, -.28)), "LowerLeg": Vector((-.02, .005, -.29))}   # (Blender frame, his left)


def hand_points(body, J, side):
    """the fingers' joints, found on the mesh: along the hand (wrist to fingertips) the four fingers lie side by side
    front to back (his palms face his thighs in the A pose), the thumb in front. Each joint is the middle of the mesh
    points round where it should be."""
    co = np.array([v.co[:] for v in body.data.vertices])
    Hn = np.array(J["Hand" + side][:]); E = np.array(J["LowerArm" + side][:])
    ax = (Hn - E) / np.linalg.norm(Hn - E)
    t = (co - Hn) @ ax
    radial = np.linalg.norm((co - Hn) - np.outer(t, ax), axis=1)
    sg = -1 if side == "L" else 1
    hand = (co[:, 0] * sg > .25) & (t > -.01) & (radial < .085)
    th = hand & (co[:, 1] > -.02) & (co[:, 0] * sg < .335) & (t > .02) & (t < .115)   # the thumb: in front, nearer his thigh
    fi = hand & ~th & (t > .02)
    tmax = float(np.percentile(t[fi], 99.5))
    ys = co[fi & (t > .08), 1]
    y0, y1 = float(np.percentile(ys, 4)), float(np.percentile(ys, 96))
    out = {}

    def centre(m, t0, y, dt=.012, dy=.011):
        k = m & (np.abs(t - t0) < dt) & (np.abs(co[:, 1] - y) < dy)
        if k.sum() < 2:
            k = m & (np.abs(t - t0) < dt * 2) & (np.abs(co[:, 1] - y) < dy * 1.6)
        if k.sum() < 2:
            k = np.argsort(np.where(m, np.abs(t - t0) + np.abs(co[:, 1] - y), 9))[:4]
        return Vector(co[k].mean(0))
    for i, f in enumerate(["Index", "Middle", "Ring", "Little"]):
        yk = y1 - (y1 - y0) * (i + .5) / 4                     # the index at the front
        tf = float(np.percentile(t[fi & (np.abs(co[:, 1] - yk) < .009)], 98))      # this finger's own length
        base = centre(fi, .085, yk); mid = centre(fi, .085 + (tf - .085) * .5, yk); tip = centre(fi, tf - .006, yk, .008, .008)
        out[f] = (base, mid, tip)
    tt = t[th]
    tb, te = float(np.percentile(tt, 5)), float(np.percentile(tt, 98))
    out["Thumb"] = (centre(th, tb + .01, float(np.median(co[th, 1])), .015, .03), centre(th, (tb + te) / 2, float(np.median(co[th, 1])), .012, .03),
                    centre(th, te - .004, float(np.median(co[th, 1])), .008, .03))
    return out


def build_rig(body, J):
    scn = bpy.context.scene
    ad = bpy.data.armatures.new("ZipRig"); rig = bpy.data.objects.new("ZipRig", ad); scn.collection.objects.link(rig)
    ad.display_type = "STICK"
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    eb = ad.edit_bones
    def bone(n, h, t, parent=None, deform=True):
        b = eb.new(n); b.head = h; b.tail = t if (t - h).length > 1e-4 else h + Vector((0, 0, .02))
        if parent:
            b.parent = eb[parent]
        b.use_deform = deform
        return b
    top = max(v.co.z for v in body.data.vertices)
    for n in ORDER:
        h = J[n]
        if n in CHILD:
            t = J[CHILD[n]]
        elif n == "Head":
            t = Vector((0, h.y, top))
        elif n.startswith("Hand"):
            t = h + (h - J["LowerArm" + n[-1]]).normalized() * .085
        else:
            t = Vector((h.x, h.y + .12, .02))
        bone(n, h, t, PARENT[n])
    hands = {}
    for s in ("L", "R"):
        hp = hand_points(body, J, s); hands[s] = hp
        for f in FINGERS:
            b0, b1, b2 = hp[f]
            bone(f + s + "1", b0, b1, "Hand" + s); bone(f + s + "2", b1, b2, f + s + "1")
            # each finger bone's z axis toward the palm's side, so a turn about its x curls it into a fist (+x curls)
            d = (b2 - b0).normalized()
            palm = Vector((-d.z, 0, d.x)) * (1 if s == "L" else -1)
            for i in "12":
                eb[f + s + i].align_roll(palm)
    # face
    for s, sd in (("L", -1), ("R", 1)):
        c = eye_centre(sd)
        bone("Eye" + s, c, c + Vector((0, .02, 0)), "Head")
        line = sorted(PAINTED["brow"][sd], key=lambda q: abs(q[0]))
        for i, k in enumerate((0, len(line) // 2, len(line) - 1)):
            x, y, z, _ = line[k]
            bone("Brow" + s + str(i + 1), Vector((x, y - .004, z)), Vector((x, y + .008, z)), "Head")
    c = Vector((0, .07, 1.385))
    bone("Jaw", c, Vector((0, .095, 1.33)), "Head")
    for k, info in enumerate(G["CROWN_INFO"]):
        bone("Lock%d1" % k, info["root"], info["mid"], "Head"); bone("Lock%d2" % k, info["mid"], info["tip"], "Lock%d1" % k)
    kn = Vector(SCARF["knot"])
    bone("ScarfKnot", kn, kn + Vector((-.02, 0, -.02)), "Neck")
    for ti, tail in enumerate(G["SCARF_TAILS"]):
        nm = "Scarf" + "AB"[ti]
        m_ = len(tail) - 1
        pts = [tail[0], tail[m_ // 3], tail[2 * m_ // 3], tail[-1]]
        for i in range(3):
            bone(nm + str(i + 1), pts[i], pts[i + 1], "ScarfKnot" if i == 0 else nm + str(i))
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig, hands


def bind_body(body, rig):
    """bone heat for the body against the body's own bones (the skeleton and the fingers); the face, crown and scarf
    bones are left out of it"""
    keep = set(ORDER) | {f + s + i for f in FINGERS for s in "LR" for i in "12"}
    for b in rig.data.bones:
        b.use_deform = b.name in keep
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    me = body.data
    unw = sum(1 for v in me.vertices if not any(g.weight > 0 for g in v.groups))
    log("bone heat: vertices without weight", unw, "of", len(me.vertices))
    if unw:
        from mathutils import kdtree
        have = [v for v in me.vertices if any(g.weight > 0 for g in v.groups)]
        kd = kdtree.KDTree(len(have))
        for i, v in enumerate(have):
            kd.insert(v.co, i)
        kd.balance()
        for v in me.vertices:
            if not any(g.weight > 0 for g in v.groups):
                for g in have[kd.find(v.co)[1]].groups:
                    body.vertex_groups[g.group].add([v.index], g.weight, "REPLACE")
    # the face is the head's: anything above the chin that heat gave to the neck or chest goes to the head
    gh = body.vertex_groups["Head"]
    for v in me.vertices:
        if v.co.z > 1.33 and v.co.y > .0:
            for g in list(v.groups):
                if body.vertex_groups[g.group].name in ("Neck", "Chest"):
                    gh.add([v.index], g.weight, "ADD"); body.vertex_groups[g.group].remove([v.index])
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)
    for b in rig.data.bones:
        b.use_deform = True


def bind_piece(ob, rig, weights):
    """weights: {vertex index: {bone: weight}}"""
    ob.parent = rig
    am = ob.modifiers.new("Armature", "ARMATURE"); am.object = rig
    groups = {}
    for i, ws in weights.items():
        for n, w in ws.items():
            if w <= 0:
                continue
            g = groups.get(n) or ob.vertex_groups.new(name=n); groups[n] = g
            g.add([i], w, "REPLACE")


def bind_pieces(rig):
    O = bpy.data.objects
    eyes = O["ZipEyes"]
    bind_piece(eyes, rig, {v.index: {"EyeL" if v.co.x < 0 else "EyeR": 1} for v in eyes.data.vertices})
    for n in ("ZipRing",):
        bind_piece(O[n], rig, {v.index: {"Chest": 1} for v in O[n].data.vertices})
    m = O["ZipMouth"]
    bind_piece(m, rig, {v.index: {"Head": 1} for v in m.data.vertices})
    br = O["ZipBrows"]; W = {}
    for s, rings in G["BROW_RINGS"].items():
        nm = "BrowL" if s < 0 else "BrowR"
        n = len(rings)
        for k, r in enumerate(rings):
            u = k / (n - 1) * 2              # 0 inner, 1 middle, 2 outer
            a = max(0, 1 - abs(u - 0)); b = max(0, 1 - abs(u - 1)); c = max(0, 1 - abs(u - 2))
            for i in r:
                W[i] = {nm + "1": a, nm + "2": b, nm + "3": c}
    bind_piece(br, rig, W)
    cr = O["ZipCrown"]; W = G["CROWN_W"]
    bind_piece(cr, rig, W)
    sc = O["ZipScarf"]; W = {}
    tails = G["SCARF_TAILS"]
    kn = Vector(SCARF["knot"])
    for v in sc.data.vertices:
        p = v.co
        best = None
        for ti, tail in enumerate(tails):
            d, j = min(((p - q).length, j) for j, q in enumerate(tail))
            if best is None or d < best[0]:
                best = (d, ti, j)
        d, ti, j = best
        if (p - kn).length < .03 and j <= 1:
            W[v.index] = {"ScarfKnot": 1}
        elif d < .045 and j >= 1:          # (ZC4: the tails are wider now)
            nm = "Scarf" + "AB"[ti]
            seg = (j / (len(tails[ti]) - 1)) * 3
            k0 = min(2, int(seg))
            W[v.index] = {nm + str(k0 + 1): 1}
        else:
            W[v.index] = {"Neck": .45, "Chest": .55}
    bind_piece(sc, rig, W)


# (20 Dec, redo: lowering the arms 21 degrees by the skin weights pushed the deltoids up into square humps, the
# "broad shoulders, heavy arms" of the review. The arms now rest as sculpted, in sheet 49's A pose; the game's clips
# are retargeted to this rest in part 2.)
ARMS_AS_SCULPTED = ("UpperArm", "LowerArm")


def to_rest(body, rig):
    """arms and legs lowered into the clips' rest, the feet kept flat; kept as mesh and rest"""
    pb = rig.pose.bones
    for b in pb:
        b.rotation_mode = "QUATERNION"
    bpy.context.view_layer.objects.active = rig

    def head_w(n):
        return rig.matrix_world @ pb[n].head

    def turn_world(n, q):
        b = pb[n]; h = head_w(n)
        M = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h)
        b.matrix = rig.matrix_world.inverted() @ M @ rig.matrix_world @ b.matrix
        bpy.context.view_layer.update()
    for side, sg in (("L", 1), ("R", -1)):
        for part, child in (("UpperArm", "LowerArm"), ("LowerArm", "Hand"), ("UpperLeg", "LowerLeg"), ("LowerLeg", "Foot")):
            n, c = part + side, child + side
            if part in ARMS_AS_SCULPTED:
                continue
            want = REST[part].copy(); want.x *= sg
            have = (head_w(c) - head_w(n)).normalized()
            q = have.rotation_difference(want.normalized())
            turn_world(n, q)
            log("to rest:", n, round(math.degrees(q.angle), 1), "deg")
        f = pb["Foot" + side]
        rest_w = (rig.matrix_world @ f.bone.matrix_local).to_quaternion()
        now_w = (rig.matrix_world @ f.matrix).to_quaternion()
        turn_world("Foot" + side, rest_w @ now_w.inverted())
    obs = [o for o in bpy.data.objects if o.parent is rig or o is body]
    for o in obs:
        am = next(m for m in o.modifiers if m.type == "ARMATURE")
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=am.name)
    bpy.ops.object.select_all(action="DESELECT"); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="POSE")
    bpy.ops.pose.select_all(action="SELECT")
    bpy.ops.pose.armature_apply(selected=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in obs:
        am = o.modifiers.new("Armature", "ARMATURE"); am.object = rig
    lowest = min(v.co.z for v in body.data.vertices)
    log("rest: lowest point", round(lowest, 4))


# ---------------------------------------------------------------------------- the face's shapes
# Morph targets (shape keys), named for the game. Body: blink, blinkL, blinkR, wide, squint (lids); open, smile, frown,
# pucker, ee, press (mouth: open is the jaw, pucker/ee/press with open are the speech shapes). Brows: browUp, browSad,
# browAngry. Eye turns are the EyeL/EyeR bones. Feelings are mixes of these (FEELINGS, written into the JSON).
FEELINGS = {
    "calm": {},
    "joy": {"smile": 1, "squint": .4, "browUp": .35, "open": .12},
    "curiosity": {"browUp": .8, "wide": .4, "smile": .15, "open": .08},
    "sorrow": {"frown": 1, "browSad": 1, "blink": .3, "press": .3},
    "courage": {"browAngry": .45, "press": .35, "smile": .12, "squint": .15},
    "fear": {"wide": .75, "browSad": .6, "browUp": .55, "open": .2, "frown": .35},
    "surprise": {"wide": .9, "browUp": 1, "open": .45},
    "doubt": {"browAngry": .2, "browSad": .3, "frown": .2, "squint": .2, "press": .3},
}
VISEMES = {"rest": {}, "A": {"open": .7}, "E": {"open": .3, "ee": .8}, "I": {"open": .2, "ee": .6}, "O": {"open": .45, "pucker": .8},
           "U": {"open": .15, "pucker": 1}, "M": {"press": 1}, "F": {"open": .1, "press": .4, "ee": .3}}


def smooth01(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def lid_shapes(body):
    me = body.data
    base = [v.co.copy() for v in me.vertices]
    E = EYE
    keys = {n: [c.copy() for c in base] for n in ("blinkL", "blinkR", "wide", "squint")}
    for sd, nm in ((-1, "blinkL"), (1, "blinkR")):
        c = eye_centre(sd)
        for i, p in enumerate(base):
            u = (p.x - sd * E["x"]) / E["hw"] * sd
            if abs(u) > 1.25 or p.y < c.y or (p - c).length > E["r"] + .02:
                continue
            uu = min(.999, abs(u))
            zc = E["z"] + E["tilt"] * u
            if EYE_PROF:
                zu = zc + E["hu"] * float(np.interp(u, EYE_PROF["u"], EYE_PROF["top"]))
                zl = zc - E["hl"] * float(np.interp(u, EYE_PROF["u"], EYE_PROF["bot"]))
            else:
                zu = zc + E["hu"] * (1 - uu * uu) ** .85
                zl = zc - E["hl"] * (1 - uu * uu)
            wx = smooth01((1.25 - abs(u)) / .3)
            rel = p - c; rv = math.hypot(rel.y, rel.z)
            asn = lambda z: math.asin(max(-1, min(1, (z - c.z) / rv)))
            if p.z >= zc - .0004:          # the upper lid
                if p.z > zu + .014:
                    continue
                w = wx * (1 if p.z <= zu + .0015 else math.exp(-((p.z - zu - .0015) / .0045) ** 2))
                d = asn(zu) - asn(zl + .0006)
                for key, k in ((nm, -1.0), ("wide", .28), ("squint", -.22)):
                    q = Quaternion((1, 0, 0), k * d * w)
                    keys[key][i] = c + q @ (keys[key][i] - c) if key != nm else c + q @ rel
            else:                          # the lower lid
                if p.z < zl - .010:
                    continue
                w = wx * (1 if p.z >= zl - .0012 else math.exp(-((zl - .0012 - p.z) / .004) ** 2))
                d = asn(zu) - asn(zl)
                for key, k in ((nm, .06), ("squint", .3), ("wide", -.06)):
                    q = Quaternion((1, 0, 0), k * d * w)
                    keys[key][i] = c + q @ (keys[key][i] - c) if key != nm else c + q @ rel
    return base, keys


def mouth_shapes(body, base):
    xs, zs = MOUTH_RIM["zc"]
    zc = lambda x: float(np.interp(x, xs, zs))
    half = MOUTH["half"]
    up = set(MOUTH_RIM["up"]) | set(MOUTH_RIM["in_up"]); lo = set(MOUTH_RIM["lo"]) | set(MOUTH_RIM["in_lo"])
    mc = Vector((0, .097, 1.3595))
    keys = {n: [c.copy() for c in base] for n in ("open", "smile", "frown", "pucker", "ee", "press")}
    for i, p in enumerate(base):
        if p.y < .02 or p.z < 1.27 or p.z > 1.42 or abs(p.x) > .075:
            continue
        line = zc(max(-half, min(half, p.x)))
        below = (p.z < line - .0002) or (i in lo and i not in up)
        if i in up:
            below = False
        ax_ = abs(p.x)
        # open: the jaw drops and swings back a little; along the lips the corners stay closed
        if below:
            wx = smooth01((.068 - ax_) / .03)
            near = smooth01((line - p.z) / .008)
            corner = math.sqrt(max(0, 1 - (ax_ / half) ** 2)) if ax_ < half else 0
            k = wx * (corner + (1 - corner) * near) * smooth01((p.z - 1.272) / .03 + .3)
            keys["open"][i] = p + Vector((0, -.004, -.013)) * k
        # corners: up and back (smile), down (frown)
        wc = math.exp(-((ax_ - half) / .016) ** 2 - ((p.z - line) / .016) ** 2) * (1 if ax_ > .004 else 0)
        sx = 1 if p.x > 0 else -1
        keys["smile"][i] = p + Vector((sx * .0035, -.003, .0065)) * wc
        keys["frown"][i] = p + Vector((sx * -.001, -.0008, -.0065)) * wc
        # pucker: lips gather toward the middle and forward; ee: stretch wide, flatten back
        r = math.hypot(p.x, (p.z - mc.z) * 1.3)
        wl = math.exp(-(r / .024) ** 2)
        keys["pucker"][i] = p + Vector((-p.x * .38, .0045, -(p.z - line) * .25)) * wl
        keys["ee"][i] = p + Vector((p.x * .16, -.0015, (line - p.z) * .1)) * wl
        # press: the lips pressed together and rolled in a little
        if i in up or i in lo:
            sgn = -1 if i in up else 1
            keys["press"][i] = p + Vector((0, -.0018, sgn * .0009))
    return keys


def face_shapes(body):
    base, keys = lid_shapes(body)
    keys.update(mouth_shapes(body, base))
    blink = [b + (l - b) + (r - b) for b, l, r in zip(base, keys["blinkL"], keys["blinkR"])]
    keys["blink"] = blink
    body.shape_key_add(name="Basis", from_mix=False)
    for n in ("blink", "blinkL", "blinkR", "wide", "squint", "open", "smile", "frown", "pucker", "ee", "press"):
        k = body.shape_key_add(name=n, from_mix=False)
        k.data.foreach_set("co", [c for v in keys[n] for c in v]); k.value = 0      # (a new key starts at 1 here)
    br = bpy.data.objects["ZipBrows"]
    bco = [v.co.copy() for v in br.data.vertices]
    br.shape_key_add(name="Basis", from_mix=False)
    shapes = {"browUp": [], "browSad": [], "browAngry": []}
    idx = {}
    for s, rings in G["BROW_RINGS"].items():
        n = len(rings)
        for j, r in enumerate(rings):
            for i in r:
                idx[i] = (s, j / (n - 1))
    for i, p in enumerate(bco):
        s, u = idx.get(i, (1 if p.x > 0 else -1, .5))
        inner = 1 - u
        shapes["browUp"].append(p + Vector((0, .0006, .0045 * (.7 + .3 * inner))))
        shapes["browSad"].append(p + Vector((0, 0, .005 * inner - .0012 * u)))
        shapes["browAngry"].append(p + Vector((-s * .0022 * inner, .0008 * inner, -.0038 * inner + .0008 * u)))
    for n, co in shapes.items():
        k = br.shape_key_add(name=n, from_mix=False)
        k.data.foreach_set("co", [c for v in co for c in v]); k.value = 0
    log("face: body shapes", len(keys), "; brow shapes", len(shapes))


# ---------------------------------------------------------------------------- living-pattern fields
def cell_zone(rig, p):
    """where sheet 49 draws the small scale cells: the shoulders (outer side), the forearms and the outer thighs.
    0 .. 1, soft at the edges."""
    M = rig.matrix_world
    def seg(n, a=0., b=1.):
        bn = rig.data.bones[n]; h, t = M @ bn.head_local, M @ bn.tail_local
        return h.lerp(t, a), h.lerp(t, b)
    def near(n, r, a=0., b=1.):
        h, t = seg(n, a, b); d = t - h
        u = max(0., min(1., (p - h).dot(d) / d.length_squared))
        return math.exp(-((p - (h + d * u)).length / r) ** 4)
    w = 0.
    for sd in "LR":
        outer = lambda n: smooth01(((abs(p.x) - abs((M @ rig.data.bones[n].head_local).x)) + .01) / .02)
        w = max(w, near("UpperArm" + sd, .075, 0, .3) * smooth01((abs(p.x) - .12) / .03))     # the shoulder cap
        w = max(w, near("LowerArm" + sd, .05, .1, .9))                                       # the forearm
        w = max(w, near("UpperLeg" + sd, .085, .15, .85) * outer("UpperLeg" + sd))          # the outer thigh
    return min(1., w)


def bake_fields(body, rig):
    """UV map 1 'Field': u = distance over his skin from the chest ring (metres, along the surface: Dijkstra over the
    mesh's edges, seeded on the ring), v = the lane (0..1: on the trunk the angle round the ring in its own plane, on
    the limbs, neck and head the angle round the bone the point follows most; so lines run outward as rays from the
    ring and along each limb). Colour 'Color' (RGBA): R = cell mask (where the fine cells
    show: shoulders, forearms and outer thighs, as sheet 49 and the paint; see cell_zone), G = region (0 trunk/legs, .25 arms,
    .5 hands, .75 head, 1 face), B = bend (how much the point lies between two bones: the joints' deeper pearl), A = 1."""
    import heapq
    me = body.data
    c, rr, nrm = PAINTED["ring"]
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    q = Vector((0, 0, 1)).rotation_difference(nrm)
    ax1 = q @ Vector((1, 0, 0)); ax2 = q @ Vector((0, 1, 0))
    dist = [1e9] * len(bm.verts); lane = [0.] * len(bm.verts)
    heap = []
    for v in bm.verts:
        d = v.co - c
        if abs(d.dot(nrm)) < .02 and (d - nrm * d.dot(nrm)).length < rr * 1.4:
            dist[v.index] = 0; lane[v.index] = (math.atan2(d.dot(ax2), d.dot(ax1)) / (2 * math.pi)) % 1
            heapq.heappush(heap, (0, v.index))
    seeds = len(heap)
    while heap:
        d, i = heapq.heappop(heap)
        if d > dist[i]:
            continue
        v = bm.verts[i]
        for e in v.link_edges:
            w = e.other_vert(v); nd = d + e.calc_length()
            if nd < dist[w.index]:
                dist[w.index] = nd; lane[w.index] = lane[i]; heapq.heappush(heap, (nd, w.index))
    bm.free()
    # (20 Dec, part 2: carried along the shortest paths, a lane reached each limb and the belly through a few seeds and
    # was then the same all over it, so one lit lane lit a whole leg. Now: angles, as the docstring says.)
    vgn = {g.index: g.name for g in body.vertex_groups}
    M = rig.matrix_world
    axes = {}
    for b in rig.data.bones:
        h, t = M @ b.head_local, M @ b.tail_local
        ax = (t - h).normalized(); ref = Vector((0, 1, 0)) - ax * ax.y
        if ref.length < 1e-3:
            ref = Vector((1, 0, 0)) - ax * ax.x
        ref.normalize()
        axes[b.name] = (h, ax, ref, ax.cross(ref))
    for v in me.vertices:
        gs = sorted(((g.weight, vgn[g.group]) for g in v.groups), reverse=True)
        top = gs[0][1] if gs else "Chest"
        if top in ("Chest", "Spine", "Hips") or top not in axes:
            # (on the trunk the paths fold together below the ring too: there the lane is the angle round the ring,
            # in the ring's own plane, so the lines are rays from it)
            d = v.co - c
            lane[v.index] = (math.atan2(d.dot(ax2), d.dot(ax1)) / (2 * math.pi)) % 1
            continue
        h, ax, ref, side = axes[top]
        p = v.co - h
        lane[v.index] = (math.atan2(p.dot(side), p.dot(ref)) / (2 * math.pi)) % 1
    uv = me.uv_layers.new(name="Field")
    for l in me.loops:
        uv.data[l.index].uv = (dist[l.vertex_index], lane[l.vertex_index])
    me.uv_layers.active_index = 0
    for lay in me.uv_layers:
        lay.active_render = lay.name != "Field"
    vg = {g.index: g.name for g in body.vertex_groups}
    ca = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    for v in me.vertices:
        gs = sorted(((g.weight, vg[g.group]) for g in v.groups), reverse=True)
        top = gs[0][1] if gs else "Chest"
        face = top == "Head" and v.co.y > .03 and v.co.z < SKULL["brow_z"] + .01
        region = 1. if face else .75 if top in ("Head", "Neck") else .5 if top.startswith(("Hand",) + tuple(FINGERS)) else .25 if "Arm" in top else 0.
        bend = 1 - (gs[0][0] if gs else 1)
        cells = 0. if face else cell_zone(rig, v.co)
        ca.data[v.index].color = (cells, region, min(1, bend * 2), 1)
    log("fields: %d ring seeds; farthest point %.3f m over the skin" % (seeds, max(d for d in dist if d < 1e8)))


# ============================================================================ export
def b2g(v):
    """Blender (x, front +y, up z) -> the game's frame (x, up, back): glTF's +Y up, -Z front"""
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def export(body, rig):
    lowest = min((body.matrix_world @ v.co).z for v in body.data.vertices)
    rig.location.z -= lowest
    bpy.context.view_layer.update()
    pieces = [o for o in bpy.data.objects if o.type == "MESH" and (o is body or o.parent is rig)]
    tris, mats = 0, set()
    for o in pieces:
        o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
        mats |= {m.name for m in o.data.materials if m}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    nrm = bpy.data.images.get("ZipNormal")
    if nrm and nrm.size[0] > 1024:       # (the 2048 normal picture stays in the .blend as ZipNormalFull, for close shots)
        if not bpy.data.images.get("ZipNormalFull"):
            full = nrm.copy(); full.name = "ZipNormalFull"; full.pack(); full.use_fake_user = True
        nrm.scale(1024, 1024); nrm.pack()
    bpy.ops.object.select_all(action="DESELECT")
    for o in pieces + [rig]:
        o.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_apply=False, export_yup=True,
                              export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False,
                              export_vertex_color="NAME", export_vertex_color_name="Color", export_all_vertex_colors=False,
                              export_image_format="WEBP", export_image_quality=80,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10,
                              export_draco_position_quantization=14, export_draco_normal_quantization=8,
                              export_draco_texcoord_quantization=11, export_draco_generic_quantization=8)
    W = lambda n: rig.matrix_world @ rig.data.bones[n].head_local
    names = [b.name for b in rig.data.bones]
    top = max((body.matrix_world @ v.co).z for v in body.data.vertices)
    hd = bpy.data.objects.get("ZipHead")
    if hd and hd.data.uv_layers.get("Field"):      # (the grafted head: its scalp, under the hair, is the head's top)
        fu = hd.data.uv_layers["Field"].data
        skin = {l.vertex_index for l in hd.data.loops if fu[l.index].uv[0] < 5}
        top = max(top, max((hd.matrix_world @ hd.data.vertices[i].co).z for i in skin))
    crown = max((o.matrix_world @ v.co).z for o in pieces if o.name in ("ZipCrown", "ZipHead") for v in o.data.vertices)
    info = {
        "height": round(crown, 4), "headTop": round(top, 4), "head": round((W("Head").z + top) / 2, 4), "chest": round(W("Chest").z + .06, 4),
        "order": ORDER, "bones": names,
        "joints": {n: [*b2g(W(n)), rig.data.bones[n].parent.name if rig.data.bones[n].parent else None] for n in names},
        "fingerCurl": "turn a finger bone about its own +x to curl it toward the palm",
        # (task ZC3) each finger bone's own +x in the file's frame, for a game that rebuilds the bones without their
        # rest turns: a turn about it by a negative angle opens the finger
        "fingerAxes": {n: [round(c, 4) for c in b2g(rig.matrix_world.to_3x3() @ rig.data.bones[n].matrix_local.to_3x3().col[0])]
                       for n in names if any(n.startswith(f) for f in ("Thumb", "Index", "Middle", "Ring", "Little"))},
        "shapes": {o.name: [k.name for k in o.data.shape_keys.key_blocks[1:]] for o in pieces if o.data.shape_keys},
        "feelings": FEELINGS, "visemes": VISEMES,
        "fields": {"uv1": "Field: u = metres over the skin from the chest ring, v = lane round the ring (0..1)",
                   "color": "body and head Color: R cell mask, G region (0 trunk/legs, .25 arms, .5 hands, .75 head, 1 face), B bend; "
                            "scarf Color R: 0 at the collar .. 1 at its tip",
                   "hair": "ZipHead's hair: uv1 u = 9 (out of the patterns' reach), v = height in the crown, 0 root .. 1 tip"},
        "triangles": tris, "materials": sorted(mats), "meshes": [o.name for o in pieces],
        "source": os.path.basename(RAW), "built": "authoring/characters/zip-v3/build_zip_v3.py",
    }
    with open(os.path.splitext(OUT)[0] + ".json", "w", newline="\n") as f:
        json.dump(info, f, indent=1)
    log("exported", OUT, os.path.getsize(OUT), "bytes;", tris, "triangles;", len(mats), "materials;", len(pieces), "meshes; height", info["height"])
    return info


# ============================================================================ pictures for the check
def shots(folder, tag="v3", feelings=("calm", "joy", "sorrow", "curiosity")):
    """short EEVEE stills (16 samples) of the rest pose: front, side (his left), back, three-quarter, and the face"""
    sc = bpy.context.scene
    try:
        sc.render.engine = "BLENDER_EEVEE_NEXT"
    except TypeError:
        sc.render.engine = "BLENDER_EEVEE"
    try:
        sc.eevee.taa_render_samples = 16
    except AttributeError:
        pass
    sc.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Standard"
    sc.render.film_transparent = False
    cd = bpy.data.cameras.get("ZipShotCam") or bpy.data.cameras.new("ZipShotCam")
    cam = bpy.data.objects.get("ZipShotCam") or bpy.data.objects.new("ZipShotCam", cd)
    if cam.name not in sc.collection.objects:
        sc.collection.objects.link(cam)
    sc.camera = cam
    os.makedirs(folder, exist_ok=True)
    out = []
    H = 1.6
    for name, ang, ortho, z, dist, res in (("front", 0, H * 1.12, H * .5, 6, (600, 1000)), ("side", 90, H * 1.12, H * .5, 6, (600, 1000)),
                                           ("back", 180, H * 1.12, H * .5, 6, (600, 1000)), ("three-quarter", 35, H * 1.12, H * .5, 6, (600, 1000)),
                                           ("face", 20, .34, 1.43, 6, (800, 800))):
        a = math.radians(ang)
        cd.type = "ORTHO"; cd.ortho_scale = ortho
        cam.location = Vector((-math.sin(a) * dist, math.cos(a) * dist, z))     # his front is +Y; side = from his left (-x)
        cam.rotation_euler = (math.radians(90), 0, math.pi + a)
        sc.render.resolution_x, sc.render.resolution_y = res
        sc.render.filepath = os.path.join(folder, "%s-%s.png" % (tag, name))
        bpy.ops.render.render(write_still=True)
        out.append(sc.render.filepath)
    # the face's feelings, from the shape keys (FEELINGS), close and a little to his right
    keyed = [o for o in bpy.data.objects if o.name.startswith("Zip") and o.type == "MESH" and o.data.shape_keys]
    def set_feeling(f):
        for o in keyed:
            for kb in o.data.shape_keys.key_blocks[1:]:
                kb.value = FEELINGS[f].get(kb.name, 0)
    a = math.radians(15)
    cd.type = "PERSP"; cd.lens = 85
    for f in feelings:
        set_feeling(f)
        cam.location = Vector((-math.sin(a) * .62, math.cos(a) * .62 + .05, 1.43))
        cam.rotation_euler = (math.radians(90), 0, math.pi + a)
        sc.render.resolution_x, sc.render.resolution_y = 700, 700
        sc.render.filepath = os.path.join(folder, "%s-feeling-%s.png" % (tag, f))
        bpy.ops.render.render(write_still=True)
        out.append(sc.render.filepath)
    set_feeling("calm")
    return out


# ============================================================================ run
if want("body"):
    BODY = build_body()
if want("paint"):
    JOINTS, TIPS, LEVELS = measure_joints(BODY)
    PAINT = repaint(BODY, JOINTS)
if want("parts"):
    EYES = make_eyes()
    BROWS = make_brows(BODY)
    MOUTH_RIM, MOUTH_OB = cut_mouth(BODY)
    RING = make_ring()
    CROWN_OB = bpy.data.objects["ZipCrown"]
    crown_locks(CROWN_OB)
    SCARF_OB = make_scarf()
if want("rig"):
    for o in [o for o in bpy.data.objects if o.name.startswith("ZipRig")]:
        bpy.data.objects.remove(o)
    RIG, HANDS = build_rig(BODY, JOINTS)
    bind_body(BODY, RIG)
    bind_pieces(RIG)
    to_rest(BODY, RIG)
    face_shapes(BODY)
    bake_fields(BODY, RIG)
if want("head"):
    # (task ZC3, 20 Dec) the head-only generation grafted on: build_zip_v3_head.py replaces the crown, brows, eyes and
    # mouth with one ZipHead (its own pictures, face shapes and crown locks) and new eyes
    import runpy
    HEAD_PY = os.path.join(HERE, "build_zip_v3_head.py")
    runpy.run_path(HEAD_PY, init_globals={"__file__": HEAD_PY, "RUN_HEAD": True})
if want("export"):
    INFO = export(BODY, RIG)
if G.get("SHOTS"):
    SHOT_FILES = shots(G["SHOTS"], G.get("SHOT_TAG", "v3"))
