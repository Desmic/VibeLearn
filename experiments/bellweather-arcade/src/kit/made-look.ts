// (task MW1) What a made thing has in common with every other, whatever it was built from: a model, a few simple shapes, or letters.
// (task MW1) ONE MARK: the brush stroke its maker's speech is painted on, drawn inside the thing's own paint (no mesh, no draw call). It carries its own
// (task MW1) contrast (pale heart, coloured edge, dark rim), so it shows on any colour, and it is never thinner than a share of the picture's height.
// (task MW1) ONE ARRIVAL: the thing comes as light and turns into paint from one end to the other; the stroke is the last lick of the brush; then it
// (task MW1) lands with what it weighs (`arrivalOf`). ONE LEAVING, the same backwards: paint to light from the end that came last, the stroke last of all.
// (task MW1) Game-agnostic: colours, widths, places, materials and lengths are data.
import * as T from 'three';

export interface MarkLook {   // (task MW1)
  heart: string; edge: string; rim: string;
  /** half the line's width: as a share of half the thing's length, and at least this share of the picture's height */ wide: number; least: number;
  /** and never more than this share of half the thing's length (a duck far off is not all mark) */ most: number;
  /** how bright its heart is */ glow: number;
  /** at rest: how long it stays at full strength (s), how long it takes to pale, how strong and how wide it is then; how strong when somebody is near, and how near (m) */
  rest: { full: number; pale: number; strength: number; width: number; near: number; reach: number };
}
/** where the line runs on a thing, in halves of its length from its middle: along an axis, at a height, sloping, bowing, and how far to each end.
 *  `from` greater than `to`: the brush went the other way (and the thing is painted that way too). `flick`: how far its dry end lifts */
export interface MarkPlace { along: 'x' | 'y' | 'z'; up: 'x' | 'y' | 'z'; at?: number; slope?: number; bow?: number; flick?: number; from?: number; to?: number; /** half its length, when its box says too much (wings) */ half?: number; /** its brush, as a share of the look's */ wide?: number }   // (task MW1)

const AX = { x: 0, y: 1, z: 2 } as const;   // (task MW1)
const here = (v: number) => ({ value: v });   // (task MW1)
/** what one thing's paints share. uMkIn: how far along the light, the paint and the stroke have come (2: all of it) */
export type MarkUniforms = { uMkHeart: { value: T.Color }; uMkEdge: { value: T.Color }; uMkRim: { value: T.Color }; uMkW: { value: T.Vector4 }; uMkCurve: { value: T.Vector4 }; uMkEnd: { value: T.Vector4 }; uMkIn: { value: T.Vector3 }; uMkT: { value: number }; uMkOn: { value: number } };   // (task MW1)
const markUniforms = (k: MarkLook, p: Partial<MarkPlace> = {}): MarkUniforms => ({   // (task MW1)
  uMkHeart: { value: new T.Color(k.heart).multiplyScalar(k.glow) }, uMkEdge: { value: new T.Color(k.edge) }, uMkRim: { value: new T.Color(k.rim) }, uMkW: { value: new T.Vector4(k.wide, 2, k.most, 1) },
  uMkCurve: { value: new T.Vector4(p.at ?? 0, p.slope ?? 0, p.bow ?? 0, .13) }, uMkEnd: { value: new T.Vector4(p.from ?? -.72, p.to ?? .74, p.flick ?? .2, (p.to ?? 1) >= (p.from ?? -1) ? 1 : -1) }, uMkIn: { value: new T.Vector3(2, 2, 2) }, uMkT: here(0), uMkOn: here(1),
});

