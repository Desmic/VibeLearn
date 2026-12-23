# Zip v5 (task ZM1), step 3 of 4: the sculpt made into a face that lives, a rigged body, and the game's file.
#   blender -b --factory-startup --python build_zip_v5.py -- <work dir> [upto] [start]
# (after dump_v5.py and seg_v5.py; maps_v5.py follows.) Reuses v4's builder (../zip-v4/build_zip_v4.py) for what holds: the parted
# mouth, the scarf, the rig's names, the hang of the arms, the small tools. Frame: Z up, he faces +Y, his left is -x, feet at 0, metres.
import bpy, bmesh, os, sys, json, math, time, numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', 'zip-v4')]
import build_zip_v4 as b4
from build_zip_v4 import coords, smooth, obj, select_only, vert_parts, inside_poly
GAME = b4.GAME; ARGS = sys.argv[sys.argv.index('--') + 1:]; W = ARGS[0]; OUT = os.environ.get('ZM1_OUT', os.path.join(GAME, 'public', 'characters', 'zip-v5.glb'))
SHIFT = .0024            # his face's middle in the sculpt lies at x -.0024
CUT = 1.285              # the body below, the head (neck, hair, face) above
b4.log = lambda *a: print('[v5]', *a, flush=True); log = b4.log

# ── measured on the paint (|x| from his face's middle, z): the opening of an eye, both eyes averaged; the line of the mouth ──
EYE_TOP = [(.0195, 1.4080), (.0222, 1.4175), (.0262, 1.4248), (.0310, 1.4292), (.0370, 1.4313), (.0440, 1.4315), (.0500, 1.4295), (.0555, 1.4258), (.0598, 1.4222), (.0612, 1.4203)]
EYE_BOT = [(.0612, 1.4203), (.0590, 1.4165), (.0545, 1.4117), (.0490, 1.4082), (.0425, 1.4063), (.0360, 1.4054), (.0290, 1.4056), (.0230, 1.4066), (.0195, 1.4080)]
EYE_C = (.0405, 1.4185)
LASH = .0052             # the painted lash's depth over the opening
b4.MOUTH.update(xs=(0, .010, .018, .022, .026, .028), zs=(1.3613, 1.3614, 1.3609, 1.3608, 1.3615, 1.3621), corner=.0275)


def mesh_obj(name, V, F):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.shade_smooth(); return o


def joints():
    d = json.load(open(os.path.join(W, 'joints.json'))); return {k: Vector((v[0] + SHIFT, v[1], v[2])) for k, v in d['J'].items()}, {k: Vector((v[0] + SHIFT, v[1], v[2])) for k, v in d['T'].items()}


def stage_load():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    d, s = np.load(os.path.join(W, 'src.npz')), np.load(os.path.join(W, 'seg.npz')); V = s['V'].copy(); V[:, 0] += SHIFT; F = d['F']; U = d['U']; vk = s['vk']; blade = s['blade']
    hi = mesh_obj('High', V, F); hi.hide_render = True
    cz = V[F][:, :, 2].mean(1); arm = np.abs(V[F][:, :, 0]).mean(1) > .2; head = (cz > CUT) & ~arm
    kf = np.array([np.bincount(vk[f], minlength=3).argmax() for f in F])
    # (the shoulders' plates that rise over the cut stay with the body: only what is joined to the head goes with it)
    for name, sel in (('ZipBody', ~head), ('ZipHead', head)):
        f = F[sel]; ids, inv = np.unique(f, return_inverse=True); o = mesh_obj(name, V[ids], inv.reshape(-1, 3)); me = o.data
        uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', U[sel].reshape(-1, 2).astype(np.float32).ravel())
        a = me.attributes.new('src', 'INT', 'POINT'); a.data.foreach_set('value', ids.astype(np.int32)); a = me.attributes.new('piece', 'INT', 'FACE'); a.data.foreach_set('value', kf[sel].astype(np.int32))
        if name == 'ZipHead': bm = bmesh.new(); bm.from_mesh(me); log('head: loose bits put back', isl(bm, me, o)); bm.free()
        im = bpy.data.images.load(os.path.join(W, 'col.png'), check_existing=True); me.materials.append(b4.new_mat('Sculpt', image=im))
        log(name, len(me.polygons), 'tris', np.bincount(kf[sel]))


