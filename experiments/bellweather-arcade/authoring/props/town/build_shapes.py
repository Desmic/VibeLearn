"""TN1: the six shapes of docs/TOWN-SHAPES.md as simple built models, and their stills (colour and flat black). (task TN1)
usage: blender -b -t 4 --factory-startup --python build_shapes.py -- <outdir> [quick] [only=gateway,rail]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from town_lib import *
import town_lib
a = sys.argv[sys.argv.index("--") + 1:]; OUTD = a[0]; Q = "quick" in a; only = next((x[5:].split(",") for x in a if x.startswith("only=")), None); os.makedirs(OUTD, exist_ok=True)

LIT = ("gold", "ember")
STONE4 = (("stone", "cream"), ("cream", "blush"), ("lilac", "slate"), ("lilac", "slate"))      # the four sides of a standing fold: left, front lit, right, back


def leg(foot, mid, top, tones=STONE4, n=30, **kw):
    """a standing fold from three or more rings of (left, front crease, right, back crease)"""
    return limb([foot, *mid, top], tones, n=n, **kw)


def bell(x, y, z, r):
    """a bell keeps its own curve: rings of brass"""
    prof = [(.10, 0), (.34, -.10), (.50, -.45), (.62, -.95), (.80, -1.35), (1.0, -1.55)]; v = []
    rows = np.array([[(x + math.cos(t) * r * q, y + r * h, z + math.sin(t) * r * q) for t in np.linspace(0, 2 * math.pi, 16, endpoint=False)] for q, h in prof])
    g, d = srgb("#ffd06a"), srgb("#b06a2c"); return [skin(rows, [0] * 16, {0: (g, d)}, own=1.), skin(np.array([[(x + a_ * .012, y0, z + b_ * .012) for a_, b_ in ((1, 0), (0, 1), (-1, 0), (0, -1))] for y0 in (y, y + .42)]), [0] * 4, {0: (d, d)}, own=1.)]


def hung(P, x, z, y0, up=9):
    """how high the stone is over (x, z)"""
    from way_lib import surface
    h = surface(P).ray_cast(Vector((x, y0, z)), Vector((0, 1, 0)), up); return h[0].y if h[0] is not None else None


def gate_stone(k=1.):
    """the court's gate: two folded sheets that lean together, each a wall that turns into a roof in one fold (origin = 1.1, .13, -4.4 in the
    game; feet inside the court's two big solids). k: how finely it is cut (the copy for phones has less)"""
    n, s = round(66 * k), max(2, round(5 * k))
    west = sheet([[(-2.42, 0, -.86), (-2.46, 1.6, -1.0), (-2.45, 3.0, -1.75), (-2.15, 4.15, -2.9), (.1, 4.6, -3.5), (2.8, 5.5, -3.0), (5.8, 6.7, -2.0), (9.0, 8.75, -.85)],
                  [(-3.37, 0, -.30), (-3.22, 1.6, -.5), (-2.98, 3.3, -.95), (-2.6, 5.15, -1.6), (-.1, 6.05, -1.95), (2.8, 6.7, -1.75), (5.8, 7.45, -1.3), (9.0, 8.8, -.82)],
                  [(-3.39, 0, .32), (-3.32, 1.6, .36), (-3.15, 3.2, .42), (-2.85, 4.7, .55), (-.2, 5.45, .60), (2.7, 6.2, .25), (5.8, 7.2, -.4), (9.0, 8.8, -.79)],
                  [(-2.38, 0, .87), (-2.50, 1.6, 1.15), (-2.72, 2.75, 1.85), (-2.75, 3.25, 2.75), (-.3, 3.65, 3.3), (2.5, 4.85, 2.6), (5.7, 6.55, .8), (9.0, 8.75, -.75)]],
                 (Turn("lilac", "slate", "wine", "plum"), Turn("stone", "cream", "ember", "ember"), Turn("cream", "cream", "red", "wine")),
                 (Turn("lilac", "slate", "plum", "plum"), Turn("blush", "lilac", "plum", "blush"), Turn("stone", "blush", "wine", "ember")), thick=(.34, .30, .24, .20, .16), n=n, sub=s, sag=(.03, .02, .10), turn=3)
    east = sheet([[(3.33, 0, -.86), (3.05, 1.6, -1.0), (2.6, 3.1, -1.5), (2.2, 4.35, -2.2), (4.0, 4.55, -2.0), (6.0, 5.0, -1.3), (8.0, 5.85, -.62)],
                  [(2.37, 0, -.32), (2.16, 1.6, -.42), (1.78, 3.2, -.65), (1.35, 5.55, -.95), (3.6, 5.4, -1.05), (5.8, 5.5, -.9), (8.0, 5.9, -.60)],
                  [(2.38, 0, .34), (2.22, 1.6, .40), (1.85, 3.2, .52), (1.40, 5.10, .70), (3.6, 5.0, .70), (5.8, 5.25, .30), (8.0, 5.9, -.55)],
                  [(3.36, 0, .87), (3.22, 1.6, 1.0), (2.90, 2.8, 1.5), (2.45, 3.55, 2.0), (4.1, 4.1, 2.0), (6.0, 4.75, 1.1), (8.0, 5.85, -.52)]],
                 (Turn("slate", "lilac", "wine", "plum"), Turn("blush", "stone", "ember", "red"), Turn("cream", "stone", "red", "wine")),
                 (Turn("slate", "slate", "plum", "plum"), Turn("lilac", "slate", "plum", "blush"), Turn("stone", "blush", "wine", "ember")), thick=(.34, .28, .22, .16), n=round(54 * k), sub=s, sag=(.03, .0, .09), turn=3)
    return [west, east]


