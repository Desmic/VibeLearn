"""Shared module for the floating city's model families (task C1). Every family script imports this.

Scale: 1 unit = 1 m. Axis: Blender Z up, front toward -Y (exported Y up, front +Z, as tools/assets/build_kit.py).
Origin: the model's ground centre (a building's foot; a terrace's walking top; an underside's top face).
Naming: one object per variant, `city-<family>-<variant>` (a, b, c); the GLB is `public/city/city-<family>.glb`.

Materials (five slots, shared by every family; the game draws one draw per slot per district):
    city_body    Lambert, vertex colour = the painted colour (saidstone, cream, coral weft, rock, ink...)
    city_brass   bellbrass: vertex colour, the stepped specular band in the game
    city_leaf    leaves and blossom (vertex colour), both sides
    city_window  lantern glass lit gold from inside (emissive; vertex colour = how brightly this window is lit)
    city_light   hard light (teal, emissive): said seams, sign panes' lines, bridge decks
The colours are the bible's palette (docs/WORLD-BIBLE.md section 2), painted into the vertex colours with a soft top-light
(upper faces 10-15% lighter and warm, lower faces cooler and violet-shifted), occlusion at the foot and under eaves in
shadow ink, and +-4% hue variation per part, so no wall is one flat value. UV: metres (u around/along, v up), for the
game's district-scale painted tileable.

Shape rules held here (bible section 2): verticals end in a bell flare 1.4-1.8x their width over the bottom 12%;
horizontal runs are ribbons about 1/8 as thick as wide that curl at their ends; openings are ovals 1:1.6. Original
designs only (nothing modelled on a real building, a culture's ornament, a film or a game).
"""
import math, random, colorsys, json, os, sys
import bpy, bmesh
from mathutils import Vector, Matrix

PAL = {
    'stone_lit': '#F3CDBA', 'stone': '#E2A89A', 'stone_shade': '#A86E78',
    'cream': '#F4EAD6', 'coral': '#D98A6A', 'navy': '#203448', 'violet': '#5B4A8E', 'ink': '#2C2350',
    'brass_lit': '#F2D49A', 'brass': '#C99A4E', 'brass_shade': '#7E5A2E',
    'leaf': '#466D58', 'leaf_teal': '#2A766B', 'blossom': '#FF8FB1', 'gold': '#FFBF66', 'teal': '#14C4B4',
    'rock_warm': '#D9A48C', 'rock': '#A9788A', 'rock_cool': '#5B4A8E', 'alloy': '#C8AE8E', 'lattice': '#5E9C96',
    # (C1c) the court's own paving (src/facade.ts tile colours) and dusty cloth (rose shade toward coral, at the targets' saturation)
    'pave': '#D2BC9A', 'cloth_rose': '#B9798A', 'cloth_coral': '#C98872',
}
MATS = ['city_body', 'city_brass', 'city_leaf', 'city_window', 'city_light', 'city_stone', 'city_alloy', 'city_weft', 'city_glass', 'city_lumen']   # (C1b: the last five for the hero and street buildings)
MATS += ['city_rock', 'city_pave', 'city_water', 'city_mist']   # (C1c) isle rock, the tops' paving, thin falls of water and their mist
MI = {k: i for i, k in enumerate(MATS)}
FLARE, FLARE_SHARE, OVAL = 1.6, .12, 1.6
# (C1c) occlusion is baked by raycasting (Geo.bake_ao, in run() for every variant), not painted as a gradient at the foot
REAL_AO = True


def lin(hexs):
    h = hexs.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def srgb_mix(a, b, t):
    return [a[i] + (b[i] - a[i]) * t for i in range(3)]


def jitter(c, rnd, hue=.012, val=.04):
    """+-4% value and a little hue, in sRGB-ish space (the bible's 'no wall is one flat value')"""
    h, l, s = colorsys.rgb_to_hls(*[max(0, min(1, x)) for x in c])
    h = (h + rnd.uniform(-hue, hue)) % 1; l = max(0, min(1, l * (1 + rnd.uniform(-val, val))))
    return list(colorsys.hls_to_rgb(h, l, s))


