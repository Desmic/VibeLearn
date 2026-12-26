# (supervisor for task AP1) Cut sheets, bursts and single frames out of a recording of the game, one call each.
#   python tools/probes/ap1-cut.py sheet <start_s> <end_s> [n=12]            n whole frames evenly spaced, 4 across
#   python tools/probes/ap1-cut.py burst <start_s> [n=8] [step_s=0.2] [zoom=2] [cx=0.5] [cy=0.62]
#                                                                           n frames in a row; zoom crops round (cx, cy), fractions of the frame
#   python tools/probes/ap1-cut.py frame <t_s> [zoom=1] [cx=0.5] [cy=0.5]     one frame, whole or cropped, at full sharpness
#   python tools/probes/ap1-cut.py pair <old_s> <new_s> [n=4] [step_s=1] [zoom=1] [cx=0.5] [cy=0.5]
#                                                                           (supervisor, 26 Dec, for AP2) before and after in ONE picture: the top row from the
#                                                                           first recording (AP1_REC), the bottom row from the second (AP1_REC2), each from its own second
# AP1_REC names the recording (default: the whole-level walk on commit 2293321, 1920x1080, 25 pictures a second, 1270 s).
# AP1_OUT names the folder the pictures go to (default: quality/ap1/walk of the main checkout).
# Each tile carries its second in the recording. The result's path is printed. Frames, not motion.
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

REC = os.environ.get('AP1_REC', 'E:/Projects/VibeLearn/_scratch_review/jb1/walk229/walk/walk-2293321-1920-with-sound.webm')
FF = 'E:/Projects/VibeLearn/assets/third-party/ffmpeg/ffmpeg-9.1-essentials_build/bin/ffmpeg.exe'
OUT = os.environ.get('AP1_OUT', 'E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/ap1/walk')
REC2 = os.environ.get('AP1_REC2', '')
os.makedirs(OUT, exist_ok=True)


def grab(t, zoom=1.0, cx=0.5, cy=0.5, rec=None):
    f = os.path.join(tempfile.gettempdir(), 'ap1-cut-%d-%d.jpg' % (os.getpid(), int(t * 1000)))
    vf = []
    if zoom > 1:
        w, h = 1 / zoom, 1 / zoom
        x, y = min(max(cx - w / 2, 0), 1 - w), min(max(cy - h / 2, 0), 1 - h)
        vf = ['-vf', 'crop=iw*%.4f:ih*%.4f:iw*%.4f:ih*%.4f' % (w, h, x, y)]
    subprocess.run([FF, '-v', 'error', '-y', '-ss', '%.3f' % t, '-i', rec or REC, '-frames:v', '1', *vf, '-q:v', '2', f], check=True)
    im = Image.open(f).convert('RGB'); im.load(); os.remove(f)
    return im


def tile(times, zoom, cx, cy, name, across=4, tw=480):
    ims = [grab(t, zoom, cx, cy) for t in times]
    th = round(tw * ims[0].height / ims[0].width)
    rows = (len(ims) + across - 1) // across
    sheet = Image.new('RGB', (across * tw, rows * th), '#202020'); d = ImageDraw.Draw(sheet)
    for i, (t, im) in enumerate(zip(times, ims)):
        x, y = (i % across) * tw, (i // across) * th
        sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
        d.rectangle([x, y, x + 62, y + 13], fill='#000000'); d.text((x + 3, y + 1), '%.1f s' % t, fill='#ffffff')
    p = '%s/%s.jpg' % (OUT, name); sheet.save(p, quality=88); print(p)


a = sys.argv[1:]
num = lambda i, d: float(a[i]) if len(a) > i else d
if not a or a[0] not in ('sheet', 'burst', 'frame', 'pair'):
    sys.exit(__doc__ or 'sheet | burst | frame | pair')
if a[0] == 'pair':
    if not REC2:
        sys.exit('pair needs AP1_REC2, the second recording')
    o, w, n, step, zoom, cx, cy = num(1, 0), num(2, 0), int(num(3, 4)), num(4, 1), num(5, 1), num(6, .5), num(7, .5)
    tw = 480; rows = [[grab(o + step * i, zoom, cx, cy) for i in range(n)], [grab(w + step * i, zoom, cx, cy, REC2) for i in range(n)]]
    th = round(tw * rows[0][0].height / rows[0][0].width); sheet = Image.new('RGB', (n * tw, 2 * th), '#202020'); d = ImageDraw.Draw(sheet)
    for r, (ims, t0, tag) in enumerate(zip(rows, (o, w), ('before', 'after'))):
        for i, im in enumerate(ims):
            x, y = i * tw, r * th; sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
            d.rectangle([x, y, x + 104, y + 13], fill='#000000'); d.text((x + 3, y + 1), '%s %.1f s' % (tag, t0 + step * i), fill='#ffffff')
    p = '%s/pair-%06.1f-%06.1f-z%g.jpg' % (OUT, o, w, zoom); sheet.save(p, quality=88); print(p); sys.exit(0)
if a[0] == 'sheet':
    s, e, n = num(1, 0), num(2, 60), int(num(3, 12))
    tile([s + (e - s) * i / max(n - 1, 1) for i in range(n)], 1, .5, .5, 'sheet-%04d-%04d' % (s, e))
elif a[0] == 'burst':
    s, n, step, zoom = num(1, 0), int(num(2, 8)), num(3, .2), num(4, 2)
    tile([s + step * i for i in range(n)], zoom, num(5, .5), num(6, .62), 'burst-%06.1f-z%g' % (s, zoom))
else:
    t, zoom = num(1, 0), num(2, 1)
    p = '%s/frame-%06.1f-z%g.jpg' % (OUT, t, zoom); grab(t, zoom, num(3, .5), num(4, .5)).save(p, quality=90); print(p)
