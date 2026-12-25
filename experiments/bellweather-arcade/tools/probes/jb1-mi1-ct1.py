# (task JB1) MI1's morning and CT1's town, both, for the tree AFTER THE SPLIT (task SP1): one hand for the lines the two share. Into a BUILD COPY only.
#   python jb1-mi1-ct1.py <copy>/src [--check]      --check: looks for every place and writes nothing
# Every place is looked for first, in memory; if one is not there as often as it should be, ALL the missing ones are named and nothing is written.
# Kept once: CT1's lines are read out of ct1-wire-split.py and ct1-wire.py, MI1's lines for the files the split leaves alone out of mi1-wire.py.
# CT1 goes in first, then MI1 on top of it: a pair below that holds "(task CT1)" is a line both change, and is the joined text.
# Runs before jn1-wire-split.py, rd1-split-wire.py, lw1-wire-split.py and sy1-split-wire.py: the texts those look for are left as they are.
import sys, pathlib, re, difflib
src = pathlib.Path(sys.argv[1]).resolve(); check = '--check' in sys.argv; here = pathlib.Path(__file__).resolve().parent
if '_scratch_review' not in str(src): sys.exit('jb1-mi1-ct1: this is not a build copy: ' + str(src))
text, crlf, count, bad, who = {}, {}, {}, [], 'CT1'
def load(name):
    if name in text: return True
    p = src / name
    if not p.exists(): bad.append(f'{who}: {name}: no such file'); return False
    b = p.read_bytes().decode('utf-8'); crlf[name] = b.count('\r\n') > b.count('\n') / 2; text[name] = b.replace('\r\n', '\n')
    if 'task CT1)' in text[name] and name in ('first-run.ts', 'city/play-making.ts'): bad.append(f'{name}: is wired already')
    return True
def edit(name, pairs, maybe=False):
    if maybe or not load(name): return   # (`maybe`: CT1's two lines for its probe only. They hold the Warden back beside the OLD clock, which goes)
    for old, new in pairs:
        n = text[name].count(old)
        if n == 1: text[name] = text[name].replace(old, new); count[name] = count.get(name, 0) + 1
        else: bad.append(f'{who}: {name}: found {n} times, wanted 1: {old[:150]!r}')
def pattern(name, find, new, what):   # the same, where the split may or may not have put `$.` before a name
    if not load(name): return
    hits = re.findall(find, text[name])
    if len(hits) != 1: bad.append(f'{who}: {name}: {what}: found {len(hits)} times, wanted 1'); return
    text[name] = re.sub(find, new, text[name], count=1); count[name] = count.get(name, 0) + 1
def block(file, name):
    m = re.search(r"^edit\('" + re.escape(name) + r"', \[\n.*?^\]\)", file, re.S | re.M)
    if m: exec(m.group(0), globals())
    else: bad.append(f'{who}: {name}: its lines are not where they were in the wire script')

# ── CT1 ──
S = (here / 'ct1-wire-split.py').read_text(encoding='utf-8'); a, b = S.find('# ── the run ──'), S.find('# ── the files the split leaves alone')
# (QM1's mends of 23 December changed one text CT1 looks for: a grave word is never tiny; and it stands at its own size)
S = S.replace("tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0", "tiny: m.tiny && !grave /* (task QM1, WK1) */ ? 1 : 0, big: base > 2 ? 1 : 0").replace("scale: m.scale /* (task CT1) */", "scale: grave ? 1 : m.scale /* (task CT1) */"); a, b = S.find('# ── the run ──'), S.find('# ── the files the split leaves alone')
if 0 < a < b: exec(S[a:b], globals())
else: bad.append('CT1: ct1-wire-split.py has not the two headings its lines stand between')
old = (here / 'ct1-wire.py').read_text(encoding='utf-8')
for n in ('story.ts', 'painted-life.ts', 'people/town-people.ts', 'worlds/first-words-voice.ts'): block(old, n)

