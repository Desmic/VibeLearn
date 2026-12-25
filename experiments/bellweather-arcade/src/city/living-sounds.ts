// (task SD1) The listener for the small sounds: every tick it looks at his feet, his body, what he made and what carries him, and
// sounds what it sees (kit/small-sounds.ts makes it; worlds/first-words-small-sounds.ts says what and how loud). It changes nothing in the game.
//   tickLivingSounds(dt, s, materialOf)   once a tick, the title and the film included (it is silent there by itself)
//   madeSound(material, how?)             a thing has just been made (in place of sfx.made); `how` {lands, force, length} from its arrival, called as it begins; returns stop()   (task MW1)
//   bellSound(hard, at)                   he has gone into the old bell on the high stone; hard 0 ... 1   (task HP1)
//   creatureSound(who, what, at)          heron strike, look; swift pass, land, scatter; animal hop, startle; fish nibble, leap, splash
//   (nothing to call for the leap)        it listens at window.__vlLeapMoment, which src/city/leap-place.ts tells every moment: rise, glide, turned, fall, land   (task JG1)
//   personDoes(what, at)                  a person's work or body: cloth, cup, can, coat, stem
//   closeSound(id, pan)                   the close shots' breaths and laughs; false while they are not worked out yet
// A step is read from the foot's own bone, never from a timer: his clips change pace, and scenes walk him too. It sounds only if he has gone over the ground since that foot
// left it: a clip that treads on the spot is silent (supervisor, 24 Dec). What the listener decided is written
// to `__vlLivingLog` (and his feet, every tick, to `__vlLivingFeet`) when a probe has set them, whether or not the browser could sound it.
import type * as T from 'three';
import { audio, canSound, onNewSound, type Material } from '../sfx';
import { onSetting } from '../kit/settings';
import { createSmallSounds, breathe, type Arrives, type SmallSounds, type Spot } from '../kit/small-sounds';
import { laugh, type Made } from '../kit/voices';
import type { Soundscape } from '../kit/soundscape';
import { ALONE, BODY, BREATHS, CLOSE, CREATURES, FAMILIAR, FLOCK, GROUNDS, HIGH_BELL, LEVELS, LIVING_OF, LIVING_WORD, MAKINGS, WING_SIZE, type GroundName, type Living, type PersonDoes } from '../worlds/first-words-small-sounds';

import { STRIDE_SPEEDS } from '../worlds/first-words-stride';   // (task SD1, FT1)

interface Body { obj: T.Object3D; kind: string; props: Record<string, number>; radius: number; speed: number; mode: string; frozen: boolean }
interface Thing { word: string; kind: string; at: number[]; members: number; props: Record<string, number> }
interface Win {
  __vlDebug?: { zipRig?: { root: T.Object3D; bones: Record<string, T.Object3D> } | null; camera?: T.Object3D };
  __vlPlay?: { world: { bodies: Body[]; gust: number }; things: Thing[]; blocks: [string, number, number, number][]; riding: boolean; hopping: boolean; standing: number | null; regained?: boolean; inward?: { open: boolean }; seal?: { state: string } };
  __vlRun?: { phase: string; labDone?: boolean; wall?: { riding?: boolean } }; __vlFilm?: { playing: boolean }; __vlDream?: { line?: { isOpen: boolean } };
  __vlLeap?: { up: boolean; state: string; pose: { vx: number; vy: number; vz: number; bank: number } }; __vlLeapMoment?: (what: LeapMoment, hard: number) => void;   // (task SD1, JG1)
  __vlLivingLog?: object[]; __vlLivingFeet?: number[][];
}
type LeapMoment = 'rise' | 'glide' | 'turned' | 'fall' | 'land';   // (task SD1) as in kit/leap.ts
type P3 = { x: number; y: number; z: number };
type Carry = { v: number; ref: number; far: number };
const W = () => window as unknown as Win, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), rnd = (a: number, b: number) => a + Math.random() * (b - a);

let S: SmallSounds | null = null, clock = 0, hushed = 0, fx: GainNode | null = null, level = 1; onSetting('volume.effects', 1, v => { level = v; if (fx) fx.gain.value = v; });   // (task SD1, SD1-R5) one listener, whatever becomes of the context
const sounds = () => {
  if (!canSound()) return null; if (S) return S; const A = audio(); if (!A) return null;
  fx = A.ctx.createGain(); fx.gain.value = level; fx.connect(A.master); S = createSmallSounds(A.ctx, fx); return S;
};
onNewSound(() => { S = null; rideAir = glideAir = null; bellGo = null; bellAt = -9; });   // (task SD1) the sound context was replaced (sfx.ts): the next sound builds the nodes again
const said = (what: string, more: object = {}) => { const L = W().__vlLivingLog; if (L && L.length < 20000) L.push({ t: +clock.toFixed(3), what, ...more }); };

