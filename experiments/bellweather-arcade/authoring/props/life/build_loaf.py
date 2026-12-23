"""(task AS3) The loaf of paintings 39 and 40: a low dome drawn in at its ends, slashed crosswise, the crust shining where the light finds it.
Origin its underside; it lies along x, across two palms. Its size is fixed (.3774 x .1628 x .2317 m): hands are fitted to it."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
import bmesh
OUT = sys.argv[sys.argv.index('--') + 1]
CRUST, HONEY, BURNT, CRUMB, SHINE = [lin(x) for x in ('#d67a28', '#ffb94e', '#a14e1e', '#ffdf9e', '#fff0c8')]
clear(); SIZE = (.3774, .1628, .2317); A, H, D = SIZE[0] / 2, SIZE[1], SIZE[2] / 2; LOW = .034   # half length, height, half depth; the height of its widest line


def cut(u, v):
    """0 along a slash, 1 on the crown of a diamond: two families of slashes that cross and run out over the shoulder"""
    return min(1, min(abs(math.sin(math.pi * (u * 1.55 + s * v * .72 + (.5 if s > 0 else 0)))) for s in (1, -1)) / .62)


def form(d):
    """a point of the unit ball laid onto the loaf"""
    u, v = d.x, d.z; r = min(1, math.hypot(u, v)); x = u * A; z = v * D * (1 - .20 * abs(u) ** 2.4) * (1 + .03 * math.sin(u * 4 + 1))
    if d.y < 0: return V((x * (1 - .10 * (1 - d.y ** 2) * -d.y), LOW * (1 - (1 - r * r) ** .30), z))
    y = LOW + (H - LOW) * (1 - r * r) ** .60 * (1 - .10 * u * u); k = smooth(0, .30, d.y); c = cut(u, v); g = (1 - c ** .6) * k
    return V((x * (1 - .035 * g), y - .026 * g + .006 * k * c, z * (1 - .05 * g)))


bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1)   # fine, so the corners of the light one below fall on the cuts' own lines (AS3-R27)
for v in bm.verts: d = V((v.co.x, v.co.z, -v.co.y)).normalized(); v.co = B(form(d))
lo = [min(v.co[i] for v in bm.verts) for i in range(3)]; hi = [max(v.co[i] for v in bm.verts) for i in range(3)]; want = (SIZE[0], SIZE[2], SIZE[1])
for v in bm.verts: v.co = V([(v.co[i] - (lo[i] if i == 2 else (lo[i] + hi[i]) / 2)) * want[i] / (hi[i] - lo[i]) for i in range(3)])
me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(o)
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 2300 / len(me.polygons); m.use_collapse_triangulate = True; ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
vs = [V((v.co.x, v.co.z, -v.co.y)) for v in ev.vertices]; fs = [tuple(p.vertices) for p in ev.polygons]; bpy.data.objects.remove(o, do_unlink=True)
M = Model(jitter=.045, tile=.2)
for p in vs: M.vert(p)
SUN = V((.35, .80, .50)).normalized()


def bake(p, n):
    if p.y < .010 and n.y < 0: return mix(BURNT, CRUST, .30)
    u, v = p.x / A, p.z / (D * (1 - .20 * abs(p.x / A) ** 2.4)); t = smooth(.0, .11, p.y); c = cut(u, v) if p.y > LOW + .006 else 1
    col = mix(mix(BURNT, CRUST, .30 + .9 * t), HONEY, .75 * smooth(.25, .95, n.y * .5 + .5) * t); col = mix(col, SHINE, .55 * smooth(.80, .99, n.dot(SUN)) * smooth(.45, .9, c))   # the glaze takes the light on each pad's near side
    return mix(mix(CRUMB, HONEY, min(1, c * 2)), mix(col, CRUST, .45 * smooth(.62, .40, c)), smooth(.14, .34, c))   # the crumb in the slash, its lip a little darker


for f in fs:
    a, b_, c = (vs[i] for i in f); n = (b_ - a).cross(c - a)
    if n.length < 1e-12: continue
    n.normalize(); k = bake((a + b_ + c) / 3, n); M.tri(*f, [mix(bake(vs[i], n), k, .5) for i in f], [(vs[i].x / .2, vs[i].z / .2 + vs[i].y / .2) for i in f])
mesh(M, 'Loaf', [material('Loaf', tile='strokes-soft')]); export(OUT); print('NOTE loaf', [round(max(p[i] for p in vs) - min(p[i] for p in vs), 4) for i in range(3)], 'lowest', round(min(p.y for p in vs), 4))
