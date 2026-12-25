"""(task JN1) the joins' lines for the play AFTER the split (task SP1), by file. Tried on SP1's trial copy of 23 December.
python jn1-wire-split.py <src> [--check]   Each place is found by its own text; if one is not there exactly once it stops, says which, and writes nothing.
<src> must lie under _scratch_review (the checkout's own files are the supervisor's to change); with --check any src is read, and nothing is written."""
import sys
R = sys.argv[1].replace('\\', '/'); CHECK = '--check' in sys.argv
if '_scratch_review' not in R and not CHECK: sys.exit('jn1-wire-split: this is not a build copy: ' + R)
bad = []


class File:
    def __init__(s, f):
        s.f = f; s.p = f'{R}/city/{f}'; s.t = open(s.p, encoding='utf8', newline='').read(); s.crlf = '\r\n' in s.t; s.t = s.t.replace('\r\n', '\n'); s.where = []
    def swap(s, old, new, what, n=1):
        c = s.t.count(old)
        if c != n: bad.append(f'{s.f}: "{what}": its text is there {c} times, {n} wanted: {old[:110]!r}'); return s
        s.where.append(f'{s.f}:{s.t[:s.t.index(old)].count(chr(10)) + 1} {what}'); s.t = s.t.replace(old, new); return s
    def before(s, at, new, what): return s.swap(at, new + at, what)
    def after(s, at, new, what): return s.swap(at, at + new, what)
    def save(s): open(s.p, 'w', encoding='utf8', newline='').write(s.t.replace('\n', '\r\n') if s.crlf else s.t)


ROWS, MAK, PRO, PAGE, LOSS, CORE, PIE, TRAP = [File(f) for f in ('play-rows.ts', 'play-making.ts', 'play-problems.ts', 'play-page.ts', 'play-loss.ts', 'play.ts', 'pieces-place.ts', 'trap-place.ts')]
if 'buildJoinPlace' in ROWS.t: print('jn1-wire-split: the joins are in already'); sys.exit(0)

