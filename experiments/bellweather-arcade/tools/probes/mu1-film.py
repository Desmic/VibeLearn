# (task MU1) the opening film against the morning after it: loudness (BS.1770: 400 ms blocks every 100 ms, gated), of what sounds, by passage, and over the hand-over.
#   python tools/probes/mu1-film.py <wav> <s of the film's first frame> <s where the player has the game> [--each] [--blow: only the blow] [--saying: the town's saying is in it]
# `sounding`: the mean of the blocks within 20 LU of the loud ones (their 95th hundredth), so silences are out and the figure moves with the level. True peak: four times oversampled.
import sys, wave, numpy as np
from scipy.signal import lfilter, resample_poly
f, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); w = wave.open(f); R = w.getframerate(); assert R == 48000
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).T / 32768.; x = x if len(x) == 2 else np.vstack([x[0], x[0]])
k = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x)); C = np.r_[0, np.cumsum((k ** 2).sum(0))]
def E(p, q): p, q = max(0, int(p * R)), min(len(C) - 1, int(q * R)); return (C[q] - C[p]) / max(1, q - p)
L = lambda e: -.691 + 10 * np.log10(e + 1e-13)
def blocks(p, q, n=.4): return np.array([E(t, t + n) for t in np.arange(p, q - n + 1e-6, .1)])
def integ(p, q): e = blocks(p, q); g = e[L(e) > -70]; g = g if len(g) else e; h = g[L(g) > L(g.mean()) - 10]; return L(h.mean())
def sounding(p, q): e = blocks(p, q); m = L(e); h = m > np.percentile(m, 95) - 20; return L(e[h].mean()), np.median(m[h]), 100 * h.mean()
def tp(p, q): y = resample_poly(x[:, max(0, int(p * R)):int(q * R)], 4, 1, axis=1); return 20 * np.log10(np.abs(y).max() + 1e-9)
def row(n, p, q):
    if p < 0: return
    s = sounding(p, q); m = L(blocks(p, q, 3)) if q - p > 3 else np.array([np.nan]); print(f'{n:34s} {q-p:5.1f} s  integrated {integ(p,q):6.1f}  sounding {s[0]:6.1f} (median {s[1]:6.1f}, {s[2]:3.0f} % of the time)  short-term {m.min():6.1f} to {m.max():6.1f}  true peak {tp(p,q):5.1f}')
# the blow in the paving against the stars before it, at the film's own second 50.4 (T: where that is in the wav; a stall after it moves the hand-over and not this)
T = a + 50.4; mom = lambda p, q: L(blocks(p, q)).max()
blow = f'stars {integ(T-6.4,T-.65):.1f}, their last 1.5 s {L(E(T-2.1,T-.6)):.1f}; the .4 s before {L(E(T-.45,T-.05)):.1f}; the blow, its 1.5 s {integ(T,T+1.5):.1f}, its loudest .4 s {mom(T-.05,T+1):.1f}; over the stars {integ(T,T+1.5)-integ(T-6.4,T-.65):+.1f}, over their last 1.5 s {integ(T,T+1.5)-L(E(T-2.1,T-.6)):+.1f}, loudest .4 s over stars {mom(T-.05,T+1)-integ(T-6.4,T-.65):+.1f}, true peak {tp(T-.1,T+1.5):.1f}'
if '--blow' in sys.argv: print(f'film sounding {sounding(a, b)[0]:.1f} | {blow}'); sys.exit()
print(f)
if a < 0: print(f'(the sound began {-a:.1f} s into the film: the lab is not in this one)')
row('the film, first frame to hand-over', max(0, a), b); row('the morning, its first 60 s', b, min(b + 60, len(x[0]) / R - .5))
D = b - a - 63.4 if '--saying' in sys.argv else 0   # (what the saying puts between, if it is in: board 5's times are those of the data plus this)
for n, p, q in [('the lab', 0, 6.4), ('the sky', 6.9, 19), ('the flight', 19, 34.8), ('the tower, and he is alone', 34.8, 41.7), ('the town says it', 41.7, 0), ]:
    if q or D > 1: row('  ' + n, a + p, a + (q or 47.4))
for n, p, q in [('the stars come down', 44, 50.2), ('the strike', 50.4, 51.9), ('he is made', 51.9, 54), ('his breath, the look round', 54, 58.3), ('the tie, the laugh', 58.3, 61.2), ('the lens comes down', 61.2, 63.4)]: row('  ' + n, a + D + p, a + D + q)
s = [L(E(b + i, b + i + 1)) for i in range(-6, 8)]; print('one second at a time, -6 to +8 s round the hand-over:', ' '.join(f'{v:.1f}' for v in s)); print('the blow: ' + blow); print(f'3 s before {L(E(b-3,b)):.1f}, 3 s after {L(E(b,b+3)):.1f}: a step of {L(E(b,b+3))-L(E(b-3,b)):+.1f} dB;  the largest step between neighbouring seconds within 3 s of it: {max(abs(np.diff(s[3:9]))):.1f} dB')
if '--each' in sys.argv: print('film second: loudness', ' '.join(f'{int(t)}:{L(E(a+t,a+t+1)):.0f}' for t in range(max(0, int(-a) + 1), int(b - a) + 8)))
