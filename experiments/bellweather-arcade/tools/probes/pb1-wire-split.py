"""(task PB1) the way out's lines for the play AFTER THE SPLIT (task SP1), into a BUILD COPY only (never the checkout).
python pb1-wire-split.py <copy>/src [--check]
  Runs third: jn1-wire-split.py, rd1-split-wire.py, then this (JOIN-LIST C2, C4: RD1 goes in before PB1; the rail is PB1's).
  Every place is found by its own text, once, before anything is written; if one is gone it says which, and writes nothing. --check never writes.
Its own three files (city/way-out.ts, city/gap-edge.ts, city/gap-way.ts) and worlds/first-words-way-out.ts are in the checkout already.
One switch for the hop that plays itself: WAY_OUT.gap.hop in worlds/first-words-way-out.ts (?hop=0 on the address)."""
import sys, difflib
R = sys.argv[1].replace('\\', '/'); CHECK = '--check' in sys.argv
if '_scratch_review' not in R: sys.exit('pb1-wire-split: this is not a build copy: ' + R)
bad = []


class File:
    def __init__(s, f):
        s.f = f; s.p = f'{R}/{f}'
        try: raw = open(s.p, encoding='utf8', newline='').read()
        except FileNotFoundError: bad.append(f'{f}: the file is not there'); raw = ''
        s.crlf = '\r\n' in raw; s.t = s.t0 = raw.replace('\r\n', '\n')
    def swap(s, old, new, what, n=1):
        c = s.t.count(old)
        if c != n: bad.append(f'{s.f}: "{what}": its text is there {c} times, {n} wanted: {old[:130]!r}'); return s
        s.t = s.t.replace(old, new); return s
    def either(s, olds, new, what):
        """one of these stands there (as it was, or as RD1 or WL2 put it): mine in its place"""
        got = [o for o in olds if s.t.count(o) == 1]
        if len(got) != 1: bad.append(f'{s.f}: "{what}": {len(got)} of its {len(olds)} texts are there, 1 wanted: {olds[0][:110]!r}'); return s
        return s.swap(got[0], new, what)
    def after(s, at, new, what): return s.swap(at, at + new, what)
    def before(s, at, new, what): return s.swap(at, new + at, what)
    def save(s):
        A, B = s.t0.split('\n'), s.t.split('\n')
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
            if tag != 'equal':
                for j in range(j1, j2):
                    if B[j].strip() and 'task PB1' not in B[j]: B[j] += '   // (task PB1)'
        t = '\n'.join(B); open(s.p, 'w', encoding='utf8', newline='').write(t.replace('\n', '\r\n') if s.crlf else t); print('pb1-wire-split: wired in the copy:', s.f)


CTX, CORE, PRO, RID, MAK, RES, DAT, FAC, KIT, RP = files = [File(f) for f in ('city/play-ctx.ts', 'city/play.ts', 'city/play-problems.ts', 'city/play-rides.ts', 'city/play-making.ts', 'city/play-resume.ts', 'worlds/first-words-play-problems.ts', 'facade.ts', 'worlds/first-words-court-kit.ts', 'city/ride-place.ts')]
if 'buildWayOut' in CORE.t: print('pb1-wire-split: the way out is in already'); sys.exit(0)
if '$.asks(t)' not in PRO.t: bad.append('jn1-wire-split.py has not run on this copy: it goes first')
if 'buildRidePlace' not in RID.t: bad.append('rd1-split-wire.py (rides) has not run on this copy: it goes before this')

# ── city/play-ctx.ts: two names for everybody
CTX.after("import type { PlayRows } from './play-rows';   // (task SP1)\n", "import type { WayOut } from './way-out'; import type { GapEdge } from './gap-edge';   // (task PB1)\n", 'imports')
CTX.before("/** everything, whatever file it lives in: `$.name` */\n", "/** (task PB1) what the way out does about a wrong word, a wait and a wander; the end of the ground */\nexport interface PlayWay { readonly way: WayOut; readonly edge: GapEdge }\n\n", 'the type')
CTX.swap("PlayResume, PlayRows {}", "PlayResume, PlayRows, PlayWay {}", 'everything')