const HEAD = /* glsl */`
uniform vec3 uMkHeart, uMkEdge, uMkRim, uMkIn; uniform vec4 uMkW, uMkCurve, uMkEnd; uniform float uMkT, uMkOn;
float mkHash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float mkNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = i.x + i.y * 57.; return mix(mix(mkHash(a), mkHash(a + 1.), f.x), mix(mkHash(a + 57.), mkHash(a + 58.), f.x), f.y); }
/* the stroke over a colour: f its distance as a field, upp the thing's own units a pixel, u how far along (0..1), lift how far its dry end has left the thing; gives the colour and how much of it */
vec4 mkLine(float f, float upp, float u, float lift) {
  if (u < 0. || u > min(1., uMkIn.z)) return vec4(0.);
  float g = max(length(vec2(dFdx(f), dFdy(f))), 1e-6);
  float h = min(max(uMkW.y, uMkW.x / upp), max(1.1, uMkW.z / upp)) * uMkW.w;
  float body = smoothstep(0., .16, u) * (1. - .86 * smoothstep(.42, 1., u)) * (.78 + .44 * smoothstep(.08, .38, u));
  h = max(h * body, .7);
  float px = abs(f - lift) / g, side = (f - lift) / g / h, hair = mkNoise(vec2(side * 4. + 9., u * 7.)), dry = .2 * smoothstep(.45, 1., abs(side)) + .95 * smoothstep(.55, 1., u);
  float under = lift > 0. || lift < 0. ? (1. - smoothstep(h * .4, h * 1.5 + 1., abs(f) / g)) * smoothstep(.72, .86, u) * .34 : 0.;   /* the shade of the lifted end on the thing under it */
  vec4 no = vec4(uMkRim, under);
  if (h > 2.2 && dry > 0. && hair < dry * .8) return no;
  float a = 1. - smoothstep(h - .5, h + .5, px), in1 = h * (.46 + .22 * (hair - .5)), heart = 1. - smoothstep(in1 - .5, in1 + .5, px), rw = max(1., h * .14), rim = 1. - smoothstep(h + rw, h + rw + 1., px);
  float wet = 1. - smoothstep(0., .16, uMkIn.z - u);   /* the lick itself, while the brush is on it */
  vec3 c = mix(uMkRim, mix(uMkEdge, uMkHeart, max(heart, wet * .8)), a) * (1. + wet * .5);
  return vec4(c, max(max(a, rim * .75), under));
}
/* light turning into paint: s along the thing (0 comes first); gives the light's colour and how much of it, below 0 where nothing is yet */
vec4 mkCome(float s, vec2 grain, vec3 own) {   /* own: the thing's own lit colour, so the light keeps its form */
  if (uMkIn.x > 1.5 && uMkIn.y > 1.5) return vec4(0.);
  float e = s + (mkNoise(grain * 5. + 3.) - .5) * .17 + (mkNoise(grain * 17.) - .5) * .05;
  if (e > uMkIn.x) return vec4(0., 0., 0., -1.);
  float head = 1. - smoothstep(0., .07, uMkIn.x - e), wet = e - uMkIn.y;
  if (wet < 0.) return vec4(uMkEdge * 1.25, (1. - smoothstep(0., .16, -wet)) * .55);   /* just painted: still wet with it */
  float k = smoothstep(0., .4, wet) * .35 + 1.5 * sqrt(max(0., dot(own, vec3(.3, .55, .15)))) - .25, line = 1. - smoothstep(.012, .035, wet);
  return vec4(mix(mix(uMkEdge * 1.1, uMkHeart, clamp(k, .04, .92)), uMkHeart * 1.35, max(line, head)), .97);
}
`;
const opaque = (s: string) => s.includes('#include <opaque_fragment>') ? '#include <opaque_fragment>' : '#include <output_fragment>';   // (task MW1)
const PAINT = /* glsl */`
{ vec3 q = vMade; float upp = max(1e-5, min(length(dFdx(q)), length(dFdy(q)))), u = (q.x - uMkEnd.x) / (uMkEnd.y - uMkEnd.x), t = clamp((u - .72) / .28, 0., 1.);
  vec4 mk = mkLine(q.y - (uMkCurve.x + uMkCurve.y * q.x + uMkCurve.z * q.x * q.x) - uMkCurve.w * q.z, upp, u, uMkEnd.z * t * t), come = mkCome(clamp(q.x * uMkEnd.w * .5 + .5, 0., 1.), q.xy, gl_FragColor.rgb);
  if (come.a < 0. && mk.a < .4) discard;
  gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, come.rgb, max(0., come.a)), mk.rgb, mk.a * uMkOn); if (come.a > .9) gl_FragColor.a = max(gl_FragColor.a, .85); }`;