# ── MI1 ──
who = 'MI1'; before = dict(text)
mi = (here / 'mi1-wire.py').read_text(encoding='utf-8')
for n in ('painted-life.ts', 'main.ts', 'kit/compile.ts', 'dream/dream.ts'): block(mi, n)
# (the loading of a person: MI1 asks a lost file again. Beside TQ1 there are three copies of a person: only the full one is asked again and told as lost, since a lost lighter one leaves the full one standing)
load('people/real-people.ts')
if "who: Who, copy: Copy" not in text.get('people/real-people.ts', ''): block(mi, 'people/real-people.ts')
else: edit('people/real-people.ts', [
  ("p = loaderFor().loadAsync(`/characters/${who}${copy}.glb`).then(g => g.scene); files.set(who + copy, p);", """
      // (task MI1) a lost request is asked again, five times, 4 s apart; then it is told once (Mira's own scene says so on the screen: nothing goes on without her). (task TQ1) the lighter copies are asked once: the full one stays
      const url = `/characters/${who}${copy}.glb`, W = window as unknown as { __vlPeopleLost?: Set<string> }, lost = (W.__vlPeopleLost ??= new Set());
      const ask = (n: number): Promise<T.Object3D> => loaderFor().loadAsync(url).then(g => g.scene).catch(e => {
        if (copy) throw e; if (n === 5) { lost.add(who); console.error(`[people] ${url} could not be loaded`, e); throw e; }
        return new Promise(r => setTimeout(r, 4000)).then(() => ask(n + 1)); });
      p = ask(0); files.set(who + copy, p);"""),
])

