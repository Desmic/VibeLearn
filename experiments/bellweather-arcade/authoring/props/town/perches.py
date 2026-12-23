"""(task TN1) where a swift can cling to the gate, from the exported file (for WL2: src/worlds/first-words-creatures.ts, SWIFTS.perches).
usage: blender -b --factory-startup --python perches.py -- <any folder>
Prints places in GAME metres on the stone 3 to 4 m up that a flat patch .5 m wide and .6 m tall fits (every point of it within 7 cm of a plane)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); O = Vector((1.1, .13, -4.4))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(R, "public", "props", "town", "court-gate.glb")); V, F = [], []
for o in bpy.context.scene.objects:
    if o.type != "MESH" or not o.name.startswith("TownGate") or o.name != "TownGate": continue
    o.data.calc_loop_triangles(); k = len(V); V += [(lambda w: Vector((w.x, w.z, -w.y)))(o.matrix_world @ v.co) for v in o.data.vertices]; F += [tuple(k + i for i in t.vertices) for t in o.data.loop_triangles]
T = BVHTree.FromPolygons(V, F); found = []
for i in range(48):
    a = i * math.tau / 48; d = Vector((-math.sin(a), 0, -math.cos(a))); side = Vector((math.cos(a), 0, -math.sin(a)))
    for cx in (-2.9, 2.8):
        for s in [k * .1 for k in range(-16, 17)]:
            for y in (3.0, 3.2, 3.4, 3.6, 3.8):
                hits = [T.ray_cast(Vector((cx, y + dy, 0)) - d * 9 + side * (s + ds), d, 9) for ds in (-.25, 0, .25) for dy in (-.3, 0, .3)]
                if any(h[0] is None for h in hits): continue
                n = hits[4][1].copy(); n = n if n.dot(d) < 0 else -n
                if n.dot(-d) < .8 or abs(n.y) > .5: continue
                off = max(abs((h[0] - hits[4][0]).dot(n)) for h in hits)
                if off < .07: found.append((n.dot(-d) - off * 4, hits[4][0] + O, n))
found.sort(key=lambda f: -f[0]); kept = []
for q, p, n in found:
    if all((p - r[1]).length > .55 for r in kept): kept.append((q, p, n))
print("PERCHES", len(found), "places tried true; apart from each other:")
for q, p, n in kept[:24]: print(f"  at [{p.x:.2f}, {p.y:.2f}, {p.z:.2f}] out [{n.x:.2f}, {n.z:.2f}] leans {math.degrees(math.asin(n.y)):.0f} deg  score {q:.2f}")
for lo in (6.5, 7.5, 8.5, 9.5):   # HP1's high stone stands at x 6.5 to 15, z -3.6 to -1.3: where the roofs are beside it
    q = [v + O for v in V if lo <= v.x + O.x < lo + 1]
    if q: print(f"ROOFS at x {lo} to {lo + 1}: z {min(v.z for v in q):.2f} to {max(v.z for v in q):.2f}, y {min(v.y for v in q):.2f} to {max(v.y for v in q):.2f}")
print("PERCHES OVER")
