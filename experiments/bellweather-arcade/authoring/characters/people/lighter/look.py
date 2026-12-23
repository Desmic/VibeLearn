# (task AS4) stills of the exported GLBs (never the .blend): full, low and far of each person under one light, for sheets.py to lay out.
#   bash slot.sh look.py <who>[,<who>...]|all [cast,dist,pose,face]
# Writes PNGs in _scratch_review/as4/stills/<who>-<set>-<what>-<kind>.png (written over each time).
import bpy, os, sys, math, json
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..')); PUB = os.path.join(GAME, 'public', 'characters')
OUT = os.path.normpath(os.path.join(GAME, '..', '..', '_scratch_review', 'as4', 'stills')); os.makedirs(OUT, exist_ok=True)
CAST = ['baker', 'gardener', 'tuner', 'weaver', 'kiter', 'child', 'twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails', 'elder', 'warden']
a = sys.argv[sys.argv.index('--') + 1:]; WHO = CAST if a[0] == 'all' else a[0].split(','); SETS = a[1].split(',') if len(a) > 1 else ['cast', 'dist', 'pose', 'face']
KINDS = ('full', 'low', 'far'); WTALL = 14.0

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render
for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: r.engine = e; break
    except TypeError: pass
try: sc.eevee.taa_render_samples = 12
except Exception as ex: print(ex)
sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 30
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.44, .5, .58, 1); bg.inputs[1].default_value = .95
for n, rot, k in (('key', (50, 0, -35), 2.6), ('rim', (60, 0, 150), 1.2)):
    d = bpy.data.lights.new(n, 'SUN'); d.energy = k; q = bpy.data.objects.new(n, d); sc.collection.objects.link(q); q.rotation_euler = [math.radians(x) for x in rot]
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.clip_start = .02; cd.clip_end = 400
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def load(who, kind):
    p = os.path.join(PUB, who + ('' if kind == 'full' else '-' + kind) + '.glb'); before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p)
    new = [o for o in bpy.data.objects if o not in before]; arm = next(o for o in new if o.type == 'ARMATURE'); me = [o for o in new if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]
    for o in new:
        if o.type == 'MESH' and o not in me: bpy.data.objects.remove(o)
    for o in me:
        for m in o.data.materials:
            b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
            # the vertex colour is the cloth mask, not paint: the importer multiplies it in, the game never draws it
            if b:
                nt = m.node_tree; pic = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image and n.image.colorspace_settings.name == 'sRGB' and 'Glint' not in n.image.name), None)
                if pic: nt.links.new(pic.outputs['Color'], b.inputs['Base Color'])
            if b: b.inputs['Specular IOR Level'].default_value = .08; b.inputs['Roughness'].default_value = .8
    if who == 'warden': s = WTALL / json.load(open(os.path.join(PUB, 'warden.json')))['height']; arm.scale = [q * s for q in arm.scale]; arm.location *= s
    bpy.context.view_layer.update(); return arm, me


def rest(arm, me):
    for b in arm.pose.bones: b.matrix_basis = Matrix.Identity(4)
    for o in me:
        if o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]: k.value = 0
    bpy.context.view_layer.update()


def shut(o):
    """the shut lids as real points, lit by their own shape"""
    import numpy as np
    d = o.data; n = len(d.vertices); g = lambda c, f, m, k: (lambda z: (c.foreach_get(f, z), z.reshape(-1, k))[1])(np.empty(m * k, 'f')); b = g(d.shape_keys.key_blocks['blink'].data, 'co', n, 3); r0 = g(d.shape_keys.key_blocks[0].data, 'co', n, 3); cn = g(d.corner_normals, 'vector', len(d.loops), 3).copy(); vi = np.empty(len(d.loops), 'i'); d.loops.foreach_get('vertex_index', vi)
    lid = np.linalg.norm(b - r0, axis=1) > 1e-6; o.shape_key_clear(); d.vertices.foreach_set('co', b.ravel()); d.update(); an = np.zeros((n, 3))
    key = np.round(b, 5)
    for p in d.polygons:
        for v in p.vertices: an[v] += np.array(p.normal) * p.area
    _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); s = np.zeros((inv.max() + 1, 3)); np.add.at(s, inv, an * lid[:, None]); an = s[inv]; an /= np.maximum(np.linalg.norm(an, axis=1, keepdims=True), 1e-12); cn = np.where(lid[vi][:, None], an[vi], cn); d.normals_split_custom_set([tuple(v) for v in cn])


def turn(arm, bone, axis, deg):
    b = arm.pose.bones.get(bone)
    if not b: return
    R = Matrix.Rotation(math.radians(deg), 4, (arm.matrix_world.to_3x3().inverted() @ axis).normalized()); M = b.matrix.copy(); t = M.translation.copy(); N = R @ Matrix.Translation(-t) @ M; N.translation = t; b.matrix = N; bpy.context.view_layer.update()