# the run
edit('run/morning.ts', [
  ("import type { RunCtx } from './run-ctx';   // (task SP1)\n", """import * as T from 'three';   // (task MI1)
import { buildMiraWelcome } from '../city/mira-welcome';   // (task MI1)
import { morningClock, type Comes } from './morning-clock';   // (task MI1)
import { COME, MORNING } from '../worlds/first-words-morning-clock';   // (task MI1) (MORNING_BEFORE_TOWN, 50 s and 75 s, is not used any more: the town is in, so 84 and 110 hold)
import type { RunCtx } from './run-ctx';   // (task SP1)

/** (task MI1) what the morning reads and asks of the play */
export interface HisPlay { his: { made: number; acts: number; said: number; rows: number }; makingShot: boolean; riding: boolean; page: { state: string }; pieces: { gather: { pieces: unknown[] } }; bringPage(to: () => T.Vector3): boolean; stopHalf(): boolean; settleHalf(): void; halves: { word: string }[] }
"""),
  ("  readonly placeFar: () => void;\n", """  readonly placeFar: () => void;
  /** (task MI1) Mira's minute; null until the run starts from its beginning */
  readonly welcome: ReturnType<typeof buildMiraWelcome> | null;
  readonly openWelcome: () => void;
  readonly hisPlay: () => HisPlay | null;
  readonly tickMorning: (dt: number) => void;
  /** he comes: whatever is half said or half made stops with it */
  readonly stopMorning: (why?: Comes | 'asked') => void;
  readonly comeWhy: string | null;
  readonly cutWord: string;
  /** her line has been cut (or there was none to cut) */
  cutDone: boolean;
  readonly clockSays: Record<string, unknown>;
"""),
  ("  return {   // (task SP1)\n", """  // ── (task MI1) the morning's one clock (run/morning-clock.ts): told plain facts, it says when Mira goes, when her last line hangs, when the page is brought, when he comes ──
  let welcome: ReturnType<typeof buildMiraWelcome> | null = null, clockOf: ReturnType<typeof morningClock> | null = null, rowN = 0, rowAt: number | null = null, comeWhy: string | null = null, cutWord = '', cutDone = true;
  const zipWas = new T.Vector3(1e9, 0, 0);
  const hisPlay = () => $.play() as unknown as HisPlay | null;
  const openWelcome = () => { const o = $.o; if (o.mira) welcome = buildMiraWelcome({ scene: o.scene, camera: o.camera, mira: o.mira, zip: o.zip, walkable: o.walkable, zipLook: o.zipLook, feel: o.feel }); };
  function tickMorning(dt: number) {
    const o = $.o, p = hisPlay(); if (!p) return; clockOf ??= morningClock(MORNING, COME);
    const d = $.dream(), z = o.zip(), speed = dt > 0 ? Math.hypot(z.x - zipWas.x, z.z - zipWas.z) / dt : 0; zipWas.copy(z); if (p.his.rows !== rowN) { rowN = p.his.rows; rowAt = playT; }
    const seen = ($.court() as unknown as { seen?: { eyes?: unknown } } | null)?.seen, st = p.page.state;
    const S = clockOf.tick({ t: playT, text: d?.line.isOpen ? d.line.text : '', hand: welcome?.hand ?? 0, made: p.his.made, acts: p.his.acts, said: p.his.said, offWheel: rowAt === playT, gathered: p.pieces.gather.pieces.length,
      wheel: !!(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy, riding: p.riding, still: speed < .4, shot: p.makingShot, townLens: !!seen?.eyes, rowAt, ...($.townLife?.facts ?? { askAt: null, answerAt: null, turnAt: null, want: null }) /* (task CT1) the town's wants */,
      named: !!welcome?.named, ready: !!welcome?.ready, floor: !!welcome?.floor, page: welcome?.given ? 'given' : st === 'loose' ? 'loose' : st === 'caught' ? 'caught' : 'hers', last: welcome?.last ?? 'none' });
    if (welcome) welcome.armed = clockOf.armed; if (S.mira) welcome?.setOut(); if (S.bring) p.bringPage(() => !o.mira ? $.tmp.copy(o.zip()).setY(o.zip().y + 1.1) : $.tmp.copy(o.mira.position).setY(o.mira.position.y + 1.15));
    if (S.hang) { $.townLife?.drop(); /* (task CT1) an open want is let go as her last line hangs */ welcome?.hang(); } if (S.down) welcome?.down(); if (S.comes) $.come(S.comes);
  }
  /** (a word that came whole is cut where its thing is: half of it stands on her line) */
  const stopMorning = (why?: Comes | 'asked') => { comeWhy = typeof why === 'string' ? why : 'asked'; const d = $.dream(), p = hisPlay(); p?.stopHalf(); const on = d?.line.isOpen ? d.line.text.trim() : '', half = p?.halves[0]?.word ?? ''; cutWord = welcome?.release(on || half.slice(0, Math.ceil(half.length / 2))) ?? ''; cutDone = false; };
  return {   // (task SP1)
    get welcome() { return welcome; }, openWelcome, hisPlay, tickMorning, stopMorning, get comeWhy() { return comeWhy; }, get cutWord() { return cutWord; }, get cutDone() { return cutDone; }, set cutDone(v) { cutDone = v; },
    get clockSays() { return { ...(clockOf?.counts ?? {}), says: clockOf?.says ?? null, why: comeWhy, cutWord }; },
"""),
])
edit('run/warden.ts', [
  ("import type { RunCtx, Shot, V3 } from './run-ctx';   // (task SP1)\n", "import type { Comes } from './morning-clock';   // (task MI1)\nimport type { RunCtx, Shot, V3 } from './run-ctx';   // (task SP1)\n"),
  ("  readonly come: () => void;\n", "  readonly come: (why?: Comes | 'asked') => void;\n"),
  ("  const come = () => { if ($.phase !== 'play') return; $.townLife?.stop(); /* (task CT1) */ $.phase = 'scene';", "  const come = (why?: Comes | 'asked') => { if ($.phase !== 'play') return; $.townLife?.stop(); /* (task CT1) */ $.stopMorning(why); /* (task MI1) */ $.phase = 'scene';"),
  ("$.typed = d.line.text.trim(); d.line.close(false); }", "$.typed = d.line.text.trim(); d.line.close(false); } if (!$.typed) $.typed = $.cutWord;   // (task MI1: his half word, carried to the drain)"),
  ("    if (id === 'come') {\n", "    if (id === 'come') {\n      if (!$.cutDone) { $.cutDone = true; $.welcome?.cut(); $.hisPlay()?.settleHalf(); }   // (task MI1)\n"),
])
edit('first-run.ts', [
  ("      if (from === 'warden') later(2, $.come);\n", "      if (p && !from) $.openWelcome();   // (task MI1) run/morning.ts\n      if (from === 'warden') later(2, $.come);\n"),
  # (the town ticks first, two lines up, so the clock reads this frame's want and answer)
  ("        const d = dream(), typed = d?.line.isOpen && d.line.text.trim().length >= F.come.typed;\n        if (($.caught && $.playT > F.come.earliest && (typed || (play()?.things.length ?? 0) > $.thingsAt)) || $.playT > F.come.latest) $.come();\n", "        $.welcome?.tick(dt); $.tickMorning(dt);   // (task MI1) the clock says when he comes (run/morning-clock.ts); the town's facts are this frame's (task CT1)\n"),
  ("        const s0 = $.sceneT; $.sceneT += dt;", "        const s0 = $.sceneT; $.sceneT += dt; $.welcome?.tick(dt);   // (task MI1: her line, white)"),
  ("      if (!I?.open) { leanOn = false; return null; }", "      if ((phase === 'play' || (phase === 'scene' && !$.cutDone)) && $.welcome?.lens) return $.welcome.lens;   // (task MI1)\n      if (!I?.open) { leanOn = false; return null; }"),
  ("get caught() { return $.caught; }, ", "get caught() { return $.caught; }, get clock() { return $.clockSays; } /* (task MI1) */, "),
])