// ── breaths and laughs, worked out a piece at a time, one piece a tick, so no picture waits for them ──
const ready = new Map<string, AudioBuffer>(); let jobs: [string, Made][] | null = null;
const prepare = () => {
  if (!S) return; jobs ??= [...Object.entries(BREATHS).map(([k, b]) => [k, breathe(b)] as [string, Made]), ...Object.entries(CLOSE).map(([k, c]) => [k, c.breath ? breathe(c.breath) : laugh(c.laugh!.voice, c.laugh!.beats)] as [string, Made])];
  const j = jobs[0]; if (!j) return; const r = j[1].next(); if (r.done) { ready.set(j[0], S.buffer(r.value)); jobs.shift(); }
};
const breath = (id: string, v = 1) => { said('breath', { id }); const b = ready.get(id); if (b) sounds()?.play(b, { v: LEVELS.breath * v, echo: .5 }, rnd(.96, 1.04)); };

// ── where a thing is heard from: how near to him, and on which side of the picture ──
const zipAt = { x: 0, y: 0, z: 0 };
/** (task SD1, SD1-R3) for what is called from outside: where he is now, whether or not the tick is wired */
const here = () => { const p = W().__vlDebug?.zipRig?.root.position; if (p) { zipAt.x = p.x; zipAt.y = p.y; zipAt.z = p.z; } };
const spot = (at: P3, c: Carry, v = 1): Spot | null => {
  const d = Math.hypot(at.x - zipAt.x, (at.y - zipAt.y) * .7, at.z - zipAt.z); if (d > c.far) return null; const q = d / c.ref, edge = Math.min(1, (c.far - d) / (c.far * .25));
  let pan = 0; const e = W().__vlDebug?.camera?.matrixWorld.elements; if (e) { const x = at.x - e[12], z = at.z - e[14]; pan = .75 * (x * e[0] + z * e[2]) / Math.max(1.5, Math.hypot(x, z)); }
  return { v: c.v * v * edge * (1 - hushed) / (1 + q * q), pan, dull: d < c.ref ? undefined : Math.max(1300, 9000 / (1 + .5 * q)) };
};

// ── his feet and his body ──
interface Foot { low: number; up: number; armed: boolean; was: number; at: number; h: number; /** (task SD1) how far he had gone when it left the ground */ from: number }
const foot = (): Foot => ({ low: NaN, up: 0, armed: false, was: 0, at: -9, h: 0, from: 0 });
/** a foot that has been this far off its lowest is a step on its way (m); back within `touch` of it, or turned round within `near`, it is down. So is one that
 *  has come down most of a long way and turned: the first strides of a run bottom out about 10 cm above a walk's, and were missed (quality/sd1/feet.jpg) */
const LIFT = .045, TOUCH = .022, NEAR = .05;
let feet = [foot(), foot()], px = NaN, py = 0, pz = 0, yaw = 0, speed = 0, going = 0, still = 0, moved = false, quietFeet = 0, top = 0, falling = false, turnAt = -9, turnRest = 1, wingT = 0, windT = 2, breathAt = -99, wordAt = -99, lineWas = false, lastStep = -9, gone = 0 /* (task SD1) m over the ground */;
let alone = -1, aloneNext = 0, wasPhase = '';
const aloneK = () => alone < 0 ? 0 : alone < ALONE.secs ? 1 : 1 - (1 - ALONE.later) * Math.min(1, (alone - ALONE.secs) / ALONE.ease);
/** what he stands on, and its own pitch: every letter has one */
const ground = (): { name: GroundName; tune: number } => {
  const P = W().__vlPlay; if (!P) return { name: 'paving', tune: 1 };
  if (P.standing !== null && P.standing !== undefined) {
    let n = 0, best = 9, ch = 'a'; for (const [c, x, y, z] of P.blocks) { const d = Math.hypot(x - zipAt.x, z - zipAt.z); if (d < 1.9 && Math.abs(y - zipAt.y) < 1.2) { n++; if (d < best) { best = d; ch = c; } } }
    return { name: n >= 3 ? 'bridge' : 'letter', tune: 2 ** (((ch.charCodeAt(0) * 5) % 9 - 4) / 24) };
  }
  for (const b of P.world.bodies) if (b.kind === 'bridges' && !b.frozen && Math.hypot(b.obj.position.x - zipAt.x, b.obj.position.z - zipAt.z) < b.radius) return { name: 'wood', tune: 1 };
  return { name: 'paving', tune: 1 };
};
const his = (v: number): Spot => ({ v: v * (1 + (ALONE.lift - 1) * aloneK()), echo: .7 });

