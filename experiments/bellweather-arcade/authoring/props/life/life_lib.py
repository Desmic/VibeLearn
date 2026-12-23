"""(task AS3) What the town's living things and the things for hands are built with.

Everything is written in the GAME's axes: x its left, y up, z the way it faces; metres. `B()` turns that into Blender's.
Shapes are lofts (a body drawn ring by ring) and blades (feathers, tufts, planks), flat-shaded planes with a colour at each corner, over one
small tile of brush strokes (strokes.png). One skinned mesh and one material per creature, so it is one draw.
"""
import bpy, json, math, os, random, struct
from mathutils import Vector as V, Matrix, Quaternion
HERE = os.path.dirname(os.path.abspath(__file__))
R = random.Random(39)
B = lambda p: V((p[0], -p[2], p[1]))


def lin(c):
    if isinstance(c, str): c = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return V([x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c])


def mix(a, b, k): k = max(0, min(1, k)); return a * (1 - k) + b * k
def smooth(a, b, x): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def wmix(a, b, k): return {n: a.get(n, 0) * (1 - k) + b.get(n, 0) * k for n in {*a, *b} if a.get(n, 0) * (1 - k) + b.get(n, 0) * k > .002}
def cat(p, i, t):
    a, b, c, d = p[max(i - 1, 0)], p[i], p[min(i + 1, len(p) - 1)], p[min(i + 2, len(p) - 1)]
    return (b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) / 2


