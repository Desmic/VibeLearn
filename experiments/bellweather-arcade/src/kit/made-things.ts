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
// (task AS1) cut from flat planes, as the painted town is: the hue is the material's (a colour word can turn it), the light and dark are in the vertices
const flatPaint = (c: string) => new T.MeshLambertMaterial({ color: c, vertexColors: true, flatShading: true, side: T.DoubleSide });   // (task AS1)
/** (task AS1) triangles gathered into one geometry: points and a colour for each triangle */
function planes(tris: { p: number[][]; c: T.Color }[]) {   // (task AS1)
  const P = new Float32Array(tris.length * 9), C = new Float32Array(tris.length * 9), g = new T.BufferGeometry();
  tris.forEach((t, i) => t.p.forEach((v, j) => { P.set(v, i * 9 + j * 3); C.set([t.c.r, t.c.g, t.c.b], i * 9 + j * 3); }));
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
/** (task AS1) a flower's head, w across from its heart to a tip: two rings of folded petals, the inner ones standing up */
function blossom(w: number, n: number) {   // (task AS1)
  const tris: { p: number[][]; c: T.Color }[] = [], grey = (v: number) => new T.Color(v, v, v);
  for (const [k, len, rise, shade] of [[n, 1, .16, .82], [n - 1, .66, .5, 1]] as const) for (let i = 0; i < k; i++) {
    const a = (i + (k === n ? 0 : .5)) / k * Math.PI * 2, half = Math.PI / k * 1.05, at = (r: number, da: number, y: number) => [Math.cos(a + da) * r * w * len, y * w, Math.sin(a + da) * r * w * len];
    const o = at(.08, 0, 0), l = at(.62, -half * .8, rise + .1), r = at(.62, half * .8, rise + .1), m = at(.6, 0, rise - .06), tip = at(1, 0, rise * 1.1 - (k === n ? .1 : 0));
    tris.push({ p: [o, l, m], c: grey(shade * .72) }, { p: [o, m, r], c: grey(shade * .56) }, { p: [l, tip, m], c: grey(shade) }, { p: [m, tip, r], c: grey(shade * .84) });
  }
  return planes(tris);
}
/** (task AS1) the parts that stay their own colours: a leaning stem, its folded leaves, and the flower's gold heart */
function stalk(h: number, r: number, lean: number, w: number, leaves: number, rng: () => number) {   // (task AS1)
  const tris: { p: number[][]; c: T.Color }[] = [], g1 = new T.Color('#2f7d5a'), g2 = new T.Color('#63b35c'), g3 = new T.Color('#1f5a55'), gold = new T.Color('#ffc94a'), amber = new T.Color('#e0862c');
  const at = (k: number) => [lean * h * k * k, h * k, 0];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 4; i++) { const p = at(s / 3), q = at((s + 1) / 3), c = (j: number, o: number[]) => [o[0] + Math.cos(j * Math.PI / 2) * r, o[1], Math.sin(j * Math.PI / 2) * r]; const col = i % 2 ? g1 : g3; tris.push({ p: [c(i, p), c(i, q), c(i + 1, p)], c: col }, { p: [c(i + 1, p), c(i, q), c(i + 1, q)], c: col }); }
  for (let i = 0; i < leaves; i++) { const o = at(.12 + i * .16), a = i * 2.4 + rng(), L = w * (1.05 - i * .12), d = (u: number, v: number, y: number) => [o[0] + (Math.cos(a) * u - Math.sin(a) * v) * L, o[1] + y * L, (Math.sin(a) * u + Math.cos(a) * v) * L];
    const b = d(0, 0, 0), m = d(.55, 0, .42), l = d(.5, -.26, .56), k = d(.5, .26, .56), tip = d(1.1, 0, .5); tris.push({ p: [b, l, m], c: g2 }, { p: [b, m, k], c: g1 }, { p: [l, tip, m], c: g2 }, { p: [m, tip, k], c: g3 }); }
  const t = at(1), n = 6, R = w * .2; for (let i = 0; i < n; i++) { const c = (j: number, rr: number, y: number) => [t[0] + Math.cos(j / n * Math.PI * 2) * rr + y * .34, t[1] + y, Math.sin(j / n * Math.PI * 2) * rr]; tris.push({ p: [c(i, R, w * .16), [t[0] + w * .13, t[1] + w * .4, 0], c(i + 1, R, w * .16)], c: gold }, { p: [t, c(i, R, w * .16), c(i + 1, R, w * .16)], c: amber }); }
  return planes(tris);
}
export const MAKERS: Record<string, Maker> = {
  // a round loaf, scored on top, warm from the oven
  loaf: () => {
    const g = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(.2, 18, 12), lam('#c9853f')); body.scale.set(1.35, .72, 1); body.position.y = .12; g.add(body);
    for (const dx of [-.1, 0, .1]) { const cut = new T.Mesh(new T.BoxGeometry(.03, .02, .22), lam('#f0d29a')); cut.position.set(dx, .25, 0); cut.rotation.x = .2; g.add(cut); }
    g.userData.size = 1.6;
    return g;
  },
  // (task AS1) one tall flower with smaller ones round its foot. Built full grown, so it is there for a caller that never runs its live
  // loop; the live loop starts the growing itself (one after another, then nodding), and lifts them onto a bed's earth
  bloom: rng => {
    const g = new T.Group(), cols = ['#ff6f61', '#ffb84d', '#a987ff', '#ff86b4', '#fff0d6', '#ff8f5a'];   // (task AS1)
    for (let i = 0; i < 9; i++) {   // (task AS1)
      const hero = i === 0, a = i * 2.4 + rng() * .5, r = hero ? 0 : .2 + .34 * Math.sqrt(i / 8), f = new T.Group(); f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * .8);   // (task AS1)
      const h = hero ? .86 : .24 + rng() * .24 + (.56 - r) * .3, w = hero ? .3 : .12 + rng() * .05, lean = hero ? .1 : .16;   // (task AS1)
      const greens = new T.Mesh(stalk(h, hero ? .02 : .011, lean, w, hero ? 4 : 2, rng), flatPaint('#ffffff')); greens.userData.keep = true; f.add(greens);   // (task AS1)
      const head = new T.Mesh(blossom(w, hero ? 8 : 6), flatPaint(cols[i % cols.length])); head.position.set(lean * h, h, 0); head.rotation.set(rng() * .5 - .25, rng() * 6, -.35); f.add(head);   // (task AS1)
      f.userData.delay = i * .06 + rng() * .05; f.userData.ph = rng() * 6; g.add(f);   // (task AS1)
    }
    g.userData.size = 1; g.userData.moment = 'grow';
    let up = false;   // (task AS1)
    g.userData.live = ((o, t) => { if (!up) { up = true; for (const f of o.children) f.position.y += .24; }   // (task AS1)
      for (const f of o.children) { const k = T.MathUtils.clamp((t - f.userData.delay) / .35, 0, 1), x = k - 1; f.scale.setScalar(Math.max(.01, 1 + 2.7 * x ** 3 + 1.7 * x ** 2)); f.rotation.z = Math.sin(t * 1.6 + f.userData.ph) * .07 * k; } }) as Live;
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
  /** (task ST1) a shape turned on a wheel, in place of `s`: its outline [radius, height], bottom to top; `arc`: how much of the round (turns, from +x) */
  turn?: [number, number][]; arc?: [number, number];
  /** (task ST1) drawn in along so many lines from its middle to its rim, as cloth over ribs or a skin over hoops, and how deep between them (share of the radius) */
  lobes?: [number, number];
  /** (task ST1) every second panel between two such lines in this colour */
  stripe?: string;
  /** (task ST1) a bent round rod, in place of `s`: the points it runs through; `d` is its thickness at the start and at the end */
  path?: [number, number, number][];
  /** (task ST1) stretched this much along x, y, z, about its own middle */
  size?: [number, number, number];
  /** (task ST1) its part of the thing by name (MadeMoves moves it), and the joint that part turns about (the first of a part says it) */
  part?: string; joint?: [number, number, number];
}
// ── (task AS1) things with parts that move: a model made of named parts, each with its pivot at its joint, stirred by data ──
/** (task AS1) one named part and how it swings about its own axis (radians), or slides along it (metres), added to the pose it was modelled in */
export interface PartMove {
  part: string; axis: 'x' | 'y' | 'z'; slide?: boolean;
  /** how far each way while still and at full speed; beats a second while still and at full speed */
  rest: number; go: number; hz: number; goHz: number;
  /** where in the beat it is, in turns (a chain's links each a little later) */
  at?: number;
  /** held this far round while still and while going */
  lean?: number; goLean?: number;
}
/** (task AS1) a thing's moving parts; `full`: the speed (m/s) at which the going motion is whole */
export interface MadeMoves { full: number; parts: PartMove[] }
/** (task AS1) what the caller knows of the thing now: seconds since it was made, m/s, its mode, its own offset in the beat (radians) */
export interface StirState { t: number; speed: number; mode?: string; phase?: number }
interface Stir { t: number; k: number; parts: { m: PartMove; o: T.Object3D; turns: number }[]; rest: Map<T.Object3D, { p: T.Vector3; r: T.Euler }> }   // (task AS1)
const stirs = new WeakMap<T.Object3D, Stir>();   // (task AS1: not in userData, which clone() copies as JSON)
/** (task AS1) move a made thing's named parts for this moment. Something else carrying or sending it ('owned') reads speed 0: it is going, not still */
export function stirMade(obj: T.Object3D, moves: MadeMoves | undefined, s: StirState) {
  if (!moves) return;
  let S = stirs.get(obj);
  if (!S) {
    const rest: Stir['rest'] = new Map(), parts: Stir['parts'] = [], turns = (s.phase ?? 0) / (Math.PI * 2);
    for (const m of moves.parts) { const o = obj.getObjectByName(m.part); if (!o) continue; if (!rest.has(o)) rest.set(o, { p: o.position.clone(), r: o.rotation.clone() }); parts.push({ m, o, turns: turns + (m.at ?? 0) }); }
    stirs.set(obj, S = { t: s.t, k: 0, parts, rest });
  }
  const dt = Math.min(.1, Math.max(0, s.t - S.t)); S.t = s.t;
  const want = s.mode === 'owned' ? 1 : Math.min(1, s.speed / Math.max(.01, moves.full)); S.k += (want - S.k) * Math.min(1, dt * 5);
  for (const [o, r] of S.rest) { o.position.copy(r.p); o.rotation.copy(r.r); }
  for (const q of S.parts) {
    const m = q.m, mix = (a: number, b: number) => a + (b - a) * S!.k; q.turns += dt * mix(m.hz, m.goHz);   // (the beat is added up, so a change of pace never jumps)
    const v = mix(m.lean ?? 0, m.goLean ?? m.lean ?? 0) + mix(m.rest, m.go) * Math.sin(q.turns * Math.PI * 2);
    if (m.slide) q.o.position[m.axis] += v; else q.o.rotation[m.axis] += v;
  }
}
/** what a material word does to every part that is not `keep` */
export interface MatLook { color?: string; opacity?: number; flat?: boolean; emissive?: number }

