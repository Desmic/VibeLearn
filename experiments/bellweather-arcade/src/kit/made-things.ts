import * as T from 'three';
import { HOLO, glyph, holoMaterial, sparks } from './holo';
import { buildPayoffs, type PayoffSpec } from './payoff';
import { compileObject, compileWarmers, type CompileLook, type Compiling } from './compile';

// What a spoken word makes (the world's rule: words said aloud become real). A word leaves the speaker as light,
// arcs to a spot, and there it is the thing, with its own short moment: flowers come up one by one, a kite climbs off
// the rail into the wind, a dome of light pops over a child. The things are small procedural props keyed by name (data
// says which: worlds/first-words-opening.ts SAY_SPOTS, FIRST_MAKE, PETAL_SPLASH), so any world can reuse them.
//   say(word, from, to, kind)          someone says a word and the thing appears at `to`
//   sayAt(word, from, spot)            the same at a place made for it (a bare bed, a rail in the wind): the spot's
//                                      "before" prop (spot(kind, at)) is where the thing grows; `spot.fly`: seconds the
//                                      word is in the air (a say lands at once: run 46 looked 0.35 s after the tap and
//                                      saw a bare bed); `spot.payoff`: the burst there as it lands (kit/payoff.ts)
//   spot(kind, at)                     a place waiting for its word (a bare bed): SPOTS
// `compile` (kit/compile.ts): a made thing compiles into being (a lattice of hard light traces it, fills, resolves into
// its materials, the word's glyphs running along its edges), and its payoff lands as it resolves; a maker's
// userData.compile sets its own seconds. Without it a thing pops or grows in as before.

