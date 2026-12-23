# (task AS4, 24 Dec 2026) The second mend of the town's twelve in <who>.blend, exported again as build_meshy_person.py's stage_export does:
#   order line 20  the small sharp patches of the cloth calmed in the paint (lighter/calm.py), so the full, low and far copies all carry it
#   LIDS           the shut lids laid on an even grid over one smooth surface and wearing the person's own skin (Thistle's way, build_thistle_as4.py), not one flat colour with a torn outline
#   LENS           the open mouth's ends stay closed (it opened as a box)
#   baker          a scrap of red cloth floating beside the right hand taken away
#   blender ... --python mend_cloth_as4.py -- all dump; then lighter/calm.py for each (paint/<who>-was.png <who>.npz <who>-calm.png); then
#   node tools/lib/heavy-gate.mjs blender -- blender -b --factory-startup --python mend_cloth_as4.py -- <who,...|all> [try] [copies]     (try: written to _scratch_review/as4/try2, nothing in the game changes)
# The files as they were before it: _scratch_review/as4/before-cloth/ (every run starts from them).
import bpy, os, sys, math, shutil, importlib.util, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..')); PUB = os.path.join(GAME, 'public', 'characters'); SCR = os.path.normpath(os.path.join(GAME, '..', '..', '_scratch_review', 'as4')); KEPT = os.path.join(SCR, 'before-cloth')
def module(p, n): s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
sys.dont_write_bytecode = True
MB = module(os.path.join(HERE, 'build_meshy_person.py'), 'bmp'); L = module(os.path.join(HERE, 'lighter', 'lighter.py'), 'ltr'); B = MB.__dict__
a = sys.argv[sys.argv.index('--') + 1:]; WHO = L.TOWN if a[0] == 'all' else a[0].split(','); TRY = 'try' in a; DUMP = 'dump' in a; OUT = os.path.join(SCR, 'try2') if TRY else PUB
LIDS = L.TOWN; LENS = ('baker', 'weaver')
def log(*x): print('[mend]', *x, flush=True)
# Thistle's lid functions, read from her script; the surface they lie on is the finished face here (her raw source is not kept in a .blend)
T = open(os.path.join(HERE, 'build_thistle_as4.py'), encoding='utf-8').read(); T = T[T.index('def lidskin('):T.index('def stills(')].replace("B['BVHTree'].FromObject(bpy.data.objects[B['name']('Src')], bpy.context.evaluated_depsgraph_get())", 'FACE(lo)').replace('ok = np.isfinite(H)\n', 'ok = np.isfinite(H) & (H > np.nanmedian(H) - .012); H = np.where(ok, H, np.nan)\n')   # (a lock of hair before the eye is not the eye)
# the patch's hue counts more for these two (seagreen's came out pink, the weaver's grey), and seagreen's lids stand 1.5 mm further out: the fit leaves out the points under the hair, and the skin came through there
assert T.count('np.linalg.norm(np.median(col, 0) - tone)') == 1 and T.count('- .0010') == 1; T = T.replace('np.linalg.norm(np.median(col, 0) - tone)', 'np.linalg.norm(np.median(col, 0) - tone) + HUE * np.linalg.norm(np.median(col, 0) / np.median(col, 0).sum() - tone / tone.sum())').replace('- .0010', '- .0010 - LIFT')
def FACE(lo):
    nb = lo['nbody']; co = L.read(lo.data.shape_keys.key_blocks[0].data, 'co', 3); return BVHTree.FromPolygons([tuple(v) for v in co], [tuple(p.vertices) for p in lo.data.polygons if max(p.vertices) < nb])
Q = {'bpy': bpy, 'np': np, 'math': math, 'Vector': Vector, 'B': B, 'FACE': FACE}; assert 'FACE(lo)' in T; exec(compile(T, 'thistle-lids', 'exec'), Q)