function tickHim(dt: number, inScene: boolean) {
  const w = W(), Z = w.__vlDebug?.zipRig, P = w.__vlPlay; if (!Z) return; const root = Z.root, p = root.position;
  const jump = Number.isNaN(px) || Math.hypot(p.x - px, p.z - pz) > Math.max(.9, 9 * dt) || Math.abs(p.y - py) > Math.max(1.4, 14 * dt), vx = (p.x - px) / dt, vz = (p.z - pz) / dt, vy = (p.y - py) / dt;
  zipAt.x = p.x; zipAt.y = p.y; zipAt.z = p.z; px = p.x; py = p.y; pz = p.z;
  if (jump) { feet = [foot(), foot()]; speed = going = 0; moved = falling = false; top = p.y; yaw = root.rotation.y; quietFeet = .2; return; }   // (set down somewhere else: no step from where he was)
  const air = !!w.__vlLeap?.up; if (!air) gone += Math.hypot(vx, vz) * dt;   // (task SD1)
  speed += (Math.hypot(vx, vz) - speed) * Math.min(1, dt * 12); const carried = !!P?.riding || !!w.__vlRun?.wall?.riding /* (task SD1) RD1's wall of water: not the play's ride */ || !!P?.hopping || speed > STRIDE_SPEEDS.run + 1.2 /* (task SD1, FT1) */ || !root.visible, V = inScene ? .55 : 1;
  // his turn: the scarf comes round after him
  let dy = root.rotation.y - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw = root.rotation.y; const rate = Math.abs(dy) / dt;
  if (!carried && rate > BODY.turn && clock - turnAt > turnRest) { turnAt = clock; turnRest = rnd(...BODY.turnRest); const q = clamp((rate - BODY.turn) / 6, .1, 1); said('turn', { rate: +rate.toFixed(1) }); sounds()?.cloth(2 + Math.round(q), .3 + .5 * q, { ...his(LEVELS.turn * V * (.6 + .4 * q)), pan: clamp(-dy * 4, -.25, .25) }); }
  // coming down: off a letter, out of a jump, down from what carried him
  if (carried || air || clock - leapDown < .3) { top = p.y; falling = false; } /* (task SD1, JG1: the leap tells its own landing) */ else if (vy < -1) falling = true; else if (!falling) top = Math.max(p.y, top - dt * 2);
  if (falling && vy > -.4) { falling = false; const drop = top - p.y; top = p.y; if (drop > BODY.drop) { land(drop / BODY.high, V); quietFeet = .16; } }
  // his feet
  quietFeet = Math.max(0, quietFeet - dt); const legs = [Z.bones.FootL, Z.bones.FootR];
  feet.forEach((f, i) => {
    const b = legs[i]; if (!b) return; b.updateWorldMatrix(true, false); const h = f.h = b.matrixWorld.elements[13] - root.matrixWorld.elements[13];
    if (Number.isNaN(f.low)) { f.low = f.was = h; return; } f.low = Math.min(f.low + dt * .03, h); const off = h - f.low, falls = h < f.was - 1e-4;
    if (off > LIFT) { if (!f.armed) f.from = gone; /* (task SD1) */ f.armed = true; f.up = Math.max(f.up, off); } const far = f.up > .2 && off < f.up * .4;
    if (f.armed && (off < TOUCH || (off < NEAR && !falls && f.up > LIFT * 1.6) || (far && !falls))) {
      f.armed = false; const over = gone - f.from; f.up = 0; if (!carried && !air && !falling && !quietFeet && over > BODY.ground /* (task SD1, MU1; SD1-R7) */ && clock - f.at > .16 && clock - lastStep > .07) { f.at = lastStep = clock; const g = ground(), k = clamp(speed / STRIDE_SPEEDS.run, 0, 1) /* (task SD1, FT1) */, weight = .16 + .84 * k * k;
        said('step', { foot: i ? 'R' : 'L', ground: g.name, weight: +weight.toFixed(2), speed: +speed.toFixed(2), over: +over.toFixed(2) }); sounds()?.step(GROUNDS[g.name], weight, i ? 1 : -1, { ...his(LEVELS.step * V), pan: i ? .06 : -.06 }, g.tune); }
    }
    f.was = h;
  });
  w.__vlLivingFeet?.push([+clock.toFixed(3), +feet[0].h.toFixed(4), +feet[1].h.toFixed(4), +speed.toFixed(3), +p.y.toFixed(3)]);
  // he stops: the last foot comes up beside the other, the scarf arrives after him, and after a long run he gets his breath back
  if (carried) { moved = false; going = 0; } else if (air) moved = false; /* (task SD1) in the air he does not stop */ else if (speed > BODY.walk) { going = speed > BODY.run ? going + dt : Math.max(0, going - dt * .5); if (speed > .9) moved = true; still = 0; } else if (moved && (still += dt) > .06) {
    moved = false; const g = ground(), ran = going > .5; said('stop', { ran, ground: g.name }); if (clock - lastStep > .22) sounds()?.settle(GROUNDS[g.name], his(LEVELS.settle * V * (ran ? 1 : .75)), g.tune);   // (his last foot has just been heard: not a third time)
    sounds()?.cloth(ran ? 3 : 2, ran ? .4 : .12, { ...his(LEVELS.stop * V * (ran ? 1 : .65)), t: soon(.07) });
    if (going > BODY.winded && clock - breathAt > BODY.breathRest && !inScene) { breathAt = clock; breath('winded', .9); later(1.15, () => breath('winded2', .7)); } going = 0;
  }
  // running, now and then the scarf lets go of the air; standing in a gust it does too
  if (!carried && !air && speed > BODY.run && (wingT -= dt) <= 0) { wingT = rnd(1.4, 3.2); if (alone < 0 || alone > 3) { said('scarf', { why: 'run' }); sounds()?.cloth(1, .5, his(LEVELS.wind * V)); } }
  if (!carried && (P?.world.gust ?? 0) > 0 && speed < BODY.run && (windT -= dt) <= 0) { windT = rnd(.45, 1.1); said('scarf', { why: 'gust' }); sounds()?.cloth(2, rnd(.2, .55), his(LEVELS.wind * V * rnd(.6, 1))); } else if (!(P?.world.gust ?? 0)) windT = rnd(.05, .5);
  // the breath before a word
  const open = !!w.__vlDream?.line?.isOpen; if (open && !lineWas && !inScene && !carried && clock - wordAt > BODY.wordRest && clock - breathAt > 6) { wordAt = clock; breath('word', .8); } lineWas = open;
}
const land = (hard: number, v = 1) => { const g = ground(), h = clamp(hard, 0, 1); said('land', { hard: +h.toFixed(2), ground: g.name }); sounds()?.land(GROUNDS[g.name], h, his(LEVELS.land * v), g.tune); };