GATE_BELLS = ((-.77, .17, 2.84), (-.31, .22, 2.6), (.15, .30, 2.3), (.61, .24, 2.6), (1.07, .19, 2.84))      # (the stills' own; in the game they are the story's)


def gate_lit(k=1.):
    """the warm room in the gap between the two roofs, behind their curling sides"""
    return sheet([[(1.7, 5.75, .15), (3.3, 6.15, .1), (5.0, 6.65, -.1), (6.9, 7.35, -.5)], [(1.7, 4.95, .30), (3.3, 4.95, .35), (4.6, 5.02, .2), (5.9, 5.2, .05)]], (LIT,), (LIT,), thick=.03, n=round(22 * k))


def between(S, A, B):
    """a blade from A to B, its ends moved to just inside the stone met below and above its middle"""
    A, B = Vector(A), Vector(B); m, d = (A + B) / 2, (B - A).normalized(); up, dn = S.ray_cast(m, d, 4)[0], S.ray_cast(m, -d, 4)[0]; return (dn or A) - d * .03, (up or B) + d * .03


def gate_bars(P):
    """the dark blades between the panes, leaning, at uneven steps; each ends just inside the stone above and below it"""
    from way_lib import surface
    S, out = surface(P), []
    for (x0, y0, z0), (x1, y1, z1) in (((2.75, 4.9, .43), (2.95, 6.2, .2)), ((3.6, 4.9, .42), (4.0, 6.5, .14)), ((4.25, 4.9, .36), (4.75, 6.75, .05)), ((5.35, 5.0, .22), (6.15, 7.2, -.24))):
        (x0, y0, z0), (x1, y1, z1) = between(S, (x0, y0, z0), (x1, y1, z1))
        out.append(limb([[(x - .035, y, z), (x, y, z + .05), (x + .035, y, z), (x, y, z - .05)] for x, y, z in ((x0, y0, z0), (x1, y1, z1))], (("plum", "wine"),) * 4, n=3, sub=1, own=1.))
    return out


