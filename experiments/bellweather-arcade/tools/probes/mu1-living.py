# (task MU1, for SD1) Reads what mu1-living.mjs wrote:  python tools/probes/mu1-living.py <folder>
# Footfalls are counted here from the ankles' curves alone (as sd1-check.py does, at an even 60 a second), and set against the steps the listener said.
import json, os, sys
import numpy as np
from scipy.signal import find_peaks
for name in ('present', 'v5', 'gap', 'cut'):
    f = f'{sys.argv[1]}/{name}.json'
    if not os.path.exists(f): continue
    d = json.load(open(f, encoding='utf8')); R, log, marks = d['rows'], d['log'], d['marks']; print(f'\n== {name}: foot bones {d["bones"]}, {len(R)} ticks')
    if len(R) < 50: print('too few ticks: the listener did not run'); continue
    t = np.array([r[0] for r in R]); H = np.array([[r[1], r[2]] for r in R]); sp = np.array([r[3] for r in R]); old, rides, hop = (np.array([r[k] for r in R], bool) for k in (5, 6, 7)); on = np.array([r[8] is not None for r in R])
    gaps = np.diff(t); print(f'time between ticks, ms: median {np.median(gaps) * 1000:.0f}, 95 % {np.percentile(gaps, 95) * 1000:.0f}, longest {gaps.max() * 1000:.0f}')
    at = lambda a, q, w=.2: bool(a[(t > q - w) & (t < q + w)].any()); exact = lambda a, q: bool(a[min(len(a) - 1, np.searchsorted(t, q))]); steps = [e for e in log if e['what'] == 'step']; used, late, missed = set(), [], []
    u = np.arange(t[0], t[-1], 1 / 60)
    for i, F in ((0, 'L'), (1, 'R')):
        h = np.interp(u, t, H[:, i]); lows, _ = find_peaks(-h, prominence=.08, distance=12)
        for q in u[lows]:
            if at(old, q) or at(rides, q) or at(hop, q): continue
            near = [(abs(e['t'] - q), n) for n, e in enumerate(steps) if e['foot'] == F and n not in used and abs(e['t'] - q) < .16]
            if near: n = min(near)[1]; used.add(n); late.append(steps[n]['t'] - q)
            else: missed.append((F, round(float(q), 2), f'speed {float(np.interp(q, t, sp)):.1f}'))
    print(f'footfalls on foot {len(late) + len(missed)}, with a step {len(late)}, without {missed}')
    if late: print(f'step minus lowest point, ms: median {np.median(late) * 1000:.0f}, from {min(late) * 1000:.0f} to {max(late) * 1000:.0f}')
    print('steps with no such footfall', [(e['t'], e['foot'], e['weight'], e['speed']) for n, e in enumerate(steps) if n not in used])
    for label, a in (('riding (the flag the listener reads)', old), ("riding (RD1's rides)", rides), ('hopping', hop)):
        print(f'{label}: {a[1:][a[1:]].size and float(gaps[a[1:]].sum()):.1f} s, steps in it {sum(exact(a, e["t"]) for e in steps)}')
    still = np.array([sp[(t > q - .5) & (t < q + .3)].max() < .08 for q in t]); print(f'standing still: {float(gaps[still[1:]].sum()):.1f} s, steps in it {sum(exact(still, e["t"]) for e in steps)}')
    wrong = [(e['t'], e['ground'], 'on a letter' if exact(on, e['t']) else 'on the ground') for e in steps if (e['ground'] in ('letter', 'bridge')) != exact(on, e['t'])]
    print('steps by ground', {k: sum(e['ground'] == k for e in steps) for k in sorted({e['ground'] for e in steps})}, 'against where he stood', wrong)
    ends = [m['t'] for m in marks] + [1e9]
    made = [e for e in log if e['what'] == 'made']; asked = [m for m in marks if m['what'] == 'make']; print('making sounds', len(made), [(e['t'], e['material'], e['size']) for e in made], '| things made', sum(max(0, m['after'] - m['before']) for m in asked), [(m['word'], m['before'], m['after']) for m in asked])
    for k, m in enumerate(marks): print(f"  {m['t']:7.2f} {m['what']} {m.get('word', '')}: " + ', '.join(f'{w} {n}' for w, n in sorted({w: sum(e['what'] == w and m['t'] <= e['t'] < ends[k + 1] for e in log) for w in {e['what'] for e in log}}.items()) if n))