export type Maker = (rng: () => number, o: MakeOpts) => T.Object3D;
/** where it is made: `anchor` ties a thing to the place it was said at (a kite's string to the rail) */
export interface MakeOpts { anchor?: T.Vector3 }
/** a made thing's live loop, after its moment: t = seconds since it was made; return false to remove it */
type Live = (obj: T.Object3D, t: number, dt: number) => boolean | void;
const lam = (c: string) => new T.MeshLambertMaterial({ color: c });
export const MAKERS: Record<string, Maker> = {
  // a round loaf, scored on top, warm from the oven
  loaf: () => {
    const g = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(.2, 18, 12), lam('#c9853f')); body.scale.set(1.35, .72, 1); body.position.y = .12; g.add(body);
    for (const dx of [-.1, 0, .1]) { const cut = new T.Mesh(new T.BoxGeometry(.03, .02, .22), lam('#f0d29a')); cut.position.set(dx, .25, 0); cut.rotation.x = .2; g.add(cut); }
    g.userData.size = 1.6;
    return g;
  },
  // flowers coming up in a bed, one after another, then nodding in the breeze
  bloom: rng => {
    const g = new T.Group(), cols = ['#ff8fb1', '#ffd36b', '#b98cff', '#ffffff', '#ff9e6b'];
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2 + rng() * .4, r = .1 + rng() * .56, f = new T.Group(); f.position.set(Math.cos(a) * r, .26 - r * .14, Math.sin(a) * r * .66);
      const h = .26 + rng() * .2;
      const stem = new T.Mesh(new T.CylinderGeometry(.012, .014, h, 5), lam('#4f9a4a')); stem.position.y = h / 2; f.add(stem);
      const leaf = new T.Mesh(new T.SphereGeometry(.04, 6, 4), lam('#5daa52')); leaf.scale.set(1.6, .35, .7); leaf.position.set(.03, h * .4, 0); f.add(leaf);
      const head = new T.Mesh(new T.SphereGeometry(.085, 10, 6), lam(cols[i % cols.length])); head.scale.y = .55; head.position.y = h + .02; f.add(head);
      f.userData.delay = i * .045 + rng() * .05; f.userData.ph = rng() * 6; f.scale.setScalar(.01);   // (the first open at once, the bed full in ~0.8 s: run 46 saw it late)
      g.add(f);
    }
    g.userData.size = 1; g.userData.moment = 'grow';
    g.userData.live = ((o, t) => { for (const f of o.children) { const k = T.MathUtils.clamp((t - f.userData.delay) / .35, 0, 1), x = k - 1; f.scale.setScalar(Math.max(.01, 1 + 2.7 * x ** 3 + 1.7 * x ** 2)); f.rotation.z = Math.sin(t * 1.6 + f.userData.ph) * .07 * k; } }) as Live;
    return g;
  },
  // a diamond kite on a string from the rail it was said at, climbing out into the wind and riding it
  kite: (rng, o) => {
    const g = new T.Group(), sail = new T.Group(); g.add(sail);
    const shape = new T.Shape(); shape.moveTo(0, .46); shape.lineTo(.3, .08); shape.lineTo(0, -.5); shape.lineTo(-.3, .08); shape.closePath();
    const cloth = new T.Mesh(new T.ShapeGeometry(shape), new T.MeshLambertMaterial({ color: '#ff8a5c', side: T.DoubleSide })); sail.add(cloth);
    const half = new T.Shape(); half.moveTo(0, .46); half.lineTo(.3, .08); half.lineTo(0, -.5); half.closePath();
    const stripe = new T.Mesh(new T.ShapeGeometry(half), new T.MeshLambertMaterial({ color: '#ffd36b', side: T.DoubleSide })); stripe.position.z = .004; sail.add(stripe);
    for (const [w, h, y] of [[.012, .96, -.02], [.6, .012, .08]] as const) { const s = new T.Mesh(new T.BoxGeometry(w, h, .012), lam('#6b4a2e')); s.position.set(0, y, .01); sail.add(s); }
    // the tail: bows on a line, each a little behind the last (they swing in the live loop)
    const tail: T.Object3D[] = [];
    for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.BoxGeometry(.09, .05, .01), lam(i % 2 ? '#6fe0c9' : '#ff8fb1')); b.position.set(0, -.6 - i * .16, 0); b.rotation.z = .6; sail.add(b); tail.push(b); }
    // the string, from the anchor (local space: the group sits at the kite's place, so the anchor is an offset)
    const line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#fdf6e3' })); g.add(line);
    const ph = rng() * 6, home = new T.Vector3(), anc = o.anchor?.clone() ?? null; let placed = false;
    g.userData.size = 1.25; g.userData.moment = 'launch';
    g.userData.live = ((obj, t) => {
      if (!placed) { placed = true; home.copy(obj.position); }
      const u = Math.min(1, t / 1.2), lift = 1 - (1 - u) ** 3;   // the leap: off the rail fast, easing into its place in the wind
      const from = anc ?? home;
      obj.position.lerpVectors(from, home, lift);
      obj.position.x += Math.sin(t * .9 + ph) * .45 * lift; obj.position.y += Math.sin(t * 1.7 + ph) * .22 * lift;
      sail.rotation.set(-.35 + Math.sin(t * 2.3) * .08, 0, Math.sin(t * .9 + ph) * .35);
      tail.forEach((b, i) => { b.position.x = Math.sin(t * 3 - i * .7) * .05 * (i + 1); b.rotation.z = .6 + Math.sin(t * 4 - i) * .5; });
      const p = line.geometry.attributes.position as T.BufferAttribute;
      if (anc) { const l = anc.clone().sub(obj.position); p.setXYZ(1, l.x / obj.scale.x, l.y / obj.scale.y, l.z / obj.scale.z); p.needsUpdate = true; line.geometry.computeBoundingSphere(); }
    }) as Live;
    return g;
  },
  // a small dome of light over someone: up in a blink, it holds a moment, then thins away
  dome: () => {
    const g = new T.Group(); g.userData.compile = .9;   // (up in a blink: it compiles faster than a thing that stays)
    const mat = new T.MeshLambertMaterial({ color: '#c6f6ee', emissive: '#6ee0d4', emissiveIntensity: .7, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false });
    const shell = new T.Mesh(new T.SphereGeometry(.62, 32, 16, 0, Math.PI * 2, 0, Math.PI * .55), mat); shell.renderOrder = 9; g.add(shell);
    const ring = new T.Mesh(new T.TorusGeometry(.62, .025, 6, 40), holoMaterial({ color: HOLO.made, opacity: .9, scan: 0 })); ring.rotation.x = Math.PI / 2; ring.position.y = .02; g.add(ring);
    g.userData.size = 1; g.userData.moment = 'pop';
    g.userData.live = ((_o, t) => { const fade = 1 - T.MathUtils.smoothstep(t, 2.4, 3.2); mat.opacity = .5 * fade; mat.emissiveIntensity = .7 + .5 * Math.max(0, 1 - t * 2); (ring.material as T.ShaderMaterial).uniforms.uOpacity.value = .9 * fade; return t < 3.2; }) as Live;
    return g;
  },
  // nothing to stand there: the word's payoff is the whole of it (kit/payoff.ts), e.g. confetti or snow
  none: () => { const g = new T.Group(); g.userData.size = 1; g.userData.moment = 'grow'; g.userData.live = ((_o, t) => t < .1) as Live; return g; },
  // soap bubbles rising and wobbling, popping one by one
  bubbles: rng => {
    const g = new T.Group(), mat = new T.MeshLambertMaterial({ color: '#dff6ff', emissive: '#7fc8ff', emissiveIntensity: .35, transparent: true, opacity: .45, depthWrite: false });
    for (let i = 0; i < 16; i++) { const b = new T.Mesh(new T.SphereGeometry(.07 + rng() * .1, 12, 8), mat); b.userData.v = .35 + rng() * .5; b.userData.ph = rng() * 6; b.userData.pop = 2 + rng() * 3; b.position.set((rng() - .5) * .8, rng() * .3, (rng() - .5) * .8); g.add(b); }
    g.userData.size = 1; g.userData.moment = 'grow';
    g.userData.live = ((o, t, dt) => { for (const b of o.children) { b.position.y += b.userData.v * dt; b.position.x += Math.sin(t * 2 + b.userData.ph) * .004; b.visible = t < b.userData.pop; } return t < 5.2; }) as Live;
    return g;
  },
  // a small rainbow arching over the place, then fading
  rainbow: () => {
    const g = new T.Group(), cols = ['#ff6b6b', '#ffb35c', '#ffe66b', '#7ee08a', '#6bb8ff', '#a98bff'], mats: T.MeshBasicMaterial[] = [];
    cols.forEach((c, i) => { const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }); mats.push(m); const a = new T.Mesh(new T.TorusGeometry(1.6 - i * .09, .045, 6, 48, Math.PI), m); g.add(a); });
    g.userData.size = 1; g.userData.moment = 'grow';
    g.userData.live = ((o, t) => { const k = Math.min(1, t / .8) * (1 - T.MathUtils.smoothstep(t, 5, 6.5)); for (const m of mats) m.opacity = .7 * k; o.rotation.y += 0; return t < 6.5; }) as Live;
    return g;
  },
  // a few butterflies fluttering up and away
  butterflies: rng => {
    const g = new T.Group(), cols = ['#ffd36b', '#ff8fb1', '#9fd6ff', '#ffffff'];
    for (let i = 0; i < 7; i++) {
      const f = new T.Group(); f.userData.ph = rng() * 6; f.userData.r = .4 + rng() * .6; f.userData.v = .25 + rng() * .3;
      for (const sd of [-1, 1]) { const w = new T.Mesh(new T.CircleGeometry(.07, 8), new T.MeshLambertMaterial({ color: cols[i % cols.length], side: T.DoubleSide })); w.position.x = sd * .06; w.userData.sd = sd; f.add(w); }
      g.add(f);
    }
    g.userData.size = 1; g.userData.moment = 'grow';
    g.userData.live = ((o, t) => { for (const f of o.children) { const a = t * f.userData.v * 3 + f.userData.ph; f.position.set(Math.cos(a) * f.userData.r, .3 + t * f.userData.v, Math.sin(a) * f.userData.r); f.rotation.y = -a; for (const w of f.children) w.rotation.y = w.userData.sd * (.3 + Math.abs(Math.sin(t * 18 + f.userData.ph)) * 1.1); f.visible = t < 6; } return t < 6; }) as Live;
    return g;
  },
};

