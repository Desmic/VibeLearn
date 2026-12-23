"""(task AS1) What the made things are built with: clay cut into flat planes, blades, tubes and stretched skins, painted per plane.

The look: Painting 34's bold flat planes with rich darks and paint flecks, and sheet 42's kite skins with gold ribs.
Each moving part is its own object with its pivot at its joint (the game copies with clone(), which a skinned mesh does not survive).
Blender axes: +x the way it faces, +y its left, +z up. Export turns that into the game's +x, +y up.

Colour: the hue is the material's own colour, the light and dark (and small shifts of hue) are in the vertices. A colour word
moves the material's colour, so "red dragon" comes out red and not dark. Materials with `keep` hold their colour (eyes, gold, teeth).
"""
import bpy, bmesh, json, math, os, random, struct
from mathutils import Vector as V, Matrix, Euler
from mathutils.noise import noise

R = random.Random(7)


def lin(c):
    """'#rrggbb' or an sRGB triple -> linear"""
    if isinstance(c, str):
        c = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return V([x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c])


def mix(a, b, k):
    k = max(0, min(1, k))
    return a * (1 - k) + b * k


def ramp(k, *stops):
    """stops: (at, colour) in order"""
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        if k <= b:
            return mix(ca, cb, (k - a) / max(1e-6, b - a))
    return stops[-1][1]


class Mat:
    def __init__(self, name, colour, keep=False, glow=0, sides=1, rough=.85, lift=None, fade=False):
        """glow: its own light, past 1 it blooms; lift: the colour of that light when it is not the material's own; fade: see-through, by the paint's fourth number"""   # (task AS1)
        self.name, self.colour, self.keep, self.glow, self.sides, self.rough = name, lin(colour), keep, glow, sides, rough
        self.lift, self.fade = lin(lift) if lift else None, fade   # (task AS1)


class Part:
    """one object: triangles with a colour each, its pivot (world), its parent part"""
    def __init__(self, name, pivot=(0, 0, 0), parent=None):
        self.name, self.pivot, self.parent, self.tris = name, V(pivot), parent, []

    def tri(self, a, b, c, col, mat):
        a, b, c = V(a), V(b), V(c)
        if (b - a).cross(c - a).length > 1e-8:
            self.tris.append((a, b, c, col, mat))

    def paint(self, tris, mat, fn, jitter=.12, fleck=0, shade=.5, size=.5):
        """fn(centre, normal) -> linear colour. `shade`: how dark what looks down is painted (violet, never grey). `fleck`: share of
        planes that carry a chip of lighter or darker paint"""
        dark = V((.42, .34, .62))
        for a, b, c in tris:
            a, b, c = V(a), V(b), V(c)
            n = (b - a).cross(c - a)
            if n.length < 1e-9:
                continue
            n.normalize()
            m = (a + b + c) / 3
            col = fn(m, n)
            k = (.5 - n.z * .5) ** 1.5 * shade
            col = V([col[i] * (1 - k + k * dark[i]) for i in range(3)]) * (1 + R.uniform(-jitter, jitter))
            if R.random() < fleck:
                w = R.uniform(.28, .5) * size * 2
                o = m + (a - m) * R.uniform(-.2, .3) + (b - m) * R.uniform(-.2, .3)
                q = [o + (p - m) * w * R.uniform(.6, 1.1) for p in (a, b, c)]
                P = [a, b, c]
                for i in range(3):
                    j = (i + 1) % 3
                    self.tri(P[i], P[j], q[j], col, mat)
                    self.tri(P[i], q[j], q[i], col, mat)
                self.tri(*q, col * (1.5 if R.random() < .6 else .55), mat)
            else:
                self.tri(a, b, c, col, mat)


# ── shapes: each returns triangles ──
def tube(points, sides=7, caps=True, twist=0):
    """points: [(p, r)] or [(p, (width, height))], pointed where the radius is 0"""
    P = [(V(p), (r, r) if not hasattr(r, '__len__') else r) for p, r in points]
    rings = []
    for i, (p, r) in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)][0] - P[max(i - 1, 0)][0]).normalized()
        side = V((0, 0, 1)).cross(d)
        side = side.normalized() if side.length > .05 else V((0, 1, 0))
        up = d.cross(side).normalized()
        rings.append([p + side * math.cos(t) * r[0] + up * math.sin(t) * r[1] for t in [(j / sides + twist * i) * math.tau + .3 for j in range(sides)]])
    out = []
    for A, B in zip(rings, rings[1:]):
        for j in range(sides):
            k = (j + 1) % sides
            if (j + len(out)) % 2:
                out += [(A[j], A[k], B[k]), (A[j], B[k], B[j])]
            else:
                out += [(A[j], A[k], B[j]), (A[k], B[k], B[j])]
    if caps:
        for ring, p, f in ((rings[0], P[0][0], 1), (rings[-1], P[-1][0], 0)):
            for j in range(sides):
                k = (j + 1) % sides
                out.append((p, ring[k], ring[j]) if f else (p, ring[j], ring[k]))
    return out


