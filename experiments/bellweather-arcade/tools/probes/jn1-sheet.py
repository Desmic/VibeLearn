# (task JN1) A picture of the joins, from the same data the game would build them from (buildParts in src/kit/made-things.ts: boxes,
# cylinders, balls, cones and rings). Background Blender only; nothing of the game's light or paint is in it.
#   node tools/probes/jn1-joins.mjs --root <build>/out --looks <looks.json>
#   bash tools/probes/room.sh 4 "<blender>" -b -t 4 --factory-startup --python tools/probes/jn1-sheet.py -- <looks.json> <out.jpg> <set> [columns]
# <set>: best (the pairs in BEST: nine beside the same two turned round, and two doubles), all, later, ways
import bpy, json, math, sys
from mathutils import Matrix, Vector, Euler

looks, out, which = sys.argv[sys.argv.index('--') + 1:][:3]
rest = sys.argv[sys.argv.index('--') + 4:]
BEST = ['kite star', 'star kite', 'star dark', 'dark star', 'tree bell', 'bell tree', 'bell cloud', 'cloud bell', 'bird leaf', 'leaf bird',
        'star fountain', 'fountain star', 'bell bird', 'bird bell', 'flower bell', 'bell flower', 'bird bird', 'bell bell', 'fountain bird', 'bird fountain']
data = json.load(open(looks, encoding='utf-8'))
by = {' '.join(j['row']): j for j in data['joins']}

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))   # the game's y is up, Blender's z

def lin(c):
    v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)

mats = {}
def material(c, lit, op):
    k = (c, bool(lit), round(op, 2))
    if k in mats: return mats[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); r = lin(c)
    b.inputs['Base Color'].default_value = (*r, 1); b.inputs['Roughness'].default_value = .75; b.inputs['Alpha'].default_value = op
    if lit:
        b.inputs['Emission Color'].default_value = (*[x + (1 - x) * .2 * min(1, max(r) * 4) for x in r], 1); b.inputs['Emission Strength'].default_value = .9
    mats[k] = m; return m

def lathe(rings, n):
    v, f = [], []
    for r, y in rings:
        for i in range(n):
            a = i / n * math.tau; v.append((math.sin(a) * r, y, math.cos(a) * r))
    for j in range(len(rings) - 1):
        for i in range(n):
            k = (i + 1) % n; f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    f.append(tuple(range(n))[::-1]); f.append(tuple((len(rings) - 1) * n + i for i in range(n)))
    return v, f

def shape(p):
    d, s = p['d'], p['s']
    if s == 'box':
        x, y, z = [q / 2 for q in d[:3]]
        v = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
        return v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    if s == 'cyl': return lathe([(max(d[1], 1e-4), -d[2] / 2), (max(d[0], 1e-4), d[2] / 2)], int(d[3]) if len(d) > 3 else 14)
    if s == 'cone': return lathe([(d[0], -d[1] / 2), (1e-4, d[1] / 2)], int(d[2]) if len(d) > 2 else 14)
    if s == 'ball':
        q = d[1] if len(d) > 1 and d[1] else 1
        return lathe([(max(1e-4, math.sin(j / 12 * math.pi) * d[0]), -math.cos(j / 12 * math.pi) * d[0] * q) for j in range(13)], 18)
    R, r, arc = d[0], d[1], (d[2] if len(d) > 2 and d[2] else 1) * math.tau; v, f = [], []
    for j in range(8):
        for i in range(29):
            u, w = i / 28 * arc, j / 8 * math.tau; v.append(((R + r * math.cos(w)) * math.cos(u), (R + r * math.cos(w)) * math.sin(u), r * math.sin(w)))
    for j in range(8):
        for i in range(28): a, b = j * 29 + i, (j + 1) % 8 * 29 + i; f.append((a, b, b + 1, a + 1))
    return v, f

def build(parts, base, clear=0.0, pose=None):
    """one look as one object per material: `base` places it, in the game's axes"""
    pile = {}
    for p in parts:
        if p.get('g') == 'streak': continue   # (seen only while its deed moves it)
        b2 = base
        if pose and p.get('g') != 'ground': b2 = base @ Matrix.Translation((0, pose[1], 0)) @ Matrix.Rotation(pose[0], 4, 'X') @ Matrix.Translation((0, -pose[1], 0))
        if p.get('ry'): a = Vector(p['about']); b2 = b2 @ Matrix.Translation(a) @ Matrix.Rotation(p['ry'], 4, 'Y') @ Matrix.Translation(-a)
        v, f = shape(p); r = p.get('rot') or (0, 0, 0)
        turn = Matrix.Rotation(r[0], 4, 'X') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[2], 4, 'Z')   # three's XYZ
        op = (p.get('op') or 1) * (1 - clear)
        for i in range(p.get('n') or 1):
            at = Vector(p.get('at') or (0, 0, 0)) + Vector(p.get('step') or (0, 0, 0)) * i
            M = b2 @ Matrix.Translation(at) @ turn
            V, F, S = pile.setdefault((p['c'], bool(p.get('lit')), op), ([], [], [])); n = len(V)
            V += [tuple(C @ (M @ Vector(q))) for q in v]; F += [tuple(n + k for k in q) for q in f]; S += [not p.get('flat') and p['s'] != 'box'] * len(f)
    made = []
    for (c, lit, op), (V, F, S) in pile.items():
        me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', S); me.validate(); me.update()
        o = bpy.data.objects.new('l', me); o.data.materials.append(material(c, lit, op)); bpy.context.collection.objects.link(o); made.append(o)
        if lit: o.visible_shadow = False
    return made

