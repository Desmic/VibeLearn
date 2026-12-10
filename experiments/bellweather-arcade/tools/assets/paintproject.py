"""paintproject.py: paint over rendered frames, project the paint back into the model's own UVs, divide out the light.

Our texture method (docs/WORLD-BIBLE.md section 2, "Our texture method"), as a command-line bpy tool (Blender 5.2.2;
runs as the `bpy` Python module or inside Blender with `blender -b -P paintproject.py -- ...`). Written for task P1-T;
the technique was learned from an animator's free Blender add-on (read, not copied; no code of it is in here).

Two stages, so a painter (a person, an image model, or the stand-in tools/assets/paintover_standin.py) works between:

  render   renders each view of the mesh in the light rig: a beauty frame (RGBA PNG, transparent background) and an
           object-ID pass (PNG, one flat colour per part, plus the ids as .npy), and a manifest (views/views.json).
           These frames are what is painted over, one painting per view, same size, RGBA (alpha = where paint is).

  bake     given one painting per view:
           (a) renders each view plus the ID pass again if the renders are missing or stale;
           (b) projects each painting from its camera onto a copy of the mesh inflated along its normals
               (--inflate metres), so strokes painted past the true silhouette still land on the model;
           (c) bakes the projection into the model's own UVs: views blend by facing squared (facing = cosine between
               the surface normal and the direction to that camera), nothing below 30 degrees to the view
               (facing < 0.5) and nothing the camera cannot see (depth test on the inflated copy); where no view saw,
               the material's base colour;
           (d) bakes the same rig's grey diffuse light (Cycles DIFFUSE, direct + indirect, no colour) on the same UVs
               and writes painted / light (light clamped at 0.15, linear colour) as the albedo;
           (e) writes a shell: an inflated copy (--shell metres) of the chosen parts with a brush-stroke alpha
               (view-independent strokes 3-8 cm long laid in the UV atlas), alpha-tested;
           and writes: <name>-albedo.png (1k), <name>-shell-alpha.png (512), <name>.glb (the mesh with the albedo, and
           the shell as a second mesh), <name>.json (sidecar: views, rig, tool versions, the source of each painting,
           timings and measurements), and debug images in debug/ (the projected paint before the divide, the light,
           which view won each texel, seams, stretching).

Usage (cloud venv; 2 CPU threads):
  PY=/tmp/claude-0/P1T/venv/bin/python
  $PY tools/assets/paintproject.py -- render --mesh stall.blend --object BakersStall \
      --rig tools/assets/rigs/court-morning.json --views authoring/props/stall/views.json --work /tmp/w
  (paint /tmp/w/views/<view>.png -> one painting per view)
  $PY tools/assets/paintproject.py -- bake --mesh stall.blend --object BakersStall \
      --rig tools/assets/rigs/court-morning.json --views authoring/props/stall/views.json --work /tmp/w \
      --paint front-left=/p/front-left.png ... --paint-source paints.json --out authoring/props/stall --name stall

--paint-source is a JSON file {"<view>": {"tool": ..., "prompt": ..., "date": ..., "by": ...}} recorded in the sidecar
(the bible requires provenance for every painting; image-model paint ships that model's output).
"""
import argparse, hashlib, json, math, os, platform, subprocess, sys, time

import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image

TOOL_VERSION = '1.1 (P1-T part 6, 10 Dec 2026)'
FACING_MIN = 0.5            # cos 60 deg: the surface is at least 30 deg to the view ray
LIGHT_CLAMP = 0.15
DEPTH_BIAS = (0.004, 0.0008)   # metres + share of the distance: a pixel's depth step on a 60-degree slope, no more


# ----------------------------------------------------------------------------------------------------------- colour
def srgb_to_lin(c):
    c = np.asarray(c, np.float32)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4).astype(np.float32)


def lin_to_srgb(c):
    c = np.clip(np.asarray(c, np.float32), 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055).astype(np.float32)


def hex_rgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def save_png(path, arr, mode=None):
    """arr: HxW or HxWxC floats 0-1 (already display-encoded), row 0 = top."""
    a = np.clip(np.round(np.asarray(arr) * 255), 0, 255).astype(np.uint8)
    Image.fromarray(a, mode).save(path, optimize=True)


def load_rgba(path):
    im = Image.open(path)
    if im.mode not in ('RGBA',):
        has_alpha = 'A' in im.getbands() or 'transparency' in im.info
        im = im.convert('RGBA')
        if not has_alpha:
            print(f'[paintproject] warning: {path} has no alpha; treated as paint everywhere (paint the background '
                  f'out, or the background colour is projected onto the inflated copy)')
    return np.asarray(im, np.float32) / 255


# ------------------------------------------------------------------------------------------------------- bpy images
def img_new(name, w, h, data=True):
    im = bpy.data.images.new(name, w, h, alpha=True, float_buffer=True)
    if data: im.colorspace_settings.name = 'Non-Color'
    im.generated_color = (0, 0, 0, 0)
    return im


def img_np(im):
    """bpy image -> HxWx4 float32, row 0 = top (bpy stores the bottom row first)."""
    w, h = im.size
    a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a)
    return np.flipud(a.reshape(h, w, 4)).copy()


def load_exr(path):
    im = bpy.data.images.load(path)
    a = img_np(im); bpy.data.images.remove(im)
    return a


# ------------------------------------------------------------------------------------------------------------ scene
def setup_scene(threads):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.render.threads_mode = 'FIXED'; sc.render.threads = threads
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0; sc.view_settings.gamma = 1.0
    sc.render.film_transparent = True
    sc.cycles.sample_clamp_direct = 0.0; sc.cycles.sample_clamp_indirect = 0.0
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 1
    return sc


def setup_rig(sc, rig):
    """Sun, a two-colour sky (top above the horizon, bottom below) and a ground disc the camera does not see."""
    for o in [o for o in sc.objects if o.name.startswith('pp_')]: bpy.data.objects.remove(o, do_unlink=True)
    s = rig['sun']
    x, y, z = s['dir_yup']; d = Vector((x, -z, y)).normalized()       # three.js Y-up -> Blender Z-up
    l = bpy.data.lights.new('pp_sun', 'SUN'); l.energy = s['light'] * math.pi
    l.color = tuple(srgb_to_lin(hex_rgb(s['color']))); l.angle = math.radians(s.get('angle_deg', 3.0))
    lo = bpy.data.objects.new('pp_sun', l); sc.collection.objects.link(lo)
    lo.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()          # a sun shines along its -Z
    w = bpy.data.worlds.get('pp_world') or bpy.data.worlds.new('pp_world'); sc.world = w
    w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mr = nt.nodes.new('ShaderNodeMapRange'); mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    mr.inputs['From Min'].default_value = -0.2; mr.inputs['From Max'].default_value = 0.6
    nt.links.new(mr.outputs['Result'], mix.inputs['Factor'])
    mix.inputs['A'].default_value = (*srgb_to_lin(hex_rgb(rig['sky']['bottom'])), 1)
    mix.inputs['B'].default_value = (*srgb_to_lin(hex_rgb(rig['sky']['top'])), 1)
    nt.links.new(mix.outputs['Result'], bg.inputs['Color']); bg.inputs['Strength'].default_value = rig['sky']['light']
    nt.links.new(bg.outputs[0], out.inputs[0])
    g = rig.get('ground')
    if g:
        me = bpy.data.meshes.new('pp_ground'); r = g.get('size_m', 30) / 2
        me.from_pydata([(-r, -r, 0), (r, -r, 0), (r, r, 0), (-r, r, 0)], [], [(0, 1, 2, 3)])
        go = bpy.data.objects.new('pp_ground', me); sc.collection.objects.link(go)
        m = bpy.data.materials.new('pp_ground'); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*srgb_to_lin(hex_rgb(g['color'])), 1)
        b.inputs['Roughness'].default_value = 1.0
        if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.0
        me.materials.append(m); go.visible_camera = False
    return d