# the play: its core
edit('city/play.ts', [
  # (LW1's own text, `if (phase === 'all' && $.pageState === 'waiting') {`, stays whole: the wall's quiet goes in there, Mira's keeping in here)
  ("const L = PLAY_PAGE.loose; if ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone) $.loosePage(); }", "const L = PLAY_PAGE.loose; if (!(window as unknown as { __vlMira?: { keeps: boolean } }).__vlMira?.keeps /* (task MI1) */ && ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone)) $.loosePage(); }"),
  ("    settle: $.settle, /** (the play is held", "    /** (task MI1) what is his, counted from the hand-over; `hers(f)`: what f makes is another's */ get his() { return $.hisCounts; }, hers: $.hersMakes, get rowWords() { return $.rowWords; }, bringPage: $.bringPage, stopHalf: $.stopHalf, settleHalf: $.settleHalf, /** (test: nothing stands) */ clearAll() { for (const t of things) if (!t.gone) $.unmake(t, false); }, get halves() { return [...$.halves].map(t => ({ word: t.word, at: t.members[0].holder.position.toArray(), scale: +t.members[0].holder.scale.x.toFixed(2) })); },\n    settle: $.settle, /** (the play is held"),
])
pattern('city/play.ts', r"if \(phase !== 'all' \|\| !!((?:\$\.)?)catcher /\* \(task PL1\) \(task QM1, PL1-R5\) \*/\) return;", r"if (phase !== 'all' || !!\1catcher /* (task PL1) (task QM1, PL1-R5) */ || (window as any).__vlRun?.phase === 'scene' /* (task MI1: a passer-by spoke into the stillness as he came) */) return;", 'a passer-by, late')
edit('city/play-resume.ts', [("$.engine.read('kite day! meet me by the long bridge. mira');", "$.engine.read('a kite only flies as long as somebody'); /* (task MI1) */")])
edit('city/play-problems.ts', [("$.engine.read('kite day! meet me by the long bridge. mira');", "$.engine.read('a kite only flies as long as somebody'); /* (task MI1: what stands on it) */")])

