"""The year-4000 kit, first slice (task P1-K), built from parameters with bpy (Blender 5.2.2, also runs as the `bpy` module).

Design target: the kit concept sheet of 10 Dec 2026 (`authoring/concepts/out/10-year4000-kit-chatgpt-20261210.jpg`): the
bell-flared street light with a floating teardrop of light, the ribbon bench, the oval door, the floating light-pane sign
with its ribbon bracket, the light-thread railing, the glyph-edged ribbon bridge, the bell with a teal lip, the kite and
the oval window. Sizes and shape rules from docs/WORLD-BIBLE.md sections 2 and 3:
  - every vertical ends in a concave bell flare 1.4-1.8x its width over its bottom 12% (FLARE below);
  - every horizontal run is a flat ribbon about 1/8 as thick as it is wide, curling at its ends;
  - openings are ovals, taller than wide, 1:1.6.
Original designs: nothing here is modelled on a real product, a culture's ornament or a show.

One object per piece (and a `<piece>_lod1` at about a third of its triangles), real-world size in metres, Z up, front toward
-Y (which is +Z in the GLB), origin at the piece's foot (ground centre) unless the piece says otherwise. Material slots,
one per bible material family, shared by every piece (the game shares them too):
    kit_bellbrass  #C99A4E   bells, posts, frames, brackets, rails
    kit_saidstone  #F3CDBA   the bridge
    kit_alloy      #C8AE8E   bench, door leaves (grown alloy: pale bronze-grey; mixed from the palette, see ALLOY)
    kit_weft       #D98A6A   the kite's cloth and tail
    kit_hardlight  #14C4B4   live things: seams, threads, the kite's ribs, the sign's pane edge (emissive in the game)
    kit_lumen      #FFBF66   the warm core: the lamp's teardrop, a bell's mouth (emissive in the game)
    kit_glass      #F4EAD6   the window's lantern glass (a painted interior in the game)
    kit_signface   #0E2A2E   the sign pane's faces (UV 0-1: the game writes the live text on it)
    kit_glyphline  #8FF0DC   the bridge's crawling glyph edge (UV u along the length in metres, v 0-1 across)
    kit_lightdeck  #14C4B4   a hard-light bridge's deck: a sheet of live light (translucent in the game; UV in metres)
    kit_lattice    #5E9C96   dim lattice where a said thing frays (the light bridge's far end; flickers in the game)
UVs (one map, `UVMap`) are in metres for the tileables (512 px per metre on a 512 tileable repeated once a metre): round
things have U around (m) and V along their length or profile (m); flat ribbons U across and V along. Faces of the sign
pane and the window glass are 0-1. A face attribute `part` names the part (PARTS) for any later paint-over.

Run (cloud venv):   /tmp/claude-0/P1T/venv/bin/python tools/assets/build_kit.py -- --glb public/props/kit/kit.glb [--blend OUT.blend] [--json OUT.json]
Run (Blender):      blender -b -P tools/assets/build_kit.py -- --glb ...
Prints each piece's triangles (LOD0, LOD1), size, and the measured flares, ribbon ratios and oval ratios.
"""
import argparse, json, math, sys
import bpy, bmesh
from mathutils import Vector, Matrix

FLARE = 1.7            # bell flare: foot width / shaft width (bible: 1.4-1.8)
FLARE_SHARE = .12      # over the bottom 12% of the height
RIBBON = 1 / 8         # ribbon thickness / width
OVAL = 1.6             # oval openings: height / width
ALLOY = '#C8AE8E'      # grown alloy: 45% bellbrass mid #C99A4E + 55% cream porcelain #F4EAD6, greyed (not a palette entry)
MATS = {
    'kit_bellbrass': '#C99A4E', 'kit_saidstone': '#F3CDBA', 'kit_alloy': ALLOY, 'kit_weft': '#D98A6A',
    'kit_hardlight': '#14C4B4', 'kit_lumen': '#FFBF66', 'kit_glass': '#F4EAD6', 'kit_signface': '#0E2A2E',
    'kit_glyphline': '#8FF0DC', 'kit_lightdeck': '#14C4B4', 'kit_lattice': '#5E9C96',
}
MI = {k: i for i, k in enumerate(MATS)}
PARTS = {1: 'shaft', 2: 'foot', 3: 'crook', 4: 'light', 5: 'seat', 6: 'leg', 7: 'frame', 8: 'leaf', 9: 'seam', 10: 'plate',
         11: 'bracket', 12: 'pane', 13: 'post', 14: 'rail', 15: 'thread', 16: 'deck', 17: 'glyphs', 18: 'bell', 19: 'mouth',
         20: 'lip', 21: 'sail', 22: 'rib', 23: 'tail', 24: 'glass', 25: 'hanger', 26: 'capital', 27: 'band', 28: 'arm',
         29: 'lattice', 30: 'hood'}
MEASURE = {}           # what each piece measured, for the report


def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


class B:
    """One piece's faces in a bmesh: a material index and a part per face, UVs laid out by the generators."""
    def __init__(self):
        self.bm = bmesh.new()
        self.part = self.bm.faces.layers.int.new('part')
        self.uv = self.bm.loops.layers.uv.new('UVMap')

    def face(self, vs, mat, part, uvs=None, smooth=True):
        f = self.bm.faces.new(vs); f.material_index = MI[mat]; f[self.part] = part; f.smooth = smooth
        if uvs:
            for loop, uv in zip(f.loops, uvs): loop[self.uv].uv = uv
        return f

    def verts(self, pts):
        return [self.bm.verts.new(p) for p in pts]


# ------------------------------------------------------------------ generators

def frames(path, up=Vector((0, 0, 1))):
    """Parallel-transport frames (tangent, normal, binormal) along a 3D path: no twist."""
    T = []
    for i in range(len(path)):
        a = path[max(i - 1, 0)]; b = path[min(i + 1, len(path) - 1)]
        T.append((b - a).normalized())
    n = T[0].cross(up)
    if n.length < 1e-4: n = T[0].cross(Vector((1, 0, 0)))
    n.normalize(); out = []
    for i, t in enumerate(T):
        if i:
            v = T[i - 1].cross(t)
            if v.length > 1e-6:
                ang = math.asin(max(-1, min(1, v.length)))
                if T[i - 1].dot(t) < 0: ang = math.pi - ang
                n = Matrix.Rotation(ang, 3, v.normalized()) @ n
            n = (n - t * n.dot(t)).normalized()
        out.append((t, n, t.cross(n)))
    return out


def arclen(path):
    s = [0.0]
    for a, b in zip(path, path[1:]): s.append(s[-1] + (b - a).length)
    return s


