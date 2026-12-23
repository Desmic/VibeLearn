# Task CT1: ct1-wire.py for the tree AFTER THE SPLIT (task SP1: play.ts and first-run.ts in parts). Into a BUILD COPY's source only.
#   python ct1-wire-split.py <copy>/src [--check]      --check: looks for every place and writes nothing
# Every place is looked for first; if one is not there exactly once, all the missing ones are named and nothing is written.
# The files the split does not touch (story, painted-life, town-people, the voice list) take ct1-wire.py's own lines, read from it, so they are kept once.
import sys, pathlib, re
src = pathlib.Path(sys.argv[1]).resolve(); check = '--check' in sys.argv
if '_scratch_review' not in str(src): sys.exit('ct1-wire-split: this is not a build copy: ' + str(src))
text, crlf, count, bad = {}, {}, {}, []
def edit(name, pairs, maybe=False):
    if name not in text:
        p = src / name
        if not p.exists(): bad.append(f'{name}: no such file'); return
        b = p.read_bytes().decode('utf-8'); crlf[name] = '\r\n' in b; text[name] = b.replace('\r\n', '\n')
    for old, new in pairs:
        n = text[name].count(old)
        if n == 1: text[name] = text[name].replace(old, new); count[name] = count.get(name, 0) + 1
        elif maybe: print(f'ct1-wire-split: left out ({n} times there): {name}: {old[:90]}')
        else: bad.append(f'{name}: found {n} times, wanted 1: {old[:140]}')

# ── the run ──
edit('run/run-ctx.ts', [
  ("export interface FirstRunOpts {", "import type { TownLife } from '../city/town-life';   // (task CT1)\nexport interface FirstRunOpts { /** (task CT1) the baker and the child with the net */ more?: () => { id: string; p: unknown }[];"),
  ("  readonly o: FirstRunOpts;\n}\n", "  readonly o: FirstRunOpts;\n  /** (task CT1) the town's life; null until the run starts */\n  readonly townLife: TownLife | null;\n}\n"),
])
edit('first-run.ts', [
  ("import type { FirstRunOpts, RunCore, RunCtx, Shot, V3 } from './run/run-ctx';", "import { buildTownLife, type TownLife, type TownThing } from './city/town-life';   // (task CT1)\nimport type { FirstRunOpts, RunCore, RunCtx, Shot, V3 } from './run/run-ctx';"),
  ("get clearOf() { return clearOf; }, get o() { return o; },\n", "get clearOf() { return clearOf; }, get o() { return o; },\n    get townLife() { return town; },   // (task CT1)\n"),
  ("  let typed = '';   // what she had begun", "  let town: TownLife | null = null;   // (task CT1)\n  let typed = '';   // what she had begun"),
  ("        p.onMade = (at: T.Vector3) => { later(1.1, () => { if (phase === 'play') court()?.offer(at, null, 9); }); };",
   "        town = buildTownLife({ scene: o.scene, camera: o.camera, zip: o.zip, more: () => (o.more?.() ?? []) as never });   // (task CT1)\n        p.onMade = (_at: T.Vector3, thing: TownThing) => { if (phase === 'play') town?.made(thing); };   // (task CT1)\n        p.onActed = (thing: TownThing, act: string) => { if (phase === 'play') town?.acted(thing, act); };   // (task CT1)"),
  ("        $.playT += dt;\n", "        $.playT += dt;\n        { const X = (window as unknown as { __ct1?: { hush?: boolean }; __vlMira?: { hush?: boolean } }), P = play() as unknown as { page?: { state: string } } | null; town?.tick(dt, $.playT, { hush: !!X.__ct1?.hush || !!X.__vlMira?.hush, ask: P?.page?.state !== 'loose' }); }   // (task CT1)\n"),
  ("      if (phase === 'scene') {\n        const s0 = $.sceneT; $.sceneT += dt;", "      if (phase !== 'play' && town?.hurting) { if ((play() as unknown as { trap?: { state: string } } | null)?.trap?.state === 'open') town.opened(); town.tick(dt, $.playT); }   // (task CT1)\n      if (phase === 'scene') {\n        const s0 = $.sceneT; $.sceneT += dt;"),
])
# (for the probe only, and left out beside MI1's clock: they would bring him at 4:30 on a player who does nothing)
edit('first-run.ts', [
  ("        if (($.caught && $.playT > F.come.earliest", "        if (!(window as unknown as { __ct1?: { wait?: boolean } }).__ct1?.wait && ($.caught && $.playT > F.come.earliest"),
  ("> $.thingsAt)) || $.playT > F.come.latest) $.come();", "> $.thingsAt)) || (!(window as unknown as { __ct1?: { wait?: boolean } }).__ct1?.wait && $.playT > F.come.latest)) $.come();   // (task CT1: a probe holds him back until the clock is in)"),
], maybe=True)
edit('run/warden.ts', [
  ("  const come = () => { if ($.phase !== 'play') return; $.phase = 'scene';", "  const come = () => { if ($.phase !== 'play') return; $.townLife?.stop(); /* (task CT1) */ $.phase = 'scene';"),
  ("    if (id === 'after') { if ($.W) $.W.show(0);", "    if (id === 'after') { $.townLife?.after(); /* (task CT1) */ if ($.W) $.W.show(0);"),
])