# ── city/play.ts: built, ticked, its lens, its slots
CORE.after("import type { Member, Phase, PlayCore, PlayCtx, Thing } from './play-ctx';   // (task SP1)\n", "import type { PlayWay } from './play-ctx'; import { buildWayOut } from './way-out'; import { buildGapEdge } from './gap-edge';   // (task PB1)\n", 'imports')
CORE.after("  expose<PlayShell>($, buildShell($));   // (task SP1) city/play-loss.ts\n", """  // (task PB1) the way out: what the dark, the door and the gap do about a wrong word, a wait and a wander; the end of the ground
  const someone = (at: T.Vector3) => { let best: T.Vector3 | null = null, bd = 11; for (const f of (folkAll ?? []).filter(shown)) { const p = new T.Vector3().setFromMatrixPosition(f.matrixWorld), d = Math.hypot(p.x - at.x, p.z - at.z); if (d < bd && Math.abs(p.y - g()) < 2) { bd = d; best = p; } } return best; };
  const isOpen = (id: string) => !!$.problems.find(x => x.p.id === id)?.solved;
  const edge = buildGapEdge({ root, tier: o.tier, ground: g, zip: o.zip, open: () => phase === 'words' && isOpen('door') && !isOpen('gap') && !o.line.isOpen && !way.tugging, busy: () => !!$.crossing || !!$.riding || !!$.hop || !!detail || hushed || $.inwardPlace.open || (window as any).__vlRun?.phase === 'scene' });
  const way = buildWayOut({ root, camera: o.camera, tier: o.tier, ground: g, zip: o.zip, walkable: o.walkable, solid: o.solid, pair: t => $.joinPlace.is(t as any), problems: () => $.problems, dark: () => $.darkMat, door: () => $.door, modeOf: t => $.modeOf(t as Thing), unmake: t => $.unmake(t as Thing, false),
    say: (s, secs) => bark(s, secs), person: (who, at, line, secs) => { if (who !== 'Gardener') { const p = who === 'Dark' || who === 'Far side' ? at : someone(at) ?? at; o.guide.anchor(who, () => p.clone().setY(p.y < g() + .5 ? g() + 1.9 : p.y)); } o.guide.bark(who, line, secs); },
    hear: $.hear, free: () => phase === 'words' && !shutIn() && !$.heldShut && !$.riding && !$.hop && !hushed && !$.inwardPlace.open, talking: () => !!(o.guide.barking || o.guide.speakingAt().length), shake: k => $.shakeDoor(k), ride: (p, yaw) => o.ride(p, yaw), stir: k => edge.stir(k),
    gardener: () => { const S = $.sources.find(x => x.s.id === 'gardener'); return S ? { met: S.done, at: $.personNear(S.at) ?? S.at } : null; } });
  expose<PlayWay>($, { way, edge });
""", 'built')
CORE.swap("    if (!framedLetters && phase === 'lost' && bs.length) {", "    if (phase === 'words') $.way.letters(bs);   // (task PB1)\n    if (!framedLetters && phase === 'lost' && bs.length) {", 'the letters of a word he lacks')
CORE.swap("$.heldShut = false; for (const t of things) $.leftIn.add(t); }", "$.heldShut = false; for (const t of $.struck) $.way.used('shell', t); /* (task PB1) what opened the shell is known now */ for (const t of things) $.leftIn.add(t); }", 'the shell opens')
CORE.swap("$.tickProblems(dt); $.tickFan(dt);", "$.tickProblems(dt); $.way.tick(dt); $.edge.tick(dt); $.gapWay.tick(); /* (task PB1) */ $.tickFan(dt);", 'tick')
CORE.swap("crowd.tick(o.camera as T.PerspectiveCamera, Math.min(.1, glideDt)); glideDt = 0; return held || moved;", "crowd.tick(o.camera as T.PerspectiveCamera, Math.min(.1, glideDt)); glideDt = 0; const overEdge = !held && !moved && $.edge.frame(o.camera as T.PerspectiveCamera); /* (task PB1) */ return held || moved || overEdge;", 'the lens at the edge')
CORE.swap("    say: $.say, lose: $.lose, loosePage: $.loosePage, kindOf:", "    /** (task PB1) */ way, edge, get gapWay() { return $.gapWay; }, rowOf: (ws: string[]) => $.makeRow(ws.map(word => ({ word, kind: 'thing' }))), unmakeAll() { for (const t of [...things]) if (!t.gone) $.unmake(t, false); },\n    say: $.say, lose: $.lose, loosePage: $.loosePage, kindOf:", 'api')

