# (task AS4, 23 Dec 2026) AS4-D7: the elder's front scarf tore in a step, from a thigh turn of 12 degrees on. build_person.py gives the scarf's bones only the cloth
# between x -.02 and .17 with a hard cut, and the rest of each point goes to the nearest thigh, which changes over at x = 0: the scarf's right strip went with the leg.
# Here the scarf's own front cloth (found by its orange paint) follows the scarf's bones over its whole width and down to the fringe, and what is left to the thighs
# passes over slowly from one to the other; then the change is spread over the cloth round it, front and back. Shape, bones, face shapes, paint and normals stay.
#   python lighter/slot.py ../mend_elder_as4.py [write]     (without write: the file goes to _scratch_review/as4/try/elder.glb)
import bpy, os, sys, shutil, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..')); SCR = os.path.normpath(os.path.join(GAME, '..', '..', '_scratch_review', 'as4'))
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(HERE, 'lighter'))
WRITE = 'write' in sys.argv; KEPT = os.path.join(SCR, 'before-full'); PUB = os.path.join(GAME, 'public', 'characters', 'elder.glb'); BL = os.path.join(HERE, 'elder.blend')
def log(*x): print('[elder]', *x, flush=True)
src = os.path.join(KEPT, 'elder.blend'); bpy.ops.wm.open_mainfile(filepath=src if os.path.exists(src) else BL)
lo, rig = bpy.data.objects['ElderLow'], bpy.data.objects['ElderRig']; me = lo.data; n = len(me.vertices); S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
co = np.zeros(n * 3); (me.shape_keys.key_blocks[0].data if me.shape_keys else me.vertices).foreach_get('co', co); co = co.reshape(-1, 3); x, y, z = co.T
nm = [g.name for g in lo.vertex_groups]; gi = {q: i for i, q in enumerate(nm)}; W = np.zeros((n, len(nm)))
for v in me.vertices:
    for g in v.groups: W[v.index, g.group] = g.weight
