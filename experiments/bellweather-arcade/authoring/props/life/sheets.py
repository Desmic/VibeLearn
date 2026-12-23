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
sheet('heron', 'heron', [('front', 'front, beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('eye', 'from standing height, near')], [('face', 'close'), ('back', 'back'), ('small844', '844 x 390, 7.6 m away')],
      clip('Still', 'Still, 8 s'), clip('Look', 'Look, 4 s'), clip('Fish', 'Fish, 5 s') + [240])
sheet('swift', 'swift', [('front', 'front, beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('under', 'from below')], clip('Fly', 'Fly, one beat, 0.27 s'), clip('Glide', 'Glide, 2 s'), clip('Perch', 'Perch, 4 s; the wall is on its far side'),
      [(P + 'flock/f0.png', 'swift-far.glb, level'), (P + 'flock/f1.png', 'WingsUp 1'), (P + 'flock/f2.png', 'WingsDown 1'), (P + 'flock/flock.png', 'forty of them, 25 to 60 m away')])
sheet('ground-animal', 'animal', [('front', 'beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('eye', 'from standing height')], [('face', 'close'), ('small844', '844 x 390, 5.6 m away')], clip('Idle', 'Idle, 6 s'), clip('Hop', 'Hop, 0.5 s, 1.6 m/s'), clip('Startle', 'Startle, 1.8 s'))
sheet('boat', 'boat', [('front', 'beside a 1.7 m figure'), ('side', 'side'), ('q34', 'three-quarter'), ('eye', 'from standing height')], [('inside', 'inside'), ('back', 'from behind'), ('small844', '844 x 390, 7.9 m away')])
sheet('rod', 'rod', [('side', 'side, beside a 1.7 m figure'), ('front', 'front')], [('grip', 'the grip'), ('reel', 'the reel'), ('float', 'line and float')])
sheet('watering-can', 'things', [('cq', 'three-quarter'), ('cs', 'side'), ('cf', 'front'), ('ct', 'from above')], [(P + 'held/can0.png', 'the clip Watering at 1.9 s'), (P + 'held/canS.png', 'side'), (P + 'held/grip0.png', 'the grip'), (P + 'held/gripB.png', 'the grip from the side')], [(P + 'held/can844.png', '844 x 390')])
sheet('loaf', 'things', [('lq', 'three-quarter'), ('lf', 'front'), ('ls', 'end'), ('lt', 'from above')], [(P + 'held/loaf1.png', 'held'), (P + 'held/loafF.png', 'front'), (P + 'held/loafC.png', 'close'), (P + 'held/give.png', 'held out')], [(P + 'held/loaf844.png', '844 x 390')])
sheet('far-walker', 'far', [('row', 'eight moments of the stride beside a 1.7 m townsperson and the old capsules (right)')], [('d30', '30 m, 844 x 390'), ('d60', '60 m, 844 x 390')], [('d120', '120 m, 1920 x 1080')])
sheet('pool-in-place', 'pool', [('wide', 'the pool, 5.2 m across')], [('hand', 'the fisher'), ('line', 'line and float'), ('top', 'from above')], [('p844', '844 x 390')], [('p1920', '1920 x 1080')])
sheet('nest-in-place', 'nest', [('wall', 'place-nestwall.glb, 12 m; swifts at their game size')], [('cling', 'two at a hollow'), ('n844', '844 x 390')], [('n1920', '1920 x 1080')])
sheet('beside-painting-39', '', [(P + 'p39-heron.jpg', 'painting 39'), (P + 'heron/q34.png', 'heron.glb'), 430], [(P + 'p39-swift.jpg', 'painting 39'), (P + 'swift/q34.png', 'swift.glb'), (P + 'nest/cling.png', 'on the wall'), 430], [(P + 'p39-beast.jpg', 'painting 39'), (P + 'p34-beast.jpg', 'painting 34'), (P + 'animal/q34.png', 'ground-animal.glb'), (P + 'animal/Hop2.png', 'Hop'), 430], [(P + 'p39-loaf.jpg', 'painting 39'), (P + 'things/lq.png', 'loaf.glb'), (P + 'held/loafC.png', 'held'), 430])
for n, f in (('heron', 'heron'), ('boat', 'boat'), ('ground-animal', 'animal')): sheet(n + '-1920', f, [('small1920', '1920 x 1080')])
