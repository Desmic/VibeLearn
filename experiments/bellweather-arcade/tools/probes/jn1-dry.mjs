// Task JN1: every joined thing built and stepped without a browser: its ghost, its making, 60 s of its deeds, the asking, the loss in
// the middle. It finds what throws, what is not a number, what never settles, and how many meshes a thing is. It shows no picture and
// plays no sound: the game itself is jn1-play.mjs.
//   node tools/probes/jn1-dry.mjs --root <build>/out
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const arg = (k, d = null) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const any = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : any, apply: () => any, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => any, width: 0, height: 0, style: {} }), addEventListener() {}, hidden: false, querySelector: () => null };
globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.location ??= { search: '' };
let eyes = null; globalThis.__vlZipLook = w => { eyes = w; };
const root = resolve(arg('root', 'out')), src = p => import(pathToFileURL(resolve(root, 'src', p)).href);
const T = await import('three'), { buildJoinPlace } = await src('city/join-place.js'), { rowReader } = await src('city/joins/read-row.js'), JN = await src('worlds/first-words-joins.js'), MP = await src('kit/merged-parts.js');
const { buildWordKind } = await src('kit/word-kind.js'), { spaceOf } = await src('kit/utter.js'), D = await src('worlds/first-words-dream-words.js'), PL = await src('worlds/first-words-play.js');
const spec = D.DREAM_WORDS, kinds = buildWordKind(spaceOf(spec.dream), PL.PLAY_KINDS, PL.PLAY_PROPS, PL.PLAY_KIND_PROPS), isThing = w => spec.lexicon[w]?.kind === 'thing', isMod = w => !!PL.PLAY_NUMBERS[w] || (!!spec.lexicon[w] && !isThing(w));
const rows = rowReader(JN.JOIN_TABLE, { spec, known: new Set(Object.keys(spec.lexicon)), kinds, archetypeKind: PL.PLAY_ARCHETYPE_KIND, movesKind: PL.PLAY_MOVES_KIND, isMod, isThing, isAct: w => !!PL.PLAY_ACTS[w] });
const MOVES = { running: 'run', raised: 'lift', clapping: 'clap', ringing: 'ring' }, piece = w => MOVES[w] ? { word: w, kind: 'moment', adds: { motion: MOVES[w], props: { run: { alive: .6 }, lift: { floats: .7, tall: .6 }, clap: { rings: .6 }, ring: { rings: 1 } }[MOVES[w]] } } : { word: w, kind: 'word' };
const PLAIN = { scale: 1, colour: null, count: 1, glow: 0, float: false, long: false, tiny: false }, errors = [];

