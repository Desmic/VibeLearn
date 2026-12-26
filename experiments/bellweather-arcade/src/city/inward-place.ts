import * as T from 'three';
import { sfx } from '../sfx';
import type { Guide } from '../guide';
import type { Ngram } from '../kit/ngram';
import { addWalkRegion, addSolidCircle } from '../facade'; import { handTouchMark } from './ride-place'; /* (task ST3, C-01) */   // (task QI1)
import { buildQuietIsles } from './quiet-isles';   // (task QI1)
import { glyph, setHolo } from '../kit/holo'; import { inked } from './quiet-signs';   // (task SB3)
import { glowTexture } from '../kit/letter-creature';
import { ghostsOf, readable, wordsOf, type Ghost } from '../kit/inward-rules';
import { inwardRing, litWord, lockOfLight, viewAt, type LitWord, type LockOfLight } from '../kit/inward-ring';
import { quality } from '../quality';   // (task QI1)
import { inputMode } from '../kit/input-mode'; import { ribbonEdges, ribbonMaterial } from '../kit/ribbon-bridge'; import { buildMiraTrace } from './mira-trace';   // (task ST3)
import { buildPoolLife, type PoolLife, type PoolPerson } from './pool-life'; import { inwardHelp } from '../kit/inward-help'; import { POOL_HELP, POOL_ONE_GUESS } from '../worlds/first-words-pool'; import { creatureSound } from './living-sounds';   // (task IN1)
import { INWARD, INWARD_WAY, INWARD_LINES, SEAL, type InwardSource } from '../worlds/first-words-inward';

// The way after the gap (task PF3): a path to a quiet place by the water, where Zip looks inward (the ring, three locks,
// the Ghosts power), then on to the seal the Warden left (src/city/seal.ts). Game glue: the shapes of the place and its
// things, touching them, and wiring the kit's ring (kit/inward-ring.ts) and rules (kit/inward-rules.ts) to his real
// next-word engine. Everything about words, lines and places is data (worlds/first-words-inward.ts).

export interface Heard { id: number; word: string; kind: 'heard' | 'said' }
export interface InwardOpts {
  root: T.Group; camera: T.Camera; host: HTMLElement; guide: Guide;
  zip: () => T.Vector3; ground: () => number;
  /** his real next-word engine (the play's), what he has met, and how often */
  engine: Ngram; met: Set<string>; metCount: Map<string, number>;
  /** a word flies from a place to him */
  fly: (w: string, from: T.Vector3, colour: string) => void;
  burst: (at: T.Vector3, n: number, size: number, colour: string) => void;
  bark: (s: string, secs?: number) => void;
  /** the third lock opened: the Ghosts power */
  onGhosts: () => void;
  /** (task PL4) the play's own makers, so the things here are made things, not primitives: a painted thing from the
   *  catalogue (null if it has none), a letter creature, a townsperson (null until the body kit is in) */
  makers?: { thing: (word: string) => T.Object3D | null; creature: (word: string, seed: number) => T.Object3D; person: (seed: number) => MadePerson | null };
}
/** what inward-place needs of a townsperson (src/townsfolk-rig.ts) */
export interface MadePerson { root: T.Group; act: ((bones: Record<string, T.Bone>, dt: number) => void) | null; update(dt: number, moving: number, reduced: boolean, still?: number): void; setBase(n: 'Idle' | 'Talk' | 'Stroll'): void; feel(n: string | null): void; lookAt?(at: T.Vector3 | null): void }
type MadeThing = { obj: T.Group; top: number; anim: (t: number, poke: number) => void; /** (task GI1) someone who looks round at him */ look?: (at: T.Vector3 | null) => void };
/** the things by the water and by the seal as made things: the frog is a letter creature, the lily a painted flower on its
 *  pad, the boat the painted boat, the heron a tall painted bird, the fisher a townsperson sat on a stool with a rod, the
 *  sleeper one lying on the painted bench; the reeds and the door stay shapes (they are the place, not speakers to meet) */
/** (task PS1, AV4 N06) a thing that comes between the lens and him, or fills the lens as he passes, fades (src/occluders.ts by the tag) */
const clears = (x: T.Object3D, halfW: number, y1: number) => { x.userData.fade = { halfW, y0: 0, y1 }; return x; };
export function madeOf(look: InwardSource['look'], mk: NonNullable<InwardOpts['makers']>, seed: number): MadeThing | null {
  const gr = new T.Group(); gr.name = 'inward-' + look; let last = -1;
  const sit = (lie: boolean) => (b: Record<string, T.Bone>) => {
    const rx = (n: string, x: number, y = 0, z = 0) => { const B = b[n]; if (B) B.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(x, y, z))); };
    if (b.Hips) b.Hips.position.y -= lie ? .5 : .47;
    rx('UpperLegL', -1.45, 0, .06); rx('UpperLegR', -1.45, 0, -.06); rx('LowerLegL', 1.4); rx('LowerLegR', 1.4);
    if (lie) { rx('Spine', -.25); rx('Chest', -.2); rx('Neck', .55); rx('Head', .35, 0, .3); rx('UpperArmL', -.2, 0, -.15); rx('UpperArmR', -.2, 0, .15); }
    else { rx('Spine', .12); rx('UpperArmR', -.9, 0, -.1); rx('LowerArmR', -.5); rx('UpperArmL', -.7, 0, .15); rx('LowerArmL', -.6); rx('Head', .18); }
  };
  if (look === 'frog') {
    const c = mk.creature('frog', seed); c.scale.setScalar(.7); gr.add(c);
    return { obj: gr, top: 1.15, anim: (t, poke) => { c.position.y = Math.max(0, Math.sin(Math.min(1, poke) * Math.PI)) * .45 + Math.abs(Math.sin(t * 1.4)) * .03; } };
  }
  if (look === 'lily') {
    const pad = new T.Mesh(new T.CylinderGeometry(.5, .5, .02, 24, 1, false, .3, Math.PI * 2 - .4), lam('#4f9a52')); pad.position.y = .03; gr.add(pad);
    const f = mk.thing('flower'); if (!f) return null; f.scale.multiplyScalar(.75); f.position.y = .04; gr.add(f);
    return { obj: gr, top: 1.2, anim: (t, poke) => { gr.rotation.y = Math.sin(t * .4) * .2; f.rotation.z = Math.sin(poke * 7) * .16 * Math.max(0, 1 - poke / 1.4); /* (task GI1) it nods */ } };
  }
  if (look === 'boat') {
    const b = mk.thing('boat'); if (!b) return null; gr.add(b);
    const bb = new T.Box3().setFromObject(b); const top = Math.max(1.2, bb.max.y + .3);
    return { obj: gr, top, anim: (t, poke) => { b.rotation.z = Math.sin(t * 1.1) * .04 + Math.sin(poke * 9) * .08 * Math.max(0, 1 - poke); b.position.y = Math.sin(t * .8) * .03; } };
  }
  if (look === 'heron') {
    const b = mk.thing('bird'); if (!b) return null; const bb = new T.Box3().setFromObject(b), h = Math.max(.1, bb.max.y - bb.min.y, (bb.max.x - bb.min.x) * .75, (bb.max.z - bb.min.z) * .75);   // (by its longest side: a long-tailed bird stood 3 m across the pool)
    b.scale.multiplyScalar(1.1 / h); b.position.y = .75; const all = new T.Group(); all.add(b); gr.add(clears(all, .7, 2));
    for (const s of [-1, 1]) { const leg = new T.Mesh(new T.CylinderGeometry(.014, .014, .8, 6), lam('#3e3a44')); leg.position.set(0, .4, s * .07); all.add(leg); }
    return { obj: gr, top: 2.1, anim: (t, poke) => { b.rotation.y = Math.sin(t * .3) * .3 + Math.sin(Math.min(1, poke) * Math.PI) * .5; b.position.y = .75 + Math.sin(t * 1.7) * .02; } };
  }
  if (look === 'fisher' || look === 'sleeper') {
    const p = mk.person(look === 'fisher' ? 4107 : 5213); if (!p) return null; p.root.userData.shotSubject = true;   // (task SM1) the one he reads stays, however near the lens: gone, a rod hung in the air
    const lie = look === 'sleeper';
    const seat = mk.thing(lie ? 'bench' : 'stool'); if (seat) { if (!lie) seat.scale.multiplyScalar(.8); gr.add(seat); }
    p.root.position.set(0, 0, lie ? -.05 : -.05); gr.add(p.root); p.setBase('Idle'); p.act = sit(lie); if (lie) p.feel('eased');
    if (!lie) { const pole = new T.Mesh(new T.CylinderGeometry(.01, .018, 2.2, 6), lam('#6b4a2e')); const rod = new T.Group(); rod.position.set(.28, 0, .95); pole.position.set(0, 1.1, 0); pole.rotation.x = 1.05; rod.add(pole);
      const line = new T.Mesh(new T.CylinderGeometry(.004, .004, 1.3, 4), lit('#ffffff', 1)); line.name = 'fishing-line'; /* (task WL1) */ line.position.set(0, .95, .95); rod.add(line); gr.add(clears(rod, 1.1, 2)); }
    return { obj: gr, top: lie ? 1.45 : 1.85, look: lie ? undefined : at => p.lookAt?.(at), anim: (t, poke) => { const dt = last < 0 ? 0 : Math.min(.1, t - last); last = t; p.update(dt, 0, false, lie ? .9 : 0); void poke; } };
  }
  return null;
}
const lit = (c: string, k = 1.3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
const lam = (c: string) => new T.MeshLambertMaterial({ color: c });
const glowSprite = (c: string, size: number, op = .7) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: op })); s.scale.setScalar(size); return s; };

