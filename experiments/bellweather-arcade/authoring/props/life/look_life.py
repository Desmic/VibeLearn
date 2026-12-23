"""(task AS3) Look at the exported GLBs, never the .blend. blender -b -t 4 --factory-startup --python look_life.py -- <job.json> <out folder>
job: {things: {name: {glb, at, yaw, scale, clip, time, tint, person}}, water: [x, y, z, r], floor: '#rrggbb', shots: [{name, from, at, res, fov, set: {name: {...}}, hide: [...]}]} in the game's axes"""
import bpy, json, math, os, sys
from mathutils import Vector as V, Quaternion, Matrix
if 'JOB' not in globals():   # job.json folder [job.json folder ...], one after another
    A = sys.argv[sys.argv.index('--') + 1:]; src = open(os.path.abspath(__file__), encoding='utf-8').read()
    for job, out in zip(A[::2], A[1::2]):
        os.makedirs(out, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True)
        try: exec(compile(src, __file__, 'exec'), {'__name__': 'job', '__file__': __file__, 'JOB': (json.load(open(job)), out)})
        except Exception: import traceback; print('Error in', job); traceback.print_exc(file=sys.stdout)
    os._exit(0)
J, OUT = JOB
B = lambda p: V((p[0], -p[2], p[1]))
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; sc.render.fps = 30
lin = lambda c: [(lambda x: x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)(int(c[i:i + 2], 16) / 255) for i in (1, 3, 5)]


def plain(name, c, glow=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*lin(c), 1); b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Roughness'].default_value = 1
    if glow: b.inputs['Emission Color'].default_value = (*lin(c), 1); b.inputs['Emission Strength'].default_value = glow
    return m


