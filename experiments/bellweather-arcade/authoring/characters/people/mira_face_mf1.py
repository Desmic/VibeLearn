# Mira's mouth and her face of resolve (task MF1, 22 Dec 2026). Works on the finished low model kept in mira-before-mf1.blend
# (the raw model is not needed): takes out the flat dark ball behind her lips, gives the mouth an inside (lips that turn in,
# a warm throat that darkens with depth, one even row of upper teeth, a tongue), makes the lips part as an almond instead
# of a box, and adds four shapes: `firm` (the painted smile's corners brought level and set), `browKnit` (brows down and
# together), `eyeWide` (the upper rim up), `lidTense` (the lower rim up a little). Then build_person.py's own export.
#
#   blender -b --factory-startup mira-before-mf1.blend --python mira_face_mf1.py -- <out folder | game> [save.blend]
# <out folder> gets public/characters/mira.glb|json and src/people/rigs/mira.ts; `game` writes the game's own.
import bpy, bmesh, os, sys, math, importlib.util
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('build_person', os.path.join(HERE, 'build_person.py')); bp = importlib.util.module_from_spec(sp); sp.loader.exec_module(bp)
args = sys.argv[sys.argv.index('--') + 1:]
bp.setup('mira'); P = bp.P
if args[0] != 'game':
    bp.GAME = args[0]; os.makedirs(os.path.join(args[0], 'public', 'characters'), exist_ok=True)

M0, K, MW = P['mouth']; BX, BZ, BW, BH = P['brow']; EX, EZ, EW, EH = P['eye']
MOUTH = dict(
    # the inside, ring by ring from the lips' edge: how far back (m), how far apart up and down, how wide, its colour's depth 0..1
    rings=[(0, 0, 1, .0), (.0022, .0007, .985, .16), (.0065, .0032, .95, .42), (.015, .0070, .86, .78), (.027, .0085, .68, 1.)], cap=.033,
    # teeth: half-width, behind the lip, root above the line, tip below it at the middle and at the ends
    teeth=(.0180, .0046, .0060, .0026, .0008),
    tongue=((0, .018, -.0112), (.0125, .0125, .0042)),
    lip=(.74, .37, .29), mid=(.56, .24, .22), deep=(.32, .12, .13),
    tooth=(.88, .81, .74), tooth_root=(.60, .42, .38), tongue_col=(.68, .32, .30),
    rise=.0016, tuck=.0022, taper=.7, hang=.42,
    # the sculpt's own crease under the parting line (m, at the middle); the parting set level (`firm`): how far under the line, how far lower at the corners
    crease=.0029, level=.0020, set=.0028)

lo = bpy.data.objects['MiraLow']; me = lo.data
smooth = bp.smooth


def uvs():
    a = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', a); return a.reshape(-1, 2)


# ── out: the old dark ball (all of its faces sit on one point of the eye picture) ──
u = uvs(); old = set()
for p in me.polygons:
    if p.material_index == 1 and all(abs(u[i][0] - .012) < 1e-3 and abs(u[i][1] - .512) < 1e-3 for i in p.loop_indices): old.update(p.vertices)
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[bm.verts[i] for i in old], context='VERTS')
# the lips were parted 3 mm above the sculpt's own crease (across the upper lip's underside), so the lower lip carried a
# knife-thin shelf up with it: the old cut is closed and the lips parted along the crease
sh = {k: bm.verts.layers.shape[k] for k in bm.verts.layers.shape.keys()}
line_at = lambda X: M0 + K * X * X
crease = lambda X: line_at(X) - MOUTH['crease'] * max(0, 1 - (X / MW) ** 2) ** .8
seam = [v for v in bm.verts if v.is_boundary and abs(v.co.x) < MW * 1.1 and abs(v.co.z - line_at(v.co.x)) < .002 and v.co.y < -.09]
bmesh.ops.remove_doubles(bm, verts=seam, dist=1e-5)
region = lambda v: abs(v.co.x) < MW * 1.03 and abs(v.co.z - M0) < .02 and v.co.y < -.085
off = lambda v: v.co.z - crease(v.co.x)
def slide(v, dz):   # along the face, all shapes alike
    for l in sh.values(): v[l].z += dz
    v.co.z += dz
