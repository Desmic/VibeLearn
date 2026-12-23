"""(task JN1) the few lines of play.ts and pieces-place.ts that ask the joins, put into the BUILD COPY only (never the checkout).
python jn1-wire.py <copy>/src   Each place is found by its own text; if that text is not there exactly once, it stops and says which.
SP1 puts the same lines into the real files; once a file has `buildJoinPlace` this script leaves it alone."""
import sys
R = sys.argv[1]
if '_scratch_review' not in R.replace('\\', '/'): sys.exit('jn1-wire: this is not a build copy: ' + R)


class File:
    def __init__(s, f): s.f = f; s.p = f'{R}/{f}'; s.t = open(s.p, encoding='utf8', newline='').read()
    def swap(s, old, new, what):
        n = s.t.count(old)
        if n != 1: sys.exit(f'jn1-wire: {s.f}: "{what}": the text it looks for is there {n} times. Look at the file, then at this script. Nothing was written.\n  {old[:160]}')
        s.t = s.t.replace(old, new); return s
    def before(s, at, new, what): return s.swap(at, new + at, what)
    def after(s, at, new, what): return s.swap(at, at + new, what)
    def every(s, old, new, least, what):
        n = s.t.count(old)
        if n < least: sys.exit(f'jn1-wire: {s.f}: "{what}": there {n} times, {least} looked for. Nothing was written.\n  {old[:160]}')
        s.t = s.t.replace(old, new); return s
    def save(s): open(s.p, 'w', encoding='utf8', newline='').write(s.t); print('jn1-wire: wired in the copy:', s.f)


P, W, S = File('city/play.ts'), File('city/pieces-place.ts'), File('city/trap-place.ts')
if 'buildJoinPlace' in P.t: print('jn1-wire: play.ts asks the joins already'); sys.exit(0)

P.before("import { buildTrap } from './trap-place';", "import { rowReader } from './joins/read-row'; import { JOIN_TABLE, JOIN_TABLE_FIRST } from '../worlds/first-words-joins'; import { buildJoinPlace } from './join-place';   // (task JN1)\n", 'imports')

# the reading of a row, the host the joins are given
P.before("  function makeRow(row: RowPiece[]) {", """  // (task JN1) two things side by side make a third (city/join-place.ts); ?joins=0 turns it all off, ?joins=all lets in every listed pair and not only the first ten
  const joins = params.get('joins') !== '0'; let rowAt = -1e9;
  const rows = rowReader(params.get('joins') === 'all' ? JOIN_TABLE : JOIN_TABLE_FIRST, { spec: o.spec, known: allKnown, kinds, archetypeKind: PLAY_ARCHETYPE_KIND, movesKind: PLAY_MOVES_KIND, isMod: w => !!isMod(w), isThing: w => !!isThing(w), isAct: w => !!PLAY_ACTS[w] }), joinOf = (row: RowPiece[]) => joins ? rows.joinOf(row) : null;
  const joinBody = (w: string, words: string[], m: Mods) => {
    const fr = isThing(w) ? readFree(o.spec, [...words, w].join(' '), { known: allKnown }) : null;
    if (fr?.thing) { const { kind, props } = rows.made(w);
      const b = o.buildThing({ ...fr, count: 1 } as FreeRead); return { obj: b.body as T.Object3D, creature: null, radius: b.radius, height: b.height, kind, props, base: 1 }; }
    const kind = kinds.kindOf(w).kind, c = creatureFor(w, kind, m.colour, ids * 7); return { obj: c.root as T.Object3D, creature: c, radius: c.extent.radius, height: c.extent.height, kind, props: kinds.propsOf(w, kind), base: Math.max(.35, Math.min(3, m.scale)) };
  };
  const joinPlace = buildJoinPlace({
    root, camera: () => o.camera, zip: o.zip, zipYaw: o.zipYaw, ground: g, walkable: o.walkable, phase: () => phase, busy: () => hushed || inwardPlace.open || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene', riding: () => !!riding,
    things: () => things as any, free: t => riding?.t !== (t as any) && catcher?.t !== (t as any) && chaser?.t !== (t as any), body: joinBody, addThing: addThing as any, member: member as any, measure, spot, sideOn, placed, placeAsk: placeAsk as any, placeFor: placeFor as any, settleAt: settleAt as any, takeUp: takeUp as any, makeWay: makeWay as any,
    made: made as any, unmake: unmake as any, modeOf: modeOf as any, actOn: (t, a) => { const was = lastMade; lastMade = t as any; act(a); lastMade = was; }, startRide: (t, path, secs) => startRide(t as any, path, secs), compile: (obj, w) => { o.compile(obj, w); }, bark: (s, secs) => bark(s, secs ?? 3), burst: (at, n, sz, c) => fx.burst(at, n, sz, c),
    world, loose, blocks, problems: () => problems as any, open: P => !shutIn() && reached(P as any), door: () => door, solve: solve as any, far: () => { const f = new T.Vector3(...PLAY_GAP_FAR); f.y = g(); return f; },
  });
""", 'the joins, before makeRow')

# making
P.swap("    if (r.head) { if (isThing(r.head)) { const fr = readFree(o.spec, [...r.modWords, r.head].join(' '), { known: allKnown });",
       "    const J = joinOf(row); rowAt = clock;   // (task JN1; rowAt: the morning's clock reads it, src/run/morning-clock.ts)\n    if (J && J.how !== 'alone') joinPlace.make(J, r.mods, r.modWords); else if (r.head) { if (isThing(r.head)) { const fr = readFree(o.spec, [...r.modWords, r.head].join(' '), { known: allKnown });", 'makeRow: make')