# whose a making is, and how many are his
BY = "by = (window as any).__vlMira?.beside as { x: number; y: number; z: number } | null | undefined /* (task MI1) */, w = by ? { p: { ...by, x: by.x + i * .35, bad: 0 } as Spot, k: Math.min(1, 1.3 / Math.max(.1, %s), 1.9 / Math.max(.1, %s)) } : "
BYC = BY.replace('k: Math.min(', 'k: grave ? 1 /* (task JB1, MI1-D11) a grave word is never made smaller */ : Math.min(')
edit('city/play-making.ts', [
  ("  readonly lastMade: Thing | null;\n", "  readonly lastMade: Thing | null;\n  /** (task MI1) what is his, counted from the hand-over; what `hersMakes(f)` makes is another's */\n  readonly hisCounts: { made: number; acts: number; said: number; rows: number };\n  readonly hersMakes: (f: () => void) => void;\n  nRows: number;\n  rowWords: number;\n"),
  # (task JB1) CT1's `beside()` stood on the line JN1 looks for: it is asked after the line is done instead, so theirs stay as they are, and a joined thing's name with "bigger" before it is made bigger too
  ("  function say(text: string) {\n    $.sayGen++;", "  let after: (() => void) | null = null;   // (task JB1) what follows a line once its thing is made (CT1's `beside`)\n  function say(text: string) { after = null; sayLine(text); const f = after as (() => void) | null; after = null; f?.(); }   // (task JB1)\n  function sayLine(text: string) {   // (task JB1)\n    $.sayGen++;"),
  ("    if (head && !isThing(head)) { makeCreature(head, mods); beside(); /* (task CT1) */ return; }", "    after = beside;   // (task JB1)\n    if (head && !isThing(head)) { makeCreature(head, mods); return; }"),
  ("    makePainted(r, head ?? r.thing, mods); beside();   // (task CT1)\n", "    makePainted(r, head ?? r.thing, mods);\n"),
  ("    if ($.phase === 'all') $.api.onSaid?.(text);   // (task WO1)", "    if ($.phase === 'all' && !hers) { nSaid++; $.api.onSaid?.(text); }   // (task MI1) (task WO1)"),
  ("    if ($.phase === 'all' && $.madeCount === 0) {\n", "    if (hers) { inRow || ($.pageState === 'loose' && $.checkPage(t)); return; }   // (task MI1) somebody else's: not counted as his, and the town is not told\n    nMade++;   // (task MI1)\n    if ($.phase === 'all' && $.madeCount === 0) {\n"),
  ("  let inRow = false;   // (task PL1)\n", "  let inRow = false;   // (task PL1)\n  let hers = false, nMade = 0, nActs = 0, nSaid = 0, nRows = 0, rowWords = 0;   // (task MI1) what is his, counted; `hers`: what is made now is another's\n  function hersMakes(f: () => void) { const own = lastMade; hers = true; try { f(); } finally { hers = false; if (own && !own.gone) lastMade = own; /* (\"bigger\" and \"ride\" are still for the thing he made last) */ } }   // (task MI1)\n"),
  # (what she does to his thing is neither his act nor told to the town; its size is a fact of the thing whoever changed it)
  ("    if ($.phase === 'all') $.api.onActed?.(townThing(t), a);   // (task CT1)\n", "    if (!hers) { nActs++; /* (task MI1) */ if ($.phase === 'all') $.api.onActed?.(townThing(t), a); }   // (task CT1)\n"),
  ("(up ? .1 - Math.min(0, s.lo) : 0), p.z);", "(up ? (by ? .55 : .1) /* (task MI1: in the picture from its first moment) */ - Math.min(0, s.lo) : 0), p.z);"),
  ("    get saidWords() { return saidWords; }, set saidWords(v) { saidWords = v; },   // (task CT1)\n", "    get saidWords() { return saidWords; }, set saidWords(v) { saidWords = v; },   // (task CT1)\n    get hisCounts() { return { made: nMade, acts: nActs, said: nSaid, rows: nRows }; }, hersMakes, get nRows() { return nRows; }, set nRows(v) { nRows = v; }, get rowWords() { return rowWords; }, set rowWords(v) { rowWords = v; },   // (task MI1)\n"),
])
W1 = r"\bw = ((?:\$\.)?placeWhole\(A, \{ r: \(c\.plan === 'wall')"; W2 = r"\bw = ((?:\$\.)?placeWhole\(A, s, props[^;]*?\), p = w\.p)"
pattern('city/play-making.ts', W1, lambda m: BYC % ('Math.max(c.extent.radius, c.extent.length / 2) * k', 'c.extent.height * k') + m.group(1), 'the place of a creature')
pattern('city/play-making.ts', W2, lambda m: BY % ('s.r', 's.hi - s.lo') + m.group(1), 'the place of a painted thing')
if load('city/play-making.ts') and not re.search(r"import (?:type )?\{[^}]*\bSpot\b[^}]*\} from './play-place'", text['city/play-making.ts']):
    edit('city/play-making.ts', [("import type { TownThing } from './town-life';   // (task CT1)\n", "import type { TownThing } from './town-life';   // (task CT1)\nimport type { Spot } from './play-place';   // (task MI1)\n")])
