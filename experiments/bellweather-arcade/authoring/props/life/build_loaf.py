"""(task AS3) The loaf of paintings 39 and 40: long, high, slashed crosswise, split open by its own heat.
Origin its underside; it lies along x, across two palms."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
import bmesh
OUT = sys.argv[sys.argv.index('--') + 1]
CRUST, HONEY, BURNT, CRUMB, FLOUR = [lin(x) for x in ('#c76a24', '#f3a844', '#74301c', '#ffe3ac', '#fff4e0')]
clear(); A, H, D = .188, .128, .112   # half length, height, half depth


def cushion(x, z):
    """0 in a slash, 1 on the crown of the diamond between two families of slashes that cross; 1 near the rim, where no blade went"""
    u, v = x / A, z / D; q = 1
    for s in (1, -1): q = min(q, abs(math.sin(math.pi * (u * 1.75 + s * v * .80 + (.5 if s > 0 else 0)))))
    return max(min(1, q / .80), smooth(.70, .98, math.hypot(u, v)))


def form(p):
    d = p.normalized(); e = V((d.x * A * (1 + .02 * math.sin(d.z * 5)), 0, d.z * D * (1 + .04 * math.sin(d.x * 4 + 1))))
    y = d.y ** .80 * H if d.y > 0 else -abs(d.y) ** .6 * .020; k = smooth(.10, .45, d.y); c = cushion(e.x, e.z)
    return V((e.x, max(0, y + .020 + k * (-.020 + .036 * c ** .55)), e.z))


bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
for v in bm.verts: v.co = B(form(V((v.co.x, v.co.z, -v.co.y))))
me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(o)
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 2200 / len(me.polygons); m.use_collapse_triangulate = True; ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
vs = [V((v.co.x, v.co.z, -v.co.y)) for v in ev.vertices]; fs = [tuple(p.vertices) for p in ev.polygons]; bpy.data.objects.remove(o, do_unlink=True)
M = Model(jitter=.08, tile=.16)
for p in vs: M.vert(p)


def bake(p, n):
    if p.y < .012: return mix(BURNT, CRUST, .35)
    c = cushion(p.x, p.z) if p.y > .055 else 1; t = smooth(.02, .12, p.y); col = mix(mix(BURNT, CRUST, .25 + t), HONEY, max(0, t - .3) * (.45 + .75 * max(0, n.y)))
    if c < .26: return mix(CRUMB, HONEY, c * 1.6)
    if c < .50: return mix(BURNT, CRUST, .45)   # the lip of each slash catches and burns
    return mix(col, FLOUR, .30) if n.y > .6 and R.random() < .12 else col


for f in fs:
    a, b_, c = (vs[i] for i in f); n = (b_ - a).cross(c - a)
    if n.length < 1e-12: continue
    n.normalize(); k = bake((a + b_ + c) / 3, n); M.tri(*f, [mix(bake(vs[i], n), k, .35) for i in f], [(vs[i].x / .16, vs[i].z / .16 + vs[i].y / .16) for i in f])
mesh(M, 'Loaf', [material('Loaf')]); export(OUT); print('NOTE loaf', A * 2, max(p.y for p in vs), D * 2)