/** places waiting for their word: what is there before it is said */
export const SPOTS: Record<string, () => T.Object3D> = {
  // a bare bed: a raised stone kerb round freshly turned soil (a mound, furrows), a little trowel left in it, nothing growing
  bed: () => {
    const g = new T.Group(); g.name = 'bare-bed';
    const kerb = new T.Mesh(new T.CylinderGeometry(.86, .9, .2, 32, 1, true), new T.MeshLambertMaterial({ color: '#e8d9bd', side: T.DoubleSide })); kerb.scale.z = .7; kerb.position.y = .1; g.add(kerb);
    const lip = new T.Mesh(new T.TorusGeometry(.86, .06, 6, 36), lam('#f3e8d2')); lip.rotation.x = Math.PI / 2; lip.scale.y = .7; lip.position.y = .2; g.add(lip);
    const soil = new T.Mesh(new T.SphereGeometry(.84, 28, 8, 0, Math.PI * 2, 0, Math.PI * .5), lam('#6b4a33')); soil.scale.set(1, .2, .7); soil.position.y = .12; g.add(soil);
    for (let i = -2; i <= 2; i++) { const f = new T.Mesh(new T.BoxGeometry(1.15 - Math.abs(i) * .22, .03, .05), lam('#4d3424')); f.position.set(0, .26 - Math.abs(i) * .03, i * .19); g.add(f); }
    const blade = new T.Mesh(new T.BoxGeometry(.09, .01, .14), lam('#9aa4a8')); blade.position.set(.45, .27, .18); blade.rotation.set(.5, .4, 0); g.add(blade);
    const grip = new T.Mesh(new T.CylinderGeometry(.018, .018, .16, 6), lam('#a8643a')); grip.position.set(.5, .33, .27); grip.rotation.set(1.1, .4, 0); g.add(grip);
    return g;
  },
};