# ── city/play-problems.ts: asked first, answered by the place, told when it opens
PRO.swap("  heldShut: boolean;\n}\n", "  heldShut: boolean;\n  /** (task PB1) the dark's smoke; somebody by a spot; the door is knocked on */\n  readonly darkMat: T.ShaderMaterial | null; readonly personNear: (at: T.Vector3) => T.Vector3 | null; readonly shakeDoor: (k: number) => void;   // (task PB1)\n}\n", 'the types')
PRO.swap("    flare, tickFlares, topOf, get heldShut()", "    get darkMat() { return darkMat; }, personNear, shakeDoor: k => { doorShake = Math.max(doorShake, k); },   // (task PB1)\n    flare, tickFlares, topOf, get heldShut()", 'given')
PRO.swap("&& $.ridePlace.weak(t as any)) {", "&& $.ridePlace.weak(t as any) && $.way.fresh(P.p.id, ans.how, t) /* (task PB1) */) {", "RD1's weak span")
PRO.swap("      if (ans) { solve(P, ans.how, t, ans.line); return; }\n", "      if (ans) { if ($.way.fresh(P.p.id, ans.how, t)) solve(P, ans.how, t, ans.line); return; }   // (task PB1) what has opened a place already is answered by half\n", 'a right answer')
PRO.swap("meets($.asks(t), a.when, t.facts)); if (no) { $.later(1.2,", "meets($.asks(t), a.when, t.facts)); if ($.way.wrong(P.p.id, t, no?.line ?? null)) return; /* (task PB1) the place answers it */ if (no) { $.later(1.2,", 'a wrong answer')
PRO.swap("meets($.asks(t), a.when, t.facts)); if (ans) { solve(P, ans.how, t, ans.line); return true; } }", "meets($.asks(t), a.when, t.facts)); if (ans && $.way.fresh(P.p.id, ans.how, t)) /* (task PB1) */ { solve(P, ans.how, t, ans.line); return true; } }", 'a light that shines')
PRO.swap("if (ans) solve(P, ans.how, t, ans.line); return; }", "if (ans) { if ($.way.fresh(P.p.id, ans.how, t)) solve(P, ans.how, t, ans.line); else $.way.ringsAgain(P.p.id); } /* (task PB1) */ return; }", 'a bell that rings')
PRO.swap("    P.solved = true; P.how = how; solvedCount++; solvedAt = $.clock;", "    $.way.solved(P.p.id, how, t);   // (task PB1)\n    P.solved = true; P.how = how; solvedCount++; solvedAt = $.clock;", 'solved')
PRO.swap("if (P.stopSaid < 0) $.bark(PLAY_LINES[P.p.stop], 2.6);", "if (P.stopSaid < 0) { $.bark(PLAY_LINES[P.p.stop], 2.6); if (P.p.id === 'dark') $.way.called(); /* (task PB1) */ }", 'he calls into the dark')