def as_game(ob, tint=None, person=False, factors={}):
    """as the game draws it: colour map x vertex colour x the material's colour, no shine"""
    for s in ob.material_slots:
        m = s.material
        if not m or not m.use_nodes: continue
        if tint: m = m.copy(); s.material = m
        nt = m.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        img = next((n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image and any(l.to_node.type != 'NORMAL_MAP' for o in n.outputs for l in o.links)), None); em = b.inputs['Emission Strength'].default_value
        f = factors.get(m.name.split('.')[0], [1, 1, 1])[:3]   # the file's own colour, as the game multiplies it (AS3-R5)
        for l in list(b.inputs['Base Color'].links): nt.links.remove(l)
        cur = None
        for src in ([img.outputs['Color']] if img else []) + (['vc'] if ob.data.color_attributes and not person else []) + [f] + ([tint] if tint else []):
            if src == 'vc': n = nt.nodes.new('ShaderNodeVertexColor'); n.layer_name = ob.data.color_attributes[0].name; src = n.outputs['Color']
            mu = nt.nodes.new('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; mu.inputs[0].default_value = (1, 1, 1)
            if cur: nt.links.new(cur, mu.inputs[0])
            if isinstance(src, (list, tuple)): mu.inputs[1].default_value = src[:3]
            elif isinstance(src, str): mu.inputs[1].default_value = lin(src)
            else: nt.links.new(src, mu.inputs[1])
            cur = mu.outputs[0]
        nt.links.new(cur, b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Metallic'].default_value = 0


T = {}
for name, t in J['things'].items():
    was, acts = set(bpy.data.objects), set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=t['glb']); new = [o for o in bpy.data.objects if o not in was]
    root = bpy.data.objects.new('at-' + name, None); sc.collection.objects.link(root)
    d = open(t['glb'], 'rb').read(); fac = {m.get('name', ''): m.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1]) for m in json.loads(d[20:20 + int.from_bytes(d[12:16], 'little')]).get('materials', [])}
    for o in new:
        if not o.parent: o.parent = root
        if o.type == 'MESH' and o.data.materials: as_game(o, t.get('tint'), '/characters/' in t['glb'], fac)   # (a townsperson's vertex colours are masks for the skin's shader, not paint)
        elif o.type == 'MESH': o.hide_render = True
        if o.animation_data:
            for tr in o.animation_data.nla_tracks: tr.mute = True
            o.animation_data.action = None
        if o.type == 'ARMATURE':
            for pb in o.pose.bones: pb.custom_shape = None
    T[name] = dict(root=root, objs=new, acts=[a for a in bpy.data.actions if a not in acts], arm=next((o for o in new if o.type == 'ARMATURE'), None), vis={o: o.hide_render for o in new})
    a = T[name]
    if a['arm']: print('READ', name, 'bones', len(a['arm'].data.bones), 'clips', {x.name: round(x.frame_range[1] / 30, 2) for x in a['acts']}, flush=True)
    for o in new:
        if o.type == 'MESH' and o.data.materials: print('READ', name, o.name, len(o.data.polygons), 'faces, colours', [c.name for c in o.data.color_attributes], 'shapes', [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else [], 'empties', [e.name for e in new if e.type == 'EMPTY'], flush=True)


def put(name, t):
    a = T[name]; a['root'].location = B(t.get('at', (0, 0, 0))); a['root'].rotation_euler = (0, 0, t.get('yaw', 0)); k = t.get('scale', 1); a['root'].scale = (k, k, k)
    if 'pitch' in t: a['root'].rotation_mode = 'XYZ'; a['root'].rotation_euler = (math.radians(t['pitch']), math.radians(t.get('roll', 0)), t.get('yaw', 0))
    for o in a['objs']:
        o.hide_render = a['vis'][o] or bool(t.get('hide'))
        if o.type == 'MESH' and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks[1:]: kb.value = t.get('keys', {}).get(kb.name, 0)
    if t.get('hide'): return
    if a['arm'] and t.get('clip'):
        ac = next(x for x in a['acts'] if x.name.split('.')[0].split('_')[0] == t['clip']); ad = a['arm'].animation_data or a['arm'].animation_data_create(); ad.action = ac
        try: ad.action_slot = ac.slots[0]
        except Exception: pass
        sc.frame_set(int(t.get('time', 0) * 30), subframe=(t.get('time', 0) * 30) % 1)
    if a['arm'] and not t.get('clip'):
        for pb in a['arm'].pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    if a['arm'] and t.get('pose'):                      # {bone: [x, y, z] degrees about the game's axes at rest, as our own code turns them}
        for n, r in t['pose'].items():
            pb = a['arm'].pose.bones[n]; pb.rotation_mode = 'QUATERNION'; d = math.radians
            g = Quaternion((r[3], r[0], -r[2], r[1])) if len(r) == 4 else Quaternion((0, 0, 1), d(r[1])) @ Quaternion((1, 0, 0), d(r[0])) @ Quaternion((0, 1, 0), -d(r[2]));   # four numbers: a turn from our own clip files (x, y, z, w)
            k = pb.bone.matrix_local.to_quaternion(); pb.rotation_quaternion = k.inverted() @ g @ k
    if t.get('drop'): pb = a['arm'].pose.bones['Hips']; pb.location = pb.bone.matrix_local.to_quaternion().inverted() @ V((0, 0, -t['drop']))
    if t.get('between'):                                # rests across two hands, `up` over the middle of them
        P = places(t['between'], ['FingersL', 'FingersR']); m = (P[0] + P[1]) / 2; print('HANDS', name, [[round(p.x, 3), round(p.z, 3), round(-p.y, 3)] for p in P], flush=True); a['root'].location = m + V((0, -t.get('ahead', 0), t.get('up', 0)))
    for n, k in t.get('parts', {}).items():             # a named part of it: its turn about x (degrees), its length, its height
        o = next(o for o in a['objs'] if o.name.split('.')[0] == n)
        if 'rx' in k: o.rotation_mode = 'XYZ'; o.rotation_euler = (math.radians(k['rx']), 0, 0)
        if 'sy' in k: o.scale = (1, 1, k['sy'])
        if 'y' in k: o.location.z = k['y']
    if t.get('cling'):                                  # flat against another thing's face, met from the front at x, y; it stands .05 m off, its +z to the wall
        w, x, y = t['cling']; bpy.context.view_layer.update(); hit, loc, nor, *_ = sc.ray_cast(bpy.context.evaluated_depsgraph_get(), B((x, y, 6)), V((0, 1, 0)))
        if hit: a['root'].location = loc + nor * .05; a['root'].rotation_euler = (0, 0, math.atan2(-nor.x, nor.y)); print('CLING', name, [round(loc.x, 2), round(loc.z, 2), round(-loc.y, 2)], flush=True)
    if t.get('hold'):                                   # hangs on a person's bone: offset (m) and turn (degrees x, y, z) in the bone's own frame, as the game's bone.add(thing)
        h = t['hold']; bpy.context.view_layer.update(); arm = T[h['who']]['arm']; pb = arm.pose.bones[h['bone']]; C = Matrix.Rotation(math.radians(90), 4, 'X')
        # the game's bones carry only a place at rest (their turns are the identity in the file's frame): the same frame here
        W = arm.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ Matrix.Translation(pb.bone.head_local); W = W @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Rotation(math.pi, 4, 'Y')   # its frame as the game has it (src/people/real-people.ts): y up, the person faces -z, their left is -x
        d = math.radians
        if 'world' in h:                                # wanted so in the world (degrees x, y, z): says what turn on the bone that is
            G = C.to_3x3() @ (Quaternion((0, 1, 0), d(h['world'][1])) @ Quaternion((1, 0, 0), d(h['world'][0])) @ Quaternion((0, 0, 1), d(h['world'][2]))).to_matrix(); L = W.to_3x3().normalized().inverted() @ G
            e = L.to_euler('ZYX'); h['turn'] = [math.degrees(e.x), math.degrees(e.y), math.degrees(e.z)]
            print('HOLD', name, h['who'], h['bone'], 'at', h['at'], 'rotation.set (XYZ, radians)', [round(math.radians(x), 3) for x in h['turn']], 'degrees', [round(x, 1) for x in h['turn']], flush=True)
        from_e = (Matrix.Rotation(d(h['turn'][0]), 4, 'X') @ Matrix.Rotation(d(h['turn'][1]), 4, 'Y') @ Matrix.Rotation(d(h['turn'][2]), 4, 'Z'))
        a['root'].rotation_mode = 'QUATERNION'; X = W @ Matrix.Translation(V(h['at'])) @ from_e @ C.inverted(); a['root'].matrix_world = X


def places(who, names):
    bpy.context.view_layer.update(); a = T[who]['arm']; return [a.matrix_world @ a.pose.bones[n].head for n in names]


def disc(name, at, r, col, n=48, up=0, glow=0):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=n, radius=r); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.location = B(at); me.materials.append(plain(name, col, glow)); return o