zero = set()
for v in [v for v in bm.verts if region(v) and abs(off(v)) < .00045]: slide(v, -off(v)); zero.add(v)
ends = [min((v for v in zero if v.co.x * s > 0), key=lambda v: abs(abs(v.co.x) - MW)) for s in (-1, 1)]
XA, XB = ends[0].co.x, ends[1].co.x
zero = {v for v in zero if XA - 1e-6 <= v.co.x <= XB + 1e-6}
for e in [e for e in bm.edges if all(region(v) for v in e.verts)]:
    a, b = e.verts
    if a in zero or b in zero or off(a) * off(b) > 0: continue
    t = off(a) / (off(a) - off(b)); X = a.co.x + (b.co.x - a.co.x) * t
    if not XA < X < XB: continue
    _, nv = bmesh.utils.edge_split(e, a, t); slide(nv, -off(nv)); zero.add(nv)
for f in list({f for v in zero for f in v.link_faces}):
    zs = [v for v in f.verts if v in zero]
    if len(zs) == 2 and not bm.edges.get(zs): bmesh.utils.face_split(f, zs[0], zs[1])
bmesh.ops.triangulate(bm, faces=[f for f in {f for v in zero for f in v.link_faces} if len(f.verts) > 3])
cut = [e for e in bm.edges if e.verts[0] in zero and e.verts[1] in zero]
print('[person] crease cut', len(cut), 'edges', len(zero), 'points; ends', round(XA, 4), round(XB, 4), 'bad', [round(v.co.x, 4) for v in zero if sum(e.other_vert(v) in zero for e in v.link_edges) != 2])
bmesh.ops.split_edges(bm, edges=cut)
E = [e for e in bm.edges if e.is_boundary and all(XA - 1e-5 <= v.co.x <= XB + 1e-5 and abs(off(v)) < 1e-5 and v.co.y < -.085 for v in e.verts)]
nb = {}
for e in E:
    a, b = e.verts; nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
assert all(len(x) == 2 for x in nb.values()), sorted((round(v.co.x, 4), len(x)) for v, x in nb.items() if len(x) != 2)
start = min(nb, key=lambda v: v.co.x); end = max(nb, key=lambda v: v.co.x)
def walk(first):
    out = [start, first]
    while out[-1] is not end: out.append(next(x for x in nb[out[-1]] if x is not out[-2]))
    return out
chains = [walk(x) for x in nb[start]]
under = lambda c: sum(off(f_v) for v in c[1:-1] for f in v.link_faces for f_v in f.verts)   # the lower lip's faces lie under the cut
chains.sort(key=under)
bm.verts.index_update(); lower = [v.index for v in chains[0]]; upper = [v.index for v in chains[1]]
bm.to_mesh(me); bm.free()
print('CUSTOMN', me.has_custom_normals); bp.log('old mouth out', len(old), 'points; lower lip', len(lower), 'upper', len(upper))

# ── the shapes ──
co = bp.coords(me); x, y, z = co[:, 0], co[:, 1], co[:, 2]
kb = me.shape_keys.key_blocks
def key(n):
    a = np.empty(len(me.vertices) * 3, np.float32); kb[n].data.foreach_get('co', a); return a.reshape(-1, 3) - co
gi = {g.name: g.index for g in lo.vertex_groups}; rigid = np.zeros(len(co), bool)
for v in me.vertices:
    for g in v.groups:
        if g.group in (gi['EyeL'], gi['EyeR'], gi['LidL'], gi['LidR']) and g.weight > .5: rigid[v.index] = True
skin = (y < -.03) & (np.abs(x) < .09) & (z > P['chin'] - .04) & (z < BZ + .04) & ~rigid
parting = M0 + K * x ** 2; un = np.clip(np.abs(x) / MW, 0, 1); almond = (1 - un ** 2) ** MOUTH['taper']; line = parting - MOUTH['crease'] * (1 - un ** 2) ** .8
gauss = lambda cx, cz, rx, rz: np.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2))
low = np.zeros(len(co), bool); low[lower] = True; up = np.zeros(len(co), bool); up[upper] = True
corners = [lower[0], lower[-1]]; low[corners] = up[corners] = False