def sweep(b, path, radii, sides, mat, part, cap0=False, cap1=False, mats=None):
    """A round tube along `path` with a radius per point: U round it (m at the mean radius), V along it (m).
    `mats`: optional material per segment (to set a band apart)."""
    fr = frames(path); s = arclen(path)
    rings = []
    for p, r, (t, n, bn) in zip(path, radii, fr):
        rings.append(b.verts([p + (n * math.cos(2 * math.pi * k / sides) + bn * math.sin(2 * math.pi * k / sides)) * r for k in range(sides)]))
    rm = sum(radii) / len(radii)
    for i in range(len(rings) - 1):
        m = mats[i] if mats else mat
        for k in range(sides):
            j = (k + 1) % sides
            u0, u1 = 2 * math.pi * rm * k / sides, 2 * math.pi * rm * (k + 1) / sides
            b.face([rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]], m, part, [(u0, s[i]), (u1, s[i]), (u1, s[i + 1]), (u0, s[i + 1])])
    for flag, ring, rev in ((cap0, rings[0], True), (cap1, rings[-1], False)):
        if flag:
            vs = list(reversed(ring)) if rev else ring
            b.face(vs, mat, part, [(radii[0] * math.cos(2 * math.pi * k / sides), radii[0] * math.sin(2 * math.pi * k / sides)) for k in range(sides)][::(-1 if rev else 1)])
    return rings


def lathe(b, prof, seg, mat, part, centre=(0, 0, 0), mats=None, axis=None):
    """A surface of revolution of (r, z) points round +Z (or round `axis`, a 3x3 rotation of +Z): U round (m at the
    mean radius), V along the profile (m). `mats`: a material per profile segment."""
    c = Vector(centre); M = axis or Matrix.Identity(3)
    rings = []
    for r, z in prof:
        rings.append(b.verts([c + M @ Vector((max(r, 1e-4) * math.cos(2 * math.pi * k / seg), max(r, 1e-4) * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)]))
    s = [0.0]
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]): s.append(s[-1] + math.hypot(r1 - r0, z1 - z0))
    rm = max(sum(r for r, _ in prof) / len(prof), .01)
    for i in range(len(rings) - 1):
        m = mats[i] if mats else mat
        for k in range(seg):
            j = (k + 1) % seg
            u0, u1 = 2 * math.pi * rm * k / seg, 2 * math.pi * rm * (k + 1) / seg
            b.face([rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]], m, part, [(u0, s[i]), (u1, s[i]), (u1, s[i + 1]), (u0, s[i + 1])])
    return rings


def band(b, path, sides_v, width, thick, mat, part, smooth=False, mats=None):
    """A flat ribbon along `path`; `sides_v[i]` is the unit vector across the band at point i (its width direction).
    Cross-section: a rectangle width x thick. U across the band (m), V along it (m). Ends capped."""
    s = arclen(path); rings = []
    for i, p in enumerate(path):
        a = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        w = sides_v[i].normalized(); t = a.cross(w).normalized()
        hw, ht = w * width / 2, t * thick / 2
        rings.append(b.verts([p - hw + ht, p + hw + ht, p + hw - ht, p - hw - ht]))
    uk = [0.0, width, width + thick, 2 * width + thick, 2 * width + 2 * thick]
    for i in range(len(rings) - 1):
        m = mats[i] if mats else mat
        for k in range(4):
            j = (k + 1) % 4
            b.face([rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]], m, part,
                   [(uk[k], s[i]), (uk[k + 1], s[i]), (uk[k + 1], s[i + 1]), (uk[k], s[i + 1])], smooth=smooth)
    for ring, rev in ((rings[0], True), (rings[-1], False)):
        vs = list(reversed(ring)) if rev else ring
        b.face(vs, mat, part, [(0, 0), (width, 0), (width, thick), (0, thick)][::(-1 if rev else 1)], smooth=False)
    return rings


def slab(b, outline, y0, y1, mat_face, mat_side, part, uv01=False, back_mat=None):
    """An outline in the XZ plane (a list of (x, z), counter-clockwise seen from -Y) extruded from y0 (front) to y1.
    Face UVs: metres, or 0-1 over the outline's bounds with uv01."""
    xs = [p[0] for p in outline]; zs = [p[1] for p in outline]
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    def uv(x, z): return ((x - x0) / (x1 - x0), (z - z0) / (z1 - z0)) if uv01 else (x, z)
    fr = b.verts([Vector((x, y0, z)) for x, z in outline]); bk = b.verts([Vector((x, y1, z)) for x, z in outline])
    b.face(fr, mat_face, part, [uv(x, z) for x, z in outline], smooth=False)
    b.face(list(reversed(bk)), back_mat or mat_face, part, [uv(-x + x0 + x1, z) if uv01 else uv(x, z) for x, z in reversed(outline)], smooth=False)
    s = 0.0
    for i in range(len(outline)):
        j = (i + 1) % len(outline); L = math.hypot(outline[j][0] - outline[i][0], outline[j][1] - outline[i][1])
        b.face([fr[i], bk[i], bk[j], fr[j]], mat_side, part, [(s, 0), (s, y1 - y0), (s + L, y1 - y0), (s + L, 0)], smooth=False)
        s += L


def oval(w, h, n, cz=0.0, cx=0.0, e=2.0):
    """Points of an ellipse (superellipse exponent e) w x h, counter-clockwise from the right, seen from -Y (x right, z up)."""
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        out.append((cx + w / 2 * math.copysign(abs(c) ** (2 / e), c), cz + h / 2 * math.copysign(abs(s) ** (2 / e), s)))
    return out


def flare_profile(h, r, top_r=None, segs=6):
    """(z, radius) along a vertical: the concave bell flare over the bottom FLARE_SHARE of h (FLARE x the width at the
    foot), then the shaft (tapering to top_r)."""
    fh = FLARE_SHARE * h; out = [(0.0, r * FLARE + .006), (0.012, r * FLARE)]
    for k in range(1, segs + 1):
        t = k / segs; out.append((0.012 + (fh - .012) * t, r + (r * FLARE - r) * (1 - t) ** 2.4))
    return out


def scroll(c, r0, r1, turns, n, phi0, plane=('x', 'z'), at=None, sign=1):
    """A planar spiral (a curl) round centre c: radius r0 -> r1 over `turns` turns from angle phi0."""
    pts = []
    for k in range(n + 1):
        t = k / n; r = r0 + (r1 - r0) * t; a = phi0 + sign * 2 * math.pi * turns * t
        pts.append((c[0] + r * math.cos(a), c[1] + r * math.sin(a)))
    return pts