def isl(bm, me, o):
    """pieces over the cut that are not the head (the shoulders' plates) go back to the body"""
    seen = set(); comps = []
    for f0 in bm.faces:
        if f0 in seen: continue
        comp = [f0]; seen.add(f0); i = 0
        while i < len(comp):
            for e in comp[i].edges:
                for g in e.link_faces:
                    if g not in seen: seen.add(g); comp.append(g)
            i += 1
        comps.append(comp)
    comps.sort(key=len, reverse=True); drop = [f.index for c in comps[1:] for f in c]
    if drop:
        o2 = o.copy(); o2.data = me.copy(); bpy.context.scene.collection.objects.link(o2)
        for x, keep in ((o, False), (o2, True)):
            b = bmesh.new(); b.from_mesh(x.data); b.faces.ensure_lookup_table(); k = set(drop); bmesh.ops.delete(b, geom=[f for f in b.faces if (f.index in k) != keep], context='FACES'); b.to_mesh(x.data); b.free()
        bd = obj('ZipBody'); select_only(bd, o2); bpy.context.view_layer.objects.active = bd; bpy.ops.object.join()
        b = bmesh.new(); b.from_mesh(bd.data); bmesh.ops.remove_doubles(b, verts=[v for v in b.verts if v.co.z > CUT - .01], dist=1e-7); b.to_mesh(bd.data); b.free()
    return len(drop)


# ── eyes ──
def spline(P, n):
    P = np.array(P); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t /= t[-1]; u = np.linspace(0, 1, n); m = np.gradient(P, t, axis=0); k = np.clip(np.searchsorted(t, u, 'right') - 1, 0, len(t) - 2); h = t[k + 1] - t[k]; s = ((u - t[k]) / h)[:, None]; h = h[:, None]
    return (2 * s ** 3 - 3 * s ** 2 + 1) * P[k] + (s ** 3 - 2 * s ** 2 + s) * h * m[k] + (-2 * s ** 3 + 3 * s ** 2) * P[k + 1] + (s ** 3 - s ** 2) * h * m[k + 1]


TOP, BOT = spline(EYE_TOP, 200), spline(EYE_BOT, 200)
ztop = lambda ax: np.interp(ax, TOP[:, 0], TOP[:, 1]); zbot = lambda ax: np.interp(ax, BOT[::-1, 0], BOT[::-1, 1])


def outline(s): P = np.r_[TOP[:-1], BOT[:-1]]; return np.c_[P[:, 0] * s, P[:, 1]]


def front(tree, x, z):
    h = tree.ray_cast(Vector((x, .3, z)), Vector((0, -1, 0)), 1); return h[0]