POSES = {
    'armsup': [('UpperArmL', Y, -158), ('UpperArmR', Y, 158), ('LowerArmL', Y, 20), ('LowerArmR', Y, -20), ('Head', X, 14)],
    'elbow': [('UpperArmL', X, -48), ('LowerArmL', X, -92), ('HandL', X, 45), ('FingersL', X, -30), ('UpperArmR', X, -30), ('LowerArmR', X, -60), ('LowerArmR', Z, 45), ('HandR', X, -40)],
    'sit': [('UpperLegL', X, -86), ('UpperLegR', X, -86), ('LowerLegL', X, 86), ('LowerLegR', X, 86), ('UpperArmL', X, -22), ('UpperArmR', X, -22), ('LowerArmL', X, -45), ('LowerArmR', X, -45)],
    'stride': [('UpperLegL', X, -38), ('LowerLegL', X, 12), ('UpperLegR', X, 30), ('LowerLegR', X, 34), ('FootR', X, 25), ('UpperArmL', X, 34), ('UpperArmR', X, -34), ('LowerArmR', X, -25), ('Spine', Z, 8)],
    'turned': [('Chest', Z, 18), ('Neck', Z, 24), ('Head', Z, 34), ('Head', X, 10), ('UpperArmR', Y, 40), ('LowerArmR', Y, 50)],
}
WPOSES = {
    'reach': [('UpperArmL', Y, -40), ('UpperArmR', Y, 40), ('ForeArmL', Y, -20), ('ForeArmR', Y, 20), ('HandL', Y, -25), ('HandR', Y, 25)],
    'gather': [('UpperArmL', X, -45), ('UpperArmR', X, -45), ('ForeArmL', Z, -55), ('ForeArmR', Z, 55), ('FingersL', Y, 45), ('FingerTipsL', Y, 45), ('FingersR', Y, -45), ('FingerTipsR', Y, -45)],
    'bow': [('Spine2', X, 14), ('Spine3', X, 18), ('Neck', X, 14), ('Head', X, 14), ('UpperArmL', X, -20), ('UpperArmR', X, -20)],
    'aside': [('Neck', Z, 20), ('Head', Z, 28), ('Head', Y, 12), ('HandL', X, -45), ('HandR', X, 45), ('HemF', X, -8), ('HemB', X, -8)],
}


def shoot(name, eye, at, res, ortho=0, fov=56, crop=None):
    cam.location = eye; cam.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); r.resolution_x, r.resolution_y = res; r.resolution_percentage = 100
    cd.type = 'ORTHO' if ortho else 'PERSP'; cd.sensor_fit = 'VERTICAL'
    if ortho: cd.ortho_scale = ortho
    else: cd.angle_y = math.radians(fov)
    r.use_border = r.use_crop_to_border = bool(crop)
    if crop: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = crop
    r.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)


