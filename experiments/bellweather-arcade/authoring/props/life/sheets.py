"""(task AS3) the looks into JPEG sheets. python sheets.py <scratch folder> <out folder> [sheet ...]"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1], sys.argv[2]; want = sys.argv[3:]; F = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 15); BG = (24, 18, 40)
def clip(n, label, k=8): return [(f'{n}0', label)] + [f'{n}{i}' for i in range(1, k)]
def sheet(out, folder, *rows):
    if want and out not in want: return
    R = []
    for r in rows:
        h = None
        if isinstance(r[-1], int): h = r[-1]; r = r[:-1]
        ims = []
        for c in r:
            p, l = c if isinstance(c, tuple) else (c, ''); p = p if ':' in p else f'{S}/{folder}/{p}.png'
            if not os.path.exists(p): print('missing', p); continue
            i = Image.open(p).convert('RGB'); i = i.resize((round(i.width * h / i.height), h), 1) if h else i; d = ImageDraw.Draw(i)
            if l: d.rectangle((0, 0, d.textlength(l, F) + 10, 21), fill=BG); d.text((5, 0), l, (240, 235, 250), F)
            ims.append(i)
        if ims: R.append(ims)
    s = Image.new('RGB', (max(sum(i.width + 4 for i in r) for r in R), sum(max(i.height for i in r) + 4 for r in R)), BG); y = 0
    for r in R:
        x = 0
        for i in r: s.paste(i, (x, y)); x += i.width + 4
        y += max(i.height for i in r) + 4
    s.save(f'{O}/{out}.jpg', quality=88); print(out, s.size)
P = S + '/'
CON = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../concepts/out/')
for n, f, b, k in (('p39-heron', '39-arrival-court-chatgpt-20261219', (0, 350, 240, 830), 2), ('p39-beast', '39-arrival-court-chatgpt-20261219', (1050, 600, 1230, 720), 4), ('p39-swift', '39-arrival-court-chatgpt-20261219', (60, 60, 530, 350), 2),
                   ('p39-loaf', '39-arrival-court-chatgpt-20261219', (530, 390, 650, 470), 4), ('p34-beast', '34-wind-print-habitat-chatgpt-20261217', (1270, 560, 1420, 660), 6)):   # the crops, cut from our own paintings; the boxes are for a picture 1774 wide
    a = Image.open(CON + f + '.png').convert('RGB'); s = a.width / 1774; i = a.crop([int(x * s) for x in b]); i.resize((round((b[2] - b[0]) * k), round((b[3] - b[1]) * k)), 3).save(P + n + '.jpg', quality=92)
sheet('heron', 'heron', [('front', 'front, beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('eye', 'from standing height, near')], [('face', 'close'), ('back', 'back'), ('small844', '844 x 390, 7.6 m away')],
      clip('Still', 'Still, 8 s'), clip('Look', 'Look, 4 s'), clip('Fish', 'Fish, 5 s') + [240])
sheet('swift', 'swift', [('front', 'front, beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('under', 'from below')], [('below', 'straight from below'), ('pb', 'Perch, close: its back'), ('pl', 'from behind and beside'), ('ps', 'from the side')], clip('Fly', 'Fly, one beat, 0.27 s'), clip('Glide', 'Glide, 2 s'), clip('Perch', 'Perch, 4 s; the wall is on its far side'),
      [(P + 'flock/f0.png', 'swift-far.glb, level'), (P + 'flock/f1.png', 'WingsUp 1'), (P + 'flock/f2.png', 'WingsDown 1'), (P + 'flock/flock.png', 'forty of them, 25 to 60 m away')])
sheet('ground-animal', 'animal', [('front', 'beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('eye', 'from standing height')], [('face', 'its left side'), ('face0', 'its right side'), ('face1', 'left profile'), ('face2', 'right profile')], [('face3', 'from the front'), ('face4', 'from above in front'), ('small844', '844 x 390, 5.6 m away')], clip('Idle', 'Idle, 6 s'), clip('Hop', 'Hop, 0.5 s, 1.6 m/s'), clip('Startle', 'Startle, 1.8 s'))
sheet('boat', 'boat', [('front', 'beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('eye', 'from standing height')], [('inside', 'inside'), ('back', 'from behind'), ('small844', '844 x 390, 7.9 m away')])
sheet('rod', 'rod', [('side', 'side, beside a 1.7 m figure'), ('front', 'front')], [('grip', 'the grip'), ('reel', 'the reel'), ('float', 'line and float')])
sheet('watering-can', 'held', [(P + f'things/{n}.png', l) for n, l in (('cq', 'three-quarter'), ('cs', 'side'), ('cf', 'front'), ('ct', 'from above'))], [('w0', 'the whole clip Watering: frame 0'), *[(f'w{f}', str(f)) for f in (14, 28, 42, 57, 72, 86, 100)]],
      [('can844', '844 x 390')])
GF = (28, 57, 86, 96, 114)
sheet('grip', 'held', [('gi0', 'from her left: frame 0'), *[(f'gi{f}', str(f)) for f in GF]], [('go0', 'from her right: frame 0'), *[(f'go{f}', str(f)) for f in GF]], [('po14', 'the can as it tips: frame 14'), *[(f'po{f}', str(f)) for f in (28, 36, 48, 60, 72, 86, 94)]], [('sk0', 'the skirt side, from behind: frame 0'), ('sk96', '96'), ('sk114', '114')])
sheet('loaf', 'held', [(P + f'things/{n}.png', l) for n, l in (('lq', 'three-quarter'), ('lf', 'front'), ('ls', 'end'))], [(P + f'things/{n}.png', l) for n, l in (('lt', 'from above'), ('lb', 'from behind'), ('lu', 'from low down'))], [('loaf1', 'held'), ('loafF', 'front'), ('loafC', 'close'), ('give', 'held out')], [('low1', 'from below, her right hand'), ('low2', 'from below, her left hand'), ('low3', 'from below, in front')], [('glow0', 'held out, from below, her right hand'), ('glow1', 'her left hand')], [('loaf844', '844 x 390')])
sheet('hands-1920', 'held', [('can1920', '1920 x 1080')], [('loaf1920', '1920 x 1080')])
sheet('far-walker', 'far', [('row', 'seven moments of the stride, a 1.7 m townsperson, and the old capsules at the right')], [('d30', '30 m, 844 x 390'), ('d60', '60 m, 844 x 390')], [('d120', '120 m, 1920 x 1080')])
sheet('pool-in-place', 'pool', [('wide', 'the pool, 5.2 m across')], [('grip0', 'the grip, from ahead'), ('grip1', 'from behind'), ('grip2', 'from below')], [('strike0', 'Fish, its root .14 m under: 2.10 s'), ('strike1', '2.20'), ('strike2', '2.27'), ('strike3', '2.40'), ('strike4', '2.70')], [('hand', 'the fisher (cloud.glb)'), ('line', 'line and float'), ('top', 'from above')], [('p844', '844 x 390')], [('p1920', '1920 x 1080')])
sheet('nest-in-place', 'nest', [('wall', 'place-nestwall.glb, 12 m; swifts at their game size')], [('cling', 'two on the flat wall (it has no hollows)'), ('n844', '844 x 390')], [('n1920', '1920 x 1080')])
sheet('beside-painting-39', '', [(P + 'p39-heron.jpg', 'painting 39'), (P + 'heron/q34.png', 'heron.glb'), 430], [(P + 'p39-swift.jpg', 'painting 39'), (P + 'swift/q34.png', 'swift.glb'), (P + 'nest/cling.png', 'on the wall'), 430], [(P + 'p39-beast.jpg', 'painting 39'), (P + 'p34-beast.jpg', 'painting 34'), (P + 'animal/q34.png', 'ground-animal.glb'), (P + 'animal/Hop2.png', 'Hop'), 430], [(P + 'p39-loaf.jpg', 'painting 39'), (P + 'things/lq.png', 'loaf.glb'), (P + 'held/loafC.png', 'held'), 430])
for n, f in (('heron', 'heron'), ('boat', 'boat'), ('ground-animal', 'animal')): sheet(n + '-1920', f, [('small1920', '1920 x 1080')])
