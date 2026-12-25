"""(task RD1) the lines that ride-place.ts needs in files RD1 does not own, put AFTER THE SPLIT, into the BUILD COPY only (never the checkout).
python rd1-split-wire.py <copy>/src [wall] [rides] [--check]   wall: the ride on the wall of water in the story; rides: steered mounts, climbing, his bridge (both when none is named).
  Each place is found by its own text; if that text is not there exactly once it stops and says which.
`know:` in the play's api is for the probes. --land leaves it out: the lines that go into the checkout are made with --land, never without.
Nothing is written unless every place was found. ?rides=0 on the address turns the rides, the climbing and the walked bridge off."""
import os, shutil
import sys, re
R = next(a for a in sys.argv[1:] if not a.startswith('--'))
CHECK = '--check' in sys.argv; LAND = '--land' in sys.argv; sys.argv = [a for a in sys.argv if a not in ('--check', '--land')]   # (--check: looks for every place and writes nothing; it may then be pointed at the checkout's own src)
if not CHECK and '_scratch_review' not in R.replace('\\', '/'): sys.exit('rd1-split-wire: this is not a build copy: ' + R)
bad = []


class File:
    def __init__(s, f): s.f = f; s.p = f'{R}/{f}'; raw = open(s.p, encoding='utf8', newline='').read(); s.crlf = raw.count('\r\n') > raw.count('\n') / 2; s.t = raw.replace('\r\n', '\n')
    def swap(s, old, new, what, times=1):
        n = s.t.count(old)
        if n != times: bad.append(f'{s.f}: "{what}": there {n} times, {times} looked for.  {old[:140]}'); return s
        s.t = s.t.replace(old, new); return s
    def before(s, at, new, what): return s.swap(at, new + at, what)
    def after(s, at, new, what): return s.swap(at, at + new, what)
    def save(s): open(s.p, 'w', encoding='utf8', newline='').write(s.t.replace('\n', '\r\n') if s.crlf else s.t); print('rd1-split-wire: wired in the copy:', s.f)



want = sys.argv[2:] or ['wall', 'rides']
R1, X, S, M, P, Q = File('first-run.ts'), File('run/run-ctx.ts'), File('story.ts'), File('main.ts'), File('city/play.ts'), File('city/play-rides.ts')
D = File('dream/dream.ts')
files = [R1, X, S, M, P, Q, D]
for part, there in (('wall', 'wall-way' in R1.t), ('rides', 'ride-place' in Q.t)):   # (each part by itself: `wall`, a look, then `rides`)
    if part in want and there: print(f'rd1-split-wire: {part}: in this copy already'); want.remove(part)
if not want: sys.exit(0)