/** one made thing, for tests and the story's log: what, by whom, and when (seconds of the made-things clock) */
export interface MadeLog { kind: string; word: string; by: string; t: number }

/** a set of words that become things: say(word, from, to, kind) flies the word and makes the thing at `to` */
export function buildMadeThings(scene: T.Scene, o: { camera: T.Camera; onMade?: (kind: string, by: string) => void; compile?: CompileLook | null; view?: () => [number, number]; /** each compile's stages (kit/compile.ts COMPILE_STAGES; `id`: which compile) */ onCompileStage?: (i: number, id: number) => void }) {
  const root = new T.Group(); root.name = 'made-things'; scene.add(root);
  const look = o.compile ?? null; if (look) root.add(compileWarmers(look));
  const compiling: Compiling[] = []; let compiles = 0;
  /** compile `obj` into being where it stands (its meshes; nothing to compile: `then` at once) */
  const compileIn = (obj: T.Object3D, word: string, then?: () => void, secs?: number) => {
    let any = false; obj.traverse(x => { if ((x as T.Mesh).isMesh && x.visible) any = true; });
    if (!look || !any) { then?.(); return null; }
    const id = ++compiles, c = compileObject(obj, secs ? { ...look, secs } : look, { word, onDone: then, onStage: i => o.onCompileStage?.(i, id) }); compiling.push(c); return c;
  };
  const fx = sparks(root, 60);
  let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // to: where the word lands (where it was said); home: where the thing then stands (a kite climbs from the rail to it)
  const flying: { m: T.Mesh; from: T.Vector3; to: T.Vector3; home: T.Vector3; t: number; fly: number; kind: string; word: string; by: string; opts: MakeOpts; then?: (obj: T.Object3D) => void; payoff?: PayoffSpec }[] = [];
  const payoffs = buildPayoffs(root, o.camera);
  const living: { obj: T.Object3D; t: number; live?: Live; size: number; moment: string }[] = [];
  const log: MadeLog[] = [];
  let clock = 0;
  const FLY = .9, POP = .45;
  const make = (kind: string, at: T.Vector3, opts: MakeOpts = {}, word = '', landed?: () => void) => {
    const obj = (MAKERS[kind] ?? MAKERS.loaf)(rng, opts); obj.position.copy(at); obj.name = 'made-' + kind;
    const size = obj.userData.size ?? 1.4, moment = look ? (obj.userData.moment === 'pop' || !obj.userData.moment ? 'here' : obj.userData.moment) : obj.userData.moment ?? 'pop';
    // a thing that grows its own way (flowers) is full size at once; its parts do the growing (compiling: all of them)
    obj.scale.setScalar(moment === 'pop' ? .01 : size); root.add(obj);
    if (look) { obj.updateMatrixWorld(true); compileIn(obj, word, landed, obj.userData.compile); } else landed?.();
    living.push({ obj, t: 0, live: obj.userData.live as Live | undefined, size, moment });
    fx.burst(at.clone().setY(at.y + .2), 18, 1.5, HOLO.made);
    return obj;
  };
  const say = (word: string, from: T.Vector3, to: T.Vector3, kind: string, by = 'someone', opts: MakeOpts = {}, then?: (obj: T.Object3D) => void, home = to, fly = FLY, payoff?: PayoffSpec) => {
    const m = glyph(word, { height: .3, color: HOLO.made, intensity: 2.6, backing: false }); (m.material as T.Material).depthTest = false; m.renderOrder = 30;
    m.position.copy(from); root.add(m); flying.push({ m, from: from.clone(), to: to.clone(), home: home.clone(), t: 0, fly: Math.max(.05, fly), kind, word, by, opts, then, payoff }); fx.burst(from, 10, 1.1, HOLO.made);
  };
  return {
    root,
    /** every thing made so far (tests: the first thing the player makes) */
    get log() { return log; },
    get flying() { return flying.length > 0; },
    /** a word still in the air or a thing still compiling into being (task P1-Y2: a say's shot waits for it) */
    get busy() { return flying.length > 0 || compiling.length > 0; },
    say: (word: string, from: T.Vector3, to: T.Vector3, kind: string, by = 'someone') => say(word, from, to, kind, by),
    /** say a word at a place made for it: `spot.at` is where the thing appears; `spot.anchor` ties it there (a kite's
     *  string to the rail); `then` runs as it appears */
    sayAt(word: string, from: T.Vector3, spot: { at: T.Vector3; makes: string; anchor?: T.Vector3; fly?: number; payoff?: PayoffSpec }, by = 'someone', then?: (obj: T.Object3D) => void) {
      // (a thing with an anchor is said at the anchor and climbs to its place: the word lands where it was said)
      say(word, from, spot.anchor ?? spot.at, spot.makes, by, { anchor: spot.anchor?.clone() }, then, spot.at, spot.fly ?? FLY, spot.payoff);
    },
    /** a payoff burst at a place (kit/payoff.ts) without a made thing (the lantern is the skiff's own) */
    payoff(word: string, at: T.Vector3, spec: PayoffSpec) { return payoffs.play(word, at, spec); },
    /** compile something of the world's into being (kit/compile.ts) where it stands: `then` as it resolves (at once when
     *  this world's things don't compile) */
    compile(obj: T.Object3D, word: string, then?: () => void, secs?: number) { return compileIn(obj, word, then, secs); },
    get compiles() { return !!look; },
    /** a place waiting for its word (SPOTS: a bare bed) */
    spot(kind: string, at: T.Vector3) { const s = SPOTS[kind]?.(); if (!s) return null; s.position.copy(at); root.add(s); return s; },
    tick(dt: number) {
      clock += dt; fx.tick(dt); payoffs.tick(dt);
      if (compiling.length) { const [h, fov] = o.view?.() ?? [innerHeight * Math.min(2, devicePixelRatio || 1), (o.camera as T.PerspectiveCamera).fov ?? 50]; for (let i = compiling.length - 1; i >= 0; i--) if (!compiling[i].tick(dt, h, fov)) compiling.splice(i, 1); }
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i]; f.t += dt / f.fly; const k = T.MathUtils.smootherstep(Math.min(1, f.t), 0, 1);
        f.m.position.lerpVectors(f.from, f.to, k); f.m.position.y += Math.sin(k * Math.PI) * .8; f.m.quaternion.copy(o.camera.quaternion);
        f.m.scale.setScalar(1 - .5 * k);
        if (f.t >= 1) {
          root.remove(f.m); f.m.geometry.dispose(); (f.m.material as T.Material).dispose(); flying.splice(i, 1);
          const to = f.to.clone(), word = f.word, spec = f.payoff;
          // (where the word lands: a kite's rail, a bed; as it resolves, when it compiles)
          const obj = make(f.kind, f.home, f.opts, word, spec ? () => payoffs.play(word, to, spec) : undefined);
          log.push({ kind: f.kind, word: f.word, by: f.by, t: +clock.toFixed(2) });
          o.onMade?.(f.kind, f.by); f.then?.(obj);
        }
      }
      for (let i = living.length - 1; i >= 0; i--) {
        const p = living[i]; p.t += dt;
        if (p.moment === 'pop') { const u = Math.min(1, p.t / POP), x = u - 1; p.obj.scale.setScalar(Math.max(.01, 1 + 2.70158 * x ** 3 + 1.70158 * x ** 2) * p.size); }   // back-out: a little overshoot
        if (p.live && p.live(p.obj, p.t, dt) === false) { root.remove(p.obj); living.splice(i, 1); continue; }
        if (!p.live && p.t >= POP) living.splice(i, 1);
      }
    },
  };
}