/** (task MW1) one paint, marked: the same material with the light and the line drawn in it (its own shader hook, if it has one, runs first) */
function markPaint(m: T.Material, u: MarkUniforms): T.Material {
  const c = m.clone(), own = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? m.onBeforeCompile : null, key = m.customProgramCacheKey();
  c.onBeforeCompile = (sh, r) => { own?.call(c, sh, r); Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 aMade; varying vec3 vMade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMade = aMade;');
    const at = opaque(sh.fragmentShader); sh.fragmentShader = 'varying vec3 vMade;\n' + HEAD + sh.fragmentShader.replace(at, at + PAINT); };
  c.customProgramCacheKey = () => key + '|vl-made'; return c;
}
export interface Dressed { u: MarkUniforms; /** the picture's height in pixels: the line keeps its least width */ view(h: number): void; /** each frame, for letters: once they are laid */ tick?(): void; /** its length (m), and the way it is painted, in its own space */ size: number; along: T.Vector3 }   // (task MW1)
const placed = new WeakMap<T.BufferGeometry, { key: string; geo: T.BufferGeometry }[]>();   // (task MW1) a shape is measured once for each place it has in a thing: twelve of a thing share it
/** (task MW1) put the mark on a thing that has its colours already, as it stands at rest: the line keeps to a wing when the wing moves */
export function dressMade(obj: T.Object3D, look: MarkLook, place?: Partial<MarkPlace>): Dressed {
  obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(), box = new T.Box3(), b = new T.Box3(), mm = new T.Matrix4(), meshes: T.Mesh[] = [];
  obj.traverse(x => { const m = x as T.Mesh; if (!m.isMesh || !m.visible || !m.geometry?.attributes.position) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as T.MeshLambertMaterial[];
    if (mats.some(t => (t as unknown as T.ShaderMaterial).isShaderMaterial || t.blending === T.AdditiveBlending || (t.userData.keep && t.emissive && t.emissive.r + t.emissive.g + t.emissive.b > .5)) || (m.geometry.attributes.color?.itemSize === 4 && mats.some(t => t.transparent))) return;   // (a halo, an eye, a small light stay as they are)
    m.geometry.computeBoundingBox(); box.union(b.copy(m.geometry.boundingBox!).applyMatrix4(mm.multiplyMatrices(inv, m.matrixWorld))); meshes.push(m); });
  if (box.isEmpty()) box.set(new T.Vector3(-.5, 0, -.5), new T.Vector3(.5, 1, .5));
  const mid = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3()), order = (['x', 'y', 'z'] as const).slice().sort((p, q) => size[q] - size[p]);
  const along = place?.along ?? order[0], up = place?.up ?? order.find(a => a !== along)!, side = (['x', 'y', 'z'] as const).find(a => a !== along && a !== up)!, half = place?.half ?? Math.max(.05, size[along] / 2);
  const u = markUniforms(look, { slope: .3, bow: -.32, at: .06, ...place }), mine = new Map<T.Material, T.Material>(), v = new T.Vector3();
  u.uMkW.value.x = look.wide * (place?.wide ?? 1) * T.MathUtils.clamp(Math.pow(half / 1.1, .35), .6, 1);   // (a small thing has a thinner brush)
  for (const m of meshes) {
    mm.multiplyMatrices(inv, m.matrixWorld); const key = along + up + [...mm.elements, half, ...mid.toArray()].map(n => n.toFixed(3)).join(), had = placed.get(m.geometry) ?? []; let geo = had.find(h => h.key === key)?.geo;
    if (!geo) { const P = m.geometry.attributes.position, a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mm).sub(mid).divideScalar(half); a[i * 3] = v.getComponent(AX[along]); a[i * 3 + 1] = v.getComponent(AX[up]); a[i * 3 + 2] = v.getComponent(AX[side]); }
      geo = m.geometry.clone(); geo.setAttribute('aMade', new T.BufferAttribute(a, 3)); had.push({ key, geo }); placed.set(m.geometry, had); }
    m.geometry = geo; const to = (t: T.Material) => mine.get(t) ?? mine.set(t, markPaint(t, u)).get(t)!; m.material = Array.isArray(m.material) ? m.material.map(to) : to(m.material);
  }
  return { u, view(h) { u.uMkW.value.y = h * look.least; }, size: Math.max(size.x, size.y, size.z), along: new T.Vector3().setComponent(AX[along], u.uMkEnd.value.w) };
}

