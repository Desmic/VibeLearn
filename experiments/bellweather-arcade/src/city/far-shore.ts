import * as T from 'three';
import type { LakeWall } from '../kit/lake-wall';
import type { FarShoreData, ShoreTier } from '../worlds/first-words-far-shore';

// (task FR1) The far shore on the wall of water: a living line of terraces, folded roofs and crimson trees along the
// waterline, going quieter and bluer up the land until it is air.
//  - `landIntoAir(wall, data)`: the wall's own sheet: its tiled land becomes one soft painted slope that thins into the
//    sky, and its waterline becomes a sum of sines the builder can stand things on. Run it as the wall is built
//    (kit/wall-spray.ts lakeWallAddOns); no draw of its own.
//  - `buildFarShore(wall, parent, options)`: everything that stands there. One painted material (vertex colours, no texture,
//    no shadow, no lamp), one draw a kind, real positions (nothing is bent in a shader).
// The haze colour and the hour are the wall's own uniforms (uHazeCol, uLight): the shore follows the day by itself.

type V3 = [number, number, number];
const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** the waterline's height (m up the bend from where the shore nominally starts) at x metres along the wall */
export const waterlineAt = (D: FarShoreData, x: number) => D.waterline.reduce((s, [a, len, ph]) => s + a * Math.sin(x / len * TAU + ph), 0);

const SH_LINE = 'float sh = uShore + (n2(vec2(m.x * .004, 3.1)) - .5) * .02 + (n2(vec2(m.x * .021, 7.7)) - .5) * .006;';
const LAND_FROM = '    float bandF = ', LAND_TO = '    // the sunlit top', ALPHA_LINE = 'alpha *= 1. - smoothstep(.9, .985,';
/** the wall's sheet: soft land that thins into the air, a waterline both sides can compute. False: the sheet has changed */
export function landIntoAir(wall: LakeWall, D: FarShoreData): boolean {
  const m = (wall.root.getObjectByName('lake-wall-sheet') as T.Mesh | undefined)?.material as T.ShaderMaterial | undefined;
  let f = m?.fragmentShader ?? ''; const a = f.indexOf(LAND_FROM), b = f.indexOf(LAND_TO), c = f.indexOf(ALPHA_LINE);
  if (!m || !f.includes(SH_LINE) || a < 0 || b < a || c < b) { console.warn('[city] far shore: the wall\'s sheet has changed; its land is left as it was'); return false; }
  const col = (s: string) => ({ value: new T.Color(s) }), n = (v: number) => v.toFixed(4);
  Object.assign(m.uniforms, { uFsA: col(D.paint.garden2), uFsB: col(D.paint.garden), uFsC: col(D.paint.riser), uFsAir: { value: new T.Vector3(...D.air.tint) } });
  const land = `    vec2 lq = vec2(m.x * .017 + lv * .012, lv * .034);
    float lb = n2(lq + n2(lq * 2.3) * .8), lk = n2(vec2(m.x * .06 - lv * .03, lv * .11));
    vec3 tone = mix(uFsA, uFsB, smoothstep(.3, .7, lb)); tone = mix(tone, uFsC, smoothstep(.5, .85, lk) * .5);
    tone = mix(tone, uHazeCol * uFsAir, smoothstep(${n(D.air.up[0] - 20)}, ${n(D.air.up[1] - 18)}, lv + (lb - .5) * 34.));
`;
  // (from the bottom up, so the places found above stay right)
  const end = f.indexOf(';', c) + 1;
  f = f.slice(0, c) + `alpha *= 1. - smoothstep(${n(D.sheet.thin[0])}, ${n(D.sheet.thin[1])}, max(0., v - sh) * uSweep * uR + (n2(vec2(m.x * .011 + v * 9., v * 14.)) - .5) * 46. + (n2(vec2(m.x * .04, v * 60.)) - .5) * 18.);
    if (land > .5 && alpha < .02) discard;   // (land gone into the air leaves no depth: the clouds behind it stay whole)` + f.slice(end);
  f = f.slice(0, a) + land + f.slice(b);
  f = f.replace(SH_LINE, `float sh = uShore + (${D.waterline.map(([k, len, ph]) => `${n(k)} * sin(m.x * ${(TAU / len).toFixed(6)} + ${n(ph)})`).join(' + ')}) / (uSweep * uR);`);
  f = f.replace('uniform vec3 uDeep,', 'uniform vec3 uFsA, uFsB, uFsC, uFsAir;\n  uniform vec3 uDeep,');
  m.fragmentShader = f; m.needsUpdate = true; return true;
}

// ── making shapes: triangles with a colour a corner and a kind (-1 a leaf, lit as part of its mass; 0 painted; 1 lit window; 2 falling water; 3 … 3.98 a wall, saying how far
// below its lip a corner is, see `wallKind`) ──
class Shape {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = [];
  tri(a: V3, b: V3, d: V3, ca: T.Color, cb = ca, cd = ca, kind: number | V3 = 0, nn?: [V3, V3, V3]) {
    const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V3 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    this.p.push(...a, ...b, ...d); if (nn) this.n.push(...nn[0], ...nn[1], ...nn[2]); else this.n.push(x, y, z, x, y, z, x, y, z);
    for (const q of [ca, cb, cd]) this.c.push(q.r, q.g, q.b); if (typeof kind === 'number') this.k.push(kind, kind, kind); else this.k.push(...kind);
  }
  quad(a: V3, b: V3, c: V3, d: V3, ca: T.Color, cb = ca, cc = cb, cd = ca, kind: number | [number, number, number, number] = 0) { const k = typeof kind === 'number' ? [kind, kind, kind, kind] : kind; this.tri(a, b, c, ca, cb, cc, [k[0], k[1], k[2]]); this.tri(a, c, d, ca, cc, cd, [k[0], k[2], k[3]]); }
  geometry() {
    const g = new T.BufferGeometry(), f = (a: number[], s: number) => new T.Float32BufferAttribute(a, s);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aKind', f(this.k, 1)); return g;
  }
}
/** a wall's corner `m` metres below its lip: the shader paints courses, a coping and arches from it (nothing below 18 m) */
const wallKind = (m: number) => 3 + .98 * (1 - Math.min(1, Math.max(0, m) / 18));
const inks = (D: FarShoreData) => Object.fromEntries(Object.entries(D.paint).map(([k, v]) => [k, new T.Color(v)])) as Record<keyof FarShoreData['paint'], T.Color>;
type Inks = ReturnType<typeof inks>;

