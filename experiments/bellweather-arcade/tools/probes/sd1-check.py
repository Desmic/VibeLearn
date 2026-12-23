# (task SD1) Reads what sd1-render.mjs wrote:  python tools/probes/sd1-check.py <render folder>
# feet    every time an ankle comes down (found here from the curve alone, not by the listener's rule) against the steps the listener sounded
# flock   loudness of one, three and twelve birds from second 2 on, when the making of them is over
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import find_peaks, lfilter, butter, sosfilt
D = sys.argv[1]

def lufs(x, sr=48000, high=False):
    if high: x = sosfilt(butter(4, 300, 'high', fs=sr, output='sos'), x, axis=0)
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)
    e = np.add.reduceat((y ** 2).sum(1), np.arange(0, len(y), sr // 10)) / (sr // 10)
    m = np.convolve(e, np.ones(4) / 4, 'valid'); L = -.691 + 10 * np.log10(np.maximum(m, 1e-12))
    return -.691 + 10 * np.log10(max(1e-12, e.mean())), L.max()

if 'feet' in sys.argv or len(sys.argv) == 2:
    t = np.array(json.load(open(D + '/feet-track.json'))); log = [json.loads(l) for l in open(D + '/feet-log.txt', encoding='utf8') if l.startswith('{"t"')]
    steps = [e for e in log if e['what'] == 'step']; used = set(); late = []; missed = []
    for i, f in ((1, 'L'), (2, 'R')):
        h = t[:, i]; lows, _ = find_peaks(-h, prominence=.12, distance=12)
        for k in lows:
            near = [(abs(e['t'] - t[k, 0]), n) for n, e in enumerate(steps) if e['foot'] == f and n not in used and abs(e['t'] - t[k, 0]) < .13]
            if near: n = min(near)[1]; used.add(n); late.append(steps[n]['t'] - t[k, 0])
            else: missed.append((f, round(t[k, 0], 2), round(h[k], 3)))
    late = np.array(late) * 1000
    print(f'footfalls in the curve {len(late) + len(missed)}, with a step {len(late)}, without {missed}')
    print('steps with no such footfall', [(e['t'], e['foot'], e['weight']) for n, e in enumerate(steps) if n not in used])
    print(f'step minus the lowest point of the foot, ms: median {np.median(late):.0f}, from {late.min():.0f} to {late.max():.0f}')
    for n, a, b in (('stand', 1.2, 1.9), ('walk', 2.5, 6.8), ('run', 8.2, 11.8)):
        q = t[(t[:, 0] > a) & (t[:, 0] < b)]; print(n, 'lowest ankle over his root, cm: L %.1f R %.1f' % (q[:, 1].min() * 100, q[:, 2].min() * 100))
if 'flock' in sys.argv or len(sys.argv) == 2:
    for n in (1, 3, 12):
        sr, x = wavfile.read(f'{D}/flock{n}.wav'); x = x[int(2 * sr):] / 32768.; a, m = lufs(x); b, _ = lufs(x, high=True)
        print(f'{n:2d} birds: {a:.1f} LUFS over 8 s, loudest .4 s {m:.1f}, over 300 Hz {b:.1f}')