# open: the jaw as it was, but at the lips the drop eases to nothing at the corners (an almond, not a box); below, the chin whole
a = math.radians(11); piv = np.array([0, P['joints']['Head'][1], M0 + .012]); rel = co - piv   # (as build_person.py stage_face)
turned = np.stack([rel[:, 0], rel[:, 1] * math.cos(a) - rel[:, 2] * math.sin(a), rel[:, 1] * math.sin(a) + rel[:, 2] * math.cos(a)], 1) + piv
below = ((z < line - 1e-5) | low) & ~up; below[corners] = True
wj = smooth(.072, .045, np.abs(x)) * smooth(P['chin'] - .035, P['chin'] - .008, z) * (below & (y < -.01) & ~rigid)
was = (turned - co) * wj[:, None]
drops = below; fall = float(was[lower, 2].min()); hang = MOUTH['hang']
k = np.where(drops, almond + (1 - almond) * smooth(.001, .024, line - z), 0)
d = was * k[:, None]
# the corners go part of the way down with the jaw (`hang`), so an open mouth is an oval and not a laughing U
pull = hang * fall * un ** 2 * np.where(np.abs(x) > MW, smooth(MW * 1.7, MW, np.abs(x)), 1) * np.where(z > line, smooth(.014, .0, z - line), smooth(.024, .001, line - z)) * skin
d[:, 2] += pull
bandup = ~drops & ~low & skin & (np.abs(x) < MW) & (z > line - .0004)
d[:, 2] += MOUTH['rise'] * almond * smooth(.012, .002, z - line) * bandup
d[:, 0] += -np.sign(x) * MOUTH['tuck'] * np.exp(-(((np.abs(x) - MW) / .012) ** 2 + ((z - line) / .012) ** 2)) * skin
bp.add_key(lo, 'open', d)

# press: as it was, about the new parting
near = (np.abs(z - line) < .009) & (np.abs(x) < MW * 1.15) & skin; d = np.zeros_like(co)
d[:, 2] = (line - z) * .4 * near * smooth(.009, .004, np.abs(z - line)) * smooth(MW * 1.15, MW * .7, np.abs(x)); d[:, 0] = -np.sign(x) * .0015 * near * smooth(MW * .3, MW, np.abs(x))
bp.add_key(lo, 'press', d)

# firm: the parting brought level (the paint and the sculpt smile), its corners a touch below, the lips held, the cheek beside it eased
d = np.zeros_like(co); side = np.abs(x)
near = np.exp(-(((z - line) / .013) ** 2)) * smooth(MW * 1.75, MW * 1.02, side) * skin
d[:, 2] = (M0 - MOUTH['level'] - MOUTH['set'] * un ** 2 - line) * near
d[:, 0] = -np.sign(x) * .0009 * un ** 2 * near; d[:, 1] = .0007 * un ** 2 * near
d[:, 2] += (line - z) * .16 * smooth(.010, .003, np.abs(z - line)) * smooth(MW * 1.2, MW * .7, side) * skin
bp.add_key(lo, 'firm', d)

# browKnit: the brows down and together: their inner ends most, the outer hardly (level, not a V), the skin between them forward
d = np.zeros_like(co)
for s in (1, -1):
    g = gauss(s * BX, BZ, BW * 1.45, BH * 2.4) * skin * (x * s > 0); inner = np.clip((BX + BW - x * s) / (2 * BW), 0, 1)
    d[:, 2] += -g * (.0012 + .0034 * inner); d[:, 0] += -s * g * .0024 * inner; d[:, 1] += -g * .0007 * inner
d *= smooth(.0, .006, np.abs(x))[:, None]
bp.add_key(lo, 'browKnit', d)