// ── (task D1) things made from parts: a free phrase can make any thing a game describes as a few simple shapes ──
// A look is data (a game's worlds/*): boxes, cylinders, balls, cones and rings, each with a colour, a place and a turn, some
// repeated in a row (planks, steps). The thing's modifiers act on it here: a colour word paints its body (`main` parts), a
// material re-colours and re-surfaces every part that is not `keep`, a glow lights its lit parts (and, faintly, the rest).

export interface PartSpec {
  /** box [w, h, d]; cyl [rTop, rBottom, h, sides?]; ball [r, squashY?]; cone [r, h, sides?]; torus [R, r, arc?] (arc in turns) */
  s: 'box' | 'cyl' | 'ball' | 'cone' | 'torus';
  d: number[];
  at?: [number, number, number]; rot?: [number, number, number];
  c: string;
  /** its body: a colour word paints it */
  main?: boolean;
  /** a flame, a bulb, a glow: lit by a glow word (and always a little) */
  lit?: boolean;
  /** keeps its own look whatever it is made of (a wick, a rope) */
  keep?: boolean;
  /** repeated n times, each `step` further */
  n?: number; step?: [number, number, number];
  flat?: boolean; op?: number;
}
/** what a material word does to every part that is not `keep` */
export interface MatLook { color?: string; opacity?: number; flat?: boolean; emissive?: number }