class Model:
    """triangles with a colour, a place on the brush tile and bone weights at each corner"""
    def __init__(s, jitter=.05, tile=.3): s.v, s.w, s.f, s.jitter, s.tile = [], [], [], jitter, tile
    def vert(s, p, w=None): s.v.append(V(p)); s.w.append(w or {}); return len(s.v) - 1
    def tri(s, i, j, k, cols, uv=None, mat=0, jitter=None):
        if (s.v[j] - s.v[i]).cross(s.v[k] - s.v[i]).length < 1e-10: return
        q = s.jitter if jitter is None else jitter
        if isinstance(cols, V): cols = (cols,) * 3
        g = 1 + R.uniform(-q, q); s.f.append(((i, j, k), [c * g for c in cols], uv or [(0, 0)] * 3, mat))

    def loft(s, rings, sides=10, sub=3, paint=None, caps=True, turn=.5, wob=0, mat=0, side=(1, 0, 0)):
        """rings: [(place, half width, half height (or (up, down)), weights)], drawn through with a smooth curve. paint(point, normal, u, a) -> colour,
        u from 0 to 1 along it and a the angle round it (0 its left, 90 up)"""
        L = Loft(rings, side); n = (len(rings) - 1) * sub; G = []; d = [0]
        for i in range(n + 1): d.append(d[-1] + (L.at(i / n)[0] - L.at(max(0, i - 1) / n)[0]).length)
        for i in range(n + 1):
            row = []
            for j in range(sides):
                a = (j + (turn if i % 2 else 0)) / sides * math.tau
                p, nn, w = L.on(i / n, a); row.append(s.vert(p + nn * R.uniform(-wob, wob), w))
            G.append(row)
        def face(i, j, k, us):
            a, b, c = s.v[i], s.v[j], s.v[k]; N = (b - a).cross(c - a)
            if N.length < 1e-10: return
            m = (a + b + c) / 3; u = sum(x[0] for x in us) / 3; ang = sum(x[1] for x in us) / 3
            s.tri(i, j, k, paint(m, N.normalized(), u, ang), [(d[min(n + 1, round(x[0] * n) + 1)] / s.tile, x[1] / math.tau * 2) for x in us], mat)
        for i in range(n):
            for j in range(sides):
                k = (j + 1) % sides; A, C = G[i], G[i + 1]; o = turn if i % 2 else 0; o2 = turn if (i + 1) % 2 else 0
                T = lambda r, q, oo: (r / n, (q + oo) / sides * math.tau)
                a, b, c, e = (A[j], T(i, j, o)), (A[k], T(i, j + 1, o)), (C[k], T(i + 1, j + 1, o2)), (C[j], T(i + 1, j, o2))
                for t in ([(a, b, e), (b, c, e)] if i % 2 == 0 else [(a, c, e), (a, b, c)]): face(t[0][0], t[1][0], t[2][0], [x[1] for x in t])
        if caps:
            for row, i, fl in ((G[0], 0, 1), (G[-1], n, 0)):
                p, nn, w = L.on(i / n, 0); c = s.vert(L.at(i / n)[0], w)
                for j in range(sides):
                    k = (j + 1) % sides; t = (c, row[k], row[j]) if fl else (c, row[j], row[k]); face(*t, [(i / n, 0)] * 3)
        return L

    def blade(s, base, way, out, length, width, w, root, tip, ridge=.12, bend=0, at=.45, w2=None, mat=0, split=.86, rootw=.35, n=3, notch=0):
        """a feather, a tuft, a leaf: narrow at the root, widest at `at`, pointed, folded along its middle; `bend` curls the tip away from `out`"""
        base, way, out = V(base), V(way).normalized(), V(out).normalized(); wide = out.cross(way).normalized(); out = way.cross(wide).normalized()
        pts = []; uo, vo = R.random(), R.random()
        for i in range(n + 1):
            t = i / n; half = width * (rootw + (1 - rootw) * smooth(0, at, t) if t < at else (1 - ((t - at) / (1 - at)) ** 1.7)) / 2
            c = base + way * length * t - out * bend * length * t * t; ww = wmix(w, w2, t) if w2 else w; col = mix(root, tip, t)
            pts.append((c, half, ww, col, t))
        prev = None
        for c, h, ww, col, t in pts:
            m = s.vert(c + out * ridge * h * 2, ww); u = uo + length * t / s.tile
            if h > 1e-5: cur = (s.vert(c - wide * h, ww), m, s.vert(c + wide * h, ww), col, u, h)
            else: cur = (m, m, m, col, u, 0)
            if prev:
                for (a, b, f) in ((0, 1, 1), (1, 2, split)):
                    vv = (vo - prev[5] / s.tile * (1 - a), vo + prev[5] / s.tile * a); v2 = (vo - cur[5] / s.tile * (1 - a), vo + cur[5] / s.tile * a)
                    P, Q, X, Y = prev[a], prev[b], cur[a], cur[b]; c0, c1 = prev[3] * f, cur[3] * f
                    if P != Q: s.tri(P, Q, Y, (c0, c0, c1), [(prev[4], vv[0]), (prev[4], vv[1]), (cur[4], v2[1])], mat)
                    if X != Y: s.tri(P, Y, X, (c0, c1, c1), [(prev[4], vv[0]), (cur[4], v2[1]), (cur[4], v2[0])], mat)
            prev = cur

    def ball(s, c, r, w, col, n=6, m=4, mat=0, jitter=None):
        c = V(c); r = V(r) if hasattr(r, '__len__') else V((r, r, r)); rows = []
        for i in range(m + 1):
            f = math.pi * i / m
            rows.append([s.vert(c + V((math.cos(j / n * math.tau) * math.sin(f) * r.x, math.cos(f) * r.y, math.sin(j / n * math.tau) * math.sin(f) * r.z)), w) for j in range(n if 0 < i < m else 1)])
        for A, C in zip(rows, rows[1:]):
            for j in range(n):
                k = (j + 1) % n; a, b, d, e = A[j % len(A)], A[k % len(A)], C[k % len(C)], C[j % len(C)]
                for t in ((a, b, d), (a, d, e)):
                    if len(set(t)) == 3:
                        mm = sum((s.v[x] for x in t), V((0, 0, 0))) / 3; nn = (s.v[t[1]] - s.v[t[0]]).cross(s.v[t[2]] - s.v[t[0]]).normalized()
                        s.tri(*t, col(mm, nn) if callable(col) else col, [(s.v[x].x / s.tile, s.v[x].y / s.tile) for x in t], mat, jitter)

    def flake(s, pts, w, col, mat=0, jitter=None):
        """a flat shape: a fan over its points"""
        q = [s.vert(p, w) for p in pts]
        for i in range(1, len(q) - 1): s.tri(q[0], q[i], q[i + 1], col, [(s.v[x].z / s.tile, s.v[x].y / s.tile) for x in (q[0], q[i], q[i + 1])], mat, jitter)

    def mirror(s, since):
        """what was added from the vertex/face marks `since` on, again on its other side (weights L -> R)"""
        v0, f0 = since; n = len(s.v); fl = lambda k: k[:-1] + 'R' if k.endswith('L') and len(k) > 1 else k
        for i in range(v0, n): p = s.v[i]; s.v.append(V((-p.x, p.y, p.z))); s.w.append({fl(k): x for k, x in s.w[i].items()})
        for (i, j, k), c, uv, m in s.f[f0:len(s.f)]: g = 1 + R.uniform(-s.jitter, s.jitter) * .6; s.f.append(((i - v0 + n, k - v0 + n, j - v0 + n), [c[0] * g, c[2] * g, c[1] * g], [uv[0], uv[2], uv[1]], m))
    def mark(s): return len(s.v), len(s.f)


