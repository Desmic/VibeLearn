"""AS2: opens every GLB of the way again and says what is in it: names, pivots, triangles, materials, pictures, and how far
each shape key moves anything (a key that moves nothing is a fault).
usage: blender -b -t 4 --factory-startup --python check_way.py"""
import bpy, os, numpy as np
D = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "props", "way"))
NEED = {"gate-face.glb": ["GateFace", "GateEyeL", "GateEyeR"], "gate-face-r5.glb": ["GateFace", "GateEyeL", "GateEyeR"], "way-door.glb": ["Frame", "LeafL", "LeafR", "Latch", "Seam", "Charms"], "seal-lodge.glb": ["Lodge", "LeafL", "LeafR", "Glow", "Speak"], "gate-arch-grown.glb": ["Stone", "Glow", "Ivy"], "gate-arch-face.glb": ["Stone", "Brass", "Glow", "Ivy", "Flowers"]}
KEYS = "blink open smile browUp browSad eyeX eyeY wide round closed teeth browL browR smirk narrow pages".split()
for f in sorted(NEED):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(D, f)); obs = {o.name: o for o in bpy.data.objects}; tot = 0
    print(f"NOTE == {f} {os.path.getsize(os.path.join(D, f))} bytes, scene {bpy.context.scene.name}; missing: {[n for n in NEED[f] if n not in obs]}")
    for n, o in obs.items():
        w = o.matrix_world.translation; at = [round(w.x, 3), round(w.z, 3), round(-w.y, 3)]
        if o.type != "MESH": print("NOTE   ", n, o.type, "at", at); continue
        o.data.calc_loop_triangles(); t = len(o.data.loop_triangles); tot += t; c = np.array([(o.matrix_world @ v.co)[:] for v in o.data.vertices]); lo, hi = c.min(0), c.max(0)
        print("NOTE   ", n, "parent", o.parent.name if o.parent else None, "tris", t, "verts", len(o.data.vertices), "mats", [m.name for m in o.data.materials], "pivot", at, "x", [round(lo[0], 2), round(hi[0], 2)], "y", [round(lo[2], 2), round(hi[2], 2)], "z", [round(-hi[1], 2), round(-lo[1], 2)])
        if o.data.shape_keys:
            kb = o.data.shape_keys.key_blocks; b = np.array([v.co[:] for v in kb[0].data])
            for k in kb[1:]: d = np.linalg.norm(np.array([v.co[:] for v in k.data]) - b, axis=1); print(f"NOTE       key {k.name}: moves {int((d > 1e-4).sum())} points, at most {d.max():.3f} m" + ("" if d.max() > .004 else "  FAULT"))
            if f.startswith("gate-face"): print("NOTE       keys missing:", [k for k in KEYS if k not in kb])
    for m in bpy.data.materials:
        n = next((q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED"), None) if m.node_tree else None
        if n: print("NOTE    material", m.name, "metal", round(n.inputs["Metallic"].default_value, 2), "emission x", round(n.inputs["Emission Strength"].default_value, 2))
    for i in bpy.data.images: print("NOTE    picture", i.name, tuple(i.size))
    print("NOTE    triangles in all", tot)
