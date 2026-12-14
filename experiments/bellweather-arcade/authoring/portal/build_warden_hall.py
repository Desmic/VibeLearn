"""The Warden's hall in the Spire (task W1; world bible 5, concept prompt 16-warden-hall), as a set seen through his
ring from the court: not walkable, built to hold a ten-second look.

A cylindrical evaluation hall 40 m across made of the Blank: a perfectly regular grid of square bays on the wall
(pilasters and ledges), shelves of thin white rules spiralling up it, red rules in the floor running to the one oval
window (the only curve in the building), which faces the town. The jars on the shelves, the chant printed in the bays,
the light and the Warden himself are added by the game (src/portal/hall.ts); this script writes where the jars stand.

Output (three.js axes: up +Y; the window on the far wall at -Z; the ring's anchor near the wall at +Z):
  public/portal/warden-hall.glb   meshes: HallFloor, HallWall, HallRibs, HallShelf, HallRules, HallWindow, HallSky
  public/portal/warden-hall.json  the jar spots on the shelves, the window, and the parameters used

Run:  python3 authoring/portal/build_warden_hall.py   (bpy 5.x as a module, or inside Blender with OUT set)
"""
import bpy, bmesh, math, json, os
from mathutils import Vector

P = dict(
    radius=20.0, height=34.0, bays=40, rows=10,            # the wall: 40 bays round, 10 rows of square bays
    rib_w=0.16, rib_d=0.35, ledge_h=0.14, ledge_d=0.45,     # pilasters and ledges between the bays
    shelves=2, shelf_pitch=9.6, shelf_from=1.0, shelf_to=31.0, shelf_depth=0.55, shelf_t=0.05, shelf_in=0.05,
    jar_every=0.62,                                         # a jar each this many metres along a shelf
    rules=9, rule_w=0.05, rule_gap=1.6,                     # red rules in the floor, parallel, toward the window
    window_w=4.2, window_h=11.0, window_y=9.5,              # the oval window on the far wall
)
P.update(globals().get("PARAMS", {}))
HERE = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else os.getcwd()
GAME = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = globals().get("OUT") or os.path.join(GAME, "public", "portal", "warden-hall.glb")

# a clean file
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    mat = bpy.data.materials.new(name + "Mat")
    me.materials.append(mat)
    return o


def b2t(v):
    """Blender (x, y, z) -> three.js (x, y, z): glTF export turns Z-up into Y-up"""
    return [round(v[0], 3), round(v[2], 3), round(-v[1], 3)]


R, H = P["radius"], P["height"]
# Blender: the far wall (three -Z) is at Blender +Y
FAR = Vector((0, 1, 0))

# the floor: a disc
bm = bmesh.new()
bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=R + 0.6)
obj("HallFloor", bm)

# the wall: a cylinder seen from inside (normals in), UVs: u round the wall in bays, v up in rows
bm = bmesh.new()
n = P["bays"] * 4
uv_layer = bm.loops.layers.uv.new()
ring_lo = [bm.verts.new((R * math.cos(2 * math.pi * i / n), R * math.sin(2 * math.pi * i / n), 0)) for i in range(n)]
ring_hi = [bm.verts.new((R * math.cos(2 * math.pi * i / n), R * math.sin(2 * math.pi * i / n), H)) for i in range(n)]
for i in range(n):
    j = (i + 1) % n
    f = bm.faces.new((ring_lo[i], ring_hi[i], ring_hi[j], ring_lo[j]))   # facing in
    u0, u1 = i / 4, (i + 1) / 4
    for loop, uv in zip(f.loops, ((u0, 0), (u0, P["rows"]), (u1, P["rows"]), (u1, 0))):
        loop[uv_layer].uv = uv
obj("HallWall", bm)

# the ribs: a pilaster between every two bays and a ledge under every row (one mesh: the Blank's grid)
bm = bmesh.new()
row_h = H / P["rows"]


def box(cx, cy, cz, sx, sy, sz, rotz):
    m = bmesh.ops.create_cube(bm, size=1.0)
    for v in m["verts"]:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        v.co.rotate(__import__("mathutils").Euler((0, 0, rotz)))
        v.co += Vector((cx, cy, cz))


for i in range(P["bays"]):
    a = 2 * math.pi * (i + 0.5) / P["bays"]
    r = R - P["rib_d"] / 2
    box(r * math.cos(a), r * math.sin(a), H / 2, P["rib_d"], P["rib_w"], H, a)
for k in range(P["rows"] + 1):
    z = k * row_h
    seg = P["bays"] * 2
    for i in range(seg):
        a0, a1 = 2 * math.pi * i / seg, 2 * math.pi * (i + 1) / seg
        am = (a0 + a1) / 2
        L = 2 * R * math.sin((a1 - a0) / 2) + 0.02
        r = R - P["ledge_d"] / 2
        box(r * math.cos(am), r * math.sin(am), z, P["ledge_d"], L, P["ledge_h"], am)