if 'wall' in want:
    # ── src/run/run-ctx.ts (no owner after the split) ──
    X.swap("import type { RunMorning } from './morning';   // (task SP1)\n", "import type { RunMorning } from './morning';   // (task SP1)\nimport type { RunWall } from './wall-way';   // (task RD1)\n", 'import')
    X.swap("  zipPulse?: (k: number) => void;\n", "  zipPulse?: (k: number) => void;\n  /** (task RD1) the one stick (x right, y forward), less motion wanted, compile what is named before it is first seen */\n  input?: () => { x: number; y: number }; reduced?: () => boolean; warm?: (names: string[]) => void;\n", 'options')
    X.swap("RunReturn, RunEarly, RunMorning {}", "RunReturn, RunEarly, RunMorning, RunWall /* (task RD1) */ {}", 'ctx')
    # ── src/first-run.ts (the run's core) ──
    R1.after("import { buildMorning, type RunMorning } from './run/morning';   // (task SP1)\n", "import { buildWall, type RunWall } from './run/wall-way';   // (task RD1)\n", 'import')
    R1.after("  expose<RunEarly>($, buildEarly($));   // (task SP1) run/early.ts\n", "  expose<RunWall>($, buildWall($));   // (task RD1) run/wall-way.ts\n", 'expose')
    R1.swap("|| $.gateHeld /* (task GT1) */; },", "|| $.gateHeld /* (task GT1) */ || $.wallRiding /* (task RD1) */; },\n    /** (task RD1) he is on the wall of water: the stick is the ride's, nothing walks him */\n    get wallRiding() { return $.wallRiding; }, leaveWall: () => $.wallLeave(),", 'frozen')
    R1.swap("return faceNow() ?? $.openNow()", "return $.wallShot() /* (task RD1) */ ?? faceNow() ?? $.openNow()", 'shot')
    R1.swap("$.sealOpenAt = t; $.openShot(); /* (task PS1) */ later($.A.back, $.regainSpeech); }", "$.sealOpenAt = t; $.openShot(); /* (task PS1) */ later($.A.back, $.regainSpeech); later(.4, $.wallBuild); /* (task RD1) */ }", 'the seal opens')
    R1.swap("if (phase === 'after' && $.sealOpenAt >= 0 && veilTo === 0", "$.wallTick(dt);   // (task RD1)\n      if (phase === 'after' && !$.wallHolds /* (task RD1) */ && $.sealOpenAt >= 0 && veilTo === 0", 'the Gate waits')
    R1.after("      if (from === 'warden') later(2, $.come);\n", "      if (from === 'wall') { phase = 'after'; const q = play() as unknown as { regain(): void; lose(): void; inward: { openBeyond(): void }; onSealOpen: () => void }; q.lose(); later(.6, () => { o.teleport(.6, -44.6, 0); /* (where the duel leaves him: 2.5, -50.6 hid JB1-D11) */ q.inward.openBeyond(); q.onSealOpen(); }); }   // (task RD1) the shortcut to the seal's opening\n", 'the shortcut')
    R1.swap("const dbg = { get phase() { return phase; },", "const dbg = { get phase() { return phase; }, /** (RD1) */ get wall() { return { holds: $.wallHolds, riding: $.wallRiding, log: $.wallLog }; }, /** (task RD1, RD1-R9) a quiet picture is on that gives way to the player's key at once */ get quiet() { return near.on && near.drift || $.wallQuiet; }, yieldQuiet() { if (near.on && near.drift) { near.on = false; near.drift = false; near.pending = false; faceV.rate = 3; faceUntil = 0; setLens(null); clearOf(null); } $.wallYield(); },", 'dbg')
    # (RD1-R9) the quiet shot comes once after the seal, never over an open say line, and the line's key ends it
    R1.swap("  const driftShot = (secs: number) => { near.held = false;", "  const driftShot = (secs: number) => { quietSkip = true; /* (task RD1, RD1-R9) once: it came again each time it ended, and refused his line */ near.held = false;", 'the quiet shot, once')
    R1.swap("if (armed && !near.on && !quietSkip &&", "if (armed && !near.on && !quietSkip && !dream()?.line.isOpen /* (task RD1, RD1-R9) */ &&", 'the quiet shot, not over his line')
    D.swap("o.free(!!play?.makingShot /*", "o.free(!!(window as any).__vlRun?.quiet /* (task RD1, RD1-R9) a quiet picture is no reason to refuse him */ || !!play?.makingShot /*", 'his line, in a quiet picture')
    D.swap("    play?.leaveShot();   // (task PL1, P09)\n", "    play?.leaveShot();   // (task PL1, P09)\n    (window as any).__vlRun?.yieldQuiet?.();   // (task RD1, RD1-R9)\n", 'the picture gives way')
    # ── src/story.ts (SV1) ──
    S.swap("zipPulse: o.zipPulse, music: o.music,\n    isle:", "zipPulse: o.zipPulse, music: o.music, input: o.input, reduced: o.reduced, warm: o.warm, /* (task RD1) */\n    isle:", 'what the run gets')
    S.swap("    get frozen() { return isFrozen(); },\n", "    get frozen() { return isFrozen(); },\n    /** (task RD1) he is on the wall of water */\n    get wallRiding() { return !!run?.wallRiding; },\n", 'wallRiding')
    S.swap("    interrupt() { if (miraEngine.active)", "    interrupt() { run?.leaveWall(); /* (task RD1, LW1-R6) before he is placed */ if (miraEngine.active)", 'interrupt')
    # ── src/main.ts (FT1) ──
    M.swap("function move(dt:number){pushOn=false;if(ridePos){", "function move(dt:number){pushOn=false;if(story?.wallRiding){walkTarget=null;walkMark.visible=false;guideTargetT=null;contact.visible=false;moveAmount=0;return}/* (task RD1, LW1-R1) before the keys are cleared: they and the stick are the ride's */if(ridePos){", 'move')
    # ── src/city/play.ts (the play's core) ──
    P.swap("    get riding() { return !!$.riding; }, endRide: $.endRide, /* (task PL1) */\n", "    get riding() { return !!$.riding; }, endRide: $.endRide, /* (task PL1) */ newestThing: $.newestThing, takeThing: $.takeThing, /* (task RD1) */\n", 'api')
    # ── src/city/play-rides.ts (RD1's own) ──
    Q.swap("  standY: number | null;\n}\n", """  standY: number | null;
  /** (task RD1) the newest thing he made that is there to be ridden, and s since it was made */
  readonly newestThing: () => { id: number; age: number } | null;
  /** (task RD1) the play lets go of it fully: it is in none of its lists, so nothing here writes its place, turn or size, hides it or blows it about (LW1-D3) */
  readonly takeThing: (id: number) => { id: number; obj: T.Object3D; props: Record<string, number>; radius: number; height: number; word: string; stir(dt: number, speed: number): void; giveBack(at?: T.Vector3): void } | null;
}
""", 'the types')
    Q.swap("  let standY: number | null = null;\n  return {   // (task SP1)\n", """  let standY: number | null = null;
  // ── (task RD1) a thing lent to a ride that is not the play's (the wall of water) ──
  const canGo = (t: Thing) => !t.gone && !!t.members[0] && !t.members[0].body.frozen && !t.members[0].body.squashed && $.catcher?.m !== t.members[0] && riding?.t !== t;
  const newestThing = () => { let n: Thing | null = null; for (const t of $.things) if (canGo(t) && (!n || t.t < n.t)) n = t; return n && { id: n.id, age: n.t }; };
  function takeThing(id: number) {   // (never his bridge: canGo)
    const t = $.things.find(x => x.id === id); if (!t || !canGo(t)) return null; const m = t.members[0], b = m.body, only = t.members.length === 1;
    if ($.chaser?.m === m) $.chaser = null; if (setDown === m) setDown = null; const V = moves.findIndex(x => x.m === m); if (V >= 0) moves.splice(V, 1);
    if (m.grow) { m.holder.scale.setScalar(m.grow.to); m.grow = null; m.slide = null; } if (!b.squashed) m.inner.scale.setScalar(1); m.inner.visible = m.holder.visible = true; m.holder.rotation.x = m.holder.rotation.z = 0;
    $.world.remove(b); b.lifting = b.liftedBy = null; const mode = modeOf(t); b.mode = 'owned'; b.speed = 0; if (only) $.things.splice($.things.indexOf(t), 1); else t.members.shift(); let back = false; const size = m.holder.scale.clone();
    return { id, obj: m.holder as T.Object3D, props: t.props as Record<string, number>, radius: b.radius, height: b.height, word: t.word,
      stir(dt: number, speed: number) { if (only) t.t += dt; m.creature?.tick(dt, o.camera, speed); stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed, mode: mode === 'hover' || mode === 'float' ? 'hover' : 'follow', phase: b.phase }); },
      giveBack(at?: T.Vector3) {
        if (back) return; back = true; const p = m.holder.position; if (at) p.copy(at); m.holder.scale.copy(size); m.holder.rotation.x = m.holder.rotation.z = 0; m.inner.visible = m.holder.visible = true;
        if (only) $.things.push(t); else t.members.unshift(m); $.world.bodies.push(b); b.mode = mode; b.vel.set(0, 0, 0); b.landed = false; b.home.copy(p); if (m.place) m.place.copy(p); if (mode === 'hover') b.hoverH = Math.max(1, p.y - $.g()); else if (mode === 'float') b.offset = new T.Vector3(0, p.y - $.g() - 1.6, 0); setDown = m;
      } };
  }
  return {   // (task SP1)
    newestThing, takeThing,   // (task RD1)
""", 'lending')
    Q.swap("import { seatOf } from '../kit/made-things';", "import { seatOf, stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';   // (task RD1)", 'import')

