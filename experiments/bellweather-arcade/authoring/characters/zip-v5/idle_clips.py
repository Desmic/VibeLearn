# (task ZM1, for IM1) what Zip does when nobody is asking anything of him: made by hand with ride_clips.py's leg and arm maths, no recording.
#   python authoring/characters/zip-v5/idle_clips.py [preview.jpg]        (from the game folder) -> public/characters/zip-idle-clips.json
#   IdleNod 6.4 s once      asleep on his feet: he sinks, the head goes, he catches himself with both arms and looks round to see who saw
#   IdleHands 5.2 s once    he lifts his hands, turns them over, opens and closes the elbows, looks from one to the other, lets them down
#   IdleStatue 7.0 s once   a noble pose on one leg, one arm to the sky; it holds, then it wobbles, then he gives it up
#   IdleSit 2.0 s once, IdleSitLoop 4.8 s loop, IdleSitUp 1.6 s once    down on the ground, leaning back on his hands, and up again
import sys, numpy as np
src = open('authoring/characters/zip-v5/ride_clips.py', encoding='utf-8').read().split('# low and wide, square')[0]
assert 'frame(d, p * fwd)' in src; src = src.replace('frame(d, p * fwd)', 'frame(d, np.cross(np.cross(D, p), d) * fwd)')      # (the elbow is a hinge: bent past a right angle its front would jump to the other side)
exec(src.replace('STANCE = 1.0', 'STANCE = np.pi / 2').replace('FRONT * .8 + out * .55 + UP * .1', 'FRONT * .8 + out * .16 + UP * .4').replace('-UP * .8 - FRONT * .6 + out * .2', '-UP * .4 - FRONT * .8 + out * .5'))      # (here "ahead" is his own left)
FR = J['FootL'][0][1]; FW = abs(J['FootL'][0][0]); FZ = -J['FootL'][0][2]; HZ = -J['Hips'][0][2]; TOP = HIP - .012
STAND = {'hip': (0, TOP, HZ), 'yaw': (0, 0), 'bow': .02, 'tip': 0., 'footL': (FW + .01, FR, FZ, .12), 'footR': (-FW - .01, FR, FZ, -.12), 'handL': (.235, .80, .03), 'handR': (-.235, .80, .03), 'head': (0, 0, 0), 'twist': (0, 0)}
def key(*ks):
    """poses at their times (0..1), eased from one to the next"""
    def at(u):
        for (a, p), (b, q) in zip(ks, ks[1:]):
            if u <= b: return mix(p, q, ease((u - a) / (b - a)))
        return ks[-1][1]
    return at
P = lambda b=STAND, **d: dict(b, **d); breath = lambda p, u, n=1, k=1: add(p, bow=S(u, n) * .012 * k, handL=(0, S(u, n, .1) * .006 * k, 0), handR=(0, S(u, n, .14) * .006 * k, 0), head=(0, S(u, n, .2) * .012 * k, 0))
# asleep on his feet
sink = P(hip=(.015, TOP - .035, HZ + .03), bow=.20, tip=.05, handL=(.20, .74, .10), handR=(-.20, .74, .09), head=(.06, -.50, .10)); gone_ = P(hip=(.03, TOP - .10, HZ + .06), bow=.40, tip=.09, handL=(.17, .64, .18), handR=(-.17, .65, .17), head=(.10, -.85, .20))
start = P(hip=(0, TOP - .055, HZ - .03), bow=-.10, handL=(.46, 1.05, .16), handR=(-.44, 1.10, .14), head=(0, .22, 0)); after = P(handL=(.25, .82, .05), handR=(-.25, .82, .05), head=(0, .04, 0))
nod_ = key((0, STAND), (.20, sink), (.27, P(sink, head=(.06, -.34, .08))), (.47, gone_), (.515, start), (.60, P(after, head=(0, .02, 0))), (.69, P(after, yaw=(.08, .16), head=(.75, .0, 0))), (.74, P(after, yaw=(.08, .16), head=(.75, .0, 0))), (.84, P(after, yaw=(-.06, -.14), head=(-.70, .0, 0))), (.88, P(after, yaw=(-.06, -.14), head=(-.70, .0, 0))), (1, STAND))
# do they still work?
up2 = P(bow=.10, handL=(.13, 1.10, .27), handR=(-.13, 1.10, .27), head=(0, -.52, 0), twist=(1.2, -1.2)); left = P(up2, handL=(.10, 1.18, .27), handR=(-.17, 1.03, .24), head=(.30, -.42, .06)); right = P(up2, handL=(.17, 1.03, .24), handR=(-.10, 1.18, .27), head=(-.30, -.42, -.06))
def hands_(u):
    p = key((0, STAND), (.15, up2), (.28, P(left, twist=(-.7, -1.2))), (.38, P(left, twist=(1.2, -1.2))), (.52, P(right, twist=(1.2, .7))), (.62, P(right, twist=(1.2, -1.2))), (.76, P(up2, handL=(.27, 1.20, .24), handR=(-.27, 1.20, .24), bow=.0, head=(0, -.12, 0))), (.84, P(up2, handL=(.27, 1.20, .24), handR=(-.27, 1.20, .24), bow=.0, head=(0, -.05, 0))), (1, STAND))(u)
    g = np.sin(np.pi * np.clip((u - .66) / .2, 0, 1)); return add(p, twist=(S(u, 14) * .5 * g, S(u, 14, .5) * .5 * g))
