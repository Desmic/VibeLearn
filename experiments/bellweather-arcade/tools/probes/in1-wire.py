# Task IN1: the living pool joined into a BUILD COPY's source only (never the checkout).  python in1-wire.py <copy>/src [--check]   (--check: looks for every place, writes nothing)
# After the split of 23 Dec 23:27 it needs no new names: neither file it changes was one of the four that were split.
# Each change finds its text once, or the script stops and says which text is gone. The changes to inward-place.ts are the ones to land when that file is IN1's.
import sys, pathlib, difflib
src = pathlib.Path(sys.argv[1]).resolve(); CHECK = '--check' in sys.argv
if '_scratch_review' not in str(src): sys.exit('in1-wire: this is not a build copy: ' + str(src))
def marked(was, now):
    # every line this writes or changes ends with the task's mark (a // comment is one in the shaders' text too)
    A, B = was.split('\n'), now.split('\n')
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag != 'equal':
            for j in range(j1, j2):
                if B[j].strip() and 'task IN1' not in B[j]: cr = B[j].endswith('\r'); B[j] = B[j].rstrip('\r') + '   // (task IN1)' + ('\r' if cr else '')
    return '\n'.join(B)
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; b0 = b
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'in1-wire: {name}: found {n} times, wanted 1: {old[:110]}')
        b = b.replace(old, new.replace('\n', nl))
    if CHECK: print('would wire', name, len(pairs), 'of', len(pairs), 'places found once'); return
    b = marked(b0, b); p.write_bytes(b.encode('utf-8')); print('wired', name, len(pairs))