def threads(P, xs, z, foot, w=.008):
    out = []
    for x in xs:
        y = hung(P, x, z, foot + .05)
        if y: out.append(limb([[(x + a_ * w, y0, z + b_ * w) for a_, b_ in ((1, 0), (0, 1), (-1, 0), (0, -1))] for y0 in (foot, y + .06)], (("ink", "ink"),) * 4, n=2, sub=1, own=1.))
    return out


def gateway():
    P = gate_stone(); stone = list(P)
    for x, r, y in GATE_BELLS: P += bell(x, y, 2.3, r)
    P += gate_bars(stone) + threads(stone, [b_[0] for b_ in GATE_BELLS], 2.3, 2.95)
    return P, [gate_lit()], dict(pos=(-4.4, 1.9, 16.5), look=(1.3, 4.1, 0), fov=33, people=[(-1.7, 0, 3.6), (.9, 0, .6)])


def wall_end():
    P = []
    # the wall comes from the left, low, and its last length runs out over the drop: that is the ledge
    P.append(limb([[(-3.4, -.6, .75), (-3.4, .45, .85), (-3.4, .80, .1), (-3.4, -.6, -.6)], [(-1.7, -.6, .55), (-1.5, .30, 1.05), (-1.8, .92, .2), (-1.7, -.6, -.6)], [(-.2, -.35, .35), (.35, .42, .95), (-.1, 1.0, .1), (-.2, -.4, -.6)], [(1.0, .35, .15), (1.35, .72, .55), (1.1, 1.08, .0), (1.0, .4, -.4)], [(2.45, 1.16, .02), (2.47, 1.17, .04), (2.45, 1.19, .0), (2.44, 1.16, -.02)]],
                  (("cream", "blush"), ("cream", "cream"), ("lilac", "slate"), ("slate", "slate")), n=33, hollow=(.05, .02, .0, 0), crisp=True))
    # and turns back over itself, and out again to a point
    P.append(limb([[(-1.75, .55, .30), (.35, .45, .74), (1.30, .70, .05), (.0, .6, -.5)], [(-.55, 1.32, .25), (.35, 1.22, .70), (.75, 1.35, .05), (.1, 1.3, -.40)], [(-.75, 1.78, .20), (.55, 1.62, .66), (1.25, 1.70, .0), (.3, 1.75, -.42)], [(.65, 2.22, .10), (1.35, 1.98, .40), (1.75, 1.98, -.05), (1.2, 2.18, -.3)], [(3.1, 3.12, .0), (3.12, 3.09, .02), (3.13, 3.08, .0), (3.11, 3.1, -.02)]],
                  (("blush", "cream"), ("lilac", "ember"), ("slate", "slate"), ("lilac", "cream")), n=37, hollow=(.03, .06, .03, 0), crisp=True))
    P += bush((-.05, 1.82, .05), .42, 26, .22, 3, flat=.75) + bush((-1.55, .90, .15), .42, 26, .22, 5, flat=.75) + bush((1.45, 1.08, .1), .24, 12, .18, 6)
    return P, [], dict(pos=(-1.9, 1.5, 10.2), look=(-.05, 1.15, 0), fov=26, people=[(-2.75, -.6, 1.5)], floor=-.6)