class Loft:
    def __init__(s, rings, side): s.r = [(V(p), a, h if hasattr(h, '__len__') else (h, h), w) for p, a, h, w in rings]; s.side = V(side)
    def at(s, u):
        k = u * (len(s.r) - 1); i = min(int(k), len(s.r) - 2); t = k - i; c = lambda f: cat([f(x) for x in s.r], i, t); pos = lambda f: max(1e-4, c(f))
        return cat([x[0] for x in s.r], i, t), pos(lambda x: x[1]), pos(lambda x: x[2][0]), pos(lambda x: x[2][1]), wmix(s.r[i][3], s.r[i + 1][3], smooth(0, 1, t))
    def on(s, u, a):
        """the point on it at u and angle a, the way out of it there, and its weights"""
        c, rw, hu, hd, w = s.at(u); e = 1e-3; t = (s.at(min(1, u + e))[0] - s.at(max(0, u - e))[0]).normalized()
        side = (s.side - t * s.side.dot(t)).normalized(); up = t.cross(side).normalized(); h = hu if math.sin(a) > 0 else hd
        return c + side * math.cos(a) * rw + up * math.sin(a) * h, (side * math.cos(a) * h + up * math.sin(a) * rw).normalized(), w
    def way(s, u): e = .01; return (s.at(min(1, u + e))[0] - s.at(max(0, u - e))[0]).normalized()


