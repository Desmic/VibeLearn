# BEFORE THE SPLIT ONLY (23 December 23:27): it cannot run on today's checkout. Today's lines are in sy1-split-wire.py, which has --check.
# Task SY1: the lines that let the play use src/city/talk.ts, put into a COPY's play.ts (first argument: the copy's src). Each edit is exact and must
# be found once; what is missing is named and nothing is written. The same edits go into src/city/play-making.ts when the play is split (SP1).
import sys, pathlib
root = pathlib.Path(sys.argv[1]); assert '_scratch_review' in str(root.resolve()), 'only a copy is wired'
M = '   // (task SY1)'
def edit(name, pairs):
    p = root / name; b = p.read_bytes().decode('utf8'); crlf = b.count('\r\n') > b.count('\n') / 2; s = b.replace('\r\n', '\n'); bad = []
    if 'buildTalk' in s: print(name, 'is wired already'); return
    for a, c in pairs:
        n = s.count(a)
        if n != 1: bad.append((n, a[:110])); continue
        s = s.replace(a, c)
    if bad:
        for n, a in bad: print(f'{name}: found {n} times: {a}')
        sys.exit(1)
    p.write_bytes((s.replace('\n', '\r\n') if crlf else s).encode('utf8')); print(name, len(pairs), 'edits')
edit('city/play.ts', [
  ("import { letterCreature, glowTexture, type LetterCreature } from '../kit/letter-creature';", "import { letterCreature, glowTexture, type LetterCreature } from '../kit/letter-creature'; import { buildTalk } from './talk'; import type { SaidThing } from './said';" + M),
  ("  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn, gen: sayGen });\n", """  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn, gen: sayGen });
  // (task SY1) talking to him while he has all his words: src/city/talk.ts hears the line and uses these
  const talk = buildTalk({
    spec: o.spec, kinds, root, camera: o.camera, world, things, zip: o.zip, ground: g, clock: () => clock, all: () => phase === 'all',
    last: () => lastMade, setLast: t => { lastMade = t as Thing; }, bark, later, quietTown: () => { townT = Infinity; },
    makeCreature: (w, m, as) => makeCreature(w, m, as), makePainted: (r, w, m, as) => makePainted(r, w, m, as), unmake: (t, l) => unmake(t as Thing, l), act: a => act(a),
    buildThing: r => o.buildThing(r), burst: (at, n, v, c) => fx.burst(at, n, v, c),
    another(t0, obj, c, size) {
      const t = t0 as Thing, first = t.members[0], A = placed() ? placeAsk() : null, mm = member(t, obj, c, A ? first.holder.position.clone() : spot(size.radius), size, first.grow?.to ?? first.holder.scale.x, sideOn(), .6);
      if (A) { const p = placeFor(A, sizeAt(mm), t.props); if (p.yaw !== undefined) mm.holder.rotation.y = p.yaw; mm.holder.position.x = p.x; mm.holder.position.z = p.z; settleAt(mm, p); }
      return mm;
    },
  });
"""),
  ("    if (content.length) lastSentence = content.slice(0, 6);\n", "    if (content.length) lastSentence = content.slice(0, 6);\n    if (phase === 'all' && talk.hear(text)) return;" + M + "\n"),
  ("  function creatureFor(word: string, kind: string, colour: string | null, seed: number) {\n    const look = PLAY_BODIES[kind] ?? PLAY_BODIES.follows;\n    return letterCreature({ word, plan: look.plan, colour: colour ?? look.colour, seed });\n", "  function creatureFor(word: string, kind: string, colour: string | null, seed: number, as?: SaidThing) {" + M + "\n    return talk.body(word, kind, colour, seed, as);" + M + "\n"),
  ("  function makeCreature(word: string, m: Mods) {\n    const k = kinds.kindOf(word), kind = m.float && k.kind !== 'flies' ? 'floats' : k.kind, props = kinds.propsOf(word, kind);", "  function makeCreature(word: string, m: Mods, as?: SaidThing) {" + M + "\n    const k = kinds.kindOf(as?.means ?? word), kind = as?.kind ?? (m.float && k.kind !== 'flies' ? 'floats' : k.kind), props = kinds.propsOf(as?.means ?? word, kind);" + M),
  ("(kind === 'confused' ? .6 : 1);", "(kind === 'confused' ? as?.body.scale ?? .6 : 1);" + M),
  ("t.natures = [k.kind];", "t.natures = as?.natures ?? [k.kind] /* (task SY1) */;"),
  ("const c = creatureFor(word, kind, m.colour, t.id * 7 + i);", "const c = creatureFor(word, kind, m.colour, t.id * 7 + i, as /* (task SY1) */);"),
  ("    if (k.kind !== 'still') /* (task QM1, WK1-D9)", "    if (!as /* (task SY1) */ && k.kind !== 'still') /* (task QM1, WK1-D9)"),
  ("  function makePainted(r: FreeRead, word: string, m: Mods) {", "  function makePainted(r: FreeRead, word: string, m: Mods, as?: SaidThing /* (task SY1) */) {"),
  ("    const one = { ...r, count: 1 } as FreeRead;\n", "    const one = { ...r, count: 1 } as FreeRead; if (as) t.natures = as.natures;" + M + "\n"),
  ("    sfx.made(materialOf(t.word, t.kind)); fx.burst(at.clone().setY(at.y + .6), 22, 1.8, HOLO.made);", "    const alone = t.members[0]?.creature && t.natures?.includes('still'); if (!alone) { sfx.made(materialOf(t.word, t.kind)); fx.burst(at.clone().setY(at.y + .6), 22, 1.8, HOLO.made); }" + M),
  ("    tellZip(t);   // (task PL1)", "    if (!alone) tellZip(t);   // (task PL1) (task SY1: no joy at a word that only stands there)"),
  ("    if (r.guessed) bark(`${word}? …Near enough.`, 2.6);", "    if (r.guessed && !as /* (task SY1) */) bark(`${word}? …Near enough.`, 2.6);"),
  ("      world.tick(dt, z); tickPlaces(dt);", "      talk.tick(dt); /* (task SY1) */ world.tick(dt, z); tickPlaces(dt);"),
  ("      } else if (t.kind === 'confused') {", "      } else if (t.kind === 'confused' && !t.members[0].creature /* (task SY1: each is puzzled in its own way) */) {"),
  ("    root, world, get phase() { return phase; },", "    root, world, talk /* (task SY1) */, get phase() { return phase; },"),
  ("    dispose() { window.removeEventListener('pointerdown', onDown, true);", "    dispose() { talk.dispose(); /* (task SY1) */ window.removeEventListener('pointerdown', onDown, true);"),
])
