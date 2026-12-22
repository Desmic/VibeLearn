# Task SN2: sound.wav + sound-events.json in a folder -> sound.txt (each second: level, peak, brightness, events) and sound.png.
# python tools/probes/sn2-table.py <folder> [--cues]   (--cues: each `cue` mark alone: attack, length, level, brightness)
import sys, json, subprocess, numpy as np; sys.path.insert(0, __file__.rsplit('sn2-table', 1)[0]); from importlib import import_module
S = import_module('sn2-spec'); d = sys.argv[1]; y, r = S.load(d + '/sound.wav'); ev = json.load(open(d + '/sound-events.json')); H = np.hanning(4096); db = lambda v: 20 * np.log10(max(1e-7, v)); fq = np.fft.rfftfreq(4096, 1 / r)
def bright(q):
    F = sum(np.abs(np.fft.rfft(np.pad(q[i:i + 4096], (0, max(0, 4096 - len(q[i:i + 4096])))) * H)) for i in range(0, max(1, len(q) - 4096), 4096)); return int((F * fq).sum() / max(1e-9, F.sum()))
rows = [f'# {d}: {len(y) / r:.1f} s', '   s   dBFS   peak  bright  events']
for s in range(int(len(y) / r)):
    q = y[s * r:(s + 1) * r]; rows.append(f'{s:4d} {db(np.sqrt(np.mean(q ** 2))):6.1f} {db(np.abs(q).max()):6.1f} {bright(q):6d}   ' + ' '.join(f'{n}@{t - s:.2f}' for t, n in ev if s <= t < s + 1))
cues = [(t, n[4:]) for t, n in ev if n.startswith('cue ')]
if cues:
    rows += ['', 'cue                    attack ms  length ms   dBFS   peak  bright  loudness over time, 60 ms steps (dB)']
    for i, (t, n) in enumerate(cues):
        q = y[int(t * r):int(min(len(y) / r, t + 2.9) * r)]; a = np.abs(q); pk = a.max(); on = int(np.argmax(a > pk * .05)); last = len(a) - int(np.argmax(a[::-1] > pk * .0316)); h = int(.06 * r)
        rows.append(f'{n:24s} {(int(a.argmax()) - on) / r * 1000:7.0f} {(last - on) / r * 1000:9.0f} {db(np.sqrt(np.mean(q[on:last] ** 2))):7.1f} {db(pk):6.1f} {bright(q[on:last]):7d}  ' + ' '.join(f'{max(-99, db(np.sqrt(np.mean(q[on + j * h:on + (j + 1) * h] ** 2)) + 1e-9)):.0f}' for j in range(20)))
open(d + '/sound.txt', 'w').write('\n'.join(rows) + '\n'); print(rows[0], 'written'); subprocess.run([sys.executable, __file__.replace('sn2-table', 'sn2-spec'), d + '/sound.wav', d + '/sound.png'])
