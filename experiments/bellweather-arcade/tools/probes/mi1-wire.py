# Task MI1: the wiring of Mira's minute, for the source AFTER THE SPLIT (task SP1), into a COPY only (never the checkout).
#   python mi1-wire.py <copy>/src [--check]      --check: looks for every place and writes nothing
# Every place is looked for first, in memory. If one is not there exactly once, ALL the missing ones are named and nothing is written.
# MI1's lines alone. With CT1's in the same copy use jb1-mi1-ct1.py: it holds the joined text, and reads this file's blocks for painted-life.ts, main.ts, kit/compile.ts,
# dream/dream.ts and people/real-people.ts (keep their form: edit('<file>', [ ... ]) with both ends at the line's start). The texts for run/ and city/ are the ones JB1 joined, less CT1's and JN1's halves.
import sys, pathlib, re, difflib
src = pathlib.Path(sys.argv[1]).resolve(); check = '--check' in sys.argv
if '_scratch_review' not in str(src): sys.exit('mi1-wire: this is not a build copy: ' + str(src))
text, was, crlf, count, bad = {}, {}, {}, {}, []
def load(name):
    if name in text: return True
    p = src / name
    if not p.exists(): bad.append(f'{name}: no such file'); return False
    b = p.read_bytes().decode('utf-8'); n = b.count('\r\n'); crlf[name] = n > 0
    if n and n != b.count('\n'): bad.append(f'{name}: its line ends are mixed')
    text[name] = was[name] = b.replace('\r\n', '\n')
    if name in ('run/morning.ts', 'city/play-making.ts') and 'task MI1' in text[name]: bad.append(f'{name}: is wired already')
    return True
def edit(name, pairs):
    if not load(name): return
    for old, new in pairs:
        n = text[name].count(old)
        if n == 1: text[name] = text[name].replace(old, new); count[name] = count.get(name, 0) + 1
        else: bad.append(f'{name}: found {n} times, wanted 1: {old[:150]!r}')
def pattern(name, find, new, what):
    if not load(name): return
    n = len(re.findall(find, text[name]))
    if n != 1: bad.append(f'{name}: {what}: found {n} times, wanted 1'); return
    text[name] = re.sub(find, new, text[name], count=1); count[name] = count.get(name, 0) + 1

