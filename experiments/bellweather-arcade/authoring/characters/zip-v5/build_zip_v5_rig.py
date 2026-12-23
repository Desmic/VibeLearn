# Zip v5 (task ZM1), the second half of build_zip_v5.py (run inside it: its names are here): split, skeleton, hang, scarf, fields, file.
OPENING = {'knuckle': .42, 'middle': .62, 'thumb': .22}      # the curl laid into his resting hands (radians)
HANG = (math.radians(9), math.radians(4), math.radians(7))   # the arms at rest: out, forward, the elbow's bend on top
LOCKS = 20                                                    # (task ZM1, D2: 11 large ones moved as one mass)
SW_UV = {40: (.03, .03, (.30, .13, .15)), 41: (.97, .03, (.97, .95, .92)), 42: (.97, .03, (.97, .95, .92)), 43: (.03, .97, (.78, .40, .42)), 44: (.97, .97, (.72, .42, .40)), 45: (.03, .03, (.30, .13, .15))}      # (45: the dark cup behind it all)


def attr(me, name, dom=None):
    a = me.attributes[name]; v = np.zeros(len(a.data), np.int32); a.data.foreach_get('value', v); return v


def face_uv(P):
    """the face laid flat from in front: how far round from his nose, and which way (no seam anywhere on it)"""
    c = np.array([0, .000, 1.392]); d = P - c; d /= np.linalg.norm(d, axis=1)[:, None]; th = np.arccos(np.clip(d[:, 1], -1, 1)); a = np.arctan2(d[:, 2], d[:, 0]); r = th / 1.55 * .5; return np.c_[.5 + r * np.cos(a), .5 + r * np.sin(a)]


def stage_split():
    """the face's skin becomes its own piece (ZipHead: its own picture, every shape); the hair and the neck another (ZipHair: the
    sculpt's atlas, and the few shapes that reach them). Both keep the unsplit surface's normals, so no line shows between them"""
    hd = obj('ZipHead'); me = hd.data; nv = len(me.vertices)
    for kb in me.shape_keys.key_blocks: kb.value = 0
    vn = np.empty(nv * 3, np.float32); me.vertex_normals.foreach_get('vector', vn); a = me.attributes.new('nrm', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', vn)
    a = me.attributes.new('was', 'INT', 'POINT'); a.data.foreach_set('value', np.arange(nv, dtype=np.int32))
    pc, pt = attr(me, 'piece'), attr(me, 'part'); isface = (pc == 2) | (pt > 0)
    ha = hd.copy(); ha.data = me.copy(); ha.name = 'ZipHair'; ha.data.name = 'ZipHair'; bpy.context.scene.collection.objects.link(ha)
    for o, keep in ((hd, isface), (ha, ~isface)):
        bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep[f.index]], context='FACES')
        if o is hd:                                                              # (the mouth's inside seen from every side)
            p = bm.faces.layers.int['part']; dup = bmesh.ops.duplicate(bm, geom=[f for f in bm.faces if f[p] in (40, 44)]); bmesh.ops.reverse_faces(bm, faces=[g for g in dup['geom'] if isinstance(g, bmesh.types.BMFace)])
        bm.to_mesh(o.data); bm.free()
        n = len(o.data.vertices); v = np.empty(n * 3, np.float32); o.data.attributes['nrm'].data.foreach_get('vector', v); o.data.normals_split_custom_set_from_vertices(v.reshape(-1, 3).tolist()); o.data.update()
        co = coords(o.data)
        for kb in list(o.data.shape_keys.key_blocks[1:]):
            k = np.empty(n * 3, np.float32); kb.data.foreach_get('co', k); m = np.abs(k.reshape(-1, 3) - co).max()
            if m < .00015: o.shape_key_remove(kb)
        log(o.name, len(o.data.polygons), 'tris; shapes', [k.name for k in o.data.shape_keys.key_blocks[1:]])
    # the face's own picture
    me = hd.data; co = coords(me); uv = face_uv(co); pt = attr(me, 'part'); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); U = uv[lv]
    for f in me.polygons:
        if pt[f.index] in SW_UV: U[list(f.loop_indices)] = SW_UV[pt[f.index]][:2]
    me.uv_layers['UVMap'].data.foreach_set('uv', U.astype(np.float32).ravel()); me.materials.clear(); me.materials.append(b4.new_mat('ZipHead'))
    for n in ('ZipHair', 'ZipBody'): obj(n).data.materials.clear(); obj(n).data.materials.append(b4.new_mat('ZipBody'))
    np.savez(os.path.join(W, 'face.npz'), V=co, U=U.reshape(-1, 3, 2), F=lv.reshape(-1, 3), part=pt, N=np.array([v.vector[:] for v in me.attributes['nrm'].data]))


