# AN3: stick-figure contact sheets of whole CMU trials (from an3-trials.mjs poses.json), one picture per trial:
# each cell a moment (time written), the figure from the front (blue: left side, red: right side) and, beside it, from
# its right side (grey), with the floor line. Used to find where each trial's usable actions start and end.
#   python tools/probes/an3-sheet.py <poses.json> <out dir> [cols]
import json, sys, os
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 12
d = json.load(open(src))
names = d['names']; ix = {n: i for i, n in enumerate(names)}
bonesL = [('Hips', 'Spine'), ('Spine', 'Chest'), ('Chest', 'Neck'), ('Neck', 'Head'), ('Head', 'HeadTop')]
side = lambda s: [('Chest', 'UpperArm' + s), ('UpperArm' + s, 'LowerArm' + s), ('LowerArm' + s, 'Hand' + s), ('Hand' + s, 'Hand' + s + 'tip'),
                  ('Hips', 'UpperLeg' + s), ('UpperLeg' + s, 'LowerLeg' + s), ('LowerLeg' + s, 'Foot' + s), ('Foot' + s, 'Toe' + s)]
W, H, S = 150, 130, 62  # cell, pixels a metre
os.makedirs(out, exist_ok=True)
for name, tr in d['trials'].items():
    fr = tr['frames']; rows = (len(fr) + cols - 1) // cols
    img = np.full((rows * H + 24, cols * W, 3), 250, np.uint8)
    cv2.putText(img, f'{name}  {tr["secs"]:.1f} s', (6, 17), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 0, 0), 1, cv2.LINE_AA)
    for k, f in enumerate(fr):
        r, c = divmod(k, cols); ox, oy = c * W, 24 + r * H
        p = np.array(f['p'])
        hx, hz = p[ix['Hips']][0], p[ix['Hips']][2]
        # turned to the body's own heading (its hips' left-right line), so front and profile stay front and profile
        lv = p[ix['UpperLegL']] - p[ix['UpperLegR']]; ang = np.arctan2(-lv[2], -lv[0])
        ca, sa = np.cos(ang), np.sin(ang)
        q = p.copy(); dx, dz = p[:, 0] - hx, p[:, 2] - hz
        q[:, 0] = hx + dx * ca + dz * sa; q[:, 2] = hz - dx * sa + dz * ca
        p = q
        floor = oy + H - 12
        cv2.line(img, (ox + 4, floor), (ox + W - 4, floor), (200, 200, 200), 1)
        def front(q): return (int(ox + 45 - (q[0] - hx) * S), int(floor - q[1] * S))  # seen from its front: its left on the right
        def prof(q): return (int(ox + 112 - (q[2] - hz) * S), int(floor - q[1] * S))  # seen from its right: front (-z) to the right
        for a, b in [(x, y) for x, y in bonesL]:
            cv2.line(img, prof(p[ix[a]]), prof(p[ix[b]]), (150, 150, 150), 2, cv2.LINE_AA)
        for s, col in (('L', (200, 90, 30)), ('R', (40, 40, 210))):
            for a, b in side(s):
                cv2.line(img, prof(p[ix[a]]), prof(p[ix[b]]), (170, 170, 170) if s == 'L' else (120, 120, 120), 1, cv2.LINE_AA)
        for a, b in bonesL:
            cv2.line(img, front(p[ix[a]]), front(p[ix[b]]), (30, 30, 30), 2, cv2.LINE_AA)
        for s, col in (('L', (200, 90, 30)), ('R', (40, 40, 210))):
            for a, b in side(s):
                cv2.line(img, front(p[ix[a]]), front(p[ix[b]]), col, 2, cv2.LINE_AA)
        cv2.circle(img, front(p[ix['HeadTop']]), 4, (30, 30, 30), 1, cv2.LINE_AA)
        cv2.putText(img, f'{f["t"]:.1f}', (ox + 3, oy + 12), cv2.FONT_HERSHEY_SIMPLEX, .4, (0, 0, 0), 1, cv2.LINE_AA)
        cv2.rectangle(img, (ox, oy), (ox + W - 1, oy + H - 1), (225, 225, 225), 1)
    cv2.imwrite(os.path.join(out, f'{name}.png'), img)
print('sheets', len(d['trials']))
