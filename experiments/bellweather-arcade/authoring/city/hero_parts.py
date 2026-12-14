"""Architectural parts for the city's hero buildings and its street buildings (task C1b). Built on city_common.Geo.

What the C1 parts lacked, and these give: volumes on rounded plans with soft (chamfered) edges, as the Conservatory's
`volume` and `bevel` (authoring/build_atelier.py); facade walls that are slabs with real openings cut through them (a
reveal as deep as the wall, a recessed glass or door at the back, a sill that stands out, a frame band round the head,
mullions); roofs whose tops sweep (a cap that follows a surface, not a flat lid); pilasters and columns that end in the
bell flare; ribbons that curl; rails; awnings that bow; roof gear. Blender axes: Z up, a building's front faces -Y.

Material slots (city_common.MATS): city_stone (saidstone, painted tile), city_brass (bellbrass), city_alloy (grown alloy),
city_weft (cloth), city_window (lantern glass lit from inside), city_light (hard light), city_leaf, city_body (the old
painted body, for the street families' plain parts), city_glass (lantern glass by day: a dark cool pane with a reflected
band, unlit).
"""
import math
from mathutils import Vector
from city_common import PAL, lin, srgb_mix, bell_profile

V = Vector
GLASS_LO, GLASS_HI = '#24555F', '#8CCBC8'   # lantern glass by day: deep sea-glass below, a cool reflected band above (C1b, the concept sheet's glass)
WALL = '#EFC6B2'
# the heroes fold the plain body slot into saidstone and grown alloy into bellbrass (8 materials a model: tools/asset-budgets.json)
HERO_REMAP = {'city_body': 'city_stone', 'city_alloy': 'city_brass'}                            # rose saidstone between lit and mid: the hero walls


# ------------------------------------------------------------------------------------------------ plans and volumes
def rplan(w, d, r, n=4, cx=0., cy=0., radii=None):
    """a rounded-rectangle plan (counter-clockwise from the front-right corner), `n` segments per corner; `radii` per corner
    (front-right, back-right, back-left, front-left) overrides r"""
    rr = radii or (r, r, r, r)
    pts = []
    corners = [(cx + w / 2, cy - d / 2, -90), (cx + w / 2, cy + d / 2, 0), (cx - w / 2, cy + d / 2, 90), (cx - w / 2, cy - d / 2, 180)]
    for (x, y, a0), r0 in zip(corners, rr):
        r0 = min(r0, w * .49, d * .49)
        sx = -1 if x > cx else 1; sy = -1 if y > cy else 1
        ox, oy = x + sx * r0, y + sy * r0
        for j in range(n + 1):
            a = math.radians(a0 + 90 * j / n)
            pts.append((ox + math.cos(a) * r0, oy + math.sin(a) * r0))
    return pts


def oplan(rx, ry, n=16, cx=0., cy=0., a0=0.):
    return [(cx + math.cos(a0 + 2 * math.pi * i / n) * rx, cy + math.sin(a0 + 2 * math.pi * i / n) * ry) for i in range(n)]


def scaled(plan, k, cx=None, cy=None):
    if cx is None: cx = sum(p[0] for p in plan) / len(plan)
    if cy is None: cy = sum(p[1] for p in plan) / len(plan)
    if isinstance(k, (int, float)): k = (k, k)
    return [(cx + (x - cx) * k[0], cy + (y - cy) * k[1]) for x, y in plan]


def offset(plan, d):
    """grow a convex plan outward by d metres (each point along its averaged normal)"""
    n = len(plan); out = []
    for i in range(n):
        p0, p1, p2 = V((*plan[i - 1], 0)), V((*plan[i], 0)), V((*plan[(i + 1) % n], 0))
        t0 = (p1 - p0); t1 = (p2 - p1)
        n0 = V((t0.y, -t0.x, 0)); n1 = V((t1.y, -t1.x, 0))
        if n0.length > 1e-6: n0.normalize()
        if n1.length > 1e-6: n1.normalize()
        nn = n0 + n1
        nn = nn.normalized() if nn.length > 1e-6 else n1
        c = max(.5, nn.dot(n1)) if n1.length > 1e-6 else 1
        out.append((p1.x + nn.x * d / c, p1.y + nn.y * d / c))
    return out


def area_sign(plan):
    return sum(plan[i - 1][0] * plan[i][1] - plan[i][0] * plan[i - 1][1] for i in range(len(plan)))


def loft(g, rings, mat, color, cap_top=True, cap_bot=False, smooth=True, closed=True):
    """quads between successive rings (equal length lists of 3D points), bottom to top; rings counter-clockwise seen from
    above give outward faces"""
    g.new_part()
    m = len(rings[0]); L = 0.
    for j in range(len(rings) - 1):
        a, b = rings[j], rings[j + 1]
        step = max((V(b[0]) - V(a[0])).length, .01)
        u = 0.
        for i in range(m if closed else m - 1):
            i2 = (i + 1) % m
            du = (V(a[i2]) - V(a[i])).length
            g.face([a[i], a[i2], b[i2], b[i]], mat, color, [(u, L), (u + du, L), (u + du, L + step), (u, L + step)], smooth)
            u += du
        L += step
    if cap_top: cap(g, rings[-1], mat, color)
    if cap_bot: g.face(list(reversed(rings[0])), mat, color)