for who in WHO:
    inf = json.load(open(os.path.join(PUB, who + '.json'), encoding='utf-8')); W = who == 'warden'; k = WTALL / inf['height'] if W else 1; H = inf['height'] * k
    got = {}
    for kd in KINDS:
        if kd != 'full' and not os.path.exists(os.path.join(PUB, who + '-' + kd + '.glb')): continue
        got[kd] = load(who, kd)
    def show(kd):
        for q, (ar, ms) in got.items():
            for o in ms: o.hide_render = q != kd
    for kd, (arm, me) in got.items():
        show(kd); rest(arm, me); wide = 1.06 * H
        if 'cast' in SETS: shoot(f'{who}-cast-front-{kd}', (0, -30, H * .5), (0, 0, H * .5), (390, 520), wide)
        if 'dist' in SETS:
            for d in ((16, 30, 60, 120) if W else (7, 12, 18)):
                for rw, rh in ((844, 390), (1920, 1080)):
                    hp = H / (2 * d * math.tan(math.radians(28))) ; hh = min(.5, hp * .58); ww = min(.5, hh * rh / rw * (1.0 if W else .84)); eye = (0, -d, 1.5) if not W else (0, -d, 1.7); cz = H * .5
                    shoot(f'{who}-dist-{d}-{rh}-{kd}', (0, -d, cz), (0, 0, cz), (rw, rh), crop=(.5 - ww, .5 + ww, .5 - hh, .5 + hh))
        if 'pose' in SETS:
            for pn, turns in (WPOSES if W else POSES).items():
                rest(arm, me)
                for t in turns: turn(arm, *t)
                v = Vector((.75, -1, .12)).normalized(); c = Vector((0, 0, H * (.58 if pn == 'armsup' else .5))); shoot(f'{who}-pose-{pn}-{kd}', c + v * 40, c, (460, 560), H * (1.36 if pn in ('armsup',) else 1.15))
            rest(arm, me); c = Vector((0, 0, H * .5)); shoot(f'{who}-pose-back-{kd}', c + Vector((-.5, 1, .1)).normalized() * 40, c, (460, 560), H * 1.1)
        if 'face' in SETS:
            rest(arm, me)
            if W:
                m = Vector((inf['mouth'][0], -inf['mouth'][2], inf['mouth'][1])) * k; c = m + Vector((0, 0, .055 * k))
                for nm, v in (('mask', (0, -1, 0)), ('maskside', (.8, -1, .1))): shoot(f'{who}-face-{nm}-{kd}', c + Vector(v).normalized() * 20, c, (640, 640), .30 * k)
                turn(arm, 'Jaw', X, 12); shoot(f'{who}-face-jaw-{kd}', c + Vector((0, -20, 0)), c, (640, 640), .30 * k); rest(arm, me)
                for X_ in 'LR':
                    h = arm.matrix_world @ arm.pose.bones['Fingers' + X_].head; shoot(f'{who}-face-hand{X_}-{kd}', h + Vector((0, -20, 6)), h, (640, 640), .26 * k)
            elif kd != 'far':
                e = inf['eyes']; c = Vector(((e['L'][0] + e['R'][0]) / 2, 0, (e['L'][1] + e['R'][1]) / 2 - .02)); S = .26
                for nm in ('rest', 'smile', 'open', 'press', 'browUp', 'browSad', 'blink'):
                    rest(arm, me)
                    for o in me:
                        if o.data.shape_keys and nm in o.data.shape_keys.key_blocks: o.data.shape_keys.key_blocks[nm].value = .55 if nm == 'open' else 1   # (the game opens a mouth to .55 at most)
                    if nm == 'blink' and 'lidClose' in inf:
                        for b in ('LidL', 'LidR'): turn(arm, b, X, inf['lidClose'])
                    if nm == 'blink' and 'lidClose' not in inf:   # (MF2-D2: the importer keeps a lid's normals against its folded rest shape and streaks the shut one; three.js lights it by the file's own, which are the shut lid's)
                        for o in me: shut(o)
                    shoot(f'{who}-face-{nm}-{kd}', c + Vector((.12, -1, .03)).normalized() * 6, c, (560, 560), S)
                    if nm in ('rest', 'blink', 'open') and 'lidClose' not in inf: q_ = c + Vector((0, 0, .02 if nm != 'open' else -.045)); shoot(f'{who}-face-near{nm}-{kd}', q_ + Vector((.12, -1, .03)).normalized() * 6, q_, (840, 420), .1)
                rest(arm, me); h = arm.matrix_world @ arm.pose.bones['FingersL'].head; shoot(f'{who}-face-hand-{kd}', h + Vector((.6, -1, .1)).normalized() * 6, h, (560, 560), .24)
        if 'far' in SETS and not W:   # (AS4-D8) farther off, and from behind and the side
            for d in (12, 18, 24, 30):
                for side, v in (('front', (0, -1)), ('back', (0, 1)), ('side', (1, 0))):
                    if d == 18 and side != 'front': continue
                    for rw, rh in ((844, 390), (1920, 1080)):
                        hh = H / (2 * d * math.tan(math.radians(28))) * .58; shoot(f'{who}-far-{d}{side}-{rh}-{kd}', (v[0] * d, v[1] * d, H * .5), (0, 0, H * .5), (rw, rh), crop=(.5 - hh * rh / rw * .84, .5 + hh * rh / rw * .84, .5 - hh, .5 + hh))
        if 'one' in SETS and who in ('elder', 'warden'):   # (AS4-R3) only the outer side drawn, as the game draws these two
            for o in me:
                for m in o.data.materials: m.use_backface_culling = True
            up = [('UpperArmL', Y, -110), ('UpperArmR', Y, 110)] if W else POSES['armsup']
            for nm, v, ts in (('back', (-.4, 1, .1), []), ('backR', (.6, 1, .1), []), ('side', (1, -.1, .1), []), ('up', (.5, -1, .1), up), ('upback', (.4, 1, .1), up), ('upunder', (.3, -1, -.5), up)):
                rest(arm, me)
                for t in ts: turn(arm, *t)
                c = Vector((0, 0, H * (.58 if ts else .5))); shoot(f'{who}-one-{nm}-{kd}', c + Vector(v).normalized() * 60, c, (640, 860), H * (1.45 if ts else 1.08))
            rest(arm, me)
            if W: shoot(f'{who}-one-foot-{kd}', (0, -60, 4), (0, 0, H * .12), (640, 860), H * .32); shoot(f'{who}-one-footback-{kd}', (0, 60, 4), (0, 0, H * .12), (640, 860), H * .32)
            else: shoot(f'{who}-one-coat-{kd}', (-20, 40, 4), (0, 0, H * .38), (640, 860), H * .5)
            for o in me:
                for m in o.data.materials: m.use_backface_culling = False
    for arm, me in got.values():
        for o in [arm] + me: bpy.data.objects.remove(o)
    bpy.ops.outliner.orphans_purge(do_recursive=True); print('[look]', who, 'done', flush=True)