const PLATE = /* glsl */`
{ vec2 q = vMkUv - .5; float upp = max(1e-5, length(dFdx(vMkUv))), along = (uMkL.x + .5 + q.x / uMkL.z) / uMkL.y, u = (along - .02) / .96, t = clamp((u - .8) / .2, 0., 1.); vec4 mk = vec4(0.);
  vec4 come = mkCome(clamp((uMkS.x + .5 + q.x / uMkL.z) / uMkS.y, 0., 1.), q + vec2(uMkS.x * 1.7, 0.), vec3(.32));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, come.rgb, max(0., come.a)); if (come.a < 0.) gl_FragColor.a = 0.;
  if (abs(q.x) <= uMkL.z * .5 + upp) mk = mkLine(q.y - (-.385 + .04 * sin(along * 5. + .4) + mix(uMkDy.x, uMkDy.y, clamp(q.x / uMkL.z + .5, 0., 1.))), upp, u, -.045 * t * t);
  mk.a *= 1. - smoothstep(.12, .5, gl_FragColor.a);   /* it goes behind the foot of a p or a y */
  gl_FragColor.a = max(gl_FragColor.a, mk.a * uMkOn); gl_FragColor.rgb = mix(gl_FragColor.rgb, mk.rgb, mk.a * uMkOn); }`;
/** (task MW1) the same for a word made of plates (kit/letter-creature.ts, kit/word-body.ts), once its letters are laid: the plates draw the line between them, under
 *  each row of letters and never across one; a word that reads downward has it under its last letter */
export function dressLetters(letters: T.Mesh[], look: MarkLook): Dressed {
  const all: MarkUniforms = markUniforms(look), N = letters.length; all.uMkW.value.set(.055, 2, .075, 1); const dy = letters.map(() => ({ value: new T.Vector2() }));
  const x = letters.map(l => l.position.x), y = letters.map(l => l.position.y), z = letters.map(l => l.position.z), s = letters.map(l => Math.max(1e-4, Math.abs(l.scale.x))), rows: number[][] = [];
  for (let i = 0; i < N; i++) { const r = rows.at(-1), p = r?.at(-1); if (p !== undefined && Math.abs(y[i] - y[p]) < s[i] * .62) r!.push(i); else rows.push([i]); }
  const down = rows.length > 2 && rows.every(r => r.length < 3), rowOf = new Map(rows.flatMap(r => r.map(i => [i, r] as const)));   // (a stack, a sprout)
  letters.forEach((l, i) => { const m = l.material as T.Material, r = rowOf.get(i)!, k = r.indexOf(i), gap = (a: number, b: number) => Math.hypot(x[a] - x[b], z[a] - z[b]) / s[i];
    const near = [r[k - 1], r[k + 1]].filter(j => j !== undefined).map(j => gap(i, j)), pitch = down || !near.length ? .9 : T.MathUtils.clamp(near.reduce((a, b) => a + b, 0) / near.length, .25, 1);
    const own = { uMkL: { value: down ? new T.Vector3(i === N - 1 ? 0 : -9, 1, .9) : new T.Vector3(k, r.length, pitch) }, uMkS: { value: new T.Vector2(i, N) }, uMkDy: dy[i] };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, all, own); sh.vertexShader = 'varying vec2 vMkUv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMkUv = uv;'); const at = opaque(sh.fragmentShader); sh.fragmentShader = 'varying vec2 vMkUv; uniform vec3 uMkL; uniform vec2 uMkDy, uMkS;\n' + HEAD + sh.fragmentShader.replace(at, at + PLATE); };
    m.customProgramCacheKey = () => 'vl-made-plate'; m.needsUpdate = true; });
  /** after the letters are laid: the line passes from plate to plate without a step while they hop, swing or stand in an arch (each measures its neighbours in its own frame) */
  const upOf = new T.Vector3(), to = new T.Vector3(), tick = () => { if (!down) letters.forEach((l, i) => { const r = rowOf.get(i)!, k = r.indexOf(i), h = 2 * Math.max(1e-4, l.scale.y); upOf.set(0, 1, 0).applyQuaternion(l.quaternion); const side = (j: number | undefined) => j === undefined ? 0 : to.copy(letters[j].position).sub(l.position).dot(upOf) / h; dy[i].value.set(side(r[k - 1]), side(r[k + 1])); }); };
  const box = new T.Box3(); letters.forEach(l => box.expandByPoint(l.position)); const e = box.getSize(new T.Vector3());
  return { u: all, tick, view(h) { all.uMkW.value.y = h * look.least; }, size: Math.max(e.x, e.y, e.z) + (s[0] ?? 1), along: new T.Vector3(1, 0, 0) };
}

