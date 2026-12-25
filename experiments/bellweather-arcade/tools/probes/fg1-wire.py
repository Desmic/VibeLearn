# Task FG1: figures stand in the light, put into a BUILD COPY's source only (never the checkout).  python fg1-wire.py <copy>/src
#   python fg1-wire.py --check <any src>   looks only, writes nothing (the checkout may be asked too)
# LT1's lines go in here only where they are not in yet: beside LT1's own script (lt1-wire.py), run LT1's first.
# Each text is found exactly once, or the script stops and says which is gone. Nothing is written until every text has been found.
# These are the lines the owners get (TASK-FG1-NOTES.md). They go in before or after TQ1's and MI1's (no line of theirs is an anchor here).
import sys, pathlib
CHECK = '--check' in sys.argv; src = pathlib.Path([a for a in sys.argv[1:] if a != '--check'][0]).resolve()
if not CHECK and '_scratch_review' not in str(src): sys.exit('fg1-wire: this is not a build copy: ' + str(src))
done = []
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'fg1-wire: {name}: found {n} times, wanted 1: {old[:110]}')
        b = b.replace(old, new.replace('\n', nl))
    done.append((p, b, len(pairs)))

# before the mesh is put on a body: TQ1 rewrites that line and the ones round it, and leaves this one alone
FLAGS = "      m.castShadow = !eyes && variant.shadow !== false; m.receiveShadow = false;"
edit('people/real-people.ts', [
  ("import type { Townsperson } from '../townsfolk-rig';", "import type { Townsperson } from '../townsfolk-rig';\nimport { standInLight } from '../kit/live-shadow';   // (task FG1)"),
  (FLAGS, FLAGS + "\n      standInLight(m, { own: variant.shadow === false ? .1 : 1, hold: .2, apart: .05, face: [rig.height * .74, rig.height * .84] });   // (task FG1) shade falls on them. 1 m: past their own old shadow in the kept map (a walker is not in it)"),
])
edit('zip/zip-v3.ts', [
  ("import { loaderFor } from '../kit/kit';", "import { loaderFor } from '../kit/kit';\nimport { standInLight } from '../kit/live-shadow';   // (task FG1)"),
  ("  // ---------------------------------------------------------------- clips, turned into his A-pose rest",
   "  standInLight(root, { own: .1, hold: .08, apart: .035 });   // (task FG1: all of him, his scarf's tails and motes too; he is not in the kept map)\n\n  // ---------------------------------------------------------------- clips, turned into his A-pose rest"),
])
MOOD = "(window as any).__vlMood=skyMood;(window as any).__vlPaintStyle=setPaintStyle;(window as any).__vlWater=tickWater;"
main = [
  ("import { warmUp } from './kit/warm';", "import { liveShadow, standInLight, walkedOff, STAND_IN_LIGHT, HOLD_FACES, SET_APART } from './kit/live-shadow';   // (task FG1)\nimport { warmUp } from './kit/warm';"),
  ("// (late=0: N8AO's own transparency-aware path instead of the late layer;",
   "// (task FG1) High: his own shadow walks with him, laid into the kept map each frame (kit/live-shadow.ts). liveshadow=0: the soft spot alone; standlight=0: figures out of the shade, as before; hold=0: faces not held against the light; apart=0: no edge that sets figures off a dark ground\n"
   "if(paintedParams.get('standlight')==='0')STAND_IN_LIGHT.value=0;if(paintedParams.get('hold')==='0')HOLD_FACES.value=0;if(paintedParams.get('apart')==='0')SET_APART.value=0;const prints=walkedOff(()=>people);   // (task FG1)\n"
   "const zipShadow=paintedStudy&&zipRig&&!ZIP_OLD&&gfx.tier==='high'&&paintedParams.get('liveshadow')!=='0'?liveShadow(renderer,sun):null;(window as any).__vlFigureLight={stand:STAND_IN_LIGHT,hold:HOLD_FACES,apart:SET_APART,set:standInLight,live:zipShadow};   // (task FG1)\n"
   "zipShadow?.add({root:zip,middle:.8,radius:1.9,height:ZIP_FORM.height,casts:m=>!/^(ZipEyes|ZipMouth|ZipRing|cell-motes)$/.test(m.name),whole:()=>zipV3?.v3.body?.skin.state.form??1});zipShadow?.spot(contact.material,.38);   // (task FG1)\n"
   "// (late=0: N8AO's own transparency-aware path instead of the late layer;"),
  ("  const passes=()=>{promenade?.beforeRender();",
   "  zipShadow?.tick();   // (task FG1)\n  const passes=()=>{promenade?.beforeRender();"),
  # a sun that turned within half a second of the last redraw was forgotten: after a cut of the light the old shadows stayed
  ("function tickMood(){\n", "let sunTurned=false;   // (task FG1) a turn of the sun not yet in the kept shadow map\nfunction tickMood(){\n"),
  ("  if((window as any).__vlFlight?.active)return;\n  const far=", "  if(turned||prints.tick(elapsed))sunTurned=true;   // (task FG1) noted before the flight leaves; and somebody in the map has walked off\n  if((window as any).__vlFlight?.active)return;\n  const far="),
  ("  if(far||(turned&&elapsed-moodShadowAt>.5)){if(far)", "  if(far||(sunTurned&&elapsed-moodShadowAt>.5)){sunTurned=false;/* (task FG1) */if(far)"),
]
if 'buildLightPlan' not in (src / 'main.ts').read_bytes().decode('utf-8'):   # LT1's lines, from _scratch_review/lt1/report-1.txt, as they stand there
    main += [
      ("import { FIRST_WORDS_LOOK } from './worlds/first-words-look';", "import { FIRST_WORDS_LOOK } from './worlds/first-words-look';\nimport { buildLightPlan } from './kit/light-plan';import { FIRST_WORDS_LIGHT, FIRST_WORDS_LIGHT_OWN, lightNow } from './worlds/first-words-light-plan';   // (task LT1)"),
      (MOOD, MOOD + "\nif(skyMood&&paintedParams.get('level')==='city'&&paintedParams.get('light')!=='0'){const plan=buildLightPlan({scenes:FIRST_WORDS_LIGHT,own:FIRST_WORDS_LIGHT_OWN,now:()=>lightNow(zip.position)});skyMood.lay((m,t)=>plan.over(m,t));(window as any).__vlLight=plan}   // (task LT1) the level's light, scene by scene; light=0: the place's own moods"),
    ]
edit('main.ts', main)
if ' lay(f:' not in (src / 'kit/sky-mood.ts').read_bytes().decode('utf-8'):
    edit('kit/sky-mood.ts', [
      ("  let forced: { name: string; k: number } | null = null;\n", "  let forced: { name: string; k: number } | null = null;\n  let laid: ((cur: Live, t: number) => void) | null = null;   // (task LT1) a plan of light over the places' moods, under a forced one\n"),
      ("    if (forced) {\n", "    laid?.(cur, U.uTime.value);   // (task LT1)\n    if (forced) {\n"),
      ("    tick(t: number, at: T.Vector3, camera: T.Camera) {\n", "    /** (task LT1) lay a plan over the places' own moods (kit/light-plan.ts) */ lay(f: ((cur: Live, t: number) => void) | null) { laid = f; },\n    tick(t: number, at: T.Vector3, camera: T.Camera) {\n"),
    ])
for p, b, n in done:
    if not CHECK: p.write_bytes(b.encode('utf-8'))
    print('found, nothing written:' if CHECK else 'wired', p.name, n)