// ── the leap (task SD1, JG1): src/city/leap-place.ts tells its moments; the air under his wings follows his speed while he is open ──
let glideAir: ReturnType<SmallSounds['air']> | null = null, winged = false, flutterT = 1, leapDown = -9;
function leapMoment(what: LeapMoment, hard: number) {
  const w = W(), Z = w.__vlDebug?.zipRig; if (!Z || !(clock > 0) || Number.isNaN(px)) return; here(); const V = w.__vlRun?.phase === 'scene' ? .55 : 1, pace = clamp(speed / STRIDE_SPEEDS.run, 0, 1), k = sounds();
  if (what === 'rise') { const g = ground(); winged = false; said('leap', { ground: g.name, pace: +pace.toFixed(2) }); k?.leap(GROUNDS[g.name], pace, his(LEVELS.leap * V), g.tune); }
  else if (what === 'glide') { winged = true; flutterT = rnd(...BODY.flutter); said('open'); k?.open(his(LEVELS.open * V)); }
  else if (what === 'turned') { said('turned'); k?.gust({ ...his(LEVELS.gust * V), pan: rnd(-.3, .3) }); }
  else if (what === 'fall') { if (winged) { winged = false; said('fold'); k?.fold(his(LEVELS.fold * V)); } }
  else { leapDown = clock; falling = false; top = Z.root.position.y; feet.forEach(f => { f.armed = false; f.up = 0; }); land(winged ? BODY.winged : BODY.soft + BODY.hard * hard, V); if (winged) { said('fold'); k?.fold({ ...his(LEVELS.fold * V * .7), t: soon(.09) }); } winged = false; quietFeet = .16; }
}
function tickLeap(dt: number) {
  const w = W(); w.__vlLeapMoment ??= leapMoment; const L = w.__vlLeap, open = !!L?.up && (L.state === 'glide' || L.state === 'bring');
  if (!open) { if (glideAir) { glideAir.stop(.22); glideAir = null; } if (!L?.up) winged = false; return; }
  const p = L.pose, k = clamp(Math.hypot(p.vx, p.vz) / 5, 0, 1.3), lean = Math.abs(p.bank), s = sounds(); if (s && (!glideAir || glideAir.over)) glideAir = s.air();
  glideAir?.set(LEVELS.glide * (.25 + .75 * k ** 1.3) * (1 + .35 * lean) * (.84 + .16 * Math.sin(clock * 2.9) * Math.sin(clock * .83)), 250 + 260 * k + 130 * lean + 40 * clamp(-p.vy, 0, 3), clamp(p.bank * .3, -.3, .3));
  if ((flutterT -= dt) <= 0) { flutterT = rnd(...BODY.flutter); said('flutter'); s?.cloth(1, rnd(.4, .8), { ...his(LEVELS.wind * .7), pan: rnd(-.25, .25) }); }
}
const soon = (s: number) => S ? S.out.context.currentTime + s : undefined;
let waits: { at: number; f: () => void }[] = []; const later = (s: number, f: () => void) => { waits.push({ at: clock + s, f }); };

