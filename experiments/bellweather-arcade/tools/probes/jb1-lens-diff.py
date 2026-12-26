"""(task JB1) two folders of field-of-view traces compared, stretch by stretch:  python tools/probes/jb1-lens-diff.py <before> <after>     (one folder: what fields of view each stretch has, and where)
A stretch is cut wherever the story says something new (film, run phase, step, Mira's stage and shot, riding, the probe's own mark). Inside a piece the traces are laid start to start; a sample counts as different when no
value of the other trace within .7 game s of the same place is within 1 degree of it. Reported: different for over .3 s together. A piece only one trace has is named, not judged."""
import sys, json, glob, os
def load(d):
    out = {}
    for f in sorted(glob.glob(d + '/**/samples-*.json', recursive=True)):
        rows = json.load(open(f)); ps = []; was = None
        for r in rows:
            k = (('film' if r[2] else r[3]), r[4], r[5], r[6], 'riding' if r[20] else '', r[23] if len(r) > 23 else '')
            if k != was: ps.append((k, r[1], [])); was = k
            ps[-1][2].append((r[1] - ps[-1][1], r[14], r[22] if len(r) > 22 else 0))
        out[os.path.relpath(f, d).replace('\\', '/').replace('samples-', '').replace('.json', '')] = ps
    return out
X = 56 / 48 if '--was48' in sys.argv else 1; sys.argv = [a for a in sys.argv if a != '--was48']
name = lambda k: ' '.join(str(x) for x in k if x)
A = load(sys.argv[1])
if len(sys.argv) < 3:
    for f, ps in A.items():
        print('\n' + f); last = None
        for k, t, s in ps:
            v = [];
            for _, x, _2 in s:
                if not v or abs(v[-1] - x) > .6: v.append(round(x, 1))
            v = v if len(v) < 9 else v[:4] + ['…'] + v[-3:]
            if (v, k[0]) != last: print(f'  game {t:6.1f}  {name(k):44s} {v}')
            last = (v, k[0])
    sys.exit()
B = load(sys.argv[2]); print('stretch | piece | game s (before, after) | s different | before | after'); n = 0
for f in A:
    if f not in B: print(f, '| NOT IN THE SECOND'); continue
    pool = list(B[f]); wrong = {'before': [], 'after': []}
    for k, t, s in A[f]:
        i = next((i for i, p in enumerate(pool) if p[0] == k), None)
        if i is None: print(f'{f} | {name(k)} | {t:.1f} | only in the first'); continue
        _, t2, s2 = pool.pop(i)
        if k[0] == 'film': d = s[-1][0] - s2[-1][0]; s2 = [(q + d, x, c) for q, x, c in s2]; t2 -= d   # the film is laid by its END: it begins when the page is ready, not at a set second
        elif X != 1 and f.split('/')[0] in ('film', 'touch'): s = [(q, x * X, c) for q, x, c in s]   # --was48: after the real film the first set stood at 48 in place of 56, and every close shot narrows from that
        for one, two, own, who in ((s, s2, t, 'before'), (s2, s, t2, 'after')):
            top = two[-1][0]
            for q, x, _ in one:
                if q <= top + .7 and not any(abs(q - p) <= .7 and abs(x - y) <= 1 for p, y, _ in two):
                    y = min(two, key=lambda z: abs(z[0] - q))[1]; wrong[who].append((own + q, (x, y) if who == 'before' else (y, x), name(k), t + q, t2 + q))
    # joined over the borders of the pieces: a fault that lasts through several short steps is one fault
    for who, bad in wrong.items():
        run = []
        for w in sorted(bad) + [(1e9, None, '', 0, 0)]:
            if run and w[0] - run[-1][0] > .7:
                if run[-1][0] - run[0][0] > .3:
                    m = run[len(run) // 2]; n += 1; ks = list(dict.fromkeys(r[2] for r in run))
                    print(f'{f} | {ks[0]}{" … " + ks[-1] if len(ks) > 1 else ""} | {run[0][3]:.1f}, {run[0][4]:.1f} | {run[-1][0] - run[0][0]:.1f} (seen from {who}) | {m[1][0]:.1f} | {m[1][1]:.1f}')
                run = []
            run.append(w)
    for k, t, s in pool: print(f'{f} | {name(k)} | {t:.1f} | only in the second')
print(n, 'differences')