def cap(g, ring, mat, color, zf=None, rings=3):
    """a top over a ring: flat (one n-gon) or, with zf(x, y) -> z, a domed or swept surface of concentric rings"""
    if zf is None:
        g.face(list(ring), mat, color); return
    cx = sum(p[0] for p in ring) / len(ring); cy = sum(p[1] for p in ring) / len(ring)
    prev = [V((p[0], p[1], zf(p[0], p[1]))) for p in ring]
    for k in range(1, rings + 1):
        s = 1 - k / rings
        if s <= 1e-6:
            c = V((cx, cy, zf(cx, cy)))
            for i in range(len(prev)):
                g.face([prev[i], prev[(i + 1) % len(prev)], c], mat, color, smooth=True)
            break
        cur = [V((cx + (p.x - cx) * s / (s + 1 / rings), cy + (p.y - cy) * s / (s + 1 / rings), 0)) for p in prev]
        cur = [V((p.x, p.y, zf(p.x, p.y))) for p in cur]
        for i in range(len(prev)):
            i2 = (i + 1) % len(prev)
            g.face([prev[i], prev[i2], cur[i2], cur[i]], mat, color, smooth=True)
        prev = cur


def prism(g, plan, z0, z1, mat, color, ch=.06, flare=0., top=True, zf=None, bottom=False):
    """a volume on a plan from z0 to z1 with soft chamfered top edge (ch) and an optional bell flare at its foot (flare =
    metres the foot steps out over the bottom 12%); zf(x, y): the top follows that surface (z1 is then ignored for the top)"""
    if area_sign(plan) < 0: plan = list(reversed(plan))
    h = z1 - z0
    rings = []
    if flare > 0:
        fh = min(h * .12, 1.6)
        rings.append([(*p, z0) for p in offset(plan, flare)])
        rings.append([(*p, z0 + fh * .35) for p in offset(plan, flare * .4)])
        rings.append([(*p, z0 + fh * .75) for p in offset(plan, flare * .08)])
        rings.append([(*p, z0 + fh) for p in plan])
    else:
        rings.append([(*p, z0) for p in plan])
    if zf is None:
        if ch > 0:
            rings.append([(*p, z1 - ch) for p in plan])
            rings.append([(*p, z1) for p in offset(plan, -ch)])
        else:
            rings.append([(*p, z1) for p in plan])
        loft(g, rings, mat, color, cap_top=top, cap_bot=bottom)
    else:
        rings.append([(p[0], p[1], zf(*p) - ch) for p in plan])
        ip = offset(plan, -ch)
        rings.append([(p[0], p[1], zf(*p)) for p in ip])
        loft(g, rings, mat, color, cap_top=False, cap_bot=bottom)
        if top: cap(g, [V(p) for p in rings[-1]], mat, color, zf)


def slab(g, plan, zf_low, thick, mat, color, edge=None, edge_mat=None):
    """a roof or floor slab: its underside follows zf_low(x, y), its top is `thick` above; optional edge band colour"""
    if area_sign(plan) < 0: plan = list(reversed(plan))
    lo = [(p[0], p[1], zf_low(*p)) for p in plan]
    hi = [(p[0], p[1], zf_low(*p) + thick) for p in plan]
    loft(g, [lo, hi], edge_mat or mat, edge or color, cap_top=False)
    cap(g, [V(p) for p in hi], mat, color, lambda x, y: zf_low(x, y) + thick)
    g.new_part()
    under = [V(p) for p in reversed(lo)]
    g.face(under, mat, color)


# ------------------------------------------------------------------------------------------------ paint helpers
def coat(g, key, z0, z1, ao=.5, top=None, bottom=None):
    return g.paint(key, top=top, bottom=bottom, z0=z0, z1=z1, ao=ao)


def shade(g, key, mul=1.):
    return g.flat(key, mul)


# ------------------------------------------------------------------------------------------------ openings
def opening_outline(w, h, kind='arch', n=10):
    """an opening's outline in (u, v) from its bottom centre, counter-clockwise from bottom-left. arch: straight sides and
    a round head (the open vowel, h >= w); oval: a full ellipse; hatch: a rectangle with small rounded corners (shop hatches)"""
    if kind == 'oval':
        return [(math.cos(-math.pi / 2 - math.pi + 2 * math.pi * i / (2 * n)) * w / 2 * -1, h / 2 + math.sin(-math.pi / 2 - math.pi + 2 * math.pi * i / (2 * n)) * h / 2 * -1) for i in range(2 * n)]
    if kind == 'hatch':
        r = min(w, h) * .12; pts = []
        for cx, cy, a0 in [(w / 2 - r, r, -90), (w / 2 - r, h - r, 0), (-w / 2 + r, h - r, 90), (-w / 2 + r, r, 180)]:
            for j in range(3): a = math.radians(a0 + 45 * j); pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
        return pts
    spring = h - w / 2
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2, spring * .5)]
    for i in range(n + 1):
        a = math.pi * i / n
        pts.append((math.cos(a) * w / 2, spring + math.sin(a) * w / 2 * (1.0 if kind == 'arch' else .7)))
    pts.append((-w / 2, spring * .5))
    return pts