// ── what he made ──
interface Heard { word: string; living: Living | null; size: number; n: number; used: number; gone: number; next: number; told: number }
interface Beat { b: Body; read: (() => number) | null; was: number; hi: number; lo: number; up: boolean }
let known = new Map<object, Heard>(), beats = new WeakMap<Body, Beat>(), seen = '';
/** which word a body is. `things` is a new list at each call, so it is read only when a body has come or gone; the members of a flock share one `props` */
const learn = (materialOf: (w: string, kind?: string) => Material) => {
  const P = W().__vlPlay!, bs = P.world.bodies, key = bs.length + ':' + (bs[bs.length - 1]?.obj.id ?? 0) + ':' + (bs[0]?.obj.id ?? 0); if (key === seen) return; seen = key;
  const old = known; known = new Map(); for (const b of bs) { const h = old.get(b.props); if (h) known.set(b.props, h); }
  for (const t of P.things) { const b = bs.find(b => !known.has(b.props) && Math.abs(b.obj.position.x - t.at[0]) < .011 && Math.abs(b.obj.position.y - t.at[1]) < .011 && Math.abs(b.obj.position.z - t.at[2]) < .011); if (b) known.set(b.props, heard(t.word, t.kind, materialOf)); }
  for (const b of bs) if (!known.has(b.props)) { let w = ''; b.obj.traverse(o => { if (!w && o.name.startsWith('letters-')) w = o.name.slice(8); }); if (w) known.set(b.props, heard(w, b.kind, materialOf)); else seen = ''; }   // (not found: asked again)
};
const heard = (word: string, kind: string, materialOf: (w: string, kind?: string) => Material): Heard => {
  const w = word.toLowerCase().trim().split(/\s+/).pop() ?? '', one = LIVING_WORD[w] !== undefined || WING_SIZE[w] !== undefined ? w : w.replace(/s$/, ''), own = LIVING_WORD[one], living = own !== undefined ? own : LIVING_OF[materialOf(word, kind)] ?? null;
  said('knows', { word, living }); return { word, living, size: WING_SIZE[one] ?? .3, n: 1, used: 0, gone: 0, next: 0, told: 0 };
};
/** the wing itself: a painted one by its part's turn, a creature of letters by the height of its outermost letter; null: nothing on it beats */
const wingOf = (b: Body): (() => number) | null => {
  const part = b.obj.getObjectByName('WingL') ?? b.obj.getObjectByName('Wing1L'); if (part) return () => part.rotation.x;
  let first: T.Object3D | null = null; b.obj.traverse(o => { if (!first && o.userData.ch !== undefined) first = o; }); const f = first as T.Object3D | null; return f ? () => f.position.y : null;
};
/** true once a beat, as the wing begins to come down */
const stroke = (b: Body): boolean => {
  let q = beats.get(b); if (!q) { q = { b, read: wingOf(b), was: 0, hi: -1e9, lo: 1e9, up: false }; beats.set(b, q); if (q.read) q.was = q.read(); } if (!q.read) return false;
  const v = q.read(); q.hi = Math.max(q.hi - .002, v); q.lo = Math.min(q.lo + .002, v); const span = q.hi - q.lo; let down = false; if (span > .06) { if (v > q.lo + span * .7) q.up = true; else if (q.up && v < q.was && v < q.hi - span * .22) { q.up = false; down = true; } } q.was = v; return down;
};
function tickThings(dt: number, materialOf: (w: string, kind?: string) => Material) {
  const P = W().__vlPlay!; learn(materialOf); const gust = P.world.gust > 0, groups = new Map<Heard, Body[]>();
  for (const b of P.world.bodies) { const h = known.get(b.props); if (h?.living && !b.frozen && b !== ridden) { const l = groups.get(h); if (l) l.push(b); else groups.set(h, [b]); } }
  const dist = (b: Body) => Math.hypot(b.obj.position.x - zipAt.x, b.obj.position.y - zipAt.y, b.obj.position.z - zipAt.z);
  for (const [h, all] of groups) {
    all.sort((a, b) => dist(a) - dist(b)); const b = all[0], at = b.obj.position, d = dist(b); h.n = all.length;
    const L: Carry = h.living === 'wings' ? LEVELS.wings : h.living === 'cloth' ? LEVELS.cloth : h.living === 'trickle' ? LEVELS.trickle : h.living === 'leaves' ? LEVELS.leaves : h.living === 'crackle' ? LEVELS.crackle : h.living === 'dog' ? LEVELS.paws : h.living === 'cat' ? LEVELS.purr : LEVELS.croak;
    if (d > L.far) { if ((h.gone += dt) > FAMILIAR.away) h.used = 0; continue; } h.gone = 0; h.used = Math.min(1, h.used + dt / FAMILIAR.secs); const fam = 1 - (1 - FAMILIAR.to) * h.used, go = (h.next -= dt) <= 0;
    switch (h.living) {
      case 'wings': {
        const told = Math.min(FLOCK.told, all.length), share = all.length === 1 ? 1 : told ** -FLOCK.share;
        all.forEach((x, i) => { if (!stroke(x) || i >= told) return; const s = spot(x.obj.position, L, fam * share * rnd(.85, 1.1)); said('wing', { word: h.word, d: +dist(x).toFixed(1) }); if (s) sounds()?.wing(h.size, s); });
        if (all.length > told && go) { h.next = FLOCK.every * rnd(.85, 1.15); const s = spot(all[told].obj.position, L, fam * FLOCK.rush * Math.sqrt(Math.min(1, (all.length - told) / 9))); said('flock', { word: h.word, n: all.length }); if (s) sounds()?.flock(all.length, s); } break;
      }
      case 'cloth': if (go) { const f = gust || b.speed > 1.5; h.next = f ? rnd(.3, .6) : rnd(3, 7); const s = spot(at, L, fam * (f ? 1 : .5)); said('cloth', { word: h.word, gust }); if (s) sounds()?.cloth(f ? 2 : 1, f ? rnd(.5, .95) : .1, s); } break;
      case 'trickle': if (go) { h.next = rnd(1.1, 1.5); const s = spot(at, L, fam * rnd(.7, 1)); said('trickle', { word: h.word }); if (s) sounds()?.trickle(1.5, s); } break;
      case 'leaves': if (go) { h.next = gust ? rnd(.8, 1.3) : rnd(5, 11); const s = spot(at, L, fam * (gust ? 1 : .45)); said('leaves', { word: h.word, gust }); if (s) sounds()?.leaves(gust ? .9 : .2, s); } break;
      case 'crackle': if (go) { h.next = rnd(.6, 1); const s = spot(at, L, fam); said('crackle', { word: h.word }); if (s) sounds()?.crackle(s); } break;
      case 'dog': if (b.speed > .4 && go) { h.next = clamp(.42 - b.speed * .06, .2, .4); const s = spot(at, L, fam); said('paws', { word: h.word }); if (s) sounds()?.paws(.3, 1, s); } break;
      case 'cat': if (b.speed < .2 && go && speed < .2) { h.next = 1.25; const s = spot(at, L, rnd(.85, 1)); said('purr', { word: h.word }); if (s) { const inn = (h.told = 1 - h.told) ? 1 : .8; sounds()?.call([[0, 25 * inn], [1.15, 27 * inn]], [[.3, .5 * inn], [.9, .42 * inn], [1.18, 0]], [230 * inn, .7], 'sawtooth', s); } } break;   // (it does not tire: it stops when he moves)
      case 'frog': if (go) { h.next = rnd(3.5, 9); const s = spot(at, L, 1); said('croak', { word: h.word }); if (s) for (const [k, f] of [[0, 1], [.24, .93]] as const) sounds()?.call([[0, 92 * f], [.06, 128 * f], [.17, 84 * f]], [[.012, .34], [.1, .28], [.18, 0]], [720 * f, 2.2], 'sawtooth', { ...s, t: soon(k) }); } break;
    }
  }
}

