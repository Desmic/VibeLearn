# Task PT1: the painted great tree, put into a BUILD COPY's source only (never the checkout).  python pt1-wire.py <copy>/src [--land] [--check]
# --check writes nothing and may be run on the checkout's own src. --land leaves out the probe's handle __pt1 (no probe needs it since 24 December).
# Each text is found exactly once, or the script stops, says which is gone and writes nothing. The first part is what the one hand puts into
# src/city/court-place.ts. The second only stands in for LT1's lines where they have not landed, so that its suns can be looked at.
import sys, pathlib
check, land = '--check' in sys.argv, '--land' in sys.argv
src = pathlib.Path(sys.argv[1]).resolve()
if not check and '_scratch_review' not in str(src): sys.exit('pt1-wire: this is not a build copy: ' + str(src))
done = []
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'pt1-wire: {name}: found {n} times, wanted 1: {old[:140]}')
        if land: new = new.replace(' (window as any).__pt1 = { tree: t, old: obj };', '')
        b = b.replace(old, new.replace('\n', nl))
    done.append((p, b, len(pairs)))

edit('city/court-place.ts', [
  ("import { clearSight } from '../canopy';   // (task CM1)", "import { clearSight } from '../canopy';   // (task CM1)\nimport { buildPaintedTree, massMarks } from '../kit/painted-foliage';   // (task PT1)\nimport { GREAT_TREE, GREAT_TREE_LANDS, PF_DETAIL } from '../worlds/first-words-foliage';   // (task PT1)\nimport { quality } from '../quality';   // (task PT1)"),
  ("if (!low) treeFx = leafCards(obj, sizes.tree.size, root); greatTree = true;",
   "{ const see = { leaf: (m: T.Material) => { clearSight(m, 'shrink', { near: [1.6, 3.2], side: [.7, 1.5] }); }, wood: (m: T.Material) => { clearSight(m, 'dither'); } }, t = buildPaintedTree(GREAT_TREE, { detail: PF_DETAIL[quality().tier], name: 'oa-great-tree', patch: see, lands: GREAT_TREE_LANDS });\n"
   "        t.root.userData.noCameraBlock = true; root.add(t.root, massMarks(t.root, t.masses, 'oa-canopy-body')); obj.visible = false; treeFx = t; (window as any).__pt1 = { tree: t, old: obj }; }   // (task PT1) grown from data on every tier; the old model waits unseen\n"
   "      greatTree = true;"),
  # (PT1-R8) nobody sees the old tree, so its near model is not fetched
  ("(p.lod ?? 0) > 0 || p.kind === 'tree' && Math.hypot(p.at[0], p.at[2]) < 30 || p.kind === 'nestwall'", "(p.lod ?? 0) > 0 || p.kind === 'nestwall'"),
])
MOOD = "(window as any).__vlMood=skyMood;(window as any).__vlPaintStyle=setPaintStyle;(window as any).__vlWater=tickWater;"
if '(task LT1)' not in (src / 'main.ts').read_bytes().decode('utf-8'):
    edit('main.ts', [
      ("import { FIRST_WORDS_LOOK } from './worlds/first-words-look';", "import { FIRST_WORDS_LOOK } from './worlds/first-words-look';\nimport { buildLightPlan } from './kit/light-plan';import { FIRST_WORDS_LIGHT, FIRST_WORDS_LIGHT_OWN, lightNow } from './worlds/first-words-light-plan';   // (task LT1)"),
      (MOOD, MOOD + "\nif(skyMood&&paintedParams.get('level')==='city'&&paintedParams.get('light')!=='0'){const plan=buildLightPlan({scenes:FIRST_WORDS_LIGHT,own:FIRST_WORDS_LIGHT_OWN,now:()=>lightNow(zip.position)});skyMood.lay((m,t)=>plan.over(m,t));(window as any).__vlLight=plan}   // (task LT1)"),
    ])
for p, b, n in done:
    if not check: p.write_bytes(b.encode('utf-8'))
    print('fits' if check else 'wired', p.name, n)
