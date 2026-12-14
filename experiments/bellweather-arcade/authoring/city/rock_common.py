"""The isle rock family's shared builder (task C1c): what a floating district stands on, made the way procedural modelling
makes rock well: a volume (a tapering body and hanging keels) unified by a voxel remesh, displaced by noise into stratified
ledges, vertical fluting and lumps, decimated to its budget, then painted in vertex colour (warm rose at the top falling to
dusk violet below, each stratum a little lighter or darker, a thin pale glyph line along each stratum's top, ledge tops
lighter, undersides cooler) and given real ambient occlusion (Geo.bake_ao).

On top of the rock: a saidstone retaining wall that flares at its foot like a bell, a cream coping, the top paved in the
court's own stone with planted beds and trees along the rim, hanging gardens spilling over the lip, roots down the rock, two
or three long cloth hangings, one or two thin falls of water with a mist where they end. Original design (bible section 2:
"isle rock: violet-to-rose strata, overhangs, hanging roots, glyph-veined layers").

Space: Blender Z up; the origin is the top's centre (the walking top at z = 0); the wall goes down to -wall, the rock below
it to -(wall + depth)."""
import math, random
import bpy, bmesh
from mathutils import Vector, noise
from city_common import lin, srgb_mix, PAL, MI

SEG = 48
# the isles keep inside the phone budget's 8 materials: the openings' ink frames and the small brass (spouts, cloth rods)
# fold into saidstone
ISLE_REMAP = {'city_body': 'city_stone', 'city_brass': 'city_stone'}


def lobed(R, lobes, phase, k=.09, sx=1., sy=1.):
    """the top's outline: radius as a function of angle (a soft lobed oval)"""
    return lambda a: R * (1 + k * math.sin(lobes * a + phase) + .035 * math.sin(5 * a + 2 * phase) + .015 * math.sin(9 * a + phase)) * \
        (1 / math.sqrt((math.cos(a) / sx) ** 2 + (math.sin(a) / sy) ** 2))