// ── what carries him: its own air, following its speed, and its wings, its cloth or its timber ──
let ridden: Body | null = null, rideAir: ReturnType<SmallSounds['air']> | null = null, rideV = 0, rideT = 0, rideOf: 'wings' | 'cloth' | 'timber' | 'air' = 'air', rx = 0, ry = 0, rz = 0;
function tickRide(dt: number, materialOf: (w: string, kind?: string) => Material) {
  const P = W().__vlPlay!;
  if (!P.riding) { if (ridden) { ridden = null; rideAir?.stop(.35); rideAir = null; said('ride ends'); land(.18); } return; }
  if (!ridden) { ridden = P.world.bodies.filter(b => b.mode === 'owned' && !b.frozen).sort((a, b) => Math.hypot(a.obj.position.x - zipAt.x, a.obj.position.z - zipAt.z) - Math.hypot(b.obj.position.x - zipAt.x, b.obj.position.z - zipAt.z))[0] ?? null; if (!ridden) return;
    const h = known.get(ridden.props), m = materialOf(h?.word ?? '', ridden.kind); rideOf = m === 'wings' ? 'wings' : m === 'cloth' ? 'cloth' : m === 'wood' ? 'timber' : 'air'; rideV = rideT = 0; said('ride begins', { word: h?.word, of: rideOf }); }
  else rideV += (Math.min(12, Math.hypot(zipAt.x - rx, zipAt.y - ry, zipAt.z - rz) / dt) - rideV) * Math.min(1, dt * 5);
  rx = zipAt.x; ry = zipAt.y; rz = zipAt.z; const k = clamp(rideV / 6, 0, 1), s = sounds(), R = LEVELS.ride; if (s && (!rideAir || rideAir.over)) rideAir = s.air();
  rideAir?.set(R.air * k ** 1.4 * (.85 + .15 * Math.sin(clock * 2.3) * Math.sin(clock * .71)), 210 + 400 * k);
  if (rideOf === 'wings') { if (stroke(ridden)) { said('ride wing'); s?.wing(Math.max(.55, known.get(ridden.props)?.size ?? .5), { v: R.wings * (.6 + .4 * k) }); } }
  else if (rideOf !== 'air' && (rideT -= dt) <= 0) { rideT = rideOf === 'timber' ? rnd(1, 2.4) / (.5 + k) : rnd(.35, .9) / (.4 + k); said('ride ' + rideOf); if (rideOf === 'timber') s?.timber(k, { v: R.timber * (.4 + .6 * k) }); else s?.cloth(2, .3 + .6 * k, { v: R.cloth * (.3 + .7 * k) }); }
}

