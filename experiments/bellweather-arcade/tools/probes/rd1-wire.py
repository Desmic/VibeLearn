"""(task RD1) the lines that ride-place.ts needs in files RD1 does not own, put into the BUILD COPY only (never the checkout).
python rd1-wire.py <copy>/src   Each place is found by its own text; if that text is not there exactly once it stops and says which.
Nothing is written unless every place was found. ?rides=0 on the address turns the rides, the climbing and the walked bridge off."""
import sys, re
R = sys.argv[1]
if '_scratch_review' not in R.replace('\\', '/'): sys.exit('rd1-wire: this is not a build copy: ' + R)
bad = []


class File:
    def __init__(s, f): s.f = f; s.p = f'{R}/{f}'; raw = open(s.p, encoding='utf8', newline='').read(); s.crlf = raw.count('\r\n') > raw.count('\n') / 2; s.t = raw.replace('\r\n', '\n')
    def swap(s, old, new, what, times=1):
        n = s.t.count(old)
        if n != times: bad.append(f'{s.f}: "{what}": there {n} times, {times} looked for.  {old[:140]}'); return s
        s.t = s.t.replace(old, new); return s
    def before(s, at, new, what): return s.swap(at, new + at, what)
    def after(s, at, new, what): return s.swap(at, at + new, what)
    def save(s): open(s.p, 'w', encoding='utf8', newline='').write(s.t.replace('\n', '\r\n') if s.crlf else s.t); print('rd1-wire: wired in the copy:', s.f)


P, D, M, F, C = File('city/play.ts'), File('dream/dream.ts'), File('main.ts'), File('facade.ts'), File('worlds/first-words-court-kit.ts')
if 'buildRidePlace' in P.t: print('rd1-wire: play.ts has the rides already'); sys.exit(0)

# ── src/main.ts: the one stick and the lean go to the play ──
a = M.t.find('ride:rideSkiff,input:()=>({'); end = 'stick?.vector.y??0)})'; b = M.t.find(end, a)
if a < 0 or b < 0: bad.append('main.ts: "the stick": not found')
else:
    src = M.t[a + len('ride:rideSkiff,input:'):b + len(end)]; M.t = M.t[:a] + 'ride:rideSkiff,input:rideInput' + M.t[b + len(end):]
    M.before('const story=guide&&!labId?buildStory(', 'const rideInput=' + src + ';   // (task RD1) one stick for every ride\n', 'the stick, named')
M.swap('ride:(p,y)=>{ridePos=p?(ridePos??new T.Vector3()).copy(p):null;if(y!==undefined)rideYaw=y}', 'ride:(p,y,l=0)=>{const was=!!ridePos;ridePos=p?(ridePos??new T.Vector3()).copy(p):null;if(y!==undefined)rideYaw=y;rideLean=p?l:0;if(p)followSeat();else if(was)zip.rotation.set(0,rideYaw,0,\'XYZ\')},input:rideInput/* (task RD1) the lean, his seat in the same frame, and the stick */', 'the ride of the play')

# ── src/dream/dream.ts: hands them on ──
D.swap('  ride: (p: T.Vector3 | null, yaw?: number) => void;', '  ride: (p: T.Vector3 | null, yaw?: number, lean?: number /* (task RD1) */) => void;\n  /** (task RD1) the one stick: x right, y forward */\n  input?: () => { x: number; y: number };', 'the types')
D.swap('groundY: o.groundY, ride: o.ride, solid: o.solid,\n    spec: reader,', 'groundY: o.groundY, ride: o.ride, input: o.input /* (task RD1) */, solid: o.solid,\n    spec: reader,', 'to the play')

