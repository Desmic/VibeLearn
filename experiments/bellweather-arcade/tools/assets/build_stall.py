"""The Baker's stall (task P1-T), built from parameters with bpy (Blender 5.2.2, also runs as the `bpy` module).

The design target is the concept image of 10 Dec 2026 (the Baker's stall: a brass counter with a rose saidstone
front panel, four legs with bell-flared feet, two ribbon arms rising from the back corners and curling forward over
the top, a curved coral awning whose front edge rolls under, a turning plate with three loaves, a speaking horn).
Shape rules from docs/WORLD-BIBLE.md section 2: every vertical ends in a concave bell flare 1.4-1.8x its width over
its bottom 12%; every horizontal run is a ribbon about 1/8 as thick as it is wide, curling at its ends.

One mesh object, `BakersStall`, real-world size (metres, Z up, origin at the ground centre, front toward -Y, which is
+Z in the GLB), four material slots, one per bible material family:
    0 bellbrass  (counter top, rails, legs, arms, plate, horn)     #C99A4E
    1 saidstone  (the body's front, side and back panels)           #F3CDBA
    2 weft       (the awning)                                       #D98A6A
    3 bread      (the loaves)                                       #B9783F  (not in the palette: bread is food)
A face attribute `part` (int) names the part each face belongs to (PARTS below); paintproject.py renders it as the
object-ID pass, so a painter gets one layer per part. One UV map, `UVMap`, a single 0-1 atlas (one 1k sheet).

Run (cloud venv):   /tmp/claude-0/P1T/venv/bin/python tools/assets/build_stall.py -- --blend OUT.blend --glb OUT.glb
Run (Blender):      blender -b -P tools/assets/build_stall.py -- --blend OUT.blend --glb OUT.glb
Prints the triangle count, the part list and the measured bell flares and ribbon ratios.
"""
import argparse, json, math, sys
import bpy, bmesh
from mathutils import Vector, Matrix

P = dict(
    top_w=2.10, top_d=0.86, top_z=0.94, top_t=0.06,          # counter top slab (2.1 m incl. overhang; body 1.84 m)
    body_w=1.80, body_d=0.66, body_z0=0.16,                   # saidstone body between the legs
    leg_x=0.92, leg_y=0.35, leg_w=0.10, flare=1.6, sides=12,  # legs: shaft width, flare ratio at the foot
    rail_h=0.055, rail_out=0.012,                              # brass rails top and bottom of the body
    arm_x=1.005, arm_w=0.10, arm_y=0.30, arm_rise=2.02,        # ribbon arms (thickness = width / 8)
    awn_x=0.985, awn_t=0.012, awn_sag=0.03, awn_xseg=8,        # awning sheet
    plate=(-0.42, -0.04), plate_r=0.27, horn=(0.42, 0.02),
    brass='#C99A4E', stone='#F3CDBA', weft='#D98A6A', bread='#B9783F',
)
PARTS = {1: 'counter_top', 2: 'body', 3: 'rails', 4: 'legs', 5: 'arms', 6: 'awning', 7: 'plate', 8: 'loaves', 9: 'horn'}
MATS = ['bellbrass', 'saidstone', 'weft', 'bread']


def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