def curve(a, b, c, r0, r1, n=6, flat=1):
    """a horn, a claw: from a to c by way of b, tapering"""
    a, b, c = V(a), V(b), V(c)
    pts = []
    for i in range(n + 1):
        t = i / n
        r = r0 + (r1 - r0) * t ** .8
        pts.append((a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t, (r * flat, r)))
    return pts


def blade(root0, root1, tip, thick, mid=None):
    """a fin: a flat wedge from a line of root to a tip, thick at the root, with a ridge"""
    a, b, t = V(root0), V(root1), V(tip)
    n = (b - a).cross(t - a).normalized() * thick
    m = V(mid) if mid else (a + b) / 2 * .55 + t * .45
    out = []
    for s in (1, -1):
        q = m + n * s
        f = [(a, b, q), (b, t, q), (t, a, q)]
        out += f if s > 0 else [(x, z, y) for x, y, z in f]
    return out


def clay(prims, voxel=.03, smooth=8, count=600):
    """balls and limbs pressed together, smoothed, then cut into about `count` flat planes.
    prims: ('ball', centre, (rx, ry, rz), (tilt x, y, z) degrees) | ('limb', [(p, r)...])"""
    bm = bmesh.new()
    for p in prims:
        if p[0] == 'ball':
            g = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
            m = Matrix.LocRotScale(V(p[1]), Euler([math.radians(x) for x in (p[3] if len(p) > 3 else (0, 0, 0))]), V(p[2]))
            bmesh.ops.transform(bm, matrix=m, verts=g['verts'])
        else:
            pts = p[1]
            for (a, ra), (b, rb) in zip(pts, pts[1:]):
                a, b = V(a), V(b)
                n = max(2, int((b - a).length / (min(ra, rb) * .35 + .004)))
                for i in range(n + 1):
                    t = i / n
                    g = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=ra + (rb - ra) * t)
                    bmesh.ops.translate(bm, vec=a.lerp(b, t), verts=g['verts'])
    me = bpy.data.meshes.new('clay')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('clay', me)
    bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = smooth
    m = o.modifiers.new('t', 'TRIANGULATE')
    dg = bpy.context.evaluated_depsgraph_get()
    n = len(o.evaluated_get(dg).data.polygons)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, count / max(1, n)); m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get()
    ev = o.evaluated_get(dg).data
    vs = [v.co.copy() for v in ev.vertices]
    out = [tuple(vs[i] for i in p.vertices) for p in ev.polygons if len(p.vertices) == 3]
    bpy.data.objects.remove(o, do_unlink=True)
    return out


def skin(lead, trail, nu=6, nv=5, scallop=.2, belly=.1, up=(0, 0, 1), rows=False):
    """a stretched skin between a leading line and a trailing line (each a list of 2+ points, or a point): its free edge drawn in between
    the ribs, and bellied. u runs from the lead (0) to the trail (1), v along them"""
    def on(line, t):
        line = [V(p) for p in line]
        if len(line) == 1:
            return line[0]
        k = t * (len(line) - 1); i = min(int(k), len(line) - 2)
        return line[i].lerp(line[i + 1], k - i)
    up = V(up)
    g = []
    for i in range(nu + 1):
        u = i / nu
        row = []
        for j in range(nv + 1):
            v = j / nv
            uu = u * (1 - scallop * math.sin(math.pi * v) * u)
            p = on(lead, v).lerp(on(trail, v), uu)
            row.append((p + up * belly * math.sin(math.pi * v) * math.sin(math.pi * min(1, uu * .8 + .1)), u, v))
        g.append(row)
    out = []
    for i in range(nu):
        for j in range(nv):
            a, b, c, d = g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]
            out += [(a, b, c), (a, c, d)] if (i + j) % 2 else [(a, b, d), (b, c, d)]
    return out


def paint_skin(part, tris, mat, fn, jitter=.1):
    """fn(u, v, centre) -> linear colour"""
    for t in tris:
        a, b, c = (x[0] for x in t)
        u, v = sum(x[1] for x in t) / 3, sum(x[2] for x in t) / 3
        part.tri(a, b, c, fn(u, v, (a + b + c) / 3) * (1 + R.uniform(-jitter, jitter)), mat)