# the paint under each corner
tex = next(q for m in me.materials for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color']
while tex.is_linked and tex.links[0].from_node.type != 'TEX_IMAGE': tex = next(i for i in tex.links[0].from_node.inputs if i.is_linked)
im = tex.links[0].from_node.image; w, h = im.size; px = np.array(im.pixels[:], 'f').reshape(h, w, -1)[..., :3]; uv = np.zeros(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
lv = np.zeros(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', lv); org = np.zeros(n); cnt = np.zeros(n)
for p in me.polygons:
    L_ = list(p.loop_indices); u = uv[L_]; m = u.mean(0); c = np.mean([px[int(np.clip(b * h, 0, h - 1)), int(np.clip(a * w, 0, w - 1))] for t in (.0, .35, .7) for a, b in m + (u - m) * t], 0)
    o = c[0] > .32 and c[0] > 1.45 * c[1] and c[1] > 1.15 * c[2] and c[0] > 2. * c[2]
    for q in lv[L_]: org[q] += o; cnt[q] += 1
arm = W[:, [i for q, i in gi.items() if 'Arm' in q or 'Hand' in q or 'Finger' in q]].sum(1)
scarf = (org / np.maximum(cnt, 1) >= .5) & (z > .44) & (z < 1.0) & (x > -.13) & (x < .12) & (y < -.05) & (arm < .3)   # to its fringe; the lower sash with the red tassels stays with the coat
key = np.round(co * 2e4).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); any_ = np.zeros(inv.max() + 1, bool); any_[inv[scarf]] = 1; scarf = any_[inv]   # both sides of a paint seam
legs = {q: gi[q] for q in ('UpperLegL', 'LowerLegL', 'UpperLegR', 'LowerLegR')}; new = W.copy(); lg = W[:, list(legs.values())].sum(1); t = S(-.12, .16, x)
for q, i in legs.items(): new[:, i] = np.where(scarf, 0, new[:, i])
new[scarf, legs['UpperLegL']] = (lg * t)[scarf]; new[scarf, legs['UpperLegR']] = (lg * (1 - t))[scarf]
s1, s2 = gi['Sash1'], gi['Sash2']; new[scarf, s1] = new[scarf, s2] = 0; new[scarf] /= np.maximum(new[scarf].sum(1, keepdims=True), 1e-9)
reg = S(1.02, .95, z)
for g, top, bot in ((s1, .98, .75), (s2, .75, .5)):
    k = (reg * np.clip((top - z) / (top - bot), 0, 1) ** .8 * .8)[:, None]; k2 = np.where(scarf[:, None], k, 0); new = new * (1 - k2); new[:, g] += k2[:, 0]
new /= np.maximum(new.sum(1, keepdims=True), 1e-9)
# all his cloth is one welded skin: what changes from bone to bone at one edge tears there, so the change is spread over the neighbours, 40 times (the scarf itself holds more of its own)
ed = np.zeros(len(me.edges) * 2, 'i'); me.edges.foreach_get('vertices', ed); a_, b_ = inv[ed.reshape(-1, 2)].T; k = a_ != b_; a_, b_ = a_[k], b_[k]; m_ = inv.max() + 1
w = np.zeros((m_, len(nm))); w[inv] = new; P = np.zeros((m_, 3)); P[inv] = co; hold = np.zeros(m_, bool); hold[inv] = scarf; am = np.zeros(m_); am[inv] = arm
share = np.where(hold, .3, 1.) * ((np.abs(P[:, 0]) < .24) & (P[:, 2] > .16) & (P[:, 2] < .98) & (P[:, 1] < .3) & (am < .02)) * .6
for _ in range(40):
    s_ = np.zeros_like(w); c_ = np.zeros(m_); np.add.at(s_, a_, w[b_]); np.add.at(s_, b_, w[a_]); np.add.at(c_, a_, 1); np.add.at(c_, b_, 1); w += (s_ / np.maximum(c_, 1)[:, None] - w) * share[:, None]
new = w[inv]; o_ = np.argsort(-new, 1)[:, :4]; r_ = np.arange(n)[:, None]; four = np.zeros_like(new); four[r_, o_] = new[r_, o_]; new = four / four.sum(1, keepdims=True)
# how far neighbouring points part in the step: before and after
E = np.zeros(len(me.edges) * 2, 'i'); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); F = E[((np.abs(co[E][:, :, 0]) < .24) & (co[E][:, :, 2] > .2) & (co[E][:, :, 2] < 1.02)).all(1)]; ln = np.linalg.norm(co[F[:, 0]] - co[F[:, 1]], axis=1)
from mathutils import Matrix
def pose(ww, d):
    X = {}; ang = {'UpperLegL': -d, 'LowerLegL': d * .3, 'UpperLegR': d * .8, 'LowerLegR': d * .9}
    def mat(b):
        if b.name in X: return X[b.name]
        p = mat(b.parent) if b.parent else Matrix.Identity(4); a = np.radians(ang.get(b.name, 0)); T = Matrix.Translation(b.head_local); X[b.name] = p @ T @ Matrix.Rotation(a, 4, 'X') @ T.inverted(); return X[b.name]
    out = np.zeros_like(co)
    for i, q in enumerate(nm):
        b = rig.data.bones.get(q)
        if b and ww[:, i].any(): M = np.array(mat(b)); out += ww[:, i:i + 1] * (co @ M[:3, :3].T + M[:3, 3])
    return out
log('scarf points', int(scarf.sum()), 'x', x[scarf].min().round(3), x[scarf].max().round(3), 'z', z[scarf].min().round(3), z[scarf].max().round(3), 'moved weights', int((np.abs(new - W).max(1) > .02).sum()), 'edges', len(F))
for d in (12, 20, 28, 38): log('thigh', d, 'edges of the cloth pulled over 1 cm longer: was', *[f'{(np.linalg.norm(p[F[:, 0]] - p[F[:, 1]], axis=1) - ln > .01).sum()} (longest +{(np.linalg.norm(p[F[:, 0]] - p[F[:, 1]], axis=1) - ln).max() * 100:.1f} cm)' for p in (pose(W, d), pose(new, d))])
for i in np.nonzero(np.abs(new - W).max(1) > .002)[0].tolist():
    v = me.vertices[i]
    for g in [g.group for g in v.groups]: lo.vertex_groups[g].remove([i])
    top = np.argsort(-new[i])[:4]; tot = new[i, top].sum()
    for g in top:
        if new[i, g] > .002: lo.vertex_groups[int(g)].add([i], float(new[i, g] / tot), 'REPLACE')
import importlib.util; s_ = importlib.util.spec_from_file_location('ltr', os.path.join(HERE, 'lighter', 'lighter.py')); L = importlib.util.module_from_spec(s_); keep = sys.argv; sys.argv = ['x', '--', 'none', 'low']
try: s_.loader.exec_module(L)
except SystemExit: pass
sys.argv = keep; ex = L.glb_json(PUB)['asset'].get('extras')
if WRITE:
    os.makedirs(KEPT, exist_ok=True)
    for p in (PUB, BL):
        q = os.path.join(KEPT, os.path.basename(p))
        if not os.path.exists(q): shutil.copy2(p, q)
out = PUB if WRITE else os.path.join(SCR, 'try', 'elder.glb'); os.makedirs(os.path.dirname(out), exist_ok=True)
for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
for k in (me.shape_keys.key_blocks if me.shape_keys else []): k.value = 0
for q in bpy.data.objects: q.select_set(q in (lo, rig))
bpy.context.view_layer.objects.active = rig
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False, export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False, export_yup=True, export_image_format='WEBP', export_image_quality=88,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10, export_tangents=False, export_extras=False)
if ex: L.glb_patch(out, ex)
if WRITE: bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=BL, compress=True)
J = L.glb_json(out); K = L.glb_json(PUB); log('DONE', time.strftime('%H:%M'), out, os.path.getsize(out), 'bytes', len(me.polygons), 'triangles; like the present file:', [n_['name'] for n_ in J['nodes']] == [n_['name'] for n_ in K['nodes']], [len(j.get('images', [])) for j in (J, K)], [sorted(j['meshes'][0]['primitives'][0]['attributes']) for j in (J, K)], [j['meshes'][0].get('extras') for j in (J, K)], [[a['count'] for a in j['accessors']][:3] for j in (J, K)])