// ── how it comes: by how big it is and what it weighs ──
/** (task MW1) an arrival's beats, in seconds from its first light */
export interface Arrival {
  /** what it was asked for */ size: number; weight: number; air: boolean;
  /** 0 … 1: how much of a thing this is (weight counts for more in something big) */ force: number;
  /** the light has reached its far end */ light: number; /** the paint sets out, and is done */ paint: [number, number]; /** the brush's last lick */ stroke: [number, number];
  /** it waits this high (m) while it is painted, lets go, and is down (in the air: it takes its own weight) */ lift: number; fall: number; land: number;
  /** a light one is not dropped: it comes down over this long (s), swinging */ drift: number;
  /** all of it, to its landing and its last lick (a drift goes on after) */ length: number;
}
const lerp = T.MathUtils.lerp, clamp = T.MathUtils.clamp;   // (task MW1)
/** (task MW1) `size`: its greatest length (m); `weight` 0 … 1; `air`: it hangs or flies */
export function arrivalOf(size: number, weight: number, air = false): Arrival {
  const w = clamp(weight, 0, 1), force = clamp(Math.sqrt(w) * Math.pow(Math.max(.05, size) / 5, .6), 0, 1), light = lerp(.14, .5, force), done = lerp(.36, 1.3, force);
  const drift = w >= .15 ? 0 : 1.3 * (1 - w / .15) + .5, lift = drift ? (air ? .45 : .85) : air ? 0 : lerp(.12, .42, force), fall = done - .04, drop = drift || (air ? .1 + .3 * force : Math.sqrt(2 * lift / 9.8)), land = fall + drop, stroke: [number, number] = [done - .06, done + lerp(.16, .42, force)];
  return { size, weight: w, air, force, light, paint: [light * .45, done], stroke, lift, fall, land, drift, length: Math.max(stroke[1], drift ? 0 : land) };
}

/** (task MW1) what a thing of some material does as it lands: how far it gives (a share of its height), how fast that rings out, the mark on the ground */
export interface Landing { give: number; ring: number; dust: string; /** 0 … 1: how much goes up */ puff: number }
const ease = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, part = (t: number, a: number, b: number) => clamp((t - a) / Math.max(1e-4, b - a), 0, 1);   // (task MW1)

export interface MadeOpts {   // (task MW1)
  /** what it is drawn by: an object with its colours on, or letters already laid once */ obj: T.Object3D; letters?: T.Mesh[];
  look: MarkLook; place?: Partial<MarkPlace>; landing: Landing; weight: number; air?: boolean; /** how large it stands (its holder's scale) */ scale?: number;
  /** it has come down (or, in the air, taken its weight): once */ onLand?: (a: Arrival) => void;
  /** already here: the mark alone, no arrival */ here?: boolean; /** its paints are ready and all of it is still shown (to have its programs built ahead) */ dressed?: () => void;
}
export type Made = ReturnType<typeof makeMade>;   // (task MW1)
/** (task MW1) a thing with the mark on it, coming. It moves a group of its own round `obj`, so whoever moves the thing itself is never in its way, and
 *  the thing is there from its first moment for whatever asks the world: nobody waits for it. Call `tick` each frame, after the thing (or its letters) moved */