def _lathe_volume(bm, rad, levels, seg=SEG, centre_fn=None, scale=1.):
    """a closed volume: rings at levels [(radius factor, z)], top cap, tip at the last level (factor ~0)"""
    rings = []
    for f, z in levels:
        cx, cy = centre_fn(z) if centre_fn else (0., 0.)
        rings.append([bm.verts.new((cx + math.cos(2 * math.pi * i / seg) * rad(2 * math.pi * i / seg) * f * scale,
                                    cy + math.sin(2 * math.pi * i / seg) * rad(2 * math.pi * i / seg) * f * scale, z)) for i in range(seg)])
    for k in range(len(rings) - 1):
        for i in range(seg):
            bm.faces.new([rings[k][i], rings[k + 1][i], rings[k + 1][(i + 1) % seg], rings[k][(i + 1) % seg]])
    bm.faces.new(list(rings[0]))
    tip = bm.verts.new(Vector(rings[-1][0].co).lerp(rings[-1][seg // 2].co, .5))
    for i in range(seg):
        bm.faces.new([rings[-1][(i + 1) % seg], rings[-1][i], tip])


def rock_mesh(rad, R, top_z, depth, keels, seed, voxel, tris, strata=2.2):
    """the rock: body plus keels, voxel-remeshed, displaced, decimated. Returns (verts, faces, normals) in Blender space."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    drift = (rnd.uniform(-.12, .12) * R, rnd.uniform(-.12, .12) * R)
    cf = lambda z: (drift[0] * max(0., (top_z - z) / depth) ** 1.5, drift[1] * max(0., (top_z - z) / depth) ** 1.5)
    # a cliff for its first third (the targets' isles: sheer stratified walls of rock), then tapering into keels
    prof = [(1.0, top_z + .4), (.99, top_z - depth * .12), (.95, top_z - depth * .25), (.83, top_z - depth * .4), (.62, top_z - depth * .55),
            (.38, top_z - depth * .72), (.16, top_z - depth * .88), (.02, top_z - depth)]
    _lathe_volume(bm, rad, prof, centre_fn=cf)
    for k in range(keels):
        a = rnd.uniform(0, 2 * math.pi); d = rnd.uniform(.35, .6) * R; rk = rnd.uniform(.22, .34) * R
        z0 = top_z - depth * rnd.uniform(.12, .3); L = depth * rnd.uniform(.45, .85)
        ox, oy = math.cos(a) * d, math.sin(a) * d
        kp = [(1.0, z0), (.8, z0 - L * .3), (.5, z0 - L * .6), (.18, z0 - L * .88), (.02, z0 - L)]
        _lathe_volume(bm, lambda _a, rk=rk: rk * (1 + .12 * math.sin(3 * _a + k)), kp, seg=20,
                      centre_fn=lambda z, ox=ox, oy=oy, z0=z0, L=L: (ox * (1 + .25 * (z0 - z) / L), oy * (1 + .25 * (z0 - z) / L)))
    me = bpy.data.meshes.new('rock-tmp'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('rock-tmp', me); bpy.context.scene.collection.objects.link(ob)
    rm = ob.modifiers.new('remesh', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel; rm.use_smooth_shade = True
    dg = bpy.context.evaluated_depsgraph_get()
    me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear(); ob.data = me2
    # displacement: lumps, vertical fluting and stratified ledges (each stratum juts at its top and tucks under at its
    # foot, so the rock reads as layered pages); the top rim is held so the wall's foot sits on it
    me2.calc_loop_triangles() if hasattr(me2, 'calc_loop_triangles') else None
    off = Vector((seed * 1.7, seed * .3, seed * 2.9))
    for v in me2.vertices:
        p = v.co; n = v.normal
        zt = max(0., min(1., (top_z - p.z) / depth))
        hold = min(1., (top_z - p.z) / 1.6) if p.z < top_z else 0.
        lump = noise.fractal(p * (1.6 / R) + off, 1., 2., 4) * R * .07
        # vertical columns and cracks (noise stretched up the rock), deeper lower down
        flute = noise.noise(Vector((p.x * .3, p.y * .3, p.z * .02)) + off) * (1.0 + 1.8 * zt) * (R / 20) ** .5
        # strata: each course of rock steps out at its top and is undercut at its foot (pages stacked a little unevenly)
        warp = noise.noise(p * .04 + off) * strata * .6
        f = ((p.z + warp) / strata) % 1.
        sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0., min(1., (x - a) / (b - a))))
        step = 1.2 * sm(.1, .85, f) ** 2 - .4 if f <= .85 else .8 - 1.2 * sm(.85, 1., f)   # out at a course's top, a rounded shelf, undercut below
        ledge = step * R * .03 * (1 - .5 * zt)
        side = Vector((n.x, n.y, 0.)); side = side.normalized() if side.length > 1e-3 else Vector()
        hz = 1 - min(1., abs(n.z) * 1.1)
        v.co = p + (n * (lump + flute) + side * ledge * hz) * hold
    ob.data = me2
    dm = ob.modifiers.new('decimate', 'DECIMATE'); dm.decimate_type = 'COLLAPSE'
    dm.ratio = min(1., tris / max(1, sum(len(p.vertices) - 2 for p in me2.polygons)))   # triangles, not quads
    dg = bpy.context.evaluated_depsgraph_get()
    me3 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    verts = [Vector(v.co) for v in me3.vertices]; normals = [Vector(v.normal) for v in me3.vertices]
    faces = [list(p.vertices) for p in me3.polygons]
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); bpy.data.meshes.remove(me2); bpy.data.meshes.remove(me3)
    return verts, faces, normals


def rock_colour(top_z, depth, strata, seed):
    """the rock's paint at a point with its normal: rose at the top, mauve, dusk violet below; strata alternating; a pale
    glyph line along each stratum's top; ledge tops lighter and warmer (a little moss near the top), undersides cooler"""
    # (lighter than C1's rock: the light and the baked occlusion do the darkening; the targets' rock is warm tan-rose in the
    # light and mauve-violet only in its shade)
    warm, mid, cool = lin('#E2B49C'), lin('#C0928E'), lin('#8A7099')
    cream, moss, ink = lin(PAL['cream']), lin(PAL['leaf']), lin(PAL['ink'])
    off = Vector((seed * .7, seed * 1.3, 0))
    def f(p, n):
        t = max(0., min(1., (top_z - p.z) / depth))
        c = srgb_mix(warm, mid, t / .4) if t < .4 else srgb_mix(mid, cool, min(1, (t - .4) / .55))
        warp = noise.noise(p * .05 + off) * strata * .8
        band = math.floor((p.z + warp) / strata); fr = ((p.z + warp) / strata) % 1.
        k = 1 + .12 * (1 if band % 2 else -1) + .06 * noise.noise(Vector((p.x * .08, p.y * .08, band * 3.1)))
        c = [x * k for x in c]
        if fr > .88: c = srgb_mix(c, cream, .35 * (1 - .6 * t))              # the glyph line along the stratum's top
        if n.z > .35: c = srgb_mix([x * 1.14 for x in c], moss, .22 * max(0, 1 - t * 2.2) * (n.z - .35) / .65)
        elif n.z < -.3: c = srgb_mix(c, cool, .3 * (-n.z - .3))
        return [max(0., min(1., x)) for x in c]
    return f


def wall(g, rad, W, col_key='stone'):
    """the retaining wall (saidstone, coursed) from the top down to -W, flaring at its foot like a bell; a cream coping"""
    g.new_part()
    prof = [(1.0, 0.), (1.0, -W * .55), (1.008, -W * .72), (1.03, -W * .85), (1.07, -W * .94), (1.13, -W)]
    base = lin(PAL[col_key]); lit = lin(PAL['stone_lit']); shade = srgb_mix(base, lin(PAL['stone_shade']), .45)
    def col(p):
        t = max(0., min(1., -p.z / W))
        return srgb_mix(lit, base, t / .5) if t < .5 else srgb_mix(base, shade, (t - .5) / .5)
    rings = []
    for f, z in prof:
        rings.append([Vector((math.cos(2 * math.pi * i / SEG) * rad(2 * math.pi * i / SEG) * f, math.sin(2 * math.pi * i / SEG) * rad(2 * math.pi * i / SEG) * f, z)) for i in range(SEG + 1)])
    circ = [0.]
    for i in range(SEG): circ.append(circ[-1] + (rings[0][i + 1] - rings[0][i]).length)
    for k in range(len(rings) - 1):
        for i in range(SEG):
            q = [rings[k][i], rings[k][i + 1], rings[k + 1][i + 1], rings[k + 1][i]]
            g.face(q, 'city_stone', col, [(circ[i], prof[k][1]), (circ[i + 1], prof[k][1]), (circ[i + 1], prof[k + 1][1]), (circ[i], prof[k + 1][1])], smooth=True, away=(0, 0, q[0].z))
    # rooms dug into the wall: round-topped openings (the open vowel), most of them dark, a few lit gold
    rnd = random.Random(int(W * 100 + rad(0) * 10))
    for i in range(int(circ[-1] / 11)):
        a = rnd.uniform(0, 2 * math.pi); r = rad(a) * 1.0; zc = -W * rnd.uniform(.3, .5)
        k = rnd.choice([.12, .12, .2, 1.])
        g.oval_framed(Vector((math.cos(a) * r, math.sin(a) * r, zc)), (math.cos(a), math.sin(a), 0), 1.1, 1.8, glass_col=[k, k * .96, k * .88])
    # the coping: a cream band proud of the wall, its top a little rounded
    g.new_part()
    cp = [(1.0, -.25), (1.03, -.2), (1.035, .1), (1.02, .42), (.985, .5), (.96, .45)]
    cr = lin(PAL['cream'])
    rings = [[Vector((math.cos(2 * math.pi * i / SEG) * rad(2 * math.pi * i / SEG) * f, math.sin(2 * math.pi * i / SEG) * rad(2 * math.pi * i / SEG) * f, z)) for i in range(SEG + 1)] for f, z in cp]
    for k in range(len(rings) - 1):
        for i in range(SEG):
            q = [rings[k][i], rings[k][i + 1], rings[k + 1][i + 1], rings[k + 1][i]]
            g.face(q, 'city_stone', cr, [(circ[i], k * .2), (circ[i + 1], k * .2), (circ[i + 1], k * .2 + .2), (circ[i], k * .2 + .2)], smooth=True, away=(0, 0, -2))


def top(g, rad, R, trees, rnd, bed_share=.55):
    """the top: paved in the court's own stone (city_pave, metre UVs), a planted bed along part of the rim with shrubs, trees"""
    g.new_part()
    pave = lin(PAL['pave'])
    c = Vector((0, 0, .02))
    for i in range(SEG):
        a0, a1 = 2 * math.pi * i / SEG, 2 * math.pi * (i + 1) / SEG
        p0 = Vector((math.cos(a0) * rad(a0) * .97, math.sin(a0) * rad(a0) * .97, .02)); p1 = Vector((math.cos(a1) * rad(a1) * .97, math.sin(a1) * rad(a1) * .97, .02))
        g.face([c, p0, p1], 'city_pave', pave, [(c.x, c.y), (p0.x, p0.y), (p1.x, p1.y)], away=(0, 0, -1))
    # beds: sectors of the rim
    leaf, teal, soil = lin(PAL['leaf']), lin(PAL['leaf_teal']), lin('#6B5048')
    start = rnd.uniform(0, 2 * math.pi); n = int(SEG * bed_share)
    g.new_part()
    for j in range(n):
        a0 = start + 2 * math.pi * j / SEG; a1 = a0 + 2 * math.pi / SEG
        q = [Vector((math.cos(a) * rad(a) * f, math.sin(a) * rad(a) * f, .32)) for a, f in ((a0, .84), (a1, .84), (a1, .965), (a0, .965))]
        g.face(q, 'city_leaf', soil, away=(0, 0, -1))
        if j % 2 == 0:
            a = a0 + rnd.uniform(0, .1); r = rad(a) * .9
            g.blob(Vector((math.cos(a) * r, math.sin(a) * r, .55)), rnd.uniform(.6, 1.0), 'city_leaf', srgb_mix(leaf, teal, rnd.random() * .5), 0, .8)
    # trees: on the beds, a trunk and a crown of two or three lumps (one of the isles' trees is in blossom)
    for t in range(trees):
        a = start + 2 * math.pi * (n / SEG) * (t + .5) / trees; r = rad(a) * .88
        p = Vector((math.cos(a) * r, math.sin(a) * r, .3)); h = rnd.uniform(3.2, 5.0)
        g.tube([p, p + Vector((rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), h * .55)), p + Vector((0, 0, h))], .28, 'city_rock', lin('#6B4A52'), 5)
        crown = lin(PAL['blossom']) if (t == 0 and rnd.random() < .4) else srgb_mix(leaf, teal, rnd.random() * .6)
        for k in range(3):
            q = p + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), h + rnd.uniform(-.4, .6)))
            g.blob(q, rnd.uniform(1.4, 2.1), 'city_leaf', [x * rnd.uniform(.9, 1.1) for x in crown], 1, .78)