# ------------------------------------------------------------------ the pieces

def lamp(q):
    """1. Street light: a bellbrass post 3.2 m with a bell flare at its foot, a band at 1.7 m (no straight run over 2 m),
    a shepherd's-crook top ending in a curl; from the crook hangs a 30 cm teardrop of hard light (kit_lumen: the game
    draws it gold at the core and teal at the skin)."""
    b = B(); sides = 10 if q == 0 else 6; H = 3.2; r = .06
    prof = flare_profile(H, r, segs=6 if q == 0 else 2)
    shaft = [(z, rr) for z, rr in prof]
    for z, rr in ((1.62, r * .96), (1.66, r * 1.4), (1.74, r * 1.4), (1.78, r * .94), (2.6, r * .82)) if q == 0 else ((1.66, r * 1.35), (1.74, r * 1.35), (2.6, r * .82)):
        shaft.append((z, rr))
    path = [Vector((0, 0, z)) for z, _ in shaft]; radii = [rr for _, rr in shaft]
    # the crook: up and over toward +X (radius R), then a curl that turns in under itself
    R, z0, rt = .30, 2.6, r * .78
    n = 14 if q == 0 else 6
    for k in range(1, n + 1):
        a = math.pi * k / n
        path.append(Vector((R - R * math.cos(a), 0, z0 + .26 + R * math.sin(a) - .26 * (1 - k / n) ** 0 * 0)))
        radii.append(rt * (1 - .25 * k / n))
    # straighten the join: the arc starts at z0 + .26 above the shaft's top
    path[len(shaft):len(shaft)] = [Vector((0, 0, z0 + .13)), Vector((0, 0, z0 + .26))]; radii[len(shaft):len(shaft)] = [r * .8, rt]
    end = path[-1]; curl = scroll((end.x - .07, end.z), .07, .025, .8, 10 if q == 0 else 4, 0.0, sign=-1)
    for x, z in curl[1:]:
        path.append(Vector((x, 0, z))); radii.append(radii[-1] * .93)
    sweep(b, path, radii, sides, 'kit_bellbrass', 1, cap1=True)
    MEASURE['lamp'] = {'height': round(max(p.z + rr for p, rr in zip(path, radii)), 3), 'flare': round(prof[1][1] / r, 2),
                       'flare_over': round(FLARE_SHARE * H, 3), 'shaft_width': 2 * r}
    # the hanger and the teardrop (30 cm), under the crook's end
    hx = 2 * R; top = z0 + .26 - .02
    sweep(b, [Vector((hx, 0, top)), Vector((hx, 0, top - .14))], [.008, .008], 5 if q == 0 else 4, 'kit_bellbrass', 25)
    dz = top - .14; seg = 12 if q == 0 else 7
    drop = []
    for k in range(0, (9 if q == 0 else 5) + 1):
        t = k / (9 if q == 0 else 5)                       # 0 = tip (top), 1 = bottom
        z = dz - .30 * t
        rr = .105 * (math.sin(math.pi * min(t, .72) / .72 / 2) ** 1.6 if t < .72 else math.sqrt(max(0, 1 - ((t - .72) / .28) ** 2)) * 1.0)
        drop.append((max(rr, .002), z))
    lathe(b, drop, seg, 'kit_lumen', 4, centre=(hx, 0, 0))
    return b