# ── src/facade.ts, src/worlds/first-words-court-kit.ts: the opening in the rail at the gap (WL1's to make; x 1.2 to 3.8) ──
F.swap('blockers.push({minX:-3,maxX:9,minZ:-12,maxZ:-11.72});', 'blockers.push({minX:-3,maxX:1.2,minZ:-12,maxZ:-11.72},{minX:3.8,maxX:9,minZ:-12,maxZ:-11.72});/* (task RD1) */', 'the solid')
F.swap('buildBalustrade(root,[{from:[-3,-11.86],to:[8.72,-11.86]},', 'buildBalustrade(root,[{from:[-3,-11.86],to:[1.2,-11.86]},{from:[3.8,-11.86],to:[8.72,-11.86]},/* (task RD1) */', 'the drawn rail')
C.swap("{ piece: 'rail', end: 'rail_end', from: [-3, -11.86], to: [8.72, -11.86], y: .235, bay: 1.5 },", "{ piece: 'rail', end: 'rail_end', from: [-3, -11.86], to: [1.2, -11.86], y: .235, bay: 1.5 }, { piece: 'rail', end: 'rail_end', from: [3.8, -11.86], to: [8.72, -11.86], y: .235, bay: 1.5 },   // (task RD1)", 'the kit rail')

# ── src/city/play.ts ──
P.before("import { buildTrap } from './trap-place';", "import { buildRidePlace } from './ride-place'; import { setExtraFloor } from '../facade';   // (task RD1)\n", 'imports')
P.swap('  ride: (p: T.Vector3 | null, yaw?: number) => void;', '  ride: (p: T.Vector3 | null, yaw?: number, lean?: number) => void; input?: () => { x: number; y: number };   // (task RD1)', 'the types')
P.swap('rideShut = false;   // (task PL1)\n  let setDown', """rideShut = false;   // (task PL1)
  // (task RD1) riding, climbing and crossing on his own feet (city/ride-place.ts); ?rides=0: as before
  const ridesOn = params0.get('rides') !== '0', heldStill = () => hushed || inwardPlace.open || o.line.isOpen || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene';
  const ridePlace = buildRidePlace({
    camera: o.camera, root, zip: o.zip, zipYaw: o.zipYaw, ground: g, walkable: o.walkable, input: () => heldStill() && !riding ? { x: 0, y: 0 } : o.input?.() ?? { x: 0, y: 0 }, ride: o.ride, lift: o.lift, solid: o.solid, floor: setExtraFloor,
    things: () => things as any, free: t => riding?.t !== (t as any) && catcher?.t !== (t as any) && chaser?.t !== (t as any), open: () => ridesOn && !riding && !rideShut && !hop && phase === 'all' && !heldStill(), mount: t => startRide(t as any),
    seatOf, stir: (t, m, time, effort) => { const V = MADE_MOVES[t.word]; if (V) stirMade(m.inner, V, { t: time, speed: effort * V.full, mode: 'ride' as any, phase: m.body.phase }); },
    act: (n, a) => (window as any).__vlZipV3?.act?.(n, a), bark: (s, secs) => bark(s, secs), dust: (at, n) => { fx.burst(at.clone(), n, .9, '#e8dcc0'); },
    sound: n => { if (n === 'off' || n === 'swoop') sfx.whoosh(); else if (n === 'down' || n === 'fold' || n === 'bump') sfx.thud(); else if (n === 'creak') sfx.creak(); else if (n === 'top') sfx.lift(); else sfx.knock(.25); }, still: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
  let setDown""", 'the ride place')