def diffuse_only(ob):
    """Render and bake with plain diffuse materials so that a render pixel = base colour x baked light."""
    base = []
    for slot in ob.material_slots:
        m = slot.material.copy(); m.name = 'pp_' + slot.material.name
        b = m.node_tree.nodes.get('Principled BSDF')
        b.inputs['Metallic'].default_value = 0.0; b.inputs['Roughness'].default_value = 1.0
        if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.0
        if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = 0.0
        if 'Sheen Weight' in b.inputs: b.inputs['Sheen Weight'].default_value = 0.0
        col = tuple(b.inputs['Base Color'].default_value)[:3]
        base.append({'name': slot.material.name, 'linear': list(col), 'srgb_hex': '#' + ''.join(
            f'{int(round(v * 255)):02X}' for v in lin_to_srgb(np.array(col)))})
        slot.material = m
    return base


def inflated_copy(ob, dist, name, keep_parts=None):
    """A copy of the mesh with every vertex moved `dist` along its (averaged) vertex normal; same UVs, same faces.
    With keep_parts, faces of other parts are deleted first."""
    me = ob.data.copy(); me.name = name
    bm = bmesh.new(); bm.from_mesh(me)
    if keep_parts is not None:
        lay = bm.faces.layers.int.get('part')
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[lay] not in keep_parts], context='FACES')
    bm.normal_update()
    for v in bm.verts: v.co += v.normal * dist
    bm.to_mesh(me); bm.free()
    cp = bpy.data.objects.new(name, me); cp.matrix_world = ob.matrix_world.copy()
    bpy.context.scene.collection.objects.link(cp)
    return cp


def select_only(ob):
    for o in bpy.context.scene.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob


# ------------------------------------------------------------------------------------------------------------ bakes
def emission_material(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value = 1.0
    nt.links.new(build(nt), em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m


def vec_to_colour(nt, sock, add, scale):
    a = nt.nodes.new('ShaderNodeVectorMath'); a.operation = 'ADD'; a.inputs[1].default_value = (add, add, add)
    s = nt.nodes.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs['Scale'].default_value = scale
    nt.links.new(sock, a.inputs[0]); nt.links.new(a.outputs[0], s.inputs[0])
    return s.outputs[0]


def bake_emit(ob, size, build, samples=1):
    """Bake an emission expression into a float image on ob's UVs; returns HxWx4 (alpha 1 where a texel was baked)."""
    sc = bpy.context.scene
    saved = [s.material for s in ob.material_slots]
    m = emission_material('pp_emit', build)
    im = img_new('pp_bake', size, size)
    tex = m.node_tree.nodes.new('ShaderNodeTexImage'); tex.image = im; m.node_tree.nodes.active = tex
    for s in ob.material_slots: s.material = m
    sc.cycles.samples = samples; sc.render.bake.margin = 0; sc.render.bake.use_clear = True
    select_only(ob)
    bpy.ops.object.bake(type='EMIT', margin=0, use_clear=True, target='IMAGE_TEXTURES')
    for s, mm in zip(ob.material_slots, saved): s.material = mm
    a = img_np(im); bpy.data.images.remove(im); bpy.data.materials.remove(m)
    return a


def bake_light(ob, size, samples):
    """The rig's diffuse light (direct + indirect, no colour) at every texel of ob's UVs."""
    sc = bpy.context.scene
    im = img_new('pp_light', size, size)
    added = []
    for s in ob.material_slots:
        nt = s.material.node_tree
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.nodes.active = t; added.append((nt, t))
    sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False
    sc.render.bake.margin = 0; sc.render.bake.use_clear = True
    select_only(ob)
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0, use_clear=True, target='IMAGE_TEXTURES')
    for nt, t in added: nt.nodes.remove(t)
    a = img_np(im); bpy.data.images.remove(im)
    return a


# ---------------------------------------------------------------------------------------------------------- cameras
def place_camera(sc, v, res):
    cam = bpy.data.objects.get('pp_cam')
    if cam is None:
        cd = bpy.data.cameras.new('pp_cam'); cam = bpy.data.objects.new('pp_cam', cd); sc.collection.objects.link(cam)
    cam.data.lens = v.get('lens', 50); cam.data.sensor_width = 36; cam.data.sensor_fit = 'AUTO'
    cam.data.clip_start = 0.05; cam.data.clip_end = 200
    a, e = math.radians(v['az']), math.radians(v['el']); t = Vector(v['target'])
    loc = t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * v['dist']
    cam.location = loc; cam.rotation_euler = (t - loc).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    return cam


def cam_params(cam, res):
    W, H = res
    f = cam.data.lens / (cam.data.sensor_width / 2)          # 1 / tan(fov/2) across the wider side (square here)
    fx = f if W >= H else f * H / W; fy = fx * W / H if W >= H else f
    return {'world_to_cam': [list(r) for r in cam.matrix_world.inverted()], 'cam_pos': list(cam.matrix_world.translation),
            'fx': fx, 'fy': fy, 'res': [W, H], 'lens_mm': cam.data.lens}


def project(cp, P):
    """World points (N,3) -> pixel x, y (continuous, pixel centres at i+0.5, row 0 at top) and view depth."""
    M = np.array(cp['world_to_cam'], np.float64)
    Pc = P @ M[:3, :3].T + M[:3, 3]
    z = -Pc[:, 2]; W, H = cp['res']
    zs = np.where(z > 1e-6, z, 1e-6)
    xn = Pc[:, 0] / zs * cp['fx']; yn = Pc[:, 1] / zs * cp['fy']
    return (xn * 0.5 + 0.5) * W, (1 - (yn * 0.5 + 0.5)) * H, z


def bilinear(img, x, y):
    H, W = img.shape[:2]
    x = x - 0.5; y = y - 0.5
    x0 = np.clip(np.floor(x).astype(np.int64), 0, W - 1); y0 = np.clip(np.floor(y).astype(np.int64), 0, H - 1)
    x1 = np.clip(x0 + 1, 0, W - 1); y1 = np.clip(y0 + 1, 0, H - 1)
    fx = np.clip(x - x0, 0, 1)[:, None]; fy = np.clip(y - y0, 0, 1)[:, None]
    i = img.reshape(H, W, -1)
    return (i[y0, x0] * (1 - fx) * (1 - fy) + i[y0, x1] * fx * (1 - fy) + i[y1, x0] * (1 - fx) * fy + i[y1, x1] * fx * fy)


# ---------------------------------------------------------------------------------------------------------- renders
def id_depth_material():
    def build(nt):
        at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'GEOMETRY'; at.attribute_name = 'part'
        cd = nt.nodes.new('ShaderNodeCameraData')
        cx = nt.nodes.new('ShaderNodeCombineXYZ'); cx.inputs['Z'].default_value = 1.0
        nt.links.new(at.outputs['Fac'], cx.inputs['X']); nt.links.new(cd.outputs['View Z Depth'], cx.inputs['Y'])
        return cx.outputs[0]
    return emission_material('pp_iddepth', build)


def render_exr(sc, path):
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    return load_exr(path)


def render_views(sc, ob, views, res, work, samples, cage=None, beauty=True):
    """Beauty + ID (+ the cage's depth when a cage is given) for every view. Returns per-view dict of arrays."""
    os.makedirs(os.path.join(work, 'views'), exist_ok=True)
    idm = id_depth_material(); out = {}
    for v in views:
        t0 = time.time(); cam = place_camera(sc, v, res); r = {'cam': cam_params(cam, res)}
        base = os.path.join(work, 'views', v['name'])
        if cage: cage.hide_render = True
        if beauty:
            vl = bpy.context.view_layer; vl.material_override = None
            sc.cycles.samples = samples; sc.cycles.filter_width = 1.5
            sc.cycles.use_denoising = True
            try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
            except Exception: pass
            sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
            sc.render.image_settings.color_depth = '8'
            sc.render.filepath = base + '.png'; bpy.ops.render.render(write_still=True)
        tb = time.time()
        vl = bpy.context.view_layer; vl.material_override = idm
        sc.cycles.samples = 1; sc.cycles.filter_width = 0.01; sc.cycles.use_denoising = False
        a = render_exr(sc, base + '-iddepth.exr')
        r['id'] = np.where(a[..., 3] > 0.5, np.round(a[..., 0]), 0).astype(np.int16)
        r['depth'] = np.where(a[..., 3] > 0.5, a[..., 1], np.inf).astype(np.float32)
        np.save(base + '-id.npy', r['id'])
        save_png(base + '-id.png', id_colours(r['id']))
        if cage:
            ob.hide_render = True; cage.hide_render = False
            a = render_exr(sc, base + '-cagedepth.exr')
            r['cage_depth'] = np.where(a[..., 3] > 0.5, a[..., 1], np.inf).astype(np.float32)
            ob.hide_render = False; cage.hide_render = True
        vl.material_override = None
        r['t_beauty'] = tb - t0; r['t_passes'] = time.time() - tb
        out[v['name']] = r
        print(f'[paintproject] view {v["name"]}: beauty {r["t_beauty"]:.1f} s, passes {r["t_passes"]:.1f} s')
    bpy.data.materials.remove(idm)
    return out


ID_PALETTE = np.array([[0, 0, 0], [230, 25, 75], [60, 180, 75], [255, 225, 25], [0, 130, 200], [245, 130, 48],
                       [145, 30, 180], [70, 240, 240], [240, 50, 230], [210, 245, 60], [250, 190, 212], [0, 128, 128]],
                      np.float32) / 255


def id_colours(ids):
    return ID_PALETTE[np.clip(ids, 0, len(ID_PALETTE) - 1)]


# ----------------------------------------------------------------------------------------------------- image tools
def dilate_fill(img, mask, iters):
    """Fill texels outside mask with the mean of filled 4-neighbours, ring by ring (a bake margin)."""
    img = img.copy(); m = mask.copy()
    for _ in range(iters):
        acc = np.zeros_like(img); n = np.zeros(m.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sm = np.roll(m, (dy, dx), (0, 1)); si = np.roll(img, (dy, dx), (0, 1))
            acc += si * sm[..., None] if img.ndim == 3 else si * sm; n += sm
        grow = (~m) & (n > 0)
        if not grow.any(): break
        img[grow] = (acc[grow] / (n[grow][..., None] if img.ndim == 3 else n[grow]))
        m = m | grow
    return img


def masked_blur(img, mask, passes=1):
    """3x3 box blur that only averages texels inside mask (keeps island borders clean)."""
    out = img.copy()
    for _ in range(passes):
        acc = np.zeros_like(out); n = np.zeros(mask.shape, np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                sm = np.roll(mask, (dy, dx), (0, 1)); acc += np.roll(out, (dy, dx), (0, 1)) * sm[..., None]; n += sm
        out = np.where(mask[..., None], acc / np.maximum(n, 1)[..., None], out)
    return out


def grow(mask, r):
    m = mask.copy()
    for _ in range(r):
        m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m


def label(mask):
    """4-connected components of a boolean mask (breadth-first over the set texels only)."""
    H, W = mask.shape
    lab = np.zeros((H, W), np.int32); n = 0
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]: continue
        n += 1; lab[y0, x0] = n; stack = [(y0, x0)]
        while stack:
            y, x = stack.pop()
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; stack.append((yy, xx))
    return lab


def luma(c):
    return (c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722).astype(np.float32)


def assign_parts(ids, iters=24):
    """Every pixel near the object gets the part it is nearest to (so strokes painted past an edge travel with
    the part they came from)."""
    a = ids.copy()
    for _ in range(iters):
        if (a > 0).all(): break
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            s_ = np.roll(a, (dy, dx), (0, 1)); a = np.where((a == 0) & (s_ > 0), s_, a)
    return a


def box_blur_masked(img, m, r):
    """A normalised box blur over the pixels of mask m (radius r, separable, via cumulative sums)."""
    def blur1(a, axis):
        c = np.cumsum(np.pad(a, [(r + 1, r) if ax == axis else (0, 0) for ax in range(a.ndim)]), axis=axis)
        hi = np.take(c, np.arange(2 * r + 1, c.shape[axis]), axis=axis); lo = np.take(c, np.arange(0, c.shape[axis] - 2 * r - 1), axis=axis)
        return hi - lo
    w = m.astype(np.float32)
    num = blur1(blur1(img * w[..., None], 0), 1); den = blur1(blur1(w, 0), 1)
    return num / np.maximum(den, 1e-6)[..., None]


def colour_match(plin, alpha, rlin, ids, base_lin, part_slot, mode, divide, radius):
    """Bring each part of a painting to the material's colour as the render shows it under the rig, keeping the
    painting's own variation round it. The target is the render itself (base x light) when the divide is per
    channel, and the base colour x the light's luminance when the divide is by luminance (the rig's hue stays out).
    mode 'part': one gain per channel per part, from the means; 'local': a gain that varies over the part, from
    box blurs of radius `radius` (share of the object's height) - it also takes out the painter's own lighting."""
    out = plin.copy(); info = {}
    own = assign_parts(ids)
    ys = np.nonzero((ids > 0).any(1))[0]; r = max(2, int(radius * (ys[-1] - ys[0] + 1))) if len(ys) else 8
    for p_, si in part_slot.items():
        core = (ids == p_) & (alpha > 0.5)
        if core.sum() < 20: continue
        b = base_lin[si]
        Lp = rlin / np.maximum(b, 1e-3)                       # the light at each pixel, from the render
        T = rlin if divide == 'rgb' else b * luma(Lp)[..., None]
        zone = own == p_
        if mode == 'part':
            k = T[core].mean(0) / np.maximum(plin[core].mean(0), 1e-4)
            k = np.clip(k, 0.25, 4.0)
            out[zone] = plin[zone] * k
            info[str(p_)] = [round(float(v), 3) for v in k]
        else:
            k = box_blur_masked(T, core, r) / np.maximum(box_blur_masked(plin, core, r), 1e-4)
            k = np.clip(k, 0.25, 4.0)
            out[zone] = plin[zone] * k[zone]
            info[str(p_)] = [round(float(v), 3) for v in k[core].mean(0)]
    return np.clip(out, 0, 1), {'mode': mode, 'gain_mean_per_part_rgb': info, **({'radius_px': r} if mode == 'local' else {})}


def tileables(specs, base):
    """--tileable material=path.png@metres -> {slot: (linear image, metres per tile)}."""
    out = {}
    for spec in specs or []:
        name, rest = spec.split('=', 1); path, _, size = rest.partition('@')
        si = [b['name'] for b in base].index(name)
        out[si] = (srgb_to_lin(np.asarray(Image.open(path).convert('RGB'), np.float32) / 255), float(size or 0.5))
    return out


def triplanar(img, P, N, size):
    """Sample a tiling image at world points P by the three axis projections, blended by |N|^4."""
    H, W = img.shape[:2]
    def samp(u, v):
        x = (u / size % 1) * W; y = (v / size % 1) * H
        x0 = np.floor(x).astype(int) % W; y0 = np.floor(y).astype(int) % H; x1 = (x0 + 1) % W; y1 = (y0 + 1) % H
        fx = (x - np.floor(x))[:, None]; fy = (y - np.floor(y))[:, None]
        return img[y0, x0] * (1 - fx) * (1 - fy) + img[y0, x1] * fx * (1 - fy) + img[y1, x0] * (1 - fx) * fy + img[y1, x1] * fx * fy
    w = np.abs(N) ** 4; w /= w.sum(-1, keepdims=True)
    return samp(P[:, 1], P[:, 2]) * w[:, :1] + samp(P[:, 0], P[:, 2]) * w[:, 1:2] + samp(P[:, 0], P[:, 1]) * w[:, 2:3]


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


# ----------------------------------------------------------------------------------------------------------- stages
def load(args):
    bpy.ops.wm.open_mainfile(filepath=args.mesh)
    sc = setup_scene(args.threads)
    ob = bpy.data.objects[args.object]
    for o in list(sc.objects):
        if o is not ob and o.type == 'MESH': o.hide_render = True
    rig = json.load(open(args.rig)); vs = json.load(open(args.views))
    setup_rig(sc, rig)
    base = diffuse_only(ob)
    return sc, ob, rig, vs, base


def stage_render(args):
    t0 = time.time()
    sc, ob, rig, vs, base = load(args)
    res = tuple(vs['resolution'])
    r = render_views(sc, ob, vs['views'], res, args.work, args.samples)
    mpath = os.path.join(args.work, 'views', 'views.json')
    old = json.load(open(mpath)) if os.path.exists(mpath) else {}
    frames = old.get('frames', {})                       # merged, so views can be rendered a few at a time
    for v in vs['views']:
        f = os.path.join(args.work, 'views', v['name'] + '.png')
        frames[v['name']] = {'view': v, 'camera': r[v['name']]['cam'], 'samples': args.samples, 'denoiser': 'OpenImageDenoise',
                             'sha256': sha256(f), 'seconds': round(r[v['name']]['t_beauty'] + r[v['name']]['t_passes'], 1),
                             'rig': rig.get('name'), 'mesh_sha256': sha256(args.mesh)}
    man = {'mesh': os.path.abspath(args.mesh), 'object': args.object, 'rig': rig, 'views': vs['views'], 'frames': frames,
           'cameras': {k: v['cam'] for k, v in r.items()}, 'base_colours': base,
           'parts': part_names(ob), 'id_palette_srgb8': (ID_PALETTE * 255).round().astype(int).tolist(),
           'how_to_paint': 'Paint over <view>.png (same size). Keep the alpha: strokes may run 1-2% of the height past '
                           'the silhouette; nothing further, no new parts (bible section 2). <view>-id.png has one '
                           'flat colour per part (id_palette_srgb8[part id]); <view>-id.npy has the ids.',
           'seconds': time.time() - t0}
    json.dump(man, open(mpath, 'w'), indent=1)
    print(f'[paintproject] rendered {len(r)} views in {time.time() - t0:.1f} s -> {args.work}/views')


def part_names(ob):
    names = ob.get('part_names')
    if names: return json.loads(names)
    ids = sorted({a.value for a in ob.data.attributes['part'].data}) if 'part' in ob.data.attributes else []
    return {str(i): f'part{i}' for i in ids}


def stage_bake(args):
    T = {}; t_all = time.time()
    sc, ob, rig, vs, base = load(args)
    res = tuple(vs['resolution']); S = args.size
    paints = dict(p.split('=', 1) for p in args.paint)
    missing = [v['name'] for v in vs['views'] if v['name'] not in paints]
    if missing: sys.exit(f'[paintproject] no painting for views {missing}')
    psrc = json.load(open(args.paint_source)) if args.paint_source else {}

    # (b) the projection cage: the mesh inflated along its normals (and, for silhouette texels, a larger one)
    cage = inflated_copy(ob, args.inflate, 'pp_cage'); cage.hide_render = True
    scage = inflated_copy(ob, args.silhouette_inflate, 'pp_scage') if args.silhouette_inflate > 0 else None
    if scage: scage.hide_render = True
    # (a) renders: beauty (what was painted over), ID and the true surface's depth; the cage's depth when the
    # visibility test is on the cage (the P1-T method)
    t = time.time()
    rv = render_views(sc, ob, vs['views'], res, args.work, args.samples, cage=cage if args.visibility == 'cage' else None,
                      beauty=args.rerender)
    T['renders'] = time.time() - t

    # data in UV space: where the cage point of each texel is, the model's normal and position, the part, the slot,
    # which texels lie on the mesh, and (d, first half) the rig's grey diffuse light on the same UVs. These depend only
    # on the mesh, the rig and the settings, so they are cached in --work and reused when only the paintings change.
    mhash = sha256(args.mesh)
    key = hashlib.sha256(json.dumps([mhash, S, args.inflate, args.silhouette_inflate, TOOL_VERSION]).encode()).hexdigest()[:16]
    lkey = hashlib.sha256(json.dumps([mhash, rig, S, args.light_samples, TOOL_VERSION]).encode()).hexdigest()[:16]
    cache = os.path.join(args.work, f'bake-cache-{key}.npz'); lcache = os.path.join(args.work, f'light-cache-{lkey}.npy')
    T['data_bakes'] = T['light_bake'] = 0.0
    if os.path.exists(cache) and not args.no_cache:
        c = np.load(cache); cage_pos, scage_pos, nrm, pos, partm, maskm, slot = (c[k] for k in ('cage_pos', 'scage_pos', 'nrm', 'pos', 'partm', 'maskm', 'slot'))
        print(f'[paintproject] reused data bakes from {cache}')
    else:
        t = time.time()
        cage.hide_render = False
        posf = lambda nt: vec_to_colour(nt, nt.nodes.new('ShaderNodeNewGeometry').outputs['Position'], 8, 1 / 16)
        cage_pos = bake_emit(cage, S, posf)
        cage.hide_render = True
        if scage:
            scage.hide_render = False; scage_pos = bake_emit(scage, S, posf); scage.hide_render = True
        else:
            scage_pos = cage_pos
        nrm = bake_emit(ob, S, lambda nt: vec_to_colour(nt, nt.nodes.new('ShaderNodeNewGeometry').outputs['Normal'], 1, 0.5))
        pos = bake_emit(ob, S, lambda nt: vec_to_colour(nt, nt.nodes.new('ShaderNodeNewGeometry').outputs['Position'], 8, 1 / 16))

        def part_build(nt):
            at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_type = 'GEOMETRY'; at.attribute_name = 'part'
            mi = nt.nodes.new('ShaderNodeMath'); mi.operation = 'DIVIDE'; mi.inputs[1].default_value = 64
            nt.links.new(at.outputs['Fac'], mi.inputs[0]); return mi.outputs[0]
        partm = bake_emit(ob, S, part_build)
        maskm = bake_emit(ob, S, lambda nt: value_colour(nt, 1.0))
        slot = slot_map(ob, S)
        T['data_bakes'] = time.time() - t
        np.savez_compressed(cache, cage_pos=cage_pos, scage_pos=scage_pos, nrm=nrm, pos=pos, partm=partm, maskm=maskm, slot=slot)
    if os.path.exists(lcache) and not args.no_cache:
        L_raw = np.load(lcache); print(f'[paintproject] reused the light bake from {lcache}')
    else:
        t = time.time()
        L_raw = bake_light(ob, S, args.light_samples)[..., :3]
        T['light_bake'] = time.time() - t
        np.save(lcache, L_raw)
    mask = maskm[..., 0] > 0.5
    slot = np.where(mask, slot, -1)
    Pc = cage_pos[..., :3] * 16 - 8; Ps = scage_pos[..., :3] * 16 - 8; Pb = pos[..., :3] * 16 - 8
    N = nrm[..., :3] * 2 - 1; N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
    part = np.where(mask, np.round(partm[..., 0] * 64), 0).astype(np.int16)
    base_lin = np.array([b['linear'] for b in base], np.float32)
    base_tex = base_lin[np.clip(slot, 0, len(base) - 1)]
    tiles = tileables(args.tileable, base)
    for si, (timg, tsize) in tiles.items():          # where no view saw: the material's painted tileable (triplanar)
        sel = mask & (slot == si)
        base_tex[sel] = triplanar(timg, Pb[sel], N[sel], tsize)
    L = L_raw.copy()
    if args.light_blur: L = masked_blur(L, mask, args.light_blur)
    Y = luma(L)
    # the light a painting is divided by: per channel (P1-T), or its luminance only, so the rig's colour stays out
    Ld = L if args.divide == 'rgb' else np.repeat(Y[..., None], 3, -1)
    # which material each part is (for the colour match): the slot most of its texels use
    part_slot = {int(p_): int(np.bincount(slot[mask & (part == p_)]).argmax()) for p_ in np.unique(part[mask]) if p_ > 0}

    # (b, c) project every painting and blend by facing^2 (nothing below 30 deg to the view, a ramp above it, nothing
    # the camera cannot see), with the base colour as a faint extra view so paint fades into it instead of stopping
    idx = np.nonzero(mask); Pm = Pc[idx]; Psm = Ps[idx]; Pbm = Pb[idx]; Nm = N[idx]; own = part[idx]
    base_eq = base_tex[idx] * Ld[idx]               # what the base colour looks like under the rig, as the divide sees it
    acc = base_eq * args.base_weight; wsum = np.zeros(len(Pm), np.float32)
    wall = np.zeros((len(vs['views']), len(Pm)), np.float32)
    wbest = np.zeros(len(Pm), np.float32); best = np.full(len(Pm), -1, np.int16); fbest = np.zeros(len(Pm), np.float32)
    per_view = {}
    paint_meta = {}
    for vi, v in enumerate(vs['views']):
        t = time.time(); name = v['name']; cp = rv[name]['cam']
        pimg = load_rgba(paints[name])
        if pimg.shape[:2] != (res[1], res[0]): sys.exit(f'[paintproject] {paints[name]} is {pimg.shape[1]}x{pimg.shape[0]}, '
                                                         f'the view is {res[0]}x{res[1]}')
        idm = rv[name]['id']; H, W = idm.shape
        plin = srgb_to_lin(pimg[..., :3])
        cm_info = None
        if args.colour_match != 'none':
            beauty = os.path.join(args.work, 'views', name + '.png')
            rlin = srgb_to_lin(np.asarray(Image.open(beauty).convert('RGB'), np.float32) / 255)
            plin, cm_info = colour_match(plin, pimg[..., 3], rlin, idm, base_lin, part_slot, args.colour_match, args.divide,
                                         args.match_radius)
        pm = np.concatenate([plin * pimg[..., 3:4], pimg[..., 3:4]], -1)     # premultiplied, linear
        pid_at = lambda xx, yy: idm[np.clip(yy.astype(int), 0, H - 1), np.clip(xx.astype(int), 0, W - 1)]
        def ins(xx, yy, zz): return (xx >= 0) & (xx < res[0]) & (yy >= 0) & (yy < res[1]) & (zz > 0)
        def depth_ok(dmap, xx, yy, zz):    # the max of the 2x2 neighbourhood: lenient at edges
            xi = np.clip(np.floor(xx - 0.5).astype(int), 0, W - 2); yi = np.clip(np.floor(yy - 0.5).astype(int), 0, H - 2)
            dn = np.stack([dmap[yi, xi], dmap[yi, xi + 1], dmap[yi + 1, xi], dmap[yi + 1, xi + 1]], -1)
            dn = np.where(np.isinf(dn), -np.inf, dn).max(-1)
            return zz <= dn + DEPTH_BIAS[0] + DEPTH_BIAS[1] * zz
        x, y, z = project(cp, Pm)
        if args.visibility == 'cage':
            # P1-T: the depth test on the inflated copy, the paint sampled where the cage point projects
            visible = ins(x, y, z) & depth_ok(rv[name]['cage_depth'], x, y, z)
            if args.id_guard: pid = pid_at(x, y); visible &= (pid == 0) | (pid == own)
            src = np.zeros(len(Pm), np.int8)
        else:
            # the camera must see the true surface point; the paint is sampled at the larger cage's point where that
            # lands past the silhouette (strokes painted beyond the edge), else at the small cage's point, else (when
            # that lands on another part) at the true surface point itself
            xb, yb, zb = project(cp, Pbm)
            visible = ins(xb, yb, zb) & depth_ok(rv[name]['depth'], xb, yb, zb) & (pid_at(xb, yb) == own)
            xs, ys_, zs = project(cp, Psm)
            a_s = bilinear(pm[..., 3:4], xs, ys_)[:, 0]; a_c = bilinear(pm[..., 3:4], x, y)[:, 0]
            sil = ins(xs, ys_, zs) & (pid_at(xs, ys_) == 0) & (a_s > 0.5)
            pc = pid_at(x, y); cage_ok = ins(x, y, z) & ((pc == own) | ((pc == 0) & (a_c > 0.5)))
            src = np.where(sil, 2, np.where(cage_ok, 0, 1)).astype(np.int8)
            x = np.select([src == 2, src == 1], [xs, xb], x); y = np.select([src == 2, src == 1], [ys_, yb], y)
        cpos = np.array(cp['cam_pos'], np.float32)
        vdir = cpos - Pbm; vdir /= np.linalg.norm(vdir, axis=-1, keepdims=True)
        facing = np.sum(Nm * vdir, -1)
        ramp = np.clip((facing - FACING_MIN) / args.ramp, 0, 1) if args.ramp > 0 else (facing >= FACING_MIN).astype(np.float32)
        ramp = ramp * ramp * (3 - 2 * ramp)
        w = np.where(visible & (facing >= FACING_MIN), facing ** 2 * ramp, 0).astype(np.float32)
        s = bilinear(pm, x, y)
        a = s[:, 3]; col = s[:, :3] / np.maximum(a, 1e-4)[:, None]
        w = w * np.clip(a, 0, 1) * (a > 0.05)
        acc += col * w[:, None]; wsum += w; wall[vi] = w
        better = w > wbest; best[better] = vi; wbest[better] = w[better]; fbest[better] = facing[better]
        per_view[name] = {'texels_weighted': int((w > 0).sum()), 'texels_visible': int(visible.sum()),
                          'sampled_at': {'cage': int(((src == 0) & (w > 0)).sum()), 'true_surface': int(((src == 1) & (w > 0)).sum()),
                                         'silhouette_cage': int(((src == 2) & (w > 0)).sum())},
                          'project_s': round(time.time() - t, 2), 'render_s': round(rv[name]['t_beauty'] + rv[name]['t_passes'], 2)}
        paint_meta[name] = {'file': os.path.abspath(paints[name]), 'sha256': sha256(paints[name]), **psrc.get(name, {}),
                            'silhouette': silhouette_check(pimg[..., 3], rv[name]['id'] > 0)}
        if cm_info: paint_meta[name]['colour_match'] = cm_info
        print(f'[paintproject] projected {name}: {per_view[name]["texels_weighted"]} texels weighted, {time.time() - t:.1f} s')

    seen = wsum > 0
    painted = np.zeros((S, S, 3), np.float32)
    wtot = wsum + args.base_weight
    pv = np.where((wtot > 0)[:, None], acc / np.maximum(wtot, 1e-8)[:, None], base_eq)
    painted[idx] = pv
    # (d) divide out the light (per channel, or its luminance; clamped at 0.15)
    Lc = np.maximum(Ld, LIGHT_CLAMP)
    alb = np.zeros((S, S, 3), np.float32)
    av = np.where(seen[:, None], pv / Lc[idx], base_tex[idx])
    clipped = (av > 1.0).any(-1)
    alb[idx] = np.clip(av, 0, 1)
    margin = args.margin
    alb_out = dilate_fill(lin_to_srgb(alb), mask, margin)
    painted_out = dilate_fill(lin_to_srgb(painted), mask, margin)
    os.makedirs(args.out, exist_ok=True); dbg = os.path.join(args.out, 'debug') if args.debug_in_out else os.path.join(args.work, 'debug')
    os.makedirs(dbg, exist_ok=True)
    nm = args.name
    albedo_path = os.path.join(args.out, f'{nm}-albedo.png'); save_png(albedo_path, alb_out)
    save_png(os.path.join(dbg, f'{nm}-painted-nodivide.png'), painted_out)
    save_png(os.path.join(dbg, f'{nm}-light.png'), dilate_fill(lin_to_srgb(np.clip(L, 0, 1)), mask, margin))
    np.save(os.path.join(dbg, 'maps.npy'), {'mask': mask, 'part': part, 'slot': slot, 'pos': Pb, 'nrm': N, 'L': L, 'L_raw': L_raw}, allow_pickle=True)
    wb = np.full((S, S), -1, np.int16); wb[idx] = best
    fb = np.zeros((S, S), np.float32); fb[idx] = fbest
    wsm = np.zeros((S, S), np.float32); wsm[idx] = wsum
    save_png(os.path.join(dbg, f'{nm}-bestview.png'), np.where(mask[..., None], VIEW_COLOURS[(wb + 1) % len(VIEW_COLOURS)], 0.1))

    # measurements: coverage, stretching, seams, clamped light
    wn = np.zeros((len(vs['views']) + 1, S, S), np.float32)          # blend shares per texel (last: base colour)
    wn[:-1, idx[0], idx[1]] = wall / np.maximum(wtot, 1e-8)
    wn[-1, idx[0], idx[1]] = np.where(wtot > 0, args.base_weight / np.maximum(wtot, 1e-8), 1.0)
    meas = measure(mask, part, wb, fb, wsm, wn, alb_out, Pb, N, L, vs, part_names(ob), dbg, nm, clipped, idx, S)

    # (e) the shell and the GLB
    t = time.time()
    shell_parts = None
    if args.shell_parts:
        names = part_names(ob); inv = {v: int(k) for k, v in names.items()}
        shell_parts = {inv[p] for p in args.shell_parts.split(',')}
    shell_alpha, shell_info = stroke_alpha(mask, part, Pb, N, shell_parts, args.shell_size, args.seed, args.shell_cover)
    sa_path = os.path.join(args.out, f'{nm}-shell-alpha.png'); save_png(sa_path, shell_alpha, 'L')
    shell_rgb = np.asarray(Image.fromarray((alb_out * 255).astype(np.uint8)).resize((args.shell_size,) * 2, Image.BOX), np.float32) / 255
    shell_rgba = np.concatenate([shell_rgb, shell_alpha[..., None]], -1)
    sr_path = os.path.join(dbg, f'{nm}-shell-rgba.png'); save_png(sr_path, shell_rgba, 'RGBA')
    T['shell_alpha'] = time.time() - t
    t = time.time()
    glb_path = os.path.join(args.out, f'{nm}.glb')
    tris, shell_tris = export_glb(ob, base, albedo_path, sr_path, glb_path, args.shell if args.shell > 0 else None, shell_parts)
    T['glb'] = time.time() - t
    T['total'] = time.time() - t_all

    side = {
        'asset': nm, 'tool': {'name': 'tools/assets/paintproject.py', 'version': TOOL_VERSION, 'git': git_rev(),
                              'blender_bpy': bpy.app.version_string, 'numpy': np.__version__,
                              'pillow': Image.__version__, 'python': platform.python_version(),
                              'git_dirty': git_dirty(),
                              'cycles': {'device': 'CPU', 'threads': args.threads,
                                         'light_samples': args.light_samples, 'light_blur_passes': args.light_blur}},
        'method': {'inflate_m': args.inflate, 'silhouette_inflate_m': args.silhouette_inflate,
                   'facing_weight': 'facing^2 x smoothstep ramp' if args.ramp > 0 else 'facing^2', 'facing_min': FACING_MIN,
                   'facing_ramp': args.ramp, 'base_weight': args.base_weight,
                   'min_angle_to_view_deg': 30, 'light_clamp': LIGHT_CLAMP,
                   'divide': 'linear RGB, per channel' if args.divide == 'rgb' else 'luminance of the light (Rec.709), linear',
                   'colour_match': args.colour_match, 'match_radius': args.match_radius if args.colour_match == 'local' else None,
                   'unseen': 'material tileable (triplanar): ' + ', '.join(args.tileable) if args.tileable else 'material base colour (flat)',
                   'margin_px': margin, 'legacy_p1t': args.legacy_p1t,
                   'visibility': {'depth_test_on': 'the inflated copy' if args.visibility == 'cage' else 'the true surface',
                                  'depth_bias_m': DEPTH_BIAS[0], 'depth_bias_per_m': DEPTH_BIAS[1],
                                  'id_guard': args.id_guard if args.visibility == 'cage' else 'always (true surface)'}, 'albedo_size': S,
                   'shell': {'offset_m': args.shell, 'parts': args.shell_parts, 'alpha_size': args.shell_size,
                             'alpha_test': 0.5, **shell_info}},
        'mesh': {'file': os.path.abspath(args.mesh), 'object': args.object, 'triangles': tris, 'shell_triangles': shell_tris,
                 'parts': part_names(ob), 'materials': base},
        'rig': rig, 'views': vs['views'], 'cameras': {k: v['cam'] for k, v in rv.items()},
        'renders_painted_over': {k: v for k, v in json.load(open(os.path.join(args.work, 'views', 'views.json'))).get('frames', {}).items()
                                 if k in paints} if os.path.exists(os.path.join(args.work, 'views', 'views.json')) else {},
        'paintings': paint_meta, 'per_view': per_view, 'seconds': {k: round(v, 2) for k, v in T.items()},
        'seconds_note': 'data_bakes and light_bake are 0 when they came from the cache in --work',
        'measurements': meas,
        'outputs': {'albedo': os.path.basename(albedo_path), 'shell_alpha': os.path.basename(sa_path),
                    'glb': os.path.basename(glb_path), 'glb_bytes': os.path.getsize(glb_path)},
        'provenance_note': 'Every painting projected into this albedo is listed above with its file hash and source. '
                           'A painting made by an image model ships that model\'s output (bible section 2, risks).',
    }
    json.dump(side, open(os.path.join(args.out, f'{nm}.json'), 'w'), indent=1)
    print(f'[paintproject] done in {T["total"]:.1f} s: {albedo_path}, {glb_path} ({os.path.getsize(glb_path)} bytes)')
    print(json.dumps({'seconds': side['seconds'], 'measurements': {k: v for k, v in meas.items() if k != 'seams_worst'}}, indent=1))


VIEW_COLOURS = np.array([[.12, .12, .12], [.9, .3, .3], [.3, .8, .3], [.3, .5, .95], [.95, .8, .2], [.8, .3, .9],
                         [.2, .85, .85], [1, .6, .3], [.6, .6, .6]], np.float32)


def slot_map(ob, S):
    """Material slot index per texel (rasterised by baking each slot's index as an emission)."""
    saved = [s.material for s in ob.material_slots]
    im = img_new('pp_slot', S, S); mats = []
    for i, s in enumerate(ob.material_slots):
        m = emission_material(f'pp_slot{i}', lambda nt, i=i: value_colour(nt, (i + 0.5) / 16))
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
        s.material = m; mats.append(m)
    sc = bpy.context.scene; sc.cycles.samples = 1
    select_only(ob)
    bpy.ops.object.bake(type='EMIT', margin=0, use_clear=True, target='IMAGE_TEXTURES')
    for s, m in zip(ob.material_slots, saved): s.material = m
    a = img_np(im); bpy.data.images.remove(im)
    for m in mats: bpy.data.materials.remove(m)
    return np.where(a[..., 0] > 1 / 64, np.floor(a[..., 0] * 16), -1).astype(np.int16)


def value_colour(nt, v):
    n = nt.nodes.new('ShaderNodeRGB'); n.outputs[0].default_value = (v, v, v, 1); return n.outputs[0]


def silhouette_check(alpha, cover):
    """How far the painting's silhouette moved from the render's: the share of painted pixels further outside the
    render's silhouette than 2% of the object's height, and of the render's pixels left unpainted further inside."""
    ys = np.nonzero(cover.any(1))[0]
    if len(ys) == 0: return {}
    h = ys[-1] - ys[0] + 1; r = max(1, int(round(0.02 * h)))
    p = alpha > 0.5
    out = p & ~grow(cover, r); inn = cover & ~grow(p, r)
    return {'object_height_px': int(h), 'tolerance_px': r, 'painted_beyond_2pct': round(float(out.sum() / max(p.sum(), 1)), 5),
            'unpainted_inside_2pct': round(float(inn.sum() / max(cover.sum(), 1)), 5),
            'painted_outside_render': round(float((p & ~cover).sum() / max(p.sum(), 1)), 5)}


def measure(mask, part, wb, fb, wsum, wn, alb, P, N, L, vs, names, dbg, nm, clipped, idx, S):
    """Coverage per part, stretching (best facing < 0.7: the paint is stretched more than 1.4x), unseen texels, seams
    (runs of neighbouring texel pairs on one island whose blend shares jump: the sum over views of the change in
    each view's share is over 0.5, e.g. at the 30-degree cut-off, a visibility edge, or where paint meets the base
    colour; with the colour step across them), and how much light hit the clamp."""
    tex_m2 = None
    # world area per texel from the position map (finite differences inside islands)
    dx = P - np.roll(P, 1, 1); dy = P - np.roll(P, 1, 0)
    ok = mask & np.roll(mask, 1, 1) & np.roll(mask, 1, 0)
    area = np.where(ok, np.linalg.norm(np.cross(dx, dy), axis=-1), np.nan)
    a_tex = float(np.nanmedian(area)) if np.isfinite(area).any() else 0
    px_per_m = 1 / math.sqrt(a_tex) if a_tex > 0 else 0
    unseen = mask & (wb < 0)
    stretched = mask & (wb >= 0) & (fb < 0.7)
    out = {'texels': int(mask.sum()), 'texel_density_px_per_m': round(px_per_m, 1),
           'unseen_share': round(float(unseen.sum() / mask.sum()), 4),
           'stretched_share_facing_below_0.7': round(float(stretched.sum() / mask.sum()), 4),
           'light_clamped_share': round(float(((L < LIGHT_CLAMP).any(-1) & mask).sum() / mask.sum()), 4),
           'albedo_clipped_share': round(float(clipped.sum() / max(len(clipped), 1)), 4),
           'light_min_max': [round(float(L[mask].min()), 3), round(float(L[mask].max()), 3)], 'per_part': {}}
    for k, n in names.items():
        m = mask & (part == int(k))
        if m.sum() == 0: continue
        out['per_part'][n] = {'texels': int(m.sum()), 'unseen': round(float((unseen & m).sum() / m.sum()), 3),
                              'stretched': round(float((stretched & m).sum() / m.sum()), 3),
                              'views': {vs['views'][i]['name']: round(float(((wb == i) & m).sum() / m.sum()), 3) for i in range(len(vs['views']))}}
    # suggest views for what no view saw: the mean outward normal of each big unseen cluster
    lab = label(unseen); sugg = []
    ids, counts = np.unique(lab[lab > 0], return_counts=True)
    for i in ids[np.argsort(-counts)][:6]:
        m = lab == i; n = N[m].mean(0); c = P[m].mean(0); nn = np.linalg.norm(n)
        if m.sum() < 30 or nn < 0.3: continue
        n /= nn
        sugg.append({'texels': int(m.sum()), 'part': names.get(str(int(np.bincount(part[m]).argmax())), '?'),
                     'centre_m': [round(float(x), 2) for x in c],
                     'camera_az_deg': round(math.degrees(math.atan2(n[0], -n[1])), 0),
                     'camera_el_deg': round(math.degrees(math.asin(np.clip(n[2], -1, 1))), 0)})
    out['unseen_clusters_and_views_that_would_see_them'] = sugg
    # seams
    lum = alb @ np.array([.2126, .7152, .0722], np.float32)
    seam = np.zeros(mask.shape, bool); step = np.zeros(mask.shape, np.float32)
    for dy_, dx_ in ((0, 1), (1, 0)):
        m2 = mask & np.roll(mask, (dy_, dx_), (0, 1))
        jump = np.abs(wn - np.roll(wn, (dy_, dx_), (1, 2))).sum(0)
        cut = m2 & (jump > 0.5)
        d = np.abs(alb - np.roll(alb, (dy_, dx_), (0, 1))).max(-1) * 255
        seam |= cut; step = np.where(cut, np.maximum(step, d), step)
    # background: the colour step between neighbours that are not on a seam (the paint's own texture)
    d_all = np.abs(alb - np.roll(alb, 1, 1)).max(-1) * 255
    bg = float(np.median(d_all[mask & np.roll(mask, 1, 1) & ~seam])) if (mask & ~seam).any() else 0
    seg = label(grow(seam, 1) & mask) if seam.any() else np.zeros(mask.shape, int)
    segs = []
    for i in np.unique(seg[seg > 0]):
        m = (seg == i) & seam
        if m.sum() < 6: continue
        ys_, xs_ = np.nonzero(m); k_ = int(np.argmax(step[ys_, xs_]))
        segs.append({'texels': int(m.sum()), 'mean_step_8bit': round(float(step[m].mean()), 1),
                     'worst_uv_px': [int(xs_[k_]), int(ys_[k_])], 'worst_m': [round(float(v), 3) for v in P[ys_[k_], xs_[k_]]],
                     'p90_step_8bit': round(float(np.percentile(step[m], 90)), 1),
                     'part': names.get(str(int(np.bincount(part[m]).argmax())), '?'),
                     'centre_uv_px': [int(np.nonzero(m)[1].mean()), int(np.nonzero(m)[0].mean())],
                     'centre_m': [round(float(x), 2) for x in P[m].mean(0)],
                     'views': sorted({vs['views'][j]['name'] if j >= 0 else 'base' for j in np.unique(wb[grow(m, 1) & mask])})})
    thr = max(12.0, 2 * bg)
    visible = [s for s in segs if s['mean_step_8bit'] > thr]
    out['seams'] = {'segments': len(segs), 'segments_above_threshold': len(visible), 'threshold_8bit': round(thr, 1),
                    'seam_texels_step_over_24': int((seam & (step > 24)).sum()), 'seam_texels_step_over_48': int((seam & (step > 48)).sum()),
                    'seam_step_mean_8bit': round(float(step[seam].mean()), 1) if seam.any() else 0.0,
                    'background_step_8bit_median': round(bg, 1), 'seam_texels': int(seam.sum())}
    worst = sorted(segs, key=lambda s: -s['mean_step_8bit'] * math.sqrt(s['texels']))[:3]
    out['seams_worst'] = worst
    # images: seams over the albedo, and crops of the worst three
    ov = alb.copy(); ov[seam] = [1, 0, 0]; ov[stretched] = ov[stretched] * 0.5 + np.array([0, 0.5, 1]) * 0.5
    ov[unseen] = ov[unseen] * 0.4 + np.array([1, 0, 1]) * 0.6
    save_png(os.path.join(dbg, f'{nm}-seams-stretch.png'), np.where(mask[..., None], ov, 0.08))
    for k, s in enumerate(worst):
        cx, cy = s['worst_uv_px']; r = 40
        y0, x0 = max(cy - r, 0), max(cx - r, 0)
        crop = np.concatenate([alb[y0:y0 + 2 * r, x0:x0 + 2 * r], ov[y0:y0 + 2 * r, x0:x0 + 2 * r]], 1)
        Image.fromarray((np.clip(crop, 0, 1) * 255).astype(np.uint8)).resize((crop.shape[1] * 4, crop.shape[0] * 4), Image.NEAREST) \
            .save(os.path.join(dbg, f'{nm}-seam-worst{k + 1}.png'))
    return out


def stroke_alpha(mask, part, P, N, parts, size, seed, cover):
    """A view-independent brush-stroke alpha in the atlas: tapered strokes 3-8 cm long in world space, laid along the
    surface's horizontal direction (+-25 deg), until `cover` of the shell's texels are inside a stroke."""
    S = mask.shape[0]; k = S // size
    def down(a): return a.reshape(size, k, size, k, *a.shape[2:]).mean((1, 3))
    m = down(mask.astype(np.float32)) > 0.5
    pt = part.reshape(size, k, size, k)[:, 0, :, 0]
    if parts is not None: m &= np.isin(pt, list(parts))
    Pd = down(P); Nd = down(N); Nd /= np.maximum(np.linalg.norm(Nd, axis=-1, keepdims=True), 1e-6)
    dPx = (np.roll(Pd, -1, 1) - np.roll(Pd, 1, 1)) / 2; dPy = (np.roll(Pd, -1, 0) - np.roll(Pd, 1, 0)) / 2
    okj = m & np.roll(m, 1, 1) & np.roll(m, -1, 1) & np.roll(m, 1, 0) & np.roll(m, -1, 0)
    rng = np.random.default_rng(seed)
    alpha = np.zeros((size, size), np.float32)
    ys, xs = np.nonzero(okj)
    if len(ys) == 0: return alpha, {'strokes': 0}
    target = cover * m.sum(); strokes = 0; up = np.array([0, 0, 1.0])
    order = rng.permutation(len(ys))
    for oi in order:
        if strokes % 400 == 0 and (alpha[m] > 0.5).sum() >= target: break
        y, x = ys[oi], xs[oi]
        n = Nd[y, x]; t = np.cross(up, n)
        if np.linalg.norm(t) < 0.3: t = np.array([1.0, 0, 0])
        t /= np.linalg.norm(t)
        ang = rng.uniform(-25, 25) * math.pi / 180; b = np.cross(n, t)
        t = t * math.cos(ang) + b * math.sin(ang)
        J = np.stack([dPx[y, x], dPy[y, x]], 1)                  # 3x2: world metres per texel step in x and y
        d, *_ = np.linalg.lstsq(J, t, rcond=None)
        dn = np.linalg.norm(d)
        if dn < 1e-6: continue
        d /= dn; m_per_px = np.linalg.norm(J @ d)
        if m_per_px < 1e-6: continue
        Lw = rng.uniform(0.03, 0.08); Lp = Lw / m_per_px; Wp = max(1.2, Lp * rng.uniform(0.28, 0.4))
        stamp(alpha, x + 0.5, y + 0.5, d, Lp, Wp)
        strokes += 1
    alpha *= m
    return alpha, {'strokes': strokes, 'coverage_of_shell_texels': round(float((alpha[m] > 0.5).mean()), 3),
                   'stroke_length_m': [0.03, 0.08], 'seed': seed}


def stamp(img, cx, cy, d, L, W):
    """A tapered stroke (a capsule thinning toward both ends), anti-aliased, max-blended."""
    r = int(math.ceil(L / 2 + W)) + 1
    H, Wd = img.shape
    x0, x1 = max(int(cx) - r, 0), min(int(cx) + r + 1, Wd); y0, y1 = max(int(cy) - r, 0), min(int(cy) + r + 1, H)
    if x0 >= x1 or y0 >= y1: return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32) + 0.5
    px, py = xx - cx, yy - cy
    u = px * d[0] + py * d[1]; v = -px * d[1] + py * d[0]
    tt = np.clip(u / (L / 2), -1, 1)
    half = W / 2 * np.sqrt(np.maximum(1 - tt ** 4, 0.05))
    dist = np.maximum(np.abs(u) - L / 2, 0) + np.maximum(np.abs(v) - half, 0)
    a = np.clip(1 - dist / 0.7, 0, 1)
    img[y0:y1, x0:x1] = np.maximum(img[y0:y1, x0:x1], a)


def export_glb(ob, base, albedo_path, shell_rgba_path, glb_path, shell_off, shell_parts):
    """The mesh with the albedo on all its materials, and (if asked) the shell as a second mesh, alpha-tested."""
    sc = bpy.context.scene
    alb = bpy.data.images.load(albedo_path); alb.colorspace_settings.name = 'sRGB'
    name = ob.name; ob.name = name + '_src'
    out = ob.copy(); out.data = ob.data.copy(); out.name = name; out.data.name = name; sc.collection.objects.link(out)
    for i, s in enumerate(out.material_slots):
        old = bpy.data.materials.get(base[i]['name'])
        if old: old.name = base[i]['name'] + '_src'
        m = bpy.data.materials.new(base[i]['name']); m.use_nodes = True; nt = m.node_tree
        b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1.0; b.inputs['Metallic'].default_value = 0
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = alb; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        m['bible_material'] = base[i]['name']; m['base_colour'] = base[i]['srgb_hex']
        s.material = m
    for a in list(out.data.attributes):
        if a.name in ('uv_manual',): out.data.attributes.remove(a)
    objs = [out]; shell_tris = 0
    if shell_off:
        sh = inflated_copy(out, shell_off, name + '_shell', keep_parts=shell_parts)
        sh.name = name + '_shell'
        sh.data.materials.clear()
        for poly in sh.data.polygons: poly.material_index = 0
        img = bpy.data.images.load(shell_rgba_path); img.colorspace_settings.name = 'sRGB'; img.alpha_mode = 'STRAIGHT'
        m = bpy.data.materials.new('shell'); m.use_nodes = True; nt = m.node_tree
        b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1.0; b.inputs['Metallic'].default_value = 0
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
        rnd = nt.nodes.new('ShaderNodeMath'); rnd.operation = 'ROUND'
        nt.links.new(t.outputs['Color'], b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'], rnd.inputs[0])
        nt.links.new(rnd.outputs[0], b.inputs['Alpha'])
        m.use_backface_culling = True; m['shell'] = True
        sh.data.materials.append(m)
        sh.data.calc_loop_triangles(); shell_tris = len(sh.data.loop_triangles)
        objs.append(sh)
    for o in sc.objects: o.select_set(o in objs)
    bpy.context.view_layer.objects.active = out
    bpy.ops.export_scene.gltf(filepath=glb_path, export_format='GLB', use_selection=True, export_yup=True,
                              export_apply=True, export_materials='EXPORT', export_texcoords=True, export_normals=True,
                              export_extras=True, export_image_format='AUTO', export_attributes=False)
    out.data.calc_loop_triangles()
    return len(out.data.loop_triangles), shell_tris


def git_dirty():
    """True when tools/assets has uncommitted changes (the recorded git revision is then not the code that ran)."""
    try:
        here = os.path.dirname(os.path.abspath(__file__))
        return bool(subprocess.check_output(['git', 'status', '--porcelain', '--', here], cwd=here, stderr=subprocess.DEVNULL).strip())
    except Exception:
        return None


def git_rev():
    try:
        return subprocess.check_output(['git', 'rev-parse', '--short', 'HEAD'], cwd=os.path.dirname(os.path.abspath(__file__)),
                                       stderr=subprocess.DEVNULL).decode().strip()
    except Exception:
        return None


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('stage', choices=['render', 'bake'])
    ap.add_argument('--mesh', required=True, help='.blend holding the object')
    ap.add_argument('--object', required=True)
    ap.add_argument('--rig', required=True, help='light rig JSON (tools/assets/rigs/)')
    ap.add_argument('--views', required=True, help='views JSON')
    ap.add_argument('--work', required=True, help='scratch folder (renders, passes, debug)')
    ap.add_argument('--threads', type=int, default=2)
    ap.add_argument('--samples', type=int, default=64, help='beauty render samples (denoised)')
    ap.add_argument('--paint', action='append', default=[], help='view=painting.png, one per view')
    ap.add_argument('--paint-source', help='JSON: per view, what made the painting (tool, prompt, date, by)')
    ap.add_argument('--out', help='output folder (albedo, shell alpha, GLB, sidecar)')
    ap.add_argument('--name', default='asset')
    ap.add_argument('--size', type=int, default=1024, help='albedo size')
    ap.add_argument('--inflate', type=float, default=0.01, help='projection cage: metres along the normals (P1-T: 0.02)')
    ap.add_argument('--silhouette-inflate', type=float, default=0.02,
                    help='the larger cage, used only for texels whose sample lands past the silhouette (0: none)')
    ap.add_argument('--visibility', choices=['surface', 'cage'], default='surface',
                    help='depth-test the true surface (default) or the inflated copy (P1-T)')
    ap.add_argument('--ramp', type=float, default=0.15, help='facing weight ramps from 0 at facing 0.5 (30 deg) to full at '
                    '0.5 + ramp (smoothstep); 0: the hard cut of P1-T')
    ap.add_argument('--base-weight', type=float, default=0.02, help='the base colour as a faint extra view (0: P1-T)')
    ap.add_argument('--colour-match', choices=['none', 'part', 'local'], default='part',
                    help='per part, bring the painting to the material colour under the rig before the divide')
    ap.add_argument('--match-radius', type=float, default=0.03, help="'local' colour match: blur radius, share of the height")
    ap.add_argument('--divide', choices=['luma', 'rgb'], default='rgb', help='per channel (default; exact on the identity test) or by the light\'s luminance (leaves the rig\'s light colour in the albedo)')
    ap.add_argument('--tileable', action='append', default=[], help='material=tile.png@metres: painted tileable where no view saw')
    ap.add_argument('--legacy-p1t', action='store_true', help='the P1-T method: 2 cm cage, cage depth test, hard 30 deg cut, '
                    'no base weight, no colour match, per-channel divide')
    ap.add_argument('--light-samples', type=int, default=256)
    ap.add_argument('--light-blur', type=int, default=1, help='3x3 masked blur passes on the baked light (noise)')
    ap.add_argument('--margin', type=int, default=8, help='texels of bake margin round each island')
    ap.add_argument('--shell', type=float, default=0.02, help='shell offset in metres (0: no shell)')
    ap.add_argument('--shell-parts', help='comma list of part names that get the shell (default: all)')
    ap.add_argument('--shell-size', type=int, default=512)
    ap.add_argument('--shell-cover', type=float, default=0.6, help='share of shell texels inside a stroke')
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--no-id-guard', dest='id_guard', action='store_false',
                    help='also accept paint from pixels where the ID pass shows another part in front')
    ap.add_argument('--no-cache', action='store_true', help='bake the data and the light again even if cached')
    ap.add_argument('--rerender', action='store_true', help='bake: render the beauty frames again too')
    ap.add_argument('--debug-in-out', action='store_true', help='write debug images under --out/debug')
    a = ap.parse_args(argv)
    if a.legacy_p1t:
        a.inflate, a.silhouette_inflate, a.visibility, a.ramp, a.base_weight = 0.02, 0.0, 'cage', 0.0, 0.0
        a.colour_match, a.divide = 'none', 'rgb'
    if a.stage == 'render': stage_render(a)
    else:
        if not a.out: sys.exit('--out is required for bake')
        stage_bake(a)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