/** the town's one form (docs/TOWN-SHAPES.md): a sheet folded once along K, its back side curling to the ground, its front side
 *  lifting off a lit room, the far end run out to a point. x along, y up, z out to the water; `w` long, `h` high, `d` deep */
function sail(S: Shape, C: Inks, o: { x: number; y: number; w: number; h: number; d: number; n: number; top: [T.Color, T.Color]; back: [T.Color, T.Color]; /** where along it the lit room begins and ends (0 … 1) */ from?: number; room?: number; bays?: number; flip?: boolean; ground?: boolean }) {
  const { w, h, d, n } = o, f = o.flip ? -1 : 1, P = (x: number, y: number, z: number): V3 => [f * (o.x + x * w), o.y + y * h, z * d];
  const K = (t: number) => P(-.5 + 1.52 * t, .5 + .3 * Math.sin(t * 2.2) + .68 * t * t * t, .06 + .26 * t);
  const lift = (t: number) => (o.ground === false ? .3 : 0) + (o.ground === false ? .3 : .62) * smooth(.02, .5, t);
  const A = (t: number) => { const e = Math.pow(1 - t, .92), k = K(t); return P(-.56 + 1.58 * t, 0, 0).map((v, i) => i === 0 ? mix(k[0], v, .9) : i === 1 ? mix(k[1], o.y + h * lift(t), e) : k[2] + d * .62 * e) as V3; };
  const B = (t: number) => { const e = Math.pow(1 - t, .85), k = K(t); return [k[0] - f * w * .03 * e, mix(k[1], o.y + h * (o.ground === false ? .34 : .06 + .3 * t), e), k[2] - d * .66 * e] as V3; };
  const th = .045 * h, dn = (v: V3, k = 1): V3 => [v[0], v[1] - th * k, v[2]], c = (a: [T.Color, T.Color], t: number) => a[0].clone().lerp(a[1], t);
  const q = (a: V3, b: V3, e: V3, g: V3, ca: T.Color, cb: T.Color) => f > 0 ? S.quad(a, b, e, g, ca, cb, cb, ca) : S.quad(b, a, g, e, cb, ca, ca, cb);
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, a0 = A(t0), a1 = A(t1), k0 = K(t0), k1 = K(t1), b0 = B(t0), b1 = B(t1);
    q(a0, a1, k1, k0, c(o.top, t0), c(o.top, t1)); q(k0, k1, b1, b0, c(o.back, t0), c(o.back, t1));
    // the worn pale edge, and the shaded side under it
    q(dn(a0), dn(a1), a1, a0, C.rim, C.rim); if (f > 0) S.quad(dn(k0, 1.4), dn(k1, 1.4), dn(a1), dn(a0), C.under, C.under, C.blush, C.blush); else S.quad(dn(k1, 1.4), dn(k0, 1.4), dn(a0), dn(a1), C.under, C.under, C.blush, C.blush);   // (deep at the crease, warm at the edge)
  }
  if (!o.room) return;
  // the lit room under the lifted side: a run of warm panes between leaning dark posts, set back from the edge
  const from = o.from ?? (o.ground === false ? .14 : .24), bays = o.bays ?? 4, z = .34, foot = (t: number): V3 => { const a = A(t); return [a[0], o.y, mix(K(t)[2], a[2], z)]; }, head = (t: number): V3 => { const a = A(t), k = K(t); return [a[0] + f * w * .02, mix(k[1], a[1], z) - th, mix(k[2], a[2], z)]; };
  for (let i = 0; i < bays; i++) {
    const t0 = mix(from, o.room, i / bays), t1 = mix(from, o.room, (i + 1) / bays), g = (.05 + .13 * (i % 2)) * (t1 - t0), a = foot(t0 + g), b = foot(t1 - g), e = head(t1 - g), l = head(t0 + g);
    const hot = C.window.clone().lerp(C.ember, .18 * (i % 3)), low = hot.clone().lerp(C.lit, .3); hot.multiplyScalar(.72);
    if (f > 0) S.quad(a, b, e, l, low, low, hot, hot, 1); else S.quad(b, a, l, e, low, low, hot, hot, 1);
    const p0 = foot(t1 - g), p1 = foot(Math.min(o.room, t1 + g)), p2 = head(Math.min(o.room, t1 + g)), p3 = head(t1 - g); q(p0, p1, p2, p3, C.frame, C.frame);
  }
}
/** the pale shell a roof stands on: a low folded front that leans out, in shade under the eaves */
function base(S: Shape, C: Inks, w: number, h: number, d: number, x = 0) {
  const a: V3 = [x - w * .5, -h, d * .52], b: V3 = [x + w * .1, -h, d * .74], c: V3 = [x + w * .52, -h, d * .4], a1: V3 = [x - w * .54, 0, d * .5], b1: V3 = [x + w * .16, 0, d * .86], c1: V3 = [x + w * .66, h * .3, d * .5];
  const lo = wallKind(2.3), hi = wallKind(.3), K: [number, number, number, number] = [lo, lo, hi, hi]; S.quad(a, b, b1, a1, C.cream, C.cream, C.lit, C.lit, K); S.quad(b, c, c1, b1, C.lilac, C.lilac, C.blush, C.blush, K); const back: V3 = [x, 0, -d * .4]; S.tri(a1, b1, back, C.cream); S.tri(b1, c1, back, C.cream);
}