function stage(row, at, till) {
  const log = { barks: [], solved: [], rides: 0, unmade: 0 }, things = []; let ids = 0, clock = 0, phase = at ? 'words' : 'all', riding = null; const zip = new T.Vector3(...(at ?? [0, 0, 4])), R = new T.Group(), cam = new T.PerspectiveCamera(); cam.position.set(zip.x, 2.4, zip.z + 6); cam.updateMatrixWorld();
  const modeOf = t => (t.props.flies ?? 0) >= .5 ? 'hover' : (t.props.floats ?? 0) >= .5 ? 'float' : t.kind === 'follows' ? 'follow' : 'ground';
  const measure = o => { o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o); return b.isEmpty() ? { r: .4, lo: 0, hi: .8, cx: 0 } : { r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2, lo: b.min.y, hi: b.max.y, cx: 0 }; };
  const leaf = new T.Group(), door = new T.Group(); door.userData.leaf = leaf; door.add(leaf);
  const problems = PL.PLAY_PROBLEMS.map(p => ({ p, solved: false, vis: null, how: '' })); { const n = problems.findIndex(x => x.p.id === till); problems.forEach((x, i) => { x.solved = i < n; }); }
  const h = { root: R, camera: () => cam, zip: () => zip, zipYaw: () => 0, ground: () => 0, walkable: (x, z) => Math.hypot(x, z) < 40, phase: () => phase, busy: () => false, riding: () => !!riding, things: () => things, free: t => riding !== t,
    body: w => { const p = JN.JOIN_STANDINS[w], k = rows.made(w); const o = p ? MP.mergeParts(p, {}) : new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial()); return { obj: o, creature: null, radius: .8, height: 1.2, kind: k.kind, props: k.props, base: 1 }; },
    addThing: (word, kind, props, facts, painted, label) => { const t = { id: ids++, word, kind, props, facts, members: [], painted, t: 0, gone: false, label }; things.push(t); return t; },
    member: (t, obj, creature, p, size, base, yaw = 0, drop = 0, own) => { const holder = new T.Group(), inner = new T.Group(); inner.add(obj); holder.add(inner); holder.position.copy(p); holder.rotation.y = yaw; holder.scale.setScalar(base); R.add(holder); const m = { holder, inner, creature, base, grow: { from: .02, to: base, t: 0, dur: .7 }, s: own ?? measure(obj), place: null, body: { mode: modeOf(t), home: p.clone(), vel: new T.Vector3(), phase: 1, speed: 0, props: t.props, frozen: false, squashed: 0, landed: false, radius: size.radius, height: size.height } }; t.members.push(m); return m; },
    measure, spot: () => zip.clone().add(new T.Vector3(1, 0, -1.6)), sideOn: () => 0, placed: () => false, placeAsk: () => null, placeFor: () => null, settleAt() {}, takeUp() {}, makeWay() {}, made: () => { log.made = true; },
    unmake: t => { t.gone = true; log.unmade++; for (const m of t.members) m.holder.removeFromParent(); }, modeOf, actOn: (t, a) => { log.act = a; }, startRide: (t, path) => { log.rides++; riding = t; const p = path ? path(.5) : zip; if (![p.x, p.y, p.z].every(Number.isFinite)) errors.push(row + ': the ride goes nowhere'); setTimeout(() => {}, 0); ride = 2; }, compile() {}, bark: s => { if (s) log.barks.push(s); }, burst() {},
    world: { blow() {}, remove() {}, bodies: [] }, loose: any, blocks: { blocks: [], lay() {} }, problems: () => problems, open: P => Math.hypot(P.p.at[0] - zip.x, P.p.at[2] - zip.z) < P.p.reach + 1, door: () => door, solve: (P, how, t, line) => { const own = J.at(t, P.p.id, P.p.answers); P.solved = true; log.solved.push(`${P.p.id}:${own?.how ?? how}${own?.line ?? line ? ' “' + (own?.line ?? line) + '”' : ''}`); }, far: () => new T.Vector3(...PL.PLAY_GAP_FAR) };
  let ride = 0; const J = buildJoinPlace(h);
  return { h, J, log, things, R, scene: () => { phase = 'lost'; },   // (the wiring says `lost` from the moment the Warden's scene begins)
    lose: () => { phase = 'lost'; const newest = things.filter(t => !t.gone).at(-1); for (const m of newest?.members ?? []) { m.body.frozen = true; m.grow = null; } },   // (as play-loss.ts does it: only the newest is frozen, the others fall to letters a little later) step: dt => { clock += dt; for (const t of things) t.t += dt; if (ride > 0 && (ride -= dt) <= 0) riding = null; J.tick(dt); }, zip };
}
const meshes = o => { let n = 0, copies = 0; o.traverse(x => { if (x.isMesh) { n++; if (x.isInstancedMesh) copies += x.count; } }); return { n, copies }; };
const bad = o => { let b = false; o.traverse(x => { for (const v of [x.position, x.scale, x.rotation]) if (![v.x, v.y, v.z].every(Number.isFinite)) b = true; }); return b; };
const still = m => JSON.stringify([m.holder.position.toArray(), m.holder.scale.x, m.inner.position.toArray(), m.inner.rotation.toArray().slice(0, 3), m.inner.scale.x, m.body.squashed, m.body.mode].map(x => Array.isArray(x) ? x.map(v => +v.toFixed(3)) : x));
/** right after a deed is cut off: nothing of his shrunk, leaning, hidden or taken apart, and his eyes let go */
function left(name, S, t) {
  if (eyes) errors.push(name + ': his eyes are still held'); eyes = null;
  for (const o of S.things) { if (o.gone) continue; for (const m of o.members) { const w = `${name}: ${o === t ? 'it' : o.word}`;
    if (Math.abs(m.inner.scale.y - 1) > .02 || Math.abs(m.inner.scale.x - 1) > .02) errors.push(`${w} is left at ${m.inner.scale.x.toFixed(2)} by ${m.inner.scale.y.toFixed(2)} of its size`);
    if (Math.abs(m.inner.rotation.z) > .02 && t.word !== 'comet') errors.push(`${w} is left leaning ${m.inner.rotation.z.toFixed(2)}`);
    if (o !== t && m.holder.scale.x < m.base * .9) errors.push(`${w} is left shrunk to ${m.holder.scale.x.toFixed(2)}`); } }
  if (t.word === 'telephone' && !t.members[0].inner.getObjectByName('receiver')) errors.push(name + ': the receiver is off the telephone');
}
function play(words, at, { secs = 60, lose = 0, near = false, till = '', gone = false, older = false, grave = false } = {}) {
  const name = words.join(' + ') + (lose ? ` (the loss at ${lose} s)` : ''), S = stage(name, at, till), row = words.map(piece), r = rows.joinOf(row); if (!r) return null; const out = { name };
  try {
    if (r.how !== 'alone') { const g = S.J.ghost(r, PLAIN, []); out.ghost = meshes(g.obj).n; if (bad(g.obj)) errors.push(name + ': its ghost is not a number'); }
    // a word that stands apart: the tallest thing there, close by, and light enough to be taken for a small one
    let apart = null; if (grave) { const g = S.h.addThing('illness', 'still', {}, { tiny: 1 }, false, 'illness'), b = S.h.body('tree'); g.natures = ['still']; S.h.member(g, b.obj, null, S.zip.clone().add(new T.Vector3(.3, 0, -3.2)), b, 1); g.t = 9; g.members[0].s.hi = 5; apart = { g, m: g.members[0], was: '' }; apart.was = still(apart.m); }
    // two plain things of his stand there already
    for (const w of ['tree', 'bird']) { const b = S.h.body(w), t = S.h.addThing(w, b.kind, b.props, {}, true, w); S.h.member(t, b.obj, null, S.zip.clone().add(new T.Vector3(w === 'tree' ? -3 : 3, 0, -3)), b, 1); t.t = 9; }
    let t; if (r.how === 'alone') { const b = S.h.body(r.word); t = S.h.addThing(r.word, b.kind, b.props, {}, true, r.word); S.h.member(t, b.obj, null, S.h.spot(1), b, 1); S.J.others(r, t); } else t = S.J.make(r, PLAIN, []);
    if (older) { const b = S.h.body('kite'), n = S.h.addThing('kite', b.kind, b.props, {}, true, 'kite'); S.h.member(n, b.obj, null, S.zip.clone().add(new T.Vector3(2, 0, 1)), b, 1); n.t = 9; }
    let asked = -1, at0 = 0; S.J.ask(t, () => { asked = at0; }); out.meshes = meshes(t.members[0].inner); out.motion = S.J.motionOf(r) ?? '';
    for (let k = 0; k < secs * 30; k++) { at0 = k / 30; if (lose && Math.abs(at0 - lose) < .02) { if (older) S.scene(); else S.lose(); S.step(1 / 30); left(name, S, t); } if (near && t.members[0]) S.zip.lerp(t.members[0].holder.position, .02).setY(0); S.step(1 / 30); if (k % 30 === 0 && bad(S.R)) { errors.push(`${name}: not a number at ${at0.toFixed(0)} s`); break; } }
    if (apart) { if (apart.g.gone || still(apart.m) !== apart.was) errors.push(`${name}: the word that stands apart was touched: ${apart.g.gone ? 'gone' : still(apart.m)}`); S.h.unmake(apart.g); }
    if (gone) { S.h.unmake(t); S.step(1 / 30); left(name + ' (unmade)', S, t); } if (lose || gone) { for (let k = 0; k < 150; k++) S.step(1 / 30); const own = new Set(S.things.flatMap(x => x.members.map(m => m.holder))), left = S.R.children.filter(c => !own.has(c)).length; if (left) errors.push(`${name}${gone ? ' (unmade)' : ''}: ${left} things of its own are left in the world`); }
    if (asked < 0 && !lose && secs > 12 && !S.log.solved.length) errors.push(name + ': its places are never asked'); const s = S.J.state.find(x => x.called === r.called); out.asked = asked.toFixed(1); out.left = s?.deeds.join(','); Object.assign(out, S.log); out.members = t.members.length; out.has = Object.entries(S.J.asks(t) ?? {}).filter(([, v]) => v >= .5).map(([k]) => k).join(' ');
  } catch (e) { errors.push(`${name}: ${e.stack.split('\n').slice(0, 4).join(' | ')}`); }
  return out;
}
const show = o => { if (o) console.log(`${o.name.padEnd(30)} meshes ${o.meshes?.n}${o.meshes?.copies ? ` (${o.meshes.copies} copies)` : ''}, ghost ${o.ghost ?? '-'}; asked at ${o.asked} s; of it ${o.members}; rides ${o.rides}, unmade ${o.unmade}, act ${o.act ?? '-'}${o.solved?.length ? '; ' + o.solved.join(', ') : ''}; says ${o.barks?.map(b => `“${b}”`).join(' ') || 'nothing'}${o.left ? '; still doing ' + o.left : ''}`); };
console.log('── every listed thing, 60 s, he walks up to it'); for (const j of JN.JOIN_TABLE.joins) show(play(j.row, null, { near: true }));
console.log('── at the places'); for (const [w, id] of [[['star', 'dark'], 'dark'], [['kite', 'star'], 'dark'], [['kite', 'star'], 'door'], [['star', 'dark'], 'door'], [['kite', 'star'], 'gap'], [['tree', 'bell'], 'gap'], [['bird', 'star'], 'door']]) { const p = PL.PLAY_PROBLEMS.find(x => x.id === id); if (!p) { errors.push('no place called ' + id); continue; } const o = play(w, [p.at[0], 0, p.at[2] + 1.6], { till: id }); if (o) { o.name += ' @' + id; show(o); } }
console.log('── moments after a thing'); for (const m of Object.keys(MOVES)) show(play(['bell', m], null, { secs: 12 }));
// (R47: Zip near it and away from it; it the newest, so frozen, or an older one, so only stopped; many moments, so that every act is cut in the middle)
let cuts = 0; for (const j of JN.JOIN_TABLE.joins) for (const near of [false, true]) for (const older of [false, true]) for (let at = .3; at < 12; at += .7) { play(j.row, null, { secs: at + .5, lose: at, near, older }); cuts++; }
for (const j of JN.JOIN_TABLE.joins) for (const near of [false, true]) for (let secs = .5; secs < 15; secs += .7) { play(j.row, null, { secs, near, gone: true }); cuts++; }
for (const j of JN.JOIN_TABLE.joins) play(j.row, null, { secs: 45, near: true, grave: true });
console.log(`── ${cuts} cut in the middle; ${JN.JOIN_TABLE.joins.length} for 45 s beside a word that stands apart`);
const ws = Object.keys(JN.JOIN_STANDINS); let pairs = 0, most = 0, which = ''; for (const a of ws) for (const b of ws) { const o = play([a, b], null, { secs: 2 }); if (!o) continue; pairs++; if (o.meshes?.n > most) { most = o.meshes.n; which = o.name; } } console.log(`── all ${pairs} pairs of what has a plain shape, 2 s each: at most ${most} meshes (${which})`);
console.log(errors.length ? `ERRORS (${errors.length})\n` + [...new Set(errors)].slice(0, 40).join('\n') : 'nothing threw, everything stayed a number, and every place was asked'); process.exit(errors.length ? 1 : 0);
