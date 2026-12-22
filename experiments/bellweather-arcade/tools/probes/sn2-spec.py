# Task SN2: look at a sound. python tools/probes/sn2-spec.py in.wav out.png [from] [to]
# Top: level (dBFS, 20 ms). Below: spectrogram on a log frequency axis, 60 Hz to 16 kHz, 90 dB of range. Prints the loud
# partials that last, and sample jumps (a splice in the recording or a click in the sound).
import sys, wave, numpy as np
from scipy import signal
from PIL import Image, ImageDraw
def load(p):
    w = wave.open(p); n = w.getnframes(); c = w.getnchannels(); x = np.frombuffer(w.readframes(n), '<i2').astype(float) / 32768
    return x.reshape(-1, c).mean(1) if c > 1 else x, w.getframerate()
def jumps(x, r, k=14):
    # second difference far above its own neighbourhood: a discontinuity
    d = np.abs(np.diff(x, 2)); m = signal.lfilter(np.ones(960) / 960, 1, d) + 2e-5; i = np.where((d[960:] > k * m[:-960]) & (d[960:] > 1.5e-3))[0] + 960
    out = []
    for j in i:
        if not out or j - out[-1][0] > r * .02: out.append((int(j), float(d[j])))
    return [(round(a / r, 3), round(b, 4)) for a, b in out]
if __name__ == '__main__':
    x, r = load(sys.argv[1]); a = float(sys.argv[3]) if len(sys.argv) > 3 else 0; b = float(sys.argv[4]) if len(sys.argv) > 4 else len(x) / r
    y = x[int(a * r):int(b * r)]; W = 1600; H = 520; L = 120
    f, t, S = signal.stft(y, r, nperseg=2048, noverlap=2048 - max(64, min(1024, len(y) // W)), boundary=None, padded=False); P = 20 * np.log10(np.abs(S) + 1e-7)
    fq = np.geomspace(60, 16000, H); fi = np.clip(np.searchsorted(f, fq), 0, len(f) - 1); ti = np.linspace(0, P.shape[1] - 1, W).astype(int)
    G = np.clip((P[fi][:, ti] + 115) / 80, 0, 1)[::-1]
    rgb = np.stack([np.clip(G * 2.2 - .4, 0, 1), np.clip(G * 1.6 - .5, 0, 1), np.clip(np.sin(G * 3.1) * .7, 0, 1)], -1)
    im = Image.new('RGB', (W + 60, H + L + 30), (12, 12, 16)); im.paste(Image.fromarray((rgb * 255).astype('uint8')), (60, L)); d = ImageDraw.Draw(im)
    h = int(r * .02); e = [20 * np.log10(np.sqrt(np.mean(y[i:i + h] ** 2)) + 1e-6) for i in range(0, len(y) - h, h)]
    pts = [(60 + i * W / len(e), 5 + (L - 10) * min(1, max(0, -v / 90))) for i, v in enumerate(e)]; d.line(pts, fill=(120, 230, 160))
    for v in (-30, -50, -70): yy = 5 + (L - 10) * -v / 90; d.line([(60, yy), (W + 60, yy)], fill=(50, 50, 60)); d.text((4, yy - 5), str(v), fill=(200, 200, 200))
    for q in (100, 200, 500, 1000, 2000, 4000, 8000): yy = L + H - H * np.log(q / 60) / np.log(16000 / 60); d.text((4, yy - 5), str(q), fill=(200, 200, 200)); d.line([(54, yy), (60, yy)], fill=(200, 200, 200))
    step = max(.1, round((b - a) / 16, 1)); s = 0
    while s < b - a: xx = 60 + s / (b - a) * W; d.text((xx, L + H + 4), f'{a + s:.1f}', fill=(200, 200, 200)); d.line([(xx, L), (xx, L + H)], fill=(60, 60, 70)); s += step
    im.save(sys.argv[2]); J = jumps(y, r); print(sys.argv[1], f'{len(x) / r:.2f} s; jumps {len(J)}:', [(round(p + a, 3), q) for p, q in J[:40]])