def roof():
    """an ordinary house: two sails, long and low, of unequal length, the longer one below and pushed far past the other"""
    P = []
    P.append(leg([(-2.6, 0, .3), (-1.9, 0, 1.15), (-1.3, 0, .3), (-1.8, 0, -1.3)], [[(-2.5, 1.0, .2), (-1.6, 1.0, .95), (-1.1, 1.0, .25), (-1.6, 1.0, -1.2)]], [(-2.6, 1.75, .1), (-.9, 1.85, .85), (-.3, 2.1, .2), (-1.2, 2.2, -1.3)], hollow=(.05, .04, .08, .03)))
    P.append(leg([(2.3, 0, .4), (2.8, 0, 1.1), (3.7, 0, .1), (2.9, 0, -1.3)], [[(2.3, 1.2, .3), (3.1, 1.2, .9), (4.0, 1.2, 0), (3.0, 1.2, -1.2)]], [(1.4, 2.4, .1), (3.6, 2.75, .8), (5.6, 3.3, -.1), (3.4, 2.9, -1.3)], hollow=(.10, .04, .05, .03)))
    RED = dict(top=(("wine", "plum"), ("ember", "ember"), ("red", "wine")), under=(("plum", "plum"), ("plum", "blush"), ("wine", "ember")))
    P.append(sheet([[(-4.2, 1.55, -.7), (-2.6, 2.3, -1.9), (0, 2.65, -2.2), (3.2, 3.0, -1.9), (6.4, 3.9, -1.0), (9.6, 5.5, -.1)], [(-4.2, 1.6, -.65), (-2.5, 2.75, -1.1), (.1, 3.25, -1.2), (3.3, 3.55, -1.0), (6.5, 4.3, -.6), (9.6, 5.54, -.07)],
                    [(-4.2, 1.6, -.58), (-2.6, 2.4, -.1), (0, 2.85, .1), (3.2, 3.25, .1), (6.4, 4.1, -.1), (9.6, 5.53, -.03)], [(-4.2, 1.55, -.53), (-2.8, 1.6, .95), (-.2, 1.9, 1.55), (3.0, 2.35, 1.45), (6.3, 3.5, .7), (9.6, 5.5, 0)]], thick=.19, n=60, sag=(.02, .02, .13), **RED))
    P.append(sheet([[(-2.1, 3.7, -1.2), (-.9, 4.25, -2.1), (1.0, 4.55, -2.2), (3.1, 5.05, -1.8), (5.4, 6.4, -.9)], [(-2.1, 3.75, -1.15), (-.8, 4.7, -1.4), (1.1, 5.1, -1.4), (3.2, 5.5, -1.2), (5.4, 6.44, -.87)],
                    [(-2.1, 3.75, -1.08), (-.9, 4.4, -.4), (1.0, 4.75, -.2), (3.1, 5.2, -.3), (5.4, 6.43, -.83)], [(-2.1, 3.7, -1.03), (-1.1, 3.75, .5), (.8, 4.0, .9), (3.0, 4.6, .6), (5.4, 6.4, -.8)]], thick=.16, n=48, sag=(.02, .02, .13), **RED))
    g = [(-.7, 4.1, .0), (1.0, 4.4, .15), (2.6, 4.75, .05), (3.7, 5.2, -.2)]; lit = [sheet([g, [(a_ + .1, b_, c_) for a_, b_, c_ in ((-.7, 2.7, -.05), (1.0, 2.95, .0), (2.6, 3.1, -.05), (3.7, 3.3, -.3))]], (("gold", "gold"),), (LIT,), thick=.02, n=16),
           sheet([[(-1.2, 2.3, .25), (.5, 2.5, .3), (2.8, 2.75, .25)], [(-1.6, 0, .25), (.5, 0, .3), (2.9, 0, .25)]], (("gold", "gold"),), (("gold", "gold"),), thick=.02, n=10)]
    from way_lib import surface
    S = surface(P)
    for x0, x1, y0, y1, z in ((-.35, -.1, 2.85, 4.2, .14), (.3, .5, 2.9, 4.3, .2), (.75, 1.0, 2.95, 4.4, .24), (1.7, 1.9, 3.0, 4.55, .2), (2.5, 2.75, 3.1, 4.75, .13), (-.7, -.6, 0, 2.35, .36), (.15, .3, 0, 2.5, .4), (1.45, 1.7, 0, 2.6, .4)):
        A, B = between(S, (x0, y0, z), (x1, y1, z)); (x0, y0), (x1, y1) = (A.x, max(y0, A.y)), (B.x, min(y1 + .4, B.y))
        P.append(limb([[(x - .03, y, z), (x, y, z + .04), (x + .03, y, z), (x, y, z - .04)] for x, y in ((x0, y0), (x1, y1))], (("plum", "wine"),) * 4, n=3, sub=1, own=1.))
    return P, lit, dict(pos=(-4.6, 1.9, 17.5), look=(2.4, 3.1, 0), fov=35, people=[(-3.1, 0, 2.1), (.9, 0, 1.6)])


