# Task CM2 (CM2-R1): of a run of cm2-walk.mjs, every talk's close shot: does the lens arrive, and does it then rest.  python tools/probes/cm2-talks.py <run dir>
import json, sys
d = json.load(open(sys.argv[1] + '/rows.json')); c = {n: i for i, n in enumerate(d['cols'])}; R = d['rows']; g = lambda r, n: r[c[n]]
wrap = lambda a: (a + 180) % 360 - 180
i = 0
while i < len(R):
    if g(R[i], 'talkK') <= 0: i += 1; continue
    j = i
    while j < len(R) and g(R[j], 'talkK') > 0: j += 1
    S = R[i:j]; full = [r for r in S if g(r, 'talkK') >= .999]; before = R[max(0, i - 1)]
    print(f"talk t {g(S[0],'t'):.1f}-{g(S[-1],'t'):.1f}  he {g(S[0],'zx'):.1f},{g(S[0],'zz'):.1f}  k {max(g(r,'talkK') for r in S)}", end='')
    if full:
        arr = next((r for r in full if g(r, 'talkOff') < .05), None); e = full[-1]
        print(f"  turned {wrap(g(e,'yaw')-g(before,'yaw')):.0f} deg; in at t {g(full[0],'t'):.1f}; there (<5 cm) at {g(arr,'t') if arr else 'NEVER'}; off at the end {g(e,'talkOff'):.2f} m", end='')
        if arr:
            A = [r for r in full if g(r, 't') >= g(arr, 't')]; print(f"; then rests {g(A[-1],'t')-g(A[0],'t'):.1f} s, farthest off {max(g(r,'talkOff') for r in A):.3f} m", end='')
    print(); i = j