def bones5():
    J, T = joints(); B = []; sy = lambda v: Vector((0, v.y, v.z))
    B += [('Hips', sy(J['Hips']), sy(J['Spine']), None), ('Spine', sy(J['Spine']), sy(J['Spine2']), 'Hips'), ('Chest', sy(J['Spine2']), sy(J['Neck']), 'Spine'), ('Neck', sy(J['Neck']), sy(J['Head']), 'Chest'), ('Head', sy(J['Head']), sy(J['Head']) + Vector((0, 0, .16)), 'Neck')]
    for side, X in (('Left', 'L'), ('Right', 'R')):
        j = lambda r: J[side + r]; e = lambda r: T.get(side + r, J[side + r] + Vector((0, 0, .02)))
        B += [('UpperArm' + X, j('Arm'), j('ForeArm'), 'Chest'), ('LowerArm' + X, j('ForeArm'), j('Hand'), 'UpperArm' + X), ('Hand' + X, j('Hand'), j('HandMiddle1'), 'LowerArm' + X),
              ('Thumb' + X + '1', j('HandThumb2'), j('HandThumb3'), 'Hand' + X), ('Thumb' + X + '2', j('HandThumb3'), e('HandThumb3'), 'Thumb' + X + '1')]
        for f, o in (('Index', 'Index'), ('Middle', 'Middle'), ('Ring', 'Ring'), ('Pinky', 'Little')): B += [(o + X + '1', j('Hand' + f + '1'), j('Hand' + f + '2'), 'Hand' + X), (o + X + '2', j('Hand' + f + '2'), e('Hand' + f + '3'), o + X + '1')]
        B += [('UpperLeg' + X, j('UpLeg'), j('Leg'), 'Hips'), ('LowerLeg' + X, j('Leg'), j('Foot'), 'UpperLeg' + X), ('Foot' + X, j('Foot'), j('ToeBase'), 'LowerLeg' + X)]
    for X, E in json.loads(bpy.context.scene['eyes']).items(): c = Vector(E['c']); B.append(('Eye' + X, c, c + Vector((0, .02, 0)), 'Head'))
    return B + [('Jaw', Vector(JAW), Vector((0, .07, 1.34)), 'Head')]