edit('city/inward-place.ts', [
  ("import { quality } from '../quality';   // (task WL1)", "import { quality } from '../quality';   // (task WL1)\nimport { buildPoolLife, type PoolLife, type PoolPerson } from './pool-life'; import { inwardHelp } from '../kit/inward-help'; import { POOL_HELP, POOL_ONE_GUESS } from '../worlds/first-words-pool'; import { creatureSound } from './living-sounds';"),
  # the rim is laid stones now, and the rings belong to the living pool
  ("lip.scale.z = .55; lip.position.set(pc.x, g() + .03, pc.z); root.add(lip);", "lip.scale.z = .55; lip.position.set(pc.x, g() + .03, pc.z); root.add(lip); lip.visible = !o.makers;"),
  ("  type Src = { s: InwardSource;", '''  // the living pool: the heron, the boat, the fisher, the lily, the sleeper and the lodge as things that live there, and the one fish
  const life: PoolLife | null = o.makers ? buildPoolLife({ root, camera: o.camera, onSound: creatureSound, listened: () => listened, pool: pc, r: P.r, ground: g, water: () => g() + .02, zip: o.zip, ripple: (x, z, k) => pond.ripple(x, z, k), burst: o.burst, thing: o.makers.thing, person: n => o.makers!.person(n) as unknown as PoolPerson | null,
    tooSoon: (): boolean => api.active && !solved && !api.forceOpen && !api.sealed, seal: new T.Vector3(S.at[0], g(), S.at[1]), say: (who, line) => { o.guide.quiet('inward-' + who); o.guide.bark('inward-' + who, line, Math.max(3, line.length * .075), { anon: true }); } }) : null;
  let listened = false, lifeDt = 0, awake = true;   // has he heard anybody at the water; the time the place has not lived through yet, while he is far from it (IN1-R7)
  type Src = { s: InwardSource;'''),
  ("const p = (o.makers && madeOf(s.look, o.makers, srcs.length * 31 + 7)) || propOf(s.look), at =", "const p = life?.made(s.look, s.at, s.yaw ?? Math.atan2(pc.x - s.at[0], pc.z - s.at[1])) || (o.makers && madeOf(s.look, o.makers, srcs.length * 31 + 7)) || propOf(s.look), at ="),
  ("S.turn++; S.poke = 0;", "S.turn++; S.poke = 0; life?.touched(); if (poolSources.includes(S.s)) { listened = true; if (open && !solved) help.hear(); }"),
  # two guesses at a lock by default, one behind ?guesses=1; and the help for one who is stuck (TRIAL until a person has played it)
  ("  for (const s of [...INWARD.sources, ...SEAL.sources]) {", """  const poolSources = new URLSearchParams(location.search).get('guesses') === '1' ? INWARD.sources.map(s => POOL_ONE_GUESS[s.id] ? { ...s, lines: POOL_ONE_GUESS[s.id] } : s) : INWARD.sources, help = inwardHelp(poolSources, POOL_HELP);
  for (const s of [...poolSources, ...SEAL.sources]) {"""),
  ("  const usable = { has: (w: string) => o.met.has(w) || words().includes(w) };", """  const usable = { has: (w: string) => o.met.has(w) || words().includes(w) || (help.on && !solved && w === INWARD.locks[opened]?.word) };
  /** he is stuck: he looks at whoever would help (it stirs), or at the lock once the word can come; he starts it under his breath; and he says the pair over until his own engine finds it likeliest */
  const Z = window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void; __vlZipV3?: { feel?(n: string | null, s?: number): void } | null; __vlZipNotices?: { hold?(who: string): () => void } };
  let helping = false, overAt = 0, breathAt = 0, letGo: (() => void) | null = null; const helpLook = new T.Vector3();
  function helpEnd() { if (!helping) return; helping = false; Z.__vlZipLook?.(null); Z.__vlZipV3?.feel?.(null, .8); letGo?.(); letGo = null; }
  function helpTick() {
    const want = open && !solved ? INWARD.locks[opened]?.word : undefined; if (want) help.at(want); if (!want || !help.on) { helpEnd(); return; }
    if (!helping) { helping = true; overAt = clock + 1; breathAt = clock + .4; letGo = Z.__vlZipNotices?.hold?.('pool') ?? null; Z.__vlZipV3?.feel?.('curious', .8); }
    const ws = words(), last = ws[ws.length - 1], id = help.next(o.engine, last), S = srcs.find(x => x.s.id === id); if (S) helpLook.copy(S.at).setY(g() + S.top * .6); else helpLook.copy(locks[opened].root.position); Z.__vlZipLook?.(helpLook);
    if (flying.length || timers.length || speech.length) { overAt = Math.max(overAt, clock + .7); return; }
    if (clock >= breathAt) { breathAt = clock + POOL_HELP.every; if (help.breath()) o.bark(POOL_HELP.breath[want] ?? '', 2); if (S) S.stir = 0; }
    const k = clock >= overAt ? help.over(o.engine, last) : 0; if (k) { o.engine.read(last + ' ' + want, k); sfx.whisper(); }
  }"""),
  ("    if (!gh || !gh.usable) { sfx.hmm(); return false; }", "    if (!gh || !gh.usable) { if (gh && L0()) help.miss(); sfx.hmm(); return false; }"),
  ("  function sayGhost(w: string) {", "  const L0 = () => !api.duelSay && !solved && !!INWARD.locks[opened], first = (gh: Ghost) => gh.count === ghosts[0]?.count;\n  function sayGhost(w: string): boolean {"),
  # and two equally sure words are written equally large on his ring
  ("ghosts.map(x => ({ ...x, own: o.met.has(x.word) }))", "ghosts.map(x => ({ ...x, rank: !api.forceOpen && first(x) ? 0 : x.rank, own: o.met.has(x.word) }))"),
  # a line does not hang while its words still stand on his ribbon (it was there twice), and none hangs across him
  ("  function tickPres(z: T.Vector3, dt: number) {", '''  const onHim = (z: T.Vector3): Box[] => { const V = viewAt(o.camera, preAt.set(z.x, z.y + .92, z.z), preV); return preV.z > -.5 ? [] : [{ x0: (preV.x - .36) / V.w, x1: (preV.x + .36) / V.w, y0: (preV.y - .92) / V.h, y1: (preV.y + .95) / V.h }]; };
  const stands = (ws: string[]) => { const R = words(), least = Math.min(4, ws.length); for (let i = 0; i + least <= ws.length; i++) for (let j = 0; j + least <= R.length; j++) { let n = 0; while (n < least && ws[i + n] === R[j + n]) n++; if (n === least) return true; } return false; };
  function tickPres(z: T.Vector3, dt: number) {'''),
  ("placed: Box[] = open ? [...ring.taken, ...lockBoxes, ...speech] : [...speech];", "placed: Box[] = open ? [...ring.taken, ...lockBoxes, ...speech, ...onHim(z)] : [...speech, ...onHim(z)];"),
  ("S.poke > 3.6 && shown < (open ? PRE.most : 1);", "S.poke > 3.6 && !(open && !seal && stands(ws)) && shown < (open ? PRE.most : 1);"),
  # and a spoken line keeps off his whole body here, not only his head
  ("...(up && !api.forceOpen ? [up] : []), ...lockBoxes] : []),", "...(up && !api.forceOpen ? [up] : []), ...lockBoxes, ...(api.forceOpen ? [] : onHim(o.zip()))] : []),"),
  ("      const ok = gh.rank === 0;", "      const ok = first(gh); if (!ok) help.miss();"),   # as sure as the surest is enough (IN1-R1, R8: the engine lists the older of two equal words first)
  ("      ghosts = ghostsOf(o.engine, words(), usable, INWARD.ghosts);", "      helpTick(); ghosts = ghostsOf(o.engine, words(), usable, INWARD.ghosts);"),
  # a hanging line keeps a margin under the frame's top (BP1-R16), and may hang lower when there is no room above
  ("inFront && b.y1 < .49 &&", "inFront && b.y1 < .462 &&"),
  ("lift: [0, .06, .12, .18],", "lift: [0, .06, .12, .18, -.06, -.12],"),
  # a word that misses: it strikes the lock, is thrown off it, and the fish has it. The right word too soon comes back to him
  ("else { sfx.hmm(); o.bark(INWARD_LINES.thin", "else { sfx.hmm(); flyGlyph(w, L.root.position.clone(), () => o.zip().clone().setY(o.zip().y + 1.1), '#a99cc8', .75); o.bark(INWARD_LINES.thin"),
  ("} else if (L) flyGlyph(w, from, () => L.root.position.clone().add(new T.Vector3(0, -.6, 0)), '#d8cce8', .7, () => sfx.grain());", '''} else if (L) { help.miss(); const hit = L.root.position.clone(); flyGlyph(w, from, () => hit.clone(), '#d8cce8', .55, () => {
      L.hit(false); sfx.hmm(); const at = new T.Vector3(pc.x + (hit.x - pc.x) * .6, g() + .85, pc.z + (hit.z - pc.z) * .3 + .3), eaten = life?.feed(at, .95, () => sfx.grain()); if (!eaten) at.y = g() + .06;
      flyGlyph(w, hit, () => at.clone(), '#d8cce8', .95, () => { if (!eaten) { life?.plop(at.x, at.z); sfx.grain(); } }); }); }'''),
  ("if (clock > ringAt) { ringAt = clock + 1.7; const F", "lifeDt += dt; awake = (api.active && Math.hypot(o.zip().x - pc.x, o.zip().z - pc.z) < 34) || lifeDt >= .25; if (awake) { life?.tick(lifeDt); lifeDt = 0; } if (!life && clock > ringAt) { ringAt = clock + 1.7; const F"),
  ("        S.anim(clock, Math.min(S.poke, S.stir)); }", "        if (awake) S.anim(clock, Math.min(S.poke, S.stir)); }"),
  ("    root, ribbon, srcs, locks, pool: pc,", '''    root, ribbon, srcs, locks, pool: pc, life, help,
    /** a saved game comes back: the locks as they stood, with no sound, line or burst (src/city/play-return.ts; called after enable()) */
    restore(s: { opened?: number; solved?: boolean }) { opened = s.solved ? locks.length : Math.max(0, Math.min(locks.length - 1, Math.floor(s.opened ?? 0))); solved = !!s.solved; if (opened) { listened = openedOnce = true; } closeAt = clock; for (let i = 0; i < opened; i++) { locks[i].hit(true); locks[i].tick(9, o.camera, false, 0); } },'''),
  ("dispose() { window.removeEventListener('pointerdown', onDown, true);", "dispose() { helpEnd(); life?.dispose(); window.removeEventListener('pointerdown', onDown, true);"),
])
# the lily lies in the water; the two trial lines (tools/probes/in1-lines.json holds the same). The boat and the fisher keep their lines and their clips
edit('worlds/first-words-inward.ts', [
  ("at: [.6, -29.4], lines: ['Lily holds a frog, a…'], reach: 1.9", "at: [1.2, -30.1], lines: ['At night, a bee, a frog, a frog, a…'], reach: 2.4"),
  ("lines: ['Reeds lean to the boat.']", "lines: ['Boat rocks. Reeds lean to the boat.']"),
])
