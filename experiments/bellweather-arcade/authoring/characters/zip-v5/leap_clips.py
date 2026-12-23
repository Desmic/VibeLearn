# (task ZM1, for JG1) Zip in the air: made by hand with idle_clips.py's tools, no recording.
#   python authoring/characters/zip-v5/leap_clips.py [preview.jpg]        (from the game folder) -> public/characters/zip-leap-clips.json
#   LeapUp .5 s once (hold it)     a short sink, then up: one knee high, the arms thrown back, the face to the sky
#   LeapGlide 2.4 s loop           lying on the air, arms wide, legs trailing; LeapGlideL and LeapGlideR lean to his left and to his right
#   LeapFall 1.2 s loop            upright, arms up and out, the legs looking for the ground, his eyes on it
#   LeapLand .8 s once             both feet, a deep give, the hands out low, up again
#   LeapLandRun .45 s once         one foot, a small give, and on into the stride
# The game moves his body through the air; here his hips keep their own place over the ground of his body.
import sys, numpy as np
tools = open('authoring/characters/zip-v5/idle_clips.py', encoding='utf-8').read(); head_ = tools.split('# asleep on his feet')[0]; assert 'out * .16 + UP * .4' in head_; exec(head_.replace('out * .16 + UP * .4', 'out * .16 + UP * p["knee"]').replace("'twist': (0, 0)}", "'twist': (0, 0), 'knee': .4}"))      # (knee: which way the knees look, up or, lying on the air, down)
low_ = P(hip=(0, TOP - .15, HZ - .05), bow=.45, handL=(.28, .74, -.22), handR=(-.28, .74, -.22), head=(0, .10, 0))
up_ = P(hip=(0, TOP + .01, HZ + .02), bow=-.10, footL=(.08, .50, .17, .10), footR=(-.09, .19, -.24, -.10), handL=(.34, .92, -.24), handR=(-.34, .92, -.24), head=(0, .24, 0))
glide = P(knee=-1.6, hip=(0, TOP, HZ), bow=.85, footL=(.09, TOP - .26, -.67, .06), footR=(-.08, TOP - .36, -.62, -.06), handL=(.60, 1.24, .10), handR=(-.60, 1.24, .10), head=(0, -.12, 0))
glideL = P(glide, tip=.34, yaw=(.10, .22), handL=(.55, 1.02, .16), handR=(-.55, 1.42, .06), head=(.34, -.08, .14)); glideR = P(glide, tip=-.34, yaw=(-.10, -.22), handL=(.55, 1.42, .06), handR=(-.55, 1.02, .16), head=(-.34, -.08, -.14))
fall = P(hip=(0, TOP, HZ - .02), bow=.12, footL=(.13, .21, .08, .12), footR=(-.13, .15, -.10, -.12), handL=(.46, 1.44, .10), handR=(-.46, 1.38, .06), head=(0, -.32, 0))
give = P(hip=(0, TOP - .34, HZ - .10), bow=.62, footL=(.16, FR, FZ + .04, .2), footR=(-.16, FR, FZ - .02, -.2), handL=(.42, .66, .16), handR=(-.42, .70, .10), head=(0, .0, 0))
touch = P(hip=(0, TOP - .10, HZ + .02), bow=.30, footL=(.08, FR, .20, .05), footR=(-.08, .30, -.32, -.05), handL=(.27, .92, -.18), handR=(-.20, 1.08, .24), head=(0, -.02, 0))
stride = P(hip=(0, TOP - .04, HZ + .04), bow=.26, footL=(.07, .20, -.36, .05), footR=(-.07, .36, .22, -.05), handL=(.20, 1.10, .24), handR=(-.27, .94, -.18), head=(0, .02, 0))
air = lambda b, k=1: (lambda u: add(b, hip=(0, S(u) * .012 * k, 0), bow=S(u, 1, .2) * .04 * k, tip=S(u, 1, .1) * .03 * k, handL=(0, S(u, 1, .3) * .05 * k, S(u, 2) * .02 * k), handR=(0, S(u, 1, .45) * .05 * k, S(u, 2, .2) * .02 * k), footL=(0, S(u, 1, .6) * .035 * k, 0, 0), footR=(0, S(u, 1, .1) * .035 * k, 0, 0)))
CLIPS = [('LeapUp', .5, False, key((0, STAND), (.22, low_), (.72, up_), (1, up_))), ('LeapGlide', 2.4, True, air(glide)), ('LeapGlideL', 2.4, True, air(glideL)), ('LeapGlideR', 2.4, True, air(glideR)),
         ('LeapFall', 1.2, True, air(fall, 1.3)), ('LeapLand', .8, False, key((0, fall), (.10, P(fall, footL=(.14, FR, .05, .15), footR=(-.14, FR, 0, -.15))), (.36, give), (1, STAND))), ('LeapLandRun', .45, False, key((0, P(fall, footL=(.08, .16, .20, .05))), (.22, P(touch, hip=(0, TOP - .06, HZ))), (.5, touch), (1, stride)))]
FPS = 30; body = tools.split('out, prev = [], []')[1]
for a, c in (("(.45, .515, .72) if name == 'IdleNod' else (.15, .33, .8) if name == 'IdleHands' else (.3, .7, .83) if name == 'IdleStatue' else (0, .5) if name != 'IdleSitUp' else ()", "(.22, 1) if name == 'LeapUp' else (0,) if loop else (.1, .36, 1)"), ('zip-idle-clips.json', 'zip-leap-clips.json'), ('zip-v5/idle_clips.py', 'zip-v5/leap_clips.py')): assert a in body, a; body = body.replace(a, c)
out, prev = [], []; exec(body)