def lip(g, rad, W, R, depth, rnd, gardens, roots, cloths, falls, cloth_cols, z0=0.):
    """what hangs from the lip: hanging gardens spilling over the coping and down the wall, roots down the rock, long
    cloth hangings, thin falls of water ending in mist. `z0`: where the lip is (0 for an isle's own top; below the ground
    slab for an underside, so nothing pokes up through the court)"""
    leaf, teal, bl = lin(PAL['leaf']), lin(PAL['leaf_teal']), lin(PAL['blossom'])
    used = []
    def free_angle(gap):
        for _ in range(40):
            a = rnd.uniform(0, 2 * math.pi)
            if all(abs((a - b + math.pi) % (2 * math.pi) - math.pi) > gap for b in used): used.append(a); return a
        a = rnd.uniform(0, 2 * math.pi); used.append(a); return a
    # cloth first (the widest gaps), then the falls, then gardens
    for i in range(cloths):
        a = free_angle(.5); r = rad(a) * 1.045; out = Vector((math.cos(a), math.sin(a), 0)); side = Vector((-out.y, out.x, 0))
        L = W + depth * rnd.uniform(.3, .55); w = rnd.uniform(2.6, 4.0) * (R / 20) ** .3
        p0 = Vector((math.cos(a) * r, math.sin(a) * r, .2 + z0))
        pts = []
        for k in range(10):
            t = k / 9; z = z0 - L * t
            fl = rad(a) * (1.13 if z < -W else 1.045 + (.085 * max(0, (-z - W * .55) / (W * .45))))
            pts.append(Vector((math.cos(a) * fl, math.sin(a) * fl, z)) + out * (.25 + .6 * t * t) + side * math.sin(t * 2.4 + i) * .35)
        col = cloth_cols[i % len(cloth_cols)]
        g.ribbon(pts, w, .05, 'city_weft', (lambda p, c=lin(col), L=L: srgb_mix(c, [x * .72 for x in c], max(0., -p.z / L) * .6)), up=out)
        g.tube([p0 - side * (w * .6) + out * .2, p0 + side * (w * .6) + out * .2], .09, 'city_brass', lin(PAL['brass']), 5)
    for i in range(falls):
        a = free_angle(.35); r = rad(a) * 1.01; out = Vector((math.cos(a), math.sin(a), 0))
        z0 = -W * rnd.uniform(.35, .6); L = (W + depth) * rnd.uniform(.9, 1.25) + z0; w = rnd.uniform(.9, 1.5) * (R / 20) ** .4
        p0 = Vector((math.cos(a) * r, math.sin(a) * r, z0))
        pts = [p0 + out * (.3 + 1.6 * math.sqrt(t) + 1.4 * t) + Vector((0, 0, -L * t)) for t in [k / 14 for k in range(15)]]
        # its colour carries how much of it is still falling (the runtime reads it as alpha): thinning out toward the end
        g.ribbon(pts, w, .04, 'city_water', (lambda p, z0=z0, L=L: [max(0., 1 - max(0., (z0 - p.z) / L) ** 1.6)] * 3), up=out)
        # its spout: a small brass lip
        g.tube([p0 - Vector((-out.y, out.x, 0)) * w * .7 + out * .1, p0 + Vector((-out.y, out.x, 0)) * w * .7 + out * .1], .14, 'city_brass', lin(PAL['brass']), 5)
        # the mist where it ends: three crossed soft quads (uv 0..1: the runtime fades them round)
        e = pts[-1]; s = 4.5 + w * 2.5
        g.new_part()
        for k in range(3):
            ang = k * math.pi / 3; d = Vector((math.cos(ang), math.sin(ang), 0)) * s
            q = [e - d + Vector((0, 0, -s * .6)), e + d + Vector((0, 0, -s * .6)), e + d + Vector((0, 0, s * .6)), e - d + Vector((0, 0, s * .6))]
            g.face(q, 'city_mist', [1, 1, 1], [(0, 0), (1, 0), (1, 1), (0, 1)])
    for i in range(gardens):
        a = free_angle(.12); n = rnd.randint(2, 5)
        g.new_part()
        for j in range(min(n, 4)):
            z = .3 + z0 - (j + (1.6 if z0 < 0 else 0)) * 1.5 * rnd.uniform(.8, 1.2)
            if z < z0 - max(W, 3.) * .9: break
            fl = 1.05 + .02 * j
            p = Vector((math.cos(a) * rad(a) * fl, math.sin(a) * rad(a) * fl, z)) + Vector((-math.sin(a), math.cos(a), 0)) * rnd.uniform(-.5, .5)
            c = bl if rnd.random() < .12 else srgb_mix(leaf, teal, rnd.random() * .6)
            g.blob(p, rnd.uniform(1.0, 1.6) * (1 - j * .12), 'city_leaf', [x * rnd.uniform(.85, 1.08) for x in c], 1, 1.3)
    for i in range(roots):
        a = rnd.uniform(0, 2 * math.pi); r = rad(a) * 1.08; z = -W - .2
        L = rnd.uniform(4, 11) * (R / 20) ** .5; p0 = Vector((math.cos(a) * r, math.sin(a) * r, z)); o = Vector((math.cos(a), math.sin(a), 0))
        g.tube([p0, p0 + o * .5 + Vector((0, 0, -L * .45)), p0 + o * .2 + Vector((rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), -L))], .2, 'city_rock', lin('#5C4250'), 4)