if 'rides' in want:
    F, C, K, B, L = File('facade.ts'), None, File('city/play-making.ts'), File('city/play-problems.ts'), File('city/play-loss.ts')
    files += [F, K, B, L]
    a = M.t.find('ride:rideSkiff,input:()=>({'); end = 'stick?.vector.y??0)})'; b = M.t.find(end, a)
    if a < 0 or b < 0: bad.append('main.ts: "the stick": not found')
    else:
        src = M.t[a + len('ride:rideSkiff,input:'):b + len(end)]; M.t = M.t[:a] + 'ride:rideSkiff,input:rideInput' + M.t[b + len(end):]
        M.before('const story=guide&&!labId?buildStory(', 'const rideInput=' + src + ';   // (task RD1) one stick for every ride\n', 'the stick, named')
    M.swap('ride:(p,y)=>{ridePos=p?(ridePos??new T.Vector3()).copy(p):null;if(y!==undefined)rideYaw=y}', 'ride:(p,y,l=0)=>{const was=!!ridePos;ridePos=p?(ridePos??new T.Vector3()).copy(p):null;if(y!==undefined)rideYaw=y;rideLean=p?l:0;if(p)followSeat();else if(was)zip.rotation.set(0,rideYaw,0,\'XYZ\')},input:rideInput/* (task RD1) the lean, his seat in the same frame, and the stick */', 'the ride of the play')

    # ── src/dream/dream.ts: hands them on ──
    D.swap('  ride: (p: T.Vector3 | null, yaw?: number) => void;', '  ride: (p: T.Vector3 | null, yaw?: number, lean?: number /* (task RD1) */) => void;\n  /** (task RD1) the one stick: x right, y forward */\n  input?: () => { x: number; y: number };', 'the types')
    D.swap('groundY: o.groundY, ride: o.ride, solid: o.solid,\n    spec: reader,', 'groundY: o.groundY, ride: o.ride, input: o.input /* (task RD1) */, solid: o.solid,\n    spec: reader,', 'to the play')

    # ── src/facade.ts: more than one floor at a time (the dream's supports, his bridge, HP1's stone). The rail at the gap is PB1's and TN1's ──
    if 'export function addExtraFloor' not in F.t:
        F.swap("export function setExtraFloor(test: typeof extraFloor) { extraFloor = test; fillKey = ''; }", """const floors = new Set<NonNullable<typeof extraFloor>>(); let setFloor: typeof extraFloor;   // (task RD1)
const sumFloors = () => { const all = setFloor ? [setFloor, ...floors] : [...floors]; extraFloor = all.length ? (x, z) => all.some(f => f(x, z)) : undefined; fillKey = ''; };
/** one floor that whoever calls last replaces */
export function setExtraFloor(test: typeof extraFloor) { setFloor = test; sumFloors(); }
/** (task RD1) one floor more, beside every other; what it gives back takes it away again */
export function addExtraFloor(test: NonNullable<typeof extraFloor>) { floors.add(test); sumFloors(); return () => { if (floors.delete(test)) sumFloors(); }; }""", 'floors, a list')

    P.swap('  ride: (p: T.Vector3 | null, yaw?: number) => void;', '  ride: (p: T.Vector3 | null, yaw?: number, lean?: number) => void; input?: () => { x: number; y: number };   // (task RD1)', 'the types')
    P.swap("        stirMade(m.inner, MADE_MOVES[t.word],", "        if (!$.ridePlace.drives(m as any)) /* (task RD1) */ stirMade(m.inner, MADE_MOVES[t.word],", 'its parts')
    P.swap("      if ($.riding) $.tickRide(dt);\n", "      if ($.ridesOn) $.ridePlace.tick(dt);   // (task RD1)\n      if ($.riding) $.tickRide(dt);\n", 'its time')
    P.swap("      if (!$.riding && !$.hop) { const top = blocks.standAt(", "      const hisFeet = $.ridesOn && !$.riding && !$.hop && $.ridePlace.walk(dt);   // (task RD1) his bridge, a climb, what he stands on\n      if (!$.riding && !$.hop && !hisFeet) { const top = blocks.standAt(", 'his feet')
    P.swap("    // The run owns the first creation. Only loose letters use the post-camera hook.\n", "    if (!shot && $.ridesOn && (o.camera as T.PerspectiveCamera).isPerspectiveCamera && $.ridePlace.lens(o.camera as T.PerspectiveCamera)) return true;   // (task RD1) the lens of a ride\n    // The run owns the first creation. Only loose letters use the post-camera hook.\n", 'the lens')
    P.swap("    get riding() { return !!$.riding; },", "    rides: $.ridePlace, /* (task RD1) */ KNOW\n    get riding() { return !!$.riding; },".replace('KNOW', '' if LAND else 'know: (ws: string[]) => { for (const w of ws) met.add(w); return [...met]; }, /* (task RD1: PROBE ONLY, never in the checkout: --land leaves it out) */'), 'api')
    ONE = "    const one = { ...r, count: 1 } as FreeRead;"
    # (RD1-R4) his bridge is never the one that is cleared away; (RD1-R10) nor the one that is lent to the wall of water
    K.swap("x !== t && x !== $.riding?.t && x !== $.catcher?.t)", "x !== t && x !== $.riding?.t && x !== $.catcher?.t && !$.ridePlace.spans(x) /* (task RD1, RD1-R4) */)", 'his bridge stays')
    if 'const canGo = ' in Q.t: Q.swap("$.catcher?.m !== t.members[0] && riding?.t !== t;", "$.catcher?.m !== t.members[0] && riding?.t !== t && place?.bridge?.t !== (t as any) /* (RD1-R10) */;", 'his bridge is not lent')
    if ONE + '\n' in K.t: K.swap(ONE + '\n', ONE + " Object.assign(t, { weak: !!r.weak || !!spec.weak, material: r.material ?? null });   // (task RD1: SY1 carries these over)\n", 'what it is made of')
    else:   # (JOIN-LIST D3: SY1's words stand behind it: they stay, mine come on the next line)
        n = [l for l in K.t.split('\n') if l.startswith(ONE)]
        if len(n) == 1: K.after(n[0] + '\n', "    Object.assign(t, { weak: !!r.weak || !!spec.weak, material: r.material ?? null });   // (task RD1)\n", 'what it is made of')
        else: bad.append(f'{K.f}: "what it is made of": const one there {len(n)} times')
    B.swap("      if (ans) { solve(P, ans.how, t, ans.line); return; }\n      const no =", "      if (ans && $.ridesOn && P.p.id === 'gap' && ans.how === 'span' && $.ridePlace.weak(t as any)) { $.ridePlace.layBridge(t as any, () => {}); return; }   // (task RD1) it lies down all the same, and gives way under him\n      if (ans) { solve(P, ans.how, t, ans.line); return; }\n      const no =", 'a weak span')
    B.swap("$.later(.8, () => $.bark(line, 3));\n    if (how === 'latch'", "if (!($.ridesOn && P.p.id === 'gap' && how === 'span')) /* (task RD1: said halfway over) */ $.later(.8, () => $.bark(line, 3));\n    if (how === 'latch'", 'his line on the bridge')
    B.swap("if (P.p.id === 'gap') $.crossGap(t, how);", "if (P.p.id === 'gap') $.crossGap(t, how, line);", 'crossGap, called')
    L.swap("if ($.riding) { o.ride(null); $.riding = null; }", "if ($.riding) { $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; }", 'the ride cut short', 2)
    Q.after("import * as T from 'three';\n", "import { buildRidePlace } from './ride-place'; import { addExtraFloor } from '../facade'; import * as made from '../kit/made-things'; import { MADE_MOVES as MOVES } from '../worlds/first-words-made';   // (task RD1)\n", 'imports')
    Q.swap("  readonly crossGap: (t: Thing, how: string) => void;\n", "  readonly crossGap: (t: Thing, how: string, line?: string) => void;\n  /** (task RD1) riding, climbing and crossing on his own feet (city/ride-place.ts); `?rides=0`: as before */\n  readonly ridePlace: ReturnType<typeof buildRidePlace>; readonly ridesOn: boolean;\n", 'the types')
    Q.swap("s0?: number; yaw?: number; down?: boolean } | null;\n", "s0?: number; yaw?: number; down?: boolean; steered?: boolean /* (task RD1) */ } | null;\n", 'riding, the type')
    Q.swap("down?: boolean /* (task PL1) */ } | null = null, rideShut = false;   // (task PL1)\n", """down?: boolean /* (task PL1) */; steered?: boolean /* (task RD1) */ } | null = null, rideShut = false;   // (task PL1)
  // (task RD1) riding, climbing and crossing on his own feet (city/ride-place.ts); ?rides=0: as before
  const ridesOn = new URLSearchParams(location.search).get('rides') !== '0', heldStill = () => $.hushed || $.inwardPlace.open || o.line.isOpen || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene';
  let place: ReturnType<typeof buildRidePlace> | null = null, offFloor: (() => void) | null = null;
  /** his bridge's floor, beside every other (facade.ts: addExtraFloor) */
  const setExtraFloor = (f: ((x: number, z: number) => boolean) | undefined) => { offFloor?.(); offFloor = f ? addExtraFloor(f) : null; /* the same floor and how high it is there, for his leap (task JG1) */ (window as any).__vlExtraFloor = f ? (x: number, z: number) => { const B = place?.bridge, D = B?.state === 'open' ? B.deck : null; return D && f(x, z) ? D.height(D.where(x, z)[0]) : null; } : undefined; };
  /** (built when first asked for: it needs the play's root, which is made after this part) */
  const ridePlace = () => place ??= buildRidePlace({
    camera: o.camera, root: $.root, zip: o.zip, zipYaw: o.zipYaw, ground: $.g, walkable: o.walkable, input: () => heldStill() && !riding ? { x: 0, y: 0 } : o.input?.() ?? { x: 0, y: 0 }, ride: o.ride, lift: o.lift, solid: o.solid, floor: setExtraFloor,
    things: () => $.things as any, free: t => riding?.t !== (t as any) && $.catcher?.t !== (t as any) && $.chaser?.t !== (t as any), open: () => ridesOn && !riding && !rideShut && !hop && $.phase === 'all' && !heldStill(), mount: t => startRide(t as any),
    seatOf: made.seatOf, stir: (t, m, time, effort) => { const V = MOVES[t.word]; if (V) made.stirMade(m.inner, V, { t: time, speed: effort * V.full, mode: 'ride' as any, phase: m.body.phase }); },
    act: (n, a) => (window as any).__vlZipV3?.act?.(n, a), bark: (s, secs) => $.bark(s, secs), dust: (at, n) => { $.fx.burst(at.clone(), n, .9, '#e8dcc0'); },
    sound: n => { if (n === 'off' || n === 'swoop') sfx.whoosh(); else if (n === 'down' || n === 'fold' || n === 'bump') sfx.thud(); else if (n === 'creak') sfx.creak(); else if (n === 'top') sfx.lift(); else sfx.knock(.25); }, still: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
""", 'the ride place')
    Q.swap("return new T.Vector3(p.x, $.g(), p.z); }), seat, then };\n", "return new T.Vector3(p.x, $.g(), p.z); }), seat, then };\n    if (ridesOn && !path && ridePlace().here() /* (RD1-R2) */) { riding.steered = true; ridePlace().begin(t as any, m as any); }   // (task RD1) the player steers it\n", 'startRide')
    Q.swap("rideShut = true; const R = riding; if (!R) return false;   // (task PL1)\n", "rideShut = true; const R = riding; if (!R) return false;   // (task PL1)\n    if (R.steered) { R.then = then; ridePlace().end(); return true; }   // (task RD1) it brings him down\n", 'endRide')
    Q.swap("  function tickRide(dt: number) {\n", """  function tickRide(dt: number) {
    if (riding!.steered) {   // (task RD1)
      const R = riding!; if (ridePlace().tickRide(dt)) return; R.m.body.mode = modeOf(R.t); riding = null; setDown = R.m; R.then?.(); return;
    }
""", 'tickRide')
    Q.swap("  function crossGap(t: Thing, how: string) {\n", "  function crossGap(t: Thing, how: string, line = '') {\n", 'crossGap')
    Q.swap("    const from = o.zip().clone(), m = t.members[0];\n    if (how === 'span') {", """    // (task RD1) his bridge waits for his own feet; what carries him over is the player's to steer
    if (ridesOn && how === 'span') { ridePlace().layBridge(t as any, () => { $.crossed(); $.api.onCrossed?.(); }, () => $.bark(line, 3)); return; }
    if (ridesOn) { $.later(1.2, () => { ridePlace().across(far); startRide(t, undefined, undefined, () => { $.crossed(); $.api.onCrossed?.(); }); }); return; }
    const from = o.zip().clone(), m = t.members[0];
    if (how === 'span') {""", 'crossGap, the ways over')
    Q.swap("  return {   // (task SP1)\n", "  return {   // (task SP1)\n    get ridePlace() { return ridePlace(); }, ridesOn,   // (task RD1)\n", 'given')

if CHECK: print('rd1-split-wire --check: ' + ' and '.join(want) + (': every place is there' if not bad else ': NOT there:')); [print('  ' + x) for x in bad]; sys.exit(1 if bad else 0)
if bad: print('rd1-split-wire: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
for f in files: f.save()
if 'wall' in want:   # the wall's own logic names files that exist only after the split, so until then it is kept here and not in the checkout's src/ (every build copy type-checks that)
    here = os.path.dirname(os.path.abspath(__file__)) + '/rd1-files/wall-way.ts'
    if os.path.exists(here): shutil.copyfile(here, f'{R}/run/wall-way.ts'); print('rd1-split-wire: added to the copy: run/wall-way.ts')