if J.get('floor', '#c9a9a6'): disc('floor', (0, J.get('floorY', 0), 0), 60, J.get('floor', '#c9a9a6'))
if J.get('water'):
    x, y, z, r = J['water']
    for i in range(48):   # a rim of pale stone
        a = (i + .5) / 48 * math.tau; bpy.ops.mesh.primitive_cube_add(size=1, location=B((x + math.sin(a) * (r + .11), y - .02, z + math.cos(a) * (r + .11))), rotation=(0, 0, a)); o = bpy.context.object; o.scale = (r * math.tau / 48 * .52 * 2, .22, .14); o.data.materials.append(plain('rim', ['#d9c4b4', '#cdb3ae', '#e6d3bd'][i % 3]))
    disc('water', (x, y, z), r, '#1f6f9c')
for x, y, z, rad, h, c in J.get('posts', []): bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=rad, depth=h, location=B((x, y + h / 2, z))); bpy.context.object.data.materials.append(plain('post', c))
for x, y, z, sx, sy, sz, c in J.get('boxes', []): bpy.ops.mesh.primitive_cube_add(size=1, location=B((x, y, z))); bpy.context.object.scale = (sx, sz, sy); bpy.context.object.data.materials.append(plain('box', c))
s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 3.5; s.data.color = (1, .80, .54); s.data.angle = .02; sc.collection.objects.link(s); s.rotation_euler = B(J.get('sun', (.75, .8, .55))).to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (*lin(J.get('sky', '#8db4ee')), 1); bg.inputs[1].default_value = .95
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = J.get('samples', 12); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.cycles.use_adaptive_sampling = True
sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4; sc.render.use_persistent_data = True
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_fit = 'VERTICAL'
for sh in J['shots']:
    order = sorted(J['things'], key=lambda n: 1 if 'hold' in J['things'][n] else 0)
    for n in order:
        t = {**J['things'][n], **sh.get('set', {}).get(n, {})}
        if n in sh.get('hide', []): t['hide'] = True
        put(n, t)
    sc.render.resolution_x, sc.render.resolution_y = sh.get('res', (640, 480)); cam.data.type = 'PERSP'; cam.data.angle = math.radians(sh.get('fov', 30)); cam.data.clip_start = .01; cam.data.clip_end = 900
    if sh.get('follow'):                               # the camera keeps its place about a person's bone: [who, bone, from, at], both counted from it
        w_, b_, f_, a_ = sh['follow']; h_ = places(w_, [b_])[0]; h_ = [h_.x, h_.z, -h_.y]; sh['from'] = [x + y for x, y in zip(h_, f_)]; sh['at'] = [x + y for x, y in zip(h_, a_)]
    cam.location = B(sh['from']); cam.rotation_euler = (B(sh['from']) - B(sh['at'])).to_track_quat('Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, sh['name'] + '.png'); bpy.ops.render.render(write_still=True); print('SHOT', sh['name'], flush=True)