def stage_rig():
    d, s = np.load(os.path.join(W, 'src.npz')), np.load(os.path.join(W, 'seg.npz')); src_names = [str(x) for x in d['names']]; Wt = d['Wt']; ad = bpy.data.armatures.new('ZipRig'); rig = bpy.data.objects.new('ZipRig', ad); bpy.context.scene.collection.objects.link(rig)
    bd, hd, ha, ey = [obj(n) for n in ('ZipBody', 'ZipHead', 'ZipHair', 'ZipEyes')]
    # the hair's locks: whole blades go together; blades that end near each other are one lock
    co = coords(ha.data); src = attr(ha.data, 'src'); vk = s['vk'][src]; bl = s['blade'][src]; hair = (vk == 1) & (co[:, 2] > 1.30); hc = np.array([0, -.012, 1.43]); q = (co - hc) / np.array([.082, .098, .098]); far = np.linalg.norm(q, axis=1)
    ids = [b for b in np.unique(bl[hair]) if ((bl == b) & hair).sum() > 25]; tips = []
    for b in ids: k = np.nonzero((bl == b) & hair)[0]; tips.append(co[k[far[k] >= np.percentile(far[k], 85)]].mean(0))
    tips = np.array(tips); size = np.array([((bl == b) & hair).sum() for b in ids]); C = [tips[size.argmax()]]
    while len(C) < LOCKS: C.append(tips[np.argmax(np.min([np.linalg.norm(tips - c, axis=1) for c in C], 0) * np.sqrt(size))])
    C = np.array(C)
    for _ in range(30): lab = np.argmin(((tips[:, None] - C[None]) ** 2).sum(2), 1); C = np.array([np.average(tips[lab == i], 0, size[lab == i]) if (lab == i).any() else C[i] for i in range(LOCKS)])
    of = np.full(len(co), -1); near = np.argmin(((co[:, None] - C[None]) ** 2).sum(2), 1); of[hair] = near[hair]
    for b, l in zip(ids, lab): of[(bl == b) & hair] = l
    # (how free a point is: 0 on the scalp and by the face, 1 at the tips)
    kd = KDTree(len(hd.data.vertices)); [kd.insert(v.co, v.index) for v in hd.data.vertices]; kd.balance(); df = np.array([kd.find(p)[2] if h else 0 for p, h in zip(co, hair)]); free = smooth(1.00, np.where(co[:, 1] < -.01, 1.42, 1.62), far) * smooth(.004, .026, df) * hair   # (task ZM1, D2: the short hair behind is let go sooner)
    locks = []
    for i in range(LOCKS):
        k = np.nonzero(of == i)[0]; u = far[k]; root = co[k[u <= np.percentile(u, 25)]].mean(0); tip = co[k[u >= np.percentile(u, 94)]].mean(0); locks.append((root, root * .5 + tip * .5, tip))
    select_only(rig); bpy.ops.object.mode_set(mode='EDIT')
    def bone(n, h, t, p):
        b = ad.edit_bones.new(n); b.head = Vector(h); b.tail = Vector(t) if (Vector(t) - Vector(h)).length > 1e-3 else Vector(h) + Vector((0, 0, .03)); b.roll = 0
        if p: b.parent = ad.edit_bones[p]
    for b in bones5(): bone(*b)
    for i, (r, m, t) in enumerate(locks): bone('Lock%02d1' % i if LOCKS > 99 else 'Lock%s1' % 'abcdefghijklmnopqrstuvwxyz'[i], r, m, 'Head'); bone('Lock%s2' % 'abcdefghijklmnopqrstuvwxyz'[i], m, t, 'Lock%s1' % 'abcdefghijklmnopqrstuvwxyz'[i])
    bpy.ops.object.mode_set(mode='OBJECT'); names = [b.name for b in ad.bones]; col = {n: i for i, n in enumerate(names)}
    A = np.zeros((Wt.shape[0], len(names)), np.float32)
    for j, n in enumerate(src_names):
        for t, k in b4.zip_group(n).items(): A[:, col[t]] += Wt[:, j] * k
    b4.set_weights(bd, names, A[attr(bd.data, 'src')])
    # the neck: Meshy's; from the jaw's height up, all head
    def head_w(o):
        c = coords(o.data); M = A[attr(o.data, 'src')].copy(); M[M.sum(1) < 1e-6, col['Head']] = 1; k = smooth(1.292, 1.338, c[:, 2] - .35 * np.maximum(c[:, 1], 0) + .012); k = np.maximum(k, smooth(.02, .06, c[:, 1])) if o is hd else k; H = np.zeros_like(M); H[:, col['Head']] = 1; return M * (1 - k[:, None]) + H * k[:, None], c
    Mh, ch = head_w(hd); Mh[:] = 0; Mh[:, col['Head']] = 1; b4.set_weights(hd, names, Mh); Ma, ca = head_w(ha)
    onface = np.array([kd.find(p)[2] < .012 for p in ca]); edge = np.array([1 - min(1., max(0., (kd.find(p)[2] - .001) / .018)) for p in ca]); H = np.zeros_like(Ma); H[:, col['Head']] = 1; Ma = Ma * (1 - edge[:, None]) + H * edge[:, None]
    for i in np.nonzero(free > .001)[0]:
        l = 'abcdefghijklmnopqrstuvwxyz'[of[i]]; u = free[i]; a = smooth(0, .5, u); b = smooth(.45, 1., u); Ma[i] *= 1 - a; Ma[i, col['Lock%s1' % l]] += a * (1 - b); Ma[i, col['Lock%s2' % l]] += a * b
    b4.set_weights(ha, names, Ma); a = ha.data.attributes.new('tip', 'FLOAT', 'POINT'); a.data.foreach_set('value', (hair * np.clip((far - .95) / .9, 0, 1)).astype(np.float32)); a = ha.data.attributes.new('hair', 'INT', 'POINT'); a.data.foreach_set('value', hair.astype(np.int32))
    ce = coords(ey.data); We = np.zeros((len(ce), len(names)), np.float32); We[:, col['EyeR']] = ce[:, 0] > 0; We[:, col['EyeL']] = ce[:, 0] <= 0; b4.set_weights(ey, names, We)
    for o in (bd, hd, ha, ey): m = o.modifiers.new('Armature', 'ARMATURE'); m.object = rig
    log('rig:', len(names), 'bones;', LOCKS, 'locks over', int((free > .001).sum()), 'hair points')