class Geo:
    """One variant's faces: a material and a colour per face (colours painted per loop), metre UVs."""
    def __init__(self, seed=1):
        self.bm = bmesh.new(); self.uv = self.bm.loops.layers.uv.new('UVMap')
        self.col = self.bm.loops.layers.float_color.new('Col')
        self.rnd = random.Random(seed)
        self.remap = {}   # (C1b) material slots folded into others, so a model keeps within the phone budget's 8 materials
        self.vc = {}; self.part = 0   # verts are shared inside one part (one generator call), so curved parts shade smooth and weigh less

    def new_part(self):
        self.part += 1

    def vert(self, p):
        k = (round(p[0], 4), round(p[1], 4), round(p[2], 4), self.part)
        v = self.vc.get(k)
        if v is None: v = self.vc[k] = self.bm.verts.new(p)
        return v

    def face(self, pts, mat, color, uvs=None, smooth=False, away=None):
        vs = [self.vert(p) for p in pts]
        if len(set(vs)) < 3: return None
        try:
            f = self.bm.faces.new(vs)
        except ValueError:
            return None
        f.material_index = MI[self.remap.get(mat, mat)]; f.smooth = smooth
        c = color if callable(color) else (lambda p, c=color: c)
        for i, l in enumerate(f.loops):
            k = c(l.vert.co)
            l[self.col] = (*k, 1.0)
            if uvs: l[self.uv].uv = uvs[i]
            else: l[self.uv].uv = self._uvauto(l.vert.co, f.normal)
        if away is not None:
            f.normal_update()
            if (f.calc_center_median() - Vector(away)).dot(f.normal) < 0: f.normal_flip()
        return f

    @staticmethod
    def _uvauto(co, n):
        if abs(n.z) > .7: return (co.x * .06, co.y * .06)   # tops: the painted strata stretched to a slow drift (no stripes on paving)
        return ((co.x + co.y) if abs(n.x) < abs(n.y) else (co.y + co.x), co.z)

    # ---------------------------------------------------------------- generators
    def lathe(self, prof, seg, mat, color, sx=1., sy=1., cx=0., cy=0., cap_top=True, cap_bot=False, a0=0., smooth=True):
        """revolve a profile [(radius, z), ...] (bottom to top); an ellipse sx x sy; colour fn(point) -> linear rgb"""
        self.new_part()
        rings = []
        for r, z in prof:
            rings.append([Vector((cx + math.cos(a0 + 2 * math.pi * i / seg) * r * sx, cy + math.sin(a0 + 2 * math.pi * i / seg) * r * sy, z)) for i in range(seg)])
        L = 0.
        for j in range(len(rings) - 1):
            dz = prof[j + 1][1] - prof[j][1]; dr = prof[j + 1][0] - prof[j][0]; step = math.hypot(dz, dr)
            for i in range(seg):
                a, b = rings[j][i], rings[j][(i + 1) % seg]; c, d = rings[j + 1][(i + 1) % seg], rings[j + 1][i]
                if prof[j][0] < 1e-4 and prof[j + 1][0] < 1e-4: continue
                circ = 2 * math.pi * max(prof[j][0], .01) * (sx + sy) / 2
                u0, u1 = circ * i / seg, circ * (i + 1) / seg
                if prof[j][0] < 1e-4: self.face([a, c, d], mat, color, [(u0, L), (u1, L + step), (u0, L + step)], smooth)
                elif prof[j + 1][0] < 1e-4: self.face([a, b, d], mat, color, [(u0, L), (u1, L), (u0, L + step)], smooth)
                else: self.face([a, b, c, d], mat, color, [(u0, L), (u1, L), (u1, L + step), (u0, L + step)], smooth)
            L += step
        if cap_top and prof[-1][0] > 1e-4: self.face(list(rings[-1]), mat, color)
        if cap_bot and prof[0][0] > 1e-4: self.face(list(reversed(rings[0])), mat, color)
        return rings

    def oval(self, centre, normal, w, h, mat, color, n=10, out=.04, up=Vector((0, 0, 1))):
        """an oval opening (taller than wide) standing proud of a wall by `out`, facing `normal`"""
        self.new_part()
        nrm = Vector(normal).normalized(); side = up.cross(nrm)
        if side.length < 1e-4: side = Vector((1, 0, 0))
        side.normalize(); upv = nrm.cross(side).normalized()
        c = Vector(centre) + nrm * out
        pts = [c + side * math.cos(2 * math.pi * i / n) * w / 2 + upv * math.sin(2 * math.pi * i / n) * h / 2 for i in range(n)]
        return self.face(pts, mat, color)

    def oval_framed(self, centre, normal, w, h, glass='city_window', glass_col=None, frame_col=None, n=10):
        """a window: a deep reveal (shadow ink, a little larger) and the lit glass in it"""
        nrm = Vector(normal).normalized()
        self.oval(centre, nrm, w * 1.22, h * 1.14, 'city_body', frame_col or self.flat('ink', .8), n, .03)
        self.oval(centre, nrm, w, h, glass, glass_col or [1, 1, 1], n, .05)

    def ribbon(self, path, width, thick, mat, color, up=Vector((0, 0, 1)), curl=0., closed=False):
        """a flat band along a path (list of Vectors), `width` across (in the plane of `up` x tangent), curling at both ends"""
        self.new_part()
        pts = [Vector(p) for p in path]
        if curl > 0 and not closed:
            pts = self._curl(pts, curl, up)
        n = len(pts); L = 0.; prevL = [0.]
        for i in range(1, n): L += (pts[i] - pts[i - 1]).length; prevL.append(L)
        secs = []
        for i, p in enumerate(pts):
            t = (pts[(i + 1) % n] - pts[i - 1]) if closed else (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)])
            t.normalize(); s = up.cross(t)
            if s.length < 1e-4: s = Vector((1, 0, 0))
            s.normalize(); u = t.cross(s).normalized()
            hw, ht = width / 2, thick / 2
            secs.append([p - s * hw - u * ht, p + s * hw - u * ht, p + s * hw + u * ht, p - s * hw + u * ht])
        rng = range(n) if closed else range(n - 1)
        for i in rng:
            a, b = secs[i], secs[(i + 1) % n]; v0, v1 = prevL[i], prevL[(i + 1) % n] if (i + 1) < n else L
            for k in range(4):
                k2 = (k + 1) % 4
                mid = (pts[i] + pts[(i + 1) % n]) / 2
                self.face([a[k], a[k2], b[k2], b[k]], mat, color, [(k * width / 4, v0), (k2 * width / 4, v0), (k2 * width / 4, v1), (k * width / 4, v1)], away=mid)
        if not closed:
            self.face(list(reversed(secs[0])), mat, color, away=pts[1]); self.face(secs[-1], mat, color, away=pts[-2])

    @staticmethod
    def _curl(pts, r, up):
        """add a small upward spiral curl to both ends (a strip of written text lifting off the page)"""
        def end(p0, p1):
            t = (p0 - p1).normalized(); out = []
            for k in range(1, 6):
                a = k / 5 * math.pi * 1.1
                out.append(p0 + t * math.sin(a) * r + up * (1 - math.cos(a)) * r)
            return out
        return list(reversed(end(pts[0], pts[1]))) + pts + end(pts[-1], pts[-2])

    def tube(self, path, radius, mat, color, sides=5):
        self.new_part()
        pts = [Vector(p) for p in path]; n = len(pts); rings = []
        for i, p in enumerate(pts):
            t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); s = Vector((0, 0, 1)).cross(t)
            if s.length < 1e-3: s = Vector((1, 0, 0))
            s.normalize(); u = t.cross(s).normalized()
            rr = radius * (1 - .6 * i / max(1, n - 1))
            rings.append([p + (s * math.cos(2 * math.pi * k / sides) + u * math.sin(2 * math.pi * k / sides)) * rr for k in range(sides)])
        for i in range(n - 1):
            for k in range(sides):
                k2 = (k + 1) % sides
                self.face([rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]], mat, color, away=(pts[i] + pts[i + 1]) / 2)

    def blob(self, c, r, mat, color, sub=1, squash=1.):
        """a rounded lump (an icosphere): tree crowns, hedges, hanging gardens, cloud of blossom"""
        self.new_part()
        tmp = bmesh.new(); bmesh.ops.create_icosphere(tmp, subdivisions=sub, radius=r)
        for f in tmp.faces:
            pts = [Vector((v.co.x + c[0], v.co.y + c[1], v.co.z * squash + c[2])) for v in f.verts]
            self.face(pts, mat, color, smooth=True)   # (C1c) shaded round, not faceted
        tmp.free()

    def box(self, c, size, mat, color):
        self.new_part()
        x, y, z = c; w, d, h = size
        P = [Vector((x + sx * w / 2, y + sy * d / 2, z + sz * h)) for sz in (0, 1) for sy in (-1, 1) for sx in (-1, 1)]
        for q in [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]:
            self.face([P[i] for i in q], mat, color, away=(x, y, z + h / 2))

    # ---------------------------------------------------------------- paint
    def paint(self, key, top=None, bottom=None, z0=0., z1=10., ao=.6, jit=True):
        """a colour function: the palette colour with a soft top-light (top 12% lighter, warm) and cooler violet toward the
        bottom, occlusion (shadow ink) in the bottom `ao` metres, and a per-call jitter"""
        base = PAL.get(key, key)
        bc = lin(base); hl = lin(top) if top else [min(1, x * 1.18) for x in bc]
        lo = lin(bottom) if bottom else srgb_mix(bc, lin(PAL['violet']), .22)
        ink = lin(PAL['ink']); k = jitter([1, 1, 1], self.rnd) if jit else [1, 1, 1]
        def f(p):
            t = max(0., min(1., (p.z - z0) / max(.01, z1 - z0)))
            c = srgb_mix(lo, bc, min(1, t * 1.6)) if t < .62 else srgb_mix(bc, hl, (t - .62) / .38)
            if ao > 0 and not REAL_AO and p.z - z0 < ao: c = srgb_mix(c, ink, .45 * (1 - (p.z - z0) / ao))   # (C1c: off; real occlusion is baked)
            return [c[i] * k[i] for i in range(3)]
        return f

    def flat(self, key, mul=1.):
        c = lin(PAL.get(key, key)); return [x * mul for x in c]

    # ---------------------------------------------------------------- modifiers (C1c)
    def modified(self, build, mods):
        """build a part into a Geo of its own, give it Blender's own modifiers ([(type, {setting: value})], e.g. SUBSURF,
        BEVEL, SIMPLE_DEFORM, LATTICE), evaluate them, and add the result to this Geo with its colours, UVs and slots"""
        sub = Geo(seed=self.rnd.randint(0, 1 << 30)); sub.remap = self.remap; build(sub)
        me = bpy.data.meshes.new('mod-tmp'); sub.bm.normal_update(); sub.bm.to_mesh(me); sub.bm.free()
        ob = bpy.data.objects.new('mod-tmp', me); bpy.context.scene.collection.objects.link(ob)
        for t, kw in mods:
            m = ob.modifiers.new(t.lower(), t)
            for k, v in kw.items(): setattr(m, k, v)
        dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        bm2 = bmesh.new(); bm2.from_mesh(me2)
        col = bm2.loops.layers.float_color.get('Col'); uv = bm2.loops.layers.uv.get('UVMap')
        self.new_part()
        for f in bm2.faces:
            vs = [self.vert(v.co.copy()) for v in f.verts]
            if len(set(vs)) < 3: continue
            try: nf = self.bm.faces.new(vs)
            except ValueError: continue
            nf.material_index = f.material_index; nf.smooth = f.smooth
            for l, l2 in zip(nf.loops, f.loops):
                l[self.col] = tuple(l2[col]) if col else (1, 1, 1, 1)
                if uv: l[self.uv].uv = l2[uv].uv
        n = len(bm2.faces); bm2.free()
        bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); bpy.data.meshes.remove(me2)
        return n

    # ---------------------------------------------------------------- occlusion (C1c)
    def bake_ao(self, dist=3., rays=20, strength=.62, skip=('city_window', 'city_light', 'city_lumen', 'city_water', 'city_mist', 'city_glass'), seed=5):
        """real ambient occlusion baked into the vertex colours (not a height gradient): from each vertex, `rays` rays over the
        hemisphere round its normal (cosine-weighted, the same directions for every vertex) against the whole variant; a hit
        nearer than `dist` occludes by how near it is. The colour goes toward shadow ink by `strength` x occlusion (the bible:
        occlusion in shadow ink at 40-70%). Emissive and see-through slots are skipped."""
        from mathutils.bvhtree import BVHTree
        bm = self.bm; bm.normal_update(); bm.verts.ensure_lookup_table()
        tree = BVHTree.FromBMesh(bm)
        rnd = random.Random(seed); dirs = []
        for i in range(rays):
            u, v = (i + .5) / rays, rnd.random()
            r, a = math.sqrt(u), 2 * math.pi * (v + i * .618)
            dirs.append((r * math.cos(a), r * math.sin(a), math.sqrt(max(0., 1 - u))))
        ink = lin(PAL['ink']); skipi = {MI[m] for m in skip if m in MI}
        need = set()
        for f in bm.faces:
            if f.material_index not in skipi:
                for v in f.verts: need.add(v.index)
        occ = {}
        for vi in need:
            v = bm.verts[vi]; n = v.normal
            if n.length < .5: occ[vi] = 0.; continue
            t1 = n.orthogonal().normalized(); t2 = n.cross(t1)
            o = v.co + n * .04; s = 0.
            for dx, dy, dz in dirs:
                d = t1 * dx + t2 * dy + n * dz
                hit = tree.ray_cast(o, d, dist)
                if hit[0] is not None: s += 1 - hit[3] / dist
            occ[vi] = s / rays
        for f in bm.faces:
            if f.material_index in skipi: continue
            for l in f.loops:
                k = min(1., occ.get(l.vert.index, 0.) * 1.6) * strength
                c = l[self.col]
                l[self.col] = (c[0] + (ink[0] - c[0]) * k, c[1] + (ink[1] - c[1]) * k, c[2] + (ink[2] - c[2]) * k, c[3])
        self.baked = True
        return sum(occ.values()) / max(1, len(occ))

    # ---------------------------------------------------------------- finish
    def object(self, name, coll):
        me = bpy.data.meshes.new(name); self.bm.normal_update(); self.bm.to_mesh(me); self.bm.free()
        for m in MATS: me.materials.append(bpy.data.materials[m])
        ob = bpy.data.objects.new(name, me); coll.objects.link(ob)
        me.color_attributes.active_color = me.color_attributes['Col']; me.color_attributes.render_color_index = 0; me.color_attributes.active_color_index = 0
        tris = sum(len(p.vertices) - 2 for p in me.polygons)
        return ob, tris