const geoOf = (p: PartSpec): T.BufferGeometry => {
  const d = p.d;
  switch (p.s) {
    case 'box': return new T.BoxGeometry(d[0], d[1], d[2]);
    case 'cyl': return new T.CylinderGeometry(d[0], d[1], d[2], d[3] ?? 14);
    case 'ball': { const g = new T.SphereGeometry(d[0], 16, 10); if (d[1]) g.scale(1, d[1], 1); return g; }
    case 'cone': return new T.ConeGeometry(d[0], d[1], d[2] ?? 14);
    case 'torus': return new T.TorusGeometry(d[0], d[1], 8, 28, (d[2] ?? 1) * Math.PI * 2);
  }
};
/** build a look from its parts, with the thing's colour, material and glow (0..2) */
export function buildParts(parts: PartSpec[], o: { colour?: string | null; mat?: MatLook | null; glow?: number } = {}): T.Group {
  const g = new T.Group(), glow = o.glow ?? 0;
  for (const p of parts) {
    const own = !p.keep && o.mat ? o.mat : null;
    const color = p.main && o.colour ? o.colour : own?.color ?? p.c;
    const opacity = own?.opacity ?? p.op ?? 1;
    const lit = p.lit ? .9 + glow * 1.2 : glow * .35 + (own?.emissive ?? 0);
    const m = new T.MeshLambertMaterial({ color, flatShading: !!(own?.flat ?? p.flat), transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
      emissive: lit > 0 ? new T.Color(color).lerp(new T.Color('#ffffff'), p.lit ? .35 : 0) : new T.Color('#000000'), emissiveIntensity: lit });
    m.userData.lit = !!p.lit;
    const geo = geoOf(p);
    for (let i = 0; i < (p.n ?? 1); i++) {
      const mesh = new T.Mesh(geo, m), s = p.step ?? [0, 0, 0];
      mesh.position.set((p.at?.[0] ?? 0) + s[0] * i, (p.at?.[1] ?? 0) + s[1] * i, (p.at?.[2] ?? 0) + s[2] * i);
      if (p.rot) mesh.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
      g.add(mesh);
    }
  }
  return g;
}