def stage_hang():
    """the arms down at his sides from the sculpt's level arms (volume kept, so the shoulders do not pinch), the fingers curled easy"""
    rig = obj('ZipRig'); select_only(rig); bpy.ops.object.mode_set(mode='POSE'); PB = rig.pose.bones; ax = {}
    def turn(pb, R):
        bpy.context.view_layer.update(); M = pb.matrix.copy(); loc = M.translation.copy(); N = R.to_4x4() @ Matrix.Translation(-loc) @ M; N.translation = loc; pb.rotation_mode = 'QUATERNION'; pb.matrix = N; bpy.context.view_layer.update()
    for s, X in ((-1, 'L'), (1, 'R')):
        for bn in b4.FINGERS:                                                     # (palms down in the sculpt: a curl turns a finger down)
            for k in '12':
                pb = PB[bn + X + k]; bpy.context.view_layer.update(); d = (pb.tail - pb.head).normalized(); palm = Vector((0, 0, -1)) if bn != 'Thumb' else Vector((0, -.75, -.65)).normalized(); a = d.cross(palm).normalized(); turn(pb, Matrix.Rotation(OPENING['thumb' if bn == 'Thumb' else 'knuckle' if k == '1' else 'middle'], 3, a)); ax[bn + X + k] = pb.matrix.to_3x3().inverted() @ a
        for bn, extra in (('UpperArm', 0), ('LowerArm', HANG[2])):
            pb = PB[bn + X]; bpy.context.view_layer.update(); cur = (pb.tail - pb.head).normalized(); want = Vector((s * math.sin(HANG[0]), math.sin(HANG[1] + extra), -math.cos(HANG[0]))).normalized(); turn(pb, cur.rotation_difference(want).to_matrix())
        PB['Hand' + X].rotation_mode = 'QUATERNION'
    bpy.context.view_layer.update(); world = {n: (PB[n].matrix.to_3x3() @ v).normalized() for n, v in ax.items()}; bpy.ops.object.mode_set(mode='OBJECT')
    for n in ('ZipBody',):
        o = obj(n); m = next(m for m in o.modifiers if m.type == 'ARMATURE'); m.use_deform_preserve_volume = True; select_only(o); bpy.ops.object.modifier_apply(modifier=m.name)
    select_only(rig); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    m = obj('ZipBody').modifiers.new('Armature', 'ARMATURE'); m.object = rig
    # what the volume-keeping leaves as a bulge round the shoulders, eased
    bd = obj('ZipBody'); co = coords(bd.data); J = {b.name: b.head_local for b in rig.data.bones}; w = np.zeros(len(co))
    for X in 'LR': q = np.linalg.norm(co - np.array(J['UpperArm' + X]) + np.array([0, 0, .02]), axis=1); w = np.maximum(w, smooth(.11, .05, q))
    F = np.array([p.vertices[:] for p in bd.data.polygons]); E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); dg = np.bincount(E.ravel(), minlength=len(co))[:, None].clip(1)
    for i in range(10):
        a = np.zeros_like(co); np.add.at(a, E[:, 0], co[E[:, 1]]); np.add.at(a, E[:, 1], co[E[:, 0]]); co = co + (a / dg - co) * (w * (.5 if i % 2 == 0 else -.48))[:, None]
    b4.set_coords(bd.data, co); bd.data.update(); bpy.context.scene['fingerAxes'] = json.dumps({n: list(v) for n, v in world.items()}); log('arms hung; hands at', [round(v, 3) for v in J['HandR']])


