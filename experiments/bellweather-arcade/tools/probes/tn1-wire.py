"""(task TN1) the court's gate put into a BUILD COPY only (never the checkout): python tn1-wire.py <copy>/src [--check]
Each text must be there exactly once, or it stops, says which, and writes nothing; a text already there is passed over. --check writes nothing
at all and may be given the checkout's own src. It touches four files: city/court-place.ts (after WL1's lines), court-kit.ts, story.ts, city/play.ts. PT1's tree and
LT1's light have their own scripts and do not touch these places."""
import sys
R = sys.argv[1].replace('\\', '/')
CHECK = '--check' in sys.argv
if not CHECK and '_scratch_review' not in R: sys.exit('tn1-wire: this is not a build copy: ' + R)
OUT = {}


def edit(f, steps):
    p = f'{R}/{f}'; s = OUT[p] if p in OUT else open(p, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'; done = 0
    for old, new, sign in steps:
        if sign in s: continue
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        if s.count(old) != 1: sys.exit(f'tn1-wire: {f}: there {s.count(old)} times, wanted once: {old[:120]}')
        s = s.replace(old, new); done += 1
    OUT[p] = s; print('tn1-wire:', f, done, 'of', len(steps))


edit('city/court-place.ts', [
    ("import { PLAY_PROBLEMS } from '../worlds/first-words-play';", "import { buildTownGate } from './town-shapes';   // (task TN1)\nimport { PLAY_PROBLEMS } from '../worlds/first-words-play';", "from './town-shapes'"),
    ("  const arcade = darkBlock ? buildArcade(root, darkBlock) : null;",
     "  // (task TN1) the town's gate over the way north; the old arcade stands only until the gate's stone is there, or if it never comes\n"
     "  const arcade = darkBlock ? buildArcade(root, darkBlock) : null; const townGate = darkBlock ? buildTownGate(root, darkBlock, { low, stands: () => { if (arcade) arcade.group.visible = false; } }) : null; W.__vlTownGate = { gate: townGate, old: arcade };", 'buildTownGate(root'),
    ("    arcade?.tick(veilMat ? 1 - (veilMat.uniforms.uClear.value as number) : 1, time); for (const t of doorTicks) t();",
     "    { const dark = veilMat ? 1 - (veilMat.uniforms.uClear.value as number) : 1; arcade?.tick(dark, time); townGate?.tick(dark, time); /* (task TN1) */ } for (const t of doorTicks) t();", 'townGate?.tick'),
])
# (TN1-R2, R7) the ribbon beam, its posts, their vines and their solids go only when the stone stands (whenTownGateStands), in either loading order
edit('city/court-place.ts', [
    ("import { buildTownGate } from './town-shapes';", "import { buildTownGate, whenTownGateStands } from './town-shapes';", 'whenTownGateStands }'),
    ("{ frame.userData.oaVines = true; let k = 0;", "{ frame.userData.oaVines = true; let k = 0; const bellVines = new T.Group(); bellVines.name = 'oa-bell-vines'; root.add(bellVines); whenTownGateStands(() => { bellVines.visible = false; });   // (task TN1)", "'oa-bell-vines'"),
    ("vine(foot, (gb.max.y - gb.min.y) * sa.y, root, 70 + k++)", "vine(foot, (gb.max.y - gb.min.y) * sa.y, bellVines, 70 + k++)", 'sa.y, bellVines'),
])
edit('court-kit.ts', [
    ("import { loadKitPieces,", "import { whenTownGateStands } from './city/town-shapes';   // (task TN1)\nimport { loadKitPieces,", "from './city/town-shapes'"),
    ("      feet(BELL_FRAME_PLACES);\n", "      // (task TN1) no feet of their own: story.ts's two larger solids stand round the same posts, and those can be taken away\n", 'no feet of their own'),
    ("frame.name = 'kit-bell-frame';", "frame.name = 'kit-bell-frame'; whenTownGateStands(() => { frame.visible = false; });", 'frame.visible = false'),
])
edit('story.ts', [
    ("import { buildFlightSchool } from './city/flight-school';", "import { buildFlightSchool } from './city/flight-school';\nimport { whenTownGateStands } from './city/town-shapes';   // (task TN1)", "from './city/town-shapes'"),
    ("  for (const dx of [-1.5, 1.5]) o.solid(BELL_FRAME.x + dx, BELL_FRAME.z, .26);\n",
     "  // (task TN1) the bells' two posts stop him until the town's gate stands; then the bells hang from its roof and one walks freely under them\n"
     "  for (const dx of [-1.5, 1.5]) { const x = BELL_FRAME.x + dx, z = BELL_FRAME.z, post = o.addBox(x - .23, x + .23, z - .23, z + .23); whenTownGateStands(() => { o.removeBox(post); }); }\n", "the bells' two posts stop him"),
])
# (TN1-R3, R8 and WL1-D5) nothing made is put where one of the gate's two walls hides it. HELD FILE: into the checkout only with play.ts's next batch
edit('city/play.ts', [
    ("import { PLAY_KINDS, PLAY_PROPS", "import { townGateStands } from './town-shapes'; import { TOWN_GATE } from '../worlds/first-words-town-shapes';   // (task TN1)\nimport { PLAY_KINDS, PLAY_PROPS", "import { townGateStands }"),   # (task JB1) hung on PLAY_KINDS: play.ts imports no PLAY_PROBLEMS since the split
    ("    for (const c of cameraSolids) { const b = new T.Box3().setFromObject(c); if (!b.isEmpty() && b.max.y > g() + .35",
     "    if (townGateStands()) for (const P of TOWN_GATE.piers) { const b = new T.Box3(new T.Vector3(P.x[0], g(), P.z[0]), new T.Vector3(P.x[1], g() + P.h, P.z[1])); if (!b.containsPoint(from)) boxes.push({ m: null, b }); }   // (task TN1, WL1-D5) the gate's two walls\n"
     "    for (const c of cameraSolids) { const b = new T.Box3().setFromObject(c); if (!b.isEmpty() && b.max.y > g() + .35", 'TOWN_GATE.piers'),
])
if CHECK: print('tn1-wire: checked, nothing written')
else:
    for p, s in OUT.items(): open(p, 'w', encoding='utf8', newline='').write(s)
