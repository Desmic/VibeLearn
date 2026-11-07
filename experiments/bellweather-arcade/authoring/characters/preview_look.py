"""Preview a body-kit look in Blender (after build_body_kit.py has run in this session).

Copies the look's parts, bakes the game's tint (uv.x code: 0 keep, 1 main, 2 accent) into the
vertex colour, and lines several looks up side by side, so a change to the kit can be judged
with the MCP `look` tool before exporting.

  runpy.run_path(r".../preview_look.py", init_globals={"LOOKS": [[("head.round", "#d9a07a", None), ...], ...]})
"""
import bpy, bmesh
from mathutils import Color, Vector

LOOKS = globals().get("LOOKS") or []
SCENE = bpy.data.scenes["Char_body_kit"]
bpy.context.window.scene = SCENE
name = "Preview"
old = bpy.data.collections.get(name)
if old:
    for o in list(old.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.collections.remove(old)
pc = bpy.data.collections.new(name)
SCENE.collection.children.link(pc)


def rgb(h):
    if not h:
        return (1, 1, 1)
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)   # sRGB -> linear, as three does


mat = bpy.data.materials.get("BodyKit")
for i, look in enumerate(LOOKS):
    off = Vector(((i - (len(LOOKS) - 1) / 2) * 0.9, 0, 0))
    for part, main, accent in look:
        src = bpy.data.objects.get(part)
        if not src:
            print("no part", part)
            continue
        me = src.data.copy()
        bm = bmesh.new()
        bm.from_mesh(me)
        col = bm.loops.layers.color.get("Col")
        uv = bm.loops.layers.uv.get("UVMap")
        M, A = rgb(main), rgb(accent or main)
        for f in bm.faces:
            for l in f.loops:
                code = round(l[uv].uv.x) if uv else 1
                c = l[col]
                t = M if code == 1 else A if code == 2 else (1, 1, 1)
                l[col] = (c[0] * t[0], c[1] * t[1], c[2] * t[2], 1)
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new("pv." + part + "." + str(i), me)
        o.location = off
        pc.objects.link(o)
# hide the kit itself while previewing
for c in SCENE.collection.children:
    if c != pc:
        c.hide_viewport = True
print("preview", len(LOOKS), "looks,", len(pc.objects), "parts")