def stage_eyes():
    hd = obj('ZipHead'); me = hd.data; tree = b4.high_bvh(); eyes = {}
    bm = bmesh.new(); bm.from_mesh(me); part = bm.faces.layers.int.new('part'); src = bm.verts.layers.int['src']
    fits = []
    for s in (1, -1):
        G_ = np.array([(x, z) for x in np.linspace(.02, .061, 40) for z in np.linspace(1.405, 1.432, 30)]); G_[:, 0] *= s; G_ = G_[inside_poly(G_, outline(s))]
        P = np.array([p[:] for p in (front(tree, x, z) for x, z in G_) if p is not None]); C, R = b4.fit_sphere(P); fits.append((abs(C[0]), C[1], C[2], R)); log('eye', s, 'the bulge is a ball: centre', C.round(4), 'r %.4f' % R, 'rms %.2f mm' % (1000 * np.sqrt(((np.linalg.norm(P - C, axis=1) - R) ** 2).mean())))
    # one ball for both sides (mirrored), a little smaller than the sculpt's bulge, set so its front stands where the bulge's does
    f = np.mean(fits, 0); R = float(f[3]) - .0004; C0 = (float(f[0]) + .002, float(f[1]), float(f[2]))      # (its middle nearer the nose than the opening's, as the sculpt has it: the iris is painted where the sculpt's is); log('balls: r %.4f at' % R, np.round(C0, 4))
    for s in (1, -1):
        C = Vector((s * C0[0], C0[1], C0[2])); O = outline(s); cx, cz = s * EYE_C[0], EYE_C[1]
        # finer skin round the eye (rows enough for a lid that slides), then the opening cut
        b4.refine(bm, lambda p: p.y > .03 and abs(p.x - cx) < .030 and 1.398 < p.z < 1.452, .0021, passes=4); b4.refine(bm, lambda p: p.y > .03 and abs(p.x - cx) < .026 and 1.402 < p.z < 1.438, .0013, passes=3)
        cen = [f_ for f_ in bm.faces if f_.calc_center_median().y > .03 and abs(f_.calc_center_median().x - cx) < .03]; q = np.array([f_.calc_center_median()[:] for f_ in cen]); ins = inside_poly(q[:, [0, 2]], O)
        bmesh.ops.delete(bm, geom=[f_ for f_, i in zip(cen, ins) if i], context='FACES_ONLY'); bmesh.ops.delete(bm, geom=[e for e in bm.edges if not e.link_faces], context='EDGES_FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        near = lambda v: v.co.y > .03 and ((v.co.x - cx) / .028) ** 2 + ((v.co.z - cz) / .022) ** 2 < 1
        for _ in range(20):
            bad = [v for v in bm.verts if v.is_boundary and near(v) and sum(e.is_boundary for e in v.link_edges) > 2]
            if not bad: break
            bmesh.ops.delete(bm, geom=list({f_ for v in bad for f_ in v.link_faces}), context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        loops = b4.boundary_loops([v for v in bm.verts if v.is_boundary and near(v)]); order = loops[0]
        # the edge laid on the outline: each point goes to its share of the way round (from the inner corner)
        a = lambda v: math.atan2(v.co.z - cz, (v.co.x - cx) * s)
        an = np.unwrap([a(v) for v in order]); order = order[::-1] if an[-1] < an[0] else order       # (counter-clockwise seen with his nose at the left)
        k0 = int(np.argmin([(abs(v.co.x) - EYE_BOT[-1][0]) ** 2 + (v.co.z - EYE_BOT[-1][1]) ** 2 for v in order])); order = order[k0:] + order[:k0]
        Pc = np.r_[BOT[::-1], TOP[::-1][1:]]; da = np.unwrap(np.arctan2(Pc[:, 1] - cz, Pc[:, 0] - EYE_C[0])); va = np.maximum.accumulate(np.unwrap([a(v) for v in order])); va += 2 * math.pi * round((da[0] - va[0]) / (2 * math.pi))
        moved = []
        for v, t in zip(order, va):
            x = float(np.interp(t, da, Pc[:, 0])) * s; z = float(np.interp(t, da, Pc[:, 1])); h = front(tree, x, z); p = Vector((x, h.y if h else v.co.y, z)); moved.append((p - v.co).length); v.co = p
        # the skin round the edge kept off the ball (0.7 mm clear at the edge)
        lift = 0
        for v in bm.verts:
            if not near(v) and not (abs(v.co.x - cx) < .035 and abs(v.co.z - cz) < .03 and v.co.y > .03): continue
            r = v.co - C
            if r.length < R + .0007:                     # (straight out, so the opening keeps its line)
                q2 = (R + .0007) ** 2 - r.x ** 2 - r.z ** 2
                if q2 > 0 and r.y > 0: v.co.y = C.y + math.sqrt(q2); lift += 1
        # the rim: a lip turned in, then a wall under the ball
        up = [v.co.z > float((ztop(abs(v.co.x)) + zbot(abs(v.co.x))) / 2) for v in order]; n = len(order)
        def ring(k):
            out = []
            for v in order:
                r = v.co - C; rr = r.length; dirn = r.normalized(); to = Vector((cx, 0, cz)) - Vector((v.co.x, 0, v.co.z)); to.normalize()
                q_ = bm.verts.new(C + dirn * (R + .0002) + to * .0002 if k == 0 else C + (dirn * (R - .0028)) - to * .0012); q_[src] = v[src]; out.append(q_)
            return out
        R1, R2 = ring(0), ring(1); rim = []
        for i in range(n):
            j = (i + 1) % n
            for A_, B_, tag in ((order, R1, 1), (R1, R2, 2)):
                for tri in ((A_[i], A_[j], B_[j]), (A_[i], B_[j], B_[i])):
                    try: g = bm.faces.new(tri); g[part] = tag + (10 if up[i] and up[j] else 0); g[bm.faces.layers.int['piece']] = 2; rim.append(g)
                    except ValueError: pass
        for g in rim: g.normal_update()
        b4.orient(rim, lambda c: C + Vector((0, R + .02, 0)) - c)
        eyes['R' if s > 0 else 'L'] = {'c': list(C), 'r': R}; log('eye', s, 'edge', n, 'points, moved %.2f mm at most; kept off the ball' % (max(moved) * 1000), lift, 'loops', [len(l) for l in loops[:4]])
    bmesh.ops.recalc_face_normals(bm, faces=[]); bm.to_mesh(me); bm.free(); me.update(); bpy.context.scene['eyes'] = json.dumps(eyes)
    # the balls: a picture laid on the front, sharp and large (his look is most of his charm)
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    for sd in 'RL':
        E = eyes[sd]; C = Vector(E['c']); q = Vector((0, 0, 1)).rotation_difference(Vector((0, 1, 0))); vs = bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=E['r'])['verts']
        for v in vs: v.co = C + q @ v.co
        for f_ in {f_ for v in vs for f_ in v.link_faces}:
            f_.material_index = 0
            for l in f_.loops: d_ = l.vert.co - C; l[uvl].uv = ((.25 if sd == 'R' else .75) + .25 * d_.x / E['r'] / .99, .5 + .5 * d_.z / E['r'] / .99) if d_.y > 0 and math.hypot(d_.x, d_.z) < E['r'] * .98 else ((.02 if sd == 'R' else .98), .5)
    em = bpy.data.meshes.new('ZipEyes'); bm.to_mesh(em); bm.free(); em.shade_smooth(); eo = bpy.data.objects.new('ZipEyes', em); bpy.context.scene.collection.objects.link(eo); em.materials.append(b4.new_mat('ZipEye', image=eye_image(R), rough=.25))


def iris(R, side):
    """the sculpt's own painted eye drawn again at full size: a big dark pupil, a teal that lights from below, a dark ring, two highlights"""
    n = 1024; yy, xx = np.mgrid[0:n, 0:n]; k = R * .99; x = ((xx + .5) / n * 2 - 1) * k; y = ((yy + .5) / n * 2 - 1) * k; x -= side * .0030; y += .0024; r = np.hypot(x, y); a = np.arctan2(y, x); RI, RP = .0112, .0062
    mix = lambda A_, B_, t: A_ * (1 - t[..., None]) + np.array(B_) * t[..., None]
    col = np.ones((n, n, 3)) * (.95, .96, .955); col *= (1 - .22 * smooth(RI, k, r) - .10 * smooth(-.002, .014, y))[..., None]
    low = smooth(.006, -.0095, y); fib = .86 + .14 * np.sin(a * 61 + 2 * np.sin(a * 7)) * np.sin(a * 23 + 1.3); t = np.clip((r - RP) / (RI - RP), 0, 1)
    ir = mix(mix(np.zeros((n, n, 3)) + (.015, .10, .16), (.02, .42, .52), smooth(0, .55, low)), (.24, .80, .84), smooth(.45, 1, low) * (1 - .5 * t)) * fib[..., None]; col = mix(col, 0, r < RI) + ir * (r < RI)[..., None]
    col = mix(col, (.012, .05, .085), smooth(RI - .0019, RI - .0004, r) * (r < RI + .0003)); col = mix(col, (.008, .018, .028), smooth(RP + .0006, RP - .0006, r))
    for hx, hy, hr, q in ((-.0040, .0046, .0021, 1.), (.0042, .0036, .0012, .9), (.0032, -.0060, .0010, .35)): col = mix(col, (1, 1, 1), smooth(hr, hr * .72, np.hypot(x - hx, y - hy)) * q)
    return col


def eye_image(R):
    n = 1024; col = np.concatenate([iris(R, 1), iris(R, -1)], 1); im = bpy.data.images.get('ZipEyeIris') or bpy.data.images.new('ZipEyeIris', 2 * n, n); px = np.ones((n, 2 * n, 4)); px[..., :3] = np.where(col <= .04045, col / 12.92, ((col + .055) / 1.055) ** 2.4); im.pixels.foreach_set(px.astype(np.float32).ravel()); im.pack(); return im


def eyes_file():
    ax = np.linspace(.0175, .0665, 200); np.save(os.path.join(W, 'eyes.npy'), np.stack([ax, ztop(ax), zbot(ax)]))


def stage_mouth():
    # (v4's own: ripped along the painted line, lips turned in, a dark bag, teeth, a tongue. First the skin cut exactly along the
    #  line, so the parting has clean edges to follow)
    me = obj('ZipHead').data; bm = bmesh.new(); bm.from_mesh(me); mz = b4.mouth_z; mw = b4.MOUTH['corner']; near = lambda p, a, b: p.y > .06 and abs(p.x) < mw + a and abs(p.z - mz(p.x)) < b
    b4.refine(bm, lambda p: near(p, .010, .014), .0022, passes=3); b4.refine(bm, lambda p: near(p, .006, .006), b4.MOUTH['fine'], passes=4)
    vs = [v for v in bm.verts if near(v.co, .02, .03)]
    for v in vs: v.co.z -= mz(v.co.x); v.co.z = 0. if abs(v.co.z) < .00022 else v.co.z
    fs = [f for f in bm.faces if all(w.co.y > .06 and abs(w.co.x) < mw + .0025 and abs(w.co.z) < .006 for w in f.verts)]; geom = list({v for f in fs for v in f.verts}) + list({e for f in fs for e in f.edges}) + fs; sv = set(vs)
    out = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=(0, 0, 0), plane_no=(0, 0, 1)); sv |= {g for g in out['geom_cut'] if isinstance(g, bmesh.types.BMVert)}
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    for v in sv:
        if v.is_valid: v.co.z += mz(v.co.x)
    bm.to_mesh(me); bm.free(); keep = b4.refine; b4.refine = lambda *a, **k: None
    try: b4.stage_mouth()
    finally: b4.refine = keep
    me = obj('ZipHead').data; fp = np.zeros(len(me.polygons), np.int32); me.attributes['part'].data.foreach_get('value', fp); pc = np.zeros(len(fp), np.int32); me.attributes['piece'].data.foreach_get('value', pc); pc[fp > 0] = 2
    # (the cut along the line left slivers filed with the hair: they stayed behind when the mouth opened, a tan fringe in it)
    cn = np.empty(len(fp) * 3, np.float32); me.polygons.foreach_get('center', cn); cn = cn.reshape(-1, 3); at = (np.abs(cn[:, 0]) < .042) & (cn[:, 1] > .06) & (cn[:, 2] > 1.335) & (cn[:, 2] < 1.392)
    print('[v5] mouth: slivers given back to the face', int((at & (pc != 2)).sum())); pc[at] = 2; me.attributes['piece'].data.foreach_set('value', pc)