# ── the skeleton, and motion written in the game's axes ──
class Rig:
    """bones: {name: (head, tail, parent)}. A pose is {bone: (rx, ry, rz[, dx, dy, dz])}: degrees, turned about the bone's head in its parent's
    carried frame: +rx tips the front down, +ry turns to its left, +rz lifts its left side"""
    def __init__(s, bones): s.b = {n: (V(h), V(t), p) for n, (h, t, p) in bones.items()}
    @staticmethod
    def q(r): d = math.radians; return Quaternion((0, 1, 0), d(r[1])) @ Quaternion((1, 0, 0), d(r[0])) @ Quaternion((0, 0, 1), d(r[2]))
    def world(s, pose, name):
        if not name: return Matrix()
        h, t, p = s.b[name]; r = pose.get(name, (0, 0, 0)); d = V(r[3:6]) if len(r) > 3 else V((0, 0, 0))
        return s.world(pose, p) @ Matrix.Translation(h + d) @ s.q(r).to_matrix().to_4x4() @ Matrix.Translation(-h)
    def place(s, pose, name, p): return s.world(pose, name) @ V(p)
    def pitch(s, pose, name): f = s.world(pose, name).to_3x3() @ V((0, 0, 1)); return -math.degrees(math.atan2(f.y, f.z))
    def ang(s, n): d = s.b[n][1] - s.b[n][0]; return math.degrees(math.atan2(d.y, d.z))
    def aim(s, pose, name, phi):
        """point a bone along the angle phi in its middle plane (0 ahead, 90 up)"""
        r = list(pose.get(name, (0, 0, 0))); r[0] = s.ang(name) - phi - s.pitch(pose, s.b[name][2]); pose[name] = tuple(r)
    def leg(s, pose, up, low, foot, target, bend, flat=0):
        """two bones reach for `target` (where the foot bone's head goes); bend +1 the joint goes forward, -1 back"""
        a, b, c = s.b[up][0], s.b[low][0], s.b[foot][0]; l1, l2 = (b - a).yz.length, (c - b).yz.length
        h = s.world(pose, s.b[up][2]) @ a; dz, dy = target[2] - h.z, target[1] - h.y; D = math.hypot(dz, dy); s.short = max(getattr(s, 'short', -9), D - (l1 + l2) * .9995); D = min(D, (l1 + l2) * .9995); D = max(D, abs(l1 - l2) * 1.01)
        base = math.degrees(math.atan2(dy, dz)); k = math.degrees(math.acos(max(-1, min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))))); phi = base + bend * k
        jz, jy = h.z + math.cos(math.radians(phi)) * l1, h.y + math.sin(math.radians(phi)) * l1; tz, ty = h.z + dz / math.hypot(dz, dy) * D, h.y + dy / math.hypot(dz, dy) * D
        s.aim(pose, up, phi); s.aim(pose, low, math.degrees(math.atan2(ty - jy, tz - jz))); r = pose.get(foot, (0, 0, 0)); pose[foot] = (flat - s.pitch(pose, low), *r[1:])


def keys(t, *k):
    """k: (time, value or tuple[, ease]) in order; ease 's' slow in and out (default), 'i' gathers speed, 'o' lands softly, 'l' even"""
    if t <= k[0][0]: return k[0][1]
    for a, b in zip(k, k[1:]):
        if t <= b[0]:
            x = (t - a[0]) / (b[0] - a[0]); e = b[2] if len(b) > 2 else 's'; x = x * x * (3 - 2 * x) if e == 's' else x * x if e == 'i' else 1 - (1 - x) ** 3 if e == 'o' else x
            return tuple(p + (q - p) * x for p, q in zip(a[1], b[1])) if hasattr(a[1], '__len__') else a[1] + (b[1] - a[1]) * x
    return k[-1][1]


# ── out ──
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)


def material(name, tex=True, glow=None, two=True, factor=None, tile='strokes'):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = not two; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = .85; b.inputs['Base Color'].default_value = (1, 1, 1, 1)   # (Blender's own default is .8 grey, and the game would multiply by it: AS3-R5)
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(HERE, tile + '.png'), check_existing=True); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if factor: b.inputs['Base Color'].default_value = (*lin(factor), 1)
    if glow: b.inputs['Emission Color'].default_value = (*lin(glow[0]), 1); b.inputs['Emission Strength'].default_value = glow[1]
    return m


def mesh(model, name, mats, rig=None, pivot=(0, 0, 0)):
    me = bpy.data.meshes.new(name); pv = V(pivot); me.from_pydata([B(p - pv) for p in model.v], [], [f[0] for f in model.f])
    for m in mats: me.materials.append(m)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); uv = me.uv_layers.new(name='UVMap')
    for p, f in zip(me.polygons, model.f):
        p.use_smooth = False; p.material_index = f[3]
        for l, c, u in zip(p.loop_indices, f[1], f[2]): at.data[l].color = (*[max(0, min(1, x)) for x in c], 1); uv.data[l].uv = u
    me.color_attributes.active_color = at
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = B(pv)
    if rig:
        o.location = (0, 0, 0)
        for n in rig.b: o.vertex_groups.new(name=n)
        for i, w in enumerate(model.w):
            tot = sum(sorted(w.values())[-4:]) or 1
            for n, x in sorted(w.items(), key=lambda q: -q[1])[:4]: o.vertex_groups[n].add([i], x / tot, 'REPLACE')
        assert all(model.w), 'a corner with no bone'
    return o


