"""(task TN1) the court's gate put into a BUILD COPY only (never the checkout): python tn1-wire.py <copy>/src [--check]
Each text must be there exactly once, or it stops, says which, and writes nothing; a text already there is passed over. --check writes nothing
at all and may be given the checkout's own src. It touches three files: city/court-place.ts (after WL1's lines), worlds/first-words-court-kit.ts, story.ts. PT1's tree and
LT1's light have their own scripts and do not touch these places."""
import sys
R = sys.argv[1].replace('\\', '/')
CHECK = '--check' in sys.argv
if not CHECK and '_scratch_review' not in R: sys.exit('tn1-wire: this is not a build copy: ' + R)
OUT = []


def edit(f, steps):
    p = f'{R}/{f}'; s = open(p, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'; done = 0
    for old, new, sign in steps:
        if sign in s: continue
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        if s.count(old) != 1: sys.exit(f'tn1-wire: {f}: there {s.count(old)} times, wanted once: {old[:120]}')
        s = s.replace(old, new); done += 1
    OUT.append((p, s)); print('tn1-wire:', f, done, 'of', len(steps))


edit('city/court-place.ts', [
    ("import { PLAY_PROBLEMS } from '../worlds/first-words-play';", "import { buildTownGate } from './town-shapes';   // (task TN1)\nimport { PLAY_PROBLEMS } from '../worlds/first-words-play';", "from './town-shapes'"),
    ("  const arcade = darkBlock ? buildArcade(root, darkBlock) : null;",
     "  // (task TN1) the town's gate over the way north; the old arcade stands only until the gate's stone is there, or if it never comes\n"
     "  const arcade = darkBlock ? buildArcade(root, darkBlock) : null; const townGate = darkBlock ? buildTownGate(root, darkBlock, { low, stands: () => { if (arcade) arcade.group.visible = false; } }) : null; W.__vlTownGate = { gate: townGate, old: arcade };", 'buildTownGate(root'),
    ("    arcade?.tick(veilMat ? 1 - (veilMat.uniforms.uClear.value as number) : 1, time); for (const t of doorTicks) t();",
     "    { const dark = veilMat ? 1 - (veilMat.uniforms.uClear.value as number) : 1; arcade?.tick(dark, time); townGate?.tick(dark, time); /* (task TN1) */ } for (const t of doorTicks) t();", 'townGate?.tick'),
])
# the ribbon beam and its two posts go: the bells hang on threads from the gate's own fold
edit('worlds/first-words-court-kit.ts', [
    ("  { piece: 'beam', at: [BELL[0], BELL[1] + 3.13, BELL[2]], yaw: 0 },\n  { piece: 'sign_post', at: [BELL[0] - 1.5, BELL[1], BELL[2]], scale: [1.25, 1.327, 1.25] },\n  { piece: 'sign_post', at: [BELL[0] + 1.5, BELL[1], BELL[2]], scale: [1.25, 1.327, 1.25] },\n",
     "  // (task TN1) empty: the bells hang from the town's gate (city/town-shapes.ts)\n", 'the bells hang from the town'),
])
edit('story.ts', [
    ("  for (const dx of [-1.5, 1.5]) o.solid(BELL_FRAME.x + dx, BELL_FRAME.z, .26);\n", "  // (task TN1) no posts under the bells any more: they hang from the town's gate, and one walks freely under them\n", 'no posts under the bells'),
])
if CHECK: print('tn1-wire: checked, nothing written')
else:
    for p, s in OUT: open(p, 'w', encoding='utf8', newline='').write(s)