def bell_profile(r, h, flare=FLARE, swells=(), top=None):
    """a vertical with a bell flare over its bottom 12% (foot width flare x shaft), optional swells [(at, k)], top radius"""
    p = [(r * flare, 0), (r * (1 + (flare - 1) * .45), h * FLARE_SHARE * .35), (r * 1.04, h * FLARE_SHARE * .8), (r, h * FLARE_SHARE)]
    for at, k in swells:
        p += [(r, h * (at - .04)), (r * k, h * at), (r, h * (at + .04))]
    p.append((top if top is not None else r, h))
    return sorted(p, key=lambda q: q[1])


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for m in MATS:
        mat = bpy.data.materials.new(m); mat.diffuse_color = (*lin({'city_body': '#E2A89A', 'city_brass': '#C99A4E', 'city_leaf': '#466D58', 'city_window': '#FFBF66', 'city_light': '#14C4B4', 'city_stone': '#F3CDBA', 'city_alloy': '#C8AE8E', 'city_weft': '#D98A6A', 'city_glass': '#5B6E8A', 'city_lumen': '#FFBF66', 'city_rock': '#A9788A', 'city_pave': '#D2BC9A', 'city_water': '#EAF2F4', 'city_mist': '#F4EEF0'}[m]), 1)
    return bpy.context.scene.collection