/** every tick, from the soundscape's director. In the title, the film and the lab nothing of this is heard; what was sounding dies away by itself */
export function tickLivingSounds(dt: number, s: Pick<Soundscape, 'quietness'>, materialOf: (w: string, kind?: string) => Material) {
  if (!(dt > 0)) return; clock += dt; const w = W(), phase = w.__vlRun?.phase ?? 'off'; sounds(); prepare();
  if (w.__vlFilm?.playing || phase === 'end' || document.getElementById('app')?.classList.contains('vl-film') || document.querySelector('.title-screen:not(.over-world)')) { px = NaN; waits = []; lineWas = false; wasPhase = 'film'; return; }
  for (const q of waits.filter(q => q.at <= clock)) { waits.splice(waits.indexOf(q), 1); q.f(); }
  hushed = .7 * clamp(s.quietness, 0, 1); const scene = phase === 'scene', P = w.__vlPlay;
  // alone in the court: the silence he comes back into is his to break
  if (phase === 'after' && wasPhase === 'scene') { alone = 0; aloneNext = 0; said('alone'); } if (alone >= 0) { if (P?.regained || phase === 'gate' || phase === 'play') { alone = -1; said('no longer alone'); S?.echo(0, 2); } else { alone += dt; S?.echo(ALONE.echo * aloneK()); const n = ALONE.breaths[aloneNext]; if (n && alone >= n[0]) { aloneNext++; breathAt = clock; breath(n[1]); } } }
  wasPhase = phase; tickHim(dt, scene); tickLeap(dt); /* (task SD1, JG1) */ if (P) { tickRide(dt, materialOf); if (!scene) tickThings(dt, materialOf); }
}