class Builder:
    """Collects faces into one bmesh with a material index and a part id per face."""
    def __init__(self):
        self.bm = bmesh.new()
        self.part = self.bm.faces.layers.int.new('part')
        self.man = self.bm.faces.layers.int.new('uv_manual')   # 1: UVs laid out here (unrolled bands), not by smart project
        self.uv = self.bm.loops.layers.uv.new('UVMap')

    def set_uv(self, f, uvs):
        f[self.man] = 1
        for loop, uv in zip(f.loops, uvs): loop[self.uv].uv = uv

    def face(self, vs, mat, part):
        f = self.bm.faces.new(vs); f.material_index = mat; f[self.part] = part; return f

    def verts(self, pts):
        return [self.bm.verts.new(p) for p in pts]

    def grid(self, rings, mat, part, closed=True, smooth=True):
        """rings: list of lists of points (same length); faces between consecutive rings (closed around)."""
        vr = [self.verts(r) for r in rings]
        n = len(rings[0]); fs = []
        for a, b in zip(vr, vr[1:]):
            for i in range(n if closed else n - 1):
                j = (i + 1) % n
                f = self.face([a[i], a[j], b[j], b[i]], mat, part); f.smooth = smooth; fs.append(f)
        return vr, fs

    def cap(self, ring_verts, mat, part, flip=False):
        vs = list(reversed(ring_verts)) if flip else list(ring_verts)
        return self.face(vs, mat, part)

    def box(self, x0, x1, y0, y1, z0, z1, mat, part, skip=()):
        c = [Vector((x, y, z)) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
        v = self.verts(c)
        quads = {'-z': (0, 2, 3, 1), '+z': (4, 5, 7, 6), '-y': (0, 1, 5, 4), '+y': (2, 6, 7, 3), '-x': (0, 4, 6, 2), '+x': (1, 3, 7, 5)}
        for k, q in quads.items():
            if k not in skip:
                f = self.face([v[i] for i in q], mat, part); f.smooth = False


def band(B, hw, hd, out, z0, z1, mat, part, top=True):
    """A flat band round a box (hw, hd half sizes): four outer faces standing `out` proud of it, and narrow lips
    top (unless the counter covers it) and bottom; no faces inside the body."""
    def rect(w, d, z): return [Vector((-w, -d, z)), Vector((w, -d, z)), Vector((w, d, z)), Vector((-w, d, z))]
    o0, o1 = B.verts(rect(hw + out, hd + out, z0)), B.verts(rect(hw + out, hd + out, z1))
    i0, i1 = B.verts(rect(hw, hd, z0)), B.verts(rect(hw, hd, z1))
    for k in range(4):
        j = (k + 1) % 4
        B.face([o0[k], o0[j], o1[j], o1[k]], mat, part).smooth = False
        B.face([i0[k], i0[j], o0[j], o0[k]], mat, part).smooth = False      # bottom lip
        if top: B.face([o1[k], o1[j], i1[j], i1[k]], mat, part).smooth = False


def superellipse(w, d, n, e=4.0):
    pts = []
    for i in range(n):
        t = 2 * math.pi * (i + .5) / n
        c, s = math.cos(t), math.sin(t)
        pts.append((w / 2 * math.copysign(abs(c) ** (2 / e), c), d / 2 * math.copysign(abs(s) ** (2 / e), s)))
    return pts


def leg_profile(h, w, flare, cap_h):
    """(z, width) rings of a leg: a short foot pad, the concave bell flare over the bottom 12%, the shaft, and a
    concave capital that widens under the counter."""
    fh = 0.12 * h; rings = [(0.0, w * flare), (0.012, w * flare)]
    for k in range(1, 6):
        t = k / 5; z = 0.012 + (fh - 0.012) * t
        rings.append((z, w + (w * flare - w) * (1 - t) ** 2.2))        # concave: wide foot, fast narrowing
    rings.append((h - cap_h, w))
    for k in range(1, 3):
        t = k / 2; rings.append((h - cap_h + cap_h * t, w + w * 0.3 * t ** 2.2))
    return rings


def build(p=P):
    B = Builder()
    tz, tt = p['top_z'], p['top_t']
    # --- counter top: slab with chamfered top edges (brass)
    hw, hd, ch = p['top_w'] / 2, p['top_d'] / 2, 0.018
    bot = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]
    top = [(-hw + ch, -hd + ch), (hw - ch, -hd + ch), (hw - ch, hd - ch), (-hw + ch, hd - ch)]
    rings = [[Vector((x, y, tz)) for x, y in bot], [Vector((x, y, tz + tt - ch)) for x, y in bot],
             [Vector((x, y, tz + tt)) for x, y in top]]
    vr, fs = B.grid(rings, 0, 1, smooth=False)
    B.cap(vr[0], 0, 1, flip=True); B.cap(vr[-1], 0, 1)
    # --- body (saidstone): front, back and side panels; no bottom (never seen), no top (under the slab)
    bw, bd = p['body_w'] / 2, p['body_d'] / 2
    B.box(-bw, bw, -bd, bd, p['body_z0'], tz, 1, 2, skip=('+z', '-z'))
    # --- rails (brass ribbons): a band round the body at the bottom and under the counter
    ro, rh = p['rail_out'], p['rail_h']
    for z0 in (p['body_z0'] - 0.02, tz - rh):
        band(B, bw, bd, ro, z0, z0 + rh, 0, 3, top=z0 < 0.5)
    # --- legs (brass): rounded-square shafts with a bell flare at the foot
    prof = leg_profile(tz, p['leg_w'], p['flare'], 0.07)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * p['leg_x'], sy * p['leg_y']
            rings = [[Vector((cx + x, cy + y, z)) for x, y in superellipse(wd, wd, p['sides'])] for z, wd in prof]
            B.grid(rings, 0, 4)                         # no caps: the foot sits on the ground, the top under the slab
    # --- ribbon arms (brass) and the awning (weft) share one path in the side view (y, z)
    path = arm_path(p)
    for sx in (-1, 1):
        ribbon(B, path, sx * p['arm_x'], p['arm_w'], p['arm_w'] / 8, 0, 5)
    awning(B, p, path)
    # --- turning plate (brass) with three loaves (bread)
    px, py = p['plate']; pr = p['plate_r']
    plate_prof = [(0.0, 0.020), (pr * .42, 0.020), (pr * .42, 0.0), (pr * .55, 0.0), (pr * .86, 0.028), (pr, 0.046),
                  (pr * .97, 0.052), (pr * .84, 0.036), (pr * .5, 0.026), (0.0, 0.026)]
    lathe(B, plate_prof, (px, py, tz + tt), 20, 0, 7)
    for (dx, dy, rot, s) in ((-0.07, 0.07, 0.5, 1.0), (0.08, 0.05, -0.35, 0.95), (0.0, -0.10, 0.1, 1.05)):
        loaf(B, (px + dx, py + dy, tz + tt + 0.026), rot, s, 3, 8)
    # --- speaking horn (brass): flared foot, curved stem, bell
    horn(B, p, 0, 9)
    bm = B.bm
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.normal_update()
    return bm