def export(family, coll, out_dir, report):
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, f'city-{family}.glb')
    for o in bpy.context.scene.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_materials='EXPORT', export_texcoords=True, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False,
                              export_draco_mesh_compression_enable=False)
    size = os.path.getsize(path)
    for name, r in report.items(): print(f'[city] {name:22s} {r["tris"]:6d} tris  {r["size"][0]:6.1f} x {r["size"][1]:6.1f} x {r["size"][2]:6.1f} m')
    print(f'[city] wrote {path} ({size / 1024:.0f} KB)')
    return path, size


def run(family, variants, remap=None):
    """build each variant (fn(geo, variant) -> None) into `city-<family>-<v>` and export public/city/city-<family>.glb"""
    out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'city')
    coll = setup(); report = {}
    for i, (v, fn) in enumerate(variants.items()):
        g = Geo(seed=sum(map(ord, family + v)) * 7919)
        if remap: g.remap = remap
        fn(g)
        if REAL_AO and not getattr(g, 'baked', False): print(f'[city] {family}-{v} ao', round(g.bake_ao(dist=2.5, rays=16), 3))
        ob, tris = g.object(f'city-{family}-{v}', coll)
        d = ob.dimensions; report[ob.name] = {'tris': tris, 'size': [d.x, d.y, d.z]}
        # the origin is the ground centre by construction: check that nothing was built off it by much
        bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        cx = (min(p.x for p in bb) + max(p.x for p in bb)) / 2; cy = (min(p.y for p in bb) + max(p.y for p in bb)) / 2
        report[ob.name]['centre_off'] = round(math.hypot(cx, cy), 2)
    path, size = export(family, coll, out, report)
    return report