export function makeMade(o: MadeOpts) {
  const pose = new T.Group(), home = o.obj.parent; pose.name = 'made-pose'; home?.add(pose);
  const d = o.letters ? dressLetters(o.letters, o.look) : dressMade(o.obj, o.look, o.place), a = arrivalOf(d.size * (o.scale ?? 1), o.weight, !!o.air), R = o.look.rest, quiet = o.letters ? Math.min(R.near, R.strength + .2) : R.strength; pose.add(o.obj);   // (under letters the line is thin and lies on the world, not on a paint: it pales less)
  const box = o.letters ? null : new T.Box3().setFromObject(o.obj), k = 1 / Math.max(1e-3, o.scale ?? 1), foot = box && !box.isEmpty() && home ? home.worldToLocal(new T.Vector3(0, box.min.y, 0)).y : 0;   // (it gives about its foot)
  const extras: T.Object3D[] = [], shades: T.Mesh[] = []; o.obj.traverse(x => { const m = x as T.Mesh; if (o.letters) { if (x !== o.obj && x.visible && !o.letters.includes(m) && ((x as T.Sprite).isSprite || m.isMesh || (x as T.Line).isLine) && !(x.parent && extras.includes(x.parent))) extras.push(x); } else if (m.isMesh && m.visible && !m.geometry?.attributes.aMade) extras.push(x); else if (m.isMesh && m.castShadow) shades.push(m); });   // (what wears no mark, a halo or a small light, waits until the paint is half way)
  o.dressed?.();
  let t = o.here ? 1e3 : 0, landed = !!o.here, going = -1, gone: (() => void) | null = null, goSecs = 1, awake = 99, near = 0, hop = 9, hopK = 0, shown = true, held = false; const I = d.u.uMkIn.value;
  const show = (on: boolean) => { if (on === shown) return; shown = on; for (const x of extras) x.visible = on; for (const m of shades) m.castShadow = on; };
  const draw = () => {
    if (going >= 0) { const g = going / goSecs; I.set(1.15 - 1.4 * ease(part(g, .3, .78)), 1.15 - 1.4 * ease(part(g, 0, .55)), 1 - part(g, .74, 1)); show(g < .4); return; }
    if (t > a.length + .1) { I.set(2, 2, 2); show(true); return; }
    I.set(-.12 + 1.27 * ease(part(t, 0, a.light)), -.15 + 1.3 * part(t, ...a.paint), 1.17 * part(t, ...a.stroke) - .001); if (t >= a.stroke[1]) I.z = 2; show(t > lerp(a.light, a.paint[1], .5));
  };
  draw();
  return {
    arrival: a, along: d.along, u: d.u, pose, get t() { return t; }, get landed() { return landed; }, get leaving() { return going >= 0; },
    /** `height` the picture's height in pixels; `away` how far (m) the one who made it stands */
    tick(dt: number, height: number, away = 99) {
      if (held) { d.view(height); d.tick?.(); return; }
      t += dt; awake += dt; hop += dt; d.view(height); d.tick?.();
      if (going >= 0) { going += dt; if (going >= goSecs && gone) { const f = gone; gone = null; f(); } }
      draw();
      // the stroke: strong while it is new, then quiet; awake again when somebody comes near or speaks to it
      near += ((away < R.reach ? 1 : 0) - near) * Math.min(1, dt * 2.5); const rest = ease(part(t, a.length + R.full, a.length + R.full + R.pale)), call = 1 - ease(part(awake, 2, 3.5)), up = going >= 0 ? 1 : Math.max(1 - rest, call, near * (R.near - quiet) / (1 - quiet));
      d.u.uMkOn.value = lerp(quiet, 1, up); d.u.uMkW.value.w = lerp(o.letters ? (R.width + 1) / 2 : R.width, 1, up); d.u.uMkT.value = t;
      // its weight
      const p = pose.position, s = pose.scale; let y = 0, x = 0, rz = 0, sq = 0;
      if (t < a.land + 1.6 || hop < 1) {
        if (a.lift && t < a.land) { const f = part(t, a.fall, a.land); y = a.drift ? a.lift * (1 - ease(f) * .35 - f * .65) : a.lift * (1 - f * f) + Math.sin(part(t, a.fall - .16, a.fall) * Math.PI) * .05 * a.force; if (a.drift) { const e = (1 - f) * Math.min(1, t * 4); x = Math.sin((t - a.fall) * 3.6) * .22 * e; rz = -Math.sin((t - a.fall) * 3.6 + .5) * .34 * e; } }
        const q = t - a.land, L = o.landing;
        if (q >= 0) { if (a.air) y = -Math.sin(q * 5.2) * Math.exp(-q * 3.2) * (.05 + .5 * a.force) * Math.min(1, q * 9) * (a.drift ? .3 : 1); else sq = L.give * lerp(.3, 1, a.force) * Math.exp(-q * L.ring) * Math.cos(q * L.ring * 2.1) * (a.drift ? .25 : 1); }
        else if (!a.air && !a.drift) sq = -.1 * L.give * part(t, a.fall, a.land);   // (stretched a little as it falls)
        if (hop < 1) { const e = Math.sin(Math.min(1, hop / .34) * Math.PI) * hopK; y += Math.max(0, e) * .16; sq += hop > .34 ? hopK * .1 * Math.exp(-(hop - .34) * 9) : 0; }
      }
      s.set(1 + sq * .55, 1 - sq, 1 + sq * .55); if (t < a.light) s.multiplyScalar(lerp(.93, 1, ease(t / a.light))); p.set(x * k, y * k + foot * (1 - s.y), 0); pose.rotation.z = rz;
      if (!landed && t >= a.land) { landed = true; o.onLand?.(a); }
    },
    /** somebody spoke to it, or it did something: its stroke wakes */
    wake() { awake = 0; },
    /** something heavy came down beside it (0 … 1): it jumps a little */
    nudge(f: number) { if (landed && !a.air && hop > .6) { hop = 0; hopK = clamp(f * (1.15 - a.force), 0, 1); } },
    /** it is lost: paint to light from the end that came last, then the light, and the stroke last of all. `done` once, when nothing is left */
    leave(secs = 1.2, done?: () => void) { if (going >= 0) return; if (held) { done?.(); return; } if (!landed) this.hush?.(); t =Math.max(t, 1e3); landed = true; going = 0; goSecs = Math.max(.1, secs); gone = done ?? null; },
    /** the sound of its coming can be stopped: called when it is taken away or held before it has landed */ hush: null as (() => void) | null,
    /** still being painted */ get coming() { return going < 0 && !held && t < a.paint[1]; }, get held() { return held; },
    /** stopped half made, for good: part of it stands there as light of one colour, unpainted, and nothing moves (whoever stops it does the rest) */
    hold(colour: string) { if (held) return; if (!landed) this.hush?.(); held = true; I.set(.62, -1, 0); d.u.uMkHeart.value.set(colour); d.u.uMkEdge.value.set(colour).multiplyScalar(.6); show(false); },
    /** here now, whole (a scene begins) */
    finish() { if (going < 0 && !held) { t = Math.max(t, a.land + 2); if (!landed) { landed = true; o.onLand?.(a); } draw(); } },
  };
}

