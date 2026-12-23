# (task AS4) what each saved low model is made of: read only, prints one block a person
import bpy, sys, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE)
for who in sys.argv[sys.argv.index('--') + 1:]:
    f = os.path.join(P, '..', 'warden', 'warden.blend') if who == 'warden' else os.path.join(P, who + '.blend')
    bpy.ops.wm.open_mainfile(filepath=os.path.normpath(f)); N = who.capitalize()
    o = bpy.data.objects[N + 'Low']; rig = bpy.data.objects[N + 'Rig']; me = o.data
    co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    print('==', who, 'tris', len(me.polygons), 'maxsides', max(len(p.vertices) for p in me.polygons), 'verts', len(co), 'lo', co.min(0).round(3), 'hi', co.max(0).round(3), 'mw id', o.matrix_world.is_identity, 'nbody', o.get('nbody'))
    print('  mats', [m.name for m in me.materials], 'imgs', [(i.name, tuple(i.size), i.colorspace_settings.name, i.packed_file is not None) for i in bpy.data.images])
    print('  mods', [(m.name, m.type) for m in o.modifiers], 'attrs', [(a.name, a.domain, a.data_type) for a in me.attributes], 'uv', [u.name for u in me.uv_layers], 'customN', me.has_custom_normals)
    # islands
    par = list(range(len(co)))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for e in me.edges:
        a, b = find(e.vertices[0]), find(e.vertices[1])
        if a != b: par[a] = b
    root = np.array([find(i) for i in range(len(co))]); cnt = {}
    for p in me.polygons: r = root[p.vertices[0]]; cnt[r] = cnt.get(r, 0) + 1
    big = sorted(cnt.items(), key=lambda t: -t[1])
    print('  islands', len(big), [(n, *(np.ptp(co[root == r], axis=0) * 100).round(1).tolist(), co[root == r].mean(0).round(2).tolist()) for r, n in big[:14]])
    ed = {}
    for p in me.polygons:
        for k in p.edge_keys: ed[k] = ed.get(k, 0) + 1
    print('  open edges', sum(v == 1 for v in ed.values()), 'of', len(ed), 'nonman', sum(v > 2 for v in ed.values()))
    if me.shape_keys:
        for k in me.shape_keys.key_blocks[1:]:
            d = np.empty(len(co) * 3, 'f'); k.data.foreach_get('co', d); d = np.linalg.norm(d.reshape(-1, 3) - co, axis=1); print('  shape', k.name, 'moves', int((d > 1e-5).sum()), 'max mm', round(float(d.max()) * 1000, 1))
    # texel density: head and body (texels per cm of the colour map)
    uv = np.empty(len(me.loops) * 2, 'f'); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    hb = rig.data.bones['Neck'].tail_local.z; col = max((i for i in bpy.data.images if i.colorspace_settings.name == 'sRGB' and i.size[0]), key=lambda i: i.size[0]); n = col.size[0]
    A = {'head': [0, 0, 0], 'front face': [0, 0, 0], 'body': [0, 0, 0]}
    for p in me.polygons:
        l = list(p.loop_indices)[:3]; a, b, c = uv[l]; ua = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2 * n * n
        for k in (['head'] if p.center.z > hb else ['body']) + (['front face'] if p.center.z > hb and p.normal.y < -.5 else []): A[k][0] += ua; A[k][1] += p.area * 1e4; A[k][2] += 1
    print('  map', n, {k: ('texels/cm', round((v[0] / max(v[1], 1e-9)) ** .5, 1), 'cm2', round(v[1]), 'tris', v[2]) for k, v in A.items()})
    print('  bones', [(b.name, tuple(round(x, 3) for x in b.head_local)) for b in rig.data.bones] if who in ('elder', 'warden', 'baker') else len(rig.data.bones))