/** a thing has been made: the newest of them, by its material, as big as it is */
export function madeSound(material: Material, how?: Arrives): () => void {
  here(); /* (task SD1, SD1-R3) */ const t = W().__vlPlay?.things.at(-1), z = clamp(how?.force ?? .55 * (t?.props.tall ?? .4) + .45 * (t?.props.weight ?? .4), 0, 1), at = t ? { x: t.at[0], y: t.at[1], z: t.at[2] } : null, where = at && spot(at, { v: 1, ref: 30, far: 200 });
  said('made', { material, size: +z.toFixed(2), lands: how?.lands });
  const stop = sounds()?.make(MAKINGS[material], z, { v: LEVELS.make, pan: (where?.pan ?? 0) * .7 }, how); let off = false;
  const buzz = () => { if (!off) try { navigator.vibrate?.(how ? Math.round(6 + 16 * z) : 12); } catch { /* not on this device */ } }; if (how && clock > 0) later(how.lands, buzz); else if (how) setTimeout(buzz, how.lands * 1000); /* (task SD1, SD1-R3) */ else buzz();   // (the hand feels it land)
  return () => { if (off) return; off = true; stop?.(); };
}
/** (task SD1, HP1) the old bell: whole and dark beside it, thin across the court */
let bellAt = -9, bellGo: ((secs?: number) => void) | null = null;
export function bellSound(hard: number, at: P3) {
  const B = HIGH_BELL, k = sounds(), now = k ? k.out.context.currentTime : performance.now() / 1000; if (now - bellAt < B.rest && now >= bellAt) return; bellAt = now; here(); said('bell', { hard: +hard.toFixed(2) }); if (!k) return;   // (task SD1, SD1-R3) by the sound's own clock
  const s = spot(at, { v: 1, ref: B.ref, far: 1e4 }), near = clamp((s?.v ?? 0) / Math.max(.05, 1 - hushed), 0, 1); bellGo?.(B.letGo);
  bellGo = k.bell(B.bell, hard, near, { v: B.v * (1 - hushed) * Math.max(B.least, near), pan: s?.pan, dull: near < .5 ? 5200 : undefined, echo: .5 });
}
/** the creatures' own sounds, called by whoever moves them (pool-life, swifts, ground-animal) */
export function creatureSound(who: string, what: string, at: P3) {
  here(); const M = CREATURES[who]?.[what]; said('creature', { who, what }); const s = M && spot(at, LEVELS.creature), k = sounds(); if (!M || !s || !k) return;
  if (M.plip) k.plip(M.plip, s); if (M.drops) k.trickle(M.drops, { ...s, t: soon(.09) }); if (M.cloth) k.cloth(M.cloth[0], M.cloth[1], { ...s, v: s.v! * .5 }); for (const c of M.calls ?? []) k.call(c.pitch, c.level, c.band, c.type, { ...s, v: s.v! * (c.v ?? 1), t: soon(c.at ?? 0) });
  for (const [kind, size, t] of M.body ?? []) if (kind === 'wing') k.wing(size, { ...s, t: soon(t) }); else k.paws(size, 1, { ...s, t: soon(t) });
}
/** a person's work or body, before they speak */
export function personDoes(what: PersonDoes, at: P3) {
  here(); said('person', { what }); const s = spot(at, LEVELS.person), k = sounds(); if (!s || !k) return;
  if (what === 'cup') k.cup(s); else if (what === 'cloth') k.cloth(3, .55, s); else if (what === 'coat') k.cloth(2, .15, s); else if (what === 'stem') { k.cloth(1, .05, s); k.cup({ ...s, v: s.v! * .4, t: soon(.42) }); } else { k.timber(.1, { ...s, v: s.v! * .4 }); k.trickle(2.2, { ...s, t: soon(.25) }); }
}
/** a close shot's breath or laugh, by the scene's own name for it */
export function closeSound(id: string, pan = 0): boolean {
  const c = CLOSE[id], b = ready.get(id), k = sounds(); if (!c || !b || !k) return false; said('close', { id }); k.play(b, { v: c.v, pan, dull: c.laugh?.dull, t: soon(c.laugh?.wait ?? 0) }, c.laugh?.fast ?? 1); return true;
}
/** for the probe that renders these to files */
export const livingProbe = { get sounds() { return S; }, get ready() { return !!jobs && !jobs.length; }, prepare: () => { sounds(); prepare(); }, breath };