# ── play-rows.ts: the reading, the host, making, the ghost, what a thing answers with
ROWS.after("import type { PlayCtx } from './play-ctx';   // (task SP1)\n", """import type { Thing } from './play-ctx';   // (task JN1)
import { rowReader } from './joins/read-row'; import { JOIN_TABLE, JOIN_TABLE_FIRST } from '../worlds/first-words-joins'; import { buildJoinPlace } from './join-place';   // (task JN1)
import { PLAY_ARCHETYPE_KIND, PLAY_GAP_FAR, PLAY_MOVES_KIND } from '../worlds/first-words-play';   // (task JN1)
""", 'imports')
ROWS.after("  readonly pieces: ReturnType<typeof buildPiecesPlace>;\n", """  /** (task JN1) two things side by side make a third */
  readonly joinPlace: ReturnType<typeof buildJoinPlace>;
  /** (task JN1) what a place, the page or the shell is told of a thing: a joined one has more to answer with than it moves by */
  readonly asks: (t: Thing) => Record<string, number>;
  /** (task JN1) the name of a listed thing, said aloud: makes that thing; false when it is no such name */
  readonly makeNamed: (name: string, mods: Mods, modWords: string[]) => boolean;
  /** (task JN1) the play's clock when a row was last made */
  readonly rowAt: number;
""", 'interface')
ROWS.swap("=> { t: RowThing; head: string; lenders: string[]; } | null;", "=> { t: RowThing; head: string; lenders: string[]; joined?: boolean; motion?: string; } | null;", 'interface: makeRow')
ROWS.before("  function makeRow(row: RowPiece[]) {\n", """  // (task JN1) two things side by side make a third (city/join-place.ts); ?joins=0 turns it all off, ?joins=all lets in every listed pair and not only the first ten
  const params = new URLSearchParams(location.search), joins = params.get('joins') !== '0'; let rowAt = -1e9;
  const rows = rowReader(params.get('joins') === 'all' ? JOIN_TABLE : JOIN_TABLE_FIRST, { spec: o.spec, known: $.allKnown, kinds: $.kinds, archetypeKind: PLAY_ARCHETYPE_KIND, movesKind: PLAY_MOVES_KIND, isMod: w => !!$.isMod(w), isThing: w => !!$.isThing(w), isAct: w => !!PLAY_ACTS[w], isApart: w => $.isGrave(w) }), joinOf = (row: RowPiece[]) => joins ? rows.joinOf(row) : null;
  const joinBody = (w: string, words: string[], m: Mods) => {
    const fr = $.isThing(w) ? readFree(o.spec, [...words, w].join(' '), { known: $.allKnown }) : null;
    if (fr?.thing) { const { kind, props } = rows.made(w);
      const b = o.buildThing({ ...fr, count: 1 } as FreeRead); return { obj: b.body as T.Object3D, creature: null, radius: b.radius, height: b.height, kind, props, base: 1 }; }
    const kind = $.kinds.kindOf(w).kind, c = $.creatureFor(w, kind, m.colour, $.things.length * 7 + 7, $.isGrave(w)); return { obj: c.root as T.Object3D, creature: c, radius: c.extent.radius, height: c.extent.height, kind, props: $.kinds.propsOf(w, kind), base: Math.max(.35, Math.min(3, m.scale)) };
  };
  const joinPlace = buildJoinPlace({
    root: $.root, camera: () => o.camera, zip: o.zip, zipYaw: o.zipYaw, ground: $.g, walkable: o.walkable, phase: () => $.phase === 'all' && (window as any).__vlRun?.phase === 'scene' ? 'lost' : $.phase /* (what he made is put aside as the Warden's scene begins, before the loss itself) */, busy: () => $.hushed || $.inwardPlace.open || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene', riding: () => !!$.riding, laysBridges: () => !!($ as unknown as { ridesOn?: boolean }).ridesOn,
    things: () => $.things as any, free: t => $.riding?.t !== (t as any) && $.catcher?.t !== (t as any) && $.chaser?.t !== (t as any), body: joinBody, addThing: $.addThing as any, member: $.member as any, measure: $.measure, spot: $.spot, sideOn: $.sideOn, placed: $.placed, placeAsk: $.placeAsk as any, placeFor: $.placeFor as any, settleAt: $.settleAt as any, takeUp: $.takeUp as any, makeWay: $.makeWay as any,
    made: $.made as any, unmake: $.unmake as any, modeOf: $.modeOf as any, actOn: (t, a) => { const was = $.lastMade; $.lastMade = t as any; $.act(a); $.lastMade = was; }, startRide: (t, path, secs) => $.startRide(t as any, path, secs), compile: (obj, w) => { o.compile(obj, w); }, bark: (s, secs) => $.bark(s, secs ?? 3), burst: (at, n, sz, c) => $.fx.burst(at, n, sz, c),
    world: $.world, loose: $.loose, blocks: $.blocks, problems: () => $.problems as any, open: P => !$.shutIn() && $.reached(P as any), door: () => $.door, solve: ((P: any, how: string, t: any, line: string) => $.solve(P, how, t, line)) as any, far: () => { const f = new T.Vector3(...PLAY_GAP_FAR); f.y = $.g(); return f; },
  });
  function asks(t: Thing): Record<string, number> { return joinPlace.asks(t as any) ?? t.props; }   // (task JN1)
  function makeNamed(name: string, mods: Mods, modWords: string[]): boolean {   // (task JN1) said aloud it is the thing its row makes, not its letters
    const J = joins ? rows.named(name) : null; if (!J) return false;
    $.inRow = true; const t = joinPlace.make(J, mods, modWords); $.inRow = false;   // (asked below, once its deed is done, as a row is)
    joinPlace.ask(t as any, () => { if ($.phase === 'words') $.checkProblems(t as any); if ($.pageState === 'loose') $.checkPage(t as any); }); return true;
  }
""", 'the joins, before makeRow')
ROWS.swap("    if (r.head) { if ($.isThing(r.head)) { const fr = readFree(", "    const J = joinOf(row); rowAt = $.clock;   // (task JN1; rowAt: the morning's clock reads it)\n    if (J && J.how !== 'alone') joinPlace.make(J, r.mods, r.modWords); else if (r.head) { if ($.isThing(r.head)) { const fr = readFree(", 'makeRow: make')
ROWS.swap("    for (const [k, x] of Object.entries(r.lend)) t.props[k] =", "    if (!J) for (const [k, x] of Object.entries(r.lend)) t.props[k] =", 'makeRow: lend')
ROWS.swap("    if (r.lenders.length) t.label =", "    if (r.lenders.length && !J) t.label =", 'makeRow: label')
ROWS.swap("    for (const a of r.acts) $.act(a);", "    const acts = J ? J.mods.filter(w => PLAY_ACTS[w] && !$.isMod(w)).map(w => PLAY_ACTS[w]) : r.acts;   // (task JN1: a word that became part of a thing is not done to it)\n    for (const a of acts) $.act(a); if (J?.how === 'alone') joinPlace.others(J, t as any);", 'makeRow: acts')
ROWS.swap("    if (r.acts.length) $.later(.8, ask); else ask();", "    if (acts.length) $.later(.8, () => joinPlace.ask(t as any, ask)); else joinPlace.ask(t as any, ask);", 'makeRow: ask')
ROWS.swap("head: r.head, lenders: r.lenders };", "head: r.head, lenders: r.lenders, joined: !!J, motion: J ? joinPlace.motionOf(J) : undefined };   // (task JN1)", 'makeRow: return')
ROWS.after("    const r = readRow(row); if (!r.head) return null;\n", "    { const J = joinOf(row); if (J && J.how !== 'alone') return joinPlace.ghost(J, r.mods, r.modWords); }   // (task JN1)\n", 'rowGhost')
ROWS.swap("    readRow, makeRow, pieces,\n", "    readRow, makeRow, pieces, joinPlace, asks, makeNamed, get rowAt() { return rowAt; },   // (task JN1)\n", 'exposed')