def arm_path(p):
    """Side-view path of a ribbon arm: up from the counter at the back, a quarter turn forward, a gentle run down
    toward the front, then a scroll that curls under (1.25 turns, radius 0.10 -> 0.035)."""
    y0, z0, z1 = p['arm_y'], p['top_z'] + p['top_t'], p['arm_rise']
    pts = []
    for k in range(6):
        pts.append((y0, z0 + (z1 - z0) * k / 6))
    R = 0.30; cy, cz = y0 - R, z1
    for k in range(11):
        t = math.pi / 2 * k / 10; pts.append((cy + R * math.cos(t), cz + R * math.sin(t)))
    a = pts[-1]; b = (-0.36, z1 + R - 0.09)
    for k in range(1, 6):
        t = k / 5; pts.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    # scroll: tangent at b points forward and down; curl turns counter-clockwise in (y, z) (forward -> down -> back)
    ty, tz_ = b[0] - a[0], b[1] - a[1]; L = math.hypot(ty, tz_); ty, tz_ = ty / L, tz_ / L
    r0, r1, turns, n = 0.10, 0.035, 1.25, 26
    nyl, nzl = -tz_, ty                                 # left normal (CCW rotation of the tangent)
    c = (b[0] + r0 * nyl, b[1] + r0 * nzl)
    phi0 = math.atan2(b[1] - c[1], b[0] - c[0])
    for k in range(1, n + 1):
        t = k / n; r = r0 + (r1 - r0) * t; phi = phi0 + 2 * math.pi * turns * t
        pts.append((c[0] + r * math.cos(phi), c[1] + r * math.sin(phi)))
    return pts