P.swap("    for (const [k, x] of Object.entries(r.lend)) t.props[k] = Math.max(t.props[k] ?? 0, x);", "    if (!J) for (const [k, x] of Object.entries(r.lend)) t.props[k] = Math.max(t.props[k] ?? 0, x);   // (task JN1)", 'makeRow: lend')
P.swap("    if (r.lenders.length) t.label = [...r.lenders, t.label].join(' ');", "    if (r.lenders.length && !J) t.label = [...r.lenders, t.label].join(' ');   // (task JN1)", 'makeRow: label')
P.swap("    for (const a of r.acts) act(a);", "    const acts = J ? J.mods.filter(w => PLAY_ACTS[w] && !isMod(w)).map(w => PLAY_ACTS[w]) : r.acts;   // (task JN1: a word that became part of a thing is not done to it)\n    for (const a of acts) act(a); if (J?.how === 'alone') joinPlace.others(J, t as any);", 'makeRow: acts')
P.swap("    if (r.acts.length) later(.8, ask); else ask();", "    if (acts.length) later(.8, () => joinPlace.ask(t, ask)); else joinPlace.ask(t, ask);", 'makeRow: ask')
P.swap("    return { t: t as unknown as RowThing, head: r.head, lenders: r.lenders };", "    return { t: t as unknown as RowThing, head: r.head, lenders: r.lenders, joined: !!J, motion: J ? joinPlace.motionOf(J) : undefined };   // (task JN1)", 'makeRow: return')
P.after("    const r = readRow(row); if (!r.head) return null;\r\n" if "    const r = readRow(row); if (!r.head) return null;\r\n" in P.t else "    const r = readRow(row); if (!r.head) return null;\n", "    { const J = joinOf(row); if (J && J.how !== 'alone') return joinPlace.ghost(J, r.mods, r.modWords); }   // (task JN1)\n", 'rowGhost')
# asked: what a place is told of a thing, and how a joined thing answers in its own way
P.before("  function checkProblems(t: Thing) {", "  /** (task JN1) what a place, the page or the shell is told of a thing: a joined one has more to answer with than it moves by */\n  function asks(t: Thing): Record<string, number> { return joinPlace.asks(t) ?? t.props; }\n", 'asks')
P.every("meets(t.props, ", "meets(asks(t), ", 6, 'asked by the places')
P.swap("((t.props as any)[k] ?? t.facts[k] ?? 0) >= a.when[k]", "(asks(t)[k] ?? t.facts[k] ?? 0) >= a.when[k]", 'what it lacked')
P.after("  function solve(P: typeof problems[number], how: string, t: Thing, line: string) {\n" if "t: Thing, line: string) {\n" in P.t else "  function solve(P: typeof problems[number], how: string, t: Thing, line: string) {\r\n", "    { const own = joinPlace.at(t, P.p.id, P.p.answers); if (own) ({ how, line } = own); }   // (task JN1)\n", 'solve')
P.swap("things: () => things as unknown as RowThing[], bark: (s, secs) => bark(s, secs ?? 3),", "things: () => things as unknown as RowThing[], asks: t => asks(t as unknown as Thing) /* (task JN1) */, bark: (s, secs) => bark(s, secs ?? 3),", 'the shell')
S.swap("  things: () => RowThing[]; bark:", "  things: () => RowThing[]; /** (task JN1) what a thing answers with */ asks?: (t: RowThing) => Record<string, number>; bark:", 'type')
S.every("meets(th.props, ", "meets(o.asks?.(th) ?? th.props, ", 4, 'asked by the shell')
# twelve of it
P.swap("        if (t.painted) { const r0 = readFree(o.spec, t.word, { known: allKnown });", "        if (joinPlace.is(t)) { const b = joinPlace.another(t); mm = member(t, b.body, b.creature, at, { radius: b.radius, height: b.height }, first.base * .75, Math.random() * 6.3, 2.5 + Math.random() * 3); }   // (task JN1)\n        else if (t.painted) { const r0 = readFree(o.spec, t.word, { known: allKnown });", "act('many')")
# its time
P.swap("pieces.tick(dt); trap.tick(dt);", "pieces.tick(dt); joinPlace.tick(dt); /* (task JN1) */ trap.tick(dt);", 'tick')
P.swap("    say, lose, loosePage, kindOf:", "    joins: joinPlace, /** (task JN1) the play's clock when a row was last made */ get rowAt() { return rowAt; }, get playClock() { return clock; },\n    say, lose, loosePage, kindOf:", 'api')

W.swap("lenders: string[] } | null; ghost:", "lenders: string[]; /** (task JN1) two pieces made a third thing */ joined?: boolean; motion?: string } | null; ghost:", 'the type')
W.swap("motion = row.map(p => p.adds?.motion).filter(Boolean).pop() as string | undefined,", "motion = r.joined ? r.motion : row.map(p => p.adds?.motion).filter(Boolean).pop() as string | undefined /* (task JN1) */,", 'the motion')
W.swap("    const line = !madeOnce ? PIECE_LINES.first", "    const line = r.joined ? '' /* (task JN1: it says its own, or nothing) */ : !madeOnce ? PIECE_LINES.first", 'the line')
W.swap("if (m.isMesh) { m.material = mat;", "if (m.isMesh) { if (!m.userData.ownGhost) m.material = mat; /* (task JN1: a shape cut out of the dark stays dark) */", 'the ghost')
P.save(); W.save(); S.save()