# ── the face's shapes: v4's names, so his expressions and his speech drive this face as they are; the lids slide over the balls ──
SHAPES = ['blink', 'blinkL', 'blinkR', 'lidMidL', 'lidMidR', 'wide', 'squint', 'open', 'smile', 'frown', 'pucker', 'ee', 'press', 'browUp', 'browSad', 'browAngry', 'smileL', 'smileR', 'browUpL', 'browUpR', 'fv']
BROW = {'z': 1.4555, 'x': (.012, .066)}; JAW = (0, .000, 1.385); OPEN = 11.


def stage_shapes():
    hd = obj('ZipHead'); me = hd.data; mw = b4.MOUTH['corner']; eyes = json.loads(bpy.context.scene['eyes'])
    if me.shape_keys: select_only(hd); bpy.ops.object.shape_key_remove(all=True)
    co = coords(me); x, y, z = co.T; ax = np.abs(x); vp = vert_parts(me); lip = np.zeros(len(co), np.int32); me.attributes['lip'].data.foreach_get('value', lip)
    pc = np.zeros(len(me.polygons), np.int32); me.attributes['piece'].data.foreach_get('value', pc); face = np.zeros(len(co), bool); hair = np.zeros(len(co), bool)
    for f, k in zip(me.polygons, pc): (face if k == 2 else hair)[list(f.vertices)] |= k != 0
    line = np.array([b4.mouth_z(v) for v in x]); rim = np.isin(vp, (1, 2, 11, 12)); inner = (vp >= 40) & (vp <= 43); skin = (y > .02) & ~inner & face; K = {}
    g = lambda gx, gz, rx, rz: np.exp(-(((x - gx) / rx) ** 2 + ((z - gz) / rz) ** 2)); Z = lambda: np.zeros_like(co)
    # the lids. A point's way: down over its own ball, keeping its height over it
    def lid(s, amount, low=0.):
        E = eyes['R' if s > 0 else 'L']; C = np.array(E['c']); R = E['r']; m = skin & (x * s > .010) & (ax < .074) & (y > .03); axc = np.clip(ax, TOP[0, 0], TOP[-1, 0]); zt, zb = ztop(axc), zbot(axc); mid = (zt + zb) / 2
        side = smooth(.0165, .0215, ax) * smooth(.0665, .0605, ax); drop = (zt - zb) * side + .0010 * side
        crease = zt + .0165; above = m & (z > mid) & ~(rim & (z < mid)); wu = np.where(z <= zt + LASH, 1, 1 - smooth(0, 1, np.clip((z - zt - LASH) / np.maximum(crease - zt - LASH, 1e-4), 0, 1))) * above
        wl = np.where(z >= zb - .001, 1, smooth(zb - .013, zb - .001, z)) * (m & ~above) * side
        dz = -drop * amount * wu + low * wl; z2 = z + dz; q = np.linalg.norm(co - C, axis=1); inn = rim & (q < R)                   # (the wall's foot stays under the ball)
        rr2 = np.maximum(q, np.where(inn, 0, R + .0009)) ** 2 - (x - C[0]) ** 2 - (z2 - C[2]) ** 2; y2 = np.where(rr2 > 0, C[1] + np.sqrt(np.maximum(rr2, 0)), y); k = np.clip(np.abs(dz) / .004, 0, 1) * (rr2 > 0)
        base2 = q ** 2 - (x - C[0]) ** 2 - (z - C[2]) ** 2; y1 = np.where(base2 > 0, C[1] + np.sqrt(np.maximum(base2, 0)), y); d = Z(); d[:, 2] = dz; d[:, 1] = (y2 - y1) * (np.abs(dz) > 1e-6) * np.where(np.abs(y - y1) < .004, 1, 0) + 0 * k; return d
    for s, X in ((1, 'R'), (-1, 'L')): K['blink' + X] = lid(s, 1.); K['lidMid' + X] = lid(s, .5) - .5 * K['blink' + X]
    K['blink'] = K['blinkL'] + K['blinkR']; K['wide'] = lid(1, -.13, -.0006) + lid(-1, -.13, -.0006); K['squint'] = lid(1, .20, .0042) + lid(-1, .20, .0042)
    for s in (1, -1): K['squint'][:, 1] += g(s * .040, 1.398, .02, .009) * skin * .0010
    # the jaw
    below = (lip == 2) | ((lip == 0) & (z < line - .0008)); wj = below * smooth(.070, .046, ax) * smooth(1.288, 1.318, z) * smooth(-.03, .035, y); wj = np.where(inner, (lip == 2).astype(float), wj)
    taper = 1 - smooth(.012, .002, np.abs(z - line)) * (1 - smooth(mw * 1.02, mw * .35, ax)); wj = np.where(inner, wj, wj * taper) * ~(hair & ~face | hair & (y < .02)); a = math.radians(OPEN); r = co - np.array(JAW)
    d = (np.stack([r[:, 0], r[:, 1] * math.cos(a) + r[:, 2] * math.sin(a), -r[:, 1] * math.sin(a) + r[:, 2] * math.cos(a)], 1) - r) * wj[:, None]; d[:, 2] += ((lip == 1) & ~inner) * smooth(mw * 1.02, mw * .4, ax) * .0012; K['open'] = d
    def corner(sides, v, cheek):
        d = Z()
        for s in sides:
            d += np.outer(g(s * mw, b4.mouth_z(mw), .012, .010) * skin, (s * v[0], v[1], v[2]))
            if cheek: d += np.outer(g(s * (mw + .013), b4.mouth_z(mw) + .019, .017, .014) * skin, (0, .0010, cheek))
        return d
    for n, ss, k in (('smile', (1, -1), 1), ('smileR', (1,), 1.35), ('smileL', (-1,), 1.35)): K[n] = corner(ss, (.0048 * k, -.0032 * k, .0074 * k), .0034 * k)
    lowl = ((lip == 2) & ~inner); d = corner((1, -1), (.0008, -.0004, -.0062), 0)
    for s in (1, -1): d[:, 2] -= g(s * mw, b4.mouth_z(mw) - .004, .022, .018) * skin * .0026
    d[:, 2] += lowl * smooth(mw * .9, mw * .2, ax) * smooth(.012, .002, np.abs(z - line)) * .0012; K['frown'] = d
    nm = skin * smooth(mw * 1.4, mw * .85, ax) * smooth(.014, .004, np.abs(z - line)); d = Z(); d[:, 0] = -x * .42 * nm; d[:, 1] = .0046 * nm; d[:, 2] = (line - z) * .12 * nm; K['pucker'] = d
    d = corner((1, -1), (.0042, -.0026, .0016), .0010); lp = smooth(mw * 1.02, mw * .3, ax); d[:, 2] += ((lip == 1) & ~inner) * lp * .0010 - lowl * lp * .0015; K['ee'] = d
    nr = skin * (np.abs(z - line) < .009) * smooth(mw * 1.15, mw * .7, ax); d = Z(); d[:, 2] = (line - z) * .38 * nr; d[:, 1] = -.0009 * nr; d[:, 0] = -np.sign(x) * .0013 * nr * smooth(mw * .3, mw, ax); K['press'] = d
    q = lowl * smooth(mw * 1.02, mw * .45, ax) * smooth(.012, .002, np.abs(z - line)); d = Z(); d[:, 1] = -.0038 * q; d[:, 2] = .0018 * q + ((lip == 1) & ~inner) * smooth(mw * 1.02, mw * .4, ax) * .0008; K['fv'] = d
    # the brows (sculpted ridges: they move whole, the skin over and under them follows)
    bx0, bx1 = BROW['x']
    def brow(sides, vi, vo, inward=0.):
        d = Z()
        for s in sides:
            on = smooth(-.004, .012, x * s); w = skin * on * smooth(.080, .066, ax) * np.where(z > BROW['z'], smooth(1.488, 1.462, z), smooth(1.4385, 1.4475, z)); t = np.clip((ax - bx0) / (bx1 - bx0), 0, 1); d[:, 2] += w * (vi * (1 - t) + vo * t); d[:, 0] -= w * s * inward * (1 - t)
        return d
    K['browUp'] = brow((1, -1), .0064, .0056); K['browUpR'] = brow((1,), .0072, .0062); K['browUpL'] = brow((-1,), .0072, .0062); K['browSad'] = brow((1, -1), .0082, -.0042, .0016); K['browAngry'] = brow((1, -1), -.0062, .0024, .0030)
    hd.shape_key_add(name='Basis', from_mix=False)
    for n in SHAPES:
        d = K[n]; d[np.linalg.norm(d, axis=1) < .00012] = 0; kb = hd.shape_key_add(name=n, from_mix=False); kb.data.foreach_set('co', (co + d).astype(np.float32).ravel()); kb.value = 0
    log('shapes, most moved (mm):', {n: round(float(np.linalg.norm(K[n], axis=1).max()) * 1000, 1) for n in SHAPES})


STAGES = ['load', 'eyes', 'mouth', 'shapes']
if os.path.exists(os.path.join(HERE, 'build_zip_v5_rig.py')): exec(compile(open(os.path.join(HERE, 'build_zip_v5_rig.py'), encoding='utf-8').read(), 'build_zip_v5_rig.py', 'exec'))


def run(upto=None, start=None):
    eyes_file()
    ck = lambda s: os.path.join(W, 'v5-%s.blend' % s); go = not start
    if start: bpy.ops.wm.open_mainfile(filepath=ck(STAGES[STAGES.index(start) - 1]))
    for s in STAGES:
        go = go or s == start
        if go: t0 = time.time(); globals()['stage_' + s](); bpy.ops.wm.save_as_mainfile(filepath=ck(s), compress=True); log('stage', s, '%.1f s' % (time.time() - t0))
        if s == upto: break


if __name__ == '__main__': run(*(ARGS[1:3] + [None, None])[:2])
