# Task CT1: the wiring of the town's life, put into a BUILD COPY's source only (never the checkout).  python ct1-wire.py <copy>/src
# Each change finds its text once, or the script stops and says which text is gone. The same lines, for the owners: TASK-CT1-NOTES.md.
import sys, pathlib
src = pathlib.Path(sys.argv[1]).resolve()
if '_scratch_review' not in str(src): sys.exit('ct1-wire: this is not a build copy: ' + str(src))
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); crlf = '\r\n' in b; b = b.replace('\r\n', '\n')
    for old, new in pairs:
        n = b.count(old)
        if n != 1: sys.exit(f'ct1-wire: {name}: found {n} times, wanted 1: {old[:110]}')
        b = b.replace(old, new)
    p.write_bytes((b.replace('\n', '\r\n') if crlf else b).encode('utf-8')); print('wired', name, len(pairs))
edit('first-run.ts', [
  ("export interface FirstRunOpts {", "import { buildTownLife, type TownLife, type TownThing } from './city/town-life';   // (task CT1)\nexport interface FirstRunOpts { /** (task CT1) the baker and the child with the net */ more?: () => { id: string; p: unknown }[];"),
  ("  const come = () => { if (phase !== 'play') return; phase = 'scene';", "  let town: TownLife | null = null;   // (task CT1)\n  const come = () => { if (phase !== 'play') return; town?.stop(); /* (task CT1) */ phase = 'scene';"),
  ("        p.onMade = (at: T.Vector3) => { later(1.1, () => { if (phase === 'play') court()?.offer(at, null, 9); }); };",
   "        town = buildTownLife({ scene: o.scene, camera: o.camera, zip: o.zip, more: () => (o.more?.() ?? []) as never });   // (task CT1)\n        p.onMade = (_at: T.Vector3, thing: TownThing) => { if (phase === 'play') town?.made(thing); };   // (task CT1)\n        p.onActed = (thing: TownThing, act: string) => { if (phase === 'play') town?.acted(thing, act); };   // (task CT1)"),
  ("        if ((caught && playT > F.come.earliest", "        { const X = (window as unknown as { __ct1?: { hush?: boolean }; __vlMira?: { hush?: boolean } }), P = play() as unknown as { page?: { state: string } } | null; town?.tick(dt, playT, { hush: !!X.__ct1?.hush || !!X.__vlMira?.hush, ask: P?.page?.state !== 'loose' }); }   // (task CT1)\n        if (!(window as unknown as { __ct1?: { wait?: boolean } }).__ct1?.wait && (caught && playT > F.come.earliest"),
  ("> thingsAt)) || playT > F.come.latest) come();", "> thingsAt)) || (!(window as unknown as { __ct1?: { wait?: boolean } }).__ct1?.wait && playT > F.come.latest)) come();   // (task CT1: a probe holds him back until the clock is in)"),
  ("      if (phase === 'scene') {\n        const s0 = sceneT; sceneT += dt;", "      if (phase !== 'play' && town?.hurting) { if ((play() as unknown as { trap?: { state: string } } | null)?.trap?.state === 'open') town.opened(); town.tick(dt, playT); }   // (task CT1)\n      if (phase === 'scene') {\n        const s0 = sceneT; sceneT += dt;"),
  ("    if (id === 'after') { if (W) W.show(0);", "    if (id === 'after') { town?.after(); /* (task CT1) */ if (W) W.show(0);"),
])
edit('story.ts', [
  ("  if (runMode) run = buildFirstRun({ scene, camera: o.camera,", "  if (runMode) run = buildFirstRun({ more: () => [...morningFolk].map(([id, p]) => ({ id, p })) /* (task CT1) */, scene, camera: o.camera,"),
])
edit('city/play.ts', [
  ("  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */\n", """  // (task CT1) what the town is told of a thing: the kind of each word of the line by itself (before a float or a size), the other words, whether anybody has sorted it
  let saidWords: string[] = []; const saidOf = new Map<number, { natures: string[]; also: string[] }>();
  const townThing = (t: Thing) => { const S = saidOf.get(t.id) ?? { natures: saidWords.filter(w => !isMod(w)).map(w => kinds.kindOf(w).kind), also: saidWords.filter(w => w !== t.word) }; saidOf.set(t.id, S);
    return { id: t.id, read: { word: t.word, kind: t.kind, props: t.props, facts: t.facts, ...S, known: t.painted || kinds.kindOf(t.word).inSpace }, at: () => t.members[0].holder.position, body: () => t.gone ? null : t.members[0].holder as T.Object3D, take: () => { if (t.gone) return; t.gone = true; t.members.forEach((m, i) => { world.remove(m.body); if (i) m.holder.removeFromParent(); }); if (lastMade === t) lastMade = things.filter(x => !x.gone).slice(-1)[0] ?? null; } }; };   // (she keeps the body itself)
  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */
"""),
  ("    // an act on what he made last\n", "    saidWords = usable;   // (task CT1)\n    // an act on what he made last\n"),
  ("    if (head && !isThing(head)) { makeCreature(head, mods); return; }", "    const beside = () => { const a = head && usable.length > 1 ? usable.filter(w => PLAY_ACTS[w] && !isThing(w)).map(w => PLAY_ACTS[w]).pop() : null; if (a && a !== 'ride' && lastMade && !lastMade.gone) act(a); };   // (task CT1) \"bigger kite\": it is made, and then made bigger\n    if (head && !isThing(head)) { makeCreature(head, mods); beside(); /* (task CT1) */ return; }"),
  ("    makePainted(r, head ?? r.thing, mods);\n  }", "    makePainted(r, head ?? r.thing, mods); beside();   // (task CT1)\n  }"),
  ("    const r = readRow(row); sayGen++;", "    const r = readRow(row); sayGen++; saidWords = row.map(p => p.word);   // (task CT1)"),
  ("tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0 }", "tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0, scale: m.scale /* (task CT1) */ }"),
  ("big: (r.scale ?? 1) > 2 ? 1 : 0 }", "big: (r.scale ?? 1) > 2 ? 1 : 0, scale: r.scale ?? 1 /* (task CT1) */ }"),
  ("    if (phase === 'all') api.onMade?.(at.clone());", "    if (phase === 'all') api.onMade?.(at.clone(), townThing(t));   // (task CT1)"),
  ("    onMade: null as null | ((at: T.Vector3) => void),", "    onMade: null as null | ((at: T.Vector3, thing: ReturnType<typeof townThing>) => void),   // (task CT1)\n    /** (task CT1) what he did to a thing he had made */ onActed: null as null | ((thing: ReturnType<typeof townThing>, act: string) => void),"),
  ("    if (a === 'bigger' && !startled", "    if (phase === 'all') api.onActed?.(townThing(t), a);   // (task CT1)\n    if (a === 'bigger') t.facts.scale = Math.max(1.8, (t.facts.scale ?? 1) * 1.8); if (a === 'smaller') t.facts.scale = Math.min(.4, (t.facts.scale ?? 1) * .4);   // (task CT1)\n    if (a === 'bigger' && !startled"),
  ("  const town = (lines: string[], at: T.Vector3) => { if (clock - townT < 5 ||", "  const town = (lines: string[], at: T.Vector3) => { if ((window as unknown as { __vlTown?: unknown }).__vlTown /* (task CT1) the town answers for itself */ || clock - townT < 5 ||"),
])
edit('painted-life.ts', [
  ("const GONE = new T.Vector3(0, 30, 46);", "const GONE = new T.Vector3(.6, 1.3, 10.5);   // (task CT1) where she walked out, at a person's height (worlds/first-words-town.ts TOWN_LOOKS.gone)"),
  ("\n    for (const s of strollers) {\n", "\n    for (const s of strollers) {\n      if (s.p.root.userData.town) { s.p.setBase('Idle'); continue; }   // (task CT1) the town has them\n"),
  ("    if (!chatA || !chatB || chat.i < 0) return; const L", "    if (!chatA || !chatB || chat.i < 0 || chatA.root.userData.town || chatB.root.userData.town /* (task CT1) */) return; const L"),
  ("  const say = (g: Greeter, text: string) => { if (bubbleFor?.who)", "  const say = (g: Greeter, text: string) => { const TL = (window as unknown as { __vlTown?: { quiet: boolean; heard(s: number): void } }).__vlTown; if (TL?.quiet) return; TL?.heard(4); /* (task CT1) one voice at a time */ if (bubbleFor?.who)"),
  ("        say(g, root.userData.after && g !== miraG ?", "        say(g, (root.userData.after || (window as unknown as { __vlTown?: { hurting: boolean } }).__vlTown?.hurting /* (task CT1) */) && g !== miraG ?"),
])
edit('people/town-people.ts', [
  ("size: 1, idle: 'ConvA' }", "size: 1, idle: 'ConvA', ...TOWN_MOVES.chatA /* (task CT1) */ }"),
  ("size: 1, idle: 'ConvB' }", "size: 1, idle: 'ConvB', ...TOWN_MOVES.chatB /* (task CT1) */ }"),
  ("import { FILM } from '../worlds/first-words-film';", "import { FILM } from '../worlds/first-words-film';\nimport { TOWN_MOVES } from '../worlds/first-words-town';   // (task CT1)"),
])
edit('worlds/first-words-voice.ts', [
  ("export const FIRST_WORDS_DIRECTION: Record<string, string> = {\n", "import { TOWN_AFTER_HOW } from './bellweather-lines';   // (task CT1)\nexport const FIRST_WORDS_DIRECTION: Record<string, string> = {\n  ...TOWN_AFTER_HOW,   // (task CT1)\n"),
])
