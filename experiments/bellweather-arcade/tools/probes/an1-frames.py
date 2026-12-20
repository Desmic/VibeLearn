# Task AN1: frames out of a true-speed recording (OpenCV, already on disk), laid in a grid with their times, and the
# recording's own frame pacing (the gaps between frames that changed).
#   python tools/probes/an1-frames.py quality/an1/video/an1-stage-844x390.webm out.jpg --from 75 --every .5 --n 24 [--cols 4]
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
args = sys.argv[3:]
def opt(k, v):
    return args[args.index('--' + k) + 1] if '--' + k in args else v
start, every, n, cols = float(opt('from', '0')), float(opt('every', '.5')), int(opt('n', '24')), int(opt('cols', '4'))
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS) or 25
frames, times = [], []
want = [start + i * every for i in range(n)]
i, t = 0, 0.0
while want:
    ok, f = cap.read()
    if not ok:
        break
    t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
    if t >= want[0]:
        frames.append(f); times.append(t); want.pop(0)
print('read to', round(t, 1), 's;', len(frames), 'frames; fps', fps)
if not frames:
    sys.exit(1)
h, w = frames[0].shape[:2]
s = .5
tw, th = int(w * s), int(h * s)
rows = (len(frames) + cols - 1) // cols
sheet = np.full((rows * (th + 18), cols * tw, 3), 20, np.uint8)
for k, (f, tt) in enumerate(zip(frames, times)):
    r, c = divmod(k, cols)
    y, x = r * (th + 18), c * tw
    sheet[y + 18:y + 18 + th, x:x + tw] = cv2.resize(f, (tw, th))
    cv2.putText(sheet, f'{tt:.1f}s', (x + 4, y + 13), cv2.FONT_HERSHEY_SIMPLEX, .45, (230, 230, 230), 1)
cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
print(out)
