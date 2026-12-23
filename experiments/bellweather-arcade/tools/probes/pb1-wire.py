# Task PB1: the way out's answers and the gap's edge, wired into a BUILD COPY's source only (never the checkout).  python pb1-wire.py <copy>/src
# Run after jn1-wire.py (the pairs are asked by the places too). Each change finds its text once, or the script stops and says which is gone.
import sys, pathlib, difflib
src = pathlib.Path(sys.argv[1]).resolve()
if '_scratch_review' not in str(src): sys.exit('pb1-wire: this is not a build copy: ' + str(src))
def marked(was, now):
    A, B = was.split('\n'), now.split('\n')
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag != 'equal':
            for j in range(j1, j2):
                if B[j].strip() and 'task PB1' not in B[j]: cr = B[j].endswith('\r'); B[j] = B[j].rstrip('\r') + '   // (task PB1)' + ('\r' if cr else '')
    return '\n'.join(B)
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; b0 = b
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'pb1-wire: {name}: found {n} times, wanted 1: {old[:120]}')
        b = b.replace(old, new.replace('\n', nl))
    b = marked(b0, b); p.write_bytes(b.encode('utf-8')); print('pb1-wire: wired', name, len(pairs))
edit('city/play.ts', [
  ("import { buildTrap } from './trap-place';", "import { buildWayOut } from './way-out'; import { buildGapEdge } from './gap-edge';   // (task PB1)\nimport { buildTrap } from './trap-place';"),
  # BP1-D2: made face to face with the dark, a thing stood inside it
  ("    return new T.Vector3(z.x + fx0 * d, g(), z.z + fz0 * d);\n  }", "    for (const [k, s] of [[0, 1.4], [0, -1.4], [-.25, 1.5], [-.25, -1.5], [-.8, 1], [-.8, -1]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (o.walkable(x, zz)) return new T.Vector3(x, g(), zz); }   // (task PB1, BP1-D2) what is before him is shut: beside him\n    return new T.Vector3(z.x + fx0 * d, g(), z.z + fz0 * d);\n  }"),
  ("      if (ans) { solve(P, ans.how, t, ans.line); return; }\n", "      if (ans) { if (way.fresh(P.p.id, ans.how, t)) solve(P, ans.how, t, ans.line); return; }   // (task PB1) what has opened a place already is answered by half\n"),
  ("meets(asks(t), a.when, t.facts)); if (no) { later(1.2,", "meets(asks(t), a.when, t.facts)); if (way.wrong(P.p.id, t, no?.line ?? null)) return; /* (task PB1) the place answers it */ if (no) { later(1.2,"),
  ("meets(asks(t), a.when, t.facts)); if (ans) { solve(P, ans.how, t, ans.line); return true; } }", "meets(asks(t), a.when, t.facts)); if (ans && way.fresh(P.p.id, ans.how, t)) /* (task PB1) */ { solve(P, ans.how, t, ans.line); return true; } }"),
  ("if (ans) solve(P, ans.how, t, ans.line); return; }", "if (ans) { if (way.fresh(P.p.id, ans.how, t)) solve(P, ans.how, t, ans.line); else way.ringsAgain(P.p.id); } /* (task PB1) */ return; }"),
  ("    P.solved = true; P.how = how; solvedCount++; solvedAt = clock;", "    way.solved(P.p.id, how, t);   // (task PB1)\n    P.solved = true; P.how = how; solvedCount++; solvedAt = clock;"),
  # PL1-D2: from the side of the door he went through its post
  ("    const from = o.zip().clone(), m = t.members[0];\n    if (how === 'span') {", "    const from = o.zip().clone(), m = t.members[0], inDoor = new T.Vector3(far.x, g(), -10.95), lead = from.z > inDoor.z + .1 ? from.distanceTo(inDoor) : 0, start = lead ? inDoor : from, lip = new T.Vector3(far.x, g(), -11.55);   // (task PB1, PL1-D2) by the middle of the doorway, whichever side he sets out from\n    if (how === 'span') {"),
  ("m.body.mode = 'owned'; const mid = from.clone().lerp(far, .5);", "m.body.mode = 'owned'; const mid = lip.clone().lerp(far, .5); /* (task PB1) */"),
  ("m.holder.rotation.y = Math.atan2(-(far.x - from.x), -(far.z - from.z)) + Math.PI / 2;", "m.holder.rotation.y = Math.PI / 2; /* (task PB1) */"),
  ("const len = from.distanceTo(far), box", "const len = lip.distanceTo(far), box"),
  ("startRide(t, k => { const p = from.clone().lerp(far, k * k * (3 - 2 * k)); p.y = g() + (how === 'span' ? 0 : Math.sin(k * Math.PI) * 2.2); return p; }, 3.4,", "startRide(t, k => { const all = lead + start.distanceTo(far), s = k * k * (3 - 2 * k) * all, a = lead ? Math.min(1, s / lead) : 1, b = Math.max(0, s - lead) / (all - lead), p = a < 1 ? from.clone().lerp(start, a) : start.clone().lerp(far, b); p.y = g() + (how === 'span' ? 0 : Math.sin(b * Math.PI) * 2.2); return p; }, 3.4 + lead * .25,"),
  ("const path = [o.zip().clone(), ...places", "const path = [o.zip().clone(), ...(o.zip().z > -10.85 ? [new T.Vector3(far.x, g(), -10.95)] : []) /* (task PB1, PL1-D2) */, ...places"),
  ("P.solved = true; P.how = 'stones'; solvedCount++;", "P.solved = true; P.how = 'stones'; solvedCount++; way.solved('gap', 'stones', null); /* (task PB1) */"),
  ("    if (!framedLetters && phase === 'lost' && bs.length) {", "    if (phase === 'words') lettersAt(bs);   // (task PB1)\n    if (!framedLetters && phase === 'lost' && bs.length) {"),
  ("if (P.stopSaid < 0) bark(PLAY_LINES[P.p.stop], 2.6);", "if (P.stopSaid < 0) { bark(PLAY_LINES[P.p.stop], 2.6); if (P.p.id === 'dark') way.called(); /* (task PB1) */ }"),
  ("heldShut = false; for (const t of things) leftIn.add(t); }", "heldShut = false; for (const t of struck) way.used('shell', t); /* (task PB1) what opened the shell is known now */ for (const t of things) leftIn.add(t); }"),
  ("tickProblems(dt); tickFan(dt);", "tickProblems(dt); way.tick(dt); edge.tick(dt); /* (task PB1) */ tickFan(dt);"),
  ("crowd.tick(o.camera as T.PerspectiveCamera, Math.min(.1, glideDt)); glideDt = 0; return held || moved;", "crowd.tick(o.camera as T.PerspectiveCamera, Math.min(.1, glideDt)); glideDt = 0; const over = !held && !moved && edge.frame(o.camera as T.PerspectiveCamera); /* (task PB1) */ return held || moved || over;"),
  ("  shutIn = () => trap.shut;\n", """  shutIn = () => trap.shut;
  // (task PB1) the way out: what the dark, the door and the gap do about a wrong word, a wait and a wander; the end of the ground
  const someone = (at: T.Vector3) => { let best: T.Vector3 | null = null, bd = 11; for (const f of (folkAll ?? []).filter(shown)) { const p = new T.Vector3().setFromMatrixPosition(f.matrixWorld), d = Math.hypot(p.x - at.x, p.z - at.z); if (d < bd && Math.abs(p.y - g()) < 2) { bd = d; best = p; } } return best; };
  function lettersAt(bs: Block[]) { way.letters(bs); }
  const isOpen = (id: string) => !!problems.find(x => x.p.id === id)?.solved;
  const edge = buildGapEdge({ root, tier: o.tier, ground: g, zip: o.zip, open: () => phase === 'words' && isOpen('door') && !isOpen('gap') && !o.line.isOpen && !way.tugging, busy: () => !!crossing || !!riding || !!hop || !!detail || hushed || inwardPlace.open || (window as any).__vlRun?.phase === 'scene' });
  const way = buildWayOut({ root, camera: o.camera, tier: o.tier, ground: g, zip: o.zip, walkable: o.walkable, pair: t => joinPlace.is(t as Thing), solid: o.solid, problems: () => problems, dark: () => darkMat, door: () => door, modeOf: t => modeOf(t as Thing), unmake: t => unmake(t as Thing, false),
    say: (s, secs) => bark(s, secs), person: (who, at, line, secs) => { if (who !== 'Gardener') { const p = who === 'Dark' || who === 'Far side' ? at : someone(at) ?? at; o.guide.anchor(who, () => p.clone().setY(p.y < g() + .5 ? g() + 1.9 : p.y)); } o.guide.bark(who, line, secs); },
    hear, free: () => phase === 'words' && !shutIn() && !heldShut && !riding && !hop && !hushed && !inwardPlace.open, talking: () => !!(o.guide.barking || o.guide.speakingAt().length), shake: k => { doorShake = Math.max(doorShake, k); }, ride: (p, yaw) => o.ride(p, yaw), stir: k => edge.stir(k),
    gardener: () => { const S = sources.find(x => x.s.id === 'gardener'); return S ? { met: S.done, at: personNear(S.at) ?? S.at } : null; } });
"""),
  # test starts: ?pf3=dark | door | gap: at that place, what comes before it done, the bell used on the shell; &met=star,egg: words he holds
  ("  if (params.get('pf3') === 'gap') later(1.5, () => { lose(); pageState = 'read'; groundPage?.removeFromParent(); met.add('kite'); phase = 'words';\n", "  const startAt = ['dark', 'door', 'gap'].indexOf(params.get('pf3') ?? '');   // (task PB1)\n  if (startAt >= 0) later(1.5, () => { lose(); pageState = 'read'; groundPage?.removeFromParent(); met.add('kite'); phase = 'words'; way.used('shell', { word: 'bell', facts: {}, members: [1] }); for (const w of (params.get('met') ?? '').split(',').filter(Boolean)) met.add(w);   // (task PB1)\n"),
  ("for (const P of problems) if (P.p.id !== 'gap') { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } doorOpen = 1; o.ride(new T.Vector3(2.5, g(), -10.6), 0);", "for (const [i, P] of problems.entries()) if (i < startAt) { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } if (startAt === 2) doorOpen = 1; o.ride(new T.Vector3(startAt ? 2.5 : 1.7, g(), [-2.4, -9.5, -10.6][startAt]), 0); /* (task PB1) */"),
  ("    say, lose, loosePage, kindOf:", "    /** (task PB1) */ way, edge, rowOf: (ws: string[]) => makeRow(ws.map(word => ({ word, kind: 'thing' }))), unmakeAll() { for (const t of things) if (!t.gone) unmake(t, false); },\n    say, lose, loosePage, kindOf:"),
])
edit('worlds/first-words-play.ts', [
  ("  { id: 'gardener', kind: 'voice',", "  { id: 'star-bud-2', kind: 'touch', at: [3.3, 4.1], words: ['star'], reach: 1.3, look: 'bud' },   // (task PB1: STAR_BY_GARDENER)\n  { id: 'gardener', kind: 'voice',"),
])
# the rail stands open at the gap (WL1's, asked for): its solid, the drawn balustrade and the court kit's rail together
edit('facade.ts', [
  ("blockers.push({minX:-3,maxX:9,minZ:-12,maxZ:-11.72});", "blockers.push({minX:-3,maxX:1.2,minZ:-12,maxZ:-11.72},{minX:3.8,maxX:9,minZ:-12,maxZ:-11.72});/* (task PB1) */"),
  ("[{from:[-3,-11.86],to:[8.72,-11.86]},", "[{from:[-3,-11.86],to:[1.2,-11.86]},{from:[3.8,-11.86],to:[8.72,-11.86]},/* (task PB1) */"),
])
edit('worlds/first-words-court-kit.ts', [
  ("  { piece: 'rail', end: 'rail_end', from: [-3, -11.86], to: [8.72, -11.86], y: .235, bay: 1.5 },", "  { piece: 'rail', end: 'rail_end', from: [-3, -11.86], to: [1.2, -11.86], y: .235, bay: 1.4 }, { piece: 'rail', end: 'rail_end', from: [3.8, -11.86], to: [8.72, -11.86], y: .235, bay: 1.6 },"),
])
