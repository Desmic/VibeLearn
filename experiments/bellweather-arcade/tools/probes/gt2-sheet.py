"""(task GT2) lays the stills of gt2-look.mjs out by what the Gate was doing.   python gt2-sheet.py <name>-<width> [all]
One picture for each moment below (the still nearest to it), two or three across, as quality/gt2/<name>-<width>-<part>.jpg.  all: every still, small."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
N = sys.argv[1]; S = f'E:/Projects/VibeLearn/_scratch_review/gt2/frames/{N}'; Q = 'E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/gt2'
R = json.load(open(S + '/shots.json', encoding='utf8')); big = N.endswith('1920'); os.makedirs(Q, exist_ok=True)
FT = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 15)


def sheet(cells, cols, w, out):
    ims = [(Image.open(f"{S}/{r['f']}"), lab) for r, lab in cells]; h = round(w * ims[0][0].height / ims[0][0].width); rows = -(-len(ims) // cols)
    C = Image.new('RGB', (cols * (w + 4), rows * (h + 24)), '#15151c'); d = ImageDraw.Draw(C)
    for i, (im, lab) in enumerate(ims): x, y = i % cols * (w + 4), i // cols * (h + 24); C.paste(im.resize((w, h), Image.LANCZOS), (x, y + 22)); d.text((x + 4, y + 1), lab, font=FT, fill='#e9e4da')
    C.save(f'{Q}/{N}-{out}.jpg', quality=86); print(f'{N}-{out}.jpg', C.size)


if 'all' in sys.argv:
    sheet([(r, f"{r['i']} {r['shot']} {r['gate']['act']} {r['gate']['t']}") for r in R], 10, 260, 'all'); sys.exit()
if os.path.exists(S + '/lab-a.jpg') and os.path.exists(S + '/lab-b.jpg'): sheet([({'f': 'lab-a.jpg'}, 'the lab today: the ring'), ({'f': 'lab-b.jpg'}, 'the lab, proposed: the question he has just been asked, in both runs')], 2 if big else 1, 960 if big else 844, 'lab')
if os.path.exists(S + '/lab-withheld.jpg') and os.path.exists(S + '/lab-word.jpg'): sheet([({'f': 'lab-withheld.jpg'}, 'the lab: his word withheld (as built)'), ({'f': 'lab-word.jpg'}, 'the lab, wardenword=1: for Desmic to say')], 2 if big else 1, 960 if big else 844, 'lab')
# (act, seconds into it, words)
PARTS = {
    'comes': [('comes', 2.9, 'asleep, he comes up the path'), ('comes', 3.75, 'asleep'), ('comes', 4.6, 'a lid tries'), ('comes', 5.45, 'its eyes open'), ('comes', 6.25, 'it has seen him'), ('comes', 7.3, 'it reads him'), ('comes', 8.8, 'he looks up'), ('comes', 10.6, 'the two')],
    'asks': [('asks', .45, 'What are you after?'), ('asks', .9, 'What are you after?'), ('asks', 1.7, 'one brow up'), ('asks', 3.6, 'his answer'), ('asks', 4.8, 'his answer')],
    'answered': [('answered', .3, 'it waits for the rest'), ('answered', 1.0, 'puzzled'), ('answered', 1.8, 'aside, to the book'), ('answered', 2.4, 'the leaves'), ('answered', 3.2, 'the other book'), ('answered', 4.0, 'not in there'), ('answered', 4.4, 'a slow blink'), ('answered', 5.2, 'let through'), ('answered', 5.7, 'a nod')],
    'goes': [('passes', 1.8, 'the wide'), ('passes', 3.6, 'he goes in')],
    'last': [('last', 1.2, 'after him'), ('last', 3.2, 'somebody is still there'), ('last', 4.6, 'and you?'), ('last', 7.8, 'the name'), ('last', 10, 'it stands'), ('last', 14.5, 'the end')],
}
fly = [r for r in R if r['gate'] and r['gate'].get('leaf')]
if fly: PARTS['page'] = [('last', fly[min(len(fly) - 1, int(len(fly) * u))]['gate']['t'], "Mira's page (new, for Desmic)") for u in (.2, .4, .6, .8, .95)] + [('last', 11.4, 'the book shuts on it')]
for part, want in PARTS.items():
    cells = []
    for act, at, lab in want:
        c = [r for r in R if r['gate'] and r['gate']['act'] == act]
        if c: r = min(c, key=lambda r: abs(r['gate']['t'] - at)); cells.append((r, f"{lab}  ({act} {r['gate']['t']} s, {r['shot']})"))
    if cells: sheet(cells, 2 if big else 3, 960 if big else 640, part)