function houseGeometry(kind: 0 | 1 | 2, D: FarShoreData, full: boolean) {
  const C = inks(D), S = new Shape(), n = full ? 8 : 5;
  if (kind === 0) { base(S, C, .7, .08, .5); sail(S, C, { x: 0, y: 0, w: 1.06, h: .36, d: .66, n, top: [C.cream, C.rim], back: [C.blush, C.lilac], from: .27, room: .4, bays: 2 }); }
  else if (kind === 1) { base(S, C, .74, .16, .56); sail(S, C, { x: -.04, y: 0, w: .9, h: .32, d: .68, n, top: [C.cream, C.rim], back: [C.lilac, C.lilac], from: .3, room: .56, bays: 2 });
    sail(S, C, { x: .1, y: .3, w: .76, h: .34, d: .48, n, top: [C.lit, C.rim], back: [C.blush, C.lilac], from: .2, room: .4, bays: 1, ground: false }); }
  else { // the hall: three red sails, one over the other, no two alike, glass between
    base(S, C, .8, .12, .5);
    sail(S, C, { x: -.06, y: 0, w: .98, h: .3, d: .6, n: n + 2, top: [C.red, C.ember], back: [C.wine, C.red], from: .3, room: .7, bays: 3 });
    sail(S, C, { x: .02, y: .25, w: .9, h: .3, d: .5, n: n + 2, top: [C.ember, C.red], back: [C.wine, C.wine], from: .26, room: .58, bays: 3, ground: false });
    sail(S, C, { x: .13, y: .5, w: .78, h: .34, d: .4, n: n + 2, top: [C.red, C.ember], back: [C.wine, C.red], from: .2, room: .44, bays: 2, ground: false }); }
  return S.geometry();
}
/** a mass of pointed leaves: a dark heart, and leaves lying out from it, lighter toward the top */
function clump(S: Shape, C: Inks, r: () => number, at: V3, rx: number, ry: number, leaves: number, cols: [T.Color, T.Color, T.Color], size: number) {
  const N = 6, ring = (y: number, k: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i + y * .3) / N * TAU; return [at[0] + Math.cos(a) * rx * k, at[1] + y * ry, at[2] + Math.sin(a) * rx * k]; });
  const lo = ring(-.25, .74), hi = ring(.45, .62), top: V3 = [at[0], at[1] + ry * .85, at[2]], bot: V3 = [at[0], at[1] - ry * .5, at[2]];
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; S.quad(lo[j], lo[i], hi[i], hi[j], cols[0], cols[0], cols[1], cols[1]); S.tri(hi[j], hi[i], top, cols[1], cols[1], cols[2]); S.tri(lo[i], lo[j], bot, cols[0]); }
  for (let i = 0; i < leaves; i++) {
    const a = (i * .618034 % 1) * TAU + r() * .5, y = mix(-.35, .95, Math.pow((i + .5) / leaves, .8)), k = Math.sqrt(Math.max(.05, 1 - y * y * .85)), len = size * mix(.7, 1.35, r()), wd = len * .34, ca = Math.cos(a), sa = Math.sin(a), up = mix(-.15, .55, r()) + y * .35;
    const b: V3 = [at[0] + ca * rx * k * .78, at[1] + y * ry, at[2] + sa * rx * k * .78], tip: V3 = [b[0] + ca * len, b[1] + up * len * .7, b[2] + sa * len], l: V3 = [b[0] + ca * len * .35 - sa * wd, b[1] + up * len * .3, b[2] + sa * len * .35 + ca * wd], g: V3 = [b[0] + ca * len * .35 + sa * wd, b[1] + up * len * .3, b[2] + sa * len * .35 - ca * wd];
    // (lit as part of the mass, not as a loose blade: that is what keeps it from shimmering)
    const nn: V3 = [ca * k * .7, .35 + y * .75, sa * k * .7], q = Math.hypot(...nn), m: V3 = [nn[0] / q, nn[1] / q, nn[2] / q], c = cols[1].clone().lerp(y > .2 ? cols[2] : cols[0], Math.min(1, Math.abs(y - .2) * 1.3 * r() + .1));
    S.tri(b, g, tip, c, c, c, -1, [m, m, m]); S.tri(b, tip, l, c, c, c, -1, [m, m, m]);
  }
}
function treeGeometry(full: boolean, D: FarShoreData, seed: number) {
  const C = inks(D), S = new Shape(), r = rand(seed);
  const limb = (a: V3, b: V3, ra: number, rb: number) => { const p = (c: V3, k: number, i: number): V3 => [c[0] + Math.cos(i / 3 * TAU) * k, c[1], c[2] + Math.sin(i / 3 * TAU) * k]; for (let i = 0; i < 3; i++) S.quad(p(a, ra, i + 1), p(a, ra, i), p(b, rb, i), p(b, rb, i + 1), C.trunk); };
  // painting 34's trees: a dark leaning trunk that forks, and broad flat masses of leaf, one over the other
  const pads: [V3, number, number][] = full ? [[[-.36, .55, .1], .32, .17], [[.34, .6, .16], .35, .18], [[-.04, .64, -.26], .34, .18], [[.02, .8, .06], .38, .2], [[.54, .74, -.12], .24, .13], [[-.22, .92, -.02], .22, .13]] : [[[-.3, .58, .1], .36, .2], [[.34, .64, .04], .38, .21], [[.0, .82, -.04], .34, .2]];
  const fork: V3 = [.08, .34, 0]; limb([-.04, 0, 0], fork, .065, .04); for (const [c] of pads.slice(0, full ? 4 : 2)) limb(fork, [c[0] * .8, c[1] - .04, c[2] * .8], .035, .012);
  pads.forEach(([c, a, b], i) => clump(S, C, r, c, a, b, full ? 44 : 20, i % 2 ? [C.crownDeep, C.crownRose, C.crownPink] : [C.crownDeep, C.crown, C.crownLit], full ? .115 : .17));
  return S.geometry();
}
/** a low bush in greys, so its own colour can be red or green */
function bushGeometry(D: FarShoreData, seed: number) { const C = inks(D), S = new Shape(), g = (v: number) => new T.Color(v, v, v); clump(S, C, rand(seed), [0, .2, 0], .5, .34, 9, [g(.34), g(.72), g(1.05)], .26); return S.geometry(); }
function cypressGeometry() {
  const S = new Shape(), rows: [number, number][] = [[0, .05], [.16, .13], [.5, .1], [.8, .045], [1, 0]], a = new T.Color(.55, .55, .7), b = new T.Color(1.25, 1.2, 1);
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < 5; i++) { const p = (q: number, j: number): V3 => [Math.cos(j / 5 * TAU) * rows[q][1], rows[q][0], Math.sin(j / 5 * TAU) * rows[q][1]], ca = a.clone().lerp(b, rows[k][0]), cb = a.clone().lerp(b, rows[k + 1][0]); S.quad(p(k, i + 1), p(k, i), p(k + 1, i), p(k + 1, i + 1), ca, ca, cb, cb); }
  return S.geometry();
}