# the one line all three change (the join list's A4): MI1's count and its words, CT1's words
edit('city/play-rows.ts', [("    const r = readRow(row); $.sayGen++; $.saidWords = row.map(p => p.word);   // (task CT1)", "    const r = readRow(row); $.sayGen++; $.nRows++; $.rowWords = row.filter(p => p.kind !== 'moment').length; $.saidWords = row.map(p => p.word);   // (task MI1) (task CT1)")])

# the page brought by the nearest thing, reach ignored; nothing standing: it comes down into her hands (or his)
edit('city/play-page.ts', [
  ("  readonly loosePage: () => void;\n", "  readonly loosePage: (from?: T.Vector3) => void;\n  readonly bringPage: (to: () => T.Vector3) => boolean;\n"),
  ("  function loosePage() {", "  let pageOff: T.Vector3 | null = null;   // (task MI1) `from`: where it leaves her hand (none: the rail)\n  function loosePage(from?: T.Vector3) {"),
  ("pageState = 'loose'; pageT = 0; $.bark(PLAY_LINES['page-loose'], 3.2);", "pageState = 'loose'; pageT = 0; pageOff = from ? from.clone().sub($.tmp3.set(4.7, 2.3, -10.1)) : null; /* (task MI1) */ $.bark(PLAY_LINES['page-loose'], 3.2);"),
  ("      letter.tick(dt, o.zip(), o.camera, false);\n      if (chaser?.t.gone)", "      letter.tick(dt, o.zip(), o.camera, false); if (pageOff && pageT < 3.7) letter.at.addScaledVector(pageOff, (1 - pageT / 3.7) ** 2);   // (task MI1)\n      if (chaser?.t.gone)"),
  # (`given`: what a joined thing answers with once JN1's lines are in, as in the two places JN1 changes itself)
  ("  /** (task PL1, P10) the catch: s it takes", """  /** (task MI1) the page is brought: the nearest thing that a catch rule fits takes it, reach ignored; none fits: the nearest thing standing; nothing stands: the wind lays it into the hands at `to` */
  let falls: (() => T.Vector3) | null = null, bare = false;
  const given = (t: Thing): Thing['props'] => ($ as unknown as { asks?: (t: Thing) => Record<string, number> }).asks?.(t) ?? t.props;   // (task JB1: MI1 and JN1)
  function bringPage(to: () => T.Vector3) {
    if (pageState !== 'loose' || catcher || falls || pageT < 3.8) return false; letGo(); let best = null as { t: Thing; m: Member; how: string; line: string; d: number } | null;
    for (const fits of [true, false]) { for (const t of $.things) { if (t.gone || $.riding?.t === t) continue; const c = PLAY_PAGE.catches.find(c => meets(given(t), c.when, { ...t.facts })); if (fits && !c) continue;
      for (const m of t.members) { const d = Math.hypot(m.holder.position.x - pagePos.x, m.holder.position.z - pagePos.z); if (!best || d < best.d) best = { t, m, how: fits ? c!.how : 'hold', line: fits ? c!.line : '', d }; } } if (best) break; }
    if (!best) { falls = to; return true; }
    catcher = { t: best.t, m: best.m, how: best.how, k: 0, line: best.line }; if (best.how === 'fetch' || best.how === 'lift') best.m.body.mode = 'owned'; openSky(best.m); holdTongues(CATCH.go + CATCH.hold + CATCH.bring + CATCH.show, pagePos.clone()); return true;
  }
  /** (task PL1, P10) the catch: s it takes"""),
  ("      if (!catcher) {\n        // wander above reach", "      if (!catcher && falls) {   // (task MI1) the wind drops: it comes down in long swings, a leaf's way, and lies in the hands\n        const to = $.nu.copy(falls()), up = pagePos.y - to.y, flat = Math.hypot(to.x - pagePos.x, to.z - pagePos.z), sw = Math.min(1, up / 1.2) * .9; pagePos.y -= Math.min(up, dt * (.35 + .55 * Math.min(1, up))); pagePos.x += (to.x - pagePos.x) * Math.min(1, dt * .9) + Math.cos(pageT * 2.3) * sw * dt; pagePos.z += (to.z - pagePos.z) * Math.min(1, dt * .9) + Math.sin(pageT * 1.7) * sw * .6 * dt;\n        if (up < .06 && flat < .3) { falls = null; bare = true; caught(); }\n      } else if (!catcher) {\n        // wander above reach"),
  ("    } else if (pageState === 'caught') { letter.tick(dt, o.zip(), o.camera, false); }", "    } else if (pageState === 'caught') { if (bare) letter.hide(); else letter.tick(dt, o.zip(), o.camera, false); }   // (task MI1)"),
  ("    const C = catcher!; pageState = 'caught'; catcher = null;", "    const C = catcher; pageState = 'caught'; catcher = null; if (!C) { sfx.paper(); letter.hide(); $.api.onPageCaught?.('falls', ''); return; }   // (task MI1) nothing caught it: it lies in the hands"),
])
pattern('city/play-page.ts', r"( return \{   // \(task SP1\)\n(?:.*\n)*?.*?)\bloosePage,", r"\1loosePage, bringPage /* (task MI1) */,", 'what the page gives')