def rail():
    P = []
    # the deck's edge is a fold too: it runs out past the last post
    P.append(sheet([[(-3.0, 0, -1.6), (-1.5, 0, -1.6), (.4, .02, -1.5), (1.8, .10, -1.0), (3.5, .40, -.1)], [(-3.0, .0, .16), (-1.5, .0, .2), (.4, .03, .3), (1.8, .11, .3), (3.5, .41, -.06)], [(-3.0, -.26, .30), (-1.5, -.30, .42), (.4, -.27, .5), (1.8, -.04, .42), (3.5, .40, -.03)]], (("stone", "cream"), ("lilac", "slate")), (("slate", "slate"), ("slate", "slate")), thick=.25, n=36))
    # leaning blades: a broad one at each bay's end (1.4 m, 1.6 m, 1.4 m: the lengths the court's rail is cut to at the gap), a slim one somewhere between, never in the middle
    for i, (x, w, ln, h) in enumerate(((-2.95, .38, .26, .92), (-2.4, .20, .30, .93), (-1.55, .38, .30, .96), (-.62, .22, .34, .99), (.05, .38, .36, 1.03), (.62, .20, .42, 1.06), (1.45, .34, .52, 1.14))):
        P.append(limb([[(x - w * .5, 0, 0), (x + w * .1, 0, .10), (x + w * .5, 0, 0), (x, 0, -.08)], [(x - w * .16 + ln * .3, h * .5, 0), (x + ln * .42, h * .5, .045), (x + w * .10 + ln * .4, h * .5, 0), (x + ln * .4, h * .5, -.035)], [(x - w * .2 + ln, h, 0), (x + ln, h, .045), (x + w * .30 + ln, h, 0), (x + ln, h, -.045)]], STONE4, n=14, sub=2, hollow=.0))
    # the hand's edge: a flat fold that leaves the last post, lifts, turns its curling side over and comes to a point
    P.append(sheet([[(-3.0, .95, -.14), (-1.6, .97, -.15), (0, 1.03, -.15), (1.5, 1.18, -.16), (2.6, 1.52, -.14), (3.5, 2.12, -.02)], [(-3.0, .99, .0), (-1.6, 1.01, .0), (0, 1.07, .0), (1.5, 1.22, .02), (2.6, 1.55, .04), (3.5, 2.13, 0)], [(-3.0, .84, .13), (-1.6, .85, .14), (0, .90, .15), (1.5, 1.02, .18), (2.6, 1.32, .16), (3.5, 2.11, .02)]], (("ember", "ember"), ("red", "red")), (("wine", "wine"), ("wine", "ember")), thick=.05, n=48, sub=3, edge=.5))
    return P, [], dict(pos=(-2.4, 1.75, 8.6), look=(.35, .82, 0), fov=29, people=[(-1.55, 0, -.7)], floor=-.45)