/** what every thing on the shore is painted with. Far things keep an order among themselves past the camera's far plane: their
 *  depth is pressed into the thin space just before it, not all put at one value */
function shoreMaterial(wall: LakeWall, D: FarShoreData, sun?: T.IUniform<T.Vector3>) {
  const sheet = (wall.root.getObjectByName('lake-wall-sheet') as T.Mesh).material as T.ShaderMaterial, v = (a: V3) => ({ value: new T.Vector3(...a) }), to = wall.opts.toward;
  const uniforms: Record<string, T.IUniform> = {
    uHazeCol: sheet.uniforms.uHazeCol, uLight: sheet.uniforms.uLight, uTime: sheet.uniforms.uTime, uSunDir: sun ?? v([-to[0] * .8, .5, -to[1] * .8 + .3]),
    uShade: v(D.light.shade), uWarm: v(D.light.sun), uLake: { value: new T.Vector3(-to[0], .55, -to[1]).normalize() }, uK: { value: new T.Vector4(D.light.fromLake, D.light.glow, D.air.from, D.air.over) }, uUp: { value: new T.Vector2(...D.air.up) }, uAir: v(D.air.tint), uInside: { value: new T.Color(D.paint.under).multiplyScalar(.42) }, uLamp: { value: new T.Color(D.paint.window) },
    uFoot: { value: new T.Vector3(...wall.opts.foot) }, uToward: { value: new T.Vector3(to[0], 0, to[1]).normalize() }, uBend: { value: new T.Vector3(wall.opts.radius, (wall.opts.shore?.from ?? .84) * wall.opts.sweep, 0) }, uEnds: { value: new T.Vector3(D.along[0], D.along[1], D.ends) },
  };
  const m = new T.ShaderMaterial({ uniforms, side: T.DoubleSide, fog: false, vertexColors: true,
    // blended yet in the solid list, as the wall's sheet is: drawn after the sky and the sheet, writing depth
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`
    attribute float aKind; uniform vec3 uFoot, uToward, uBend, uEnds; uniform vec4 uK; uniform vec2 uUp;
    varying vec3 vCol, vN, vW; varying float vKind, vAir, vSeed, vGone, vX;
    void main(){
      vec4 p = vec4(position, 1.); vec3 n = normal; vCol = color; vKind = aKind; vSeed = 0.;
      #ifdef USE_INSTANCING
        mat3 im = mat3(instanceMatrix); p = instanceMatrix * p; n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]))); vSeed = fract(dot(instanceMatrix[3].xyz, vec3(.137, .311, .173)));
      #endif
      #ifdef USE_INSTANCING_COLOR
        if (aKind < .5 || aKind > 2.5) vCol *= instanceColor.rgb;
      #endif
      p = modelMatrix * p; vW = p.xyz; vN = normalize(mat3(modelMatrix) * n);
      // how far up the land it stands (m along the bend), how far off, how near the shore's two ends
      vec3 c = p.xyz - uFoot; float out_ = dot(c, uToward), th = atan(out_, uBend.x - c.y), lv = max(0., (th - uBend.y) * uBend.x), x = dot(c, vec3(uToward.z, 0., -uToward.x));
      vX = x; float d = distance(p.xyz, cameraPosition);
      float a = 1. - exp(-max(0., d - uK.z) / uK.w), b = smoothstep(uUp.x, uUp.y, lv), e = max(smoothstep(uEnds.x + uEnds.z, uEnds.x, x), smoothstep(uEnds.y - uEnds.z, uEnds.y, x));
      vAir = 1. - (1. - a) * (1. - b * .9); vGone = 1. - (1. - smoothstep(.45, .95, b)) * (1. - e);   // (high up and at its ends it thins into the sky itself, not into a pale shape before it)
      vec4 mv = viewMatrix * p; gl_Position = projectionMatrix * mv;
      float z = gl_Position.z / gl_Position.w; if (gl_Position.w > 0. && z > .99994) gl_Position.z = gl_Position.w * (.99994 + .000009 * (1. - 523. / max(523., -mv.z)));
    }`,
    fragmentShader: /* glsl */`
    uniform vec3 uHazeCol, uSunDir, uShade, uWarm, uLake, uAir, uInside, uLamp; uniform vec4 uK; uniform float uLight, uTime;
    varying vec3 vCol, vN, vW; varying float vKind, vAir, vSeed, vGone, vX;
    float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
    void main(){
      if (vGone > .98) discard;
      vec3 n = normalize(vN); if (vKind > -.5 && dot(n, cameraPosition - vW) < 0.) n = -n;   // (not gl_FrontFacing: some houses are mirrored)
      float s = mix(dot(n, normalize(uSunDir)), dot(n, uLake), uK.x), lit = smoothstep(-.12, .5, s);
      // a broad dry brush, laid along the shore
      float br = n2(vec2(vW.z * .16 + vW.y * .05, vW.y * .5 + vW.x * .11));
      float d = distance(vW, cameraPosition), fine = n2(vec2(vW.z * .55 - vW.y * .3, vW.y * 1.7 + vW.x * .4)), near = 1. - smoothstep(60., 320., d);
      vec3 c = vCol * mix(uShade, uWarm, lit) * (.88 + .24 * br);
      // close by, on what is built, broken strokes of a neighbour's colour (docs/TOWN-SHAPES.md: along the fold, no dots)
      if (vKind > -.5) c *= mix(vec3(1.), mix(vec3(.84, .84, 1.08), vec3(1.14, 1.03, .9), smoothstep(.36, .64, fine)), near * .8); float k = uLight, air = vAir;
      if (vKind > 2.5) {
        // a wall close by: a pale coping with its shade, courses laid by hand, and here and there a run of arches down to the water,
        // a lamp in one or two. From the court none of it is drawn: there the wall is one quiet line
        float dl = (1. - (vKind - 3.) / .98) * 18., wn = 1. - smoothstep(140., 420., d), aa = max(max(fwidth(dl), fwidth(vX)), .02);
        float co = dl + (n2(vec2(vX * .21, dl * .3)) - .5) * 1.1, line = 1. - smoothstep(.05, .05 + aa, abs(fract(co / 2.6 + .5) - .5) * 2.6); c *= 1. - .17 * line * wn;
        float cop = 1. - smoothstep(.9, .9 + aa, dl); c *= mix(1., mix(1. - .3 * (1. - smoothstep(.9, 2.6, dl)), 1.12, cop), wn);
        float cell = floor(vX / 12.), fx = (fract(vX / 12.) - .5) * 12., wide = 2.7 + 1.1 * h1(vec2(cell, 3.)), hd = dl - 2.6 - wide, rr = hd < 0. ? length(vec2(fx, hd)) : abs(fx);
        float there = step(.47, n2(vec2(cell * .31, 7.))) * wn, in_ = (1. - smoothstep(wide, wide + aa, rr)) * there, ring = (1. - smoothstep(wide + .8, wide + .8 + aa, rr)) * there - in_;
        c *= 1. + .13 * ring;
        vec3 deep = mix(uInside, c * .62, smoothstep(wide - 1.1, wide - 1.1 + aa, fx)); deep = mix(deep, uLamp * .8, step(.72, h1(vec2(cell, 9.))) * smoothstep(-wide * .4, 5., hd) * .7);
        c = mix(c, deep, in_);
      } else if (vKind > 1.5) { float f = n2(vec2(vW.z * 1.3, vW.y * .16 + uTime * 1.6)); c = vCol * (.72 + .38 * f); }
      else if (vKind > .5) {
        // a lit window: warmer as the day goes; now and then a room goes dark for a while
        float on = smoothstep(-.82, -.7, sin(uTime * .09 + vSeed * 40.)); c = vCol * mix(.55, uK.y, on); k = mix(1., uLight, .35); air *= .82; }
      // the hour and the air, as the wall takes them
      c *= mix(.42, 1., k); air = mix(min(1., air + .35 * (1. - air)), air, uLight);
      gl_FragColor = vec4(mix(c, uHazeCol * uAir, air), 1. - vGone);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  m.name = 'far-shore'; return m;
}

export interface FarShoreOptions { data: FarShoreData; tier?: ShoreTier; /** the sun's direction, shared (kit/water.ts waterLight.uSunDir) */ sun?: T.IUniform<T.Vector3> }

/** everything that stands on the far shore. `tick` has nothing to do yet beyond the wall's own (time, haze and hour are the
 *  wall's uniforms); it is here so that a caller need not change when the shore gets a life of its own */
export function buildFarShore(wall: LakeWall, parent: T.Object3D, o: FarShoreOptions) {
  const D = o.data, tier = D.tiers[o.tier ?? 'high'], r = rand(D.seed), W = wall.opts, along = W.sweep * W.radius, from = W.shore?.from ?? .84, Q = D.terrace;
  const root = new T.Group(); root.name = 'far-shore'; const mat = shoreMaterial(wall, D, o.sun), C = inks(D);
  const nrm = new T.Vector3(), bend = new T.Vector3(), toward = new T.Vector3(W.toward[0], 0, W.toward[1]).normalize(), side = new T.Vector3(toward.z, 0, -toward.x);
  /** a place on the land: x along, b metres up the bend from the nominal waterline, n metres out from it */
  const place = (x: number, b: number, n: number, out = new T.Vector3()) => wall.at(.5 + x / W.width, from + b / along, n, out);
  const cl = Math.cos(D.lean), sl = Math.sin(D.lean);
  /** which way things stand there: X along the shore, Y their up, Z out over the water */
  const axes = (b: number, X: T.Vector3, Y: T.Vector3, Z: T.Vector3) => { const v = from + b / along, th = v * W.sweep; wall.upAt(v, nrm); bend.copy(toward).multiplyScalar(Math.cos(th)).setY(Math.sin(th)); Y.copy(bend).multiplyScalar(cl).addScaledVector(nrm, sl); Z.copy(nrm).multiplyScalar(cl).addScaledVector(bend, -sl); X.crossVectors(Y, Z); };
  const flip = (() => { const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(); axes(0, X, Y, Z); return X.dot(side) < 0 ? -1 : 1; })();   // which way local x runs against `x`

  // how much town there is at x, and the terraces there
  const town = (x: number) => { let t = 0; for (const [c, half, k] of D.towns) t = Math.max(t, k * (1 - smooth(half * .55, half * 1.5, Math.abs(x - c)))); return t; };
  const wave = (x: number, k: number) => Math.sin(x / 47 + k * 2.1) * .5 + Math.sin(x / 21.7 - k * 1.3 + 2) * .3 + Math.sin(x / 113 + k * 4.4) * .5;
  const bare = (x: number) => { let t = 0; for (const [c, half] of D.bare) t = Math.max(t, 1 - smooth(half * .6, half * 1.3, Math.abs(x - c))); return t; };
  const live = (x: number) => (1.12 + (Q.most - 1.12) * town(x) + wave(x, 9) * .2) * (1 - bare(x));
  /** fewer things the farther off (from the court) */
  const thin = (x: number) => mix(1, .5, smooth(600, 1500, Math.abs(x)));
  /** the profile at x: for each terrace its lip and its back, as [b, n]; a terrace past the town's height lies flat on the land */
  const profile = (x: number) => {
    const wl = waterlineAt(D, x), out: { lip: [number, number]; back: [number, number]; k: number }[] = []; const e = 1 - bare(x); let b = wl + 1 + (1 + Q.quay * e) * cl, n = .8 + (Q.out + wave(x, 3) * 4) * e; const L = live(x);
    for (let i = 0; i < Q.most; i++) {
      const k = Math.min(1, Math.max(0, L - i)), dep = mix(Q.back[0], Q.back[1], .5 + .4 * wave(x, i)) * mix(.6, 1, k) * mix(.5, 1, town(x)), up = mix(Q.up[0], Q.up[1], .5 + .45 * wave(x, i + .5)) * k;
      const lip: [number, number] = [b, n], back: [number, number] = [b + dep * sl, Math.max(.4, n - dep * cl)]; out.push({ lip, back, k }); b = back[0] + up * cl; n = back[1] + up * sl;
    }
    return { wl, rows: out, top: [b, n] as [number, number] };
  };

  // ── the land: quays, risers, treads, then a garden slope that goes into the sheet's own ──
  const land = new Shape();
  { type St = { p: T.Vector3[]; k: number[] }; let was: St | null = null, lastX = 0; const step = Q.step, rl = rand(D.seed + 7), run = (x: number, j: number) => .5 + .5 * Math.sin(x / 38 + j * 2.4 + 1.3 * Math.sin(x / 91 + j));
    for (let x = D.along[0]; x <= D.along[1]; x += step * mix(.6, 1.4, r()) * (x > D.near.x[0] && x < D.near.x[1] ? .75 : 1)) r();   // (the draws the land once took from the town's numbers: the town stands where it was judged)
    for (let x = D.along[0]; x <= D.along[1]; x += step * mix(.7, 1.3, rl()) * (x > D.near.x[0] - 60 && x < D.near.x[1] + 60 ? .5 : 1)) {
      const F = profile(x), p: T.Vector3[] = [], k: number[] = [], add = (b: number, n: number, t: number) => { p.push(place(x, b, n)); k.push(t); }, q0 = F.rows[0].lip;
      // (the walls billow, no two alike, so they turn light and shade by turns; a plain zigzag stood over the rider as bare facets)
      const fold = (Math.sin(x / 6.6 + 1.9 * Math.sin(x / 29)) + .5 * Math.sin(x / 15.7 + 2)) * Q.fold * (1 - .9 * bare(x)) * mix(.45, 1, town(x)), up = town(x);
      add(F.wl - 5, -.5, 0); add(F.wl + 1.5, q0[1] * .72 + fold, 0);
      F.rows.forEach((R, q) => { add(R.lip[0], R.lip[1] + (q ? .5 : 1) * fold * R.k, R.k); add(R.back[0], R.back[1], R.k); });
      add(F.top[0], F.top[1], 0); add(F.top[0] + 4 + up * (16 + wave(x, 5) * 7), .6, 0); add(F.top[0] + 9 + up * 34, -.5, 0);
      // each place's colour from smooth runs along the shore: j 0 the foot out of the water, then riser and tread by turns, then the slope
      const paint = (x: number, j: number, k: number, foot: boolean, out: T.Color) => {
        const t = run(x, j), last = p.length - 1 - j;
        if (j === 0) return foot ? out.copy(C.sea).lerp(C.lilac, .3 * t) : out.copy(C.blush).lerp(C.quay, .25 + .4 * t);
        if (last < 3) return out.copy(C.garden).lerp(C.garden2, t).lerp(C.riser, .2);
        if (j % 2) return out.copy(j === 1 ? C.quay : C.riser).lerp(C.cream, j === 1 ? .2 : .2 + .45 * t).lerp(foot ? C.lilac : C.rim, foot ? .3 : .3).lerp(C.garden2, smooth(.72, .95, run(x * 1.7, j + 5)) * .75);
        return out.copy(C.path).lerp(C.garden, smooth(.3, .62, t + .4 * (1 - k))).lerp(foot ? C.earth : C.garden2, foot ? .1 : .4);
      };
      if (was) for (let j = 0; j + 1 < p.length; j++) {
        const w = was as St, A = w.p[j].toArray() as V3, B = p[j].toArray() as V3, E = p[j + 1].toArray() as V3, G = w.p[j + 1].toArray() as V3, x0 = lastX, c = [paint(x0, j, w.k[j], true, new T.Color()), paint(x, j, k[j], true, new T.Color()), paint(x, j, k[j], false, new T.Color()), paint(x0, j, w.k[j], false, new T.Color())];
        // the walls (the quay's two faces, then each riser) say how far below their lip they are
        const wall_ = j < 2 || (j % 2 === 1 && j < 2 * Q.most + 2), deep = (s: St, at: number, lip: number) => { let m = 0; for (let e = at; e < lip; e++) m += s.p[e].distanceTo(s.p[e + 1]); return wallKind(m); }, lip = j < 2 ? 2 : j + 1;
        const ks: [number, number, number, number] = [deep(w, j, lip), deep({ p, k }, j, lip), deep({ p, k }, j + 1, lip), deep(w, j + 1, lip)], tall = Math.max(w.p[j].distanceTo(w.p[j + 1]), p[j].distanceTo(p[j + 1])) > 2.5 || j < 2;
        land.quad(A, B, E, G, c[0], c[1], c[2], c[3], wall_ && tall ? ks : 0);
      }
      lastX = x;
      was = { p, k };
    } }
  // threads of water, terrace to terrace and into the lake
  for (const [x, k, w] of D.falls) {
    const F = profile(x), up = F.rows.slice(0, k + 1).reverse(), path: [number, number][] = []; for (const R of up) path.push([R.back[0], R.back[1] + .5], [R.lip[0] + .5, R.lip[1] + 1.6]); path.push([F.wl - 1, F.rows[0].lip[1] + .5]);
    for (let i = 0; i + 1 < path.length; i++) { const s = (j: number, e: number) => { const [b, n] = path[j]; return place(x + e * w * (.5 + .12 * j), b, n).toArray() as V3; }; land.quad(s(i, -1), s(i, 1), s(i + 1, 1), s(i + 1, -1), C.water, C.water, C.water, C.water, 2); }
  }
  const landMesh = new T.Mesh(land.geometry(), mat); landMesh.name = 'far-shore-land'; landMesh.frustumCulled = false; root.add(landMesh);

  // ── what stands on it ──
  type Lay = { m: T.Matrix4; c: T.Color; far: number }; const lays: Record<string, Lay[]> = { shell: [], stack: [], hall: [], tree: [], treeFar: [], bush: [], cypress: [] };
  const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), P = new T.Vector3(), B = new T.Matrix4(), q = new T.Quaternion(), spin = new T.Quaternion(), yUp = new T.Vector3(0, 1, 0), sc = new T.Vector3();
  // (`share`: how many of its kind this tier keeps. Every place is decided with the same numbers on every tier, and what is left out
  // is left out by a number of its own, so Medium and Low are High's town with fewer leaves, not another town)
  const spare = rand(D.seed + 11);
  const put = (kind: string, x: number, b: number, n: number, yaw: number, s: V3, tint: string, k = 1, share = 1) => { if (spare() > share) return; axes(b, X, Y, Z); B.makeBasis(X, Y, Z); q.setFromRotationMatrix(B).multiply(spin.setFromAxisAngle(yUp, yaw)); place(x, b, n, P); lays[kind].push({ m: new T.Matrix4().compose(P, q, sc.set(...s)), c: new T.Color(tint).multiplyScalar(k), far: Math.abs(x + 100) }); };
  const on = (x: number, k: number, back: number): [number, number, number] => { const R = profile(x).rows[k]; return [mix(R.lip[0], R.back[0], back), mix(R.lip[1], R.back[1], back), R.k]; };
  const pick = <V>(a: V[]) => a[Math.floor(r() * a.length)], span = ([a, b]: [number, number]) => mix(a, b, r());
  const keep = (x: number, wide: number, k: number) => D.halls.some(([hx, hk, hw]) => Math.abs(k - hk) <= 1 && Math.abs(x - hx) < (hw + wide) * (k === hk ? .52 : .3)) || D.falls.some(([fx, fk, fw]) => k <= fk && Math.abs(x - fx) < wide * .55 + fw);
  for (const [x, k, w] of D.halls) { const [b, n] = on(x, k, .55); put('hall', x, b + 1, n, flip * -.12, [w * flip, w * .92, w * .8], '#ffffff'); }
  for (let k = 0; k < Q.most; k++) {
    // houses: shoulder to shoulder in a village's lower streets, one by one higher up
    for (let x = D.along[0] + r() * 30; x < D.along[1];) {
      const t = town(x), w = span(D.house.wide) * mix(.72, 1, t),   // (a lone roof is a small one)
         [b, n, liveK] = on(x, k, .5), can = liveK > .75 && !keep(x, w, k);
      if (can && r() < (k ? t * .85 : mix(D.house.quiet, 1, t)) * thin(x)) {
        const red = r() < D.house.red * t, two = r() < .3 && k > 0 && t > .5, f = r() < .88 ? 1 : -1;   // (the points go with the wind: nearly all one way)
        put(two ? 'stack' : 'shell', x, b + .8, n, (r() - .5) * .45, [w * f * flip, w * mix(.85, 1.15, r()), w * mix(.75, .95, r())], red ? '#ff7f68' : pick(D.house.tints), mix(.94, 1.04, r()));
        x += w * (t > .5 ? mix(.9, 1.2, r()) : mix(1.6, 3, r()));
      } else x += D.house.every * mix(.5, 1.1, r());
    }
    // trees: behind and between, in loose company; more where there is no town
    for (let x = D.along[0] + r() * 20; x < D.along[1]; x += D.tree.every * mix(.35, 1.5, r())) {
      const [b, n, liveK] = on(x, k, mix(.62, .98, r())); if (liveK < .4 || r() > mix(.62 * smooth(.15, .8, wave(x * 1.4, 7)), .66 - .06 * k, town(x)) * thin(x) || keep(x, 5, k)) continue;   // (in the quiet they stand in small companies)
      const h = span(D.tree.tall) * mix(k ? 1 : .8, .8, k / Q.most), wide = h * mix(1, 1.35, r()), close = tier.full && x > D.near.x[0] && x < D.near.x[1] && k <= D.near.terrace;
      put(close ? 'tree' : 'treeFar', x, b, n, r() * TAU, [wide, h, wide], pick(D.tree.tints), mix(.88, 1.1, r()), tier.things);
    }
    for (let x = D.along[0] + r() * 40; x < D.along[1]; x += D.cypress.every * mix(.4, 1.6, r())) { const [b, n, liveK] = on(x, k, .85); if (liveK < .6 || keep(x, 3, k) || r() > thin(x)) continue; const N = 1 + Math.floor(r() * 3); for (let i = 0; i < N; i++) { const h = span(D.cypress.tall); put('cypress', x + i * 4.2, b, n, r() * 6, [h, h, h], pick(D.cypress.tints), 1, tier.things); } }
    // planting over the lips, so no edge is a ruled line
    for (let x = D.along[0] + r() * 9; x < D.along[1]; x += D.bush.every * mix(.4, 1.7, r())) { const s = span(D.bush.size), R = profile(x).rows[k], dep = Math.hypot(R.back[0] - R.lip[0], R.back[1] - R.lip[1]), [b, n, liveK] = on(x, k, Math.min(.8, (s * .8 + Q.fold + 1) / Math.max(1, dep) + .2 * r())); if (liveK < .3 || Math.sin(x / 31 + k * 2) < mix(.35, -.45, town(x)) || keep(x, 4, k)) continue; const g = r() < D.bush.green; put('bush', x, b, n, r() * 6, [s * 1.3, s, s], g ? pick(D.bush.greens) : D.paint[r() < .6 ? 'crown' : 'crownRose'], g ? 1.1 : 1.15, tier.bushes); }
  }
  // lone trees up the garden slope, thinning into the air
  for (let x = D.along[0]; x < D.along[1]; x += 30 * mix(.3, 1.6, r())) { if (town(x) < .3 + .5 * r()) continue; const F = profile(x), t = Math.pow(r(), 1.5), h = span(D.tree.tall) * .85; put('treeFar', x, F.top[0] + 4 + t * 52, mix(F.top[1], .5, Math.min(1, t * 2.4)), r() * TAU, [h * 1.2, h, h * 1.2], pick(D.tree.tints), .95, tier.things); }

  const shapes: Record<string, () => T.BufferGeometry> = { shell: () => houseGeometry(0, D, tier.full), stack: () => houseGeometry(1, D, tier.full), hall: () => houseGeometry(2, D, tier.full), tree: () => treeGeometry(true, D, 5), treeFar: () => treeGeometry(false, D, 11), bush: () => bushGeometry(D, 3), cypress: cypressGeometry };
  let triangles = land.p.length / 9, draws = 1; const counts: Record<string, number> = {};
  for (const [kind, L] of Object.entries(lays)) {
    if (!L.length) continue; const g = shapes[kind](), im = new T.InstancedMesh(g, mat, L.length); im.name = 'far-shore-' + kind; im.frustumCulled = false;
    L.sort((a, b) => b.far - a.far).forEach((l, i) => { im.setMatrixAt(i, l.m); im.setColorAt(i, l.c); });
    root.add(im); counts[kind] = L.length; triangles += L.length * g.attributes.position.count / 3; draws++;
  }
  // (drawn with the solid things, after the sheet: it writes depth)
  parent.add(root);
  return { root, material: mat, stats: { draws, triangles: Math.round(triangles), counts }, tick(_t: number) { /* the wall's clock drives it */ },
    dispose() { root.removeFromParent(); root.traverse(x => { const m = x as T.InstancedMesh; m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); }); mat.dispose(); } };
}
export type FarShore = ReturnType<typeof buildFarShore>;