def bounds(obs):
    vs = [v.co for o in obs for v in o.data.vertices]
    return Vector([min(v[i] for v in vs) for i in range(3)]), Vector([max(v[i] for v in vs) for i in range(3)])

# ── the cells ──
cells = []
if which == 'ways':
    for w in data['ways']: cells.append((w['name'], w['way'], None, w))
else:
    if which == 'best': rows = BEST
    elif which == 'later': rows = [k for k, j in by.items() if j['later']]
    else: rows = [k for k, j in by.items() if not j['later']]
    for r in rows:
        if r in by: cells.append((r.replace(' ', ' + '), by[r]['called'], by[r], None))
        else: cells.append((r.replace(' ', ' + '), 'a general way', None, next((w for w in data['ways'] if w['name'] == r.replace(' ', ' + ')), None)))
COLS = int(rest[0]) if rest else (4 if which != 'ways' else 3); W, H = 3.6, 3.5
rowsN = math.ceil(len(cells) / COLS)
white = bpy.data.materials.new('w'); white.use_nodes = True
nb = next(n for n in white.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); nb.inputs['Emission Color'].default_value = (1, .95, .85, 1); nb.inputs['Emission Strength'].default_value = 1
def text(s, x, z, size):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; o = bpy.data.objects.new('t', c); o.location = (x, -2.2, z); o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(white); bpy.context.collection.objects.link(o)

# each cell stands at its own place on one tall wall, looked at flat, turned a little so its depth shows
tilt = Matrix.Rotation(math.radians(14), 4, 'X') @ Matrix.Rotation(math.radians(-24), 4, 'Y')
for i, (name, called, parts, way) in enumerate(cells):
    cx, cz = (i % COLS) * W, -(i // COLS) * H; obs = []
    if parts: obs = build(parts['parts'], tilt, 0, parts['pose'])
    elif way:
        L = way['laid']
        if L['body']: obs += build(way['b'], tilt @ Matrix.Translation((0, L['body']['lift'], 0)), L['body']['clear'])
        for s in L['small']:
            half = way['mid']
            obs += build(way['a'], tilt @ Matrix.Translation(s['at']) @ Matrix.Rotation(s['turn'], 4, 'Y') @ Matrix.Scale(s['size'], 4) @ Matrix.Translation((0, -half, 0)))
        for a, b in L['threads']:
            a, b = Vector(a), Vector(b); d = b - a; q = Vector((0, 1, 0)).rotation_difference(d.normalized()).to_matrix().to_4x4()
            obs += build([{'s': 'cyl', 'd': [.008, .008, d.length, 5], 'c': '#fdf6e3', 'lit': True}], tilt @ Matrix.Translation((a + b) / 2) @ q)
    if obs:
        # a plain grey figure of Zip's height beside it: how large it is
        lo, hi = bounds(obs); z = data['zip']; fx = lo.x - .42
        fig = build([{'s': 'cone', 'd': [z * .24, z * .62, 20], 'c': '#c9ccd6', 'at': (0, z * .31, 0)}, {'s': 'ball', 'd': [z * .2], 'c': '#c9ccd6', 'at': (0, z * .8, 0)}], tilt)
        for o in fig: o.data.transform(Matrix.Translation((fx, 0, 0)))
        obs += fig; lo, hi = bounds(obs); k = min((W - .5) / (hi.x - lo.x), (H - 1.05) / (hi.z - lo.z)); mid = (lo + hi) / 2
        for o in obs: o.matrix_world = Matrix.Translation((cx, 0, cz + .22)) @ Matrix.Scale(k, 4) @ Matrix.Translation(-mid)
    text(name, cx, cz - H / 2 + .36, .2); text(called, cx, cz - H / 2 + .14, .155)

sc = bpy.context.scene
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 4, 0), rotation=(math.pi / 2, 0, 0)); wall = bpy.context.object; wall.location.y = 400; wall.scale = (9, 9, 9)
wm = bpy.data.materials.new('wall'); wm.use_nodes = True; q = next(n for n in wm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); q.inputs['Base Color'].default_value = (0, 0, 0, 1); q.inputs['Roughness'].default_value = 1; q.inputs['Emission Color'].default_value = (.11, .16, .3, 1); q.inputs['Emission Strength'].default_value = 1   # (it glows by itself: no shadow falls on it)
wall.data.materials.append(wm)
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.2; sun.data.color = (1, .92, .8); sun.data.angle = .1; sun.rotation_euler = Euler((math.radians(52), 0, math.radians(28))); sc.collection.objects.link(sun)
w = bpy.data.worlds.new('w'); w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.62, .72, .95, 1); bg.inputs[1].default_value = .55; sc.world = w
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.clip_end = 2000; tw, th = COLS * W, rowsN * H; cam.data.ortho_scale = max(tw, th); cam.location = ((COLS - 1) * W / 2, -30, -(rowsN - 1) * H / 2); cam.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(cam); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.transparent_max_bounces = 24; sc.cycles.max_bounces = 3
sc.view_settings.view_transform = 'Standard'
px = 420; sc.render.resolution_x = COLS * px; sc.render.resolution_y = round(rowsN * px * H / W); sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88; sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('sheet', out, len(cells), 'cells')