# ── the play ──
edit('city/play-ctx.ts', [
  ("import type { PlayOpts } from './play';", "import type { TownThing } from './town-life';   // (task CT1)\nimport type { PlayOpts } from './play';"),
  ("onMade: null | ((at: T.Vector3) => void);\n", "onMade: null | ((at: T.Vector3, thing: TownThing /* (task CT1) */) => void);\n  /** (task CT1) what he did to a thing he had made */\n  onActed: null | ((thing: TownThing, act: string) => void);\n"),
])
edit('city/play.ts', [
  ("import { buildMaking, type PlayMaking } from './play-making';", "import type { TownThing } from './town-life';   // (task CT1)\nimport { buildMaking, type PlayMaking } from './play-making';"),
  ("    onMade: null as null | ((at: T.Vector3) => void),", "    onMade: null as null | ((at: T.Vector3, thing: TownThing) => void),   // (task CT1)\n    /** (task CT1) what he did to a thing he had made */ onActed: null as null | ((thing: TownThing, act: string) => void),"),
  ("  const town = (lines: string[], at: T.Vector3) => { if (clock - townT < 5 ||", "  const town = (lines: string[], at: T.Vector3) => { if ((window as unknown as { __vlTown?: unknown }).__vlTown /* (task CT1) the town answers for itself */ || clock - townT < 5 ||"),
])
edit('city/play-making.ts', [
  ("import type { Member, PlayCtx, Thing } from './play-ctx';", "import type { TownThing } from './town-life';   // (task CT1)\nimport type { Member, PlayCtx, Thing } from './play-ctx';"),
  ("  readonly lastMade: Thing | null;\n", "  readonly lastMade: Thing | null;\n  /** (task CT1) the words of the line being made (a row sets them too) */\n  saidWords: string[];\n"),
  ("  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */\n", """  // (task CT1) what the town is told of a thing: the kind of each word of the line by itself (before a float or a size), the other words, whether anybody has sorted it
  let saidWords: string[] = []; const saidOf = new Map<number, { natures: string[]; also: string[] }>();
  const townThing = (t: Thing): TownThing => { const S = saidOf.get(t.id) ?? { natures: saidWords.filter(w => !isMod(w)).map(w => $.kinds.kindOf(w).kind), also: saidWords.filter(w => w !== t.word) }; saidOf.set(t.id, S);
    return { id: t.id, read: { word: t.word, kind: t.kind, props: t.props, facts: t.facts, ...S, known: t.painted || $.kinds.kindOf(t.word).inSpace }, at: () => t.members[0].holder.position, body: () => t.gone ? null : t.members[0].holder as T.Object3D, take: () => { if (t.gone) return; t.gone = true; t.members.forEach((m, i) => { $.world.remove(m.body); if (i) m.holder.removeFromParent(); }); if (lastMade === t) lastMade = $.things.filter(x => !x.gone).slice(-1)[0] ?? null; } }; };   // (she keeps the body itself)
  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */
"""),
  ("    // an act on what he made last\n", "    saidWords = usable;   // (task CT1)\n    // an act on what he made last\n"),
  ("    if (head && !isThing(head)) { makeCreature(head, mods); return; }", "    const beside = () => { const a = head && usable.length > 1 ? usable.filter(w => PLAY_ACTS[w] && !isThing(w)).map(w => PLAY_ACTS[w]).pop() : null; if (a && a !== 'ride' && lastMade && !lastMade.gone) act(a); };   // (task CT1) \"bigger kite\": it is made, and then made bigger\n    if (head && !isThing(head)) { makeCreature(head, mods); beside(); /* (task CT1) */ return; }"),
  ("    makePainted(r, head ?? r.thing, mods);\n  }", "    makePainted(r, head ?? r.thing, mods); beside();   // (task CT1)\n  }"),
  ("tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0 }", "tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0, scale: m.scale /* (task CT1) */ }"),
  ("big: (r.scale ?? 1) > 2 ? 1 : 0 }", "big: (r.scale ?? 1) > 2 ? 1 : 0, scale: r.scale ?? 1 /* (task CT1) */ }"),
  ("    if ($.phase === 'all') $.api.onMade?.(at.clone());", "    if ($.phase === 'all') $.api.onMade?.(at.clone(), townThing(t));   // (task CT1)"),
  ("    if (a === 'bigger' && !startled", "    if ($.phase === 'all') $.api.onActed?.(townThing(t), a);   // (task CT1)\n    if (a === 'bigger') t.facts.scale = Math.max(1.8, (t.facts.scale ?? 1) * 1.8); if (a === 'smaller') t.facts.scale = Math.min(.4, (t.facts.scale ?? 1) * .4);   // (task CT1)\n    if (a === 'bigger' && !startled"),
  ("    get lastMade() { return lastMade; }, modsOf,", "    get saidWords() { return saidWords; }, set saidWords(v) { saidWords = v; },   // (task CT1)\n    get lastMade() { return lastMade; }, modsOf,"),
])
# (one line with MI1's, given by the supervisor 23 Dec: JB1's script puts in the whole of it; when it is there already this is left out)
edit('city/play-rows.ts', [
  ("    const r = readRow(row); $.sayGen++;", "    const r = readRow(row); $.sayGen++; $.saidWords = row.map(p => p.word);   // (task CT1)"),
], maybe='$.saidWords = row.map' in (src / 'city/play-rows.ts').read_text(encoding='utf-8'))

# ── the files the split leaves alone: the same lines as before ──
old = (pathlib.Path(__file__).resolve().parent / 'ct1-wire.py').read_text(encoding='utf-8')
for name in ('story.ts', 'painted-life.ts', 'people/town-people.ts', 'worlds/first-words-voice.ts'):
    m = re.search(r"^edit\('" + re.escape(name) + r"', \[\n.*?^\]\)", old, re.S | re.M)
    if m: exec(m.group(0))
    else: bad.append(f'{name}: its lines are not in ct1-wire.py')

if bad: print('ct1-wire-split: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
if check: print('ct1-wire-split: every place is there:', count); sys.exit(0)
for name, t in text.items(): (src / name).write_bytes((t.replace('\n', '\r\n') if crlf[name] else t).encode('utf-8')); print('wired', name, count.get(name, 0))
