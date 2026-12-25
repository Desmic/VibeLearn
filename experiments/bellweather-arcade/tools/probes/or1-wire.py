"""(task OR1) the Gate's isle put into a BUILD COPY only (never the checkout). After WL1's lines; any order with PT1, TN1, GP1, FR1 and HP1.
  python or1-wire.py <copy>/src [court] [solids]      all of it, or the part(s) named: `court` = city/court-place.ts, `solids` = island.ts (GT2's file, or whoever owns it)
  python or1-wire.py <any src> [court] [solids] --check      writes nothing; says for each line whether its place is there. May look at the checkout.
Every place is looked for first: if one is missing nothing is written. A line that is in already is passed over. The two parts belong together:
`court` alone leaves the old game's unseen solids on the isle, `solids` alone leaves the old picture with the new ones."""
import sys, pathlib
args = [a for a in sys.argv[2:] if not a.startswith('-')]; CHECK = '--check' in sys.argv; src = pathlib.Path(sys.argv[1]).resolve()
if not CHECK and '_scratch_review' not in str(src): sys.exit('or1-wire: this is not a build copy: ' + str(src))
MARK = '   // (task OR1)'
# old text, new text, how to know it is in, how many times the old text stands there
STEPS = {
  # The old isle's builder (way-dress.ts, untouched) is not run in the new level, and with it go its four lights in the air (the yellow discs round the
  # Gate's head, GT2-D4), its two flag poles, beds, setts and light path. The old game keeps all of them.
  'court': ('city/court-place.ts', [
    ("import { PLAY_PROBLEMS } from '../worlds/first-words-play';", "import { buildGateIsle as buildNewGateIsle } from './gate-isle';" + MARK + "\nimport { gateIsleIsNew } from '../worlds/first-words-gate-isle';" + MARK + "\nimport { PLAY_PROBLEMS } from '../worlds/first-words-play';", "from './gate-isle'", 1),
    ("  const gateIsle = buildGateIsle(root);", "  const gateIsle = gateIsleIsNew() ? buildNewGateIsle(root) : buildGateIsle(root); W.__vlGateIsle = gateIsle;" + MARK, 'W.__vlGateIsle', 1),
  ]),
  'solids': ('island.ts', [
    ("import { gateView } from './gate-view';", "import { gateView } from './gate-view';\nimport { GATE_ISLE_SOLIDS, gateIsleIsNew } from './worlds/first-words-gate-isle';" + MARK, "from './worlds/first-words-gate-isle'", 1),
    # (the calls first: the lines put in after them speak of opts.solid too)
    ("opts.solid(", "oldSolid(/* (task OR1) */ ", 'oldSolid(', 7),
    ("opts.addBox(ISLE.x + side * 1.7", "if (!newIsle) /* (task OR1) */ opts.addBox(ISLE.x + side * 1.7", 'if (!newIsle) /*', 1),
    # the two lantern posts at the landing: hiding them is not enough, their lanterns of light are drawn by kit/lumen.ts from a mark that asks nobody
    # whether its post is seen, and hung on in the air at both sides of the arrival (quality/gt2/logic-844-comes.jpg, first picture)
    ("for (const s of [-1, 1]) { const l = lanternPost(", "for (const s of newIsle ? [] : [-1, 1]) { /* (task OR1) */ const l = lanternPost(", 'of newIsle ? []', 1),
    ("  const g = opts.guide;\n", "  const g = opts.guide;\n"
     "  // (task OR1) in the first level the isle is another place: what stood here for the old game stops nobody, what is seen now does\n"
     "  const newIsle = gateIsleIsNew(), oldSolid: Opts['solid'] = (x, z, r) => { if (!newIsle) opts.solid(x, z, r); };\n"
     "  if (newIsle) { for (const [x, z, r] of GATE_ISLE_SOLIDS.circles) opts.solid(x, z, r); for (const [x0, x1, z0, z1] of GATE_ISLE_SOLIDS.boxes) opts.addBox(x0, x1, z0, z1); }\n", 'const newIsle =', 1),
  ]),
}
out, bad = [], 0
for part in args or list(STEPS):
    name, steps = STEPS[part]; p = src / name
    if not p.exists(): print('or1-wire:', name, 'is not there'); bad += 1; continue
    whole = b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; did = 0
    for old, new, sign, want in steps:
        if sign in whole: print('or1-wire:', name, 'in already:', sign); continue
        old, new = old.replace('\n', nl), new.replace('\n', nl); n = b.count(old)
        if n != want: print(f'or1-wire: {name}: found {n} times, wanted {want}: {old.strip()[:140]}'); bad += 1; continue
        b = b.replace(old, new); did += 1
    out.append((p, b)); print('or1-wire:', name, did, 'of', len(steps), 'fit' if CHECK else 'to write')
if bad: sys.exit(f'or1-wire: {bad} without a place; nothing written')
if CHECK: print('or1-wire: CHECK OK, nothing written'); sys.exit(0)
for p, b in out: p.write_bytes(b.encode('utf-8'))
print('or1-wire: written')