obj("HallRibs", bm)

# the shelves: thin white rules spiralling up the wall; the jars' spots along them
bm = bmesh.new()
jars = []
for s in range(P["shelves"]):
    turn0 = s / P["shelves"]
    z0, z1, pitch = P["shelf_from"] + s * P["shelf_pitch"] / P["shelves"], P["shelf_to"], P["shelf_pitch"]
    turns = (z1 - z0) / pitch
    steps = int(turns * 160)
    ri, ro = R - P["shelf_in"] - P["shelf_depth"], R - P["shelf_in"]
    prev = None
    for i in range(steps + 1):
        u = i / steps
        a = 2 * math.pi * (turn0 + u * turns)
        z = z0 + u * (z1 - z0)
        c, sn = math.cos(a), math.sin(a)
        q = [bm.verts.new((ri * c, ri * sn, z)), bm.verts.new((ro * c, ro * sn, z)),
             bm.verts.new((ro * c, ro * sn, z - P["shelf_t"])), bm.verts.new((ri * c, ri * sn, z - P["shelf_t"]))]
        if prev:
            for k in range(4):
                bm.faces.new((prev[k], prev[(k + 1) % 4], q[(k + 1) % 4], q[k]))
        prev = q
    # jars: evenly along the shelf, standing on it, at its middle depth
    length = turns * 2 * math.pi * (ri + ro) / 2
    nj = int(length / P["jar_every"])
    rm = (ri + ro) / 2
    for i in range(nj):
        u = (i + 0.5) / nj
        a = 2 * math.pi * (turn0 + u * turns)
        z = z0 + u * (z1 - z0)
        jars.append(b2t((rm * math.cos(a), rm * math.sin(a), z)) + [round(a, 3)])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
obj("HallShelf", bm)

# the red rules: straight and parallel, across the floor toward the window
bm = bmesh.new()
for i in range(P["rules"]):
    x = (i - (P["rules"] - 1) / 2) * P["rule_gap"]
    half = math.sqrt(max(0.0, R * R - x * x)) - 0.3
    box(x, 0, 0.006, P["rule_w"], 2 * half, 0.012, 0)
obj("HallRules", bm)

# the window: an oval on the far wall (its frame of the Blank, a short reveal), the sky in it standing just proud of the
# wall (the wall is one unbroken cylinder: the sky covers it where the window is)
bm = bmesh.new()
W, Hh, cy = P["window_w"] / 2, P["window_h"] / 2, P["window_y"]
seg = 64
inner, outer = [], []
for i in range(seg):
    a = 2 * math.pi * i / seg
    x, z = W * math.cos(a), cy + Hh * math.sin(a)
    inner.append(bm.verts.new((x, R - 0.75, z)))
    outer.append(bm.verts.new((x * 1.12, R - 0.75, cy + (z - cy) * 1.06)))
for i in range(seg):
    j = (i + 1) % seg
    bm.faces.new((inner[i], inner[j], outer[j], outer[i]))
# the reveal: the window's depth through the wall
back = [bm.verts.new((v.co.x, R - 0.3, v.co.z)) for v in inner]
for i in range(seg):
    j = (i + 1) % seg
    bm.faces.new((inner[i], back[i], back[j], inner[j]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
obj("HallWindow", bm)
bm = bmesh.new()
sky = [bm.verts.new((W * 1.0 * math.cos(2 * math.pi * i / seg), R - 0.3, cy + Hh * 1.0 * math.sin(2 * math.pi * i / seg))) for i in range(seg)]
f = bm.faces.new(sky)
uv_layer = bm.loops.layers.uv.new()
for loop in f.loops:
    loop[uv_layer].uv = (0.5 + loop.vert.co.x / (2 * W), 0.5 + (loop.vert.co.z - cy) / (2 * Hh))
obj("HallSky", bm)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_apply=True,
                          export_materials="PLACEHOLDER", export_normals=True, export_texcoords=True)
meta = {
    "_about": "The Warden's hall (task W1): where its jars stand (three.js x, y, z and the angle round the wall), the window, the parameters. Built by authoring/portal/build_warden_hall.py.",
    "params": P,
    "window": {"at": b2t((0, R - 0.75, cy)), "w": P["window_w"], "h": P["window_h"]},
    "jars": jars,
}
with open(os.path.splitext(OUT)[0] + ".json", "w", newline="\n") as fh:
    json.dump(meta, fh, separators=(",", ":"))
print("hall written:", OUT, "jars", len(jars))