def scrap(lo):
    """small loose pieces that hang in the air away from the body, beside the hands: drawn together to a point inside the body"""
    me = lo.data; nb = lo['nbody']; kb = me.shape_keys.key_blocks; co = L.read(kb[0].data, 'co', 3).astype(float); _, inv = np.unique(np.round(co, 4), axis=0, return_inverse=True); inv = inv.ravel(); par = list(range(inv.max() + 1))
    def g(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for p in me.polygons:
        v = [inv[i] for i in p.vertices]
        for q in v[1:]: par[g(v[0])] = g(q)
    c = np.array([g(i) for i in inv]); from collections import Counter
    n = Counter(c[:nb].tolist())
    for k, m in n.items():
        q = np.nonzero(c == k)[0]; mid = co[q].mean(0)
        if m > 60 or not (abs(mid[0]) > .24 and .35 < mid[2] < .75): continue
        gap = np.linalg.norm(co[np.nonzero((c != k) & (np.arange(len(co)) < nb))[0]][:, None] - co[q][None], axis=2).min(); log('loose piece', m, 'points at', mid.round(3), 'from the body', round(float(gap) * 100, 1), 'cm')
        if gap < .008: continue
        hip = np.array([0, .03, mid[2]])
        for s in kb: z = L.read(s.data, 'co', 3); z[q] = hip; s.data.foreach_set('co', z.ravel())
        z = L.read(me.vertices, 'co', 3); z[q] = hip; me.vertices.foreach_set('co', z.ravel()); me.update(); log('taken away')


def lens(lo):
    """below the parting the opening fades to nothing at the mouth's corners, above it too: a lens, not a box"""
    me = lo.data; kb = me.shape_keys.key_blocks; co = L.read(kb[0].data, 'co', 3).astype(float); d = L.read(kb['open'].data, 'co', 3).astype(float) - co; nb = lo['nbody']; cx, m0, k, mw = B['mouth_line'](); sm = B['smooth']; x, z = co[:, 0], co[:, 2]; r = np.abs(x - cx)
    line = m0 + k * (x - cx) ** 2; near = sm(.024, .006, np.abs(z - line)); taper = np.sqrt(np.clip(1 - (r / (mw * 1.02)) ** 2, 0, 1)); taper = np.where(r < mw * .3, 1, taper); f = np.where(np.arange(len(co)) < nb, 1 - near * (1 - taper), 1); was = np.abs(d[:, 2]).max(); d *= f[:, None]
    kb['open'].data.foreach_set('co', (co + d).astype('f').ravel()); log('mouth: points eased', int((f < .98).sum()), 'widest opening', round(was * 1000, 1), '->', round(np.abs(d[:, 2]).max() * 1000, 1), 'mm')


def mend(who):
    os.makedirs(KEPT, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    for p in [os.path.join(HERE, who + '.blend')] + [os.path.join(PUB, who + s + '.glb') for s in ('', '-low', '-far')]:
        t = os.path.join(KEPT, os.path.basename(p))
        if not os.path.exists(t): shutil.copy2(p, t)
    bpy.ops.wm.open_mainfile(filepath=os.path.join(KEPT, who + '.blend')); MB.setup(who); P = MB.P; N = P['Name']; lo = bpy.data.objects[N + 'Low']; rig = bpy.data.objects[N + 'Rig']; me = lo.data; nb = lo['nbody']
    # ── the cloth
    me.calc_loop_triangles(); tv = L.read(me.loop_triangles, 'vertices', 3, 'i'); tl = L.read(me.loop_triangles, 'loops', 3, 'i'); k = (tv < nb).all(1); tv, tl = tv[k], tl[k]; uv = L.read(me.uv_layers.active.data, 'uv', 2); co = L.read(me.vertices, 'co', 3); ca = me.color_attributes[0]; m = L.read(ca.data, 'color', 4)[:, 0]; mk = m[tv] if ca.domain == 'POINT' else m[tl]
    tmp = os.path.join(SCR, 'paint'); os.makedirs(tmp, exist_ok=True); f = os.path.join(tmp, who); U = uv[tl].copy(); U[..., 1] = 1 - U[..., 1]; 
    if DUMP: np.savez(f + '.npz', P=co[tv], U=U, M=mk, chin=P['chin'], who=who)
    im = bpy.data.images[N + 'Colour']; n = im.size[0]; px = np.empty(n * n * 4, 'f'); im.pixels.foreach_get(px); px = px.reshape(n, n, 4)
    if DUMP: new = bpy.data.images.new('tmp', n, n, alpha=False); new.colorspace_settings.name = im.colorspace_settings.name; new.pixels.foreach_set(px.ravel()); new.filepath_raw = f + '-was.png'; new.file_format = 'PNG'; new.save(); log('dumped', who); return   # (lighter/calm.py runs between the two turns, outside Blender: it takes minutes)
    c = bpy.data.images.load(f + '-calm.png'); q = np.empty(n * n * 4, 'f'); c.pixels.foreach_get(q); q = q.reshape(n, n, 4); q[..., 3] = 1; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); bpy.data.images.remove(c); B['_PX'].clear()
    # ── the faces
    if who == 'baker': scrap(lo)
    if who in LENS: lens(lo)
    Q['HUE'] = 5 if who in ('seagreen', 'weaver') else 0; Q['LIFT'] = .0015 if who == 'seagreen' else 0
    if who in LIDS: Q['lids']()
    for x in me.shape_keys.key_blocks: x.value = 0
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
    out = os.path.join(OUT, who + '.glb'); ex = L.glb_json(os.path.join(PUB, who + '.glb'))['asset'].get('extras'); L.only(rig, lo)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False, export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False, export_yup=True, export_image_format='WEBP', export_image_quality=86,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10, export_tangents=False, export_extras=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    L.glb_patch(out, ex); bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT if TRY else HERE, who + '.blend'), compress=True, copy=TRY)
    J, K = L.glb_json(out), L.glb_json(os.path.join(KEPT, who + '.glb')); same = lambda j: ([x['name'] for x in j['nodes']], j['meshes'][0].get('extras'), sorted(j['meshes'][0]['primitives'][0]['attributes']), len(j['images']))
    log('DONE', who, time.strftime('%H:%M'), os.path.getsize(out), 'bytes', len(me.polygons), 'triangles; bones, shapes and maps as before:', same(J) == same(K))


for w in WHO: mend(w)
if 'copies' in a:   # the low and far copies in the same Blender (one place in the line, not two); in a try they are made from and to the try folder
    if TRY: L.PEOPLE = OUT; [shutil.copy2(os.path.join(PUB, w + '.json'), OUT) for w in WHO]; L.PUB = OUT
    for w in WHO:
        for kind in ('low', 'far'): L.make(w, kind, {})
more = os.path.join(SCR, 'after-' + WHO[0] + '.py')
if TRY and os.path.exists(more): exec(compile(open(more, encoding='utf-8').read(), more, 'exec'), {'__name__': 'after'})   # (stills wanted from the same turn)
log('ALL DONE')
