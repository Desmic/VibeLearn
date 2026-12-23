"""(task AS3) The swifts of the nest wall, and the light one for a flock. blender -b --factory-startup --python build_swift.py -- <swift.glb>  (writes swift-far.glb beside it)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
OUT = sys.argv[sys.argv.index('--') + 1]
INK, BLUE, TEAL, BELLY, SHADE, THROAT, GOLD = lin('#1d1842'), lin('#3b3a8c'), lin('#2f8f9e'), lin('#fff0dc'), lin('#a690c8'), lin('#f0573f'), lin('#ffb52e')
clear(); M = Model(jitter=.08, tile=.16); b = lambda **k: k
rig = Rig({'Root': ((0, 0, 0), (0, 0, .05), None), 'Body': ((0, 0, 0), (0, 0, .07), 'Root'), 'Head': ((0, .004, .078), (0, .004, .13), 'Body'), 'Tail': ((0, .002, -.075), (0, .002, -.17), 'Body'),
  'ArmL': ((.020, .012, .040), (.085, .016, .066), 'Body'), 'HandL': ((.085, .016, .066), (.200, .014, .030), 'ArmL'), 'TipL': ((.200, .014, .030), (.335, .010, -.105), 'HandL'),
  'ArmR': ((-.020, .012, .040), (-.085, .016, .066), 'Body'), 'HandR': ((-.085, .016, .066), (-.200, .014, .030), 'ArmR'), 'TipR': ((-.200, .014, .030), (-.335, .010, -.105), 'HandR'), 'Feet': ((0, -.020, -.012), (0, -.028, -.035), 'Body')})
def coat(p, n, u, a):
    if n.y > .10 or p.z > .10 and n.y > -.1: return mix(mix(INK, BLUE, max(0, n.y) * .9), TEAL, .35 * max(0, n.y - .55) * 2)
    if u > .86: return mix(THROAT, BELLY, .1)
    return mix(SHADE, BELLY, .55 + abs(n.x) * .4)
B_, H_ = b(Body=1), b(Head=1)
M.loft([((0, .002, -.105), .008, .006, b(Tail=1)), ((0, .003, -.070), .021, .017, b(Tail=.4, Body=.6)), ((0, .002, -.015), .033, (.026, .029), B_), ((0, .002, .040), .034, (.027, .029), B_), ((0, .004, .080), .026, (.022, .023), b(Body=.5, Head=.5)),
        ((0, .006, .106), .024, (.021, .019), H_), ((0, .003, .126), .014, (.012, .011), H_), ((0, .000, .143), .0022, .002, H_)], sides=8, sub=2, paint=coat)
m0 = M.mark()
for r, x, c in ((.0072, 0, SHADE), (.0064, .0009, lin('#0d0a1c'))): M.flake([V((.0225 + x, .010, .112)) + V((-.0012 if i else .001, math.sin(i / 7 * math.tau) * r, math.cos(i / 7 * math.tau) * r)) for i in range(8)], H_, c, jitter=0)
M.flake([(.0246, .0122, .1135), (.0244, .0138, .1120), (.0244, .0118, .1112)], H_, lin('#ffffff'), jitter=0)
def on_wing(t):
    """a place along the leading edge from shoulder to tip"""
    P = [V((.022, .012, .046)), V((.086, .017, .072)), V((.150, .0165, .066)), V((.215, .015, .032)), V((.280, .012, -.030)), V((.338, .009, -.112))]; k = t * 5; i = min(int(k), 4); return cat(P, i, k - i)
def ww(x): return b(Body=1 - smooth(.012, .036, x), ArmL=smooth(.012, .036, x)) if x < .05 else wmix(b(ArmL=1), b(HandL=1), smooth(.066, .106, x)) if x < .15 else wmix(b(HandL=1), b(TipL=1), smooth(.170, .235, x))
def tuck(t, d, half, reach):
    """how far back a feather starts, so that its widest place (`reach` along it) stays behind the front edge (AS3-D1)"""
    e = (on_wing(min(1, t + .03)) - on_wing(max(0, t - .03))).normalized(); n = V((e.z, 0, -e.x)); return n * max(.002, half * .95 - d.normalized().dot(n) * reach)
for i in range(9):                                                                                        # the long quills: one curved blade after another makes the sickle
    t = .40 + i * .070; p = on_wing(min(1, t)); q = on_wing(min(1, t + .06)) - on_wing(max(0, t - .02)); d = q.normalized().lerp(V((.05, 0, -1)), .52 - i * .055)
    M.blade(p - V((0, .0006 * i, 0)) + tuck(t, d, .023 - i * .0011, .034), d, (0, 1, 0), .118 - i * .0010 + .012 * math.sin(i / 8 * math.pi) - i * .002, .046 - i * .0022, ww(p.x), mix(INK, BLUE, .5), INK, ridge=.06, split=.72, at=.3, w2=ww(p.x + .02), bend=.03, rootw=.10)   # (their roots lie behind the front edge: AS3-D1)
for i in range(6): p = on_wing(.02 + i * .07); M.blade(p - V((0, .001, .004)), (.16 + i * .06, 0, -1), (0, 1, 0), .080 + i * .003, .040, ww(p.x), BLUE, INK, ridge=.06, split=.74, at=.4)
for i in range(9): p = on_wing(.02 + i * .085); M.blade(p + V((0, .0022, -.003)) + tuck(.02 + i * .085, V((.42 + i * .10, 0, -1)), .018 - i * .0005, .022), (.42 + i * .10, -.03, -1), (0, 1, 0), .056 - i * .002, .036 - i * .001, ww(p.x), mix(BLUE, TEAL, .55), BLUE, ridge=.045, split=.86, at=.45)   # coverts with the sea on them
# one skin under the feathers, from the leading edge to just short of their tips: the tips then make one curve instead of a saw, no light comes
# through the folded wrist, and its underside is the pale lining of the wing
QD = [(.02 + i * .07, V((.16 + i * .06, 0, -1)).normalized(), .080 + i * .003) for i in range(6)]
for i in range(9): t = .40 + i * .070; q = on_wing(min(1, t + .06)) - on_wing(max(0, t - .02)); QD.append((t, q.normalized().lerp(V((.05, 0, -1)), .52 - i * .055).normalized(), .118 + .012 * math.sin(i / 8 * math.pi) - i * .002))
QS = [(b_[0], (a[1] + b_[1] * 2 + c[1]) / 4, (a[2] + b_[2] * 2 + c[2]) / 4) for a, b_, c in zip([QD[0]] + QD, QD, QD[1:] + [QD[-1]])]
def quill(t):
    for a, c in zip(QS, QS[1:]):
        if t <= c[0]: k = max(0, (t - a[0]) / (c[0] - a[0])); return a[1].lerp(c[1], k), a[2] + (c[2] - a[2]) * k
    return QS[-1][1:]
for y, k, c0, c1 in ((-.0014, .97, mix(BLUE, INK, .4), mix(INK, BLUE, .22)), (-.0066, .965, mix(SHADE, BELLY, .55), mix(SHADE, BLUE, .25))):
    pv = None
    for i in range(23):
        t = i / 22 * .97; p = on_wing(t); d, l = quill(t); m = p + d * l * k * .55; e = p + d * l * k; lo = V((0, y, 0))
        cur = [M.vert(p + lo * .5, ww(p.x)), M.vert(m + lo, ww(p.x + .01)), M.vert(e + lo * .7, ww(p.x + .02))]
        if pv:
            for j, (u, v) in enumerate(((c0, mix(c0, c1, .5)), (mix(c0, c1, .5), c1))): M.tri(pv[j], cur[j], cur[j + 1], (u, u, v), [(t, 0), (t + .1, 0), (t + .1, .3)]); M.tri(pv[j], cur[j + 1], pv[j + 1], (u, v, v), [(t, 0), (t + .1, .3), (t, .3)])
        pv = cur
for i in range(12):                                                                                       # the leading edge itself, so the wing has a thickness
    a, c = on_wing(i / 12), on_wing((i + 1) / 12); th = .0052 * (1 - i / 13); A = [M.vert(a + V((0, th * s, 0)), ww(a.x)) for s in (1, -1)] + [M.vert(a + V((0, 0, th * 1.5)), ww(a.x))]; C = [M.vert(c + V((0, th * s, 0)), ww(c.x)) for s in (1, -1)] + [M.vert(c + V((0, 0, th * 1.5)), ww(c.x))]
    for x, y, col in ((0, 2, BLUE), (2, 1, SHADE)): M.tri(A[x], A[y], C[y], col); M.tri(A[x], C[y], C[x], col)
for i, (x, l) in enumerate(((.012, .165), (.007, .118), (.002, .080))): M.blade((x, .001 - i * .001, -.088), (.20 - i * .07, 0, -1), (0, 1, 0), l * .82, .020, b(Tail=1), BLUE, INK, ridge=.08, split=.75, at=.3)   # the fork
for i in range(3): M.blade((.015 + i * .003, .0235 - i * .006, .046 - i * .012), (.22 + i * .05, -.06 - i * .05, -1), (.45 + i * .3, 1, 0), .088 + i * .006, .036, b(Body=.8, ArmL=.2), mix(BLUE, TEAL, .4), INK, ridge=.08, split=.84, at=.45, w2=b(Body=.6, ArmL=.4))   # shoulder feathers: they close the gap between back and folded wing
ft = b(Feet=1)
for k in (-1, 0, 1): M.blade((.013, -.022, -.012), (.10 * k, -.35, -1), (0, -1, .3), .022, .0042, ft, lin('#7a4a52'), INK, ridge=.4, at=.2)
M.mirror(m0)
arm = armature(rig, 'SwiftRig'); ob = mesh(M, 'Swift', [material('Swift')], rig); bind(ob, arm)

def wings(p, a, h, t, sweep=0):
    for s, q in (('L', 1), ('R', -1)): p['Arm' + s] = (0, q * sweep * .2, q * a); p['Hand' + s] = (0, q * sweep * .5, q * h); p['Tip' + s] = (0, q * sweep * .4, q * t)
    return p
def fly(t):
    """one beat: the hand trails the arm, the wing half closed as it comes up"""
    w = t / (8 / 30) * math.tau; s = math.sin(w); up = max(0, math.cos(w)); p = {'Root': (0, 0, 0), 'Body': (2 * math.cos(w), 0, 0, 0, -s * .008, 0), 'Head': (-2 * math.cos(w), 0, 0), 'Tail': (math.sin(w - 1) * 5, 0, 0), 'Feet': (0, 0, 0)}
    return wings(p, 12 + s * 40, math.sin(w - .75) * 24, math.sin(w - 1.4) * 20, 26 * up)
def glide(t):
    w = t * math.tau / 2; p = {'Root': (0, 0, 0), 'Body': (0, 0, math.sin(w) * 9, 0, math.sin(w * 2) * .002, 0), 'Head': (0, 0, -math.sin(w) * 9), 'Tail': (math.sin(w * 2) * 2, 0, math.sin(w + .6) * -8), 'Feet': (0, 0, 0)}
    return wings(p, -4 + math.sin(w * 6) * .8, -7 + math.sin(w * 6 + 1) * 1.4, -9 + math.sin(w * 6 + 2) * 2.2, 8)
def perch(t):
    """clinging: the wall is in front of it (+z); it stands up against it, wings shut like a blade, and looks over one shoulder and then the other"""
    y = keys(t, (0, 0), (.5, 0), (.58, 48, 'o'), (1.5, 48), (1.58, 30, 'o'), (2.1, 30), (2.2, -52, 'o'), (3.3, -52), (3.4, 0), (4, 0)); sh = keys(t, (0, 0), (3.45, 0), (3.52, 1), (3.8, 0), (4, 0)) * math.sin(t * 50)
    p = {'Root': (0, 0, 0), 'Body': (-78 + math.sin(t * math.tau / 2) * .8, sh * 2, 0), 'Tail': (-10 + sh * 4, 0, 0), 'Feet': (-105, 0, 0)}; p['Head'] = (22, 0, -y)
    for s, q in (('L', 1), ('R', -1)): p['Arm' + s] = (0, q * (72 + sh * 3), q * -5); p['Hand' + s] = (0, q * 4, q * -4); p['Tip' + s] = (0, q * -20, q * 3)
    return p
clip(arm, rig, 'Fly', 8 / 30, fly, True); clip(arm, rig, 'Glide', 2, glide, True); clip(arm, rig, 'Perch', 4, perch, True)
export(OUT, anim=True, skin=True)

# ── the flock's: no bones, three shapes. Wings level is the mesh itself; WingsUp and WingsDown are its shape keys ──
clear(); F = Model(jitter=.06, tile=.3)
F.loft([((0, .002, -.10), .010, .007, B_), ((0, .002, .01), .034, (.026, .028), B_), ((0, .004, .09), .025, .021, B_), ((0, .001, .142), .002, .002, B_)], sides=5, sub=1, turn=0, paint=lambda p, n, u, a: BLUE if n.y > .5 else INK if n.y > -.3 else BELLY)
m0 = F.mark(); P = [(.018, .012, .050, .070), (.086, .016, .074, .092), (.215, .015, .034, .070), (.338, .009, -.115, 0)]; w1 = []
for x, y, z, c in P: w1.append((F.vert((x, y, z), B_), F.vert((x - (.02 if c else 0) + (.012 if x > .2 else 0), y - .001, z - c), B_)))
for A, C in zip(w1, w1[1:]): F.tri(A[0], C[0], A[1], BLUE); F.tri(A[1], C[0], C[1], INK)
F.flake([(.004, .002, -.09), (.012, .002, -.085), (.046, .002, -.215)], B_, INK); F.mirror(m0)
fo = mesh(F, 'SwiftFar', [material('SwiftFar', tex=False)])
def bent(a1, a2):
    out = []
    for p in F.v:
        x = abs(p.x); s = 1 if p.x >= 0 else -1
        if x < .0181 or p.z < -.12 and x < .05: out.append(p.copy()); continue
        d1, d2 = math.radians(a1), math.radians(a2); j = .086; l1 = min(x, j) - .018; l2 = max(0, x - j)
        out.append(V((s * (.018 + l1 * math.cos(d1) + l2 * math.cos(d2)), p.y + l1 * math.sin(d1) + l2 * math.sin(d2), p.z)))
    return out
keyshape(fo, 'WingsUp', bent(52, 62)); keyshape(fo, 'WingsDown', bent(-34, -52))
export(os.path.join(os.path.dirname(OUT), 'swift-far.glb'), morph=True)