def armature(rig, name):
    a = bpy.data.armatures.new(name); o = bpy.data.objects.new(name, a); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT')
    for n, (h, t, p) in rig.b.items():
        b = a.edit_bones.new(n); b.head = B(h); b.tail = B(t); b.parent = a.edit_bones[p] if p else None
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in o.pose.bones: b.rotation_mode = 'QUATERNION'
    return o


def bind(ob, arm): ob.parent = arm; m = ob.modifiers.new('rig', 'ARMATURE'); m.object = arm


FPS = 30
def clip(arm, rig, name, secs, fn, loop=False):
    """fn(seconds) -> pose, baked at 30 a second onto its own track"""
    bpy.context.scene.render.fps = FPS; n = round(secs * FPS); rig.short = -9; arm.animation_data_create(); act = bpy.data.actions.new(name); arm.animation_data.action = act; last = {}
    rest = {b.name: b.bone.matrix_local.to_quaternion() for b in arm.pose.bones}; P = [fn(i / FPS) for i in range(n + 1)]
    if loop: P[n] = P[0]
    used = {b for p in P for b in p}
    for i, p in enumerate(P):
        for b in arm.pose.bones:
            if b.name not in used and i: continue
            r = p.get(b.name, (0, 0, 0)); q = rig.q(r); g = Quaternion((q.w, q.x, -q.z, q.y)); k = rest[b.name]; lq = k.inverted() @ g @ k   # the game's turn, in Blender's axes, in the bone's own
            if b.name in last and last[b.name].dot(lq) < 0: lq = -lq
            last[b.name] = lq; b.rotation_quaternion = lq; b.keyframe_insert('rotation_quaternion', frame=i)
            if len(r) > 3 or any(len(x.get(b.name, ())) > 3 for x in P[:1]): b.location = k.inverted() @ B(r[3:6] if len(r) > 3 else (0, 0, 0)); b.keyframe_insert('location', frame=i)
    arm.animation_data.action = None; tr = arm.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, act); st.name = name
    try: st.action_slot = act.slots[0]
    except Exception: pass
    tr.mute = False
    for b in arm.pose.bones: b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0)
    print('CLIP', name, f'{secs:.2f} s', 'loop' if loop else '', f'a leg falls short by {rig.short * 1000:.1f} mm at worst (below 0: never)' if rig.short > -9 else '', flush=True)


def keyshape(ob, name, moved, pivot=(0, 0, 0)):
    if not ob.data.shape_keys: ob.shape_key_add(name='Basis')
    k = ob.shape_key_add(name=name)
    for d, p in zip(k.data, moved): d.co = B(p - V(pivot))


def empty(name, at, parent=None, pivot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = B(V(at) - V(pivot)); e.parent = parent; return e


def export(path, anim=False, skin=False, morph=False, normals=True):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    kw = dict(export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_optimize_animation_size=True, export_anim_single_armature=True) if anim else {}
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_extras=False, export_apply=False, export_skins=skin, export_animations=anim, export_morph=morph,
                              export_morph_normal=False, export_vertex_color='ACTIVE', export_image_format='WEBP', export_image_quality=82, export_normals=normals,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=8,
                              export_draco_texcoord_quantization=11, export_draco_color_quantization=8, export_draco_generic_quantization=12, **kw)
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n])
    assert 'COLOR_0' in json.dumps(j), 'no vertex colours'
    print('MADE', os.path.basename(path), sum(j['accessors'][p['indices']]['count'] // 3 for m in j['meshes'] for p in m['primitives']), 'triangles;', len(j.get('skins', [{'joints': []}])[0]['joints']), 'joints; clips', [a['name'] for a in j.get('animations', [])],
          'mats', [m['name'] for m in j['materials']], f'{len(d) / 1024:.0f} KB', flush=True)