/** (task ST1) an outline turned on a wheel, its skin drawn in between its ribs */
function turned(p: PartSpec): T.BufferGeometry {
  const [n, deep] = p.lobes ?? [0, 0], [from, much] = p.arc ?? [0, 1], g = new T.LatheGeometry(new T.CatmullRomCurve3(p.turn!.map(([r, y]) => new T.Vector3(r, y, 0)), false, 'centripetal').getPoints(p.turn!.length * 5).map(v => new T.Vector2(Math.max(0, v.x), v.y)), n ? n * 6 : 28, Math.PI / 2 + from * Math.PI * 2, much * Math.PI * 2);
  if (n) { const a = g.attributes.position as T.BufferAttribute, most = Math.max(...p.turn!.map(q => q[0]));
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z), w = Math.abs(Math.sin(Math.atan2(z, x) * n / 2)), k = 1 - deep * w * w * (r / most) ** 2; a.setX(i, x * k); a.setZ(i, z * k); }
    g.computeVertexNormals(); }
  return g;
}
/** (task ST1) a bent rod, thinner or thicker toward its end */
function rod(p: PartSpec): T.BufferGeometry {
  const c = new T.CatmullRomCurve3(p.path!.map(q => new T.Vector3(...q))), n = Math.max(6, p.path!.length * 5), g = new T.TubeGeometry(c, n, p.d[0], 8), end = (p.d[1] ?? p.d[0]) / p.d[0]; if (end === 1) return g;
  const a = g.attributes.position as T.BufferAttribute, v = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i < a.count; i++) { const u = Math.floor(i / 9) / n; c.getPointAt(Math.min(1, u), o); v.fromBufferAttribute(a, i).sub(o).multiplyScalar(1 + (end - 1) * u).add(o); a.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
const geoOf = (p: PartSpec): T.BufferGeometry => {
  const d = p.d; if (p.turn) return turned(p); if (p.path) return rod(p);   // (task ST1)
  switch (p.s) {
    case 'box': return new T.BoxGeometry(d[0], d[1], d[2]);
    case 'cyl': return new T.CylinderGeometry(d[0], d[1], d[2], d[3] ?? 14);
    case 'ball': { const g = new T.SphereGeometry(d[0], 16, 10); if (d[1]) g.scale(1, d[1], 1); return g; }
    case 'cone': return new T.ConeGeometry(d[0], d[1], d[2] ?? 14);
    case 'torus': return new T.TorusGeometry(d[0], d[1], 8, 28, (d[2] ?? 1) * Math.PI * 2);
  }
};
/** (task ST1) one limb's plain parts as one mesh with their colours in it (a sheep is seven draws, not fifty) */
function fewer(limb: T.Object3D) {
  const list = limb.children.filter(x => { const m = (x as T.Mesh).material as T.MeshLambertMaterial | undefined; return (x as T.Mesh).isMesh && !!m && !m.userData.lit && !m.transparent && !m.flatShading && !m.emissiveIntensity; }) as T.Mesh[]; if (list.length < 2) return;
  const p: number[] = [], nr: number[] = [], col: number[] = [], v = new T.Vector3(), N = new T.Matrix3(); let both = false;
  for (const me of list) { me.updateMatrix(); N.getNormalMatrix(me.matrix); const m = me.material as T.MeshLambertMaterial, q = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry, a = q.attributes.position, n = q.attributes.normal, c = m.vertexColors ? q.attributes.color : null; both ||= m.side === T.DoubleSide;
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(me.matrix); p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nr.push(v.x, v.y, v.z); col.push(m.color.r * (c ? c.getX(i) : 1), m.color.g * (c ? c.getY(i) : 1), m.color.b * (c ? c.getZ(i) : 1)); }
    me.removeFromParent(); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  limb.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: both ? T.DoubleSide : T.FrontSide })));
}
/** build a look from its parts, with the thing's colour, material and glow (0..2) */
export function buildParts(parts: PartSpec[], o: { colour?: string | null; mat?: MatLook | null; glow?: number } = {}): T.Group {
  const g = new T.Group(), glow = o.glow ?? 0, limbs = new Map<string, T.Group>();   // (task ST1) limbs
  for (const p of parts) {
    let into = g; if (p.part) { let L = limbs.get(p.part); if (!L) { L = new T.Group(); L.name = p.part; if (p.joint) L.position.set(...p.joint); limbs.set(p.part, L); g.add(L); } into = L; }   // (task ST1)
    const own = !p.keep && o.mat ? o.mat : null;
    const color = p.main && o.colour ? o.colour : own?.color ?? p.c;
    const opacity = own?.opacity ?? p.op ?? 1;
    const lit = p.lit ? .9 + glow * 1.2 : glow * .35 + (own?.emissive ?? 0);
    const m = new T.MeshLambertMaterial({ color, flatShading: !!(own?.flat ?? p.flat), transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
      emissive: lit > 0 ? new T.Color(color).lerp(new T.Color('#ffffff'), p.lit ? .35 : 0) : new T.Color('#000000'), emissiveIntensity: lit });
    m.userData.lit = !!p.lit;
    const geo = geoOf(p); if (p.size) geo.scale(...p.size);   // (task ST1)
    if (p.turn && !p.lit) m.side = T.DoubleSide;   // (task ST1) a skin has an inside
    if (p.stripe && p.lobes) { const q = geo.toNonIndexed(), a = q.attributes.position, c = new Float32Array(a.count * 3), n = p.lobes[0], to = new T.Color(p.stripe), by = m.color; m.vertexColors = true;   // (task ST1)
      for (let i = 0; i < a.count; i += 3) { const x = a.getX(i) + a.getX(i + 1) + a.getX(i + 2), z = a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2), odd = (Math.floor(((Math.atan2(z, x) / Math.PI / 2 + 1) % 1) * n)) % 2; for (let j = 0; j < 3; j++) { const k = (i + j) * 3; c[k] = odd ? to.r / Math.max(.02, by.r) : 1; c[k + 1] = odd ? to.g / Math.max(.02, by.g) : 1; c[k + 2] = odd ? to.b / Math.max(.02, by.b) : 1; } }
      q.setAttribute('color', new T.BufferAttribute(c, 3)); geo.copy(q); }
    for (let i = 0; i < (p.n ?? 1); i++) {
      const mesh = new T.Mesh(geo, m), s = p.step ?? [0, 0, 0];
      mesh.position.set((p.at?.[0] ?? 0) + s[0] * i, (p.at?.[1] ?? 0) + s[1] * i, (p.at?.[2] ?? 0) + s[2] * i);
      if (p.rot) mesh.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
      if (into !== g) mesh.position.sub(into.position);   // (task ST1)
      into.add(mesh);   // (task ST1: g)
    }
  }
  if (!glow && parts.some(p => p.turn || p.path || p.part)) { fewer(g); limbs.forEach(fewer); }   // (task ST1)
  return g;
}

