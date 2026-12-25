"""(task TQ1) TQ1's changes, put into a copy of src: python tq1-wire.py <copy>/src [--check] [part ...]      parts: loss copies (none named: these two), tiers, crown
--check writes nothing: says for every step whether its place is found, and ends 1 if one is not
loss    the city's shadow and the sky's reflection drawn again at once after a graphics loss (city/city-shadow.ts, city/gen-probe.ts)
copies  the people's lighter copies, chosen by pixels tall (kit/copy-by-size.ts, people/people-copies.ts new; people/real-people.ts, main.ts); copies=0: off
tiers   Low draws its glow, smooth edges and lens (quality.ts); post=0: as it was. NOT decided yet: named by hand only
cloud   (after lt1-wire.py, never before) LT1's cloud shade moved behind the court ground's leaf shade, which wiped it (painted.ts)
crown   (for the day PT1's wide great tree lands, not before) the two painted shade circles of the old crowns taken out (painted.ts, COURT_LIGHT)
Each step stops the script when the line it looks for is not there exactly once; a file already changed is left alone. Line endings are kept."""
import os, shutil, sys
CHECK = '--check' in sys.argv; A = [a for a in sys.argv[1:] if a != '--check']; R, want = A[0], A[1:] or ['loss', 'copies']; bad = 0
HERE = os.path.dirname(os.path.abspath(__file__))


