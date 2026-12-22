# Task SN2: a recording of tools/probes/sn2-tap.js (webm, 32-bit samples, two channels: the mix, the clock) to a mono 16-bit wav that
# starts at a known audio-clock time, with a table: level, peak, brightness and the named events of each second.
#   python tools/probes/sn2-unpack.py quality/sn2/<run>/sound.webm   <folder with events.json> -> sound.wav, sound.txt
import sys, json, os, wave, numpy as np
def vint(b, i, keep):
    n = 1; m = 0x80
    while not b[i] & m: m >>= 1; n += 1
    v = b[i] if keep else b[i] & (m - 1)
    for k in range(1, n): v = v << 8 | b[i + k]
    return v, i + n, (not keep and v == (1 << 7 * n) - 1)
def blocks(b):
    i, out, name = 0, [], ''
    while i < len(b) - 2:
        t, j, _ = vint(b, i, True); s, j, unk = vint(b, j, False)
        if t in (0x18538067, 0x1F43B675, 0x1654AE6B, 0xAE, 0xA0, 0xE1): i = j; continue     # step inside
        if unk: i = j; continue
        if t in (0xA3, 0xA1): _, k, _ = vint(b, j, False); out.append(b[k + 3:j + s])
        if t == 0x86: name = b[j:j + s].decode()
        i = j + s
    return b''.join(out), name
d = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(sys.argv[1]); raw, name = blocks(open(sys.argv[1], 'rb').read()); E = json.load(open(d + '/events.json')); r = int(E['rate'])
x = np.frombuffer(raw[:len(raw) // 8 * 8], '<f4').reshape(-1, 2); y, c = x[:, 0].astype(float), x[:, 1].astype(float) * 4096
ok = np.where(c > 0)[0]; a = ok[0] if len(ok) else 0; y, c = y[a:], c[a:]; dc = np.diff(c[::480]); gaps = [(round(c[i * 480], 2), round(dc[i] - .01, 3)) for i in np.where(np.abs(dc - .01) > .004)[0]]
t0 = float(np.median(c[:4800] - np.arange(min(4800, len(c))) / r))
w = wave.open(d + '/sound.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes((np.clip(y, -1, 1) * 32767).round().astype('<i2').tobytes()); w.close()
ev = sorted([(e['t'] - t0, 'sfx.' + e['name']) for e in E['sfx']] + [(e['t'] - t0, e['name']) for e in E['bed'] + E['line'] + E['marks']])
out = [f'# {d}: {len(y) / r:.1f} s at {r} Hz ({name}); 0 s = audio clock {t0:.2f}; gaps in the recording: {gaps or "none"}; clipped samples {int((np.abs(y) > .999).sum())}', '   s   dBFS   peak  bright  events']
db = lambda v: 20 * np.log10(max(1e-7, v)); H = np.hanning(4096)
for s in range(int(len(y) / r)):
    q = y[s * r:(s + 1) * r]; F = sum(np.abs(np.fft.rfft(q[i:i + 4096] * H)) for i in range(0, r - 4096, 4096)); f = np.fft.rfftfreq(4096, 1 / r)
    out.append(f'{s:4d} {db(np.sqrt(np.mean(q ** 2))):6.1f} {db(np.abs(q).max()):6.1f} {int((F * f).sum() / max(1e-9, F.sum())):6d}   ' + ' '.join(f'{n}@{t - s:.2f}' for t, n in ev if s <= t < s + 1))
open(d + '/sound.txt', 'w').write('\n'.join(out) + '\n'); json.dump([[round(t, 3), n] for t, n in ev], open(d + '/sound-events.json', 'w')); print(out[0])