# the eyes: the upper rim up (wide), the lower rim up a little (held, not soft)
def rim(sign, lift, ry):
    d = np.zeros_like(co)
    for s in (1, -1):
        dx = (x - s * EX) / (EW * 1.05); edge = EZ + sign * EH * np.sqrt(np.clip(1 - dx ** 2, 0, 1))
        w = np.exp(-(((z - edge) / ry) ** 2)) * np.clip(1 - dx ** 2, 0, 1) ** .6 * ((z - EZ) * sign > -.0005) * skin
        d[:, 2] += w * lift; d[:, 1] += w * lift * .25 * sign
    return d
bp.add_key(lo, 'eyeWide', rim(1, .0015, .007))
bp.add_key(lo, 'lidTense', rim(-1, .0011, .009))
shapes = {n: key(n) for n in [b.name for b in me.shape_keys.key_blocks][1:]}

# ── the picture: a strip beside the lids' skin (columns 0-10): the inside by depth, the teeth, the tongue ──
im = bpy.data.images['MiraEye']; N = im.size[0]; px = np.empty(N * N * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(N, N, 4)
def strip(a, b, stops):
    t = np.linspace(0, 1, b - a); st = np.array([s[0] for s in stops]); cs = np.array([s[1] for s in stops])
    px[a:b, :11, :3] = np.stack([np.interp(t, st, cs[:, i]) for i in range(3)], 1)[:, None, :]
strip(128, 192, [(0, MOUTH['lip']), (.12, MOUTH['lip']), (.45, MOUTH['mid']), (.85, MOUTH['deep']), (1, MOUTH['deep'])])
strip(192, 226, [(0, MOUTH['tooth']), (.6, MOUTH['tooth']), (.9, MOUTH['tooth_root']), (1, MOUTH['tooth_root'])])
strip(226, 241, [(0, MOUTH['tongue_col']), (1, MOUTH['tongue_col'])])
strip(241, 256, [(0, (.20, .11, .08)), (1, (.15, .08, .06))])   # the eyes' rims: the iris's own brown, so in profile the eye stays an eye
im.pixels.foreach_set(px.ravel()); im.update(); im.pack()
row = lambda a, b, t: (4.5 / N, (a + 3 + (b - a - 6) * t) / N)

# the crease was painted dark; along the lower lip's new edge that paint would show as a blot when the mouth opens
ci = bpy.data.images['MiraColour']; S = ci.size[0]; cp = np.empty(S * S * 4, np.float32); ci.pixels.foreach_get(cp); cp = cp.reshape(S, S, 4)
u = uvs(); mask = np.zeros((S, S), bool); lip = np.zeros((S, S), bool)
for p in me.polygons:
    c = p.center
    if p.material_index or abs(c.x) > MW * .8 or c.y > -.09: continue
    dz = M0 + K * c.x ** 2 - MOUTH['crease'] * (1 - (c.x / MW) ** 2) ** .8 - c.z
    if not 0 < dz < .0065: continue
    t = np.array([u[i] for i in p.loop_indices]) * S; x0, y0 = np.floor(t.min(0)).astype(int) - 2; x1, y1 = np.ceil(t.max(0)).astype(int) + 2
    gy, gx = np.mgrid[y0:y1, x0:x1] + .5; e1, e2 = t[1] - t[0], t[2] - t[0]; det = e1[0] * e2[1] - e1[1] * e2[0]
    if abs(det) < 1e-6: continue
    a_ = ((gx - t[0][0]) * e2[1] - (gy - t[0][1]) * e2[0]) / det; b_ = ((gy - t[0][1]) * e1[0] - (gx - t[0][0]) * e1[1]) / det
    (mask if dz < .003 else lip)[y0:y1, x0:x1] |= (a_ > -.15) & (b_ > -.15) & (a_ + b_ < 1.15)
tone = np.median(cp[lip & ~mask][:, :3], 0); lum = cp[:, :, :3].mean(2); dark = np.clip((tone.mean() * .95 - lum) / (tone.mean() * .25), 0, 1) * mask
cp[:, :, :3] += (tone * .93 - cp[:, :, :3]) * dark[..., None]; ci.pixels.foreach_set(cp.ravel()); ci.update(); ci.pack()
ni = bpy.data.images['MiraNormal']; np_ = np.empty(S * S * 4, np.float32); ni.pixels.foreach_get(np_); np_ = np_.reshape(S, S, 4)   # its folded normals too
np_[mask, :3] = (.5, .5, 1); ni.pixels.foreach_set(np_.ravel()); ni.update(); ni.pack()
bp.log('crease paint lifted on', int((dark > .1).sum()), 'pixels; lip tone', tone.round(2))

# ── the inside ──
V, F, UV, SRC = [], [], [], []   # points, faces, one uv per point, and which lip point (and how much of its shapes) each follows
loop = [(i, -1) for i in lower] + [(i, 1) for i in upper[-2:0:-1]]; n = len(loop)
for back, apart, wide, depth in MOUTH['rings']:
    for i, s in loop:
        c = co[i]; e = 1 - min(1, abs(c[0]) / MW) ** 2 if i not in corners else 0
        V.append((c[0] * wide, c[1] + back, c[2] + s * apart * math.sqrt(e))); UV.append(row(128, 192, depth)); SRC.append((i, 1 if back < .01 else .85))
nr = len(MOUTH['rings'])
for r in range(nr - 1):
    for j in range(n): a, b = r * n + j, r * n + (j + 1) % n; F.append((a, b, b + n, a + n))
mid = int(np.argmin(np.abs(co[lower][:, 0]))); cy = float(co[lower[mid]][1])
V.append((0, cy + MOUTH['cap'], M0 - .003)); UV.append(row(128, 192, 1)); SRC.append((lower[mid], .5)); cap = len(V) - 1
for j in range(n): F.append(((nr - 1) * n + j, (nr - 1) * n + (j + 1) % n, cap))
bag = len(F)
# teeth: one even strip hung behind the upper lip, a little rounded, its ends eased up and back
tw, tb, tr, tip0, tip1 = MOUTH['teeth']; ux = co[upper][:, 0]; o = np.argsort(ux); nt = 14; tv = [0, .3, .72, .94, 1]; base = len(V)
for i in range(nt + 1):
    a = -1 + 2 * i / nt; X = a * tw; Y = float(np.interp(X / .95, ux[o], co[upper][o, 1])) ; Y = cy + (Y - cy) * .85 + tb + .0025 * a ** 4
    top = M0 - MOUTH['crease'] + tr; bot = float(np.interp(X, ux[o], co[upper][o, 2])) - (tip0 + (tip1 - tip0) * a * a)
    for t in tv: V.append((X, Y + (.0010 * ((t - .5) * 2) ** 2 if t > .5 else 0), top + (bot - top) * t)); UV.append(row(192, 226, 1 - t)); SRC.append((0, 0))
m = len(tv)
for i in range(nt):
    for j in range(m - 1): a = base + i * m + j; F.append((a, a + m, a + m + 1, a + 1))
teeth = len(F)
# tongue: the top half of a flattened ball, lying in the lower half, going with the jaw
(tx, ty, tz), (rx, ry, rz) = MOUTH['tongue']; base = len(V); nu, nv = 10, 4
for j in range(nv + 1):
    e = math.pi / 2 * j / nv
    for i in range(nu):
        a = 2 * math.pi * i / nu; V.append((tx + rx * math.cos(e) * math.cos(a), cy + ty + ry * math.cos(e) * math.sin(a), M0 + tz + rz * math.sin(e))); UV.append(row(226, 241, .5)); SRC.append((lower[mid], .85))
for j in range(nv):
    for i in range(nu): a, b = base + j * nu + i, base + j * nu + (i + 1) % nu; F.append((a, b, b + nu, a + nu))

tongue = len(F)
# the eyes: a rim from each opening's edge back to just over the lid's shell (from the side one looked past the ball, through her head)
import json
edges = {}
for p in me.polygons:
    for ek in p.edge_keys: edges[ek] = edges.get(ek, 0) + 1
eyes = json.loads(lo['eyes']); Rl = lo['ball_r'] + bp.EYE['lid_gap'] + .0004; rims = {}
for X, s in (('L', 1), ('R', -1)):
    c = np.array(eyes[X]); link = {}
    for (a, b), cnt in edges.items():
        if cnt == 1 and all(not rigid[i] and co[i][1] < c[1] + .012 and abs(co[i][0] - c[0]) < EW * 1.35 and abs(co[i][2] - c[2]) < EH * 1.8 for i in (a, b)): link.setdefault(a, []).append(b); link.setdefault(b, []).append(a)
    odd = [i for i, l in link.items() if len(l) != 2]; assert not odd, (X, len(link), odd)
    first = next(iter(link)); lp = [first, link[first][0]]
    while True:
        nx = next(i for i in link[lp[-1]] if i != lp[-2])
        if nx == first: break
        lp.append(nx)
    bp.log('eye', X, len(lp), 'of', len(link), 'edge points'); base = len(V); m = len(lp)
    for back in (0, 1):
        for i in lp:
            q = co[i].copy()
            if back:
                rr = (q - c) * [1, 0, 1]; q = c + rr * .985; q[1] = max(co[i][1] + .0004, c[1] - math.sqrt(max(1e-8, Rl ** 2 - float(rr @ rr))))
            V.append(tuple(q)); UV.append(row(241, 256, back)); SRC.append((i, 1))
    for j in range(m): k2 = (j + 1) % m; rims[len(F)] = c; F.append((base + j, base + k2, base + m + k2, base + m + j))

V = np.array(V, np.float32); mm = bpy.data.meshes.new('MiraMouthIn'); mm.from_pydata([tuple(v) for v in V], [], F)
uvl = mm.uv_layers.new(name='UVMap')
for l in mm.loops: uvl.data[l.index].uv = UV[l.vertex_index]
mo = bpy.data.objects.new('MiraMouthIn', mm); bpy.context.scene.collection.objects.link(mo)
for q in me.materials: mm.materials.append(q)
# every face toward whoever looks in: the bag toward its own axis, the teeth out of the face, the tongue up and out
b2 = bmesh.new(); b2.from_mesh(mm); b2.faces.ensure_lookup_table(); b2.normal_update()
side_of = {}
for i, f in enumerate(b2.faces):
    f.material_index = 1; f.smooth = True; c = f.calc_center_median()
    want = Vector((-c.x * .3, -.004, M0 - MOUTH['crease'] * max(0, 1 - (c.x / MW) ** 2) ** .8 + K * c.x ** 2 - c.z)) if i < bag else Vector((c.x, -.03, 0)) if i < teeth else c - Vector((tx, cy + ty, M0 + tz - .004)) if i < tongue else Vector((rims[i][0] - c.x, -.002, rims[i][2] - c.z))
    side_of[i] = f.normal.dot(want) * f.calc_area()
# the throat and each eye's rim are strips wound one way round: turned as a whole (at the corners a single face misjudges)
sheet = lambda i: 'bag' if i < bag else 'teeth' if i < teeth else i if i < tongue else 'rim' + str(rims[i][0] > 0)
votes = {}
for i, s in side_of.items(): votes[sheet(i)] = votes.get(sheet(i), 0) + s
for i, f in enumerate(b2.faces):
    if votes[sheet(i)] < 0: f.normal_flip()
bmesh.ops.triangulate(b2, faces=b2.faces); b2.to_mesh(mm); b2.free()
mo.shape_key_add(name='Basis', from_mix=False)
for nme, disp in shapes.items():
    q = V + np.array([disp[i] * w for i, w in SRC], np.float32)
    s = mo.shape_key_add(name=nme, from_mix=False); s.data.foreach_set('co', q.ravel()); s.value = 0
mo.vertex_groups.new(name='Head').add(list(range(len(V))), 1.0, 'REPLACE')
for q in bpy.data.objects: q.select_set(q in (lo, mo))
bpy.context.view_layer.objects.active = lo; bpy.ops.object.join(); me = lo.data
bp.log('mouth in:', len(F), 'faces;', len(me.polygons), 'polys; keys', [b.name for b in me.shape_keys.key_blocks], 'materials', [q.name for q in me.materials])
bp.stage_export()
if len(args) > 1: bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=args[1], compress=True)