P.swap('down?: boolean /* (task PL1) */ } | null = null, rideShut', 'down?: boolean /* (task PL1) */; steered?: boolean /* (task RD1) */ } | null = null, rideShut', 'riding, the type')
P.swap('return new T.Vector3(p.x, g(), p.z); }), seat, then };\n', 'return new T.Vector3(p.x, g(), p.z); }), seat, then };\n    if (ridesOn && !path) { riding.steered = true; ridePlace.begin(t as any, m as any); }   // (task RD1) the player steers it\n', 'startRide')
P.swap('rideShut = true; const R = riding; if (!R) return false;   // (task PL1)\n', 'rideShut = true; const R = riding; if (!R) return false;   // (task PL1)\n    if (R.steered) { R.then = then; ridePlace.end(); return true; }   // (task RD1) it brings him down\n', 'endRide')
P.swap('  function tickRide(dt: number) {\n', """  function tickRide(dt: number) {
    if (riding!.steered) {   // (task RD1)
      const R = riding!; if (ridePlace.tickRide(dt)) return; const p = R.t.props, b = R.m.body; b.mode = (p.flies ?? 0) >= .5 ? 'hover' : (p.floats ?? 0) >= .5 ? 'float' : R.t.kind === 'follows' ? 'follow' : 'ground'; riding = null; setDown = R.m; R.then?.(); return;
    }
""", 'tickRide')
P.swap('if (riding) { o.ride(null); riding = null; }', 'if (riding) { ridePlace.abort(); /* (task RD1) */ o.ride(null); riding = null; }', 'the ride cut short', 2)
P.swap('        stirMade(m.inner, MADE_MOVES[t.word],', '        if (!ridePlace.drives(m)) /* (task RD1) */ stirMade(m.inner, MADE_MOVES[t.word],', 'its parts')
P.swap('      if (riding) tickRide(dt);\n', '      if (ridesOn) ridePlace.tick(dt);   // (task RD1)\n      if (riding) tickRide(dt);\n', 'its time')
P.swap('      if (!riding && !hop) { const top = blocks.standAt(', '      const hisFeet = ridesOn && !riding && !hop && ridePlace.walk(dt);   // (task RD1) his bridge, a climb, what he stands on\n      if (!riding && !hop && !hisFeet) { const top = blocks.standAt(', 'his feet')
P.swap('    // The run owns the first creation. Only loose letters use the post-camera hook.\n', '    if (!shot && ridesOn && (o.camera as T.PerspectiveCamera).isPerspectiveCamera && ridePlace.lens(o.camera as T.PerspectiveCamera)) return true;   // (task RD1) the lens of a ride\n    // The run owns the first creation. Only loose letters use the post-camera hook.\n', 'the lens')
P.swap('    const one = { ...r, count: 1 } as FreeRead;\n', '    const one = { ...r, count: 1 } as FreeRead; Object.assign(t, { weak: !!r.weak || !!spec.weak, material: r.material ?? null });   // (task RD1: SY1 carries these over)\n', 'what it is made of')
P.swap("      if (ans) { solve(P, ans.how, t, ans.line); return; }\n      const no =", "      if (ans && ridesOn && P.p.id === 'gap' && ans.how === 'span' && ridePlace.weak(t as any)) { ridePlace.layBridge(t as any, () => {}); return; }   // (task RD1) it lies down all the same, and gives way under him\n      if (ans) { solve(P, ans.how, t, ans.line); return; }\n      const no =", 'a weak span')
P.swap("later(.8, () => bark(line, 3));\n    if (how === 'latch'", "if (!(ridesOn && P.p.id === 'gap' && how === 'span')) /* (task RD1: said halfway over) */ later(.8, () => bark(line, 3));\n    if (how === 'latch'", 'his line on the bridge')
P.swap("if (P.p.id === 'gap') crossGap(t, how);", "if (P.p.id === 'gap') crossGap(t, how, line);", 'crossGap, called')
P.swap('  function crossGap(t: Thing, how: string) {\n', '  function crossGap(t: Thing, how: string, line = \'\') {\n', 'crossGap')
P.swap('    const from = o.zip().clone(), m = t.members[0];\n    if (how === \'span\') {', """    // (task RD1) his bridge waits for his own feet; what carries him over is the player's to steer
    if (ridesOn && how === 'span') { ridePlace.layBridge(t as any, () => { crossed(); api.onCrossed?.(); }, () => bark(line, 3)); return; }
    if (ridesOn) { later(1.2, () => { ridePlace.across(far); startRide(t, undefined, undefined, () => { crossed(); api.onCrossed?.(); }); }); return; }
    const from = o.zip().clone(), m = t.members[0];
    if (how === 'span') {""", 'crossGap, the ways over')
P.swap('    get riding() { return !!riding; }, endRide,', '    get riding() { return !!riding; }, rides: ridePlace, /* (task RD1) */ know: (ws: string[]) => { for (const w of ws) met.add(w); return [...met]; }, /* (task RD1: for its probe, in the copy only) */ endRide,', 'api')
P.swap('params0.', 'new URLSearchParams(location.search).', 'address')

if bad: print('rd1-wire: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
for f in (P, D, M, F, C): f.save()