def strokes(part, tris, mat, fn, n, long, wide, along, seed=5, off=.006, where=lambda m, k: True, wander=.35):   # (task AS1)
    """broken brushwork: `n` single flat strokes of paint laid on the planes of a thing, ragged at the end. along(centre) -> the way the brush went; fn(rng, centre) -> colour"""
    r = random.Random(seed); pool = []
    for t in tris:
        c = (t[1] - t[0]).cross(t[2] - t[0])
        if c.length > 1e-7 and where((t[0] + t[1] + t[2]) / 3, c.normalized()): pool.append((c.length, t, c.normalized()))
    for _, t, k in r.choices(pool, weights=[p[0] for p in pool], k=n):
        a, b = sorted((r.random(), r.random())); c = t[0] * a + t[1] * (b - a) + t[2] * (1 - b) + k * off * r.uniform(.6, 1.5)
        d = V(along(c)); d = d - k * d.dot(k)
        if d.length < 1e-4: continue
        w = k.cross(d.normalized()); d = (d.normalized() + w * r.uniform(-wander, wander)).normalized(); w = k.cross(d); L = long * r.uniform(.5, 1.2) / 2; W = wide * r.uniform(.5, 1.2) / 2
        P = [c - d * L * r.uniform(.8, 1) - w * W * .7, c + d * L * r.uniform(.6, 1) - w * W, c + d * L * r.uniform(.8, 1.2) + w * W * .5, c - d * L * r.uniform(.6, 1) + w * W]; col = fn(r, c)
        part.tri(P[0], P[1], P[2], col, mat); part.tri(P[0], P[2], P[3], col, mat)


def carve(tris, balls, holes):   # (task AS1)
    """hollow a clay thing: balls [(centre, radii)] make the room inside, holes [(outline, way in)] open its wall. Returns (outside, room): the planes that were there, and the cut ones"""
    from mathutils.bvhtree import BVHTree
    was = BVHTree.FromPolygons([p for t in tris for p in t], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(tris))])
    def obj(bm):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('c', me); bpy.context.scene.collection.objects.link(o); return o
    bm = bmesh.new()
    for t in tris: bm.faces.new([bm.verts.new(p) for p in t])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); o = obj(bm); cut = []
    for c, r in balls:
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1); bmesh.ops.transform(b, matrix=Matrix.LocRotScale(V(c), None, V(r)), verts=b.verts); cut.append(obj(b))
    for line, way in holes:
        b = bmesh.new(); A = [b.verts.new(V(p) - V(way) * .5) for p in line]; B = [b.verts.new(V(p) + V(way)) for p in line]; n = len(line); b.faces.new(A); b.faces.new(B)
        for i in range(n): b.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
        cut.append(obj(b))
    for c in cut:
        m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = c
    o.modifiers.new('t', 'TRIANGULATE'); ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; vs = [v.co.copy() for v in ev.vertices]; out, room = [], []
    for p in ev.polygons:
        t = tuple(vs[i] for i in p.vertices); m = (t[0] + t[1] + t[2]) / 3; (out if was.find_nearest(m)[3] < .002 else room).append(t)
    for x in cut + [o]: bpy.data.objects.remove(x, do_unlink=True)
    return out, room


def halo(part, c, r, mat, inner=.5, rays=(), k=30):   # (task AS1)
    """a soft round of light standing behind a thing that turns its face to the player: full at the middle, nothing at the rim; rays: [(angle, how much longer)]"""
    c = V(c); far = [r * max([1] + [1 + g * max(0, 1 - abs((i / k * math.tau - a + math.pi) % math.tau - math.pi) / .16) for a, g in rays]) for i in range(k)]
    at = lambda i, t: c + V((math.sin(i / k * math.tau), 0, math.cos(i / k * math.tau))) * far[i % k] * t; q = lambda t: (*mat.colour, inner * (1 - t) ** 1.7)
    for i in range(k):
        for a, b in ((0, .3), (.3, .6), (.6, 1)):
            part.tris.append((at(i, a), at(i, b), at(i + 1, b), [q(a), q(b), q(b)], mat))
            if a: part.tris.append((at(i, a), at(i + 1, b), at(i + 1, a), [q(a), q(b), q(a)], mat))


PEARL = Mat('Mote', '#e6fff8', keep=True, glow=.95)


def motes(part, tris, n, size, where=lambda m, k: True, seed=3):
    """Zip's own mark: he is a body of small lights, and a few of them stay on what he makes. Set in planes of the thing itself"""
    r = random.Random(seed); pool = [t for t in tris if where((t[0] + t[1] + t[2]) / 3, (t[1] - t[0]).cross(t[2] - t[0]).normalized())]
    r.shuffle(pool); got = []
    for t in pool:
        c = (t[0] + t[1] + t[2]) / 3
        if any((c - g).length < size * 7 for g in got): continue
        got.append(c); k = (t[1] - t[0]).cross(t[2] - t[0]).normalized(); q = size * r.choice((.6, .8, 1, 1.5)); a = k.orthogonal().normalized() * q; b = k.cross(a)
        P = [c + a, c + b, c - a, c - b]
        for i in range(4): part.tri(P[i], P[(i + 1) % 4], c + k * q * .8, PEARL.colour, PEARL)
        if len(got) >= n: break