# the cut: a thing still growing goes white where it stands, and is not settled aside before the scene's first cut
edit('city/play-loss.ts', [
  ("  readonly settle: (away: T.Vector3) => void;\n", "  readonly settle: (away: T.Vector3) => void;\n  /** (task MI1) what was still growing as he came */\n  readonly halves: Set<PlayCtx['things'][number]>;\n  readonly stopHalf: () => boolean;\n  readonly settleHalf: () => void;\n"),
  ("x.fillText('Kite day!', 128, 92);", "x.textAlign = 'left'; x.font = '400 44px \"Caveat Brush\", Georgia, serif'; ['A kite only', 'flies as long', 'as somebody'].forEach((s, i) => x.fillText(s, 24, 66 + i * 48));   // (task MI1)"),
  ("    ['meet me by', 'the long', 'bridge', '— Mira'].forEach((s, i) => x.fillText(s, 128, 150 + i * 40));", "    // (task MI1) (nothing after it: it is not finished)"),
  ("  function settle(away: T.Vector3) {", """  const halves = new Set<PlayCtx['things'][number]>();
  /** (task MI1) what is still growing stops as far as it has come, white; true: there was one */
  function stopHalf() {
    for (const t of $.things) { if (t.gone || t.t > 1 || !t.members.some(m => m.grow && m.grow.from < .02)) continue; halves.add(t);
      for (const m of t.members) { if (m.creature && m.grow) m.holder.scale.setScalar(Math.max(m.holder.scale.x, m.grow.to * .8)); /* (one of letters is whole and only small: it stops near its size, or it is a speck) */ m.grow = null; m.slide = null; m.body.frozen = true; m.creature?.whiten(1); m.creature?.tick(.001, o.camera, 0); m.creature?.freeze(true); if (!m.creature) { let half = false; m.inner.traverse(x => { const d = x.userData.drawing as { done: boolean; hold(k: number, color: string): void } | undefined; if (d && !d.done) { d.hold(.52, '#e6ebf2'); half = true; } }); if (!half) whitenObj(m.inner); } frozen.push({ obj: m.holder, c: m.creature }); } }
    if (halves.size) $.fx.burst($.tmp3.set(0, 0, 0), 0, 0, '#e6ebf2');   // (the sparks of its making hang there, pale)
    return halves.size > 0;
  }
  /** (task MI1) the scene's first cut: it is aside with the rest at once, and out of the Warden's pictures (a piece of it stood at their edge) until the loss */
  function settleHalf() { for (const t of halves) for (const m of t.members) { m.body.mode = 'owned'; m.holder.position.copy(settleSpot(settledN++)); m.holder.scale.setScalar(Math.min(m.holder.scale.x, .32)); m.holder.visible = false; } }
  function settle(away: T.Vector3) {"""),
  ("    for (const t of $.things) { if (t.gone) continue;\n      for (const m of t.members) { const to = settleSpot(settledN++);", "    for (const t of $.things) { if (t.gone || halves.has(t) /* (task MI1) */) continue;\n      for (const m of t.members) { const to = settleSpot(settledN++);"),
  ("    for (const t of $.things.filter(x => !x.gone)) {\n      if (t === newest && !frozen.length) {", "    for (const t of halves) for (const m of t.members) m.holder.visible = true;   // (task MI1)\n    for (const t of $.things.filter(x => !x.gone && !halves.has(x) /* (task MI1) */)) {\n      if (t === newest && !frozen.length) {"),
])
pattern('city/play-loss.ts', r"( return \{   // \(task SP1\)\n(?:.*\n)*?.*?)\bsettle,", r"\1settle, stopHalf, settleHalf, halves /* (task MI1) */,", 'what the loss gives')