def stage_ring():
    """the light in his chest: a ring set in the sculpt's own socket"""
    s = np.load(os.path.join(W, 'seg.npz')); P, L = s['P'], s['L']; front = (np.abs(P[:, 0] + SHIFT) < .003) & (np.abs(P[:, 2] - 1.180) < .003) & (P[:, 1] > 0); lab = np.bincount(L[front]).argmax(); Q = P[L == lab] + np.array([SHIFT, 0, 0]); c = Q.mean(0); _, _, vt = np.linalg.svd(Q - c, full_matrices=False); n = vt[2] if vt[2][1] > 0 else -vt[2]; e = Q - c; e -= np.outer(e @ n, n); r = float(np.percentile(np.linalg.norm(e, axis=1), 96)); log('ring: socket at', c.round(4), 'normal', n.round(3), 'r %.4f' % r)
    c[0] = 0; n[0] = 0; n /= np.linalg.norm(n); r = min(max(r, .016), .026); bpy.context.scene['ring'] = json.dumps({'c': c.tolist(), 'n': n.tolist(), 'r': r}); bm = bmesh.new(); C, N = Vector(c), Vector(n); q = Vector((0, 0, 1)).rotation_difference(N); rings = []; tree = BVHTree.FromPolygons([v.co[:] for v in obj('ZipBody').data.vertices], [p.vertices[:] for p in obj('ZipBody').data.polygons])
    lift = max((h - C).dot(N) for h in (tree.ray_cast(C + N * .1 + q @ Vector((math.cos(a), math.sin(a), 0)) * r, -N, .2)[0] for a in np.linspace(0, 6.2, 40)) if h) + .0004
    for i in range(56):
        a = 2 * math.pi * i / 56; ca = q @ Vector((math.cos(a), math.sin(a), 0)); p = C + ca * r + N * lift; rings.append([bm.verts.new(p + ca * (.0030 * math.cos(2 * math.pi * j / 10)) + N * (.0024 * math.sin(2 * math.pi * j / 10))) for j in range(10)])
    for i in range(56):
        for j in range(10): bm.faces.new((rings[i][j], rings[(i + 1) % 56][j], rings[(i + 1) % 56][(j + 1) % 10], rings[i][(j + 1) % 10]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new('ZipRing'); bm.to_mesh(me); bm.free(); me.shade_smooth(); o = bpy.data.objects.new('ZipRing', me); bpy.context.scene.collection.objects.link(o); me.materials.append(b4.new_mat('ZipRing', (.12, .8, .76)))
    g = o.vertex_groups.new(name='Chest'); g.add(range(len(me.vertices)), 1, 'REPLACE'); m = o.modifiers.new('Armature', 'ARMATURE'); m.object = obj('ZipRig')


def stage_scarf():
    """a long cloth wound twice round his neck and knotted behind, where the game hangs its two long tails (src/kit/cloth-strip.ts).
    Each turn is a soft roll of cloth with folds that run round it, resting on his collar and dipping in front"""
    V, F = [], []
    for n in ('ZipBody', 'ZipHair'): o = obj(n); F += [[i + len(V) for i in p.vertices] for p in o.data.polygons]; V += [v.co[:] for v in o.data.vertices]
    tree = BVHTree.FromPolygons(V, F); bm = bmesh.new(); N, M = 96, 26; cx, cy = 0., -.004; ang = [2 * math.pi * i / N for i in range(N)]
    def soft(x, k=3):
        x = np.array(x)
        for _ in range(k): x = .25 * np.roll(x, 1) + .5 * x + .25 * np.roll(x, -1)
        return x
    def neck(a, z): d = Vector((math.cos(a), math.sin(a), 0)); h = tree.ray_cast(Vector((cx, cy, z)) + d * .085, -d, .085); return .085 - h[3] if h[0] else .045
    def floor(x, y): h = tree.ray_cast(Vector((x, y, 1.330)), Vector((0, 0, -1)), .3); return h[0].z if h[0] and h[0].z < 1.30 else 1.2
    #        height  dip in front  rise behind  gap   half height  half thickness  lean  turn of the folds
    for z0, dip, back, gap, hh, th, lean, m in ((1.262, .030, .006, .020, .027, .0125, .34, 1.), (1.292, .014, .008, .008, .024, .0105, .16, 2.)):
        r = soft([max(neck(a, z0 + q) for q in (-.012, 0, .012)) + gap for a in ang], 5); z = np.array([z0 - dip * max(0, math.sin(a)) ** 1.5 + back * max(0, -math.sin(a)) for a in ang])
        low = np.array([max(floor(cx + (q + e) * math.cos(a), cy + (q + e) * math.sin(a)) for e in (0, .012)) for a, q in zip(ang, r)]); z = soft(np.maximum(z, low + hh * .62), 5); rows = []
        for i, a in enumerate(ang):
            d = Vector((math.cos(a), math.sin(a), 0)); up = (Vector((0, 0, 1)) - d * lean).normalized(); out = (d + Vector((0, 0, 1)) * lean).normalized(); c = Vector((cx, cy, z[i])) + d * r[i]; row = []
            for j in range(M):
                f = 2 * math.pi * j / M; fold = .0030 * math.sin(4 * f + m * 2 * a + 1.2 * math.sin(2 * a + m)) + .0018 * math.sin(7 * f - 3 * a + m) ; w = 1 + .16 * math.sin(3 * a + m * 1.7) + .08 * math.sin(7 * a); k = max(0., math.cos(f)); row.append(bm.verts.new(c + up * (math.sin(f) * hh * w) + out * (math.cos(f) * th * w + fold * (.35 + .9 * k))))
            rows.append(row)
        for i in range(N):
            for j in range(M): bm.faces.new((rows[i][j], rows[(i + 1) % N][j], rows[(i + 1) % N][(j + 1) % M], rows[i][(j + 1) % M]))
    # the knot, behind and a little to his left: a small tight roll over the two turns
    kc = Vector((-.022, cy - neck(-1.9, 1.275) - .030, 1.272)); nk = len(bm.verts); vs = bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=1)['verts']
    for v in vs: p = v.co.copy(); f = 1 + .10 * math.sin(6 * math.atan2(p.z, p.x) + 5 * p.y) + .05 * math.sin(9 * p.x); v.co = kc + Vector((p.x * .024 * f, p.y * .016 * f, p.z * .021 * f))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.verts.index_update(); knot = [v.index for v in vs]; me = bpy.data.meshes.new('ZipScarf'); bm.to_mesh(me); bm.free(); me.shade_smooth(); o = bpy.data.objects.new('ZipScarf', me); bpy.context.scene.collection.objects.link(o); me.materials.append(b4.new_mat('ZipScarf', tuple(x ** 2.2 for x in b4.PERSIMMON), rough=.8)); rig = obj('ZipRig')
    co = coords(me); up = smooth(1.245, 1.300, co[:, 2]); gn, gc = o.vertex_groups.new(name='Neck'), o.vertex_groups.new(name='Chest')
    for i, u in enumerate(up): gn.add([i], .2 + .6 * float(u), 'REPLACE'); gc.add([i], .8 - .6 * float(u), 'REPLACE')
    m = o.modifiers.new('Armature', 'ARMATURE'); m.object = rig; log('scarf:', len(me.polygons), 'faces; the knot at', [round(v, 3) for v in kc]); bpy.context.scene['knot'] = list(kc)


def stage_fields():
    """as v4's: uv1 = (metres over his skin from the ring, the lane round the limb); Color = (0, region, the hair's height, 1)"""
    import heapq
    R = json.loads(bpy.context.scene['ring']); c = Vector(R['c']); n = Vector(R['n']); q = Vector((0, 0, 1)).rotation_difference(n); a1, a2 = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0)); rig = obj('ZipRig'); O = [obj(x) for x in ('ZipBody', 'ZipHair', 'ZipHead')]
    key, at, ids = {}, [], []
    for o in O:
        k = []
        for p in coords(o.data):
            t = (round(p[0] * 2e4), round(p[1] * 2e4), round(p[2] * 2e4))
            if t not in key: key[t] = len(at); at.append(p)
            k.append(key[t])
        ids.append(np.array(k))
    P = np.array(at); nb = [[] for _ in P]
    for o, k in zip(O, ids):
        e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get('vertices', e); e = k[e.reshape(-1, 2)]; l = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1)
        for (x, y), d in zip(e.tolist(), l.tolist()): nb[x].append((y, d)); nb[y].append((x, d))
    dist = [1e9] * len(P); heap = []; d = P - np.array(c); up = d @ np.array(n); rr = np.linalg.norm(d - np.outer(up, np.array(n)), axis=1)
    for i in np.nonzero((np.abs(up) < .025) & (rr < R['r'] * 1.3))[0]: dist[i] = 0.; heap.append((0., int(i)))
    while heap:
        h, i = heapq.heappop(heap)
        if h > dist[i]: continue
        for j, l in nb[i]:
            if h + l < dist[j]: dist[j] = h + l; heapq.heappush(heap, (h + l, j))
    dist = np.array(dist); far = dist > 1e8; log('fields: farthest %.2f m, not reached %d' % (dist[~far].max(), far.sum())); dist[far] = 1.2; ax = {}
    for b in rig.data.bones:
        t = (b.tail_local - b.head_local).normalized(); ref = Vector((0, 1, 0)) - t * t.y
        if ref.length < 1e-3: ref = Vector((1, 0, 0)) - t * t.x
        ref.normalize(); ax[b.name] = (b.head_local, ref, t.cross(ref))
    for o, k in zip(O, ids):
        me = o.data; vg = {g.index: g.name for g in o.vertex_groups}; nv = len(me.vertices); lane = np.zeros(nv); col = np.zeros((nv, 4), np.float32); col[:, 3] = 1; co = coords(me); u = np.minimum(dist[k], 4.); hair = np.zeros(nv, np.int32); tip = np.zeros(nv, np.float32)
        if o.name == 'ZipHair': hair = attr(me, 'hair'); me.attributes['tip'].data.foreach_get('value', tip); u = u + 3 * tip ** 2 * hair; col[:, 2] = tip * hair
        if o.name == 'ZipHead': e = (co[:, 0] / .058) ** 2 + ((co[:, 2] - 1.392) / .07) ** 2; u = u + 1.6 * smooth(1.25, .55, e) * smooth(0, .04, co[:, 1])
        for v in me.vertices:
            gs = sorted(((g.weight, vg[g.group]) for g in v.groups), reverse=True); top = gs[0][1] if gs else 'Chest'; h, r1, r2 = ax['Hips' if top in ('Chest', 'Spine') else top]
            if top in ('Chest', 'Spine', 'Hips'): d = v.co - c; lane[v.index] = (math.atan2(d.dot(a2), d.dot(a1)) / (2 * math.pi)) % 1
            else: p = v.co - h; lane[v.index] = (math.atan2(p.dot(r2), p.dot(r1)) / (2 * math.pi)) % 1
            col[v.index, 1] = 1. if o.name == 'ZipHead' else .75 if top in ('Head', 'Neck') or top.startswith('Lock') else .5 if top.startswith(('Hand',) + b4.FINGERS) else .25 if 'Arm' in top else 0.
        lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); uv = me.uv_layers.get('Field') or me.uv_layers.new(name='Field'); uv.data.foreach_set('uv', np.c_[u, lane][lv].astype(np.float32).ravel()); me.uv_layers.active_index = 0
        for l in me.uv_layers: l.active_render = l.name != 'Field'
        ca = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', col.ravel()); me.color_attributes.active_color = ca