def mirror(tris):
    f = lambda p: V((p.x, -p.y, p.z)) if isinstance(p, V) else (V((p[0].x, -p[0].y, p[0].z)), p[1], p[2])
    return [(f(a), f(c), f(b)) for a, b, c in tris]


# ── out ──
def export(parts, out, empties=(), size=1.0):
    """parts -> one GLB; empties: (name, place, parent part name). Prints and returns the count"""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    objs, mats, spec = {}, {}, {}
    col = bpy.context.scene.collection
    piv = {p.name: p.pivot for p in parts}
    for p in parts:
        me = bpy.data.meshes.new(p.name)
        verts, faces, cols, mi, names = [], [], [], [], []
        for a, b, c, k, m in p.tris:
            if m.name not in names:
                names.append(m.name); spec[m.name] = m
                if m.name not in mats:
                    x = bpy.data.materials.new(m.name); x.use_nodes = True; x.use_backface_culling = m.sides == 1
                    bs = next(n for n in x.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
                    vc = x.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
                    x.node_tree.links.new(vc.outputs['Color'], bs.inputs['Base Color'])
                    mats[m.name] = x
            i = len(verts)
            verts += [(q - p.pivot) * size for q in (a, b, c)]
            faces.append((i, i + 1, i + 2)); mi.append(names.index(m.name))
            cols += [[min(1, max(0, q[j] / max(1e-4, m.colour[j]))) for j in range(3)] + [q[3] if len(q) > 3 else 1] for q in (k if isinstance(k, list) else [k] * 3)]   # (task AS1) one colour a plane, or one a corner
        me.from_pydata(verts, [], faces)
        for n in names:
            me.materials.append(mats[n])
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        for f in me.polygons:
            f.material_index = mi[f.index]; f.use_smooth = False
            for l in f.loop_indices:
                at.data[l].color = cols[l]
        me.color_attributes.active_color = at
        o = bpy.data.objects.new(p.name, me); col.objects.link(o); objs[p.name] = o
    for p in parts:
        o = objs[p.name]
        if p.parent:
            o.parent = objs[p.parent]; o.location = (p.pivot - piv[p.parent]) * size
        else:
            o.location = p.pivot * size
    for name, at, par in empties:
        e = bpy.data.objects.new(name, None); col.objects.link(e)
        e.parent = objs[par]; e.location = (V(at) - piv[par]) * size
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_extras=True, export_materials='EXPORT', export_vertex_color='ACTIVE',
                              export_animations=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                              export_draco_position_quantization=13, export_draco_normal_quantization=8, export_draco_color_quantization=8)
    # the materials' own colours, `keep` and glow are written into the file itself (the exporter takes a vertex-painted material as white)
    d = open(out, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n]); rest = d[20 + n:]
    order = [p.name for p in parts] + [e[0] for e in empties]   # the parts keep the order they were made in
    for q in j['nodes']:
        if 'children' in q: q['children'].sort(key=lambda i: order.index(j['nodes'][i]['name']))
    for m in j['materials']:
        s = spec[m['name']]; pb = m.setdefault('pbrMetallicRoughness', {})
        pb['baseColorFactor'] = [round(x, 4) for x in s.colour] + [1]; pb['metallicFactor'] = 0; pb['roughnessFactor'] = s.rough
        m['doubleSided'] = s.sides == 2
        if s.keep:
            m['extras'] = {**m.get('extras', {}), 'keep': True}
        if s.glow:
            g = [x * s.glow for x in (s.lift or s.colour)]; top = max(1, *g); m['emissiveFactor'] = [round(x / top, 4) for x in g]   # (task AS1)
            if top > 1:
                m['extensions'] = {**m.get('extensions', {}), 'KHR_materials_emissive_strength': {'emissiveStrength': round(top, 3)}}   # (task AS1) past 1 the game's glow pass takes it up
                if 'KHR_materials_emissive_strength' not in j.setdefault('extensionsUsed', []): j['extensionsUsed'].append('KHR_materials_emissive_strength')
        if s.fade:
            m['alphaMode'] = 'BLEND'   # (task AS1)
    b = json.dumps(j, separators=(',', ':')).encode(); b += b' ' * (-len(b) % 4)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 20 + len(b) + len(rest)) + struct.pack('<I', len(b)) + b'JSON' + b + rest)
    tris = sum(len(p.tris) for p in parts)
    prims = sum(len({t[4].name for t in p.tris}) for p in parts)
    print(f'MADE {os.path.basename(out)}: {tris} triangles, {len(parts)} parts, {prims} draws, {len(mats)} materials, {os.path.getsize(out) / 1024:.0f} KB', flush=True)
    assert '"COLOR_0"' in b.decode(), 'the vertex colours were not exported'