// ── what the ground does ──
const RING = /* glsl */`
uniform float uK, uForce; uniform vec3 uCol; varying vec2 vP;
float h1(float n) { return fract(sin(n * 91.7) * 4375.85); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = i.x + i.y * 57.; return mix(mix(h1(a), h1(a + 1.), f.x), mix(h1(a + 57.), h1(a + 58.), f.x), f.y); }
void main() { float r = length(vP), a = atan(vP.y, vP.x), out1 = mix(.42, .92, 1. - pow(1. - uK, 2.6)), lump = n2(vec2(cos(a), sin(a)) * 3.4 + 11.) , w = mix(.2, .07, uK) * (.5 + lump);
  float ring = 1. - smoothstep(w * .5, w, abs(r - out1 + (lump - .5) * .12)), dry = n2(vP * 9. + 4.);
  float al = ring * step(uK * 1.05 - .1, dry) * (1. - smoothstep(.55, 1., uK)) * (.35 + .5 * uForce); if (al < .02) discard; gl_FragColor = vec4(uCol, al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** (task MW1) rings of dust laid on the ground like dry brushwork, one flat plate each and only while it runs (three at once) */
export function landingRings(parent: T.Object3D, n = 3) {
  const geo = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), all = Array.from({ length: n }, () => { const mat = new T.ShaderMaterial({ uniforms: { uK: here(1), uForce: here(1), uCol: { value: new T.Color() } }, vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: RING, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), mesh = new T.Mesh(geo, mat); mesh.visible = false; mesh.renderOrder = 4; mesh.name = 'made-landing'; parent.add(mesh); return { mesh, mat, t: 9, secs: 1 }; });
  let i = 0;
  return {
    land(at: T.Vector3, radius: number, force: number, colour: string) { const r = all[i++ % n]; r.t = 0; r.secs = lerp(.45, .95, force); r.mesh.position.copy(at); r.mesh.position.y += .025; r.mesh.scale.setScalar(Math.max(.35, radius) * lerp(1.5, 2.1, force)); r.mesh.rotation.y = i * 2.4; r.mat.uniforms.uForce.value = force; (r.mat.uniforms.uCol.value as T.Color).set(colour); r.mesh.visible = true; },
    tick(dt: number) { for (const r of all) if (r.mesh.visible) { r.t += dt; r.mat.uniforms.uK.value = Math.min(1, r.t / r.secs); if (r.t >= r.secs) r.mesh.visible = false; } },
  };
}