class Facade:
    """a flat wall slab from a to b (2D points, the outside to the right walking a -> b, i.e. its normal = (dy, -dx)),
    from z0 to z1, `thick` deep, with openings cut through it. Each opening: dict(u=centre along the wall from a (m),
    v=bottom (m above z0), w, h, kind ('arch', 'oval', 'hatch'), fill ('window', 'glass', 'door', 'dark', 'open'),
    lit (0..1), sill (bool), frame (m), mull (bool), awning (bool), sign (bool), key (frame colour))."""

    def __init__(self, g, a, b, z0, z1, thick=.35, key='stone', mat='city_stone', ao=.6):
        self.g = g; self.a = V((a[0], a[1], 0)); self.b = V((b[0], b[1], 0)); self.z0 = z0; self.z1 = z1; self.t = thick
        d = self.b - self.a; self.len = d.length; self.ax = d.normalized(); self.n = V((self.ax.y, -self.ax.x, 0))
        self.key = key; self.mat = mat; self.ops = []; self.ao = ao; self.res = 10   # openings' outline segments (the head's arc)

    def P(self, u, z, out=0.):
        return self.a + self.ax * u + V((0, 0, z)) + self.n * out

    def add(self, **o):
        o.setdefault('kind', 'arch'); o.setdefault('fill', 'window'); o.setdefault('lit', 1.); o.setdefault('frame', .16)
        o.setdefault('sill', o['fill'] in ('window', 'glass', 'dark')); o.setdefault('mull', o['fill'] in ('window', 'glass') and o['w'] > .9)
        self.ops.append(o); return self

    def row(self, n, v, w, h, margin=None, **kw):
        """n openings evenly along the wall"""
        m = margin if margin is not None else self.len / n / 2
        for i in range(n):
            u = m + (self.len - 2 * m) * (i / max(1, n - 1)) if n > 1 else self.len / 2
            self.add(u=u, v=v, w=w, h=h, **kw)
        return self

    def build(self):
        g = self.g; col = coat(g, self.key, self.z0, self.z1, ao=self.ao)
        ops = sorted(self.ops, key=lambda o: o['u'])
        # the front with holes: strips between openings, and over/under each opening a bridge from its outline to the edge
        cuts = []
        for o in ops:
            pts = opening_outline(o['w'], o['h'], o['kind'], o.get('res', self.res))
            cuts.append((o['u'] - o['w'] / 2, o['u'] + o['w'] / 2, o, pts))
        u = 0.; g.new_part()
        F = lambda uu, zz: self.P(uu, zz, 0)
        for u0, u1, o, pts in cuts:
            if u0 > u + 1e-3: g.face([F(u, self.z0), F(u0, self.z0), F(u0, self.z1), F(u, self.z1)], self.mat, col)
            u = max(u, u1)
            zb = self.z0 + o['v']
            # split the outline at its leftmost/rightmost: the upper chain bridges to the top edge, the lower to the bottom
            up = [(o['u'] + p[0], zb + p[1]) for p in pts]
            lo_i = min(range(len(up)), key=lambda i: (up[i][0], up[i][1]))
            hi_i = max(range(len(up)), key=lambda i: (up[i][0], -up[i][1]))
            # walk counter-clockwise: from the rightmost going up and over to the leftmost is the upper chain
            chain_top = []; i = hi_i
            while True:
                chain_top.append(up[i])
                if i == lo_i: break
                i = (i + 1) % len(up)
            chain_bot = []; i = lo_i
            while True:
                chain_bot.append(up[i])
                if i == hi_i: break
                i = (i + 1) % len(up)
            # the top chain runs right -> left; bridge each segment to the wall's top edge at the same u
            for k in range(len(chain_top) - 1):
                (ua, za), (ub, zb_) = chain_top[k], chain_top[k + 1]
                if abs(ua - ub) < 1e-5: continue
                g.face([F(ua, za), F(ua, self.z1), F(ub, self.z1), F(ub, zb_)], self.mat, col)
            for k in range(len(chain_bot) - 1):
                (ua, za), (ub, zb_) = chain_bot[k], chain_bot[k + 1]
                if abs(ua - ub) < 1e-5: continue
                g.face([F(ua, self.z0), F(ub, self.z0), F(ub, zb_), F(ua, za)][::-1] if ua > ub else [F(ua, self.z0), F(ub, self.z0), F(ub, zb_), F(ua, za)], self.mat, col)
        if u < self.len - 1e-3: g.face([F(u, self.z0), F(self.len, self.z0), F(self.len, self.z1), F(u, self.z1)], self.mat, col)
        # the slab's ends and top (the thickness reads at the corners)
        for uu, s in [(0, -1), (self.len, 1)]:
            g.face([self.P(uu, self.z0, 0), self.P(uu, self.z0, -self.t), self.P(uu, self.z1, -self.t), self.P(uu, self.z1, 0)][::(1 if s > 0 else -1)], self.mat, col)
        g.face([self.P(0, self.z1, 0), self.P(self.len, self.z1, 0), self.P(self.len, self.z1, -self.t), self.P(0, self.z1, -self.t)], self.mat, col)
        for u0, u1, o, pts in cuts: self._opening(o, pts)
        return self

    def _opening(self, o, pts):
        g = self.g; zb = self.z0 + o['v']; d = self.t
        ring = [(o['u'] + p[0], zb + p[1]) for p in pts]
        front = [self.P(u, z, 0) for u, z in ring]; back = [self.P(u, z, -d) for u, z in ring]
        # the reveal: the wall's depth, painted darker toward the back (shadow ink)
        ink = lin(PAL['ink']); base = lin(PAL.get(self.key, self.key))
        g.new_part()
        for i in range(len(ring)):
            i2 = (i + 1) % len(ring)
            g.face([front[i], front[i2], back[i2], back[i]], self.mat, lambda p, base=base: srgb_mix(base, ink, .55 * min(1, max(0, -(p - self.a).dot(self.n)) / d)), smooth=False)
        fill = o['fill']
        if fill != 'open':
            g.new_part()
            # the pane sits at 70% of the reveal's depth: clear of the body behind the slab (no depth fight at distance)
            pane = [self.P(u, z, -d * .7) for u, z in ring]
            if fill == 'window':
                k = o['lit']; g.face(pane, 'city_window', [k, k * .96, k * .86])
            elif fill == 'glass':
                g.face(pane, 'city_glass', lambda p: srgb_mix(lin(GLASS_LO), lin(GLASS_HI), max(0, min(1, (p.z - zb) / o['h'])) ** 1.5))
            elif fill == 'door':
                g.face(pane, 'city_alloy', coat(g, '#5A4033', zb, zb + o['h'], ao=.3))
                # a small lit fanlight in the door's head, and a brass ring pull
                fl = opening_outline(o['w'] * .46, o['w'] * .36, 'oval', 6)
                g.face([self.P(o['u'] + p[0], zb + o['h'] - o['w'] * .5 + p[1] - o['w'] * .18, -d * .7 + .02) for p in fl], 'city_window', [1, .93, .8])
            else:
                g.face(pane, 'city_body', g.flat('ink', .9))
        if o.get('mull') and fill in ('window', 'glass'):
            # a brass mullion and a transom at the spring line, at the middle of the depth
            h = o['h']; w = o['w']; z_t = zb + (h - w / 2 if o['kind'] == 'arch' else h * .5)
            nv = o.get('grid', (1, 1))[0]; nh = o.get('grid', (1, 1))[1]
            for i in range(nv):
                uu = o['u'] - w / 2 + w * (i + 1) / (nv + 1)
                self._bar(V(self.P(uu, zb, -d * .6)), V(self.P(uu, zb + h * .98, -d * .6)), .04)
            for j in range(nh):
                zz = zb + (z_t - zb) * (j + 1) / nh if nh > 1 else z_t
                self._bar(V(self.P(o['u'] - w / 2, zz, -d * .6)), V(self.P(o['u'] + w / 2, zz, -d * .6)), .035)
        if o.get('frame', 0) > 0 and o['kind'] != 'hatch':
            self._frame(o, pts, zb)
        if o.get('sill'):
            sw = o['w'] + .34
            c = self.P(o['u'], zb, 0)
            sp = [self.P(o['u'] + uu, zb, oo) for uu, oo in [(-sw / 2, -.05), (sw / 2, -.05), (sw / 2, .2), (-sw / 2, .2)]]
            g.new_part()
            if area_sign([(p.x, p.y) for p in sp]) < 0: sp = sp[::-1]
            lo = [p - V((0, 0, .12)) for p in sp]; hi = [p + V((0, 0, .02)) for p in sp]
            loft(g, [lo, hi], self.mat, g.paint('cream', z0=zb - .2, z1=zb + .1, ao=0), cap_top=True, cap_bot=True, smooth=False)
        if o.get('awning'):
            awning_bow(g, self.P(o['u'], zb + o['h'] + .25, .05), self.ax, self.n, o['w'] + .9, 1.2, key=o.get('awning_key', 'coral'))

    def _bar(self, p0, p1, r):
        g = self.g; g.new_part()
        t = (p1 - p0).normalized(); s = t.cross(self.n).normalized() if abs(t.dot(self.n)) < .9 else V((1, 0, 0))
        q = [s * r, self.n * r, -s * r, -self.n * r]
        a = [p0 + x for x in q]; b = [p1 + x for x in q]
        for i in range(4):
            g.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], 'city_brass', g.flat('brass'), away=(p0 + p1) / 2)

    def _frame(self, o, pts, zb):
        """the frame band round the opening's sides and head, standing proud of the wall (its own colour)"""
        g = self.g; fw = o['frame']; out = .07
        outer = opening_outline(o['w'] + 2 * fw, o['h'] + fw, o['kind'], o.get('res', self.res))
        inner = pts
        if o['kind'] == 'arch':
            # skip the bottom edge (index 0 -> 1): the band runs up one side, over the head, down the other
            idx = list(range(1, len(inner))) + [0]
        else:
            idx = list(range(len(inner))) + [0]
        key = o.get('key', 'cream'); colr = g.paint(key, z0=zb, z1=zb + o['h'] + fw, ao=0)
        g.new_part()
        for k in range(len(idx) - 1):
            i, j = idx[k], idx[k + 1]
            if o['kind'] == 'arch' and i == 0: continue
            a0 = self.P(o['u'] + inner[i][0], zb + inner[i][1], out); a1 = self.P(o['u'] + inner[j][0], zb + inner[j][1], out)
            b0 = self.P(o['u'] + outer[i][0], zb + (outer[i][1] if o['kind'] != 'arch' or i > 1 else 0) , out)
            b1 = self.P(o['u'] + outer[j][0], zb + (outer[j][1] if o['kind'] != 'arch' or j > 1 else 0), out)
            g.face([a0, b0, b1, a1], self.mat, colr, away=a0 - self.n)
            # the band's outer edge, back to the wall
            g.face([b0, b1, b1 - self.n * out, b0 - self.n * out], self.mat, colr, away=(b0 + b1) / 2 - self.n * 5)
        # a keystone: a small proud block at the head's top
        if o['kind'] in ('arch', 'oval'):
            top = self.P(o['u'], zb + o['h'] + fw * .5, out + .04)
            g.box((top.x, top.y, top.z - fw * .7), (fw * 1.1 if abs(self.n.y) > .5 else .14, .14 if abs(self.n.y) > .5 else fw * 1.1, fw * 1.4), self.mat, g.paint('brass_lit' if self.mat == 'city_brass' else key, z0=top.z - 1, z1=top.z + .4, ao=0))