def path_normals(pts):
    """Right-hand normal of a 2D path (the outside of the curl, the top on the forward run)."""
    out = []
    for i in range(len(pts)):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, len(pts) - 1)]
        dy, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dy, dz) or 1
        out.append((dz / L, -dy / L))
    return out


def ribbon(B, path, x, w, t, mat, part):
    nrm = path_normals(path)
    rings = []
    for (y, z), (ny, nz) in zip(path, nrm):
        o = (ny * t / 2, nz * t / 2)
        rings.append([Vector((x - w / 2, y + o[0], z + o[1])), Vector((x + w / 2, y + o[0], z + o[1])),
                      Vector((x + w / 2, y - o[0], z - o[1])), Vector((x - w / 2, y - o[0], z - o[1]))])
    vr, fs = B.grid(rings, mat, part, smooth=False)
    # unrolled band: u = length along the path, v = round the cross-section (w, t, w, t)
    arc = [0.0]
    for a, b in zip(path, path[1:]): arc.append(arc[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    vk = [0.0, w, w + t, 2 * w + t, 2 * w + 2 * t]
    for idx, f in enumerate(fs):
        i, k = divmod(idx, 4)
        B.set_uv(f, [(arc[i], vk[k]), (arc[i], vk[k + 1]), (arc[i + 1], vk[k + 1]), (arc[i + 1], vk[k])])
    B.cap(vr[0], mat, part, flip=True); B.cap(vr[-1], mat, part)


def awning(B, p, path):
    """A cloth sheet over the arms: starts behind the quarter turn, follows the arms' top (offset outward by
    half a ribbon and half the cloth), rolls under with the scrolls; sags a little between the arms."""
    start = 7                                          # from the back of the quarter turn
    pts = path[start:]
    nrm = path_normals(path)[start:]
    lift = p['arm_w'] / 16 + p['awn_t'] / 2 + 0.004
    xs = [-p['awn_x'] + 2 * p['awn_x'] * j / p['awn_xseg'] for j in range(p['awn_xseg'] + 1)]
    t = p['awn_t']
    top, bot = [], []
    for (y, z), (ny, nz) in zip(pts, nrm):
        cy, cz = y + ny * lift, z + nz * lift
        rt, rb = [], []
        for x in xs:
            s = p['awn_sag'] * (1 - (x / p['awn_x']) ** 2)
            rt.append(Vector((x, cy + ny * t / 2, cz + nz * t / 2 - s)))
            rb.append(Vector((x, cy - ny * t / 2, cz - nz * t / 2 - s)))
        top.append(rt); bot.append(rb)
    vt = [B.verts(r) for r in top]; vb = [B.verts(r) for r in bot]
    n = len(xs)
    arc = [0.0]
    for a, b in zip(pts, pts[1:]): arc.append(arc[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    for i in range(len(pts) - 1):
        for j in range(n - 1):
            f = B.face([vt[i][j], vt[i][j + 1], vt[i + 1][j + 1], vt[i + 1][j]], 2, 6); f.smooth = True
            B.set_uv(f, [(xs[j], arc[i]), (xs[j + 1], arc[i]), (xs[j + 1], arc[i + 1]), (xs[j], arc[i + 1])])
            f = B.face([vb[i][j], vb[i + 1][j], vb[i + 1][j + 1], vb[i][j + 1]], 2, 6); f.smooth = True
            B.set_uv(f, [(-xs[j], arc[i]), (-xs[j], arc[i + 1]), (-xs[j + 1], arc[i + 1]), (-xs[j + 1], arc[i])])
    for i in range(len(pts) - 1):                      # side edges
        B.face([vt[i][0], vt[i + 1][0], vb[i + 1][0], vb[i][0]], 2, 6)
        B.face([vt[i][-1], vb[i][-1], vb[i + 1][-1], vt[i + 1][-1]], 2, 6)
    for i, flip in ((0, True), (len(pts) - 1, False)):  # back edge and the roll's inner end
        for j in range(n - 1):
            q = [vt[i][j], vb[i][j], vb[i][j + 1], vt[i][j + 1]]
            B.face(q if not flip else list(reversed(q)), 2, 6)


def lathe(B, prof, centre, seg, mat, part, axis=None):
    """Surface of revolution of (r, h) points around +Z (or `axis`: a 3x3 rotation taking +Z to it)."""
    cx, cy, cz = centre; M = axis or Matrix.Identity(3)
    rings = []
    for r, h in prof:
        ring = []
        for k in range(seg):
            a = 2 * math.pi * k / seg
            v = M @ Vector((max(r, 1e-4) * math.cos(a), max(r, 1e-4) * math.sin(a), h))
            ring.append(Vector((cx, cy, cz)) + v)
        rings.append(ring)
    vr, fs = B.grid(rings, mat, part)
    # the profile is drawn outward-first or inward-first; make the faces point away from the axis on the outside
    return vr, fs


def loaf(B, c, rot, s, mat, part):
    """An oval loaf: a squashed UV sphere, flat underneath."""
    seg, rings_n = 10, 6
    a, b, h = 0.115 * s, 0.068 * s, 0.062 * s
    R = Matrix.Rotation(rot, 3, 'Z')
    rings = []
    for i in range(1, rings_n):
        th = math.pi * i / rings_n
        z = math.cos(th); rr = math.sin(th)
        zz = h * z if z > 0 else h * 0.25 * z      # flatter underneath
        rings.append([Vector(c) + R @ Vector((a * rr * math.cos(2 * math.pi * k / seg), b * rr * math.sin(2 * math.pi * k / seg), zz + h * 0.25)) for k in range(seg)])
    rings = rings[::-1]                             # bottom to top, so the faces point outward
    vr, fs = B.grid(rings, mat, part)
    topv = B.verts([Vector(c) + Vector((0, 0, h * 1.25))])[0]
    botv = B.verts([Vector(c) + Vector((0, 0, h * 0.25 - h * 0.25))])[0]
    for k in range(seg):
        j = (k + 1) % seg
        B.face([vr[-1][k], vr[-1][j], topv], mat, part).smooth = True
        B.face([vr[0][j], vr[0][k], botv], mat, part).smooth = True


def horn(B, p, mat, part):
    hx, hy = p['horn']; z0 = p['top_z'] + p['top_t']
    # foot: a bell flare (1.6x the stem over the bottom 12% of the horn's height)
    foot = [(0.0, 0.03), (0.026, 0.03), (0.03, 0.022), (0.042, 0.010), (0.052, 0.003), (0.056, 0.0)]
    vr, fs = lathe(B, foot[::-1], (hx, hy, z0), 12, mat, part)
    # stem: a tube along a curve that rises and bends forward-left, ending in the bell's throat
    ctrl = [Vector((hx, hy, z0 + 0.025)), Vector((hx, hy, z0 + 0.18)), Vector((hx - 0.03, hy - 0.02, z0 + 0.30)),
            Vector((hx - 0.09, hy - 0.09, z0 + 0.36))]
    pts = [bezier(ctrl, k / 13) for k in range(14)]
    rs = 0.016
    rings = []
    for i, c in enumerate(pts):
        tdir = (pts[min(i + 1, 13)] - pts[max(i - 1, 0)]).normalized()
        u = tdir.cross(Vector((1, 0, 0))).normalized(); v = tdir.cross(u)
        rr = rs * (1 + 0.35 * (i / 13) ** 2)
        rings.append([c + (u * math.cos(2 * math.pi * k / 8) + v * math.sin(2 * math.pi * k / 8)) * rr for k in range(8)])
    B.grid(rings, mat, part)
    # bell: an exponential flare along the stem's end direction, outer and inner skins joined at the lip
    end = pts[-1]; d = (pts[-1] - pts[-3]).normalized()
    M = d.to_track_quat('Z', 'Y').to_matrix()
    L = 0.20; outer, inner = [], []
    for k in range(9):
        t = k / 8; r = 0.022 + 0.10 * t ** 2.6
        outer.append((r, t * L))
    inner = [(max(r - 0.006, 0.012), h) for r, h in outer[::-1]]
    lip = [(outer[-1][0] + 0.006, L), (outer[-1][0] + 0.004, L + 0.006)]
    prof = outer + lip + inner
    lathe(B, prof, tuple(end), 16, mat, part, axis=M)


def bezier(c, t):
    a, b, cc, d = c
    return a * (1 - t) ** 3 + b * 3 * (1 - t) ** 2 * t + cc * 3 * (1 - t) * t ** 2 + d * t ** 3


def make_object(bm, p=P, name='BakersStall'):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for m in MATS:
        mat = bpy.data.materials.get(m) or bpy.data.materials.new(m)
        col = srgb({'bellbrass': p['brass'], 'saidstone': p['stone'], 'weft': p['weft'], 'bread': p['bread']}[m])
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = (*col, 1)
        bsdf.inputs['Roughness'].default_value = 1.0
        bsdf.inputs['Metallic'].default_value = 0.0
        if 'Specular IOR Level' in bsdf.inputs: bsdf.inputs['Specular IOR Level'].default_value = 0.0
        mat.diffuse_color = (*col, 1)
        me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    ob['part_names'] = json.dumps({str(k): v for k, v in PARTS.items()})
    bpy.context.scene.collection.objects.link(ob)
    # recalculate outward normals per connected piece (the generators wind some pieces inward)
    bm2 = bmesh.new(); bm2.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    bm2.to_mesh(me); bm2.free()
    unwrap(ob)
    return ob


def unwrap(ob):
    """Smart-project every face whose UVs were not laid out by hand (the bands), then scale all islands to one
    texel density and pack them into the 0-1 square."""
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.scene.objects: o.select_set(o == ob)
    man = ob.data.attributes['uv_manual'].data
    for poly in ob.data.polygons: poly.select = man[poly.index].value == 0
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(55), island_margin=0.004, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(margin=0.006, rotate=True, shape_method='CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT')


def report(ob):
    me = ob.data; me.calc_loop_triangles()
    tris = len(me.loop_triangles)
    parts = {}
    attr = me.attributes['part']
    for poly in me.polygons:
        k = PARTS[attr.data[poly.index].value]; parts[k] = parts.get(k, 0) + len(poly.vertices) - 2
    dims = ob.dimensions
    print(f'[stall] triangles {tris}; size {dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f} m; parts {parts}')
    prof = leg_profile(P['top_z'], P['leg_w'], P['flare'], 0.07)
    print(f'[stall] leg flare: foot {prof[0][1] / P["leg_w"]:.2f}x the shaft over the bottom {0.12 * P["top_z"]:.3f} m '
          f'(12% of {P["top_z"]:.2f} m); ribbon arm thickness/width = {1 / 8:.3f}')
    return tris


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument('--blend', help='save the .blend here (the input of paintproject.py)')
    ap.add_argument('--glb', help='export a GLB with flat base colours here')
    a = ap.parse_args(argv)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ob = make_object(build())
    report(ob)
    if a.blend:
        bpy.ops.wm.save_as_mainfile(filepath=a.blend, compress=True)
        print('[stall] saved', a.blend)
    if a.glb:
        for o in bpy.context.scene.objects: o.select_set(o == ob)
        bpy.ops.export_scene.gltf(filepath=a.glb, export_format='GLB', use_selection=True, export_yup=True,
                                  export_apply=True, export_materials='EXPORT', export_texcoords=True, export_normals=True)
        print('[stall] exported', a.glb)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
