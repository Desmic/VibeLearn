#!/usr/bin/env python3
# Task G: per-view numbers side by side from shot runs (Gshots.mjs stats.json): label=path/to/stats.json[:variant] …
import sys, json
cols = []
for a in sys.argv[1:]:
    label, spec = a.split('=', 1); path, _, var = spec.partition(':')
    rows = [r for r in json.load(open(path)) if (r.get('variant', '') == var)]
    cols.append((label, {r['view']: r for r in rows}))
views = []
for _, d in cols:
    for v in d:
        if v not in views: views.append(v)
keys = [('sat', 'sat'), ('clip', 'clip%'), ('p5', 'p5'), ('p95', 'p95'), ('range', 'p5-95'), ('draws', 'draws'), ('programs', 'progs')]
print('| view | ' + ' | '.join(f'{k2} {l}' for k, k2 in keys for l, _ in cols) + ' |')
print('|' + '---|' * (1 + len(keys) * len(cols)))
for v in views:
    cells = []
    for k, _ in keys:
        for _, d in cols:
            r = d.get(v); cells.append('' if r is None else (f"{r[k]:.3g}" if isinstance(r[k], float) else str(r[k])) + ('' if r is None or r.get('ok', 'ok') == 'ok' else '*'))
    print(f'| {v} | ' + ' | '.join(cells) + ' |')
