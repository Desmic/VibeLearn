"""(task HP1) the high place's lines for shared files, put into a BUILD COPY only (never the checkout).
  python hp1-wire.py <copy>/src      three lines in city/court-place.ts. (24 Dec: JG1 took the ground's lines into city/leap-place.ts itself: __vlHigh.ground)
  python hp1-wire.py <any src> --check      writes nothing; says for each line whether its place is there once. May look at the checkout.
Every place is looked for first: if one is missing nothing is written. A line that is in already is passed over. Nothing here touches the split files."""
import sys, pathlib
args = [a for a in sys.argv[2:] if not a.startswith('-')]; CHECK = '--check' in sys.argv; src = pathlib.Path(sys.argv[1]).resolve()
if not CHECK and '_scratch_review' not in str(src): sys.exit('hp1-wire: this is not a build copy: ' + str(src))
STEPS = {
  'court': ('city/court-place.ts', [
    ("import { cameraSolids } from '../facade';", "import { cameraSolids } from '../facade';\nimport { buildHighPlace } from './high-place';   // (task HP1)\nimport { bellSound } from './living-sounds';   // (task SD1, HP1)", "from './high-place'"),
    ("  // ── the pieces ──\n", "  // (task HP1) the stone over the rail; its bell is heard by the ear (SD1's bellSound) and by the court's people (CT1's rang)\n  const high = buildHighPlace(root, { him: () => W.__vlLeap?.pose ?? null, onRing: (hard, at) => { bellSound(hard, at); W.__vlTown?.rang?.(); } }); W.__vlHigh = high;\n\n  // ── the pieces ──\n", 'buildHighPlace(root'),
    ("tickWalkers(dt); treeFx?.tick(dt);", "tickWalkers(dt); treeFx?.tick(dt); high.tick(dt); /* (task HP1) */", 'high.tick(dt)'),
  ]),
}
out, bad = [], 0
for part in args or list(STEPS):
    name, steps = STEPS[part]; p = src / name
    if not p.exists(): print('hp1-wire:', name, 'is not there'); bad += 1; continue
    b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; did = 0
    for old, new, sign in steps:
        if sign in b: print('hp1-wire:', name, 'in already:', sign); continue
        old, new = old.replace('\n', nl), new.replace('\n', nl); n = b.count(old)
        if n != 1: print(f'hp1-wire: {name}: found {n} times, wanted 1: {old.strip()[:140]}'); bad += 1; continue
        b = b.replace(old, new); did += 1
    out.append((p, b)); print('hp1-wire:', name, did, 'of', len(steps), 'fit' if CHECK else 'to write')
if bad: sys.exit(f'hp1-wire: {bad} without a place; nothing written')
if CHECK: print('hp1-wire: CHECK OK, nothing written'); sys.exit(0)
for p, b in out: p.write_bytes(b.encode('utf-8'))
print('hp1-wire: written')