def edit(f, steps):
    global bad
    p = f'{R}/{f}'; s = open(p, encoding='utf8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'
    if steps[-1][1].replace('\n', nl) in s: print('already there:', f); return   # (by the first line itself: another's words may name TQ1)
    miss = 0
    for old, new, what in steps:
        old, new = old.replace('\n', nl), new.replace('\n', nl)
        if s.count(old) != 1: miss += 1; print(f'NOT FOUND: {f} | {what}: the line is there {s.count(old)} times'); continue
        s = s.replace(old, new); print('found:' if CHECK else 'wired:', f, '|', what)
    if miss: bad += miss
    elif not CHECK: open(p, 'w', encoding='utf8', newline='').write(s)


def new(f):
    if CHECK: print('new file:', f, '(there already)' if os.path.exists(f'{R}/{f}') else ''); return
    shutil.copyfile(f'{HERE}/tq1-src/{f}', f'{R}/{f}'); print('new file:', f)


if 'loss' in want:
    edit('city/city-shadow.ts', [
        ("  let rt: T.WebGLRenderTarget | null = null, key: number[] | null = null, wait = 0;\n",
         "  let rt: T.WebGLRenderTarget | null = null, key: number[] | null = null, wait = 0;\n"
         "  // (task TQ1) the map lives on the card only: after a graphics loss it comes back empty, and an empty map says everything lies in shadow.\n"
         "  // So it is drawn again the moment the card is back, from the last sun, before the first picture (and with the pause card open, when nothing ticks)\n"
         "  let heard = false; const last = { root: null as T.Object3D | null, sun: new T.Vector3() };\n", 'what is kept'),
        ("  const stats = { builds: 0, firstMs: 0, lastMs: 0, size: o.size };\n", "  const stats = { builds: 0, firstMs: 0, lastMs: 0, size: o.size, back: 0 /* (task TQ1) times drawn again after a loss */ };\n", 'the count'),
        ("      if (!renderer || !sunDir || (wait -= dt) > 0) return;",
         "      if (renderer && !heard) { heard = true; renderer.domElement.addEventListener('webglcontextrestored', () => { if (!last.root) return; stats.back++; build(renderer, last.root, last.sun); }); }   // (task TQ1)\n"
         "      if (!renderer || !sunDir || (wait -= dt) > 0) return;", 'the listener'),
        ("return; key = k;\n      build(renderer, root, sunDir);", "return; key = k;\n      last.root = root; last.sun.copy(sunDir);   // (task TQ1)\n      build(renderer, root, sunDir);", 'the last sun'),
    ])
    edit('city/gen-probe.ts', [
        ("const rt = prefilteredTarget(W); let key: number[] | null = null, wait = 0;\n",
         "const rt = prefilteredTarget(W); let key: number[] | null = null, wait = 0;\n"
         "  let heard = false, last: MoodLike | null = null;   // (task TQ1) the sky it was last drawn from: drawn again at once when the graphics come back after a loss (the brass and the glass stood black)\n", 'what is kept'),
        ("  const stats = { builds: 0, firstMs: 0, lastMs: 0 }; let t0 = 0;\n", "  const stats = { builds: 0, firstMs: 0, lastMs: 0, back: 0 /* (task TQ1) times drawn again after a loss */ }; let t0 = 0;\n", 'the count'),
        ("  return {\n    stats,\n    get texture()",
         "  const draw = (renderer: T.WebGLRenderer, mood: MoodLike) => { const img = skyImage(mood);   // (task TQ1: out of tick, so a loss can ask for it too)\n"
         "    prefilterInto(renderer, W, () => { t0 = performance.now(); return img; }, rt, () => { stats.lastMs = +(performance.now() - t0).toFixed(1); if (!stats.builds++) stats.firstMs = stats.lastMs; }); };\n"
         "  return {\n    stats,\n    get texture()", 'the drawing, by itself'),
        ("      if (!renderer || !mood || (wait -= dt) > 0) return;",
         "      if (renderer && !heard) { heard = true; renderer.domElement.addEventListener('webglcontextrestored', () => { if (!last) return; stats.back++; key = keyOf(last); draw(renderer, last); }); }   // (task TQ1)\n"
         "      if (!renderer || !mood || (wait -= dt) > 0) return;", 'the listener'),
        ("return; key = k;\n      const img = skyImage(mood);\n      prefilterInto(renderer, W, () => { t0 = performance.now(); return img; }, rt, () => { stats.lastMs = +(performance.now() - t0).toFixed(1); if (!stats.builds++) stats.firstMs = stats.lastMs; });\n",
         "return; key = k;\n      last = mood; draw(renderer, mood);   // (task TQ1)\n", 'the last sky'),
    ])

if 'sun' in want:   # by name only: wanted only if tq1-sun.mjs shows that today's main.ts does not bring the shade back by itself
    edit('main.ts', [
        ("  renderer.shadowMap.needsUpdate=true;   // (task UI1)\n",
         "  sun.shadow.map=null;renderer.shadowMap.needsUpdate=true;   // (task UI1; task TQ1, TQ1-D3) the sun's own shadow map is let go, so three makes it anew: drawn again into the lost one, the court stood without any shade\n", "the sun's own shadow after a loss"),
    ])

if 'copies' in want:
    new('kit/copy-by-size.ts'); new('people/people-copies.ts')
    edit('people/real-people.ts', [
        ("import { PEOPLE_MOUTH } from '../worlds/first-words-mouths';\n",
         "import { PEOPLE_MOUTH } from '../worlds/first-words-mouths';\n"
         "import { WornCopies } from '../kit/copy-by-size'; import { copyRule, HAS_COPIES, LOOKER } from './people-copies';   // (task TQ1)\n", 'the imports'),
        ("const files = new Map<Who, Promise<T.Object3D>>();\nfunction loadFile(who: Who) {\n  let p = files.get(who);\n  if (!p) { p = loaderFor().loadAsync(`/characters/${who}.glb`).then(g => g.scene); files.set(who, p); }\n  return p;\n}\nconst madeGeo = new Map<Who, T.BufferGeometry[]>();\n",
         "// (task TQ1) the copies: '' the full one, '-low' and '-far' the lighter ones (people-copies.ts); copies=0 in the address: the full one always\n"
         "type Copy = '' | '-low' | '-far';\n"
         "const COPIES = typeof location === 'undefined' || new URLSearchParams(location.search).get('copies') !== '0';\n"
         "const files = new Map<string, Promise<T.Object3D>>();   // (task TQ1: by person and copy)\n"
         "function loadFile(who: Who, copy: Copy = '') {\n  let p = files.get(who + copy);\n  if (!p) { p = loaderFor().loadAsync(`/characters/${who}${copy}.glb`).then(g => g.scene); files.set(who + copy, p); }\n  return p;\n}\n"
         "const madeGeo = new Map<string, T.BufferGeometry[]>();   // (task TQ1: by person and copy)\n", 'the files by copy'),
        ("  loadFile(who).then(scene => {\n    scene.updateMatrixWorld(true);\n",
         "  // (task TQ1) one skeleton for every copy (the full one's joints: a lighter copy has some of them); the copies stand side by side, the right one shown\n"
         "  let skeleton: T.Skeleton | null = null, joints: string[] = [];\n"
         "  const copies = new WornCopies(copyRule(who), rig.height, LOOKER); body.add(copies); root.userData.copies = copies;\n"
         "  const wear = (scene: T.Object3D, copy: Copy) => {\n    scene.updateMatrixWorld(true);\n", 'a copy put on'),
        ("    if (!src.length) throw Error(`no skinned mesh in ${who}.glb`);\n    const order = src[0].skeleton.bones.map(b => b.name).filter(n => bones[n]);\n    const inv = order.map(n => new T.Matrix4().makeTranslation(-at[n].x, -at[n].y, -at[n].z));\n    const skeleton = new T.Skeleton(order.map(n => bones[n]), inv);\n",
         "    if (!src.length) throw Error(`no skinned mesh in ${who}${copy}.glb`);\n    if (!skeleton) {   // (task TQ1)\n      joints = src[0].skeleton.bones.map(b => b.name).filter(n => bones[n]);\n      const inv = joints.map(n => new T.Matrix4().makeTranslation(-at[n].x, -at[n].y, -at[n].z));\n      skeleton = new T.Skeleton(joints.map(n => bones[n]), inv);\n    }\n    const skel = skeleton, whole = new T.Group(); whole.name = who + (copy || '-full');\n", 'one skeleton'),
        ("Math.max(0, order.indexOf(fileOrder[", "Math.max(0, joints.indexOf(fileOrder[", 'the joints by name'),
        ("    let made = madeGeo.get(who);\n", "    let made = madeGeo.get(who + copy);\n", 'the shapes by copy'),
        ("      madeGeo.set(who, made);\n", "      madeGeo.set(who + copy, made);\n", 'the shapes kept by copy'),
        ("tint ?? { value: new T.Vector3(0, 1, 1) } : null, side: rig.painted ? T.DoubleSide : T.FrontSide });",
         "tint ?? { value: new T.Vector3(0, 1, 1) } : null, side: rig.painted || copy /* (task TQ1, AS4-R3: the elder's lighter cloth is one sheet, seen from both sides) */ ? T.DoubleSide : T.FrontSide });", 'both sides of a lighter cloth'),
        ("      body.add(m); m.bind(skeleton, new T.Matrix4()); if (!eyes) seenBy(m);\n    });\n    ready = true;\n  }).catch(e => console.warn(`[people] ${who} unavailable`, e));\n",
         "      if (copy) m.raycast = () => {};   // (task TQ1: whoever asks what is under a point gets the full body, as before)\n"
         "      whole.add(m); m.bind(skel, new T.Matrix4()); if (!eyes) seenBy(m);\n    });\n    copies.set(copy ? copy.slice(1) : 'full', whole);   // (task TQ1)\n    ready = true;\n  };\n"
         "  loadFile(who).then(scene => { wear(scene, '');\n"
         "    if (COPIES && HAS_COPIES.has(who)) for (const c of ['-low', '-far'] as Copy[]) loadFile(who, c).then(s => wear(s, c)).catch(e => console.warn(`[people] ${who}${c} unavailable; the full one stays`, e));   // (task TQ1)\n"
         "  }).catch(e => console.warn(`[people] ${who} unavailable`, e));\n", 'the copies loaded'),
    ])
    edit('main.ts', [
        ("import { quality, saveChoice, autoBenchmark,", "import { peopleSeenBy } from './people/people-copies';   // (task TQ1)\nimport { quality, saveChoice, autoBenchmark,", 'the import'),
        ("const camera=new T.PerspectiveCamera(facadeStudy?56:52,innerWidth/innerHeight,.08,650);\n",
         "const camera=new T.PerspectiveCamera(facadeStudy?56:52,innerWidth/innerHeight,.08,650);\npeopleSeenBy(camera,()=>renderer.domElement.height);   // (task TQ1) the people's copies are chosen by how tall they stand in the picture this camera draws\n", 'whose picture counts'),
    ])

if 'tiers' in want:
    edit('quality.ts', [
        ("lobeTrees: 'distant', reflections: false, post: false, finish: true, glowScale: 4, glowMips: 4, fxaa: true, shafts: false, shaftScale: .5, paint: false, cloudSea: 16,",
         "lobeTrees: 'distant', reflections: false, post: true /* (task TQ1) */, finish: true, glowScale: 4, glowMips: 4, fxaa: true, shafts: false, shaftScale: .5, paint: false, cloudSea: 16,", "Low's glow, edges and lens"),
        ("(task M2, 27 Nov); Low grades inside each material\n", "(task M2, 27 Nov), and Low the same as Medium (task TQ1, 23 Dec: without it Low had no glow, no smooth edges and no soft background round a face)\n", 'the note on the field'),
        ("FXAA for MSAA; Low still grades in its materials.\n", "FXAA for MSAA; (task TQ1) and so does Low since 23 Dec.\n", 'the note on the tiers'),
    ])

if 'crown' in want:
    edit('painted.ts', [
        ("        ${court && withStrokes ? COURT_LIGHT : ''}\n",
         "        // (task TQ1, for PT1) no painted leaf shade here: the wide great tree throws its own, and two would darken the paving twice\n", 'the two shade circles'),
    ])

if 'cloud' in want:
    edit('painted.ts', [
        ("        ${CLOUD_SHADE}\n", "", "the cloud's shade, taken from before the court ground's own"),
        ("        directLight.color = vlBase * vlLit * vlFlat * ${v3(PAINT.litWarmth)};\n",
         "        ${CLOUD_SHADE}   // (tasks LT1, TQ1) last: the court's ground (city/ground-paint.ts) sets vlLit afresh just before vlFlat, and wiped it\n"
         "        directLight.color = vlBase * vlLit * vlFlat * ${v3(PAINT.litWarmth)};\n", "the cloud's shade, put last"),
    ])

if bad: print(f'{bad} STEPS NOT FOUND: a file with one missing was left as it was'); sys.exit(1)
print('ALL STEPS FOUND, nothing written' if CHECK else 'DONE')