/** (task PS1) the keeper's lodge: its door stands at the origin, facing +z */
function lodge() {
  const gr = new T.Group(); gr.name = 'keepers-lodge'; const r = 1.25, cz = -1.12;
  const paint = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // stone in courses, each block its own warm cream, a little violet in the joints
  const stoneT = paint(1024, 256, g => { g.fillStyle = '#b7a3b4'; g.fillRect(0, 0, 1024, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 16; x++) { const u = rnd(); g.fillStyle = `rgb(${236 + u * 14},${220 + u * 18},${198 + u * 24})`; g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28, 5); g.fill(); g.fillStyle = 'rgba(255,250,235,.35)'; g.fillRect(x * 64 + (y % 2) * 32 + 6, y * 32 + 4, 50, 4); } });
  const tileT = paint(1024, 256, g => { g.fillStyle = '#7d3a4c'; g.fillRect(0, 0, 1024, 256); for (let y = 8; y >= 0; y--) for (let x = -1; x < 32; x++) { const u = rnd(); g.fillStyle = `rgb(${196 + u * 34},${92 + u * 30},${84 + u * 22})`; g.beginPath(); g.ellipse(x * 32 + (y % 2) * 16 + 16, y * 30, 15, 26, 0, 0, Math.PI); g.fill(); } });
  const stone = new T.MeshLambertMaterial({ map: stoneT }), tile = new T.MeshLambertMaterial({ map: tileT }), cap = lam('#f1e4d0'), gold = lam('#d9a441');
  const add = (geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const me = new T.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; gr.add(me); return me; };
  add(new T.CylinderGeometry(r, r * 1.03, 2.5, 40), stone, 0, 1.25, cz); add(new T.CylinderGeometry(r + .09, r + .13, .18, 40), cap, 0, .09, cz); add(new T.CylinderGeometry(r + .1, r + .04, .14, 40), cap, 0, 2.5, cz);
  const pts = [[1.72, 0], [1.5, .1], [1.18, .34], [.82, .72], [.44, 1.18], [.14, 1.58], [.02, 1.7]].map(([x, y]) => new T.Vector2(x, y)); add(new T.LatheGeometry(pts, 40), tile, 0, 2.5, cz); (tile as T.MeshLambertMaterial).side = T.DoubleSide;
  add(new T.SphereGeometry(.11, 16, 12), gold, 0, 4.27, cz);
  // inside: a warm room, seen through the open door
  const room = paint(64, 128, g => { const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#7a3a2c'); l.addColorStop(.45, '#f0a850'); l.addColorStop(.72, '#d98a45'); l.addColorStop(1, '#6a3830'); g.fillStyle = l; g.fillRect(0, 0, 64, 128); g.fillStyle = '#6b3a2c'; g.fillRect(8, 58, 48, 4); for (let i = 0; i < 6; i++) { g.fillStyle = ['#8a4a5a', '#5d6f8f', '#c98a4a'][i % 3]; g.fillRect(11 + i * 7, 44 + (i % 2) * 3, 5, 14 - (i % 2) * 3); } g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(32, 28, 7, 0, 7); g.fill(); });
  add(new T.PlaneGeometry(.92, 1.9), new T.MeshBasicMaterial({ map: room }), 0, .95, .085).castShadow = false;
  // a round window either side, lit
  for (const a of [-.95, .95]) { const w = new T.Group(); w.position.set(Math.sin(a) * (r + .01), 1.55, cz + Math.cos(a) * (r + .01)); w.rotation.y = a; const gl = new T.Mesh(new T.CircleGeometry(.17, 24), new T.MeshBasicMaterial({ color: '#ffd58a' })), fr = new T.Mesh(new T.TorusGeometry(.19, .04, 8, 24), cap); w.add(gl, fr); gr.add(w); }
  // the garden wall, low, on from the house both ways, its top rounded
  for (const [x, l, yaw] of [[-1.95, 1.7, .3], [1.75, 1.3, -.22]] as const) { const w = add(new T.BoxGeometry(l, .72, .24), stone.clone(), x, .36, cz + .1); w.rotation.y = yaw; (w.material as T.MeshLambertMaterial).map = stoneT; const c = add(new T.CylinderGeometry(.17, .17, l + .06, 12), cap, x, .74, cz + .1); c.rotation.set(0, yaw, Math.PI / 2, 'YXZ'); }
  // a lamp on its bracket by the door
  add(new T.BoxGeometry(.03, .03, .26), gold, .82, 1.98, .02); add(new T.SphereGeometry(.085, 14, 10), lit('#ffdf9a', 1.1), .82, 1.86, .13);
  return gr;
}

/** the things by the water and by the seal, built from a few shapes and a little light: `top` is where their line hangs */
export function propOf(look: InwardSource['look']): { obj: T.Group; top: number; anim: (t: number, poke: number) => void } {
  const gr = new T.Group(); gr.name = 'inward-' + look; let top = 1.2, anim = (_t: number, _p: number) => {};
  const ball = (r: number, m: T.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const b = new T.Mesh(new T.SphereGeometry(r, 16, 12), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); gr.add(b); return b; };
  const rod = (r: number, h: number, m: T.Material, x = 0, y = 0, z = 0) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 7), m); c.position.set(x, y + h / 2, z); gr.add(c); return c; };
  if (look === 'frog') {
    const skin = lam('#5fae4e'), body = ball(.22, skin, 0, .17, 0, 1.15, .75, 1), eyes = [-1, 1].map(s => { const e = ball(.07, lam('#7cc85e'), s * .1, .33, .1); const w = new T.Mesh(new T.SphereGeometry(.045, 10, 8), lit('#ffffff', 1)); w.position.set(0, .02, .04); e.add(w); const p = new T.Mesh(new T.SphereGeometry(.024, 8, 6), new T.MeshBasicMaterial({ color: '#111' })); p.position.set(0, .02, .08); e.add(p); return e; });
    ball(.09, lam('#e8f0c8'), 0, .1, .12, 1.6, .6, 1); top = .75;
    anim = (t, poke) => { const hop = Math.max(0, Math.sin(Math.min(1, poke) * Math.PI)) * .35; gr.children.forEach(c => { c.position.y = (c.userData.y0 ??= c.position.y) + hop; }); body.scale.y = .75 + Math.sin(t * 2.2) * .04; eyes.forEach(e => e.scale.y = Math.sin(t * .9) > .97 ? .2 : 1); };
  } else if (look === 'lily') {
    const pad = new T.Mesh(new T.CylinderGeometry(.42, .42, .02, 24, 1, false, .3, Math.PI * 2 - .4), lam('#4f9a52')); pad.position.y = .03; gr.add(pad);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, pe = ball(.08, lit(i % 2 ? '#ffd0ea' : '#ffe8f4', 1.15), Math.cos(a) * .08, .1, Math.sin(a) * .08, 1.6, .5, .8); pe.rotation.y = -a; pe.rotation.z = .5; }
    ball(.045, lit('#ffe07a', 1.6), 0, .14, 0); const gl = glowSprite('#ffd0ea', .7, .6); gl.position.set(0, .2, 0); gr.add(gl); top = .7;
    anim = t => { gr.rotation.y = Math.sin(t * .4) * .2; };
  } else if (look === 'boat') {
    const hull = new T.Mesh(new T.SphereGeometry(.6, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lam('#a8673b')); hull.scale.set(1.9, .55, .8); hull.position.y = .32; gr.add(hull);
    const rim = new T.Mesh(new T.TorusGeometry(.6, .03, 6, 32), lam('#e8d2a6')); rim.rotation.x = Math.PI / 2; rim.scale.set(1.9, .8, 1); rim.position.y = .32; gr.add(rim);
    rod(.02, .9, lam('#e8d2a6'), .3, .3, 0); const sail = new T.Mesh(new T.PlaneGeometry(.5, .6), new T.MeshLambertMaterial({ color: '#f4e9d8', side: T.DoubleSide })); sail.position.set(.55, .95, 0); gr.add(sail); top = 1.5;
    anim = (t, poke) => { gr.rotation.z = Math.sin(t * 1.1) * .04 + Math.sin(poke * 9) * .08 * Math.max(0, 1 - poke); gr.position.y = Math.sin(t * .8) * .03; };
  } else if (look === 'heron') {
    const grey = lam('#9aa6b4'), body = ball(.2, grey, 0, .95, 0, 1.5, .9, .9); const neck = rod(.035, .55, grey, .22, .95, 0); neck.rotation.z = -.3;
    const head = ball(.07, lam('#dfe6ee'), .36, 1.5, 0); const beak = new T.Mesh(new T.ConeGeometry(.025, .28, 6), lam('#e0b040')); beak.rotation.z = -Math.PI / 2; beak.position.set(.5, 1.49, 0); gr.add(beak);
    for (const s of [-1, 1]) rod(.012, .85, lam('#6b5a3a'), -.02, 0, s * .06); ball(.12, grey, -.3, 1.0, 0, 1.4, .4, .6); top = 1.9;
    anim = (t, poke) => { const look = Math.sin(t * .5) * .3 + Math.sin(Math.min(1, poke) * Math.PI) * .5; head.position.y = 1.5 + look * .05; beak.position.y = 1.49 + look * .05; gr.rotation.y = (gr.userData.y0 ??= gr.rotation.y) + Math.sin(t * .3) * .25; void body; };
  } else if (look === 'reed') {
    const stems: T.Mesh[] = []; for (let i = 0; i < 6; i++) { const h = 1.1 + (i % 3) * .3, s = rod(.014, h, lam('#7aa65a'), Math.cos(i * 2.3) * .14, 0, Math.sin(i * 2.3) * .14); const cap = ball(.035, lam('#8a5a32'), 0, h / 2, 0, 1, 3.2, 1); s.add(cap); stems.push(s); }
    top = 1.8; anim = (t, poke) => stems.forEach((s, i) => { s.rotation.z = Math.sin(t * 1.3 + i) * .07 + Math.sin(poke * 8) * .2 * Math.max(0, 1 - poke); });
  } else if (look === 'fisher') {
    rod(.03, .42, lam('#6b4a2e'), 0, 0, 0); const stool = new T.Mesh(new T.CylinderGeometry(.22, .22, .05, 14), lam('#8a5a32')); stool.position.y = .44; gr.add(stool);
    const coat = new T.Mesh(new T.ConeGeometry(.36, .85, 16), lam('#5d6f8f')); coat.position.y = .88; gr.add(coat);
    const face = ball(.13, lam('#c99a78'), 0, 1.33, .03); const hat = new T.Mesh(new T.CylinderGeometry(.55, .62, .07, 24), lam('#d9c08a')); hat.position.y = 1.43; gr.add(hat);
    const crown = new T.Mesh(new T.CylinderGeometry(.18, .22, .2, 16), lam('#d9c08a')); crown.position.y = 1.55; gr.add(crown);
    const pole = new T.Mesh(new T.CylinderGeometry(.01, .018, 1.7, 6), lam('#6b4a2e')); pole.position.set(.18, 1.35, .62); pole.rotation.x = 1.15; gr.add(pole);
    const line = new T.Mesh(new T.CylinderGeometry(.004, .004, 1.1, 4), lit('#ffffff', 1)); line.position.set(.18, 1.15, 1.38); gr.add(line); top = 2.0;
    anim = (t, poke) => { coat.scale.y = 1 + Math.sin(t * 1.4) * .02; hat.rotation.z = Math.sin(t * .6) * .03 + Math.sin(Math.min(1, poke) * Math.PI) * .12; crown.rotation.z = hat.rotation.z; void face; };
  } else if (look === 'sleeper') {
    const bench = new T.Mesh(new T.BoxGeometry(1.4, .08, .45), lam('#8a5a32')); bench.position.y = .42; gr.add(bench); for (const s of [-1, 1]) rod(.03, .42, lam('#6b4a2e'), s * .6, 0, 0);
    const blanket = ball(.3, lam('#8f6fa8'), 0, .62, 0, 2.1, .7, 1.1); const hat = new T.Mesh(new T.CylinderGeometry(.2, .26, .1, 16), lam('#d9c08a')); hat.position.set(-.55, .72, 0); hat.rotation.z = .6; gr.add(hat); top = 1.3;
    anim = (t, poke) => { blanket.scale.y = .7 + Math.sin(t * 1.1) * .04 + Math.sin(Math.min(1, poke) * Math.PI) * .1; };
  } else if (look === 'door') {
    // (task PS1, AV4 S03 and S04: "a detached wooden door") the door is a keeper's lodge's: a round house of cream stone under a
    // tiled roof at the rim of the isle, a low garden wall running on from it either way, a lamp by the door, warm inside. The
    // door itself is the first group (src/city/way-dress.ts restyles it by that and by these colours)
    const doorG = new T.Group(); doorG.position.z = .12; gr.add(doorG);
    const wood = lam('#7d6a8a'), pale = lam('#e6ecf4'); for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(.12, 1.9, .12), pale); p.position.set(s * .5, .95, 0); doorG.add(p); }
    const lintel = new T.Mesh(new T.BoxGeometry(1.2, .14, .16), pale); lintel.position.y = 1.95; doorG.add(lintel);
    const leaf = new T.Group(); leaf.position.set(-.44, 0, 0); doorG.add(leaf); const panel = new T.Mesh(new T.BoxGeometry(.86, 1.78, .06), wood); panel.position.set(.43, .92, 0); leaf.add(panel); leaf.rotation.y = -1.1;
    gr.add(lodge());
    top = 2.62;
    anim = (t, poke) => { leaf.rotation.y = -1.1 + Math.sin(t * .7) * .04 + Math.sin(Math.min(1, poke) * Math.PI) * .2; };
  }
  return { obj: gr, top, anim };
}