# ── city/play-rides.ts: over the gap (RD1's file: these come after its own)
RID.after("import type { Member, PlayCtx, Problem, Thing } from './play-ctx';   // (task SP1)\n", "import { dropWalkRegions } from '../facade'; import { buildGapWay } from './gap-way';   // (task PB1)\n", 'imports')
RID.swap("  standY: number | null;\n", "  standY: number | null;\n  /** (task PB1) the way over a solved gap: his to walk or to leap, and he arrives once (city/gap-way.ts) */\n  readonly gapWay: ReturnType<typeof buildGapWay>;\n", 'the types')
RID.swap("$.crossed(); $.api.onCrossed?.();", "gapWay.arrive(); /* (task PB1) */", 'he is over', 4)
RID.after("  const o = $.o;   // (task SP1)\n", """  // (task PB1) however he comes over, once
  const gapWay = buildGapWay({ zip: o.zip, ground: $.g, add: addWalkRegion, drop: dropWalkRegions, solved: () => !!$.problems.find(x => x.p.id === 'gap')?.solved, carried: () => !!riding || !!hop, after: () => $.inwardPlace.active, door: () => !!$.door, over: () => { $.crossed(); $.api.onCrossed?.(); } });
""", 'the way over')
RID.swap("P.solved = true; P.how = 'stones'; $.solvedCount++;", "P.solved = true; P.how = 'stones'; $.solvedCount++; $.way.solved('gap', 'stones', null); /* (task PB1) */", 'stones, solved')
RID.swap("    $.later(1.2, () => { $.bark(PLAY_LINES.stones, 2.8);\n", "    if (!gapWay.hop) { gapWay.lie(bs); crossing.until = $.clock + PLAY_STONES.shot.short; $.later(1.2, () => $.bark(PLAY_LINES.stones, 2.8)); return; }   // (task PB1) his own feet, or a leap; the lens shows him the way and is his again\n    $.later(1.2, () => { $.bark(PLAY_LINES.stones, 2.8);\n", 'the hop, behind its switch')
RID.swap("const path = [o.zip().clone(), ...places", "const path = [o.zip().clone(), ...(o.zip().z > -10.85 ? [new T.Vector3(far.x, $.g(), -10.95)] : []) /* (task PB1, PL1-D2) */, ...places", 'the hop, through the doorway')
RID.swap("if (ridesOn && how === 'span') { ridePlace().layBridge(", "if (ridesOn && how === 'span') { gapWay.lie(); /* (task PB1) ground for a leap too */ ridePlace().layBridge(", "RD1's bridge")
RID.swap("floor: setExtraFloor,\n", "floor: setExtraFloor, also: gapWay.frame, /* (task PB1, PL1-D2) the door's frame is in the way of what flies */\n", "the door in RD1's room")
# (below RD1's two returns: only with ?rides=0) PL1-D2, from the side of the door he went through its post
RID.swap("    const from = o.zip().clone(), m = t.members[0];\n    if (how === 'span') {", "    const from = o.zip().clone(), m = t.members[0], inDoor = new T.Vector3(far.x, $.g(), -10.95), lead = from.z > inDoor.z + .1 ? from.distanceTo(inDoor) : 0, start = lead ? inDoor : from, lip = new T.Vector3(far.x, $.g(), -11.55);   // (task PB1, PL1-D2) by the middle of the doorway, whichever side he sets out from\n    if (how === 'span') {", 'without rides: the doorway')
RID.swap("m.body.mode = 'owned'; const mid = from.clone().lerp(far, .5);", "m.body.mode = 'owned'; const mid = lip.clone().lerp(far, .5); /* (task PB1) */", 'without rides: the span')
RID.swap("m.holder.rotation.y = Math.atan2(-(far.x - from.x), -(far.z - from.z)) + Math.PI / 2;", "m.holder.rotation.y = Math.PI / 2; /* (task PB1) */", 'without rides: its turn')
RID.swap("const len = from.distanceTo(far), box", "const len = lip.distanceTo(far), box", 'without rides: its length')
RID.swap("startRide(t, k => { const p = from.clone().lerp(far, k * k * (3 - 2 * k)); p.y = $.g() + (how === 'span' ? 0 : Math.sin(k * Math.PI) * 2.2); return p; }, 3.4,", "startRide(t, k => { const all = lead + start.distanceTo(far), s = k * k * (3 - 2 * k) * all, a = lead ? Math.min(1, s / lead) : 1, b = Math.max(0, s - lead) / (all - lead), p = a < 1 ? from.clone().lerp(start, a) : start.clone().lerp(far, b); p.y = $.g() + (how === 'span' ? 0 : Math.sin(b * Math.PI) * 2.2); return p; }, 3.4 + lead * .25,", 'without rides: the way')
RID.swap("set standY(v) { standY = v; },\n", "set standY(v) { standY = v; }, gapWay, /* (task PB1) */\n", 'given')

# ── city/ride-place.ts (RD1's): one more thing that may stand in the way
if 'also?' not in RP.t0: RP.after("  floor: (test: ((x: number, z: number) => boolean) | undefined) => void;\n", "  /** (task PB1) what has come to stand in the way since the height map was made (the door): it may raise `out` */\n  also?: (x: number, z: number, y: number, r: number, out: { floor: number; ceil: number }) => void;\n", 'the type')
if 'also?' not in RP.t0: RP.swap("at: (x, z, y, r, out) => inRoom.at(x, z, y, r, out) }", "at: (x, z, y, r, out) => { inRoom.at(x, z, y, r, out); o.also?.(x, z, y, r, out); } /* (task PB1) */ }", 'the room')

# ── city/play-making.ts: BP1-D2: made face to face with the dark, a thing stood inside it
MAK.swap("    return new T.Vector3(z.x + fx0 * d, $.g(), z.z + fz0 * d);\n  }", "    for (const [k, s] of [[0, 1.4], [0, -1.4], [-.25, 1.5], [-.25, -1.5], [-.8, 1], [-.8, -1]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (o.walkable(x, zz)) return new T.Vector3(x, $.g(), zz); }   // (task PB1, BP1-D2) what is before him is shut: beside him\n    return new T.Vector3(z.x + fx0 * d, $.g(), z.z + fz0 * d);\n  }", 'where a thing is made')