# ------------------------------------------------------------------------------------------------ the town's pieces
def awning_bow(g, centre, ax, n, w, depth, key='coral', sag=.22, mat='city_weft'):
    """a weft awning bowed down over an opening, projecting `depth`, its two ends curled up like a lifting strip; a brass
    rod under its front edge"""
    g.new_part()
    cols = 9; rows = 4
    grid = []
    for r in range(rows + 1):
        t = r / rows; row = []
        for c in range(cols + 1):
            s = c / cols - .5
            curl = max(0, abs(s) - .38) / .12
            x = s * w
            z = -t * depth * .45 - sag * math.sin(t * math.pi * .5) * (1 - (2 * s) ** 2) + curl * curl * .25 * t
            row.append(centre + ax * x + n * (t * depth) + V((0, 0, z)))
        grid.append(row)
    stripes = [lin(PAL.get(key, key)), lin('#F4EAD6')]
    for r in range(rows):
        for c in range(cols):
            colr = [x * (1.06 - .1 * r / rows) for x in stripes[c % 2]]
            g.face([grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]], mat, colr, smooth=True)
            g.face([grid[r + 1][c], grid[r + 1][c + 1], grid[r][c + 1], grid[r][c]], mat, [x * .7 for x in colr], smooth=True)
    # a scalloped front valance
    g.new_part()
    for c in range(cols):
        a, b = grid[rows][c], grid[rows][c + 1]
        m = (a + b) / 2 - V((0, 0, .22))
        g.face([a, b, m], mat, stripes[c % 2]); g.face([m, b, a], mat, [x * .75 for x in stripes[c % 2]])
    tube_line(g, [grid[rows][0], grid[rows][cols]], .025, 'city_brass', g.flat('brass'))