export function buildInward(o: InwardOpts) {
  const root = new T.Group(); root.name = 'inward-way'; o.root.add(root);
  const g = o.ground;
  // ── the way (task PL4): the isles and the bridges are the city's (src/city/city.ts draws INWARD_WAY's); here only the pool
  // itself, a low stone lip round it, the seal's paving, and the bridge on past the seal, drawn once the seal is broken ──
  const quiet = buildQuietIsles({ root, ground: g, tier: quality().tier });   // (task QI1)
  const P = INWARD_WAY.pool, pc = new T.Vector3(P.at[0], g(), P.at[1]);
  // the water: still, a little light moving on it (task WL1, D1222-54: the same water as the lily pool's, in the lake's teal; it had a shader of its own, slate blue)
  const pond = quiet.water;   // (task QI1)
  const rings = [0, 1].map(() => { const r = new T.Mesh(new T.RingGeometry(.93, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#dff8f2', transparent: true, depthWrite: false, opacity: 0 })); r.name = 'line-ring'; r.visible = false; r.renderOrder = 3; r.userData.at = -99; root.add(r); return r; }); let ringN = 0;   // (task WL1, WL1-R13) the rings a fishing line makes
  pond.mesh.name = 'inward-pool'; /* (task QI1: it is in the islands' own group) */ let ringAt = 0; const tip = new T.Vector3();   // (task WL1)
  const S = INWARD_WAY.seal;
  const beyond = new T.Group(); root.add(beyond); beyond.visible = false;
  {
    // a bridge of hard light as the city's: a deck seen through, two cream edge ribbons with a seam of light
    const B = INWARD_WAY.beyondBridge, A0 = new T.Vector3(...B.from), B0 = new T.Vector3(...B.to), M0 = A0.clone().lerp(B0, .5).add(new T.Vector3(0, B.bow, 0));
    const curve = new T.QuadraticBezierCurve3(A0, M0, B0), N = 24, w = B.width / 2, up = new T.Vector3(0, 1, 0), side = new T.Vector3();
    const strip = (o0: number, o1: number, y0: number, y1: number) => { const pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) { const pt = curve.getPoint(i / N); side.crossVectors(up, curve.getTangent(i / N)).normalize();
        pos.push(pt.x + side.x * o0, pt.y + y0, pt.z + side.z * o0, pt.x + side.x * o1, pt.y + y1, pt.z + side.z * o1); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals(); return gg; };
    const deck = new T.Mesh(strip(-w, w, 0, 0), new T.MeshBasicMaterial({ color: new T.Color('#bff0ff').multiplyScalar(.9), transparent: true, opacity: .42, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
    // (task ST3, V7-16) seen from the water it ran on into the air and stopped at a cut edge: its light thins out to nothing before the end
    const fades = <M extends T.Material>(m: M) => { m.transparent = true; m.onBeforeCompile = sh => { sh.uniforms.uGone = { value: new T.Vector2(A0.z + (B0.z - A0.z) * .04, A0.z + (B0.z - A0.z) * .56) };   // (task ST3)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAlong;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = (modelMatrix * vec4(position, 1.)).z;');   // (task ST3)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlong; uniform vec2 uGone;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat goneK = clamp((vAlong - uGone.x) / (uGone.y - uGone.x), 0., 1.); goneK = 1. - goneK * goneK * (3. - 2. * goneK); if (goneK < .01) discard; gl_FragColor.a *= goneK;'); }; m.customProgramCacheKey = () => m.name + '|fades'; return m; };   // (task ST3)
    fades(deck.material); beyond.add(deck);   // (task ST3, V7-16)
    beyond.add(new T.Mesh(ribbonEdges(curve, B.width), fades(ribbonMaterial())));   // (task ST3) the same low ribbons as the two before it
  }

  // ── the things that speak (by the water; the seal's are placed here too and wired by the seal) ──
  // the living pool: the heron, the boat, the fisher, the lily, the sleeper and the lodge as things that live there, and the one fish   // (task IN1)
  const life: PoolLife | null = o.makers ? buildPoolLife({ root, camera: o.camera, onSound: creatureSound, listened: () => listened, pool: pc, r: P.r, ground: g, water: () => g() + .02, zip: o.zip, ripple: (x, z, k) => pond.ripple(x, z, k), burst: o.burst, thing: o.makers.thing, person: n => o.makers!.person(n) as unknown as PoolPerson | null,   // (task IN1)
    tooSoon: (): boolean => api.active && !solved && !api.forceOpen && !api.sealed, seal: new T.Vector3(S.at[0], g(), S.at[1]), say: (who, line) => { o.guide.quiet('inward-' + who); o.guide.bark('inward-' + who, line, Math.max(3, line.length * .075), { anon: true }); } }) : null;   // (task IN1)
  let listened = false, lifeDt = 0, awake = true;   // has he heard anybody at the water; the time the place has not lived through yet, while he is far from it (IN1-R7)   // (task IN1)
  if (life) quiet.takeOver(life.setting);   // (task QI1)
  type Src = { s: InwardSource; obj: T.Group; at: T.Vector3; top: number; anim: (t: number, poke: number) => void; turn: number; poke: number; /** (task GI1) s since he came within reach: it stirs, as it does when touched */ stir: number; near: boolean; look?: (at: T.Vector3 | null) => void; name: string; pre: T.Group; preWords: LitWord[]; preRows: number[]; preK: number; /** (task SB3) how far its line has stepped back */ back?: number; preUp: number; stem: T.Mesh; /** where its line hangs in the frame, while it does */ box: { x0: number; x1: number; y0: number; y1: number } | null };
  const srcs: Src[] = [], eyes = new T.Vector3();
  const poolSources = new URLSearchParams(location.search).get('guesses') === '1' ? INWARD.sources.map(s => POOL_ONE_GUESS[s.id] ? { ...s, lines: POOL_ONE_GUESS[s.id] } : s) : INWARD.sources, help = inwardHelp(poolSources, POOL_HELP);   // (task IN1)
  for (const s of [...poolSources, ...SEAL.sources]) {   // (task IN1)
    const p = life?.made(s.look, s.at, s.yaw ?? Math.atan2(pc.x - s.at[0], pc.z - s.at[1])) || (o.makers && madeOf(s.look, o.makers, srcs.length * 31 + 7)) || propOf(s.look), at = new T.Vector3(s.at[0], g(), s.at[1]); p.obj.position.copy(at); p.obj.rotation.y = s.yaw ?? Math.atan2(pc.x - at.x, pc.z - at.z); root.add(p.obj);   // (task IN1)
    const name = 'inward-' + s.id; o.guide.anchor(name, () => { const S = srcs.find(x => x.name === name); return S && S.pre.userData.key ? S.pre.position.clone() : at.clone().setY(g() + p.top); });   // (task PS1: spoken where it hung, clear of his ring)
    const stem = new T.Mesh(new T.CylinderGeometry(.008, .008, 1, 5), new T.MeshBasicMaterial({ color: '#efe4ff', transparent: true, opacity: 0, depthWrite: false })); stem.visible = false; root.add(stem);   // (a thread from the thing to its line, when the line hangs higher)
    // (task PL4) its line hangs faintly over it before it is heard: the player can see what hearing it would add
    const pre = new T.Group(); pre.position.set(at.x, g() + p.top + .32, at.z); root.add(pre); const preWords: LitWord[] = [];
    srcs.push({ s, obj: p.obj, at, top: p.top, anim: p.anim, turn: 0, poke: 9, stir: 9, near: false, look: (p as MadeThing).look, name, pre, preWords, preRows: [], preK: 0, preUp: 0, stem, box: null });
  }

  // ── his ribbon here, the ring and the locks ──
  const ribbon: Heard[] = []; let ids = 1;
  const push = (word: string, kind: Heard['kind']) => { ribbon.push({ id: ids++, word, kind }); while (ribbon.length > INWARD.ribbon) ribbon.shift(); };
  const words = () => ribbon.map(r => r.word);
  const usable = { has: (w: string) => o.met.has(w) || words().includes(w) || (help.on && !solved && w === INWARD.locks[opened]?.word) };   // (task IN1)
  /** he is stuck: he looks at whoever would help (it stirs), or at the lock once the word can come; he starts it under his breath; and he says the pair over until his own engine finds it likeliest */   // (task IN1)
  const Z = window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void; __vlZipV3?: { feel?(n: string | null, s?: number): void } | null; __vlZipNotices?: { hold?(who: string): () => void } };   // (task IN1)
  let helping = false, overAt = 0, breathAt = 0, letGo: (() => void) | null = null; const helpLook = new T.Vector3();   // (task IN1)
  function helpEnd() { if (!helping) return; helping = false; Z.__vlZipLook?.(null); Z.__vlZipV3?.feel?.(null, .8); letGo?.(); letGo = null; }   // (task IN1)
  function helpTick() {   // (task IN1)
    const want = open && !solved ? INWARD.locks[opened]?.word : undefined; if (want) help.at(want); if (!want || !help.on) { helpEnd(); return; }   // (task IN1)
    if (!helping) { helping = true; overAt = clock + 1; breathAt = clock + .4; letGo ??= /* (task ST3, D1-01) he may be holding already: a second hold over the first was never let go */ Z.__vlZipNotices?.hold?.('pool') ?? null; Z.__vlZipV3?.feel?.('curious', .8); }   // (task IN1)
    const ws = words(), last = ws[ws.length - 1], id = help.next(o.engine, last), S = srcs.find(x => x.s.id === id); if (S) helpLook.copy(S.at).setY(g() + S.top * .6); else helpLook.copy(locks[opened].root.position); Z.__vlZipLook?.(helpLook);   // (task IN1)
    if (flying.length || timers.length || speech.length) { overAt = Math.max(overAt, clock + .7); return; }   // (task IN1)
    if (clock >= breathAt) { breathAt = clock + POOL_HELP.every; if (help.breath()) o.bark(POOL_HELP.breath[want] ?? '', 2); if (S) S.stir = 0; }   // (task IN1)
    const k = clock >= overAt ? help.over(o.engine, last) : 0; if (k) { o.engine.read(last + ' ' + want, k); sfx.whisper(); }   // (task IN1)
  }   // (task IN1)
  const ring = inwardRing(root, o.camera, { ribbonLen: INWARD.ribbon, middle: .92 });
  const locks: LockOfLight[] = INWARD.locks.map(L => { const k = lockOfLight(L.word); k.root.position.set(pc.x + L.at[0], g() + L.at[1], pc.z + L.at[2]); root.add(k.root); return k; });
  const wasAt = new T.Vector3(); let strides = 0;   // (task ST3) how long he has been walking (s, at most .6)
  let opened = 0, solved = false, open = false, closeAt = -1, clock = 0, since = 0, fadedSaid = '', openedOnce = false;
  let ghosts: Ghost[] = [];
  const flying: { m: T.Mesh; from: T.Vector3; to: () => T.Vector3; t: number; dur: number; end?: () => void }[] = [];
  function flyGlyph(w: string, from: T.Vector3, to: () => T.Vector3, colour: string, dur = .7, end?: () => void) {
    const m = inked(glyph(w, { height: .28, color: colour, intensity: 1.6, backing: false })) /* (task SB3: pale pink light at 8 px could not be read on a phone: the town's brush with its dark edge, and never smaller than `least`) */; (m.material as T.Material).depthTest = false; m.renderOrder = 35; m.position.copy(from); root.add(m); flying.push({ m, from: from.clone(), to, t: 0, dur, end });
  }

  /** he touches a thing: it says its next line; he hears it (his engine reads it, its words go on his ribbon) */
  function touch(S: Src) {
    if (api.sealed && SEAL.sources.includes(S.s)) return;   // (task WL1, from TS4) the seal is won: its speakers have no more to give, and words would fly over its last line
    const line = S.s.lines[S.turn % S.s.lines.length]; S.turn++; S.poke = 0; life?.touched(); if (poolSources.includes(S.s)) { listened = true; if (open && !solved) help.hear(); }   // (task IN1)
    o.guide.quiet(S.name); o.guide.bark(S.name, line, Math.max(2.6, line.length * .07), { anon: true });
    o.engine.read(readable(line)); sfx.grain();
    if (S.s.word) { o.met.add(S.s.word); o.metCount.set(S.s.word, (o.metCount.get(S.s.word) ?? 0) + 1); }
    const ws = wordsOf(line), from = S.at.clone().setY(g() + S.top - .2); if (!api.forceOpen) mind(null, 'Listen', 1.4 + ws.length * .2, S.at.clone().setY(g() + S.top * .75));   // (task ST3)
    ws.forEach((w, i) => { const mine = o.met.has(w); later(.25 + i * .16, () => { flyGlyph(w, from.clone().add(new T.Vector3((i - ws.length / 2) * .18, 0, 0)), () => ring.frontAt() ?? o.zip().clone().setY(o.zip().y + 1.05), mine ? '#ffd36b' : '#d79bff', .65, () => { push(w, 'heard'); if (o.met.has(w)) o.metCount.set(w, (o.metCount.get(w) ?? 0) + 1); sfx.grain(); }); }); });
    api.onHeard?.(line, S.s.id);
  }
  /** (task PL4; laid out by task PS1, AV4 N05 and S01) a speaker's next line hangs over it before it is heard: his own words
   *  gold, the rest lilac (he would only borrow them), in letters large enough to read where they hang, in two rows if long.
   *  The nearest speak first; a line that would cross his ring, the frame's edge or a nearer line hangs higher, or waits. */
  const PRE = { near: 7.5, most: 1 /* (task ST3: one voice at a time, the nearest; were 9 and 2) */, height: .056, least: .15, rowChars: 17, lift: [0, .06, .12, .18, -.06, -.12], /** (task SM1) */ over: [.24, .3, .36], air: .03 };   // (task IN1)
  type Box = { x0: number; x1: number; y0: number; y1: number };
  const preAt = new T.Vector3(), preV = new T.Vector3();
  /** (task PS1, second round) the speech that is up now, as boxes of the frame (-.5 .. +.5), told by whoever letters it (`speaking`) */
  let speech: Box[] = [];
  /** the locks' own boxes this frame. A lock that would stand over a word of his ring, or over another lock, floats up until it is clear */
  const lockBoxes: Box[] = [], lockSeen = locks.map(() => 0), lockShown: boolean[] = [];
  /** (task ST3) where the one circle floats in the picture, from its place over the water: it drifts aside from whatever else is there */
  const lockOff = { x: 0, y: 0, tx: 0, ty: 0, at: -9 }, sealBox = (): Box[] => { const V = viewAt(o.camera, preAt.set(S.at[0], g() + 2.4, S.at[1]), preV), r = 3.3; return preV.z > -1 ? [] : [{ x0: (preV.x - r) / V.w, x1: (preV.x + r) / V.w, y0: (preV.y - r) / V.h, y1: (preV.y + r) / V.h }]; };
  const lockR = new T.Vector3(), lockAt = new T.Vector3(), boxAt = new T.Vector3();   // (task ST3)
  /** (task ST3, V6-13) the heads of the people here, as boxes of the frame: no word of his ring is written over a face */
  const faceBoxes = (): Box[] => srcs.flatMap(q => { if (q.s.kind !== 'person') return []; const V = viewAt(o.camera, boxAt.set(q.at.x, g() + 1.2, q.at.z), preV); if (preV.z > -1) return []; const x = preV.x / V.w, y = preV.y / V.h; return [{ x0: x - .3 / V.w, x1: x + .3 / V.w, y0: y - .3 / V.h, y1: y + .35 / V.h }]; });
  const frogBox = (): Box[] => { const d = srcs.find(q => q.s.look === 'frog'); if (!d) return []; const V = viewAt(o.camera, boxAt.set(d.at.x, g() + .45, d.at.z), preV); if (preV.z > -1) return []; const x = preV.x / V.w, y = preV.y / V.h; return [{ x0: x - 1 / V.w, x1: x + 1 / V.w, y0: y - .4 / V.h, y1: y + .5 / V.h }]; };   // (task ST3)
  let lockWas = 0, freshAt = -9;   // (task ST3)
  /** (task ST3, V5-36) the lodge's roof: the circle was gold on pale gold there */
  const roofBox = (): Box[] => { const d = srcs.find(q => q.s.look === 'door'); if (!d) return []; const V = viewAt(o.camera, boxAt.set(d.at.x, g() + 3, d.at.z), preV); if (preV.z > -1) return []; const x = preV.x / V.w, y = preV.y / V.h; return [{ x0: x - 1.9 / V.w, x1: x + 1.9 / V.w, y0: y - 1.6 / V.h, y1: y + 1.7 / V.h }]; };
  function tickLocks(dt: number) {
    if (opened !== lockWas) { lockWas = opened; freshAt = clock; }   // (task ST3) the next circle comes once the last has gone: the two were written over each other
    lockBoxes.length = lockShown.length = 0; const words = open ? ring.words : [], cross = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
    locks.map((_, i) => i).sort((a, b) => Number(b === opened) - Number(a === opened) || a - b).forEach(i => {
      const L = locks[i], A = INWARD.locks[i].at; if (i !== opened || solved) { lockSeen[i] = 0; return; } if (!L.root.visible || L.opened) return;   // (task ST3)
      const V = viewAt(o.camera, lockAt.set(pc.x + A[0], g() + A[1], pc.z + A[2]), preV), x = preV.x / V.w, y = preV.y / V.h, r = L.radius / V.h, rx = L.radius / V.w; if (preV.z > -.5) return;
      // (task ST3) the nearest place to its own where nothing else stands: not the ring, not a line, nobody's head, not the seal behind. It keeps the one it has while that is free
      const box = (dx: number, dy: number, m = 0): Box => ({ x0: x + dx - rx - m, x1: x + dx + rx + m, y0: y + dy - r - m, y1: y + dy + r + m }), arc = open && ring.openness > .2 ? ring.taken.slice(0, 1) : [];
      const inWay = [...words, ...arc, ...onHim(o.zip()), ...srcs.flatMap(q => q.box ? [q.box] : []), ...sealBox(), ...faceBoxes(), ...roofBox()], free = (dx: number, dy: number, m: number) => { const b = box(dx, dy, m); return b.x0 > -.49 && b.x1 < .49 && b.y1 < .48 && b.y0 > -.12 && !inWay.some(w => cross(b, w)); };
      if (!free(lockOff.tx, lockOff.ty, 0) && clock > lockOff.at + .35) { let best = 1e9, bx = lockOff.tx, by = lockOff.ty; for (let a = -14; a <= 14; a++) for (let b = -6; b <= 8; b++) { const dx = a * .05, dy = b * .045, cost = Math.hypot(dx, dy * 1.3) + .45 * Math.hypot(dx - lockOff.tx, dy - lockOff.ty); if (cost < best && free(dx, dy, .012)) { best = cost; bx = dx; by = dy; } } lockOff.at = clock; lockOff.tx = bx; lockOff.ty = by; }
      { const m = Math.min(1, dt * 4.5); lockOff.x += (lockOff.tx - lockOff.x) * m; lockOff.y += (lockOff.ty - lockOff.y) * m; }
      L.root.position.copy(lockAt).addScaledVector(lockR.setFromMatrixColumn(o.camera.matrixWorld, 0), lockOff.x * V.w).addScaledVector(lockR.setFromMatrixColumn(o.camera.matrixWorld, 1), lockOff.y * V.h);
      // (on its way there, or with speech gliding past, it is away for that moment: two things written over each other cannot be read)
      const now = box(lockOff.x, lockOff.y), over = [...words, ...speech, ...sealBox() /* (task ST3) and never over the seal, not for a moment as the lens turns */].some(w => cross(now, w)); lockSeen[i] = Math.max(0, Math.min(1, lockSeen[i] + (over || clock < freshAt + 1.2 ? -dt * 9 : dt * 3))); lockBoxes.push(now); lockShown.push(lockSeen[i] > .3);
    });
  }
  const onHim = (z: T.Vector3): Box[] => { const V = viewAt(o.camera, preAt.set(z.x, z.y + .92, z.z), preV); return preV.z > -.5 ? [] : [{ x0: (preV.x - .36) / V.w, x1: (preV.x + .36) / V.w, y0: (preV.y - .92) / V.h, y1: (preV.y + .95) / V.h }]; };   // (task IN1)
  const stands = (ws: string[]) => { const R = words(), least = Math.min(4, ws.length); for (let i = 0; i + least <= ws.length; i++) for (let j = 0; j + least <= R.length; j++) { let n = 0; while (n < least && ws[i + n] === R[j + n]) n++; if (n === least) return true; } return false; };   // (task IN1)
  function tickPres(z: T.Vector3, dt: number) {
    // (task PS1, second round) one thing to read at a time: while anyone speaks by the water the hanging lines are away (the one who
    // speaks was saying the same words twice); at the seal, where he has to read them against its beat, they only keep clear of speech
    const hush = !api.forceOpen && speech.length > 0, placed: Box[] = open ? [...ring.taken, ...lockBoxes, ...speech, ...onHim(z)] : [...lockBoxes /* (task ST3) */, ...speech, ...onHim(z)]; let shown = 0;   // (task IN1)
    // (task SB3, IN1-D1) nor over his own head and chest, where the lens has him before a speaker
    { const V = viewAt(o.camera, preAt.set(z.x, z.y + 1.5, z.z), preV); if (preV.z < -.6) placed.push({ x0: (preV.x - .2) / V.w, x1: (preV.x + .2) / V.w, y0: (preV.y - .45) / V.h, y1: (preV.y + .5) / V.h }); }   // (task SB3)
    const onRibbon = ` ${words().join(' ')} `;   // (task SB3)
    // (task SM1, SB1-D6) a line that hung just over the ribbon's own words read as one more row of them: by the pool it hangs clear of the whole arc, with air
    // between (higher if need be), and only where the frame has no such room does it come as near as before
    const arc = open && !api.forceOpen ? ring.arc : null, arcs: Box[] = [...(arc ? [{ ...arc, y1: arc.y1 + PRE.air }] : []), ...(api.forceOpen || solved ? [] : [...sealBox(), ...frogBox()]) /* (task ST3) a line at the pool hangs beside the seal and the frog's letters, not on them, where the frame has the room */];
    const given = api.offers && SEAL.sources.some(s => s.lines.some(l => { const ws = wordsOf(l) as string[]; return stands(ws) && ghosts.some(x => x.usable && ws.includes(x.word)); }));   // (task SB3, WORDS-2)
    const order = srcs.map(S => ({ S, d: Math.hypot(z.x - S.at.x, z.z - S.at.z) })).sort((a, b) => a.d - b.d);
    for (const { S, d } of order) {
      const line = S.s.lines[S.turn % S.s.lines.length], ws = wordsOf(line) as string[], key = line;
      const seal = SEAL.sources.includes(S.s), want = api.active && !hush && d < PRE.near && (seal ? !api.sealed && !api.away /* (task ST3) */ : !solved && !(open && onRibbon.includes(` ${ws.slice(-INWARD.ribbon).join(' ')} `)) /* (task SB3, IN1-D1: every word of it is on his ribbon still, so it stood in the picture twice; it hangs again once a word of it has gone) */) && S.poke > 3.6 && !(open && !seal && stands(ws)) && shown < (open ? PRE.most : 1);   // (before his ring opens only the nearest speaks up: his own line is heard then)   // (task IN1)
      if (S.pre.userData.key !== key) {
        for (const p of S.preWords) p.dispose(); S.preWords.length = 0; S.preRows.length = 0; S.preK = 0; S.pre.userData.key = key;
        const cut = line.split(/(?<=[.!?])\s+/).length === 2 ? wordsOf(line.split(/(?<=[.!?])\s+/)[0]).length : line.length > PRE.rowChars ? Math.ceil(ws.length / 2) : ws.length;
        ws.forEach((w, i) => { const m = litWord(w + (i === ws.length - 1 && /…\s*$/.test(line) ? '…' : ''), 'heard'); m.mesh.userData.bare = w; m.mesh.renderOrder = 28; S.pre.add(m.mesh); S.preWords.push(m); S.preRows.push(i < cut ? 0 : 1); });
      }
      let ok = false; S.box = null;
      if (want) {
        const V = viewAt(o.camera, preAt.copy(S.at).setY(g() + S.top + .2), preV), f = Math.max(PRE.least, PRE.height * V.h), rows = [0, 1].map(r => S.preWords.filter((_, i) => S.preRows[i] === r)).filter(r => r.length);
        let wide = 0; rows.forEach((row, ri) => { const ow = row.map(m => m.widthAt(f)), gap = f * .32, total = ow.reduce((a, b) => a + b, 0) + gap * (row.length - 1); wide = Math.max(wide, total); let x = -total / 2;
          row.forEach((m, i) => { m.size(f); m.dress(o.met.has(m.mesh.userData.bare) ? 'own' : 'heard'); m.mesh.position.set(x + ow[i] / 2, (rows.length - 1 - ri) * f * 1.15, 0); x += ow[i] + gap; }); });
        const cx = preV.x / V.w, cy = preV.y / V.h, hw = wide / V.w / 2, up = (rows.length - 1) * f * 1.15 / V.h + f * .6 / V.h, inFront = preV.z < -1.2;
        const free = (l: number, tight = false) => { const b: Box = { x0: cx - hw, x1: cx + hw, y0: cy + l - f * .6 / V.h, y1: cy + l + up }; return inFront && b.y1 < .462 && b.y0 > -.46 /* (task ST3) nor off the foot of the frame */ && b.x0 > -.495 && b.x1 < .495 && !(tight ? placed : [...placed, ...arcs]).some(p => p.x0 < b.x1 + .01 && p.x1 > b.x0 - .01 && p.y0 < b.y1 + .01 && p.y1 > b.y0 - .01) ? b : null; };   // (task IN1)
        // (where it hung last, if that is still free: it does not hop)
        for (const [l, tight] of [...[S.preUp, ...PRE.lift, ...(arc ? PRE.over : [])].map(l => [l, false] as const), ...(arcs.length ? [S.preUp, ...PRE.lift].map(l => [l, true] as const) : [])]) { const b = free(l, tight); if (b) {   /* (task SM1) */ if (l !== S.preUp && S.preK > .05) break; S.preUp = l; placed.push(b); S.box = b; shown++; ok = true; break; } }
        preAt.y += S.preUp * V.h; S.pre.position.copy(preAt); S.pre.quaternion.copy(o.camera.quaternion);
      }
      S.back = (S.back ?? 0) + ((api.offers && (given || stands(ws)) ? 1 : 0) - (S.back ?? 0)) * Math.min(1, dt * 5);   // (task SB3, WORDS-2)
      S.preK = Math.max(0, Math.min(1, S.preK + (ok ? dt * 2.2 : -dt * (hush ? 10 : 4)))); S.pre.visible = S.preK > .01;
      for (const p of S.preWords) p.mat.opacity = S.preK * .95 * (1 - .62 * (S.back ?? 0)) /* (task SB3) */;
      const y0 = g() + S.top - .1, y1 = S.pre.position.y - .16; S.stem.visible = S.pre.visible && y1 > y0 + .1; if (S.stem.visible) { S.stem.position.set(S.at.x, (y0 + y1) / 2, S.at.z); S.stem.scale.y = y1 - y0; (S.stem.material as T.MeshBasicMaterial).opacity = S.preK * .55; }
    }
  }
  // (task SB3, AS1226-03, WORDS-2) at the seal, while he has a word to say, a speaker's line steps back if he has it on his ribbon already, and every line does when a line he has there
  // is what gives him the word; a line he has still to touch keeps its strength and its mark
  // (task ST3) the one thing for the hand: a small mark at the head of the line he is near enough to touch (a key's letter with a keyboard, a ring spreading for a finger)
  const mark = handTouchMark() /* (task ST3, C-01) */; root.add(mark.root);   // (task ST3)
  function tickMark(dt: number) {   // (task ST3)
    const S = api.active && !flying.length && !speech.length ? near() : null, on = !!S && !!S.box && S.preK > .5 && (S.back ?? 0) < .5 /* (task SB3) */; if (on) { const V = viewAt(o.camera, S!.pre.position, preV), f = Math.max(PRE.least, PRE.height * V.h); mark.root.position.copy(S!.pre.position).addScaledVector(lockR.setFromMatrixColumn(o.camera.matrixWorld, 0), (S!.box!.x0 - S!.box!.x1) / 2 * V.w - f * .95); mark.root.quaternion.copy(o.camera.quaternion); mark.size(f * 1.25); }   // (task ST3)
    mark.tick(dt, on); /* (task ST3, C-01) the hand that is playing decides what it shows */   // (task ST3)
  }   // (task ST3)
  // (task ST3) Zip minds: he turns to whoever speaks and listens, his face opens when the word the circle wants comes up on his ring, he lights up when it goes home and winces when it does not
  let minds = 0, knew = false; const mind = (face: string | null, act: string | null, secs: number, look?: T.Vector3) => { const v = Z.__vlZipV3 as unknown as { express?(n: string | null, s?: number): void; act?(n: string | null, o?: object): void } | null; v?.express?.(face, .3); if (act) v?.act?.(act, { blend: .3, secs }); if (look) Z.__vlZipLook?.(look); letGo ??= Z.__vlZipNotices?.hold?.('pool') ?? null; minds = clock + secs; };   // (task ST3)
  function tickMind() {   // (task ST3)
    if (minds && clock > minds) { minds = 0; (Z.__vlZipV3 as unknown as { express?(n: string | null, s?: number): void } | null)?.express?.(null, .8); if (!helping) { Z.__vlZipLook?.(null); letGo?.(); letGo = null; } }   // (task ST3)
    const top = open && !solved && !api.forceOpen ? ghosts[0] : undefined, knows = !!top && !flying.length && ghosts.some(x => x.word === INWARD.locks[opened]?.word && x.usable && x.count === top.count);   // (task ST3)
    if (knows && !knew) mind('wonder', null, 3.2, locks[opened].root.position.clone()); knew = knows;   // (task ST3)
  }   // (task ST3)
  const trace = buildMiraTrace({ root, ground: g, water: () => g() + .02, seal: new T.Vector3(S.at[0], g(), S.at[1]), ripple: (x, z, k) => pond.ripple(x, z, k), sound: () => sfx.whoosh() });   // (task ST3) Mira's page, going on ahead
  const timers: { t: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => timers.push({ t: clock + s, fn });
  /** he says a ghost (the only way he speaks here) */
  let typing = -9;   // (task ST3)
  const L0 = () => !api.duelSay && !solved && !!INWARD.locks[opened], first = (gh: Ghost) => gh.count === ghosts[0]?.count;   // (task IN1)
  function sayGhost(w: string): boolean {   // (task IN1)
    const gh = ghosts.find(x => x.word === w);
    if (!gh || !gh.usable) { if (gh && L0()) help.miss(); sfx.hmm(); return false; }   // (task IN1)
    const from = ring.ghostAt(w) ?? o.zip().clone().setY(o.zip().y + 2.3), L = locks[opened], want = INWARD.locks[opened]?.word;
    if (api.duelSay) { const s0 = since, to = api.duelSay(w); push(w, 'said'); if (since !== s0) since = ids;   /* (task PS1: the word that ended an exchange is put away with it) */ sfx.speak(1); if (to) flyGlyph(w, from, () => to.clone(), '#fff6d8', .8, () => sfx.grain()); return true; }
    push(w, 'said'); sfx.speak(1);
    if (L && w === want) {
      const ok = first(gh); if (!ok) help.miss();   // (task IN1)
      flyGlyph(w, from, () => L.root.position.clone(), ok ? '#fff6d8' : '#a99cc8', .8, () => { if (locks[opened] !== L) return; /* (task ST3, D1-05) it was said to this circle and no other */ L.hit(ok);
        if (ok) { const p = L.root.position; pond.ripple(pc.x, pc.z, 1.4); later(.25, () => pond.ripple(pc.x + .5, pc.z - .4, 1)); mind('delight', 'JoyArms', 2.4, p.clone()); { const n = ids; later(1.9, () => { if (!solved && !api.forceOpen && ids === n) ribbon.length = 0; }); } /* (task ST3: answered: his ring folds away, and the next one's voices hang over their speakers again) */ sfx.ripple(opened); o.burst(L.root.position.clone(), 30, 2, '#ffd36b'); opened++; if (opened >= locks.length) { solved = true; later(1.2, () => { o.onGhosts(); o.bark(INWARD_LINES.ghosts, 3.2); }); closeAt = clock + 4.5; } }
        else { mind('loss', 'HeadShake', 1.5); /* (task ST3) */ sfx.hmm(); flyGlyph(w, L.root.position.clone(), () => o.zip().clone().setY(o.zip().y + 1.1), '#a99cc8', .75); o.bark(INWARD_LINES.thin.replace('{w}', w), 2.6); } });   // (task IN1)
    } else if (L) { help.miss(); const hit = L.root.position.clone(); flyGlyph(w, from, () => hit.clone(), '#d8cce8', .55, () => {   // (task IN1)
      L.hit(false); mind('loss', 'HeadShake', 1.5); /* (task ST3) */ sfx.hmm(); const at = new T.Vector3(pc.x + (hit.x - pc.x) * .6, g() + .85, pc.z + (hit.z - pc.z) * .3 + .3), eaten = life?.feed(at, .95, () => sfx.grain()); if (!eaten) at.y = g() + .06;   // (task IN1)
      flyGlyph(w, hit, () => at.clone(), '#d8cce8', .95, () => { if (!eaten) { life?.plop(at.x, at.z); sfx.grain(); } }); }); }   // (task IN1)
    return true;
  }
  // taps: a ghost says it; a thing near him is touched (tap it, or E on a keyboard; digits say the ghosts by rank)
  const pv = new T.Vector3();
  // (task PS1, second round) a source's own reach counts for the tap and for the key; of those in reach, the one he is furthest inside of
  const tapReach = (S: Src) => Math.max(3.2, S.s.reach ?? 0), keyReach = (S: Src) => Math.max(2.6, S.s.reach ?? 0);
  const near = () => { if ((window as unknown as { __vlPlay?: { riding: unknown } }).__vlPlay?.riding) return null; /* (task SB3, HANDS-3 from RD1) carried: E is the ride's, and no line shows its mark */ const z = o.zip(); let best: Src | null = null, bd = 1; for (const S of srcs) { const d = Math.hypot(z.x - S.at.x, z.z - S.at.z) / keyReach(S); if (d < bd) { bd = d; best = S; } } return best; };
  // (task ST3) a thing tapped from a little too far off: the tap walks him to it, and it speaks once he is there
  let want: Src | null = null, wantTill = 0; const FAR = 9;
  const tickWant = () => { if (!want) return; const z = o.zip(); if (clock > wantTill || !api.active) want = null; else if (Math.hypot(z.x - want.at.x, z.z - want.at.z) < tapReach(want) * .9) { const S = want; want = null; touch(S); } };
  // (task ST3, D1-06) a thumb set down on the walking stick's ground is the stick's; only a short tap there, once it is lifted, is a touch on what is drawn under it
  let thumb: { id: number; x: number; y: number; t: number } | null = null;
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && (e.target as HTMLElement | null)?.closest?.('.stick-zone')) { want = null; thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; return; }
    tapAt(e, false);
  };
  const onUp = (e: PointerEvent) => { const p = thumb; if (!p || p.id !== e.pointerId) return; thumb = null; if (e.type === 'pointerup' && performance.now() - p.t < 260 && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14) tapAt(e, true); };
  const tapAt = (e: PointerEvent, late: boolean) => {
    const eat = () => { if (!late) { e.stopPropagation(); e.preventDefault(); } };   // (the stick has to see its own release)
    want = null; if (!api.active) return;
    const hit = open ? ring.pick(e.clientX, e.clientY, o.host) : null;
    if (hit) { eat(); sayGhost(hit); return; }
    const r = o.host.getBoundingClientRect(), z = o.zip();
    for (const S of srcs) { const off = Math.hypot(z.x - S.at.x, z.z - S.at.z), far = off > tapReach(S); if (off > FAR) continue;   // (task ST3)
      { const b = S.box, x = (e.clientX - r.left) / r.width - .5, y = .5 - (e.clientY - r.top) / r.height; if (b && x > b.x0 - .01 && x < b.x1 + .01 && y > b.y0 - .02 && y < b.y1 + .02) { if (far) { want ??= S; wantTill = clock + 5; continue; } want = null; eat(); touch(S); return; } }   // (its hanging line is part of it)
      pv.copy(S.at).setY(g() + S.top * .5).project(o.camera); if (pv.z > 1) continue;
      const sx = r.left + (pv.x * .5 + .5) * r.width, sy = r.top + (-pv.y * .5 + .5) * r.height; if (Math.hypot(e.clientX - sx, e.clientY - sy) < (far ? 45 : 70)) { if (far) { want ??= S; wantTill = clock + 5; continue; } want = null; eat(); touch(S); return; } }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && open && e.isTrusted && !inputMode.touch) typing = clock;   // (task ST3) with a keyboard he may write the word, as he has all level long
    if (!api.active || (document.activeElement as HTMLElement | null)?.matches?.('input,textarea')) return;
    if (e.repeat) return;   // (task ST3, D1-04) a held key says it once
    if (e.key === 'e' || e.key === 'E') { const S = near(); if (S) { touch(S); e.preventDefault(); } }
    if (open && (api.forceOpen || !flying.length) /* (task ST3, D1-05) only while they are there to be read */ && /^[1-4]$/.test(e.key)) { const gh = ghosts[+e.key - 1]; if (gh) { sayGhost(gh.word); e.preventDefault(); } }
  };
  window.addEventListener('pointerdown', onDown, true); window.addEventListener('keydown', onKey); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', onUp, true);

  const api = {
    /** (task ST3) the seal's speakers hang out no lines now */ away: false, /** (task ST3) the seal gives way */ opening: false, trace,
    root, ribbon, srcs, locks, pool: pc, life, quiet, /* (task QI1) */ help,   // (task IN1)
    /** a saved game comes back: the locks as they stood, with no sound, line or burst (src/city/play-return.ts; called after enable()) */   // (task IN1)
    restore(s: { opened?: number; solved?: boolean }) { opened = s.solved ? locks.length : Math.max(0, Math.min(locks.length - 1, Math.floor(s.opened ?? 0))); solved = !!s.solved; if (opened) { listened = openedOnce = true; } closeAt = clock; for (let i = 0; i < opened; i++) { locks[i].hit(true); locks[i].tick(9, o.camera, false, 0); } },   // (task IN1)
    /** (task PS1) the ground his ring and its words take on the page (px), for whoever letters speech over it */
    region() { const w = o.host.clientWidth, h = o.host.clientHeight, up = ring.arc;
      const R: Box[] = [...(open ? [...ring.words, ...(up && !api.forceOpen ? [up] : []), ...lockBoxes, ...(api.forceOpen ? [] : onHim(o.zip()))] : []), ...(api.forceOpen ? srcs.flatMap(S => S.box && S.preK > .05 ? [S.box] : []) : [])];   // (task IN1)
      return R.map(r => ({ x0: (r.x0 + .5) * w, x1: (r.x1 + .5) * w, y0: (.5 - r.y1) * h, y1: (.5 - r.y0) * h })); },
    /** (task PS1, second round) the boxes (px) of the speech that is up now, from whoever letters it */
    /** (task SB3) px box of writing that stands behind his ring (the seal's face), or null */
    writing(b: { x0: number; x1: number; y0: number; y1: number } | null) { const w = o.host.clientWidth || 1, h = o.host.clientHeight || 1; ring.written = b && { x0: b.x0 / w - .5, x1: b.x1 / w - .5, y0: .5 - b.y1 / h, y1: .5 - b.y0 / h }; },
    speaking(px: { x0: number; x1: number; y0: number; y1: number }[]) { const w = o.host.clientWidth || 1, h = o.host.clientHeight || 1; speech = px.map(b => ({ x0: b.x0 / w - .5, x1: b.x1 / w - .5, y0: .5 - b.y1 / h, y1: .5 - b.y0 / h })); },
    /** (test hook) what is written round him this frame, by kind, as boxes of the frame */
    laid: () => ({ wanted: lockSeen[opened] ?? null, inFrame: !!locks[opened] && (viewAt(o.camera, locks[opened].root.position, preV), preV.z < 0 && Math.abs(preV.x) < viewAt(o.camera, locks[opened].root.position, preV).w * .48), words: open && ring.openness > .5 ? ring.words : [], locks: open ? lockBoxes.filter((_, n) => lockShown[n]) : [], lines: srcs.flatMap(S => S.preK > .2 && S.box ? [S.box] : []), speech: [...speech] }),
    /** how near he must be to touch it (m): by a tap, by the key */
    reachOf(id: string) { const S = srcs.find(x => x.s.id === id); return S ? { tap: tapReach(S), key: keyReach(S) } : null; },
    /** (task ST3) his say line may stand open while the ring is: he asked for it with Enter */ mayType(isOpen: boolean) { if (isOpen && typing > -9 && (clock - typing < 1.2 || typing === 0)) { typing = 0; return true; } if (!isOpen && typing === 0) typing = -9; return false; },
    get open() { return open; }, get opened() { return opened; }, get solved() { return solved; },
    get ghosts() { return ghosts.map(x => ({ word: x.word, count: x.count, rank: x.rank, usable: x.usable })); },
    get words() { return words(); },
    /** the way is walkable (he is over the gap): the slabs, the pool's rim, the seal's platform */
    active: false,
    enable() {
      if (api.active) return; api.active = true;
      for (const [x, z, r] of quiet.solids) addSolidCircle(x, z, r);   // (task QI1)
      for (const s of srcs) if (s.s.solid) addSolidCircle(s.at.x, s.at.z, s.s.solid);   // (task ST3, V6-03) he stood in the lap of the one asleep by the seal
      for (const [x, z, r] of [...INWARD_WAY.path, ...INWARD_WAY.path2]) addWalkRegion(x, z, r);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = (P.r + P.rim) / 2 + .05; addWalkRegion(pc.x + Math.cos(a) * rr, pc.z + Math.sin(a) * rr, (P.rim - P.r) / 2 + .1); }
      addWalkRegion(S.centre[0], S.centre[1], S.r - .2);
      for (const [x, z, r] of [[2.5, -36.4, 1.4], [2.5, -41.2, 1.3]] as const) addWalkRegion(x, z, r);   // (the bridges' ends onto the isles)
    },
    openBeyond() { quiet.thaw(1, !quiet.told); /* (task QI1) */ beyond.visible = true; addWalkRegion(S.at[0], S.at[1], 1.6); for (const [x, z, r] of INWARD_WAY.beyond) addWalkRegion(x, z, r); },
    touch: (id: string) => { const S = srcs.find(x => x.s.id === id); if (S) touch(S); return !!S; },
    sayGhost, /** (task HN1) where a guess stands on his ring */ ghostAt: (w: string) => ring.ghostAt(w),
    /** a line typed or said while the ring is open: only a ghost can be said */
    sayTyped(text: string) { const ws = wordsOf(text); const w = ws[ws.length - 1]; if (!w) return; if (!ghosts.some(x => x.word === w)) { sfx.hmm(); if (L0()) help.miss(); mind('loss', 'HeadShake', 1.3); return; } sayGhost(w); },   // (task ST3)
    onHeard: null as null | ((line: string, id: string) => void),
    /** (the seal) the ring stays open; a ghost said goes to the duel, which returns where the word flies */
    forceOpen: false, duelSay: null as null | ((w: string) => T.Vector3 | null),
    /** (task PS1, AV4 S01) an exchange is over: the words said so far keep their pearls and lose their lettering, and nothing
     *  is offered after them until something new is said or heard */
    settle() { since = ids; },
    /** the seal is broken: its speakers' lines are put away */
    sealed: false, /** (task SB3, WORDS-3) at the seal, he has a word on offer now */ offers: false,
    /** a word put on his ribbon from outside (the seal said it) */
    pushWord(w: string, kind: Heard['kind'] = 'heard') { push(w, kind); },
    flyGlyph, later, get busy() { return flying.length > 0 || timers.length > 0; },
    tick(dt: number) {
      clock += dt; pond.tick(dt); /* (task WL1) */ quiet.tick(dt); /* (task QI1) */ lifeDt += dt; awake = (api.active && Math.hypot(o.zip().x - pc.x, o.zip().z - pc.z) < 34) || lifeDt >= .25; if (awake) { life?.tick(lifeDt); lifeDt = 0; } if (!life && clock > ringAt) { ringAt = clock + 1.7; const F = srcs.find(q => q.s.look === 'fisher'), f = F?.obj.getObjectByName('fishing-line'); if (f) { f.localToWorld(tip.set(0, -.65, 0)); const up = tip.y - g() - .01; if (up > .02) { f.scale.y *= 1 + up / (1.3 * f.scale.y); f.position.y -= up / 2; } pond.ripple(tip.x, tip.z, .8); rings[ringN = (ringN + 1) % rings.length].userData.at = clock; rings[ringN].position.set(tip.x, g() + .035, tip.z); } }   // (task IN1)
      for (const r of rings) { const k = (clock - r.userData.at) / 3.2, on = k >= 0 && k < 1; r.visible = on; if (on) { r.scale.setScalar(.06 + .62 * Math.sqrt(k)); (r.material as T.MeshBasicMaterial).opacity = .6 * (1 - k) * (1 - k); } } /* (task WL1, WL1-R13: a ring where the line goes in) */
      for (const e of timers.filter(x => x.t <= clock)) { timers.splice(timers.indexOf(e), 1); e.fn(); }
      const z = o.zip(), dPool = Math.hypot(z.x - pc.x, z.z - pc.z);
      const want = api.active && ((!solved && dPool < INWARD.openWithin && ribbon.length > 0 /* (task ST3: first the place, one circle, one voice; the ring comes with the first words he hears) */) || api.forceOpen);
      { const v = dt > 0 ? Math.hypot(z.x - wasAt.x, z.z - wasAt.z) / dt : 0; wasAt.copy(z); strides = Math.max(0, Math.min(.6, strides + (v > .8 ? dt : -dt * 1.6))); }   // (task ST3)
      if (want && !open) { open = true; if (!openedOnce) { openedOnce = true; later(.6, () => o.bark(INWARD_LINES.open, 2.8)); } sfx.whisper(); }
      if (open && (!want && !(solved && clock < closeAt))) open = false;
      if (solved && clock >= closeAt && !api.forceOpen) open = false;
      helpTick(); ghosts = ghostsOf(o.engine, words(), usable, INWARD.ghosts);   // (task IN1)
      // a wanted word that comes next but is no longer his to say
      const want3 = INWARD.locks[opened]?.word, dark = ghosts.find(x => x.word === want3 && !x.usable);
      if (open && dark && !flying.length && !timers.length && fadedSaid !== words().join(' ')) { fadedSaid = words().join(' '); o.bark(INWARD_LINES.faded.replace('{w}', dark.word), 3); }
      const rb = ribbon.map(r => ({ id: r.id, word: r.word, old: r.id < since, mine: o.met.has(r.word), inner: Math.min(1, .35 + (o.metCount.get(r.word) ?? 1) * .18) }));
      const onR = new Set(words()), knows = [...o.met].filter(w => !onR.has(w)).slice(-9).map(w => ({ word: w, inner: Math.min(1, .3 + (o.metCount.get(w) ?? 1) * .18) }));
      ring.lead = api.forceOpen || (ring.lead && ring.openness > 0) /* (WORDS-4: until it has closed) */; api.offers = api.forceOpen && ghosts.some(x => x.usable) && !rb[rb.length - 1]?.old; const firstOwn = api.offers ? ghosts.findIndex(x => x.usable) : -1 /* (WORDS-1) */;   // (task SB3, AS1226-03)
      ring.keys = !inputMode.touch; ring.faces = faceBoxes(); /* (task ST3, V6-13) */ { const F = srcs.find(q => q.s.look === 'frog'), b = F && open && !api.forceOpen && Math.hypot(z.x - F.at.x, z.z - F.at.z) > tapReach(F) ? frogBox()[0] : undefined; if (F) F.obj.userData.duck = !!b && ring.words.some(w => w.x0 < b.x1 && w.x1 > b.x0 && w.y0 < b.y1 && w.y1 > b.y0); } /* (task ST3) */ ring.update(dt, z, open && (strides < .35 || api.forceOpen || flying.length > 0) /* (task ST3) */, rb, knows, open && !rb[rb.length - 1]?.old && !(solved && !api.forceOpen) && (api.forceOpen || !flying.length) /* (task ST3, V5-32) first the line, then what could follow it */ ? ghosts.map((x, i) => ({ ...x, rank: firstOwn >= 0 ? (x.usable && x.count === ghosts[firstOwn].count ? 0 : Math.max(1, x.rank)) /* (task SB3, WORDS-1: the first he can say leads; SEAL2-5: and whatever is as likely, as at the pool) */ : !api.forceOpen && first(x) ? 0 : x.rank, own: o.met.has(x.word) })) : []);   // (task IN1)
      locks.forEach((L, i) => { L.root.visible = api.active && (L.opened || (i === opened && dPool < PRE.near + 1.5)); L.tick(dt, o.camera, i === opened, L.opened ? 1 : lockSeen[i]); });   // (task ST3) one circle: the next comes when this one is answered
      tickLocks(dt); tickPres(z, dt); tickMark(dt); tickWant(); tickMind(); trace.tick(dt, { active: api.active, solved, opening: api.opening, near: dPool });   // (task ST3)
      // (task GI1) no ring of light at its feet: within his reach it stirs (the frog hops, the reeds rustle, the boat rocks), and a person looks round at him
      for (const S of srcs) { S.poke += dt; S.stir += dt; const d = Math.hypot(z.x - S.at.x, z.z - S.at.z), on = api.active && d < tapReach(S) - (S.near ? -.4 : .1); if (on !== S.near) { S.near = on; if (on) { S.stir = 0; sfx.grain(); } S.look?.(on ? eyes : null); }
        if (awake) S.anim(clock, Math.min(S.poke, S.stir)); }   // (task IN1)
      eyes.copy(z).setY(z.y + 1.4);
      for (const f of [...flying]) { f.t += dt; const k = Math.min(1, f.t / f.dur), to = f.to(); f.m.position.lerpVectors(f.from, to, k * k * (3 - 2 * k)); f.m.position.y += Math.sin(k * Math.PI) * .5; f.m.quaternion.copy(o.camera.quaternion); f.m.scale.setScalar(Math.max(1, .062 * viewAt(o.camera, f.m.position, preV).h / .28)); /* (task SB3) */
        setHolo(f.m.material as T.Material, { opacity: 1 - Math.max(0, k - .85) * 6 }); if (k >= 1) { f.m.removeFromParent(); f.m.geometry.dispose(); (f.m.material as T.Material).dispose(); flying.splice(flying.indexOf(f), 1); f.end?.(); } }
    },
    dispose() { helpEnd(); life?.dispose(); window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('keydown', onKey); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', onUp, true); /* (task ST3) */ ring.dispose(); trace.dispose(); quiet.dispose(); /* (task QI1) */ root.removeFromParent(); },   // (task IN1)
  };
  void o.fly;
  return api;
}
export type Inward = ReturnType<typeof buildInward>;