# every line MI1's part wrote or changed ends with a task's mark, as mi1-wire.py does it
for name in text:
    A, B = before.get(name, None), text[name].split('\n')
    was = (src / name).read_bytes().decode('utf-8').replace('\r\n', '\n'); own = set(was.split('\n'))   # (a line that reads as it did before both stays bare: JN1 looks for one)
    if A is None: A = was
    if name in ('main.ts',) and 'task MI1' in text[name]: continue   # (its mark stands inside the line)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A.split('\n'), B, autojunk=False).get_opcodes():
        if tag in ('equal', 'delete'): continue
        for j in range(j1, j2):
            if B[j].strip() and B[j] not in own and 'task MI1' not in B[j] and 'task JB1' not in B[j] and not re.search(r'/\*\*[^*]*$', B[j]): B[j] += '   // (task MI1)'
    text[name] = '\n'.join(B)

# two parts must not give one name (the game would stop at the start: "two parts give …")
for folder, files in (('run', ['first-run.ts']), ('city', ['city/play.ts'])):
    seen = {}
    for p in sorted((src / folder).glob('*.ts')):
        n = f'{folder}/{p.name}'; t = text.get(n) or p.read_text(encoding='utf-8')
        for m in re.finditer(r"^export interface (Run|Play)(\w+) \{\n(.*?)^\}", t, re.S | re.M):
            if m.group(2) in ('Ctx', 'Opts', 'Slots'): continue
            for k in re.findall(r"^  (?:readonly )?(\w+)\??:", m.group(3), re.M):
                if k in seen and seen[k] != n + m.group(2): bad.append(f'{k}: given by {seen[k]} and by {n}')
                seen[k] = n + m.group(2)

if bad: print('jb1-mi1-ct1: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
if check: print('jb1-mi1-ct1: every place is there:', count); sys.exit(0)
for name, t in text.items(): (src / name).write_bytes((t.replace('\n', '\r\n') if crlf[name] else t).encode('utf-8')); print('wired', name, count.get(name, 0))