# ── city/play-resume.ts: ?pf3=dark | door | gap: at that place, what comes before it done, the bell used on the shell; &met=star,egg: words he holds
RES.swap("  if ($.params.get('pf3') === 'gap') $.later(1.5, () => { $.lose(); $.pageState = 'read'; $.groundPage?.removeFromParent(); $.met.add('kite'); $.phase = 'words';\n", "  const startAt = ['dark', 'door', 'gap'].indexOf($.params.get('pf3') ?? '');   // (task PB1)\n  if (startAt >= 0) $.later(1.5, () => { $.lose(); $.pageState = 'read'; $.groundPage?.removeFromParent(); $.met.add('kite'); $.phase = 'words'; $.way.used('shell', { word: 'bell', facts: {}, members: [1] }); for (const w of ($.params.get('met') ?? '').split(',').filter(Boolean)) $.met.add(w);   // (task PB1)\n", 'the starts')
RES.swap("for (const P of $.problems) if (P.p.id !== 'gap') { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } $.doorOpen = 1; o.ride(new T.Vector3(2.5, $.g(), -10.6), 0);", "for (const [i, P] of $.problems.entries()) if (i < startAt) { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } if (startAt === 2) $.doorOpen = 1; o.ride(new T.Vector3(startAt ? 2.5 : 1.7, $.g(), [-2.4, -9.5, -10.6][startAt]), 0); /* (task PB1) */", 'where he stands')

# ── data: a second bud by the gardener
DAT.before("  { id: 'gardener', kind: 'voice',", "  { id: 'star-bud-2', kind: 'touch', at: [3.3, 4.1], words: ['star'], reach: 1.3, look: 'bud' },   // (task PB1: STAR_BY_GARDENER)\n", 'the star by the gardener')

# ── the rail stands open at the gap: PB1 lands it (RD1 and WL2 drop theirs; whichever is there gives way to this one)
FAC.either(["blockers.push({minX:-3,maxX:9,minZ:-12,maxZ:-11.72});", "blockers.push({minX:-3,maxX:1.2,minZ:-12,maxZ:-11.72},{minX:3.8,maxX:9,minZ:-12,maxZ:-11.72});/* (task RD1) */", "blockers.push({minX:-3,maxX:1.2,minZ:-12,maxZ:-11.72},{minX:3.8,maxX:9,minZ:-12,maxZ:-11.72})/* (task WL2) */;"], "blockers.push({minX:-3,maxX:1.2,minZ:-12,maxZ:-11.72},{minX:3.8,maxX:9,minZ:-12,maxZ:-11.72});/* (task PB1) */", 'the rail: its solid')
FAC.either(["[{from:[-3,-11.86],to:[8.72,-11.86]},", "[{from:[-3,-11.86],to:[1.2,-11.86]},{from:[3.8,-11.86],to:[8.72,-11.86]},/* (task RD1) */", "[{from:[-3,-11.86],to:[1.2,-11.86]},{from:[3.8,-11.86],to:[8.72,-11.86]},{"], "[{from:[-3,-11.86],to:[1.2,-11.86]},{from:[3.8,-11.86],to:[8.72,-11.86]},/* (task PB1) */" + ("{" if "to:[8.72,-11.86]},{from:[8.86" in FAC.t and "to:[1.2,-11.86]}" in FAC.t else ""), 'the rail: drawn')
RAIL = "{ piece: 'rail', end: 'rail_end', from: [%s, -11.86], to: [%s, -11.86], y: .235, bay: %s },"
KIT.either([RAIL % ('-3', '8.72', '1.5')] + [RAIL % ('-3', '1.2', '1.5') + ' ' + RAIL % ('3.8', '8.72', '1.5') + f'   // (task {w})' for w in ('RD1', 'WL2')], RAIL % ('-3', '1.2', '1.4') + ' ' + RAIL % ('3.8', '8.72', '1.6') + '   // (task PB1)', 'the rail: the kit')
FAC.swap("export function addWalkRegion(x:number,z:number,r:number){regions.push({x,z,r})}\n", "export function addWalkRegion(x:number,z:number,r:number){const d={x,z,r};regions.push(d);return d}   // (task PB1) what it gives back can be taken away again\nexport function dropWalkRegions(gone:unknown[]){for(const d of gone){const i=regions.indexOf(d as typeof regions[number]);if(i>=0)regions.splice(i,1)}}   // (task PB1)\n", 'ground that can go again')

if bad: print('pb1-wire-split: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
if CHECK: print('pb1-wire-split: every place was found; nothing written (--check)'); sys.exit(0)
for f in files: f.save()