# the run
edit('run/morning.ts', [
  ("import type { RunCtx } from './run-ctx';   // (task SP1)\n", """import * as T from 'three';   // (task MI1)
import { buildMiraWelcome } from '../city/mira-welcome';   // (task MI1)
import { morningClock, type Comes } from './morning-clock';   // (task MI1)
import { COME, MORNING, MORNING_BEFORE_TOWN } from '../worlds/first-words-morning-clock';   // (task MI1)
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
    const o = $.o, p = hisPlay(); if (!p) return; clockOf ??= morningClock({ ...MORNING, mira: { ...MORNING.mira, ...MORNING_BEFORE_TOWN } }, COME);
    const d = $.dream(), z = o.zip(), speed = dt > 0 ? Math.hypot(z.x - zipWas.x, z.z - zipWas.z) / dt : 0; zipWas.copy(z); if (p.his.rows !== rowN) { rowN = p.his.rows; rowAt = playT; }
    const seen = ($.court() as unknown as { seen?: { eyes?: unknown } } | null)?.seen, st = p.page.state;
    const S = clockOf.tick({ t: playT, text: d?.line.isOpen ? d.line.text : '', hand: welcome?.hand ?? 0, made: p.his.made, acts: p.his.acts, said: p.his.said, offWheel: rowAt === playT, gathered: p.pieces.gather.pieces.length,
      wheel: !!(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy, riding: p.riding, aloft: !!welcome?.aloft /* (HP1-R2) */, still: speed < .4, shot: p.makingShot, townLens: !!seen?.eyes, rowAt, askAt: null, answerAt: null, turnAt: null, want: null /* (the town's: CT1) */,
      named: !!welcome?.named, ready: !!welcome?.ready, floor: !!welcome?.floor, page: welcome?.given ? 'given' : st === 'loose' ? 'loose' : st === 'caught' ? 'caught' : 'hers', last: welcome?.last ?? 'none' });
    if (welcome) welcome.armed = clockOf.armed; if (S.mira) welcome?.setOut(); if (S.bring) p.bringPage(() => !o.mira ? $.tmp.copy(o.zip()).setY(o.zip().y + 1.1) : $.tmp.copy(o.mira.position).setY(o.mira.position.y + 1.15));
    if (S.hang) welcome?.hang(); if (S.down) welcome?.down(); if (S.comes) $.come(S.comes);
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
  ("  const come = () => { if ($.phase !== 'play') return; $.phase = 'scene';", "  const come = (why?: Comes | 'asked') => { if ($.phase !== 'play') return; $.stopMorning(why); /* (task MI1) */ $.phase = 'scene';"),
  ("$.typed = d.line.text.trim(); d.line.close(false); }", "$.typed = d.line.text.trim(); d.line.close(false); } if (!$.typed) $.typed = $.cutWord;   // (task MI1: his half word, carried to the drain)"),
  ("    if (id === 'come') {\n", "    if (id === 'come') {\n      if (!$.cutDone) { $.cutDone = true; $.welcome?.cut(); $.hisPlay()?.settleHalf(); }   // (task MI1)\n"),
])
edit('first-run.ts', [
  ("      if (from === 'warden') later(2, $.come);\n", "      if (p && !from) $.openWelcome();   // (task MI1) run/morning.ts\n      if (from === 'warden') later(2, $.come);\n"),
  ("        const d = dream(), typed = d?.line.isOpen && d.line.text.trim().length >= F.come.typed;\n        if (($.caught && $.playT > F.come.earliest && (typed || (play()?.things.length ?? 0) > $.thingsAt)) || $.playT > F.come.latest) $.come();\n", "        $.welcome?.tick(dt); $.tickMorning(dt);   // (task MI1) the clock says when he comes (run/morning-clock.ts)\n"),
  ("        const s0 = $.sceneT; $.sceneT += dt;", "        const s0 = $.sceneT; $.sceneT += dt; $.welcome?.tick(dt);   // (task MI1: her line, white)"),
  ("      if (!I?.open) { leanOn = false; return null; }", "      if ((phase === 'play' || (phase === 'scene' && !$.cutDone)) && $.welcome?.lens) return $.welcome.lens;   // (task MI1)\n      if (!I?.open) { leanOn = false; return null; }"),
  ("get caught() { return $.caught; }, ", "get caught() { return $.caught; }, get clock() { return $.clockSays; } /* (task MI1) */, "),
])

# the play: its core
edit('city/play.ts', [
  ("const L = PLAY_PAGE.loose; if ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone) $.loosePage(); }", "const L = PLAY_PAGE.loose; if (!(window as unknown as { __vlMira?: { keeps: boolean } }).__vlMira?.keeps /* (task MI1) */ && ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone)) $.loosePage(); }"),
  ("    settle: $.settle, /** (the play is held", "    /** (task MI1) what is his, counted from the hand-over; `hers(f)`: what f makes is another's */ get his() { return $.hisCounts; }, hers: $.hersMakes, get rowWords() { return $.rowWords; }, bringPage: $.bringPage, stopHalf: $.stopHalf, settleHalf: $.settleHalf, /** (test: nothing stands) */ clearAll() { for (const t of things) if (!t.gone) $.unmake(t, false); }, get halves() { return [...$.halves].map(t => ({ word: t.word, at: t.members[0].holder.position.toArray(), scale: +t.members[0].holder.scale.x.toFixed(2) })); },\n    settle: $.settle, /** (the play is held"),
])
pattern('city/play.ts', r"if \(phase !== 'all' \|\| !!((?:\$\.)?)catcher /\* \(task PL1\) \(task QM1, PL1-R5\) \*/\) return;", r"if (phase !== 'all' || !!\1catcher /* (task PL1) (task QM1, PL1-R5) */ || (window as any).__vlRun?.phase === 'scene' /* (task MI1: a passer-by spoke into the stillness as he came) */) return;", 'a passer-by, late')
edit('city/play-resume.ts', [("$.engine.read('kite day! meet me by the long bridge. mira');", "$.engine.read('a kite only flies as long as somebody'); /* (task MI1) */")])
edit('city/play-problems.ts', [("$.engine.read('kite day! meet me by the long bridge. mira');", "$.engine.read('a kite only flies as long as somebody'); /* (task MI1: what stands on it) */")])

# whose a making is, and how many are his
BY = "by = (window as any).__vlMira?.beside as { x: number; y: number; z: number } | null | undefined /* (task MI1) */, w = by ? { p: { ...by, x: by.x + i * .35, bad: 0 } as Spot, k: Math.min(1, 1.3 / Math.max(.1, %s), 1.9 / Math.max(.1, %s)) } : "
BYC = BY.replace('k: Math.min(', 'k: grave ? 1 /* (task MI1, MI1-D11) a grave word is never made smaller */ : Math.min(')   # (as in jb1-mi1-ct1.py)
edit('city/play-making.ts', [
  ("  readonly lastMade: Thing | null;\n", "  readonly lastMade: Thing | null;\n  /** (task MI1) what is his, counted from the hand-over; what `hersMakes(f)` makes is another's */\n  readonly hisCounts: { made: number; acts: number; said: number; rows: number };\n  readonly hersMakes: (f: () => void) => void;\n  nRows: number;\n  rowWords: number;\n"),
  ("    if ($.phase === 'all') $.api.onSaid?.(text);   // (task WO1)", "    if ($.phase === 'all' && !hers) { nSaid++; $.api.onSaid?.(text); }   // (task MI1) (task WO1)"),
  ("    if ($.phase === 'all' && $.madeCount === 0) {\n", "    if (hers) { inRow || ($.pageState === 'loose' && $.checkPage(t)); return; }   // (task MI1) somebody else's: not counted as his, and the town is not told\n    nMade++;   // (task MI1)\n    if ($.phase === 'all' && $.madeCount === 0) {\n"),
  ("  let inRow = false;   // (task PL1)\n", "  let inRow = false;   // (task PL1)\n  let hers = false, nMade = 0, nActs = 0, nSaid = 0, nRows = 0, rowWords = 0;   // (task MI1) what is his, counted; `hers`: what is made now is another's\n  function hersMakes(f: () => void) { const own = lastMade; hers = true; try { f(); } finally { hers = false; if (own && !own.gone) lastMade = own; /* (\"bigger\" and \"ride\" are still for the thing he made last) */ } }   // (task MI1)\n"),
  ("    if (a === 'bigger' && !startled && !still", "    if (!hers) nActs++;   // (task MI1)\n    if (a === 'bigger' && !startled && !still"),
  ("(up ? .1 - Math.min(0, s.lo) : 0), p.z);", "(up ? (by ? .55 : .1) /* (task MI1: in the picture from its first moment) */ - Math.min(0, s.lo) : 0), p.z);"),
  ("    get inRow() { return inRow; }, set inRow(v) { inRow = v; },", "    get hisCounts() { return { made: nMade, acts: nActs, said: nSaid, rows: nRows }; }, hersMakes, get nRows() { return nRows; }, set nRows(v) { nRows = v; }, get rowWords() { return rowWords; }, set rowWords(v) { rowWords = v; },   // (task MI1)\n    get inRow() { return inRow; }, set inRow(v) { inRow = v; },"),
])
W1 = r"\bw = ((?:\$\.)?placeWhole\(A, \{ r: \(c\.plan === 'wall')"; W2 = r"\bw = ((?:\$\.)?placeWhole\(A, s, props[^;]*?\), p = w\.p)"
pattern('city/play-making.ts', W1, lambda m: BYC % ('Math.max(c.extent.radius, c.extent.length / 2) * k', 'c.extent.height * k') + m.group(1), 'the place of a creature')
pattern('city/play-making.ts', W2, lambda m: BY % ('s.r', 's.hi - s.lo') + m.group(1), 'the place of a painted thing')
# `makeRow` in city/play-rows.ts is NOT here: its one line is MI1's and CT1's together and goes in by jb1-mi1-ct1.py. Without it a row off the wheel is not counted as his.

# the page brought by the nearest thing, reach ignored; nothing standing: it comes down into her hands (or his)
edit('city/play-page.ts', [
  ("  readonly loosePage: () => void;\n", "  readonly loosePage: (from?: T.Vector3) => void;\n  readonly bringPage: (to: () => T.Vector3) => boolean;\n"),
  ("  function loosePage() {", "  let pageOff: T.Vector3 | null = null;   // (task MI1) `from`: where it leaves her hand (none: the rail)\n  function loosePage(from?: T.Vector3) {"),
  ("pageState = 'loose'; pageT = 0; $.bark(PLAY_LINES['page-loose'], 3.2);", "pageState = 'loose'; pageT = 0; pageOff = from ? from.clone().sub($.tmp3.set(4.7, 2.3, -10.1)) : null; /* (task MI1) */ $.bark(PLAY_LINES['page-loose'], 3.2);"),
  ("      letter.tick(dt, o.zip(), o.camera, false);\n      if (chaser?.t.gone)", "      letter.tick(dt, o.zip(), o.camera, false); if (pageOff && pageT < 3.7) letter.at.addScaledVector(pageOff, (1 - pageT / 3.7) ** 2);   // (task MI1)\n      if (chaser?.t.gone)"),
  ("  /** (task PL1, P10) the catch: s it takes", """  /** (task MI1) the page is brought: the nearest thing that a catch rule fits takes it, reach ignored; none fits: the nearest thing standing; nothing stands: the wind lays it into the hands at `to` */
  let falls: (() => T.Vector3) | null = null, bare = false;
  function bringPage(to: () => T.Vector3) {
    if (pageState !== 'loose' || catcher || falls || pageT < 3.8) return false; letGo(); let best = null as { t: Thing; m: Member; how: string; line: string; d: number } | null;
    for (const fits of [true, false]) { for (const t of $.things) { if (t.gone || $.riding?.t === t) continue; const c = PLAY_PAGE.catches.find(c => meets(t.props, c.when, { ...t.facts })); if (fits && !c) continue;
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

# the files the split left alone (jb1-mi1-ct1.py reads these blocks too)
edit('painted-life.ts', [
  ("      if (g === miraG && mira.root.userData.quiet) {", "      if (g === miraG && mira.root.userData.welcoming) { miraWaved = true; continue; }   // (task MI1)\n      if (g === miraG && mira.root.userData.quiet) {"),
])
edit('main.ts', [
  ("free:(shown=false)=>!paused&&!guide.cardOpen&&!story?.frozen&&!title?.active&&(shown/* (task PL1, P09) */||", "free:(shown=false)=>!paused&&!guide.cardOpen&&!story?.frozen&&!title?.active&&(shown/* (task PL1, P09) */||!!(window as any).__vlMira?.lens/* (task MI1) her lens leaves him his words */||"),
])
edit('kit/compile.ts', [
  ("uCmpHard: { value: T.Vector2 } }", "uCmpHard: { value: T.Vector2 }; uCmpStill: { value: number } }"),
  ("uCmpHard: { value: new T.Vector2(hard, front) } });", "uCmpHard: { value: new T.Vector2(hard, front) }, uCmpStill: { value: 0 } });   // (`uCmpStill`: task MI1)"),
  ("uniform float uCmpK, uCmpT;", "uniform float uCmpK, uCmpT, uCmpStill;"),
  ("mix(uCmpCol * uCmpHard.x * scan, gl_FragColor.rgb, res)", "mix(mix(uCmpCol * uCmpHard.x * scan, uCmpCol * (.3 + 1.1 * dot(gl_FragColor.rgb, vec3(.3, .59, .11))), uCmpStill), gl_FragColor.rgb, res * (1. - uCmpStill))"),
  ("uniform vec3 uCol; uniform float uLine, uGain; varying", "uniform vec3 uCol; uniform float uLine, uGain, uHead; varying"),
  ("(uGain + 2.2 * vHead)", "(uGain + uHead * vHead)"),
  ("uGain: { value: 1.5 }, uMinPx", "uGain: { value: 1.5 }, uHead: { value: 2.2 }, uMinPx"),
  ("  let k = 0, t = 0, done = false, span = 1, stage = 0;", "  let k = 0, t = 0, done = false, span = 1, stage = 0, held = false;   // (`held`: task MI1)"),
  ("      if (done) return false;\n      t += dt;", "      if (done) return false; if (held) { place(); return true; }   // (task MI1)\n      t += dt;"),
  ("    /** stop now, as compiled */", "    /** (task MI1) stop half made, for good: held at `at` in one colour, its letters gone; what is filled in stands, the rest is lattice */\n    hold(at: number, color: string) { if (done) return; this.set(Math.max(k, at)); held = true; GU.uA.value = 0; u.uCmpCol.value.set(color); u.uCmpHard.value.y = 0; u.uCmpStill.value = 1; LU.uHead.value = 0; LU.uGain.value = .8; points.visible = false; /* (its points ran together into beads in a small picture) */ lineMat.blending = T.NormalBlending; lineMat.needsUpdate = true; },\n    /** stop now, as compiled */"),
])
edit('dream/dream.ts', [
  # (QM2 has put MI1's one line into the checkout, 24 Dec: nothing to write. That it is there is asked below. The empty list stays: jb1-mi1-ct1.py reads this block)
])
edit('people/real-people.ts', [
  ("p = loaderFor().loadAsync(`/characters/${who}.glb`).then(g => g.scene); files.set(who, p);", """
      // (task MI1) a lost request is asked again, five times, 4 s apart; then it is told once (Mira's own scene says so on the screen: nothing goes on without her)
      const url = `/characters/${who}.glb`, W = window as unknown as { __vlPeopleLost?: Set<string> }, lost = (W.__vlPeopleLost ??= new Set());
      const ask = (n: number): Promise<T.Object3D> => loaderFor().loadAsync(url).then(g => g.scene).catch(e => {
        if (n === 5) { lost.add(who); console.error(`[people] ${url} could not be loaded`, e); throw e; }
        return new Promise(r => setTimeout(r, 4000)).then(() => ask(n + 1)); });
      p = ask(0); files.set(who, p);"""),
])

if load('dream/dream.ts') and 'obj.userData.drawing = c' not in text['dream/dream.ts']: bad.append('dream/dream.ts: `drawing` is not kept (the line under "For QM2" in TASK-MI1-NOTES.md): a thing could not be stopped half made')

# every line this wrote or changed ends with the task's mark (a // comment is one in the shaders' text too)
for name in text:
    B = text[name].split('\n')
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, was[name].split('\n'), B, autojunk=False).get_opcodes():
        if tag in ('equal', 'delete'): continue
        for j in range(j1, j2):
            if B[j].strip() and 'task MI1' not in B[j]: B[j] += '   // (task MI1)'
    text[name] = '\n'.join(B)

if bad: print('mi1-wire: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
if check: print('mi1-wire: every place is there:', sum(count.values()), count); sys.exit(0)
for name, t in text.items():
    if t != was[name]: (src / name).write_bytes((t.replace('\n', '\r\n') if crlf[name] else t).encode('utf-8')); print('wired', name, count.get(name, 0))
