import * as T from 'three';
import { sfx } from '../sfx';
import type { Guide } from '../guide';
import type { Ngram } from '../kit/ngram';
import { addWalkRegion } from '../facade';
import { glyph, setHolo } from '../kit/holo';
import { glowTexture } from '../kit/letter-creature';
import { ghostsOf, readable, wordsOf, type Ghost } from '../kit/inward-rules';
import { inwardRing, lockOfLight, type LockOfLight } from '../kit/inward-ring';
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
export interface MadePerson { root: T.Group; act: ((bones: Record<string, T.Bone>, dt: number) => void) | null; update(dt: number, moving: number, reduced: boolean, still?: number): void; setBase(n: 'Idle' | 'Talk' | 'Stroll'): void; feel(n: string | null): void }
/** the things by the water and by the seal as made things: the frog is a letter creature, the lily a painted flower on its
 *  pad, the boat the painted boat, the heron a tall painted bird, the fisher a townsperson sat on a stool with a rod, the
 *  sleeper one lying on the painted bench; the reeds and the door stay shapes (they are the place, not speakers to meet) */
export function madeOf(look: InwardSource['look'], mk: NonNullable<InwardOpts['makers']>, seed: number): { obj: T.Group; top: number; anim: (t: number, poke: number) => void } | null {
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
    return { obj: gr, top: 1.2, anim: t => { gr.rotation.y = Math.sin(t * .4) * .2; } };
  }
  if (look === 'boat') {
    const b = mk.thing('boat'); if (!b) return null; gr.add(b);
    const bb = new T.Box3().setFromObject(b); const top = Math.max(1.2, bb.max.y + .3);
    return { obj: gr, top, anim: (t, poke) => { b.rotation.z = Math.sin(t * 1.1) * .04 + Math.sin(poke * 9) * .08 * Math.max(0, 1 - poke); b.position.y = Math.sin(t * .8) * .03; } };
  }
  if (look === 'heron') {
    const b = mk.thing('bird'); if (!b) return null; const bb = new T.Box3().setFromObject(b), h = Math.max(.1, bb.max.y - bb.min.y);
    b.scale.multiplyScalar(1.1 / h); b.position.y = .75; gr.add(b);
    for (const s of [-1, 1]) { const leg = new T.Mesh(new T.CylinderGeometry(.014, .014, .8, 6), lam('#3e3a44')); leg.position.set(0, .4, s * .07); gr.add(leg); }
    return { obj: gr, top: 2.1, anim: (t, poke) => { b.rotation.y = Math.sin(t * .3) * .3 + Math.sin(Math.min(1, poke) * Math.PI) * .5; b.position.y = .75 + Math.sin(t * 1.7) * .02; } };
  }
  if (look === 'fisher' || look === 'sleeper') {
    const p = mk.person(look === 'fisher' ? 4107 : 5213); if (!p) return null;
    const lie = look === 'sleeper';
    const seat = mk.thing(lie ? 'bench' : 'stool'); if (seat) { if (!lie) seat.scale.multiplyScalar(.8); gr.add(seat); }
    p.root.position.set(0, 0, lie ? -.05 : -.05); gr.add(p.root); p.setBase('Idle'); p.act = sit(lie); if (lie) p.feel('eased');
    if (!lie) { const pole = new T.Mesh(new T.CylinderGeometry(.01, .018, 2.2, 6), lam('#6b4a2e')); pole.position.set(.28, 1.1, .95); pole.rotation.x = 1.05; gr.add(pole);
      const line = new T.Mesh(new T.CylinderGeometry(.004, .004, 1.3, 4), lit('#ffffff', 1)); line.position.set(.28, .95, 1.9); gr.add(line); }
    return { obj: gr, top: lie ? 1.45 : 1.85, anim: (t, poke) => { const dt = last < 0 ? 0 : Math.min(.1, t - last); last = t; p.update(dt, 0, false, lie ? .9 : 0); void poke; } };
  }
  return null;
}
const lit = (c: string, k = 1.3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
const lam = (c: string) => new T.MeshLambertMaterial({ color: c });
const glowSprite = (c: string, size: number, op = .7) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: op })); s.scale.setScalar(size); return s; };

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
    const wood = lam('#7d6a8a'), pale = lam('#e6ecf4'); for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(.12, 1.9, .12), pale); p.position.set(s * .5, .95, 0); gr.add(p); }
    const lintel = new T.Mesh(new T.BoxGeometry(1.2, .14, .16), pale); lintel.position.y = 1.95; gr.add(lintel);
    const leaf = new T.Group(); leaf.position.set(-.44, 0, 0); gr.add(leaf); const panel = new T.Mesh(new T.BoxGeometry(.86, 1.78, .06), wood); panel.position.set(.43, .92, 0); leaf.add(panel); leaf.rotation.y = -1.1;
    ball(.08, lam('#9a9a9a'), .1, .06, .35); const g2 = glowSprite('#fff2c0', 1.2, .5); g2.position.set(0, .9, -.3); gr.add(g2); top = 2.3;
    anim = (t, poke) => { leaf.rotation.y = -1.1 + Math.sin(t * .7) * .04 + Math.sin(Math.min(1, poke) * Math.PI) * .2; };
  }
  return { obj: gr, top, anim };
}