# ── play-making.ts: three names it keeps to itself today, a setter, and "many" of a joined thing
MAK.swap("  readonly lastMade: Thing | null;\n", "  lastMade: Thing | null;\n  readonly addThing: (word: string, kind: string, props: Props, facts: Record<string, number>, painted: boolean, label: string) => Thing;   // (task JN1)\n  readonly member: (t: Thing, obj: T.Object3D, creature: LetterCreature | null, at: T.Vector3, size: { radius: number; height: number }, base: number, yaw?: number, drop?: number, own?: any) => Member;   // (task JN1)\n  readonly made: (t: Thing, at: T.Vector3) => void;   // (task JN1)\n", 'interface')
MAK.swap("    get lastMade() { return lastMade; }, modsOf,", "    get lastMade() { return lastMade; }, set lastMade(v) { lastMade = v; }, addThing, member, made /* (task JN1) */, modsOf,", 'exposed')
BESIDE = 'makeCreature(head, mods); beside();' in MAK.t   # (CT1's line by itself; joined by JB1's script it asks after the line is done)
MAK.before("    if (head && !isThing(head)) { makeCreature(head, mods);", "    if (head && $.makeNamed(head, mods, usable.filter(w => isMod(w) && !isThing(w)))) " + ('{ beside(); return; }' if BESIDE else 'return;') + "   // (task JN1: the name of a joined thing gives the thing)\n", 'say: a name')
MAK.swap("        if (t.painted) { const r0 = readFree(o.spec, t.word,", "        if ($.joinPlace.is(t as any)) { const b = $.joinPlace.another(t as any); mm = member(t, b.body, b.creature, at, { radius: b.radius, height: b.height }, first.base * .75, Math.random() * 6.3, 2.5 + Math.random() * 3); }   // (task JN1)\n        else if (t.painted) { const r0 = readFree(o.spec, t.word,", "act('many')")