def planter():
    P = []; R = lambda s: [(x * s, y, z * s) for x, y, z in ()]
    lo = [(-1.0, 0, .1), (-.35, 0, .55), (.55, 0, .3), (.2, 0, -.5)]
    # outside, over the lip, and down inside: one skin
    P.append(limb([lo, [(-1.25, .32, .12), (-.30, .28, .72), (.95, .34, .34), (.25, .3, -.62)], [(-1.62, .62, .14), (-.25, .50, .95), (2.05, 1.02, .30), (.3, .62, -.8)]], (("cream", "stone"), ("blush", "cream"), ("slate", "lilac"), ("lilac", "slate")), n=20, hollow=(.05, .07, .05, .02)))
    P.append(sail([(-1.66, .64, .10), (-.7, .66, -.42), (.3, .66, -.84), (1.2, .80, -.25), (2.12, 1.06, .28)], [(-1.62, .60, .14), (-.65, .54, .02), (.2, .52, .0), (1.1, .68, .1), (2.10, 1.04, .30)], [(-1.66, .64, .18), (-.95, .60, .62), (-.25, .54, 1.0), (.95, .76, .68), (2.12, 1.06, .33)], thick=.05, n=30, top=(("soil", "soil"), ("soil", "soil")), under=(("slate", "slate"), ("slate", "slate"))))
    rm = [(-1.68, .66, .14), (-.95, .62, .62), (-.25, .56, 1.0), (.95, .78, .68), (2.2, 1.10, .31)]; bk = [(-1.68, .66, .14), (-.7, .68, -.42), (.3, .68, -.86), (1.2, .82, -.25), (2.2, 1.10, .31)]
    for q, d in ((rm, -1), (bk, 1)):
        q = np.array(q); inn = np.array([0, 0, .10 * d]); f = np.array([.15, 1, 1, 1, .1])[:, None]
        P.append(sail(q + inn * f, q + np.array([0, .035, 0]) * f, q - inn * f * .35, thick=.06, n=30, sub=2, top=(("stone", "cream"), ("rim", "rim")), under=(("lilac", "lilac"), ("stone", "stone"))))
    P += bush((-.25, .66, .1), .60, 44, .30, 8, greens=.10, flat=.95, lean=(.2, .2, 0)) + bush((.65, .76, .05), .40, 20, .26, 9, flat=.8) + bush((-.95, .62, .1), .3, 12, .28, 10, greens=.6)
    return P, [], dict(pos=(-1.2, 1.7, 7.4), look=(-.1, .82, 0), fov=25, people=[(-1.75, 0, -.9)])


def lamp():
    P = []
    # a blade that leans away, folds sharply at its shoulder and reaches out
    P.append(limb([[(-.50, 0, .02), (.05, 0, .34), (.30, 0, .05), (-.05, 0, -.28)], [(-.42, 1.5, .02), (-.16, 1.5, .17), (-.08, 1.5, .02), (-.22, 1.5, -.13)], [(-.52, 2.75, .01), (-.28, 2.72, .17), (-.10, 2.55, .02), (-.30, 2.7, -.14)], [(-.25, 3.22, .01), (.12, 3.02, .15), (.20, 2.86, .01), (.05, 3.05, -.13)], [(1.75, 3.78, 0), (1.77, 3.75, .012), (1.77, 3.74, 0), (1.76, 3.76, -.012)]], (("stone", "cream"), ("cream", "ember"), ("lilac", "blush"), ("slate", "slate")), n=33, hollow=(.0, .06, .0, .0), crisp=True))
    P.append(limb([[(1.12 + a_ * .006, y0, b_ * .006) for a_, b_ in ((1, 0), (0, 1), (-1, 0), (0, -1))] for y0 in (2.62, 3.5)], (("ink", "ink"),) * 4, n=2, sub=1, own=1.))
    # one folded paper wing: a spine, two sides hanging from it, the light inside the fold
    sp = [(.28, 2.30, .35), (.75, 2.56, .12), (1.15, 2.68, .0), (1.6, 2.52, -.12), (2.15, 2.28, -.35)]
    lit = [sheet([[(.28, 2.29, .34), (.7, 2.20, -.32), (1.0, 2.12, -.55), (1.55, 2.2, -.5), (2.15, 2.27, -.36)], sp, [(.28, 2.29, .36), (.85, 2.12, .55), (1.2, 1.86, .62), (1.65, 2.14, .30), (2.15, 2.27, -.34)]], ((srgb("#ffe7a8"), srgb("#ffd27a")), (srgb("#ffab48"), srgb("#f07a38"))), (("ember", "ember"), ("gold", "ember")), rim="rim", thick=.03, n=25, sag=(.0, .03), crisp=True)]
    return P, lit, dict(pos=(-1.6, 1.6, 9.6), look=(.45, 1.95, 0), fov=26, people=[(-1.35, 0, .5)])