export function buildInward(o: InwardOpts) {
  const root = new T.Group(); root.name = 'inward-way'; o.root.add(root);
  const g = o.ground;
  // ── the way (task PL4): the isles and the bridges are the city's (src/city/city.ts draws INWARD_WAY's); here only the pool
  // itself, a low stone lip round it, the seal's paving, and the bridge on past the seal, drawn once the seal is broken ──
  const rimM = lam('#efe2c8');
  const P = INWARD_WAY.pool, pc = new T.Vector3(P.at[0], g(), P.at[1]);
  const lip = new T.Mesh(new T.TorusGeometry(P.r + .1, .13, 10, 64), rimM); lip.rotation.x = Math.PI / 2; lip.scale.z = .55; lip.position.set(pc.x, g() + .03, pc.z); root.add(lip);
  // the water: still, a little light moving on it
  const waterMat = new T.ShaderMaterial({ transparent: true, uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float uT; varying vec2 vU;
      void main(){ vec2 p = vU - .5; float r = length(p); float ring = sin(r * 60. - uT * 1.2) * .5 + .5; float glint = pow(max(0., sin(p.x * 23. + uT * .7) * sin(p.y * 19. - uT * .5)), 12.);
        vec3 c = mix(vec3(.16,.42,.58), vec3(.05,.16,.3), smoothstep(0., .5, r)) + ring * .025 + glint * .5; gl_FragColor = vec4(c, .94); }` });
  const water = new T.Mesh(new T.CircleGeometry(P.r, 64), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(pc.x, g() + .02, pc.z); root.add(water);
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
    beyond.add(deck);
    for (const sd of [-1, 1]) { beyond.add(new T.Mesh(strip(sd * w, sd * w, -.15, .5), new T.MeshLambertMaterial({ color: '#f3e7cf', side: T.DoubleSide })));
      beyond.add(new T.Mesh(strip(sd * (w + .02), sd * (w + .1), .5, .5), new T.MeshBasicMaterial({ color: new T.Color('#fff4d0').multiplyScalar(1.4), side: T.DoubleSide, toneMapped: false }))); }
  }

  // ── the things that speak (by the water; the seal's are placed here too and wired by the seal) ──
  type Src = { s: InwardSource; obj: T.Group; at: T.Vector3; top: number; anim: (t: number, poke: number) => void; turn: number; poke: number; ring: T.Sprite; name: string; pre: T.Group; preWords: { m: T.Mesh; w: string }[] };
  const srcs: Src[] = [];
  for (const s of [...INWARD.sources, ...SEAL.sources]) {
    const p = (o.makers && madeOf(s.look, o.makers, srcs.length * 31 + 7)) || propOf(s.look), at = new T.Vector3(s.at[0], g(), s.at[1]); p.obj.position.copy(at); p.obj.rotation.y = s.yaw ?? Math.atan2(pc.x - at.x, pc.z - at.z); root.add(p.obj);
    // the thing to touch shows it: a soft ring of light at its foot when he is near
    const ring = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#fff0c0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); ring.position.set(at.x, g() + .25, at.z); ring.scale.setScalar(1.2); root.add(ring);
    const name = 'inward-' + s.id; o.guide.anchor(name, () => at.clone().setY(g() + p.top));
    // (task PL4) its line hangs faintly over it before it is heard: the player can see what hearing it would add
    const pre = new T.Group(); pre.position.set(at.x, g() + p.top + .32, at.z); root.add(pre); const preWords: { m: T.Mesh; w: string }[] = [];
    srcs.push({ s, obj: p.obj, at, top: p.top, anim: p.anim, turn: 0, poke: 9, ring, name, pre, preWords });
  }

  // ── his ribbon here, the ring and the locks ──
  const ribbon: Heard[] = []; let ids = 1;
  const push = (word: string, kind: Heard['kind']) => { ribbon.push({ id: ids++, word, kind }); while (ribbon.length > INWARD.ribbon) ribbon.shift(); };
  const words = () => ribbon.map(r => r.word);
  const usable = { has: (w: string) => o.met.has(w) || words().includes(w) };
  const ring = inwardRing(root, o.camera, { ribbonLen: INWARD.ribbon, chest: 1.05, head: 2.35, radius: 1.05 });
  const locks: LockOfLight[] = INWARD.locks.map(L => { const k = lockOfLight(L.word); k.root.position.set(pc.x + L.at[0], g() + L.at[1], pc.z + L.at[2]); root.add(k.root); return k; });
  let opened = 0, solved = false, open = false, closeAt = -1, clock = 0, fadedSaid = '', openedOnce = false;
  let ghosts: Ghost[] = [];
  const flying: { m: T.Mesh; from: T.Vector3; to: () => T.Vector3; t: number; dur: number; end?: () => void }[] = [];
  function flyGlyph(w: string, from: T.Vector3, to: () => T.Vector3, colour: string, dur = .7, end?: () => void) {
    const m = glyph(w, { height: .28, color: colour, intensity: 2.6, backing: false }); (m.material as T.Material).depthTest = false; m.renderOrder = 35; m.position.copy(from); root.add(m); flying.push({ m, from: from.clone(), to, t: 0, dur, end });
  }

  /** he touches a thing: it says its next line; he hears it (his engine reads it, its words go on his ribbon) */
  function touch(S: Src) {
    const line = S.s.lines[S.turn % S.s.lines.length]; S.turn++; S.poke = 0;
    o.guide.quiet(S.name); o.guide.bark(S.name, line, Math.max(2.6, line.length * .07), { anon: true });
    o.engine.read(readable(line)); sfx.grain();
    if (S.s.word) { o.met.add(S.s.word); o.metCount.set(S.s.word, (o.metCount.get(S.s.word) ?? 0) + 1); }
    const ws = wordsOf(line), from = S.at.clone().setY(g() + S.top - .2);
    ws.forEach((w, i) => { const mine = o.met.has(w); later(.25 + i * .16, () => { flyGlyph(w, from.clone().add(new T.Vector3((i - ws.length / 2) * .18, 0, 0)), () => ring.frontAt() ?? o.zip().clone().setY(o.zip().y + 1.05), mine ? '#ffd36b' : '#d79bff', .65, () => { push(w, 'heard'); if (o.met.has(w)) o.metCount.set(w, (o.metCount.get(w) ?? 0) + 1); sfx.grain(); }); }); });
    api.onHeard?.(line, S.s.id);
  }
  /** a speaker's next line, faint, over it: its own words gold (his), the rest violet (he would only borrow them) */
  function tickPre(S: Src, z: T.Vector3) {
    const line = S.s.lines[S.turn % S.s.lines.length], ws = wordsOf(line) as string[], d = Math.hypot(z.x - S.at.x, z.z - S.at.z);
    const near = api.active && d < 8.5 && (S.s.look === 'sleeper' || S.s.look === 'door' ? true : !solved);
    const key = ws.join(' ');
    if (S.pre.userData.key !== key) { for (const p of S.preWords) { p.m.removeFromParent(); p.m.geometry.dispose(); (p.m.material as T.Material).dispose(); } S.preWords.length = 0;
      const H = .3; let x = 0; const ms = ws.map((w, i) => { const m = glyph(w + (i === ws.length - 1 && /…\s*$/.test(line) ? '…' : ''), { height: H, color: '#ffffff', intensity: 1.2, backing: true }); (m.material as T.Material).depthTest = false; m.renderOrder = 31; return m; });
      const widths = ms.map(m => (m.geometry as T.PlaneGeometry).parameters.width * .92), total = widths.reduce((a, b) => a + b, 0);
      ms.forEach((m, i) => { m.position.set(x - total / 2 + widths[i] / 2, 0, 0); x += widths[i]; S.pre.add(m); S.preWords.push({ m, w: ws[i] }); }); S.pre.userData.key = key; }
    S.pre.visible = near; if (!near) return;
    S.pre.quaternion.copy(o.camera.quaternion);
    const k = Math.max(0, Math.min(1, (8.5 - d) / 3)) * (S.poke < 1.2 ? .25 : 1); S.pre.scale.setScalar(Math.min(1, Math.max(.55, d / 5)));   // (no larger than this near, so close by it does not fill the screen)
    for (const p of S.preWords) setHolo(p.m.material as T.Material, { color: o.met.has(p.w) ? '#ffd36b' : '#d9b8ff', opacity: .62 * k, intensity: 1.1 });
  }
  const timers: { t: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => timers.push({ t: clock + s, fn });
  /** he says a ghost (the only way he speaks here) */
  function sayGhost(w: string) {
    const gh = ghosts.find(x => x.word === w);
    if (!gh || !gh.usable) { sfx.hmm(); return false; }
    const from = ring.ghostAt(w) ?? o.zip().clone().setY(o.zip().y + 2.3), L = locks[opened], want = INWARD.locks[opened]?.word;
    if (api.duelSay) { const to = api.duelSay(w); push(w, 'said'); sfx.speak(1); if (to) flyGlyph(w, from, () => to.clone(), '#fff6d8', .8, () => sfx.grain()); return true; }
    push(w, 'said'); sfx.speak(1);
    if (L && w === want) {
      const ok = gh.rank === 0;
      flyGlyph(w, from, () => L.root.position.clone(), ok ? '#fff6d8' : '#a99cc8', .8, () => { L.hit(ok);
        if (ok) { sfx.ripple(opened); o.burst(L.root.position.clone(), 30, 2, '#ffd36b'); opened++; if (opened >= locks.length) { solved = true; later(1.2, () => { o.onGhosts(); o.bark(INWARD_LINES.ghosts, 3.2); }); closeAt = clock + 4.5; } }
        else { sfx.hmm(); o.bark(INWARD_LINES.thin.replace('{w}', w), 2.6); } });
    } else if (L) flyGlyph(w, from, () => L.root.position.clone().add(new T.Vector3(0, -.6, 0)), '#d8cce8', .7, () => sfx.grain());
    return true;
  }
  // taps: a ghost says it; a thing near him is touched (tap it, or E on a keyboard; digits say the ghosts by rank)
  const pv = new T.Vector3();
  const near = () => { const z = o.zip(); let best: Src | null = null, bd = 2.6; for (const S of srcs) { const d = Math.hypot(z.x - S.at.x, z.z - S.at.z); if (d < Math.max(bd, (S.s.reach ?? 1.5))) { if (d < bd) { bd = d; best = S; } } } return best; };
  const onDown = (e: PointerEvent) => {
    if (!api.active) return;
    const hit = open ? ring.pick(e.clientX, e.clientY, o.host) : null;
    if (hit) { e.stopPropagation(); e.preventDefault(); sayGhost(hit); return; }
    const r = o.host.getBoundingClientRect(), z = o.zip();
    for (const S of srcs) { if (Math.hypot(z.x - S.at.x, z.z - S.at.z) > 3.2) continue; pv.copy(S.at).setY(g() + S.top * .5).project(o.camera); if (pv.z > 1) continue;
      const sx = r.left + (pv.x * .5 + .5) * r.width, sy = r.top + (-pv.y * .5 + .5) * r.height; if (Math.hypot(e.clientX - sx, e.clientY - sy) < 70) { e.stopPropagation(); e.preventDefault(); touch(S); return; } }
  };
  const onKey = (e: KeyboardEvent) => {
    if (!api.active || (document.activeElement as HTMLElement | null)?.matches?.('input,textarea')) return;
    if (e.key === 'e' || e.key === 'E') { const S = near(); if (S) { touch(S); e.preventDefault(); } }
    if (open && /^[1-4]$/.test(e.key)) { const gh = ghosts[+e.key - 1]; if (gh) { sayGhost(gh.word); e.preventDefault(); } }
  };
  window.addEventListener('pointerdown', onDown, true); window.addEventListener('keydown', onKey);

  const api = {
    root, ribbon, srcs, locks, pool: pc,
    get open() { return open; }, get opened() { return opened; }, get solved() { return solved; },
    get ghosts() { return ghosts.map(x => ({ word: x.word, count: x.count, rank: x.rank, usable: x.usable })); },
    get words() { return words(); },
    /** the way is walkable (he is over the gap): the slabs, the pool's rim, the seal's platform */
    active: false,
    enable() {
      if (api.active) return; api.active = true;
      for (const [x, z, r] of [...INWARD_WAY.path, ...INWARD_WAY.path2]) addWalkRegion(x, z, r);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = (P.r + P.rim) / 2 + .05; addWalkRegion(pc.x + Math.cos(a) * rr, pc.z + Math.sin(a) * rr, (P.rim - P.r) / 2 + .1); }
      addWalkRegion(S.centre[0], S.centre[1], S.r - .2);
      for (const [x, z, r] of [[2.5, -36.4, 1.4], [2.5, -41.2, 1.3]] as const) addWalkRegion(x, z, r);   // (the bridges' ends onto the isles)
    },
    openBeyond() { beyond.visible = true; addWalkRegion(S.at[0], S.at[1], 1.6); for (const [x, z, r] of INWARD_WAY.beyond) addWalkRegion(x, z, r); },
    touch: (id: string) => { const S = srcs.find(x => x.s.id === id); if (S) touch(S); return !!S; },
    sayGhost,
    /** a line typed or said while the ring is open: only a ghost can be said */
    sayTyped(text: string) { const ws = wordsOf(text); const w = ws[ws.length - 1]; if (!w) return; if (!sayGhost(w)) o.bark('', 0); },
    onHeard: null as null | ((line: string, id: string) => void),
    /** (the seal) the ring stays open; a ghost said goes to the duel, which returns where the word flies */
    forceOpen: false, duelSay: null as null | ((w: string) => T.Vector3 | null),
    /** a word put on his ribbon from outside (the seal said it) */
    pushWord(w: string, kind: Heard['kind'] = 'heard') { push(w, kind); },
    flyGlyph, later, get busy() { return flying.length > 0 || timers.length > 0; },
    tick(dt: number) {
      clock += dt; waterMat.uniforms.uT.value = clock;
      for (const e of timers.filter(x => x.t <= clock)) { timers.splice(timers.indexOf(e), 1); e.fn(); }
      const z = o.zip(), dPool = Math.hypot(z.x - pc.x, z.z - pc.z);
      const want = api.active && ((!solved && dPool < INWARD.openWithin) || api.forceOpen);
      if (want && !open) { open = true; if (!openedOnce) { openedOnce = true; later(.6, () => o.bark(INWARD_LINES.open, 2.8)); } sfx.whisper(); }
      if (open && (!want && !(solved && clock < closeAt))) open = false;
      if (solved && clock >= closeAt && !api.forceOpen) open = false;
      ghosts = ghostsOf(o.engine, words(), usable, INWARD.ghosts);
      // a wanted word that comes next but is no longer his to say
      const want3 = INWARD.locks[opened]?.word, dark = ghosts.find(x => x.word === want3 && !x.usable);
      if (open && dark && !flying.length && !timers.length && fadedSaid !== words().join(' ')) { fadedSaid = words().join(' '); o.bark(INWARD_LINES.faded.replace('{w}', dark.word), 3); }
      const rb = ribbon.map(r => ({ id: r.id, word: r.word, mine: o.met.has(r.word), inner: Math.min(1, .35 + (o.metCount.get(r.word) ?? 1) * .18) }));
      const onR = new Set(words()), knows = [...o.met].filter(w => !onR.has(w)).slice(-10).map(w => ({ word: w, inner: Math.min(1, .3 + (o.metCount.get(w) ?? 1) * .18) }));
      ring.update(dt, z, open, rb, knows, open ? ghosts : [], api.forceOpen);
      const vis = Math.max(.25, ring.openness);
      locks.forEach((L, i) => { L.root.visible = api.active; L.tick(dt, o.camera, i === opened && open, vis); });
      for (const S of srcs) tickPre(S, z);
      for (const S of srcs) { S.poke += dt; S.anim(clock, S.poke); const d = Math.hypot(z.x - S.at.x, z.z - S.at.z); (S.ring.material as T.SpriteMaterial).opacity = api.active && d < 3.2 ? .35 + .25 * Math.sin(clock * 3 + S.at.x) : 0; }
      for (const f of [...flying]) { f.t += dt; const k = Math.min(1, f.t / f.dur), to = f.to(); f.m.position.lerpVectors(f.from, to, k * k * (3 - 2 * k)); f.m.position.y += Math.sin(k * Math.PI) * .5; f.m.quaternion.copy(o.camera.quaternion);
        setHolo(f.m.material as T.Material, { opacity: 1 - Math.max(0, k - .85) * 6 }); if (k >= 1) { f.m.removeFromParent(); f.m.geometry.dispose(); (f.m.material as T.Material).dispose(); flying.splice(flying.indexOf(f), 1); f.end?.(); } }
    },
    dispose() { window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('keydown', onKey); ring.dispose(); root.removeFromParent(); },
  };
  void o.fly;
  return api;
}
export type Inward = ReturnType<typeof buildInward>;
