"""(task FG1) the look runs as sheets: python fg1-sheet.py 844x390|1920x1080     reads _scratch_review/fg1/look/<size>/rows.json, writes quality/fg1/<sheet>-<size>.jpg"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
size = sys.argv[1]; L = f'E:/Projects/VibeLearn/_scratch_review/fg1/look/{size}'; O = 'E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/fg1'; os.makedirs(O, exist_ok=True)
F = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 16); W0, H0 = map(int, size.split('x')); R = json.load(open(L + '/rows.json', encoding='utf8'))
for name in dict.fromkeys(r['sheet'] for r in R):
    rows = [r['cells'] for r in R if r['sheet'] == name]; n = max(len(r) for r in rows); w = min(W0, 1920 // n); h = round(w * H0 / W0)
    s = Image.new('RGB', (n * (w + 4), len(rows) * (h + 26)), '#15171c'); d = ImageDraw.Draw(s)
    for y, r in enumerate(rows):
        for x, (f, label) in enumerate(r):
            if os.path.exists(f): s.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x * (w + 4), y * (h + 26) + 22))
            d.text((x * (w + 4) + 4, y * (h + 26) + 1), label, font=F, fill='#e8e8e8')
    p = f'{O}/{name}-{size}.jpg'; s.save(p, quality=88); print(p, s.size)
