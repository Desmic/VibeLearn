# (task QI1) The two plan sheets: quality/qi1/pool-plan.jpg and seal-plan.jpg. Today's stills are cut from sheets of the running
# game (cm2, wl1, sm1); the new ones are tools/probes/qi1-plan.mjs's bare page in software drawing.
import os
from PIL import Image, ImageDraw, ImageFont
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); R = os.path.abspath(os.path.join(G, '../..'))
N = R + '/_scratch_review/qi1/new/new-'; Q = G + '/quality/'
def font(s):
    try: return ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', s)
    except OSError: return ImageFont.load_default()
def cut(p, c, r, w, h): return Image.open(p).convert('RGB').crop((c * w, r * h, (c + 1) * w, (r + 1) * h))
def new(n, s): return Image.open(f'{N}{n}-{s}.jpg').convert('RGB')
def fit(im, w, h):
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
def sheet(out, title, cells, W=2560, H=None):
    s = Image.new('RGB', (W, H), '#17151f'); d = ImageDraw.Draw(s); d.text((20, 10), title, font=font(30), fill='#ffffff')
    for x, y, w, h, im, t in cells: s.paste(fit(im, w, h), (x, y)); d.rectangle((x, y, x + 14 + d.textlength(t, font=font(20)), y + 28), fill='#000000'); d.text((x + 7, y), t, font=font(20), fill='#ffffff')
    os.makedirs(Q + 'qi1', exist_ok=True); s.save(Q + 'qi1/' + out, quality=88); print(out, s.size)
def grey(im): return im.convert('L').convert('RGB')
A, a, B, b = 1270, 714, 840, 472   # large and small 16:9 cells
def phone(im): return im
T = 60
pool = [
    (0, T, A, a, new('pool-arrive', 1920), 'NEW from the bridge, 1920x1080'), (1290, T, A, a, new('pool-bank', 1920), 'NEW from the bank'),
    (0, T + 724, B, b, Image.open(R + '/_scratch_review/wl1/b0-1920x1080/views/poolview.jpg').convert('RGB'), 'TODAY (an older build, wl1)'), (850, T + 724, B, b, cut(Q + 'cm2/pool-1920.jpg', 3, 0, 420, 236), 'TODAY (cm2, 163 s)'), (1700, T + 724, B, b, cut(Q + 'cm2/pool-1920.jpg', 2, 2, 420, 236), 'TODAY across (cm2, 184 s)'),
    (0, T + 1206, B, b, new('pool-across', 1920), 'NEW across to the wall of water'), (850, T + 1206, B, b, new('pool-low', 1920), 'NEW into the water'), (1700, T + 1206, B, b, new('pool-top', 1920), 'NEW from above (north up)'),
    (0, T + 1688, 1021, b, new('pool-arrive', 844), 'NEW 844x390 from the bridge'), (1031, T + 1688, 1021, b, new('pool-across', 844), 'NEW 844x390 across'),
    (2062, T + 1688, 498, 231, grey(new('pool-arrive', 844)), 'grey'), (2062, T + 1929, 498, 231, grey(new('pool-across', 844)), 'grey'),
]
sheet('pool-plan.jpg', 'QI1 the pool: bare page, software drawing. No game, no post, stand-in figures. The city behind is missing here.', pool, H=T + 2160)
seal = [
    (0, T, A, a, new('seal-arrive', 1920), 'NEW coming off the bridge, 1920x1080'), (1290, T, A, a, new('seal-words', 1920), 'NEW where he argues, a line on the face'),
    (0, T + 724, B, b, cut(Q + 'sm1/sheet-seal-1920-final.jpg', 1, 0, 480, 270), 'TODAY (sm1, 12 s)'), (850, T + 724, B, b, cut(Q + 'ts4/seal-1920.jpg', 0, 0, 480, 270), 'TODAY (ts4, 16 s)'), (1700, T + 724, B, b, cut(Q + 'cm2/pool-1920.jpg', 1, 4, 420, 236), 'TODAY from the pool (cm2, 205 s)'),
    (0, T + 1206, B, b, new('seal-face', 1920), 'NEW the face, silent, light crossing it'), (850, T + 1206, B, b, new('seal-floor', 1920), 'NEW the ground turning his'), (1700, T + 1206, B, b, new('seal-top', 1920), 'NEW from above (north up)'),
    (0, T + 1688, B, b, new('seal-far', 1920), 'NEW from the pool’s side'), (850, T + 1688, B, b, new('seal-thaw', 1920), 'NEW after it has given way (the disc still drawn)'), (1700, T + 1688, 860, 231 * 2 + 10, new('seal-arrive', 844), 'NEW 844x390 arriving'),
    (0, T + 2170, 640, 296, grey(new('seal-arrive', 844)), 'grey'), (650, T + 2170, 640, 296, grey(new('seal-words', 844)), 'grey'), (1300, T + 2170, 640, 296, new('seal-words', 844), 'NEW 844x390 a line'),
]
sheet('seal-plan.jpg', 'QI1 the seal’s island: bare page, software drawing. No game, no post, stand-in figures. The city behind is missing here.', seal, H=T + 2480)
