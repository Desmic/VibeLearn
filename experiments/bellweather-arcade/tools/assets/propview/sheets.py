"""Contact sheets and the relight measurement from propview frames (tools/assets/propview/shoot.mjs).

  python tools/assets/propview/sheets.py --frames DIR --out DIR [--cell 320]

Writes <out>/contact-<mood>.png (or .jpg with --ext jpg): rows flat / painted / painted + shell, columns the 8 turntable angles.
With mask frames (mode `mask`, red = the stone body's front face, blue = its back face, green = left, yellow = right)
and nodivide frames it also writes <out>/relight.json: mean relative luminance (linear, Rec.709) of each stone face
in the painted (light divided out) and nodivide (paint carrying the bake rig's light) frames at 45/135/225/315 degrees (two faces show in each).
"""
import argparse, glob, json, math, os, re
import numpy as np
from PIL import Image, ImageDraw

FACES = {'front': (255, 0, 0), 'back': (0, 0, 255), 'left': (0, 255, 0), 'right': (255, 255, 0)}


def lin(a):
    a = a / 255.0
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def contact(frames, mood, cell, out):
    rows = [('flat', 'flat base colours'), ('painted', 'painted albedo'), ('shell', 'painted albedo + shell')]
    angles = list(range(0, 360, 45)); lab = 22
    S = Image.new('RGB', (cell * len(angles) + 150, (cell + lab) * len(rows) + lab), (24, 24, 28)); d = ImageDraw.Draw(S)
    d.text((6, 4), f'Baker\'s stall, propview (game renderer, software GL), mood: {mood}. Columns: turntable angle; the sun stays.', fill=(230, 230, 230))
    for r, (mode, label) in enumerate(rows):
        y = lab + r * (cell + lab)
        d.text((6, y + cell // 2), label, fill=(230, 230, 230))
        for c, a in enumerate(angles):
            f = os.path.join(frames, f'{mood}-{mode}-{a}.png')
            if not os.path.exists(f): continue
            im = Image.open(f).convert('RGB').resize((cell, cell), Image.LANCZOS)
            S.paste(im, (150 + c * cell, y + lab))
            d.text((150 + c * cell + 4, y + 4), f'{a} deg', fill=(200, 200, 200))
    S.save(out, quality=88) if out.endswith('.jpg') else S.save(out)


FACE_N = {'front': (0, 0, 1), 'back': (0, 0, -1), 'left': (-1, 0, 0), 'right': (1, 0, 0)}   # in the GLB (Y up)


def sun_dirs():
    """The moods' sun directions, read from src/worlds/first-words-moods.ts (the values propview lights with)."""
    src = open(os.path.join(os.path.dirname(__file__), '../../../src/worlds/first-words-moods.ts')).read()
    out = {}
    for mood in ('morning', 'dusk'):
        block = src[src.index(f'  {mood}: {{'):]
        x, y, z = (float(v) for v in re.search(r'sunDir: \[([^\]]+)\]', block).group(1).split(','))
        n = math.sqrt(x * x + y * y + z * z); out[mood] = (x / n, y / n, z / n)
    return out


def face_sun(face, angle, sun):
    """N.L of a body face after the turntable turned the prop by `angle` degrees about Y."""
    nx, ny, nz = FACE_N[face]; a = math.radians(angle)
    rx, rz = nx * math.cos(a) + nz * math.sin(a), -nx * math.sin(a) + nz * math.cos(a)
    return rx * sun[0] + ny * sun[1] + rz * sun[2]


def relight(frames):
    res = {}; suns = sun_dirs()
    for mood in ('morning', 'dusk'):
        for a in (45, 135, 225, 315):
            mf = os.path.join(frames, f'{mood}-mask-{a}.png')
            if not os.path.exists(mf): continue
            m = np.asarray(Image.open(mf).convert('RGB'), np.int32)
            row = {}
            for mode in ('painted', 'nodivide'):
                f = os.path.join(frames, f'{mood}-{mode}-{a}.png')
                if not os.path.exists(f): continue
                im = lin(np.asarray(Image.open(f).convert('RGB'), np.float64))
                Y = im @ np.array([.2126, .7152, .0722])
                for face, col in FACES.items():
                    sel = (np.abs(m - np.array(col)).sum(-1) < 60)
                    sel &= ~(np.roll(~sel, 2, 0) | np.roll(~sel, -2, 0) | np.roll(~sel, 2, 1) | np.roll(~sel, -2, 1))  # 2 px inside
                    if sel.sum() > 200: row.setdefault(face, {})[mode] = {'Y': round(float(Y[sel].mean()), 4), 'px': int(sel.sum())}
            for face in row: row[face]['sun_NdotL'] = round(face_sun(face, a, suns[mood]), 3)
            faces = sorted(row, key=lambda f: -row[f]['sun_NdotL'])
            if len(faces) >= 2:
                lit, shade = faces[0], faces[-1]
                row['lit_vs_shade'] = {'lit': lit, 'shade': shade, **{m: round(row[lit][m]['Y'] / max(row[shade][m]['Y'], 1e-6), 2)
                                       for m in ('painted', 'nodivide') if m in row[lit] and m in row[shade]}}
            res[f'{mood}/{a}'] = row
    return res


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--frames', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--cell', type=int, default=320); ap.add_argument('--ext', default='png', choices=['png', 'jpg'])
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for mood in ('morning', 'dusk'): contact(a.frames, mood, a.cell, os.path.join(a.out, f'contact-{mood}.{a.ext}'))
    r = relight(a.frames)
    json.dump(r, open(os.path.join(a.out, 'relight.json'), 'w'), indent=1)
    print(json.dumps(r, indent=1))


if __name__ == '__main__':
    main()