# very good at being a statue
hero = P(hip=(.055, TOP - .004, HZ), bow=-.10, tip=.04, yaw=(.05, .12), footL=(FW * .55, FR, FZ, .20), footR=(-.13, .36, -.16, -.45), handL=(.30, 1.74, .16), handR=(-.24, .98, -.02), head=(.25, .24, 0))
def statue_(u):
    w = np.clip((u - .40) / .36, 0, 1) ** 1.6 * (1 - ease((u - .77) / .04)); p = key((0, STAND), (.14, hero), (.76, hero), (.825, P(hip=(-.02, TOP - .07, HZ), bow=.10, handL=(.46, 1.10, .10), handR=(-.46, 1.02, .06), head=(-.1, -.1, 0))), (.90, P(handL=(.30, .92, .10), handR=(-.30, .92, .10), twist=(.7, -.7), head=(-.12, .06, -.14))), (1, STAND))(u)
    return add(p, hip=(S(u, 9) * .020 * w, 0, S(u, 7) * .010 * w), tip=S(u, 9, .08) * .16 * w, handL=(S(u, 9, .2) * .10 * w, 0, 0), handR=(S(u, 9, .4) * .16 * w - .10 * w, .10 * w, 0), footR=(S(u, 9, .5) * .07 * w, S(u, 7) * .04 * w, 0, 0), head=(-.30 * ease((u - .46) / .05) * (1 - ease((u - .60) / .05)), 0, 0))
# on the ground
low_ = P(hip=(0, .46, HZ - .14), bow=.62, handL=(.26, .52, .24), handR=(-.24, .30, -.16), head=(0, -.05, 0), footL=(.12, FR, .10, .15), footR=(-.12, FR, .06, -.15))
sat = P(hip=(0, .115, -.26), yaw=(0, .04), bow=-.42, footL=(.13, FR, .13, .25), footR=(-.10, .085, .50, -.25), handL=(.23, .045, -.20), handR=(-.25, .045, -.18), head=(.0, .16, 0))
sit_ = key((0, STAND), (.52, low_), (1, sat)); situp = lambda u: sit_(1 - u)
CLIPS = [('IdleNod', 6.4, False, nod_), ('IdleHands', 5.2, False, hands_), ('IdleStatue', 7.0, False, statue_), ('IdleSit', 2.0, False, sit_), ('IdleSitLoop', 4.8, True, lambda u: add(breath(sat, u, 1, 1.6), footR=(S(u) * .02, max(0, S(u, 2)) * .03, 0, 0), head=(S(u, 1, .1) * .22, S(u, 1, .3) * .05, S(u) * .04))), ('IdleSitUp', 1.6, False, situp)]
out, prev = [], []
for name, secs, loop, fn in CLIPS:
    n = int(round(secs * FPS)) + 1; Tq = {b: [] for b in BONES}; H = []; low = 9; gap = 0
    for i in range(n):
        p = fn(i / (n - 1)); L, X = pose(p); H.append([X['Hips'][0] / K, .74 + (X['Hips'][1] - HIP) / K, X['Hips'][2] / K]); low = min(low, *(X[b][1] for b in ('HandL', 'HandR', 'LowerLegL', 'LowerLegR', 'Hips')))
        for s, tw in zip('LR', p['twist']): L['Hand' + s] = ax(J['Hand' + s][0] - J['LowerArm' + s][0], tw); f = p['foot' + s]; gap = max(gap, np.linalg.norm(X['Foot' + s] - (AHEAD * f[0] + UP * f[1] + FRONT * f[2])))
        for b in BONES: q = L[b]; Tq[b].append(q if not Tq[b] or Tq[b][-1] @ q >= 0 else -q)
        if i in {round((n - 1) * x) for x in ((.45, .515, .72) if name == 'IdleNod' else (.15, .33, .8) if name == 'IdleHands' else (.3, .7, .83) if name == 'IdleStatue' else (0, .5) if name != 'IdleSitUp' else ())}: prev.append((name + ' %.1f' % (i / FPS), X))
    H = np.array(H); print(name, 'lowest hand, knee or hip %.2f m, feet off their place %.3f m, most turn in a frame %.2f' % (low, gap, max(2 * np.arccos(min(1, abs(Tq[b][i] @ Tq[b][i + 1]))) for b in BONES for i in range(n - 1))))
    out.append({'name': name, 'source': 'made by hand, authoring/characters/zip-v5/idle_clips.py', 'duration': secs, 'fps': FPS, 'frames': n, 'loop': loop, 'tracks': {b: np.array(Tq[b]).round(4).ravel().tolist() for b in BONES}, 'hips': H.round(4).ravel().tolist()})
json.dump({'meta': {'library': 'Bellweather, made by hand (task ZM1)', 'target': 'target-17.json', 'hipsBone': 'Hips'}, 'clips': out}, open('public/characters/zip-idle-clips.json', 'w', newline='\n'), separators=(',', ':'))
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    Z = 190; im = Image.new('RGB', (Z * len(prev), Z * 2 * 1), 'white'); d = ImageDraw.Draw(im)
    for c, (t, X) in enumerate(prev):
        for r, (a, b) in enumerate([(-AHEAD, UP), (FRONT, UP)]):      # (from behind, as the player sees him; and from his side, front to the right)
            xy = lambda v: (c * Z + Z / 2 + (v @ a) * 95, r * Z + Z - 8 - (v @ b) * 95)
            for n in BONES[1:]: q = J[n][1]; d.line([xy(X[q]), xy(X[n])], fill='#c22' if n[-1] == 'L' else '#22c' if n[-1] == 'R' else '#222', width=4)
            x, y = xy(X['Head'] + UP * .1); d.ellipse([x - 9, y - 9, x + 9, y + 9], outline='#222'); d.text((c * Z + 3, r * Z + 3), t + (' behind', ' side')[r], fill='#060')
    im.save(sys.argv[1], quality=88)