SHAPES = dict(gateway=gateway, wall_end=wall_end, roof=roof, rail=rail, planter=planter, lamp=lamp)
W, H = (420, 300) if Q else (840, 600)

if __name__ == "__main__":
    for name, fn in SHAPES.items():
        if only and name not in only: continue
        sc = fresh(name); random.seed(4); parts, lit, cam = fn()
        o = join(name, parts); o.data.materials.append(paint(size=1.0 if name in ("gateway", "roof") else .55, lit=True, edge=.03 if name in ("gateway", "roof") else .016, ao=.9 if name in ("gateway", "roof") else .4)); objs = [o]
        if lit:
            g = join(name + "-lit", lit); g.data.materials.append(lit_mat("lit", .7)); objs.append(g)
        fig = plain_mat("figure", srgb("#33294d")); ppl = [person(p, fig) for p in cam["people"]]
        me = bpy.data.meshes.new("ground"); y = cam.get("floor", 0) - .004; me.from_pydata([(-80, -80, y), (80, -80, y), (80, 80, y), (-80, 80, y)], [], [(0, 1, 2, 3)]); me.materials.append(plain_mat("ground", srgb("#a48fb0"))); gr = bpy.data.objects.new("ground", me); sc.collection.objects.link(gr)
        sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.render.threads_mode = "FIXED"; sc.render.threads = 4; sc.cycles.samples = 12 if Q else 26; sc.cycles.max_bounces = 3
        try: sc.cycles.use_denoising = True
        except Exception as e: print(e)
        sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 93
        w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new
        lp, b1, b2, mx, ow = N("ShaderNodeLightPath"), N("ShaderNodeBackground"), N("ShaderNodeBackground"), N("ShaderNodeMixShader"), N("ShaderNodeOutputWorld")
        b1.inputs[0].default_value = (.46, .50, .92, 1); b1.inputs[1].default_value = .55; b2.inputs[0].default_value = (*srgb("#86a9d6"), 1)
        nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); nt.links.new(b1.outputs[0], mx.inputs[1]); nt.links.new(b2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], ow.inputs[0])
        s = bpy.data.lights.new("sun", "SUN"); s.color = (1, .82, .58); s.energy = 3.3; s.angle = .015; so = bpy.data.objects.new("sun", s); sc.collection.objects.link(so); so.rotation_euler = Vector(to_b((.736, -.643, .211))[0]).to_track_quat("-Z", "Y").to_euler()
        cd = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cd); sc.collection.objects.link(co); sc.camera = co; p, q = Vector(to_b(cam["pos"])[0]), Vector(to_b(cam["look"])[0]); co.location = p; co.rotation_euler = (q - p).to_track_quat("-Z", "Y").to_euler(); cd.sensor_fit = "VERTICAL"; cd.angle_y = math.radians(cam["fov"]); cd.clip_end = 300
        sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.filepath = os.path.join(OUTD, name + ".jpg"); bpy.ops.render.render(write_still=True)
        # flat black
        gr.hide_render = True
        for x in ppl: x.hide_render = True
        blk = glow_mat("black", (0.004, .003, .008)); b2.inputs[0].default_value = (*srgb("#efe6da"), 1)
        for x in objs: x.data.materials.clear(); x.data.materials.append(blk)
        sc.cycles.samples = 8; sc.cycles.use_denoising = False; sc.render.resolution_percentage = 60; sc.render.filepath = os.path.join(OUTD, name + "-black.jpg"); bpy.ops.render.render(write_still=True)
        o.data.calc_loop_triangles(); print("SHAPE", name, "triangles", len(o.data.loop_triangles), flush=True)