TIERS = [('', None, None), ('-mid', 38000, 10000), ('-low', 11000, 3400)      # (task ZM1, R4: Low no heavier than v4's: 52,515)
        ]


def stage_export():
    rig = obj('ZipRig'); full = {n: obj(n) for n in ('ZipBody', 'ZipHair', 'ZipHead', 'ZipEyes', 'ZipRing', 'ZipScarf')}; info = None; bones = rig.data.bones
    for o in full.values():
        o.parent = rig
        if o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks: k.value = 0
    for tag, nb, nh in TIERS:
        P = dict(full); made = []
        if nb:
            for n, want in (('ZipBody', nb), ('ZipHair', nh)):
                src = full[n]; src.name = n + 'Full'; o = src.copy(); o.data = src.data.copy(); o.name = n; bpy.context.scene.collection.objects.link(o); made.append((n, src, o)); P[n] = o; keys = {}
                if o.data.shape_keys:
                    base = coords(src.data)
                    for k in src.data.shape_keys.key_blocks[1:]: a = np.empty(len(base) * 3, np.float32); k.data.foreach_get('co', a); keys[k.name] = a.reshape(-1, 3) - base
                    select_only(o); bpy.ops.object.shape_key_remove(all=True)
                select_only(o); m = o.modifiers.new('D', 'DECIMATE'); m.ratio = want / len(o.data.polygons); bpy.ops.object.modifier_move_to_index(modifier='D', index=0); bpy.ops.object.modifier_apply(modifier='D')
                if keys:
                    kd = KDTree(len(src.data.vertices)); [kd.insert(v.co, v.index) for v in src.data.vertices]; kd.balance(); near = [kd.find(v.co)[1] for v in o.data.vertices]; c = coords(o.data); o.shape_key_add(name='Basis', from_mix=False)
                    for k, d in keys.items(): b = o.shape_key_add(name=k, from_mix=False); b.data.foreach_set('co', (c + d[near]).astype(np.float32).ravel()); b.value = 0
        if tag == '-low':      # (task ZM1, R4) his scarf's wrap and eyes for a phone, and the head's skin behind the face (under his hair); the face itself keeps every point
            for n, want in (('ZipScarf', 2600), ('ZipEyes', 1700), ('ZipRing', 400), ('ZipHead', None)):
                src = full[n]; src.name = n + 'Full'; o = src.copy(); o.data = src.data.copy(); o.name = n; bpy.context.scene.collection.objects.link(o); made.append((n, src, o)); P[n] = o; keys = {}
                if n == 'ZipEyes':      # (what of a ball never comes round to the opening)
                    E = json.loads(bpy.context.scene['eyes']); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f_ for f_ in bm.faces if f_.calc_center_median().y < E['R' if f_.calc_center_median().x > 0 else 'L']['c'][1] - .006], context='FACES'); bm.to_mesh(o.data); bm.free()
                co = coords(o.data); base = co.copy()
                if o.data.shape_keys:
                    for k in src.data.shape_keys.key_blocks[1:]: a = np.empty(len(base) * 3, np.float32); k.data.foreach_get('co', a); keys[k.name] = a.reshape(-1, 3) - base
                    select_only(o); bpy.ops.object.shape_key_remove(all=True)
                select_only(o); m = o.modifiers.new('D', 'DECIMATE'); o.data.calc_loop_triangles(); tr = len(o.data.loop_triangles)
                if n == 'ZipHead':      # (free: behind the cheeks, under the jaw, over the brows; the shapes there are broad, so a nearest point's move serves)
                    ax_ = np.abs(co[:, 0]); part_ = vert_parts(o.data); free = (part_ == 0) & ((co[:, 1] < .045) | (co[:, 2] > 1.476) | (co[:, 2] < 1.335)); vg = o.vertex_groups.new(name='Free'); [vg.add([int(i)], 1, 'REPLACE') for i in np.nonzero(free)[0]]
                    fr = np.array([free[list(p.vertices)].all() for p in o.data.polygons]).sum(); m.vertex_group = 'Free'; m.vertex_group_factor = 1000; want = tr - fr * .8; log('low head: free', int(fr), 'of', tr)
                a = o.data.attributes.new('idx0', 'INT', 'POINT'); a.data.foreach_set('value', np.arange(len(co), dtype=np.int32)); m.ratio = min(1, want / tr); bpy.ops.object.modifier_move_to_index(modifier='D', index=0); bpy.ops.object.modifier_apply(modifier='D')
                if n == 'ZipHead': o.vertex_groups.remove(o.vertex_groups['Free'])
                if keys:
                    kd = KDTree(len(src.data.vertices)); [kd.insert(v.co, v.index) for v in src.data.vertices]; kd.balance(); near = np.array([kd.find(v.co)[1] for v in o.data.vertices]); c = coords(o.data); i0 = np.clip(attr(o.data, 'idx0'), 0, len(base) - 1); near = np.where(np.linalg.norm(base[i0] - c, axis=1) < 1e-5, i0, near); o.shape_key_add(name='Basis', from_mix=False)      # (his closed lips lie on each other: a point goes by its own number, not by its place)
                    for k, d in keys.items(): b = o.shape_key_add(name=k, from_mix=False); b.data.foreach_set('co', (c + d[near]).astype(np.float32).ravel()); b.value = 0
                o.data.attributes.remove(o.data.attributes['idx0'])
        path = OUT.replace('.glb', tag + '.glb'); bpy.ops.object.select_all(action='DESELECT'); tris = {}
        for o in list(P.values()) + [rig]: o.select_set(True)
        for n, o in P.items(): o.data.calc_loop_triangles(); tris[n] = len(o.data.loop_triangles)
        bpy.context.view_layer.objects.active = P['ZipBody']
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_skins=True, export_animations=False, export_morph=True, export_morph_normal=False, export_vertex_color='NAME', export_vertex_color_name='Color', export_all_vertex_colors=False,
                                  export_image_format='WEBP', export_image_quality=88, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=8, export_draco_position_quantization=15, export_draco_normal_quantization=10, export_draco_texcoord_quantization=13, export_draco_generic_quantization=9)
        b4.glb_patch(path, {'source': 'Meshy (Pro, customer-owned, private licence): authoring/characters/ai/zip-v5; built in authoring/characters/zip-v5/build_zip_v5.py'}); b4.quantize_morphs(path); log('exported', os.path.basename(path), os.path.getsize(path), 'bytes', sum(tris.values()), 'tris', tris)
        for n, src, o in made: bpy.data.objects.remove(o); src.name = n
        if info is None:
            g = lambda v: [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]; crown = max(v.co.z for v in full['ZipHair'].data.vertices); names = [b.name for b in bones]; v4 = json.load(open(os.path.join(GAME, 'public', 'characters', 'zip-v4.json'), encoding='utf-8')); fa = json.loads(bpy.context.scene['fingerAxes'])
            info = {'height': round(crown, 4), 'headTop': round(crown - .02, 4), 'head': 1.42, 'chest': round(bones['Chest'].head_local.z + .06, 4), 'order': v4['order'], 'bones': names, 'joints': {n: [*g(bones[n].head_local), bones[n].parent.name if bones[n].parent else None] for n in names}, 'fingerAxes': {n: g(v) for n, v in fa.items()},
                    'shapes': {n: [k.name for k in o.data.shape_keys.key_blocks[1:]] for n, o in full.items() if o.data.shape_keys}, 'feelings': v4['feelings'], 'hairTip': 'colorB', 'ring': g(json.loads(bpy.context.scene['ring'])['c']), 'knot': g(bpy.context.scene['knot']), 'triangles': {}, 'built': 'authoring/characters/zip-v5/build_zip_v5.py'}
        info['triangles'][tag or 'high'] = tris
    json.dump(info, open(OUT.replace('.glb', '.json'), 'w', encoding='utf-8', newline='\n'), indent=1); log('height', info['height'])


STAGES += ['split', 'rig', 'hang', 'ring', 'scarf', 'fields', 'export']
