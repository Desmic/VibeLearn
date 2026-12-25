# (task MU1) does a cue change what is heard? For each time: the level in short windows before and after, how sharp the onset is beside the eight seconds
# before it, the brightness, and which made voices sound.   python tools/probes/mu1-cues.py <render folder> <name> <time or mark text>:<label> ...
import sys, json, wave, numpy as np
d, name, *cues = sys.argv[1:]; w = wave.open(f'{d}/{name}.wav'); R = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(float) / 32768; J = json.load(open(f'{d}/{name}-notes.json')); N = J['notes']
nm = lambda m: ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][m % 12] + str(m // 12 - 1)
db = lambda a, b: 10 * np.log10((x[max(0, int(a * R)):int(b * R)] ** 2).mean() * 2 + 1e-12)
mono = x.mean(1); H = 480; F = 2048; win = np.hanning(F); K = (len(mono) - F) // H; S = np.array([np.log1p(300 * np.abs(np.fft.rfft(mono[i * H:i * H + F] * win))[:700]) for i in range(K)]); flux = np.r_[0, np.maximum(0, np.diff(S, axis=0)).sum(1)]; fall = np.r_[0, np.maximum(0, -np.diff(S, axis=0)).sum(1)]; T = (np.arange(K) * H + F / 2) / R
f = np.fft.rfftfreq(F, 1 / R)[:700]
def bright(a, b): s = np.expm1(S[(T >= a) & (T < b)]).mean(0) ** 2; return (s * f).sum() / s.sum()
def chroma(a, b):
    y = mono[int(a * R):int(b * R)]; m = np.abs(np.fft.rfft(y * np.hanning(len(y)))) ** 2; q = np.fft.rfftfreq(len(y), 1 / R); ok = (q > 70) & (q < 1400); c = np.zeros(12); np.add.at(c, np.round(69 + 12 * np.log2(q[ok] / 440)).astype(int) % 12, m[ok]); return np.sqrt(c / c.sum())
alike = lambda a, b, c, d: float((chroma(a, b) * chroma(c, d)).sum())
def there(t): return sorted({(n[3], n[2]) for n in N if n[0] <= t < n[0] + n[1]}, key=lambda q: q[1])
for c in cues:
    t, label = c.split(':', 1); t = float(t); a, b = there(t - .15), there(t + .6); near = (T > t - .1) & (T < t + .5); past = (T > t - 8) & (T < t - .2)
    # the lead-in is what sounds just before; `ratio`: the onset beside the strongest one of the eight seconds before
    print(f'{label} ({t:.2f} s)\n   level dB  -2..-1: {db(t-2,t-1):.1f}  -1..0: {db(t-1,t-.05):.1f} | 0-.3: {db(t+.05,t+.35):.1f}  .3-1: {db(t+.35,t+1):.1f}  1-2: {db(t+1,t+2):.1f}  2-3: {db(t+2,t+3):.1f}  3-5: {db(t+3,t+5):.1f}   lowest .1 s in the next 4: {min(db(t+i/10,t+i/10+.1) for i in range(1,40)):.1f}')
    print(f'   onset {flux[near].max():.0f}, strongest before it {flux[past].max():.0f} (x{flux[near].max()/flux[past].max():.2f});  fall {fall[near].max():.0f} beside {fall[past].max():.0f};  brightness {bright(t-1.5,t-.1):.0f} -> {bright(t+.1,t+1.5):.0f} Hz')
    print(f'   the twelve notes of the octave, 1.5 s before against 2 s after: {alike(t-1.5,t-.1,t+.3,t+2.3):.2f} alike (1 = the same chord and weights)')
    print('   before:', ' '.join(i + ' ' + nm(m) for i, m in a) or 'nothing', '\n   after: ', ' '.join(i + ' ' + nm(m) for i, m in b) or 'nothing')