def bench(q):
    """4. Bench: a ribbon of grown alloy 2 m long, seat at 44 cm, rising into a back that curls over at the top and rolling
    under at the seat's front; two scroll legs (ribbons, 1/8 thick) rise from the paving at the ends and sink again. A
    3 mm seam of hard light runs along the seat's front edge."""
    b = B(); L, seat = 2.0, .44; t = .04
    n = 1 if q == 0 else 3
    # side profile (y, z): front roll under -> seat -> back rising -> curl back over the top
    prof = []
    roll = scroll((-.22, seat - .055), .055, .03, .75, 10 // n, math.pi / 2, sign=1)    # starts on top of the roll, turns forward-down-back
    prof += [(y, z) for y, z in reversed(roll)]
    for k in range(1, 7 // n + 1): prof.append((-.22 + .40 * k / (7 // n), seat + .02 * math.sin(math.pi * k / (7 // n))))
    by, bz = .18, seat
    for k in range(1, 9 // n + 1):
        a = k / (9 // n); prof.append((by + .14 * a ** 1.4, bz + .40 * a))
    ty, tz = prof[-1]
    curl = scroll((ty + .06, tz), .06, .022, .9, 12 // n, math.pi, sign=-1)
    prof += curl[1:]
    path = [Vector((0, y, z)) for y, z in prof]
    # the seat ribbon is swept as a band whose width is the bench's length (X): cross-section length x 4 cm
    band(b, path, [Vector((1, 0, 0))] * len(path), L - .08, t, 'kit_alloy', 5)
    # the seam: a 3 mm strip of hard light along the seat's front (on top of the roll)
    fy, fz = -.22, seat + .002
    band(b, [Vector((-(L - .1) / 2, fy, fz + t / 2)), Vector(((L - .1) / 2, fy, fz + t / 2))], [Vector((0, 1, 0))] * 2, .012, .004, 'kit_hardlight', 9)
    # legs: S-scrolls in the XZ plane at each end, 0.36 deep (Y), ribbon 4.5 cm thick (1/8 of 0.36)
    for sx in (-1, 1):
        pts = []
        top = (sx * .86, seat - .02)
        for k in range(0, 9 // n + 1):
            a = k / (9 // n)
            pts.append((sx * (.86 + .10 * a ** 1.5), seat - .02 - (seat - .12) * a))
        fx, fz2 = pts[-1]
        cur = scroll((fx + sx * .075, fz2), .075, .03, .7, 10 // n, math.pi, sign=sx)
        pts += cur[1:]
        lp = [Vector((x, .05, z)) for x, z in pts]
        band(b, lp, [Vector((0, 1, 0))] * len(lp), .36, .36 * RIBBON, 'kit_alloy', 6)
    MEASURE['bench'] = {'length': L, 'seat_height': seat, 'leg_ribbon_ratio': RIBBON, 'seat_ribbon': f'{L - .08:.2f} m wide, {t} m thick'}
    return b


def door(q):
    """2. Door: an oval opening 2.3 m tall (1:1.6) in a bellbrass frame; two leaves of grown alloy parting along a curved
    seam that lights from the bottom up (the seam is hard light); a small brass plate at chest height. Origin: the
    threshold's centre on the wall's face; the wall is at +Y."""
    b = B(); H = 2.3; W = H / OVAL; n = 40 if q == 0 else 16
    # frame: an oval ring, 9 cm wide, 14 cm deep, standing 4 cm proud of the wall
    outer = oval(W + .18, H + .18, n, cz=H / 2); inner = oval(W, H, n, cz=H / 2)
    fo = b.verts([Vector((x, -.10, z)) for x, z in outer]); fi = b.verts([Vector((x, -.10, z)) for x, z in inner])
    bo = b.verts([Vector((x, .04, z)) for x, z in outer]); bi = b.verts([Vector((x, .04, z)) for x, z in inner])
    s = 0.0
    for i in range(n):
        j = (i + 1) % n; L = math.hypot(outer[j][0] - outer[i][0], outer[j][1] - outer[i][1])
        b.face([fo[i], fo[j], fi[j], fi[i]], 'kit_bellbrass', 7, [(s, 0), (s + L, 0), (s + L, .09), (s, .09)])
        b.face([fo[j], fo[i], bo[i], bo[j]], 'kit_bellbrass', 7, [(s + L, 0), (s, 0), (s, .14), (s + L, .14)])
        b.face([fi[i], fi[j], bi[j], bi[i]], 'kit_bellbrass', 7, [(s, 0), (s + L, 0), (s + L, .14), (s, .14)])
        s += L
    # the leaves: the oval split by an S-curve; each leaf a slab 6 cm thick, set back in the frame
    ms = 16 if q == 0 else 6; gap = .006
    seam = [(.06 * math.sin(2 * math.pi * k / ms), H * k / ms) for k in range(ms + 1)]
    ov = [(W / 2 * math.cos(t), H / 2 + H / 2 * math.sin(t)) for t in [-math.pi / 2 + math.pi * k / (n // 2) for k in range(1, n // 2)]]
    right = ov + [(x + gap, z) for x, z in seam[::-1]]                    # up the right side, down the seam: counter-clockwise
    left = [(x - gap, z) for x, z in seam] + [(-x, z) for x, z in ov[::-1]]   # up the seam, down the left side
    for outl in (right, left):
        slab(b, outl, -.06, .0, 'kit_alloy', 'kit_alloy', 8)
    # the seam of light: a thin strip along the S-curve, standing 4 mm proud of the leaves
    sp = [Vector((x, -.064, z)) for x, z in seam]
    band(b, sp, [Vector((1, 0, 0))] * len(sp), .014, .004, 'kit_hardlight', 9)
    # the door-word plate at chest height on the right leaf
    plate = [(.18, 1.34), (.36, 1.34), (.36, 1.42), (.18, 1.42)]
    slab(b, plate, -.07, -.058, 'kit_bellbrass', 'kit_bellbrass', 10)
    MEASURE['door'] = {'opening': f'{W:.3f} x {H} m', 'oval_ratio': round(H / W, 3)}
    return b


def sign(q):
    """3. Shop sign: a pane of hard light 1.2 x 0.5 m (kit_signface front and back, UV 0-1; kit_hardlight edge) hung
    from a bellbrass ribbon bracket: a mount plate at its left (x = -0.78) and an arm over the pane ending in a curl.
    Origin: the pane's centre; the pane faces -Y. With `sign_post` it stands free."""
    b = B(); W, H = 1.2, .5; n = 32 if q == 0 else 12
    pane = oval(W, H, n, e=5.0)
    slab(b, pane, -.012, .012, 'kit_signface', 'kit_hardlight', 12, uv01=True)
    # the arm: a ribbon 6 cm wide (1/8: 7.5 mm thick) lying flat over the pane, rising from the mount, ending in a curl
    az = H / 2 + .16; arm = []
    for k in range(0, (8 if q == 0 else 3) + 1):
        a = k / (8 if q == 0 else 3); arm.append((-.78 + 1.36 * a, az + .07 * math.sin(math.pi * a)))
    ex, ez = arm[-1]
    arm += scroll((ex, ez - .07), .07, .025, .85, 10 if q == 0 else 4, math.pi / 2, sign=-1)[1:]
    # mount: from below the arm's start, a vertical ribbon down the left, its foot curling outward
    mount = []
    for k in range(0, (6 if q == 0 else 2) + 1):
        a = k / (6 if q == 0 else 2); mount.append((-.78, az - .02 - .5 * a))
    mx, mz = mount[-1]
    mount += scroll((mx - .06, mz), .06, .02, .8, 8 if q == 0 else 3, 0.0, sign=-1)[1:]
    for pts in (arm, mount[::-1]):
        pp = [Vector((x, 0, z)) for x, z in pts]
        band(b, pp, [Vector((0, 1, 0))] * len(pp), .06, .06 * RIBBON, 'kit_bellbrass', 11)
    # two hangers from the arm to the pane's top
    for x in (-.36, .36):
        za = az + .07 * math.sin(math.pi * (x + .78) / 1.36) - .004
        sweep(b, [Vector((x, 0, za)), Vector((x, 0, H / 2 - .02))], [.007, .007], 5 if q == 0 else 4, 'kit_bellbrass', 25)
    MEASURE['sign'] = {'pane': f'{W} x {H} m', 'bracket_ribbon_ratio': RIBBON}
    return b


def sign_post(q):
    """The sign's stand when it is not on a wall: a bellbrass post 2.25 m with a bell flare, under the sign's mount.
    Origin: its foot."""
    b = B(); H = 2.25; r = .04; sides = 10 if q == 0 else 6
    prof = flare_profile(H, r, segs=6 if q == 0 else 2)
    prof += [(1.1, r * .96), (1.13, r * 1.35), (1.19, r * 1.35), (1.22, r * .94), (H, r * .85)]
    sweep(b, [Vector((0, 0, z)) for z, _ in prof], [rr for _, rr in prof], sides, 'kit_bellbrass', 13, cap1=True)
    MEASURE['sign_post'] = {'height': H, 'flare': round(prof[1][1] / r, 2)}
    return b


def rail(q):
    """5. Railing bay (1.5 m): a bellbrass post with a bell foot and a small curl at its head, a ribbon top rail at 1.05 m
    (10 cm wide, 1/8 thick) to the next post, and three taut threads of hard light between the posts. The game repeats
    bays along a span and closes it with `rail_end`. Origin: the post's foot; the bay runs along +X."""
    b = B(); bay = 1.5; H = 1.05; r = .036; sides = 10 if q == 0 else 6
    post(b, H, r, sides, q)
    rw = .10; rz = H - rw * RIBBON / 2
    pts = [Vector((x, 0, rz)) for x in ([0, bay * .25, bay * .5, bay * .75, bay] if q == 0 else [0, bay])]
    band(b, pts, [Vector((0, 1, 0))] * len(pts), rw, rw * RIBBON, 'kit_bellbrass', 14)
    for z in (.32, .56, .80):
        sweep(b, [Vector((0, 0, z)), Vector((bay, 0, z))], [.007, .007], 4, 'kit_hardlight', 15)
    MEASURE['rail'] = {'bay': bay, 'top_rail': H, 'rail_ribbon_ratio': RIBBON, 'post_flare': FLARE}
    return b


def post(b, H, r, sides, q):
    prof = flare_profile(H, r, segs=5 if q == 0 else 2)
    prof += [(H * .5, r * .9), (H + .04, r * .82)]
    path = [Vector((0, 0, z)) for z, _ in prof]; radii = [rr for _, rr in prof]
    top = path[-1]
    cur = scroll((top.x + .05, top.z), .05, .018, .85, 9 if q == 0 else 3, math.pi, sign=-1)
    for x, z in cur[1:]: path.append(Vector((x, 0, z))); radii.append(radii[-1] * .9)
    sweep(b, path, radii, sides, 'kit_bellbrass', 13, cap1=True)


def rail_end(q):
    """The railing's closing post (its curl turned outward, -X): repeat bays, then one of these at the far end."""
    b = B(); post(b, 1.05, .036, 10 if q == 0 else 6, q)
    for v in b.bm.verts: v.co.x = -v.co.x
    bmesh.ops.reverse_faces(b.bm, faces=b.bm.faces)
    return b


def bridge(q):
    """6. Bridge: a ribbon of saidstone 2.4 m wide and 0.3 m thick (1/8), 8 m long, without piers, its deck arching 0.35 m
    and each end rolling down into a curl; both edges carry a continuous line of glyphs (kit_glyphline, UV u along the
    length in metres, v 0-1 across). Origin: the deck's start at the near end (-Y), the bridge running along +Y."""
    b = B(); L, W = 8.0, 2.4; t = W * RIBBON; n = 24 if q == 0 else 8
    prof = [(L * k / n, .35 * math.sin(math.pi * k / n)) for k in range(n + 1)]
    end = scroll((L + .0, -.32), .32, .12, .6, 8 if q == 0 else 3, math.pi / 2, sign=-1)
    start = scroll((0, -.32), .32, .12, .6, 8 if q == 0 else 3, math.pi / 2, sign=1)
    path2 = [(y, z) for y, z in reversed(start[1:])] + prof + end[1:]
    path = [Vector((0, y, z - t / 2)) for y, z in path2]
    band(b, path, [Vector((1, 0, 0))] * len(path), W, t, 'kit_saidstone', 16)
    # the glyph lines: strips 8 cm wide on the deck's two edges, 3 mm over it, along the arch only
    for sx in (-1, 1):
        pp = [Vector((sx * (W / 2 - .06), y, z + .003)) for y, z in prof]
        s = arclen(pp); rings = []
        for p in pp: rings.append(b.verts([p + Vector((-.04, 0, 0)), p + Vector((.04, 0, 0))]))
        for i in range(len(rings) - 1):
            b.face([rings[i][0], rings[i][1], rings[i + 1][1], rings[i + 1][0]], 'kit_glyphline', 17, [(s[i], 0), (s[i], 1), (s[i + 1], 1), (s[i + 1], 0)], smooth=False)
    MEASURE['bridge'] = {'width': W, 'thickness': t, 'ratio': round(t / W, 3), 'length': L}
    return b


def bell(q):
    """7. Bell: bellbrass, 0.8 m tall as built (scale it 0.5-3.75x for 0.4-3 m), a seam of hard light 3.5 cm wide
    (scaled with it: 3.5 cm on a 1 m bell) round its lip, warm light in its mouth (kit_lumen on the inner surface), a
    loop on its crown. Origin: the loop's top (where it hangs)."""
    b = B(); seg = 24 if q == 0 else 10
    Hb, R = .72, .40
    # outer profile from the lip up (r, z) with z measured up from the lip, then turned over the crown into the inside
    outer = [(R, 0), (R * .97, .03), (R * .86, .09), (R * .72, .18), (R * .62, .32), (R * .58, .46), (R * .55, .58), (R * .45, .67), (R * .25, .71), (.02, Hb)]
    if q: outer = [outer[i] for i in (0, 2, 3, 5, 7, 9)]
    seamw = .035 * .8                                   # 3.5 cm on a 1 m bell, scaled to this one
    lip_band = [(R + .004, -.002), (R + .004, seamw)]
    inner = [(r * .9 - .012, z * .94) for r, z in outer[::-1]][1:]
    inner = [(.02, Hb * .94)] + inner[1:] + [(R * .93, .004)]
    prof = [(R * .93, .004), (R + .002, -.004)] + lip_band[1:] + outer[1:] + inner
    mats = []
    for i in range(len(prof) - 1):
        z0, z1 = prof[i][1], prof[i + 1][1]
        if i < 2: mats.append('kit_hardlight')
        elif i < 1 + len(outer): mats.append('kit_bellbrass')
        else: mats.append('kit_lumen')
    lathe(b, prof, seg, 'kit_bellbrass', 18, centre=(0, 0, -Hb - .1), mats=mats)
    # the loop on the crown
    lr = .07; ring = []
    for k in range(0, 13):
        a = math.pi * 2 * k / 12; ring.append(Vector((lr * math.sin(a), 0, -.1 + lr - lr * math.cos(a) + .0)))
    sweep(b, ring, [.016] * len(ring), 6 if q == 0 else 4, 'kit_bellbrass', 25)
    MEASURE['bell'] = {'height': round(Hb + .1, 3), 'mouth_diameter': 2 * R, 'lip_seam': seamw}
    return b


def kite(q):
    """8. Kite: a diamond of weft 1.1 m tall on ribs of hard light, a tail of weft ribbon. Origin: the diamond's centre;
    the sail faces -Y."""
    b = B(); H, W = 1.1, .72; top, mid, bot = .42, .06, -.68
    pts = [(0, top), (W / 2, mid), (0, bot), (-W / 2, mid)]
    # the sail bows a little toward the wind (+Y at the centre): rings from each edge toward the centre (two faces, front and back)
    rn = 3 if q == 0 else 1
    c = (0.0, mid * .6)
    def at(i, r):                      # point i of the diamond pulled toward the centre by r (0 edge, 1 centre)
        x = pts[i][0] + (c[0] - pts[i][0]) * r; z = pts[i][1] + (c[1] - pts[i][1]) * r
        return x, .06 * math.sin(math.pi / 2 * r), z
    def ring(i0, i1, k, r):            # point k/ed along edge i0->i1 at depth r
        ed = 4 if q == 0 else 2
        a = at(i0, r); bb = at(i1, r); t = k / ed
        return Vector((a[0] + (bb[0] - a[0]) * t, a[1] + (bb[1] - a[1]) * t, a[2] + (bb[2] - a[2]) * t))
    ed = 4 if q == 0 else 2
    for side, dy, part in ((0, 0.0, 21), (1, .004, 21)):
        for i in range(4):
            j = (i + 1) % 4
            for r in range(rn):
                r0, r1 = r / rn, (r + 1) / rn
                for k in range(ed):
                    p00, p01 = ring(i, j, k, r0), ring(i, j, k + 1, r0)
                    if r1 >= 1:
                        cc = Vector((c[0], .06, c[1]))
                        vs = b.verts([p00 + Vector((0, dy, 0)), p01 + Vector((0, dy, 0)), cc + Vector((0, dy, 0))])
                        if side: vs = vs[::-1]
                        b.face(vs, 'kit_weft', part, [(v.co.x, v.co.z) for v in vs], smooth=False)
                    else:
                        p10, p11 = ring(i, j, k, r1), ring(i, j, k + 1, r1)
                        vs = b.verts([p00 + Vector((0, dy, 0)), p01 + Vector((0, dy, 0)), p11 + Vector((0, dy, 0)), p10 + Vector((0, dy, 0))])
                        if side: vs = vs[::-1]
                        b.face(vs, 'kit_weft', part, [(v.co.x, v.co.z) for v in vs], smooth=False)
    # ribs of light: the spine and the spar, and the edges
    for a, z in (((0, -.012, top), (0, -.012, bot)), ((-W / 2, -.012, mid), (W / 2, -.012, mid))):
        sweep(b, [Vector(a), Vector(z)], [.007, .007], 4, 'kit_hardlight', 22)
    # the tail: a weft ribbon waving down from the bottom corner
    tn = 24 if q == 0 else 6; tail = []
    for k in range(tn + 1):
        a = k / tn; tail.append(Vector((.18 * math.sin(a * 5.2) * a, .02, bot - .9 * a)))
    band(b, tail, [Vector((1, 0, -.2))] * len(tail), .05, .004, 'kit_weft', 23)
    MEASURE['kite'] = {'height': round(top - bot, 3), 'width': W}
    return b


def window(q):
    """10. Window: an oval of lantern glass 0.9 x 1.44 m (1:1.6) in a bellbrass frame; the glass (kit_glass, UV 0-1) is
    where the game paints the warm room behind it. Origin: the bottom of the opening on the wall's face (wall at +Y)."""
    b = B(); W, H = .9, .9 * OVAL; n = 36 if q == 0 else 14
    outer = oval(W + .16, H + .16, n, cz=H / 2); inner = oval(W, H, n, cz=H / 2)
    fo = b.verts([Vector((x, -.08, z)) for x, z in outer]); fi = b.verts([Vector((x, -.08, z)) for x, z in inner])
    bo = b.verts([Vector((x, .02, z)) for x, z in outer]); bi = b.verts([Vector((x, -.02, z)) for x, z in inner])
    s = 0.0
    for i in range(n):
        j = (i + 1) % n; L = math.hypot(outer[j][0] - outer[i][0], outer[j][1] - outer[i][1])
        b.face([fo[i], fo[j], fi[j], fi[i]], 'kit_bellbrass', 7, [(s, 0), (s + L, 0), (s + L, .08), (s, .08)])
        b.face([fo[j], fo[i], bo[i], bo[j]], 'kit_bellbrass', 7, [(s + L, 0), (s, 0), (s, .1), (s + L, .1)])
        b.face([fi[i], fi[j], bi[j], bi[i]], 'kit_bellbrass', 7, [(s, 0), (s + L, 0), (s + L, .06), (s, .06)])
        s += L
    gv = b.verts([Vector((x, -.02, z)) for x, z in inner])
    b.face(gv, 'kit_glass', 24, [((x + W / 2) / W, z / H) for x, z in inner], smooth=False)
    MEASURE['window'] = {'opening': f'{W} x {H:.3f} m', 'oval_ratio': round(H / W, 3)}
    return b


def beam(q):
    """A ribbon beam (for a bell frame or a gateway): bellbrass, 16 cm wide and 2 cm thick (1/8), 3.6 m between its curls,
    arching up 6.4 cm per square metre from its middle (y = -0.064 x^2) like the line of a bell frame's bells, each end rolling
    down into a curl. Origin: the middle of its underside; hang things under it."""
    b = B(); w = .16; t = w * RIBBON; n = 16 if q == 0 else 6
    pts = [(-1.8 + 3.6 * k / n, -.064 * (-1.8 + 3.6 * k / n) ** 2) for k in range(n + 1)]
    pr = scroll((1.8, pts[-1][1] - .09), .09, .03, .8, 10 if q == 0 else 4, math.pi / 2, sign=-1)
    pl = scroll((-1.8, pts[0][1] - .09), .09, .03, .8, 10 if q == 0 else 4, math.pi / 2, sign=1)
    path2 = [p for p in reversed(pl[1:])] + pts + pr[1:]
    path = [Vector((x, 0, z + t / 2)) for x, z in path2]
    band(b, path, [Vector((0, 1, 0))] * len(path), w, t, 'kit_bellbrass', 14)
    MEASURE['beam'] = {'span': 3.6, 'ribbon_ratio': RIBBON}
    return b


def canopy_post(q):
    """The arrival canopy's support (task P1-K2, in place of the navy posts): a bellbrass post 5.9 m from the paving to the
    canopy's underside. A bell flare at its foot (FLARE over the bottom 12%), a band every 1.9 m (no straight run over 2 m),
    and a capital that flares out under the roof (a bell flare turned over: 1.6x over the top 6%) onto a thin plate.
    Origin: its foot."""
    b = B(); H = 5.9; r = .065; sides = 12 if q == 0 else 6
    prof = flare_profile(H, r, segs=6 if q == 0 else 2)
    for zc in (1.9, 3.8):
        prof += ([(zc - .05, r * .97), (zc - .03, r * 1.38), (zc + .03, r * 1.38), (zc + .05, r * .97)] if q == 0
                 else [(zc - .03, r * 1.35), (zc + .03, r * 1.35)])
    ch = .06 * H; n = 5 if q == 0 else 2
    for k in range(n + 1):
        t = k / n; prof.append((H - .02 - ch + ch * t, r + (r * 1.6 - r) * t ** 2.4))
    prof += [(H - .012, r * 1.78), (H, r * 1.78)]
    sweep(b, [Vector((0, 0, z)) for z, _ in prof], [rr for _, rr in prof], sides, 'kit_bellbrass', 13, cap1=True)
    runs = [prof[i + 1][0] - prof[i][0] for i in range(len(prof) - 1)]
    MEASURE['canopy_post'] = {'height': H, 'flare': round(prof[1][1] / r, 2), 'flare_over': round(FLARE_SHARE * H, 3),
                              'bands_at': [1.9, 3.8], 'capital': round(1.6, 2), 'longest_plain_run': round(max(runs), 2)}
    return b


def sign_arm(q):
    """A wall arm for a sign that hangs clear of the floor (task P1-K2: a post in a walking line is a post in the way): a
    bellbrass ribbon 6 cm wide (1/8 thick) lying flat, 1 m along -X from the sign's mount (x = 0) to a wall plate (x = -1)
    whose ends curl back against the wall; the game stretches it along X to reach the wall. Origin: the mount end, at the
    top of the sign's own mount ribbon."""
    b = B(); w = .06; t = w * RIBBON; n = 6 if q == 0 else 2
    arm = [(-1.0 * k / n, .02 * math.sin(math.pi * k / n)) for k in range(n + 1)]
    pts = [Vector((x, 0, z)) for x, z in arm]
    band(b, pts, [Vector((0, 1, 0))] * len(pts), w, t, 'kit_bellbrass', 28)
    # the wall plate: a ribbon standing on the wall face, curling at both ends
    up = scroll((-1.0 + .035, .14), .035, .012, .75, 6 if q == 0 else 3, math.pi, sign=-1)
    dn = scroll((-1.0 + .035, -.14), .035, .012, .75, 6 if q == 0 else 3, math.pi, sign=1)
    plate = [(x, z) for x, z in reversed(dn[1:])] + [(-1.0, -.14 + .28 * k / 4) for k in range(5)] + up[1:]
    pp = [Vector((x, 0, z)) for x, z in plate]
    band(b, pp, [Vector((0, 1, 0))] * len(pp), w, t, 'kit_bellbrass', 10)
    MEASURE['sign_arm'] = {'reach': 1.0, 'ribbon_ratio': RIBBON}
    return b


RISE = 1.6   # the light bridge lifts this much over its 12 m (seen from the court it reads as a ribbon, not a sliver)


def light_bridge(q):
    """The light bridge (task P1-K2; bible section 3 item 6 and section 5): a ribbon of hard light 1.6 m wide reaching
    12 m out from the court's edge toward the next isle, rising 1.6 m, without piers, held up by being said. Its two edges
    are ribbons 22 cm wide (1/8 thick) carrying the crawling glyph line (kit_glyphline, u along the length in metres); between them a
    sheet of live light (kit_lightdeck). It is not crossed, so it goes thin: past 60% of its length the sheet gives way to
    dim lattice (kit_lattice), bars that thin and fall away, the last of it a few loose rungs over the drop (the Old
    Bridge's stub). The edges' near ends curl down onto the court's edge. Origin: the near end's middle, at deck height;
    it runs along +Y (-Z in the game: turn it by pi to run along +Z)."""
    b = B(); L, W = 12.0, 1.6; ew = .22; et = ew * RIBBON; solid = .6 * L; n = 28 if q == 0 else 10
    rise = lambda y: RISE * (max(0.0, min(y, L)) / L) ** 1.3          # leaves the edge level, then lifts toward the isle
    # the edges: from a curl on the court's edge, along the deck, breaking into shorter and shorter dashes past `solid`
    for sx in (-1, 1):
        x = sx * (W / 2 - ew / 2)
        curl = scroll((-.18, -.16), .16, .05, .7, 8 if q == 0 else 3, math.pi / 2, sign=1)
        path = [Vector((x, yy, zz)) for yy, zz in reversed(curl[1:])] + [Vector((x, L * k / n * .6, rise(L * k / n * .6))) for k in range(n + 1)]
        band(b, path, [Vector((1, 0, 0))] * len(path), ew, et, 'kit_lightdeck', 17)
        # the glyph line along its top: u along the length (m), v 0-1 across
        gp = path[len(curl) - 1:]; s = arclen(gp); rings = []
        for p in gp: rings.append(b.verts([p + Vector((-.08, 0, et / 2 + .003)), p + Vector((.08, 0, et / 2 + .003))]))
        for i in range(len(rings) - 1):
            b.face([rings[i][0], rings[i][1], rings[i + 1][1], rings[i + 1][0]], 'kit_glyphline', 17, [(s[i], 0), (s[i], 1), (s[i + 1], 1), (s[i + 1], 0)], smooth=False)
        y = solid + .25; dash = 1.1
        while y < L - .3 and dash > .12:
            y1 = min(L - .2, y + dash)
            seg = [Vector((x, y + (y1 - y) * k / 2, rise(y + (y1 - y) * k / 2))) for k in range(3)]
            band(b, seg, [Vector((1, 0, 0))] * 3, ew * (.7 if dash < .6 else 1), et, 'kit_lattice', 29)
            y = y1 + .2 + (1.1 - dash) * .6; dash *= .72
    # the deck: a sheet of light between the edges (one face; the game draws it from both sides), to `solid`
    m = 16 if q == 0 else 6; hw = W / 2 - ew
    top = b.verts([Vector((sxx, solid * k / m, rise(solid * k / m) - .01)) for k in range(m + 1) for sxx in (-hw, hw)])
    for k in range(m):
        a0, a1, b0, b1 = top[2 * k], top[2 * k + 1], top[2 * k + 2], top[2 * k + 3]
        y0, y1 = solid * k / m, solid * (k + 1) / m
        b.face([a0, a1, b1, b0], 'kit_lightdeck', 16, [(-hw, y0), (hw, y0), (hw, y1), (-hw, y1)], smooth=False)
    # the lattice: rungs across and stringers along, past `solid`, thinning and dropping away toward the end
    rungs = int((L - solid) / .45); rnd = 7
    def bar(p0, p1, th, mat='kit_lattice'):
        d = (p1 - p0); side = Vector((-d.y, d.x, 0)).normalized() if abs(d.x) + abs(d.y) > 1e-6 else Vector((1, 0, 0))
        band(b, [p0, (p0 + p1) / 2, p1], [Vector((0, 0, 1))] * 3 if abs(d.z) < .5 * d.length else [side] * 3, th, th * .5, mat, 29)
    for i in range(rungs + 1):
        y = solid + i * .45; fall = i / max(rungs, 1)
        rnd = (rnd * 1103 + 12345) % 9973; keep = 1 - .55 * fall - .25 * (rnd % 7) / 7
        if q and i % 2: continue
        if keep < .3: continue
        half = hw * min(1, keep + .2); z = rise(y) - .01 - .05 * fall
        bar(Vector((-half, y, z)), Vector((half, y, z)), .035 * (1 - .4 * fall))
    for j, xs in enumerate((-.5, 0, .5) if q == 0 else (-.4, .4)):
        reach = solid + (L - solid) * (.95 - .22 * ((j * 5 + 3) % 4) / 3)
        pts = [Vector((xs * hw, solid + (reach - solid) * k / 4, rise(solid + (reach - solid) * k / 4) - .012)) for k in range(5)]
        for a, c in zip(pts, pts[1:]): bar(a, c, .03)
    MEASURE['light_bridge'] = {'length': L, 'width': W, 'edge_ribbon_ratio': RIBBON, 'solid_share': .6, 'rise': RISE}
    return b


def window_rare(q):
    """A window with the building's one rare word (task P1-K2; bible: every building has one rare-word piece and that is
    the only place ornament lives): the plain oval window (10.) whose bellbrass frame does not stop at the top but lifts
    off the wall as a ribbon and curls over twice, like a long vowel held, the second curl turning back toward the wall,
    with the said seam (3 mm of hard light) along the ribbon's lower edge. Origin: the bottom of the opening on the wall's
    face (wall at +Y)."""
    b = window(q)
    W, H = .9, .9 * OVAL; n = 18 if q == 0 else 7
    # the hood: from the frame's left shoulder over the top, out from the wall, to a double curl on the right
    hood = []
    for k in range(n + 1):
        a = math.pi * (.85 - .85 * k / n)                      # from the left shoulder round the top
        hood.append((math.cos(a) * (W / 2 + .14), H / 2 + math.sin(a) * (H / 2 + .14)))
    ex, ez = hood[-1]
    c1 = scroll((ex - .1, ez), .1, .05, .9, 10 if q == 0 else 4, 0.0, sign=-1)
    c2 = scroll((c1[-1][0] + .06, c1[-1][1] - .06), .06, .02, .8, 8 if q == 0 else 3, math.pi, sign=1)
    path2 = hood + c1[1:] + c2[1:]
    s = arclen([Vector((x, 0, z)) for x, z in path2]); tot = s[-1]
    path = [Vector((x, -.09 - .12 * (si / tot) ** 1.5, z)) for (x, z), si in zip(path2, s)]
    band(b, path, [Vector((0, 1, 0))] * len(path), .1, .1 * RIBBON, 'kit_bellbrass', 30)
    seam = [p + Vector((0, -.052, 0)) for p in path[: n + 1]]
    band(b, seam, [Vector((0, 1, 0))] * len(seam), .003, .004, 'kit_hardlight', 9)
    MEASURE['window_rare'] = {'opening': f'{W} x {H:.3f} m', 'oval_ratio': round(H / W, 3), 'hood_ribbon_ratio': RIBBON}
    return b


# pieces too small for a cheaper copy: no `_lod1` (the game draws the piece itself on Low)
NO_LOD1 = {'sign_arm'}

PIECES = {'lamp': lamp, 'bench': bench, 'door': door, 'sign': sign, 'sign_post': sign_post, 'rail': rail, 'rail_end': rail_end,
          'bridge': bridge, 'beam': beam, 'bell': bell, 'kite': kite, 'window': window,
          'canopy_post': canopy_post, 'sign_arm': sign_arm, 'light_bridge': light_bridge, 'window_rare': window_rare}


def make_object(name, bld, coll):
    bm = bld.bm
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    # only the material slots this piece uses (the GLB then carries only its own primitives)
    names = list(MATS); used = sorted({f.material_index for f in bm.faces}); remap = {i: k for k, i in enumerate(used)}
    for f in bm.faces: f.material_index = remap[f.material_index]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)      # outward normals per connected piece (generators wind some inward)
    bm.normal_update()
    me = bpy.data.meshes.new(name)
    for i in used: me.materials.append(bpy.data.materials[names[i]])
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); coll.objects.link(ob)
    ob['part_names'] = json.dumps({str(k): v for k, v in PARTS.items()})
    me.calc_loop_triangles()
    return ob, len(me.loop_triangles)


def materials():
    for name, hexc in MATS.items():
        mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        col = srgb(hexc); mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = (*col, 1)
        bsdf.inputs['Roughness'].default_value = .45 if name in ('kit_bellbrass', 'kit_alloy') else .9
        bsdf.inputs['Metallic'].default_value = .6 if name == 'kit_bellbrass' else (.3 if name == 'kit_alloy' else 0.0)
        if name in ('kit_hardlight', 'kit_lumen', 'kit_glyphline'):
            bsdf.inputs['Emission Color'].default_value = (*col, 1); bsdf.inputs['Emission Strength'].default_value = 1.0
        mat.diffuse_color = (*col, 1)


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument('--glb', help='export one GLB with a node per piece and LOD here')
    ap.add_argument('--blend', help='save the .blend here')
    ap.add_argument('--json', help='write the measurements here')
    a = ap.parse_args(argv)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials()
    coll = bpy.context.scene.collection
    out = {}
    for name, fn in PIECES.items():
        ob0, t0 = make_object(name, fn(0), coll)
        t1 = make_object(name + '_lod1', fn(1), coll)[1] if name not in NO_LOD1 else None
        d = ob0.dimensions
        out[name] = {'tris': t0, 'tris_lod1': t1, 'lod1_share': round(t1 / t0, 2) if t1 else None, 'size_m': [round(d.x, 3), round(d.y, 3), round(d.z, 3)],
                     'materials': [m.name for m in ob0.data.materials], **MEASURE.get(name, {})}
        flag = '' if 200 <= t0 <= 2000 else '  (OUTSIDE 200-2,000)'
        lod = f'lod1 {t1:4d} ({t1 / t0:.2f})' if t1 else 'no lod1'
        print(f'[kit] {name:10s} {t0:5d} tris, {lod}; {d.x:.2f} x {d.y:.2f} x {d.z:.2f} m; {out[name]["materials"]}{flag}')
        for k, v in MEASURE.get(name, {}).items(): print(f'[kit]     {k}: {v}')
    if a.json:
        json.dump(out, open(a.json, 'w'), indent=1); print('[kit] wrote', a.json)
    if a.blend:
        bpy.ops.wm.save_as_mainfile(filepath=a.blend, compress=True); print('[kit] saved', a.blend)
    if a.glb:
        for o in bpy.context.scene.objects: o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=a.glb, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                                  export_materials='EXPORT', export_texcoords=True, export_normals=True, export_draco_mesh_compression_enable=False)
        print('[kit] exported', a.glb)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
