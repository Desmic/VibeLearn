# Task SY1: the lines of sy1-wire.py for the play AFTER THE SPLIT (SP1): into a COPY's city/play-making.ts, play-ctx.ts and play.ts.
#   python sy1-split-wire.py <copy>/src [--check]     --check: look for every place and write nothing
# Each place is found by its exact text, once; if any is missing they are all named and nothing is written.
import sys, pathlib, re
root = pathlib.Path(sys.argv[1]); assert '_scratch_review' in str(root.resolve()), 'only a copy is wired'
M = '   // (task SY1)'; bad = []; out = []
def edit(name, pairs):
    p = root / name; b = p.read_bytes().decode('utf8'); crlf = b.count('\r\n') > b.count('\n') / 2; s = b.replace('\r\n', '\n')
    if '(task SY1)' in s: bad.append(f'{name}: is wired already'); return
    for a, c in pairs:
        n = s.count(a)
        if n != 1: bad.append(f'{name}: found {n} times: {a[:130]}'); continue
        s = s.replace(a, c)
    out.append((p, name, len(pairs), (s.replace('\n', '\r\n') if crlf else s).encode('utf8')))

edit('city/play-making.ts', [
  ("import { letterCreature, type LetterCreature } from '../kit/letter-creature';", "import type { LetterCreature } from '../kit/letter-creature'; import type { SaidThing } from './said';" + M),
  ("  readonly creatureFor: (word: string, kind: string, colour: string | null, seed: number, still?: boolean /* (task QM1, WK1-D5) */) => LetterCreature;\n  readonly makeCreature: (word: string, m: Mods) => void;\n  readonly makePainted: (r: FreeRead, word: string, m: Mods) => void;\n",
   "  readonly creatureFor: (word: string, kind: string, colour: string | null, seed: number, still?: boolean /* (task QM1, WK1-D5) */, as?: SaidThing) => LetterCreature;   // (task SY1: `as`)\n  readonly makeCreature: (word: string, m: Mods, as?: SaidThing) => void;" + M + "\n  readonly makePainted: (r: FreeRead, word: string, m: Mods, as?: SaidThing) => void;" + M + "\n  /** (task SY1) one more of a thing that stands there, in a place of its own */\n  readonly another: (t: Thing, obj: T.Object3D, c: LetterCreature | null, size: { radius: number; height: number }) => Member;\n"),
  ("    if (content.length) $.lastSentence = content.slice(0, 6);\n", "    if (content.length) $.lastSentence = content.slice(0, 6);\n    if ($.phase === 'all' && $.talk.hear(text)) return;" + M + "\n"),
  ("  function creatureFor(word: string, kind: string, colour: string | null, seed: number, still = false) {\n    if (still) { const b = bodyOf(word, 'still'); return letterCreature({ word, plan: b.plan, colour: b.colour, seed, still: true }); }   // (task QM1, WK1-D5: \"cancer\" had eyes) lettering, and nothing that lives\n    const look = PLAY_BODIES[kind] ?? PLAY_BODIES.follows;\n    return letterCreature({ word, plan: look.plan, colour: colour ?? look.colour, seed });\n  }\n",
   "  function creatureFor(word: string, kind: string, colour: string | null, seed: number, still = false, as?: SaidThing) {" + M + "\n    return $.talk.body(word, still && !as ? 'still' : kind, colour, seed, as);   // (task SY1; task QM1, WK1-D5: a still word is lettering, and nothing that lives)\n  }\n"
   "  function another(t: Thing, obj: T.Object3D, c: LetterCreature | null, size: { radius: number; height: number }) {" + M + "\n"
   "    const first = t.members[0], A = $.placed() ? $.placeAsk() : null, mm = member(t, obj, c, A ? first.holder.position.clone() : spot(size.radius), size, first.grow?.to ?? first.holder.scale.x, $.sideOn(), .6);" + M + "\n"
   "    if (A) { const p: { x: number; y: number; z: number; yaw?: number } = $.placeFor(A, $.sizeAt(mm), t.props); if (p.yaw !== undefined) mm.holder.rotation.y = p.yaw; mm.holder.position.x = p.x; mm.holder.position.z = p.z; $.settleAt(mm, p); }" + M + "\n"
   "    return mm;\n  }\n"),
  ("  function makeCreature(word: string, m: Mods) {\n    const grave = $.isGrave(word);", "  function makeCreature(word: string, m: Mods, as?: SaidThing) {" + M + "\n    const grave = $.isGrave(as?.means ?? word) /* (task SY1: `means`) */;"),
  ("    const k = $.kinds.kindOf(word), kind = grave ? 'still' /* (task QM1, WK1) */ : m.float && k.kind !== 'flies' ? 'floats' : k.kind,", "    const k = $.kinds.kindOf(as?.means ?? word), kind = grave ? 'still' /* (task QM1, WK1) */ : as?.kind ?? (m.float && k.kind !== 'flies' ? 'floats' : k.kind) /* (task SY1) */,"),
  ("n = grave ? 1 : m.count /* (task QM1, WK1) */, props = $.kinds.propsOf(word, kind);", "n = grave ? 1 : m.count /* (task QM1, WK1) */, props = $.kinds.propsOf(as?.means ?? word, kind) /* (task SY1) */;"),
  ("(kind === 'confused' ? .6 : 1);", "(kind === 'confused' ? as?.body.scale ?? .6 : 1);" + M),
  ("t.natures = [grave ? 'still' /* (task QM1, WK1) */ : k.kind];", "t.natures = as && !grave ? as.natures /* (task SY1) */ : [grave ? 'still' /* (task QM1, WK1) */ : k.kind];"),
  ("const c = creatureFor(word, kind, m.colour, t.id * 7 + i, !!t.natures?.includes('still') /* (task QM1, WK1-D5) */);", "const c = creatureFor(word, kind, m.colour, t.id * 7 + i, !!t.natures?.includes('still') /* (task QM1, WK1-D5) */, as /* (task SY1) */);"),
  ("    if (k.kind !== 'still' && !grave /* (task QM1, WK1) */)", "    if (!as /* (task SY1) */ && k.kind !== 'still' && !grave /* (task QM1, WK1) */)"),
  ("  function makePainted(r: FreeRead, word: string, m: Mods) {", "  function makePainted(r: FreeRead, word: string, m: Mods, as?: SaidThing /* (task SY1) */) {"),
  ("    const one = { ...r, count: 1 } as FreeRead;\n", "    const one = { ...r, count: 1 } as FreeRead; if (as) t.natures = as.natures;" + M + "\n"),
  # (the burst, the sound of making and his joy at a word that only stands there: QM1's lines in `made`, already in the checkout; mine are gone)
  ("    if (r.guessed) $.bark(`${word}? …Near enough.`, 2.6);", "    if (r.guessed && !as /* (task SY1) */) $.bark(`${word}? …Near enough.`, 2.6);"),
  ("      } else if (t.kind === 'confused') {", "      } else if (t.kind === 'confused' && !t.members[0].creature /* (task SY1: each is puzzled in its own way) */) {"),
  ("wingsOf, creatureFor, makeCreature, makePainted,\n", "wingsOf, creatureFor, makeCreature, makePainted, another, /* (task SY1) */\n"),
])
edit('city/play-ctx.ts', [
  ("import type { PlayMaking } from './play-making';   // (task SP1)\n", "import type { PlayMaking } from './play-making';   // (task SP1)\nimport type { Talk } from './talk';" + M + "\n"),
  ("  readonly later: (s: number, fn: () => void) => number;\n", "  readonly later: (s: number, fn: () => void) => number;\n  /** (task SY1) talking to him while he has all his words */\n  readonly talk: Talk;\n"),
])
edit('city/play.ts', [
  ("import { buildMaking, type PlayMaking } from './play-making';   // (task SP1)\n", "import { buildMaking, type PlayMaking } from './play-making';   // (task SP1)\nimport { buildTalk } from './talk';" + M + "\n"),
  ("    get later() { return later; },", "    get talk() { return talk; }, /* (task SY1) */ get later() { return later; },"),
  ("  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn, gen: sayGen });\n", """  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn, gen: sayGen });
  // (task SY1) talking to him while he has all his words: src/city/talk.ts hears the line and uses these
  const talk: import('./talk').Talk = buildTalk({
    spec: o.spec, kinds, root, camera: o.camera, world, things, zip: o.zip, ground: g, clock: () => clock, all: () => phase === 'all',
    last: () => $.lastMade, setLast: t => { $.lastMade = t as Thing; }, bark, later, quietTown: () => { townT = Infinity; },
    makeCreature: (w, m, as) => $.makeCreature(w, m, as), makePainted: (r, w, m, as) => $.makePainted(r, w, m, as), unmake: (t, l) => $.unmake(t as Thing, l), act: a => $.act(a),
    another: (t, obj, c, size) => $.another(t as Thing, obj, c, size), buildThing: r => o.buildThing(r), burst: (at, n, v, c) => fx.burst(at, n, v, c),
  });
"""),
  ("      world.tick(dt, z); tickPlaces(dt);", "      talk.tick(dt); /* (task SY1) */ world.tick(dt, z); tickPlaces(dt);"),
  ("    root, world, get phase() { return phase; },", "    root, world, talk /* (task SY1) */, get phase() { return phase; },"),
  ("    dispose() { window.removeEventListener('pointerdown', $.onDown, true);", "    dispose() { talk.dispose(); /* (task SY1) */ window.removeEventListener('pointerdown', $.onDown, true);"),
])
edit('dream/dream.ts', [   # (SY1-R6; QM2 writes this file in the checkout)
  ("    if (r.quiet) return;   // (task WK1, WK1-D2)", "    if (r.quiet) { play?.talk.quiet(); /* (task SY1) no bright word after it */ return; }   // (task WK1, WK1-D2)"),
])
# "it" is the thing just made: the talk may name an older one
def also(name, pairs):
    for i, (p, n, k, b) in enumerate(out):
        if n != name: continue
        s = b.decode('utf8')
        for a, c in pairs:
            if s.count(a) != 1: bad.append(f'{name}: found {s.count(a)} times: {a[:130]}'); continue
            s = s.replace(a, c); k += 1
        out[i] = (p, n, k, s.encode('utf8'))
also('city/play-making.ts', [
  ("  readonly lastMade: Thing | null;", "  lastMade: Thing | null;   // (task SY1: the talk sets it)"),
  ("    get lastMade() { return lastMade; }, modsOf,", "    get lastMade() { return lastMade; }, set lastMade(v) { lastMade = v; }, /* (task SY1) */ modsOf,"),
])
# `const one` stays as RD1 looks for it, SY1's half on a line of its own (where RD1 has been first, jb1-glue.py has changed the pair above and this finds nothing)
for i, (p, n, k, b) in enumerate(out): out[i] = (p, n, k, re.sub(rb'as FreeRead; (if \(as\) t\.natures = as\.natures;   // \(task SY1\))(\r?\n)', rb'as FreeRead;\2    \1\2', b))
if bad:
    print('sy1-split-wire: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
for p, n, k, b in out:
    if '--check' not in sys.argv: p.write_bytes(b)
    print('sy1-split-wire:', n, k, 'edits', '(found, not written)' if '--check' in sys.argv else '')