# ── play-problems.ts: a place asks what the thing answers with, and hears how a joined thing did it
PRO.swap("meets(t.props, ", "meets($.asks(t), ", 'asked by the places', 4)
PRO.swap("((t.props as any)[k] ?? t.facts[k] ?? 0) >= a.when[k]", "($.asks(t)[k] ?? t.facts[k] ?? 0) >= a.when[k]", 'what it lacked')
PRO.after("  function solve(P: typeof problems[number], how: string, t: Thing, line: string) {\n", "    { const own = $.joinPlace.at(t as any, P.p.id, P.p.answers); if (own) ({ how, line } = own); }   // (task JN1)\n", 'solve')
PRO.swap("if (P?.solved) doorOpen = Math.min(1,", "if (P?.solved && !((P.how === 'latch' || P.how === 'slip') && $.clock - solvedAt < 1.15) /* (task JN1: it is seen to go under, or over, a shut door: then the latch, then the leaf) */) doorOpen = Math.min(1,", 'the door waits for its latch')
PRO.after("  readonly checkProblems: (t: Thing) => void;\n", "  readonly door: T.Group | null;   // (task JN1)\n", 'interface')
PRO.swap("problems, setupProblems, checkProblems,", "problems, setupProblems, checkProblems, get door() { return door; } /* (task JN1) */,", 'exposed')

# ── one line or two each
PAGE.swap("meets(t.props, ", "meets($.asks(t), ", 'asked by the page', 3 if PAGE.t.count("meets(t.props, ") == 3 else 2)   # (the third is MI1's bringPage, when it does not ask through $.asks by itself)
LOSS.swap("things: () => $.things as unknown as RowThing[], bark:", "things: () => $.things as unknown as RowThing[], asks: t => $.asks(t as any) /* (task JN1) */, bark:", 'asked by the shell')
CORE.swap("$.pieces.tick(dt); $.trap.tick(dt);", "$.pieces.tick(dt); $.joinPlace.tick(dt); /* (task JN1) */ $.trap.tick(dt);", 'tick')
CORE.before("    say: $.say, lose: $.lose, loosePage: $.loosePage,", "    joins: $.joinPlace, get rowAt() { return $.rowAt; }, get playClock() { return clock; },   // (task JN1)\n", 'api')
TRAP.swap("  things: () => RowThing[]; bark:", "  things: () => RowThing[]; /** (task JN1) what a thing answers with */ asks?: (t: RowThing) => Record<string, number>; bark:", 'type')
TRAP.swap("meets(th.props, ", "meets(o.asks?.(th) ?? th.props, ", 'asked by the shell', TRAP.t.count("meets(th.props, ") or 1)
PIE.swap("lenders: string[] } | null; ghost:", "lenders: string[]; /** (task JN1) two pieces made a third thing */ joined?: boolean; motion?: string } | null; ghost:", 'type')
PIE.swap("motion = row.map(p => p.adds?.motion).filter(Boolean).pop() as string | undefined,", "motion = r.joined ? r.motion : row.map(p => p.adds?.motion).filter(Boolean).pop() as string | undefined /* (task JN1) */,", 'the motion')
PIE.swap("    const line = !madeOnce ? PIECE_LINES.first", "    const line = r.joined ? '' /* (task JN1: it says its own, or nothing) */ : !madeOnce ? PIECE_LINES.first", 'the line')
PIE.swap("if (m.isMesh) { m.material = mat;", "if (m.isMesh) { if (!m.userData.ownGhost) m.material = mat; /* (task JN1: a shape cut out of the dark stays dark) */", 'the ghost')

if bad: print('jn1-wire-split: nothing was written.'); [print('  ' + b) for b in bad]; sys.exit(1)
for f in (ROWS, MAK, PRO, PAGE, LOSS, CORE, TRAP, PIE):
    print('  ' + '\n  '.join(f.where))
    if not CHECK: f.save()