/** (task AS1) A colour word on a painted model: the model's hue moves to the word's, but its painted planes carry the old hue as well (a dragon's shadows are
 *  wine, so a blue one came out plum). This gives the planes back as light and dark, with a fifth of their colour left. One copy a geometry. */
const grey = new WeakMap<T.BufferGeometry, T.BufferGeometry>();   // (task AS1)
export function lightOnly(geo: T.BufferGeometry): T.BufferGeometry {   // (task AS1)
  const had = grey.get(geo), c = geo.getAttribute('color'); if (had || !c) return had ?? geo;
  const n = c.itemSize, out = geo.clone(), a = new Float32Array(c.count * n);   // (task AS1) a halo's paint has a fourth number, how much is seen of it
  for (let i = 0; i < c.count; i++) { const r = c.getX(i), g = c.getY(i), b = c.getZ(i), l = r * .3 + g * .55 + b * .15; a[i * n] = l + (r - l) * .2; a[i * n + 1] = l + (g - l) * .2; a[i * n + 2] = l + (b - l) * .2; if (n > 3) a[i * n + 3] = c.getW(i); }   // (task AS1)
  out.setAttribute('color', new T.BufferAttribute(a, n)); grey.set(geo, out); return out;
}

/** (task AS1) Where a made thing is sat on, in the world: its own `Seat` point, whatever size it has just now. False: it has none. */
export function seatOf(obj: T.Object3D, out: T.Vector3): boolean {   // (task AS1)
  const q = obj.getObjectByName('Seat'); if (!q) return false; q.updateWorldMatrix(true, false); out.setFromMatrixPosition(q.matrixWorld); return true;
}