def isle(g, R, lobes, phase, W, depth, keels, trees, gardens, roots, cloths, falls, voxel, tris, sx=1., sy=1., has_top=True,
         strata=2.2, cloth_cols=('cloth_rose', 'violet', 'cloth_coral'), lod=False):
    if lod:   # the far and lower-tier copy: the same shape, a third of the rock's faces, half the gardens and roots
        tris, gardens, roots, trees = int(tris * .35), gardens // 2, roots // 2, max(1, trees // 2)
    """one isle: wall, rock under it, top, lip. Returns nothing; the AO bake is the caller's last step."""
    rad = lobed(R, lobes, phase, sx=sx, sy=sy)
    rnd = random.Random(int(R * 100 + lobes * 7 + phase * 1000))
    if W > 0: wall(g, rad, W)
    top_z = -W if W > 0 else 0.
    verts, faces, normals = rock_mesh(lambda a: rad(a) * (1.1 if W > 0 else 1.0), R, top_z, depth, keels, int(phase * 1000 + R), voxel, tris, strata)
    colf = rock_colour(top_z, depth, strata, int(R))
    cols = [colf(v, n) for v, n in zip(verts, normals)]
    cmap = {(round(v.x, 4), round(v.y, 4), round(v.z, 4)): c for v, c in zip(verts, cols)}
    g.new_part()
    for f in faces:
        pts = [verts[i] for i in f]
        uvs = [((math.atan2(p.y, p.x) + math.pi) * R, p.z) for p in pts]
        # keep the seam of the angle from wrapping a face round the whole isle
        us = [u for u, _ in uvs]
        if max(us) - min(us) > math.pi * R: uvs = [((u if u > math.pi * R else u + 2 * math.pi * R), v) for u, v in uvs]
        fc = g.face(pts, 'city_rock', lambda p: cmap.get((round(p.x, 4), round(p.y, 4), round(p.z, 4)), [.5, .4, .5]), uvs, smooth=True)
    if has_top: top(g, rad, R, trees, rnd)
    lip(g, rad, W if W > 0 else 1.2, R, depth, rnd, gardens, roots, cloths, falls, [PAL.get(c, c) for c in cloth_cols], 0. if has_top else -2.2)
    return rad