def tube_line(g, pts, r, mat, color, sides=6):
    g.new_part()
    pts = [V(p) for p in pts]; n = len(pts); rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); s = V((0, 0, 1)).cross(t)
        if s.length < 1e-3: s = V((1, 0, 0))
        s.normalize(); u = t.cross(s).normalized()
        rings.append([p + (s * math.cos(2 * math.pi * k / sides) + u * math.sin(2 * math.pi * k / sides)) * r for k in range(sides)])
    for i in range(n - 1):
        for k in range(sides):
            k2 = (k + 1) % sides
            g.face([rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]], mat, color, away=(pts[i] + pts[i + 1]) / 2, smooth=True)


def column(g, x, y, z0, h, r, mat='city_alloy', key='alloy', seg=10, capital=True, flare=1.6):
    """a column that ends in a bell flare at its foot, a band at 2 m if taller than 2.4 m (no straight run over 2 m), and a
    flared capital under what it carries"""
    prof = [(a, b + z0) for a, b in bell_profile(r, h, flare=flare)]
    if h > 2.4:
        k = int(h // 2.0)
        extra = []
        for i in range(1, k + 1):
            zz = z0 + h * i / (k + 1)
            extra += [(r, zz - .09), (r * 1.22, zz - .04), (r * 1.22, zz + .04), (r, zz + .09)]
        prof = sorted(prof[:-1] + extra, key=lambda q: q[1]) + [prof[-1]]
    if capital:
        top = prof[-1][1]
        prof = prof[:-1] + [(r, top - .35), (r * 1.25, top - .12), (r * 1.6, top)]
    g.lathe(prof, seg, mat, coat(g, key, z0, z0 + h, ao=.3), 1, 1, x, y, cap_top=True)


def pilaster(g, x, y, z0, h, w, d, mat='city_stone', key='cream', flare=.14, foot=False):
    prism(g, rplan(w, d, min(w, d) * .3, 2, x, y), z0, z0 + h, mat, coat(g, key, z0, z0 + h, ao=.4), ch=.04, flare=flare)
    if foot: brass_foot(g, x, y, z0, max(w, d) * .62, min(1.6, h * .14))


def brass_foot(g, x, y, z0, r, h, seg=14, heavy=False):
    """the bell flare at a vertical's foot in bellbrass: a concave skirt 1.8x the shaft at the ground, a bead at its top.
    (C1c) `heavy`: the concept sheet's foot, a trumpet bell 2.5x the shaft spreading over the ground, its lip rolled, made
    smooth by Blender's Subdivision Surface modifier"""
    if heavy:
        prof = [(r * 2.6, z0), (r * 2.35, z0 + h * .07), (r * 1.7, z0 + h * .24), (r * 1.25, z0 + h * .55), (r * 1.06, z0 + h * .86), (r * 1.2, z0 + h * .96), (r * 1.0, z0 + h * 1.02)]
        col = g.paint('brass', top='#F2D49A', z0=z0, z1=z0 + h, ao=0)
        g.modified(lambda s: s.lathe(prof, 7, 'city_brass', col, 1, 1, x, y, cap_top=False), [('SUBSURF', {'levels': 1, 'render_levels': 1})])   # a 7-sided cage, smoothed
        return
    prof = [(r * 1.85, z0), (r * 1.7, z0 + h * .08), (r * 1.38, z0 + h * .3), (r * 1.14, z0 + h * .62), (r * 1.04, z0 + h * .9), (r * 1.12, z0 + h * .95), (r * 1.1, z0 + h), (r * 1.0, z0 + h * 1.02)]
    g.lathe(prof, seg, 'city_brass', g.paint('brass', top='#F2D49A', z0=z0, z1=z0 + h, ao=.15), 1, 1, x, y, cap_top=False)


def great_column(g, x, y, z0, h, r, key='#F0CDB8', seg=14, heavy=True):
    """a tall saidstone column with a big brass bell foot, a brass band every 2.4 m and a flared brass capital"""
    # (C1c) entasis: the shaft swells a little a third of the way up and narrows toward its head
    g.lathe([(r * 1.0, z0), (r * 1.06, z0 + h * .3), (r * 1.04, z0 + h * .52), (r * .96, z0 + h * .76), (r * .9, z0 + h * .94), (r * .92, z0 + h)], seg, 'city_stone', coat(g, key, z0, z0 + h, ao=.2), 1, 1, x, y, cap_top=False)
    brass_foot(g, x, y, z0, r * 1.05, min(4.2, h * .26) if heavy else min(2.6, h * .16), seg, heavy=heavy)
    z = z0 + h * .16 + 2.0
    while z < z0 + h - 1.0:
        g.lathe([(r * 1.0, z - .07), (r * 1.1, z), (r * 1.0, z + .07)], seg, 'city_brass', g.flat('brass'), 1, 1, x, y, cap_top=False)
        z += 2.4
    top = z0 + h
    g.lathe([(r * 1.0, top - .5), (r * 1.15, top - .25), (r * 1.55, top - .05), (r * 1.7, top), (r * 1.6, top + .1)], seg, 'city_brass', g.paint('brass', top='#F2D49A', z0=top - .5, z1=top + .1, ao=0), 1, 1, x, y, cap_top=True)


def curl_roof(g, x0, x1, half_w, z_of_x, thick=.3, r=1.2, crown=.8, top_key=None, ribs=7, y0=0., n0=22, ny=10, nc=8, top_lit=None):
    """a roof of violet weft over brass ribs: a sheet along x whose spine follows z_of_x, crowned across, both ends rolling
    up and back into a curl (a strip of text lifting off a page); the underside shade ink-violet, the edges cream, brass
    ribs across the top and a brass lip along both long edges"""
    main = [(x0 + (x1 - x0) * i / n0, z_of_x(x0 + (x1 - x0) * i / n0)) for i in range(n0 + 1)]
    # (C1c) the curls roll further (1.65 turns of a half circle, not 1.3) and wider, so the roof's ends read as curls at 50 m
    r *= 1.35; SW = 1.65
    lc = [(main[0][0] + math.cos(-math.pi / 2 - k / nc * math.pi * SW) * r * (1 - .25 * k / nc), main[0][1] + r + math.sin(-math.pi / 2 - k / nc * math.pi * SW) * r * (1 - .25 * k / nc)) for k in range(nc, 0, -1)]
    rc = [(main[-1][0] + math.cos(-math.pi / 2 + k / nc * math.pi * SW) * r * (1 - .25 * k / nc), main[-1][1] + r + math.sin(-math.pi / 2 + k / nc * math.pi * SW) * r * (1 - .25 * k / nc)) for k in range(1, nc + 1)]
    path = lc + main + rc; i0 = len(lc); i1 = i0 + n0; n = len(path)
    nrm = []
    for i in range(n):
        a = V((*path[max(0, i - 1)], 0)); b = V((*path[min(n - 1, i + 1)], 0)); t = (b - a).normalized(); nrm.append((-t.y, t.x))
    ys = [y0 - half_w + k * 2 * half_w / ny for k in range(ny + 1)]
    cw = lambda i: max(0, 1 - (i0 - i) / 4) if i < i0 else (max(0, 1 - (i - i1) / 4) if i > i1 else 1.)
    def P(i, y, side):
        x, z = path[i]; z = z + crown * (1 - ((y - y0) / half_w) ** 2) * cw(i); k = thick if side else 0
        return V((x + nrm[i][0] * k, y, z + nrm[i][1] * k))
    top = coat(g, top_key or '#86749A', z_of_x(x0) - 1, z_of_x(x0) + 4, ao=0, top=top_lit or '#B4A2C2')   # (C1c) a dustier violet
    g.new_part()
    for i in range(n - 1):
        for k in range(len(ys) - 1):
            g.face([P(i, ys[k], 1), P(i, ys[k + 1], 1), P(i + 1, ys[k + 1], 1), P(i + 1, ys[k], 1)][::-1], 'city_weft', top, smooth=True)
    g.new_part()
    for i in range(n - 1):
        for k in range(len(ys) - 1):
            g.face([P(i, ys[k], 0), P(i, ys[k + 1], 0), P(i + 1, ys[k + 1], 0), P(i + 1, ys[k], 0)], 'city_stone', g.flat('#3A3060'), smooth=True)
    edge = coat(g, 'brass', 0, 30, ao=0)
    g.new_part()
    for y, s in ((ys[0], 1), (ys[-1], -1)):
        for i in range(n - 1):
            q = [P(i, y, 0), P(i + 1, y, 0), P(i + 1, y, 1), P(i, y, 1)]
            g.face(q if s > 0 else q[::-1], 'city_brass', edge)
    for i, s in ((0, 1), (n - 1, -1)):
        q = [P(i, y, 0) for y in ys] + [P(i, y, 1) for y in reversed(ys)]
        g.face(q if s > 0 else q[::-1], 'city_brass', edge)
    for k in range(ribs):
        i = i0 + round((k + .5) / ribs * n0)
        g.ribbon([P(i, y, 1) + V((0, 0, .03)) for y in ys], .18, .06, 'city_brass', g.paint('brass', top='#F2D49A', z0=0, z1=30, ao=0), curl=.15)
    for y in (ys[0] + .05, ys[-1] - .05):
        g.ribbon([P(i, y, 1) + V((0, 0, .02)) for i in range(n)], .12, .05, 'city_brass', g.paint('brass', top='#F2D49A', z0=0, z1=30, ao=0))
    return P



def cornice(g, pts, z, width, thick, mat='city_stone', key='cream', curl=.25, up=None):
    """a ribbon cornice along a run of 2D points at height z, standing `width` out (a flat band whose ends curl)"""
    path = [V((p[0], p[1], z)) for p in pts]
    g.ribbon(path, width, thick, mat, g.paint(key, z0=z - .5, z1=z + .3, ao=0), up=V((0, 0, 1)) if up is None else up, curl=curl)


def rail(g, pts, z, h=1.05, post_every=1.4, mat='city_brass', key='brass', curl=.18):
    """a balcony rail: flared posts, a ribbon top rail that curls at its ends, one thin mid bar"""
    path = [V((p[0], p[1], z)) for p in pts]
    L = sum((path[i + 1] - path[i]).length for i in range(len(path) - 1))
    n = max(2, int(L / post_every) + 1)
    # posts at even spacing along the path
    def at(t):
        d = t * L
        for i in range(len(path) - 1):
            s = (path[i + 1] - path[i]).length
            if d <= s or i == len(path) - 2: return path[i].lerp(path[i + 1], min(1, d / max(s, 1e-6)))
            d -= s
    for i in range(n):
        p = at(i / (n - 1))
        g.lathe([(a, b + z) for a, b in bell_profile(.035, h, flare=1.7)], 6, mat, g.flat(key), 1, 1, p.x, p.y, cap_top=True)
    g.ribbon([p + V((0, 0, h)) for p in path], .12, .03, mat, g.paint(key + '_lit' if key + '_lit' in PAL else key, z0=z, z1=z + h, ao=0), curl=curl)
    tube_line(g, [p + V((0, 0, h * .5)) for p in path], .014, mat, g.flat(key))


def balcony(g, cx, cy, z, w, d, yaw, key='cream', rail_key='brass', curl=True):
    """a ribbon balcony: a slab with a thick rolled edge whose front corners curl up, a rail on its three open sides"""
    c, s = math.cos(yaw), math.sin(yaw)
    R = lambda x, y: (cx + c * x - s * y, cy + s * x + c * y)
    plan = [R(x, y) for x, y in rplan(w, d, d * .45, 4, 0, -d / 2)]
    slab(g, plan, lambda x, y: z - .22, .22, 'city_stone', coat(g, key, z - .5, z, ao=0))
    # a bracket under it: two curved brass struts
    for sx in (-1, 1):
        p0 = V((*R(sx * w * .35, 0), z - 1.1)); p1 = V((*R(sx * w * .35, -d * .7), z - .22))
        mid = V((*R(sx * w * .35, -d * .15), z - .55))
        tube_line(g, [p0, mid, p1], .05, 'city_brass', g.flat('brass'))
    pts = [R(-w / 2 + .1, -.1), R(-w / 2 + .1, -d + .2), R(w / 2 - .1, -d + .2), R(w / 2 - .1, -.1)]
    rail(g, pts, z, 1.0, 1.2, key=rail_key, curl=.2 if curl else 0)


def bell_vent(g, x, y, z, h=1.6, r=.22, key='brass'):
    """roof gear: a little bell-flared vent with a cap"""
    g.lathe([(a, b + z) for a, b in bell_profile(r, h, top=r * .9)], 8, 'city_brass', coat(g, key, z, z + h, ao=0), 1, 1, x, y)
    g.lathe([(r * 1.7, z + h), (r * 1.5, z + h + .18), (r * .5, z + h + .38), (.001, z + h + .42)], 8, 'city_brass', g.flat('brass_lit'), 1, 1, x, y)


def horn(g, base, direction, length, mouth, mat='city_brass', key='brass', seg=12):
    """a listening horn: a slim neck opening into a wide bell mouth (lathe along a direction)"""
    g.new_part()
    d = V(direction).normalized(); s = d.cross(V((0, 0, 1)))
    if s.length < 1e-3: s = V((1, 0, 0))
    s.normalize(); u = s.cross(d).normalized()
    prof = [(mouth * .14, 0), (mouth * .13, .45), (mouth * .18, .7), (mouth * .32, .86), (mouth * .5, .95), (mouth * .54, 1.0), (mouth * .47, .985)]
    rings = []
    for r, t in prof:
        c = V(base) + d * (t * length)
        rings.append([c + (s * math.cos(2 * math.pi * k / seg) + u * math.sin(2 * math.pi * k / seg)) * r for k in range(seg)])
    col = coat(g, key, base[2], base[2] + 3, ao=0)
    for j in range(len(rings) - 1):
        for k in range(seg):
            k2 = (k + 1) % seg
            g.face([rings[j][k], rings[j][k2], rings[j + 1][k2], rings[j + 1][k]], mat, col, smooth=True)
    # the mouth's dark throat
    g.face(list(reversed(rings[-1])), 'city_body', g.flat('ink', .8))


def sign_board(g, centre, ax, n, w, h, rows=2, frame='brass'):
    """a sign in the town's lettering: a dark pane in a brass frame with glyph strokes of hard light (never Latin letters),
    a read-count tick at its lower right"""
    g.new_part()
    c = V(centre)
    P = lambda u, v, o=0.: c + ax * u + V((0, 0, v)) + n * o
    g.face([P(-w / 2, -h / 2, .02), P(w / 2, -h / 2, .02), P(w / 2, h / 2, .02), P(-w / 2, h / 2, .02)], 'city_body', g.flat('#0E2A2E'), away=c - n)
    fr = .07
    for (u0, v0, u1, v1) in [(-w / 2 - fr, -h / 2 - fr, w / 2 + fr, -h / 2), (-w / 2 - fr, h / 2, w / 2 + fr, h / 2 + fr), (-w / 2 - fr, -h / 2, -w / 2, h / 2), (w / 2, -h / 2, w / 2 + fr, h / 2)]:
        g.box(tuple(P((u0 + u1) / 2, v0, .02)), (abs(u1 - u0) if abs(ax.x) > .5 else .06, .06 if abs(ax.x) > .5 else abs(u1 - u0), v1 - v0), 'city_brass', g.flat(frame))
    for r in range(rows):
        v = h / 2 - h * (r + 1) / (rows + 1); u = -w / 2 + w * .08
        while u < w / 2 - w * .1:
            L = g.rnd.uniform(.04, .16) * w
            if u + L > w / 2 - w * .08: break
            th = h * .028
            g.face([P(u, v - th, .045), P(u + L, v - th, .045), P(u + L, v + th, .045), P(u, v + th, .045)], 'city_light', [.62, .62, .62], away=c - n * 5)
            # a glyph's hook: a short stroke up or down from the line
            if g.rnd.random() < .5:
                hu = u + L * g.rnd.uniform(.2, .8); dv = th * g.rnd.choice([-3, 3])
                g.face([P(hu, v, .046), P(hu + th * 1.2, v, .046), P(hu + th * 1.2, v + dv, .046), P(hu, v + dv, .046)], 'city_light', [.62, .62, .62], away=c - n * 5)
            u += L + g.rnd.uniform(.025, .07) * w
    g.face([P(w / 2 - .14, -h / 2 + .06, .045), P(w / 2 - .06, -h / 2 + .06, .045), P(w / 2 - .06, -h / 2 + .14, .045), P(w / 2 - .14, -h / 2 + .14, .045)], 'city_light', [1, 1, 1], away=c - n * 5)


def lamp_bracket(g, base, n, z_top, reach=.8):
    """a wall lamp: a brass arm curling out of the wall with a lumen in a little bell"""
    b = V(base)
    tube_line(g, [b, b + n * reach * .5 + V((0, 0, .25)), b + n * reach + V((0, 0, .1))], .035, 'city_brass', g.flat('brass'))
    tip = b + n * reach
    g.lathe([(.16, tip.z - .05), (.13, tip.z + .06), (.06, tip.z + .16), (.001, tip.z + .2)], 8, 'city_brass', g.flat('brass_lit'), 1, 1, tip.x, tip.y)
    g.blob((tip.x, tip.y, tip.z - .12), .1, 'city_window', [1, .95, .8], 1)


def grime(g, key, z0, z1, streak=.0):
    """a wall coat whose foot is darker and whose colour drifts in broad patches (vertex-colour grime)"""
    base = coat(g, key, z0, z1, ao=.9)
    rnd = g.rnd; ph = [rnd.uniform(0, 6.28) for _ in range(4)]
    ink = lin(PAL['ink'])
    def f(p):
        c = base(p)
        w = .5 + .5 * math.sin(p.x * .7 + ph[0]) * math.sin(p.y * .9 + ph[1]) * math.sin(p.z * .35 + ph[2])
        return srgb_mix(c, ink, .1 * w)
    return f


# ------------------------------------------------------------------------------------------------ street buildings (C1b, part C)
ROOF_KEYS = ['#7E6AA6', '#7E6AA6', '#B98A9A', '#8E7AB4']


def street_house(g, w, d, h, floors, key=None, cx=0., roof=0, door=True, crown=False, hatch=True):
    """a street building at half the heroes' detail: a darker flared street storey, a rounded rose saidstone body with a
    front facade of arched windows per floor (glass by day, some lit), one window a floor on each side, a cream band at
    each floor, brass bell feet at the front corners, a door under an awning, and a violet (or dusty rose) weft roof whose
    ends curl over brass ribs. Origin at the ground centre (cx along x for rows), front -y."""
    key = key or WALL; rnd = g.rnd; r = min(w, d) * .22
    fh = h / floors
    prism(g, rplan(w + .3, d + .3, r + .15, 3, cx, 0), 0, .7, 'city_stone', coat(g, 'stone_shade', 0, .8, ao=.4), ch=.04, flare=.18)
    prism(g, rplan(w - .5, d - .5, r * .8, 3, cx, 0), .6, h, 'city_stone', grime(g, key, 0, h), ch=0, top=False)
    fr = Facade(g, (cx - w / 2 + r, -d / 2), (cx + w / 2 - r, -d / 2), .6, h, thick=.28, key=key, mat='city_stone')
    L = w - 2 * r; n = 3 if L > 5.5 else (2 if L > 2.6 else 1)
    for f in range(floors):
        for i in range(n):
            u = L * (i + 1) / (n + 1)
            if f == 0 and door and i == (n - 1) // 2:
                fr.add(u=u, v=0, w=1.15, h=min(2.5, fh - .3), kind='arch', fill='door', awning=True, awning_key=ROOF_KEYS[(roof + i) % 4], frame=.12, res=6)
                continue
            if f == 0 and hatch and n > 1:
                fr.add(u=u, v=.4, w=min(1.8, L / (n + 1) * .8), h=min(1.6, fh - 1.0), kind='hatch', fill='window', lit=.5 + .4 * rnd.random(), frame=0, mull=False)
                continue
            lit = rnd.random(); fill = 'window' if lit < .45 else 'glass'
            ww = min(.9, L / (n + 1) * .6)
            fr.add(u=u, v=.55, w=ww, h=min(ww * 1.9, fh - 1.0), kind='arch', fill=fill, lit=.3 + .6 * rnd.random(), frame=.1 if f == 0 else 0, mull=False, sill=False, res=5)
    # floors: shift each floor's openings up by the floor height (built as one slab per floor so reveals stay simple)
    ops = fr.ops; fr.ops = []
    per = len(ops) // max(1, floors)
    for f in range(floors):
        sub = Facade(g, (cx - w / 2 + r, -d / 2), (cx + w / 2 - r, -d / 2), .6 + f * fh, min(h, .6 + (f + 1) * fh), thick=.28, key=key, mat='city_stone')
        for o in ops[f * per:(f + 1) * per]:
            sub.ops.append(dict(o))
        sub.build()
    for sgn in (-1, 1):
        sd = Facade(g, (cx + sgn * w / 2, -sgn * (d / 2 - r)), (cx + sgn * w / 2, sgn * (d / 2 - r)), .6, h, thick=.24, key=key, mat='city_stone')
        if d - 2 * r > 1.4:
            for f in range(floors):
                sd.add(u=(d - 2 * r) / 2, v=f * fh + .7, w=.65, h=min(1.25, fh - 1.1), kind='oval', fill='glass' if (f + sgn) % 2 else 'window', lit=.5, frame=0, mull=False, sill=False, res=4)
        sd.build()
    for f in range(1, floors):
        z = .6 + f * fh
        prism(g, rplan(w + .1, d + .1, r + .05, 3, cx, 0), z - .12, z + .06, 'city_stone', coat(g, 'cream', z - .2, z + .1, ao=0), ch=.03)
    for sx in (-1, 1):
        brass_foot(g, cx + sx * (w / 2 - .05), -d / 2 - .05, 0, .22, 1.0, seg=8)
    zt = h
    curl_roof(g, cx - w / 2 - .25, cx + w / 2 + .25, d / 2 + .5, lambda x: zt + .25 + .35 * ((x - cx) / (w / 2)) ** 2, thick=.22, r=.55,
              crown=.45, top_key=ROOF_KEYS[roof % 4], ribs=2 if w < 6 else 3, n0=6, ny=4, nc=4)
    if crown:
        # the building's one rare word: a held-note lantern on the roof (a slim brass bell with a lit core)
        g.lathe([(a, b + zt + .6) for a, b in bell_profile(.3, 2.2, top=.25)], 8, 'city_brass', g.paint('brass', top='#F2D49A', z0=zt, z1=zt + 3, ao=0), 1, 1, cx + w * .2, .3)
        g.blob((cx + w * .2, .3, zt + 3.1), .38, 'city_window', [1, .95, .8], 1)
    return zt
