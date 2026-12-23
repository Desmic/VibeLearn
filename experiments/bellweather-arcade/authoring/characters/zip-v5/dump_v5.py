# Zip v5 (task ZM1), step 1 of 4: Meshy's rigged sculpt turned to our frame (Blender Z up, he faces +Y, his left -x, feet at 0,
# HEIGHT tall as v4) and written as plain arrays for seg_v5.py.   blender -b --factory-startup --python dump_v5.py -- <work dir>
import bpy, sys, math, os, json, numpy as np, bmesh
from mathutils import Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[sys.argv.index('--') + 1]; HEIGHT = 1.601
SRC = os.path.join(HERE, '..', 'ai', 'zip-v5', 'zip-v5-meshy-rigged-20261223.glb')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
me = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices)); arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
M = Matrix.Scale(HEIGHT / 1.75, 4) @ Matrix.Rotation(math.pi, 4, 'Z')
J = {b.name.replace('mixamorig:', ''): list(M @ (arm.matrix_world @ b.head_local)) for b in arm.data.bones}
T = {b.name.replace('mixamorig:', ''): list(M @ (arm.matrix_world @ b.tail_local)) for b in arm.data.bones}
me.data.transform(M @ me.matrix_world)
for n in ('Image_0', 'normal'):
    im = bpy.data.images[n]; im.filepath_raw = os.path.join(W, {'Image_0': 'col', 'normal': 'nrm'}[n] + '.png'); im.file_format = 'PNG'; im.save()
bm = bmesh.new(); bm.from_mesh(me.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.verts.index_update(); uv = bm.loops.layers.uv.active; dl = bm.verts.layers.deform.active
names = [g.name.replace('mixamorig:', '') for g in me.vertex_groups]; Wt = np.zeros((len(bm.verts), len(names)), np.float32)
for v in bm.verts:
    for g, w in v[dl].items(): Wt[v.index, g] = w
V = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); U = np.array([[l[uv].uv[:] for l in f.loops] for f in bm.faces])
bm.normal_update(); N = np.array([v.normal[:] for v in bm.verts])
np.savez(os.path.join(W, 'src.npz'), V=V, F=F, U=U, N=N, Wt=Wt, names=np.array(names)); json.dump({'J': J, 'T': T}, open(os.path.join(W, 'joints.json'), 'w'))
print('[v5] dump', V.shape, F.shape, V.min(0).round(3), V.max(0).round(3))
