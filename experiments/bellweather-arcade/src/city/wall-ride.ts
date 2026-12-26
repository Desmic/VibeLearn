import { buildBareIsles } from './bare-isle'; import { BARE_ISLE } from '../worlds/first-words-bare-isle';   // (task ST4)
import { ownFov, shotFov } from '../kit/own-lens';   // (task ST1, W1226-JB1-15)
import { reachTwoBone } from '../kit/motion-layers';   // (task ST4)
import * as T from 'three';
import type { LakeWall } from '../kit/lake-wall';
import { steeredSeat, type RideSurface, type SeatFeel, type SeatLens, type SteeredSeat } from '../kit/steered-seat';
import { waterLight } from '../kit/water';
import { audio, sfx } from '../sfx';
import { RIDE_COMPANY, RIDE_CREST, RIDE_FEELS, RIDE_LENS, RIDE_SIZE, WALL_DROPS, WALL_RIDE, WALL_SWELL, WALL_SWELL_AT, WALL_WAKE, WALL_WATER } from '../worlds/first-words-wall-ride';
import { flyingFish } from './sky-surf';
import { buildCrest } from './wall-ride-crest';
import { buildLanternRing, buildRiders, buildHerons } from './wall-ride-company';

// The wall of water, ridden (task LW1). Desmic, 19 Dec: "so that people can do fun activities like surfing, next level kind of
// surfing on that". One entry, `buildWallRide`: the thing he said carries him off the edge of the walk, down to the lake and up
// the wall; the stick carves (kit/steered-seat.ts); let go of it and it rides by itself; still water under a ring of lanterns is
// where it comes to rest. The near water is a patch of its own round him on the wall's own curve: its shader is made from the
// wall's at run time, so at its rim it is the wall's colour and nothing shows where one ends. All numbers are data.
// (Its see-through parts stay on the usual layer: where the view has a late pass, that sorts them on to its own within a second; the
// Low tier has none, and a thing put on that layer by hand is not drawn there at all.)

export interface RideThing { obj: T.Object3D; props: Record<string, number>; radius: number; height: number; word?: string }
export interface RideZip { root: T.Object3D; lookAt?(w: T.Vector3 | null): void; act?(name: string | null, o?: { loop?: boolean; blend?: number; speed?: number; hold?: boolean }): void; feel?(name: string | null): void }
export interface WallRideOpts {
  scene: T.Object3D; camera: T.PerspectiveCamera; wall: LakeWall; zip: RideZip;
  /** the stick: x right, y forward */
  input(): { x: number; y: number };
  reduced(): boolean;
  low?: boolean;
  feel?: Partial<SeatFeel>; lens?: Partial<SeatLens>;
  /** silence it (default: it sounds) */
  sound?: boolean;
  /** where it sets him down after the rest (world; the walk), or null: he stays on the still water */
  ashore?: { at: T.Vector3; yaw: number; /** (task ST4) how far round him from behind the last picture stands (radians, minus: to his left) */ seen?: number; /** metres to his left where the thing he rode is set (minus: to his right) (task LW1, round 2) */ aside?: number } | null;
  /** (task ST4) he stands on his bare isle (`at`, `yaw`); `isle`: its middle, how far he may walk */
  onMoor?(at: T.Vector3, yaw: number, isle: { at: T.Vector3; walk: number; top: number }): void;   // (task ST4)
  /** he is down: the ride is over */
  onDown?(): void;
  /** something happened worth a line or a face: 'leap', 'land', 'carve', 'touch' (first on the water), 'high' (first near the shore), 'rest' */
  on?(what: string): void;
}

const sm = T.MathUtils.smoothstep, clamp = T.MathUtils.clamp;
const f3 = (x: number) => { const s = x.toFixed(5); return s.includes('.') ? s : s + '.'; };

// ───────────────────────────── the surface: the lake, the bend and the wall as one sheet ─────────────────────────────
/** the lake and the wall as one smooth profile, by metres along it (0 where the bend leaves the lake) */
export function wallSurface(wall: LakeWall, waterY: number) {
  const W = wall.opts, R = W.radius, [fx, fy, fz] = W.foot, tw = new T.Vector3(W.toward[0], 0, W.toward[1]).normalize(), ea = new T.Vector3().crossVectors(tw, new T.Vector3(0, 1, 0)).normalize();
  const flat = waterY - fy, thC = Math.acos(1 - flat / R), xC = R * Math.sin(thC), K = 5, DS = 1.5, B0 = -150, N = 380;
  const max2 = (p: number, q: number) => { const h = Math.max(K - Math.abs(p - q), 0) / K; return Math.max(p, q) + h * h * K * .25; };
  const pts: [number, number][] = []; for (let x = xC - 200; x < R * Math.sin(.42); x += .5) pts.push([x, max2(flat, x > 0 ? R - Math.sqrt(R * R - x * x) : 0)]);
  for (let th = .42; th < 1.95; th += .0025) pts.push([R * Math.sin(th), R * (1 - Math.cos(th))]);
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const zero = len[pts.findIndex(p => p[0] >= xC)], data = new Float32Array(N * 4); let j = 0;
  for (let i = 0; i < N; i++) { const s = clamp(zero + B0 + i * DS, 0, len[len.length - 1] - .01); while (len[j + 1] < s) j++; const k = (s - len[j]) / (len[j + 1] - len[j]); data[i * 4] = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * k; data[i * 4 + 1] = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * k; }
  for (let i = 0; i < N; i++) { const p = Math.max(0, i - 1), q = Math.min(N - 1, i + 1); data[i * 4 + 2] = Math.atan2(data[q * 4 + 1] - data[p * 4 + 1], data[q * 4] - data[p * 4]); }
  const tex = new T.DataTexture(data, N, 1, T.RGBAFormat, T.FloatType); tex.needsUpdate = true;
  const look = (b: number) => { const u = clamp((b - B0) / DS, 0, N - 1.001), i = Math.floor(u), k = u - i, g = (c: number) => data[i * 4 + c] + (data[i * 4 + 4 + c] - data[i * 4 + c]) * k; return [g(0), g(1), g(2)] as const; };
  const [ca, cb] = WALL_RIDE.calm.at, cr = WALL_RIDE.calm.r, waves = WALL_SWELL.map((w, i) => { const l = Math.hypot(...w.dir), k = Math.PI * 2 / w.long; return { ka: w.dir[0] / l * k, kb: w.dir[1] / l * k, om: w.speed * k, h: w.high, ph: i * 2.1 }; });
  // the great crest (wall-ride-crest.ts): where along the wall, where up it, how high now, which way it runs. Its back is long and its face steep
  const crest = new T.Vector4(0, 0, 0, 1), CL = RIDE_CREST.long * .5, crestEnv = (b: number) => Math.exp(-(((b - crest.y) / CL) ** 4)), tube = { value: 0 } /* (task ST4) how far it has folded over him, 0 … 1: its front stands steeper then */, front = () => RIDE_CREST.wide * (.3 + (RIDE_CREST.tube.front - .3) * tube.value), crestAt = (a: number, b: number) => { if (crest.z < .01) return 0; const x = (a - crest.x) * crest.w, w = x < 0 ? RIDE_CREST.wide : front(); return crest.z * crestEnv(b) * Math.exp(-((x / w) ** 2)); };
  /** (task ST4) stones that lie in the still water: along and up the wall, how wide, and how much of the swell dies round them (0: nothing there) */
  const lee = [new T.Vector4(), new T.Vector4()];   // (task ST4)
  const surface: RideSurface & { point(b: number): readonly [number, number, number] } = {
    ends: WALL_RIDE.ends, soft: WALL_RIDE.soft, point: look,
    at(a, b, lift, out) { const [x, y, an] = look(b), px = x - Math.sin(an) * lift, py = y + Math.cos(an) * lift; return out.set(fx + tw.x * px + ea.x * a, fy + py, fz + tw.z * px + ea.z * a); },
    frame(_a, b, oa, ob, up) { const an = look(b)[2]; oa.copy(ea); ob.copy(tw).multiplyScalar(Math.cos(an)).setY(Math.sin(an)); up.copy(tw).multiplyScalar(-Math.sin(an)).setY(Math.cos(an)); },
    wave(a, b, t) {
      let h = 0; for (const w of waves) h += w.h * (Math.exp(Math.sin(a * w.ka + b * w.kb + t * w.om + w.ph) - 1) * 1.16 - .157);
      const set = .62 + .38 * Math.sin(a * .013 + t * .07) * Math.sin(b * .019 - t * .05);
      const env = (WALL_SWELL_AT.lake + (1 - WALL_SWELL_AT.lake) * sm(b, -10, 60)) * (1 - (1 - WALL_SWELL_AT.shore) * sm(b, 215, 275));
      let still = 1; for (const L of lee) still *= 1 - L.w * (1 - sm(Math.hypot(a - L.x, b - L.y), L.z + 1, L.z + 16));   // (task ST4)
      return h * set * env * still * sm(Math.hypot(a - ca, b - cb), cr * .4, cr * 1.5) + crestAt(a, b);   // (task ST4)
    },
  };
  // (never under the still surface: the wall's own sheet lies there, and showed through every trough as a bald patch)
  /** the same in a vertex shader: `srPoint(ab, lift)`, `srWave(ab)`, `srFrame(b)`; needs uT */
  const glsl = /* glsl */`
    uniform highp sampler2D uProf; uniform float uT; uniform vec3 uSrFoot, uSrTw, uSrEa; uniform vec4 uCrest; uniform vec4 uLee[2]; /* (task ST4) */ uniform float uTube;
    vec3 srLook(float b){ float u = clamp((b - ${f3(B0)}) / ${f3(DS)}, 0., ${f3(N - 1.001)}); int i = int(floor(u)); return mix(texelFetch(uProf, ivec2(i, 0), 0).xyz, texelFetch(uProf, ivec2(i + 1, 0), 0).xyz, u - floor(u)); }
    vec3 srPoint(vec2 ab, float lift){ vec3 p = srLook(ab.y); return uSrFoot + uSrTw * (p.x - sin(p.z) * lift) + uSrEa * ab.x + vec3(0., p.y + cos(p.z) * lift, 0.); }
    float crEnv(float b){ return exp(-pow(abs((b - uCrest.y) / ${f3(CL)}), 4.)); }
    float srWaveLow(vec2 p){ float h = 0.;
      ${waves.map(w => `h += ${f3(w.h)} * (exp(sin(p.x * ${f3(w.ka)} + p.y * ${f3(w.kb)} + uT * ${f3(w.om)} + ${f3(w.ph)}) - 1.) * 1.16 - .157);`).join('\n      ')}
      float set = .62 + .38 * sin(p.x * .013 + uT * .07) * sin(p.y * .019 - uT * .05);
      float env = mix(${f3(WALL_SWELL_AT.lake)}, 1., smoothstep(-10., 60., p.y)) * (1. - ${f3(1 - WALL_SWELL_AT.shore)} * smoothstep(215., 275., p.y));
      for (int i = 0; i < 2; i++) env *= 1. - uLee[i].w * (1. - smoothstep(uLee[i].z + 1., uLee[i].z + 16., length(p - uLee[i].xy)));   // (task ST4)
      return h * set * env * smoothstep(${f3(cr * .4)}, ${f3(cr * 1.5)}, length(p - vec2(${f3(ca)}, ${f3(cb)}))); }
    float srWave(vec2 p){ float x = (p.x - uCrest.x) * uCrest.w, w = x < 0. ? ${f3(RIDE_CREST.wide)} : ${f3(RIDE_CREST.wide)} * mix(.3, ${f3(RIDE_CREST.tube.front)}, uTube); return srWaveLow(p) + uCrest.z * crEnv(p.y) * exp(-(x / w) * (x / w)); }
  `;
  const time = { value: 0 }, uniforms = { uProf: { value: tex }, uT: time, uSrFoot: { value: new T.Vector3(fx, fy, fz) }, uSrTw: { value: tw }, uSrEa: { value: ea }, uCrest: { value: crest }, uLee: { value: lee } /* (task ST4) */, uTube: tube };
  return { surface, lee, glsl, uniforms, time, crest, tube, crestEnv, ea, tw, foot: new T.Vector3(fx, fy, fz), dispose() { tex.dispose(); } };   // (task ST4)
}
export type WallSurface = ReturnType<typeof wallSurface>;

// ───────────────────────────── the near water ─────────────────────────────
function nearWater(S: WallSurface, wall: LakeWall, low: boolean) {
  const C = WALL_WATER, W = wall.opts, sheet = wall.root.getObjectByName('lake-wall-sheet') as T.Mesh, base = sheet.material as T.ShaderMaterial;
  const n = low ? C.gridLow : C.grid, pos = new Float32Array((n + 1) ** 2 * 3), idx = new Uint32Array(n * n * 6), g1 = (u: number) => Math.sign(u) * (.12 * Math.abs(u) + .88 * Math.abs(u) ** 2.6);
  for (let j = 0, k = 0; j <= n; j++) for (let i = 0; i <= n; i++) { pos[k++] = g1(i / n * 2 - 1); pos[k++] = g1(j / n * 2 - 1); pos[k++] = 0; }
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i; idx.set([p, p + 1, p + n + 2, p, p + n + 2, p + n + 1], k); k += 6; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(new T.BufferAttribute(idx, 1));
  const c = (s: string) => ({ value: new T.Color(s) });
  const U: Record<string, T.IUniform> = {
    ...S.uniforms, uAt: { value: new T.Vector2() }, uSize: { value: C.size }, uHull: { value: new T.Vector4() }, uNSun: waterLight.uSunDir, uNSunCol: waterLight.uSunCol, uNSky: waterLight.uSky,
    nDeep: c(C.deep), nBody: c(C.body), nLight: c(C.light), nThin: c(C.thin), nFoam: c(C.foam), nLake: c(C.lake), nCoral: c(C.coral), nGold: c(C.gold), uCalm: { value: new T.Vector3(...WALL_RIDE.calm.at, WALL_RIDE.calm.r) },
  };
  const vert = /* glsl */`
    ${S.glsl}
    uniform vec2 uAt; uniform float uSize, uSweep, uR, uW;
    varying vec2 vUv, vAB; varying vec3 vW, vUpN; varying vec2 vCr; varying float vDist, vRim, vH, vSteep;
    void main(){
      vec2 ab = uAt + position.xy * uSize; vAB = ab;
      vRim = 1. - smoothstep(.62, .98, length(position.xy));
      float h = srWave(ab), e = .8, ga = (srWave(ab + vec2(e, 0.)) - h) / e, gb = (srWave(ab + vec2(0., e)) - h) / e;
      vec3 q = srLook(ab.y); vec3 up = -uSrTw * sin(q.z) + vec3(0., cos(q.z), 0.), eb = uSrTw * cos(q.z) + vec3(0., sin(q.z), 0.);
      vUpN = normalize(up - (uSrEa * ga + eb * gb) * vRim); vCr = vec2((ab.x - uCrest.x) * uCrest.w, uCrest.z * crEnv(ab.y) * vRim); vH = srWaveLow(ab) * vRim; vSteep = length(vec2(ga, gb)) * vRim;
      vec3 p = srPoint(ab, mix(${f3(-C.sink)}, h + ${f3(C.lift)}, vRim));
      vW = p; vUv = vec2(.5 - ab.x / uW, atan(q.x, uR - q.y) / uSweep);
      vec4 mv = viewMatrix * vec4(p, 1.); vDist = -mv.z; gl_Position = projectionMatrix * mv;
    }`;
  const decl = /* glsl */`
    varying vec2 vAB, vCr; varying vec3 vUpN; varying float vRim, vH, vSteep;
    uniform float uT; uniform vec2 uAt; /* (task ST4) */ uniform vec4 uHull; uniform vec3 uNSun, uNSunCol, uNSky, nDeep, nBody, nLight, nThin, nFoam, nLake, nCoral, nGold, uCalm, uSrEa, uSrTw;
    float nv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
    float nf(vec2 p){ vec2 d = fwidth(p); return mix(nv(p), .5, smoothstep(.22, .62, max(d.x, d.y))); }   // (task LW1, round 2: a stroke thinner than a pixel melts to its mean, where it broke into dots and steps)
  `;
  // near him: strokes of a broad knife lying along the swell, light coming through the crests, the sky and the sun in it
  const near = /* glsl */`
    {
      // (task ST4, W1225-09) this patch is a square that goes with him, and where no lake lies under it its edge and corner stood over the clouds in ruled lines: out over the lake it ends in tongues with foam on them, by the lake's own end (b -100) at the latest
      vec2 outP = vAB - uAt; float outN = 16. * nv(vAB * vec2(.03, .012) + 3.) + 7. * nv(vAB * vec2(.1, .04) + 11.) + 3. * nv(vAB * vec2(.34, .1)); float outK = min(vAB.y + 118., .96 * 150. - length(outP)) - outN; if (outK < 0.) discard;
      float outF = 1. - smoothstep(-20., 5., vAB.y);   // (up the wall its own sheet lies under it, and there is no shore)
      float lakeK = 1. - smoothstep(-4., 26., vAB.y), up1 = clamp(vAB.y / 270., 0., 1.);
      float calm = 1. - smoothstep(uCalm.z * .5, uCalm.z * 1.25, length(vAB - uCalm.xy));
      vec2 fl = vAB + vec2(0., uT * ${f3(C.flow)} * (1. - lakeK) + uT * .8 * lakeK);
      float ca = cos(.5), sa = sin(.5); vec2 q = vec2(ca * fl.x + sa * fl.y, -sa * fl.x + ca * fl.y);
      // the strokes: long along q.x, warped a little, in a few tones with soft torn edges
      vec2 w1 = vec2(nv(q * vec2(.05, .11)), nv(q * vec2(.06, .1) + 9.));
      float s1 = nv(q * vec2(.055, .34) + w1 * 2.6), s2 = nf(q * vec2(.16, 1.15) + w1 * 3.4 + 4.), s3 = nf(q * vec2(.55, 3.6) + w1 * 5.);
      float knife = s1 * .55 + s2 * .3 + s3 * .15, kw = clamp(fwidth(knife) * 6. + .3 * (1. - smoothstep(5., 24., vDist)), 0., .45) /* (task ST4, V6-27, V7-02: close by, a tone's edge is a brushed one, not a cut sheet) */, tone = mix((floor(knife * 6.) + smoothstep(.35 - kw * .7, .65 + kw * .7, fract(knife * 6.))) / 5.5, knife, .3 + 1.5 * kw);
      // ripples turn the surface; finer ones only close by
      float close = 1. - smoothstep(9., 42., vDist), midd = 1. - smoothstep(30., 95., vDist); s3 = mix(.5, s3, midd); s2 = mix(.5, s2, .35 + .65 * midd);
      vec3 eb = normalize(cross(vUpN, uSrEa));
      vec2 rp = vec2(s2 - .5, s1 - .5) * .5 + vec2(nf(q * vec2(1.3, 4.6) + uT * .4) - .5, nf(q * vec2(1.7, 5.4) - uT * .5 + 7.) - .5) * .42 * close;
      vec3 N = normalize(vUpN + (uSrEa * rp.x + eb * rp.y) * mix(1., .35, calm)), V = normalize(cameraPosition - vW), S = normalize(uNSun);
      float ndv = max(dot(N, V), 0.), fres = .03 + .97 * pow(1. - ndv, 5.), lit = max(dot(N, S), 0.);
      vec3 body = mix(nDeep, nBody, smoothstep(.12, .62, tone + (vH - 1.2) * .07)), lakeC = mix(nDeep, nLake, smoothstep(.05, .7, tone));
      body = mix(body, lakeC, lakeK * .7);
      body = mix(body, nLight, smoothstep(.6, .9, tone) * .42);
      body = mix(body, nLight, up1 * .14);
      // cut facets near him, crisp: what a fast lens low over the water sees
      vec2 fq = q + w1 * 3.; float f1 = nf(fq * vec2(.15, 2.2) + 21.) + (s3 - .5) * .16, f2 = nf(fq * vec2(.36, 6.6) + 40.) + (nf(q * vec2(2.3, 9.) + 80.) - .5) * .14 /* (task ST4: were .42 x 2.1 and 1.15 x 6.4: ovals near the lens; now long strokes along the flow, their edges torn) */, own = smoothstep(2., 7., vDist), wf = (.5 + .5 * close) * (.3 + .7 * own);   // (task LW1, round 3: own, right under the lens the strokes are large pale discs: they quiet down there)
      float cut = smoothstep(.5, .54, f1) * .55 + smoothstep(.58, .62, f1) * .45, chip = smoothstep(.6, .64, f2);
      body = mix(body, mix(nDeep, nBody, .35), (1. - cut) * .42 * wf * midd); body = mix(body, nLight, cut * chip * .5 * wf * midd); body = mix(body, nThin, chip * smoothstep(.7, .74, f1) * .4 * close * own);
      // (task ST4) the knife: long slabs of one tone each with straight edges, as painting 35 lays the water near the lens; it went soft there
      float slabK = (1. - smoothstep(26., 78., vDist)) * (1. - calm * .55) * (1. - lakeK * .5); vec3 slab = vec3(.5);
      if (slabK > .01) { vec2 kp = (fq + (nv(q * vec2(.7, 2.4)) - .5) * vec2(.9, .22)) * vec2(.105, .62), ki = floor(kp), kf = fract(kp); float kd = 9., k2 = 9.;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)), id = ki + o, r = o + vec2(h1(id), h1(id + 17.3)) - kf; float d = abs(r.x) * .8 + abs(r.y) + dot(r, r) * .3; if (d < kd) { k2 = kd; kd = d; slab = vec3(h1(id + 5.1), h1(id + 31.7), 0.); } else if (d < k2) k2 = d; } slab.z = k2 - kd; }
      // (task ST4, V6-27, V7-02, V7-06) close by, a slab was one bare sheet with a sawn-off end: there it is laid in with the strokes of the water itself, thins, and its ends run out along the flow
      { float nearS = 1. - smoothstep(7., 30., vDist), st = (f2 - .5) * .9 + (s3 - .5) * .8 + (s2 - .5) * .7, sx = slab.x + st * nearS * .85, sw = .004 + .07 * nearS, sk = slabK * (1. - .55 * nearS);
        body = mix(body, nDeep, (1. - smoothstep(.4 - sw, .4 + sw, sx)) * .62 * sk); body = mix(body, nLight, smoothstep(.8 - sw, .8 + sw, sx) * .5 * sk); body = mix(body, nThin, smoothstep(.95 - sw, .95 + sw, sx) * .35 * sk * own); }
      body *= .5 + .62 * lit; body = mix(body, nDeep * .82, (1. - smoothstep(-.9, .7, vH + (s2 - .5) * .8)) * .5 * (1. - lakeK * .6) * (1. - calm));   // (task ST4) the troughs are deep
     
      // light through the thin water near a crest, most where the sun stands behind it
      float crest = smoothstep(1.6, 4.4, vH), thru = crest * (.35 + .65 * pow(max(dot(-V, S), 0.), 2.)) + smoothstep(.25, .6, vSteep) * .18;
      body += nThin * uNSunCol * thru * .72;   // (task ST4: .5)
     
      // what it mirrors: the pale sky low, blue above; the town's coral and gold in long broken strokes
      vec3 R = reflect(-V, N); vec3 sky = mix(vec3(.98, .86, .74), uNSky * 1.15, smoothstep(-.05, .55, R.y)); sky = mix(nBody * .8, sky, smoothstep(-.35, .1, R.y));
      vec3 n1 = mix(body, mix(sky, nLight * 1.05, .45), clamp(fres * .6, 0., .42));
      float warm = smoothstep(.5, .7, nv(q * vec2(.045, .3) + 31.)) * smoothstep(.56, .63, nf(q * vec2(.3, 3.4) + w1 * 2. + 17.)) * smoothstep(.4, .5, f2) * (smoothstep(150., 262., vAB.y) * .5 + .5);
      n1 = mix(n1, mix(nCoral, nGold, smoothstep(.35, .65, nv(q * vec2(.1, 1.1) + 60.))) * 1.12, warm * .85 * smoothstep(2.5, 11., vDist) * (1. - calm * .6));
      { float shore = step(.86, slab.y) * slabK * own * (1. - calm * .7) * (.25 + .75 * smoothstep(90., 235., vAB.y)); n1 = mix(n1, mix(nCoral, nGold, step(.955, slab.y)) * (.7 + .4 * lit), shore * .62 * smoothstep(.3, .55, s3)); }   // (task ST4) the shore's crimson and gold, in single cuts, more the higher he is
      // threads of light: a loose net on the sunlit water
      float nq = nv(q * vec2(.42, .7) + w1 * 2. + uT * .12), nw = fwidth(nq); float net = (1. - smoothstep(.0, .055 + .05 * (1. - close) + nw, abs(nq - .5))) * (1. - smoothstep(.05, .2, nw)); net *= 1. - smoothstep(.0, .11, abs(nv(q * vec2(.3, .55) - uT * .1 + 14.) - .5));
      n1 = mix(n1, nThin, net * .75 * (.25 + .75 * own) * (.35 + .65 * lit) * (1. - smoothstep(26., 62., vDist)));   // (task ST4: 50 to 110; from the leap it was a scatter of little worms)
     
      // the sun: broken into short strokes
      float gl = pow(max(dot(R, S), 0.), 70.); float cutUp = smoothstep(.44, .52, f2 * .5 + nf(q * vec2(.9, 8.5) + 12.) * .5); n1 += uNSunCol * (smoothstep(.2, .6, gl * (.3 + s3 * 1.4)) * .75 * midd * mix(1., cutUp, .9 * midd) + gl * .16);   // (task ST4) in short strokes: at the rest it lay as one cream slab
      // white where a crest tips over, torn along the flow
      float tip = smoothstep(2.6, 4.6, vH + (s2 - .5) * 1.6 + (s3 - .5) * .9); n1 = mix(n1, nFoam * (.72 + .4 * lit), tip * smoothstep(.4, .62, s3 * .6 + s2 * .4) * .8);
      // the great crest: its face glows, white runs along its lip and down in threads
      float ck = clamp(vCr.y / 9., 0., 1.), face = smoothstep(-2., 4., vCr.x) * (1. - smoothstep(7., 16., vCr.x)); n1 = mix(n1, nThin * (.55 + .4 * lit), ck * face * .4);
      float lipw = smoothstep(-5. - 9. * s2, -.4, vCr.x) * (1. - smoothstep(.6, 2.4 + 6. * f2 * f2, vCr.x)); n1 = mix(n1, nFoam * (.74 + .36 * lit), ck * lipw * smoothstep(.42, .6, f2 * .6 + s2 * .4) * .85);
      // specks and lines of froth going down with it: what shows the speed
      float fr = midd * smoothstep(.7, .8, nf(q * vec2(.13, 4.6) + 51.) + (nf(q * vec2(1.4, 11.) + 5.) - .5) * .3) * smoothstep(.45, .7, nv(q * vec2(.06, .3) + 3.)); n1 = mix(n1, nFoam * (.74 + .35 * lit), fr * .7 * own * (1. - calm));   // (task ST4) thin foam drawn out along the flow, torn
      // the shade of what rides over it
      float hd = length(vAB - uHull.xy); n1 *= 1. - uHull.w * .5 * exp(-hd * hd / (uHull.z * uHull.z));
      float k = vRim * (1. - smoothstep(60., 135., vDist)); c = mix(mix(c, lakeC * (.75 + .4 * lit), lakeK), n1, k);
      c = mix(c, nFoam * .92, (1. - smoothstep(.6, 3. + 6. * s2, outK)) * .8 * outF);   // (task ST4)
    }
`;
  const AT = '    // haze: with distance, toward the edges and up into the sky', DECL_AT = '  void main(){';
  const whole = base.fragmentShader.includes(AT) && base.fragmentShader.includes(DECL_AT);
  if (!whole) console.warn('[wall-ride] the wall\'s shader has changed: the near water is drawn without it');
  const src = whole ? base.fragmentShader.replace(DECL_AT, decl + DECL_AT).replace(AT, near + AT)
    : `varying vec2 vUv; varying vec3 vW; varying float vDist; uniform float uTime; float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }${decl} void main(){ vec3 c = nBody; ${near} gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }`;
  const frag = src.replace('gl_FragColor = vec4(c, alpha);', 'gl_FragColor = vec4(c, 1.);');
  // (the wall's own uniforms by reference: its clock, colours, haze and light are this patch's too)
  const mat = new T.ShaderMaterial({ uniforms: { ...base.uniforms, ...U, uEbb: { value: 0 } /* (task ST4) this one goes on over the lake */ }, vertexShader: vert, fragmentShader: frag, defines: { ...(base.defines ?? {}) }, side: T.DoubleSide, fog: false }); mat.name = 'wall-ride-water';
  const mesh = new T.Mesh(geo, mat); mesh.name = 'wall-ride-water'; mesh.frustumCulled = false; mesh.renderOrder = -3;
  return { mesh, U, W, dispose() { geo.dispose(); mat.dispose(); } };
}

// ───────────────────────────── a wake: what the water remembers of where he was ─────────────────────────────
/** `rough`: foam that is more, torn and gone sooner (another rider's, seen from further off); task LW1, round 2 */
export function buildWake(S: WallSurface, parent: T.Object3D, samples: number, scale = 1, rough = false) {
  const K = rough ? { ...WALL_WAKE, life: 3, open: 2.1, wide: .4 } : WALL_WAKE, X = 7, pos = new Float32Array(samples * X * 3), aux = new Float32Array(samples * X * 4), idx: number[] = [];
  for (let i = 0; i < samples - 1; i++) for (let j = 0; j < X - 1; j++) { const p = i * X + j; idx.push(p, p + 1, p + X, p + 1, p + X + 1, p + X); }
  const geo = new T.BufferGeometry(), aP = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage), aA = new T.BufferAttribute(aux, 4).setUsage(T.DynamicDrawUsage); geo.setAttribute('position', aP); geo.setAttribute('aW', aA); geo.setIndex(idx);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...S.uniforms, uSunCol: waterLight.uSunCol, uFoam: { value: new T.Color(K.foam) }, uAir: { value: new T.Color(K.air) } },
    vertexShader: `${S.glsl}\nattribute vec4 aW; varying vec4 vWk; varying vec2 vAt; void main(){ vWk = aW; vAt = position.xy; float thick = (1. - abs(aW.y)) * .1 + .42 + smoothstep(.55, .85, abs(aW.y)) * .16 * aW.z * (1. - smoothstep(0., 3., aW.x)); gl_Position = projectionMatrix * viewMatrix * vec4(srPoint(position.xy, srWave(position.xy) + thick), 1.); gl_Position.z -= .00014 * gl_Position.w; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSunCol, uFoam, uAir; varying vec4 vWk; varying vec2 vAt;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        // vWk: age (s), side (-1 … 1), strength, metres along
        float x = abs(vWk.y), young = 1. - smoothstep(0., ${f3(K.life)}, vWk.x), sd = vWk.y * (2.2 + 1.1 * vWk.x), n = nv(vec2(vWk.w * .42, sd * 2.6)) * .34 + nv(vec2(vWk.w * 1.3, sd * 7.) + 3.) * .36 + nv(vec2(vWk.w * 4.6, sd * 17.)) * .3, n2 = nv(vAt * .8 + 7.) * .5 + nv(vAt * 3.1) * .5;
        float arm = smoothstep(.5, .8, x + (n - .5) * .34) * (1. - smoothstep(.86, 1., x + (n2 - .5) * .1));
        float mid = (1. - smoothstep(.1, .75, x)) * (1. - smoothstep(.0, 2.4, vWk.x));
        float net = 1. - smoothstep(.02, .13, abs(nv(vec2(vWk.w * .8, sd * 3.4) + 11.) - .5)); net = max(net * .8, 1. - smoothstep(.02, .16, abs(nv(vec2(vWk.w * 2.1, sd * 8.)) - .5))) * smoothstep(.25, .6, n2);
        float lace = max(smoothstep(.46 + .3 * (1. - young), .6 + .3 * (1. - young), n), net * .75 * young);
        float foam = clamp(arm * (.35 + .95 * lace) * young + mid * (.12 + .95 * smoothstep(.4 + .12 * smoothstep(0., 1.2, vWk.x), .6, n)), 0., 1.) * vWk.z;
        float air = (1. - smoothstep(.2, .95, x + (n2 - .5) * .7)) * young * young * .42 * vWk.z;
        float nearBy = 1. - smoothstep(2.5, 9., 1. / gl_FragCoord.w), holes = nv(vec2(vWk.w * 1.7, sd * 7.5) + 5.) * .5 + nv(vec2(vWk.w * 5.2, sd * 19.)) * .32 + nv(vec2(vWk.w * 13., sd * 41.)) * .18;   // (task ST4) near the lens and with age it tears into threads and beads; it was faded there, and read as grey strips
        vec3 col = mix(uAir * .85, uFoam * (.72 + .33 * uSunCol), clamp(foam * 1.3, 0., 1.));
${rough ? `        { float torn = nv(vAt * 1.7 + 3.) * .6 + n2 * .4, edge = 1. - smoothstep(.45, .95, x + (torn - .5) * 1.1); foam = clamp(edge * (smoothstep(.34 + .4 * (1. - young), .56 + .4 * (1. - young), torn * .55 + n * .45)) * 1.25, 0., 1.) * vWk.z; air = edge * young * .3 * vWk.z; }
` : ''}        { float bite = nv(vAt * 2.3 + 1.7) * .55 + nv(vAt * vec2(6.1, 7.3)) * .45; foam = smoothstep(.2 + .3 * bite, .42 + .3 * bite, foam) * min(1., vWk.z * 1.4); { float lo = .36 + .13 * nearBy + .16 * (1. - young); foam *= smoothstep(lo, lo + .09, holes); } col = mix(uAir * .85, uFoam * (.84 + .36 * uSunCol), foam); air *= .8 * (1. - .7 * nearBy); }   // (task ST4) the foam is white and its edges are bitten; it was one even grey-white film
        float a = clamp(max(foam * .94, air), 0., 1.) * smoothstep(.015, .11, vWk.x) * smoothstep(0., .02, young) * (.1 + .9 * smoothstep(1.2, 3.4, 1. / gl_FragCoord.w)); if (a < .01) discard;   // (task LW1, round 3: it thins toward the lens: it filled the lower third)
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  mat.name = 'wall-ride-wake';
  const mesh = new T.Mesh(geo, mat); mesh.name = 'wall-ride-wake'; mesh.frustumCulled = false; mesh.renderOrder = 4; parent.add(mesh);
  const ring: { a: number; b: number; t: number; k: number; l: number; w: number }[] = []; let last = -9, run = 0;
  return {
    mesh, clear() { ring.length = 0; last = -9; },
    /** k: how strongly it marks the water now (0 off it) */
    tick(t: number, a: number, b: number, k: number, wide = 1) {
      const p = ring[0]; if (p) run = p.l + Math.hypot(a - p.a, b - p.b);
      if (t - last >= K.every) { last = t; ring.unshift({ a, b, t, k, l: run, w: wide }); if (ring.length > samples - 1) ring.pop(); }
      const at = (i: number) => i === 0 ? { a, b, t, k, l: run, w: wide } : ring[Math.min(i - 1, ring.length - 1)];
      if (!ring.length) return;
      for (let i = 0; i < samples; i++) {
        const q = at(i), n = at(Math.min(i + 1, ring.length)), o = at(Math.max(0, i - 1)); let da = o.a - n.a, db = o.b - n.b; const d = Math.hypot(da, db) || 1; da /= d; db /= d;
        const age = Math.min(K.life, t - q.t), w = Math.min(K.most, K.wide * q.w + K.open * age * (.6 + .4 * q.k) * Math.pow(Math.max(.05, 1 - age / K.life), .25)) * scale, down = WALL_WATER.flow * .22 * age * sm(q.b, 0, 40);
        for (let j = 0; j < X; j++) { const s = j / (X - 1) * 2 - 1, v = (i * X + j); pos[v * 3] = q.a - db * w * s; pos[v * 3 + 1] = q.b + da * w * s - down; aux[v * 4] = i > ring.length ? K.life : age; aux[v * 4 + 1] = s; aux[v * 4 + 2] = Math.min(q.k, i > 0 && i < ring.length ? Math.max(q.k, 0) : q.k); aux[v * 4 + 3] = q.l; }
      }
      aP.needsUpdate = aA.needsUpdate = true;
    },
    dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}

// ───────────────────────────── thrown water ─────────────────────────────
export function buildDrops(S: WallSurface, parent: T.Object3D, count: number) {
  const q = new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry(); geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.instanceCount = count;
  const p = new Float32Array(count * 3), v = new Float32Array(count * 3), d = new Float32Array(count * 4).fill(-99);
  const A = [new T.InstancedBufferAttribute(p, 3), new T.InstancedBufferAttribute(v, 3), new T.InstancedBufferAttribute(d, 4)]; A.forEach(a => a.setUsage(T.DynamicDrawUsage)); geo.setAttribute('aP', A[0]); geo.setAttribute('aV', A[1]); geo.setAttribute('aD', A[2]);
  const grav = { value: new T.Vector3(0, -9.8, 0) };
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: S.time, uG: grav, uSunCol: waterLight.uSunCol, uSunDir: waterLight.uSunDir, uFoam: { value: new T.Color(WALL_DROPS.foam) }, uWarm: { value: new T.Color(WALL_DROPS.warm) } },
    vertexShader: /* glsl */`
      attribute vec3 aP, aV; attribute vec4 aD; uniform float uT; uniform vec3 uG, uSunDir; varying vec2 vQ; varying float vA, vSoft, vBack, vSeed;
      void main(){ vSeed = fract(float(gl_InstanceID) * .618034) * 40.;
        float t = uT - aD.x, k = t / max(aD.y, .01); if (k < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float drag = (1. - exp(-t * aD.w * 2.2)) / max(aD.w * 2.2, .01); vec3 at = aP + aV * mix(t, drag, step(.02, aD.w)) + uG * .5 * t * t * (1. - aD.w * .85), vel = aV * exp(-t * aD.w * 2.2) + uG * t * (1. - aD.w * .85);
        vec4 mv = viewMatrix * vec4(at, 1.); vec2 sv = (viewMatrix * vec4(vel, 0.)).xy; float sl = length(sv); vec2 dir = sl > .01 ? sv / sl : vec2(0., 1.);
        float size = aD.z * (1. + k * aD.w * 2.6) * (1. - smoothstep(.75, 1., k) * (1. - aD.w)); float stretch = 1. + min(sl * .11, 1.6) * (1. - aD.w); size *= mix(1.75, 1., aD.w);   // (task ST4) a clump of beads a little drawn out, where it was a thread six times as long as wide
        size *= mix(mix(.38, 1., smoothstep(2., 13., -mv.z)), 1., aD.w);   // (task LW1, round 2: finer near the lens)
       
        vec2 o = position.x * vec2(dir.y, -dir.x) * size + position.y * dir * size * stretch; mv.xy += o; vQ = position.xy * 2.; vSoft = aD.w;
        vA = smoothstep(0., .05, k) * mix(1., (1. - k) * .2, step(.02, aD.w)); vBack = pow(max(dot(normalize(at - cameraPosition), normalize(uSunDir)), 0.), 3.);
        // (nothing large right against the lens)
        vA *= smoothstep(1., 3., -mv.z) * (1. - smoothstep(.02, .05, size / -mv.z) * (1. - aD.w)) * (1. - smoothstep(.35, .7, size / -mv.z)); gl_Position = projectionMatrix * mv;
        if (aD.w > .5) { vec4 n = projectionMatrix * vec4(mv.xy, min(mv.z + size * .8, -.3), 1.); gl_Position.z = n.z / n.w * gl_Position.w; vA *= .55; }   // (task ST4) a mist stands before the water it rises from: the water cut it off in a straight line, a pale box round him
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSunCol, uFoam, uWarm; varying vec2 vQ; varying float vA, vSoft, vBack, vSeed; float h(float x){ return fract(sin(x * 91.7) * 4371.5); } 
      // (task LW1, round 2) a drop is a torn streak: ragged at its sides, broken along its length, heavier at its head; white with the sun behind it only
      void main(){ float r = length(vQ); if (r > 1.) discard;
        // (task ST4) the zigzag threads are gone: a few beads of different sizes that run into each other, torn at the tail; no two alike
        float bead = 0.; for (int i = 0; i < 5; i++) { float f = float(i) + vSeed * 1.7; vec2 c = vec2(h(f) - .5, h(f + 9.3) - .42) * vec2(1.05, 1.35); float q = .1 + .3 * h(f + 4.1) * h(f + 2.2); bead += q * q / (dot(vQ - c, vQ - c) + .002); } float streak = smoothstep(.85, 1.25, bead) * smoothstep(1., .8, r); float a = mix(streak, pow(1. - r, 1.4), vSoft) * vA; if (a < .01) discard; gl_FragColor = vec4(mix(uFoam * .96, uWarm * uSunCol, .06 + .5 * vBack), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mesh = new T.Mesh(geo, mat); mesh.name = 'wall-ride-drops'; mesh.frustumCulled = false; mesh.renderOrder = 6; parent.add(mesh);
  let cur = 0, dirty = false;
  return {
    mesh, grav,
    /** one drop: where, how fast, how long (s), how big (m), and how much of a mist it is (0 a drop … 1) */
    throw(at: T.Vector3, vel: T.Vector3, life: number, size: number, soft = 0) { const i = cur++ % count; at.toArray(p, i * 3); vel.toArray(v, i * 3); d.set([S.time.value, life, size, soft], i * 4); dirty = true; },
    tick() { if (dirty) { for (const a of A) a.needsUpdate = true; dirty = false; } },
    dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}

/** (task LW1, round 2) the thin sheet of water a rail cuts in a hard turn: rows thrown off it one after another, each a line of water from
 *  slow at its foot to fast at its edge, falling as the drops do and torn to strands as it thins */
export function buildSheet(S: WallSurface, parent: T.Object3D, grav: { value: T.Vector3 }) {
  const D = WALL_DROPS.sheet, H = 9, n = D.rows, geo = new T.BufferGeometry(), at = new Float32Array(n * H * 3), ve = new Float32Array(n * H * 3), au = new Float32Array(n * H * 4), idx: number[] = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < H - 1; j++) { const p = i * H + j; idx.push(p, p + 1, p + H, p + 1, p + H + 1, p + H); }
  const A = [new T.BufferAttribute(at, 3), new T.BufferAttribute(ve, 3), new T.BufferAttribute(au, 4)]; A.forEach(a => a.setUsage(T.DynamicDrawUsage)); geo.setAttribute('position', A[0]); geo.setAttribute('aV', A[1]); geo.setAttribute('aD', A[2]); geo.setIndex(idx);
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: S.time, uG: grav, uSunCol: waterLight.uSunCol, uSunDir: waterLight.uSunDir, uFoam: { value: new T.Color(WALL_DROPS.foam) }, uThin: { value: new T.Color(WALL_WATER.thin) } },
    vertexShader: 'attribute vec3 aV; attribute vec4 aD; uniform float uT; uniform vec3 uG; varying vec4 vD; varying float vT, vNear; void main(){ float t = max(0., uT - aD.x); vT = t; vD = aD; vec4 mv = viewMatrix * vec4(position + aV * t + uG * .5 * t * t, 1.); vNear = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: /* glsl */`
      uniform vec3 uSunCol, uFoam, uThin; varying vec4 vD; varying float vT, vNear;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float nv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      // vD: when it left, how far up the sheet (0 … 1), how strong, metres along
      void main(){ float k = vT / ${f3(D.life)}; if (k > 1.) discard; float y = vD.y, strand = nv(vec2(vD.w * 1.5 + y * 5., y * 7. - vT * 2.)) * .45 + nv(vec2(vD.w * 5. + y * 14., y * 16. - vT * 4.)) * .55, hole = nv(vec2(vD.w * .7 - y * 2., y * 4. - vT * 3.));
        float need = .34 + .34 * y + .42 * k; float a = smoothstep(need, need + .16, strand * .7 + hole * .4) * vD.z * (1. - k) * smoothstep(1.5, 5., vNear); if (a < .01) discard;
        gl_FragColor = vec4(mix(uThin, uFoam * (.75 + .3 * uSunCol), clamp(.35 + y * .8 + k * .4, 0., 1.)), a * .72);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); mat.name = 'wall-ride-sheet';
  const mesh = new T.Mesh(geo, mat); mesh.name = 'wall-ride-sheet'; mesh.frustumCulled = false; mesh.renderOrder = 5; parent.add(mesh);
  let last = -9, run = 0, was = 0; const v = new T.Vector3(), p = new T.Vector3();
  return {
    mesh, clear() { au.fill(0); for (let i = 0; i < n * H; i++) au[i * 4] = -99; for (const a of A) a.needsUpdate = true; last = -9; },
    tick(k: number, seat?: SteeredSeat, wide = 1) {
      const t = S.time.value; if (!seat || t - last < D.every) return; run += seat.state.speed * Math.min(.1, t - last); last = t; const side = -(Math.sign(seat.state.turning) || 1); if (side !== was) { was = side; k = 0; }
      at.copyWithin(H * 3, 0, (n - 1) * H * 3); ve.copyWithin(H * 3, 0, (n - 1) * H * 3); au.copyWithin(H * 4, 0, (n - 1) * H * 4);
      p.copy(seat.pos).addScaledVector(seat.right, side * wide * .8).addScaledVector(seat.fwd, -.1).addScaledVector(seat.up, -.05);
      for (let j = 0; j < H; j++) { const y = j / (H - 1), q = Math.sin(run * 1.3) * .5 + Math.sin(run * 3.7) * .3; v.copy(seat.way).multiplyScalar(seat.state.speed * (.5 + .34 * y)).addScaledVector(seat.right, side * (1.4 + 6.5 * y)).addScaledVector(seat.up, (.3 + 3.7 * Math.sqrt(y) + q * y) * (.5 + .5 * k)); p.toArray(at, j * 3); v.toArray(ve, j * 3); au.set([t, y, k, run], j * 4); }
      for (const a of A) a.needsUpdate = true;
    },
    dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}

// ───────────────────────────── what he said, as something to ride ─────────────────────────────
export type RideKind = keyof typeof RIDE_FEELS;
/** how a thing carries: a flat one is laid down like a board, one with wings flies ahead and tows, the rest are stood on */
export function fitThing(th: RideThing) {
  const o = th.obj, keep = { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }, P = th.props;
  o.position.set(0, 0, 0); o.quaternion.identity(); o.updateWorldMatrix(true, true);
  const inv = o.matrixWorld.clone().invert(), box = new T.Box3(), one = new T.Box3(), solid: T.Mesh[] = [], rel = new T.Matrix4();
  o.traverse(c => { const me = c as T.Mesh; if (!me.isMesh || !me.visible || (me.material as T.Material)?.blending === T.AdditiveBlending) return; if (!me.geometry.boundingBox) me.geometry.computeBoundingBox();
    if ((me as T.InstancedMesh).isInstancedMesh) { (me as T.InstancedMesh).computeBoundingBox(); one.copy((me as T.InstancedMesh).boundingBox!); } else one.copy(me.geometry.boundingBox!); if (one.isEmpty()) return; box.union(one.applyMatrix4(rel.multiplyMatrices(inv, me.matrixWorld))); solid.push(me); });
  if (box.isEmpty()) box.set(new T.Vector3(-.5, 0, -.5), new T.Vector3(.5, .8, .5));
  const size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3()), dims = [size.x, size.y, size.z], order = [0, 1, 2].sort((a, b) => dims[a] - dims[b]);
  let word = false; o.traverse(c => { if (c.name.startsWith('letters-')) word = true; });   // (a thing whose body is its own word: he stands on top of the letters, and they face the lens)
  // (task ST4) a sail sways in its frame, so the box round it is now thin, now not: the same word was a board one day and towed him the next. The one broad thin piece that makes most of a thing says it is flat, however it hangs (not a living one's wings: those still tow him). Of what flies and carries it is the broadest piece that counts, whatever share of the box its ribbons leave it (.37 to .51): a kite's is its sail, with a belly (.2); a skiff's is its rigging (.38), and it tows him. A thing that says where one stands on it is no board (L2, L3)
  const sail = (P.flies ?? 0) >= .5 && (P.carries ?? 0) >= .5, [thin, most] = sail ? [.24, .3] : [.12, .3], own = sail ? Math.max(1e-3, keep.s.x) : 1;   // (task ST4) `own`: a kite that waits is made smaller, and its pieces with it
  let sheet = false, broadest = 0; if ((sail || (P.alive ?? 0) < .5) && !o.getObjectByName('Stand')) { const bs = new T.Vector3(), whole = dims[order[1]] * dims[order[2]]; for (const me of solid) { if ((me as T.InstancedMesh).isInstancedMesh) continue; me.geometry.boundingBox!.getSize(bs).multiply(me.getWorldScale(new T.Vector3())).divideScalar(own); const d = [bs.x, bs.y, bs.z].sort((a, b) => a - b); if (sail && d[1] * d[2] < broadest) continue; broadest = d[1] * d[2]; const is = d[0] < d[1] * thin && d[1] * d[2] > whole * most; sheet = sail ? is : sheet || is; } }   // (task ST4)
  const flat = !word && (sheet || dims[order[0]] < dims[order[1]] * .4), wings = (P.flies ?? 0) >= .5, airy = (P.floats ?? 0) >= .5, big = (P.weight ?? .4) > .6 || (P.carries ?? 0) >= .5;
  const kind: RideKind = flat ? 'board' : word ? 'odd' : wings ? 'towed' : (P.carries ?? 0) >= .5 ? 'heavy' : airy ? 'afloat' : big ? 'heavy' : 'odd';
  // turned so its thin way is up (a board) and its long way goes ahead (-z)
  const axis = (i: number) => new T.Vector3(+(i === 0), +(i === 1), +(i === 2)), up = kind === 'board' ? axis(order[0]) : axis(1), along = kind === 'board' ? axis(order[2]) : word ? new T.Vector3(0, 0, -1) : size.x >= size.z * .95 ? axis(0) : axis(2);
  const x = new T.Vector3().crossVectors(up, along).normalize().negate(), basis = new T.Matrix4().makeBasis(x, up, new T.Vector3().crossVectors(x, up)), turn = new T.Quaternion().setFromRotationMatrix(basis).invert();
  const long = word ? size.x / 2 / 1.25 : kind === 'board' ? dims[order[2]] / 2 : Math.max(size.x, size.z) / 2, want = kind === 'board' ? RIDE_SIZE.board : kind === 'towed' ? RIDE_SIZE.towed : kind === 'heavy' ? RIDE_SIZE.heavy : clamp(long * keep.s.x, RIDE_SIZE.least, RIDE_SIZE.most), k = Math.min(want / Math.max(.05, long), kind === 'board' || kind === 'towed' || kind === 'heavy' ? 99 : RIDE_SIZE.tall / Math.max(.2, size.y));
  // where his feet go: rays down through it; the broadest low place near the middle with nothing over it
  let seat = new T.Vector3(mid.x, box.max.y, mid.z);
  const cast = (at: T.Vector3, dir: T.Vector3, first = true) => { const r = new T.Raycaster(); r.layers.mask = 0xffffffff; const w = o.matrixWorld, a = at.clone().applyMatrix4(w); r.set(a, at.clone().add(dir).applyMatrix4(w).sub(a).normalize()); const h = r.intersectObjects(solid, false); return (first ? h.slice(0, 1) : h).map(q => q.point.clone().applyMatrix4(inv)); };   // (task LW1, round 2)
  let floor = NaN, plank: { y: number; wide: number } | null = null;
  if (kind === 'board') {
    // (task LW1, round 2) the middle of the sail itself, not of its box: a kite's tail is in the box, and he stood at the back corner
    const l = along.clone(), s = x.clone(), hits: T.Vector3[] = [], L = dims[order[2]], M = dims[order[1]]; seat = mid.clone();
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const h = cast(mid.clone().addScaledVector(l, i / 6.5 * L / 2).addScaledVector(s, j / 6.5 * M / 2).addScaledVector(up, size.length()), up.clone().negate())[0]; if (h) hits.push(h); }
    if (hits.length > 6) { seat.set(0, 0, 0); for (const h of hits) seat.add(h); seat.multiplyScalar(1 / hits.length); const top = hits.reduce((a, h) => h.distanceTo(seat) < a.distanceTo(seat) ? h : a); seat.addScaledVector(up, top.dot(up) - seat.dot(up)); }
  } else if (word) {
    // (task LW1, round 2) his feet on the letters under him: he stands at their height, not at the top of the tallest one's eyes
    const ls: T.Object3D[] = []; o.traverse(c => { if (c.userData.ch) ls.push(c); });
    const at = ls.map(c => c.getWorldPosition(new T.Vector3()).applyMatrix4(inv)), nearest = at.map((a, i) => [Math.abs(a.x - mid.x), i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(a => a[1]);
    if (nearest.length) { const LOW = /[acegmnopqrsuvwxyz]/; seat.set(nearest.reduce((a, i) => a + at[i].x, 0) / nearest.length, 0, mid.z); seat.y = nearest.reduce((a, i) => { const c = ls[i], h = c.getWorldScale(new T.Vector3()).y / keep.s.y; return a + at[i].y + h * (LOW.test(c.userData.ch as string) ? .16 : .36); }, 0) / nearest.length; }
    else seat.y = box.max.y - size.y * .2;
  }
  else if (kind !== 'towed' && o.getObjectByName('Stand')) { o.getObjectByName('Stand')!.getWorldPosition(seat).applyMatrix4(inv); floor = seat.y; }   // (task LW1, round 2) a body that says where one stands on it: there, on its own deck, and no plank is laid
  else if (kind !== 'towed') {
    const ray = new T.Raycaster(); ray.layers.mask = 0xffffffff; const hits: T.Vector3[] = [], w = o.matrixWorld, s = new T.Vector3();
    const lx = size.x >= size.z * .95, ax = kind === 'heavy' && !lx ? .1 : .3, az = kind === 'heavy' && lx ? .1 : .3;   // (a thing that carries is stood in along its middle: a boat's oars reach out over the water, low and flat)
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { s.set(mid.x + i / 3 * size.x * ax, box.max.y + 1, mid.z + j / 3 * size.z * az).applyMatrix4(w); ray.set(s, new T.Vector3(0, -1, 0)); const h = ray.intersectObjects(solid, false)[0]; if (h) hits.push(h.point.clone().applyMatrix4(inv)); }
    let best = Infinity; for (const h of hits) { const near = hits.filter(q => Math.hypot(q.x - h.x, q.z - h.z) < size.x * .25), rough = near.reduce((a, q) => a + Math.abs(q.y - h.y), 0) / near.length / Math.max(.1, size.y), cost = rough * 3 + (h.y - box.min.y) / Math.max(.1, size.y) * .5 + Math.hypot(h.x - mid.x + (kind === 'heavy' && lx ? size.x * .26 : 0), h.z - mid.z) / Math.max(.1, size.x) * (kind === 'heavy' ? 3 : 1);   // (in the stern of a boat, where the lens sees him past the sail)
      if (cost < best) { best = cost; seat.copy(h); } }
    // (task LW1, round 2) in a hull he stands on the stern seat, at the rim, not down on the floor where only his hair showed
    if (kind === 'heavy' && (P.carries ?? 0) >= .5) { floor = seat.y; let rim = floor; const half: number[] = [];
      const top = (z: number) => cast(new T.Vector3(seat.x, box.max.y + 1, z), new T.Vector3(0, -1, 0), false).find(h => h.y < box.min.y + size.y * .5)?.y ?? -1e9;
      for (let j = 1; j <= 14; j++) { const d = j / 14 * size.z * .5, y = Math.min(top(seat.z + d), top(seat.z - d)); if (y < -1e8) continue; if (y > rim) rim = y; if (y > floor + .02) half.push(d); }   // (the lower of the two sides: a sail or a boom hangs on one, the rim is on both)
      if (rim - floor > size.y * .06) { seat.y = floor + (rim - floor) * .86; plank = { y: seat.y, wide: 2 * (half.length ? Math.min(...half) : size.z * .2) }; } }
  }
  o.position.copy(keep.p); o.quaternion.copy(keep.q); o.updateWorldMatrix(true, true);
  const lowest = kind === 'board' ? Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => new T.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).dot(up))) : 0, under = (kind === 'board' ? seat.dot(up) - lowest : seat.y - box.min.y) * k, deep = (Number.isNaN(floor) ? seat.y : floor) - box.min.y;   // (task LW1, round 2)
  // (task LW1, round 3, LW1-R29) a word is long: it leans only so far that its last letter goes no more than a third of itself under, and never as far as he does
  const lift = kind === 'board' ? under + .3 : kind === 'towed' ? 0 : kind === 'heavy' ? under + .3 - .18 * deep * k : under * (kind === 'afloat' ? .74 : .9) + (kind === 'odd' ? .4 : 0);
  const lean = word ? clamp(Math.asin(clamp((lift - under + .3 * k) / Math.max(.3, size.x / 2 * k), 0, 1)), .12, .35) : null;
  // `lift`: from the water to his feet; `foot`: the point of the thing that sits there
  return { kind, dims: dims.map(d => +d.toFixed(2)), feel: ((flat || word) && airy && !wings ? 'afloat' : kind) as RideKind, turn, scale: k, foot: seat, plank, lift, lean, wide: Math.max(.5, dims[order[1]] * k * .5), keep };
}

// ───────────────────────────── the ride ─────────────────────────────
type Phase = 'off' | 'leap' | 'ride' | 'calm' | 'rest' | 'ashore' | 'hop' | 'moored' /* (task ST4) on his bare isle, the thing waiting at its edge */;
let cuts = 7300;   // (one count for every ride: the lens cuts only on a number it has not just had)
export function buildWallRide(o: WallRideOpts) {
  const D = WALL_RIDE, S = wallSurface(o.wall, D.water), sur = S.surface, group = new T.Group(); group.name = 'wall-ride'; group.visible = false; o.scene.add(group);
  const isles = buildBareIsles(sur, o.scene, D.calm.at); let stone: (typeof isles.isles)[number] | null = null, left: (typeof isles.isles)[number] | null = null /* the one he has just gone from */, onT = 1e9, backT: number = BARE_ISLE.back; const moorV = new T.Vector3(), asideV = new T.Vector3();   // (task ST4)
  /** (task ST4) what towed him waits a little way round the edge: the lens stands behind him, where it would fill the picture */
  const asideOf = () => stone ? asideV.copy(seat.pos).sub(stone.at).setY(0).normalize().set(asideV.z, 0, -asideV.x).multiplyScalar(BARE_ISLE.aside) : asideV.set(0, 0, 0);   // (task ST4)
  /** (task ST4) straight out from the stone he leaves (bearing w), turned aside if the other one lies that way */
  const headOff = (w: number) => { const O = isles.isles.find(I => I !== stone); if (!O || !stone || !fit) return w; const a = stone.a + Math.cos(w) * (stone.r + 1.6), b = stone.b + Math.sin(w) * (stone.r + 1.6), to = Math.atan2(O.b - b, O.a - a), half = Math.asin(Math.min(1, (O.r + fit.wide * .5 + BARE_ISLE.moor) / Math.hypot(O.a - a, O.b - b))) + .2, x = Math.atan2(Math.sin(w - to), Math.cos(w - to)); return Math.abs(x) < half ? to + (x < 0 ? -half : half) : w; };   // (task ST4)
  const land = new T.Vector3(), hopFrom = new T.Vector3(), stand = new T.Vector3(), standQ = new T.Quaternion();   // (task ST4)
  const water = nearWater(S, o.wall, !!o.low); group.add(water.mesh);
  const wake = buildWake(S, group, WALL_WAKE.samples), drops = buildDrops(S, group, o.low ? WALL_DROPS.countLow : WALL_DROPS.count);
  const riders = buildRiders(S, group, RIDE_COMPANY.riders, o.reduced), herons = buildHerons(group, RIDE_COMPANY.herons), ring = buildLanternRing(S, group, D.calm), fish = flyingFish(RIDE_COMPANY.fish); group.add(fish.mesh); const crest = buildCrest(S, group, drops, o.reduced);
  // (the wall's little far sails are made to be seen from the court: a hundred metres off they are boats, beside him bare triangles)
  const farSails = o.wall.root.getObjectByName('lake-wall-riders');
  // (task LW1, round 2: and so are the lake's three big boats, sails 22 m high that crossed the lens (LW1-D7): gone from the touchdown to the lift back)
  const wasSeen = new Map<T.Object3D, boolean>(), seenAgain = (f: T.Object3D) => wasSeen.get(f) ?? true;   // (task LW1, round 3, LW1-R31: given back as they were)
  const farBoats: T.Object3D[] = []; o.scene.traverse(x => { if (x.name.startsWith('oa-boat-') || x.name === 'far-net') farBoats.push(x); });   // (`far-net`: the old game's tower of light on the horizon, src/story.ts, a speckled purple slab from up here: LW1-R24)
  // (and the spray at the wall's foot is points made for that distance: from within it they are discs, so near it his own thrown water stands for it)
  const ridges: T.Object3D[] = []; o.scene.traverse(x => { if (x.name === 'garden-ridges') ridges.push(x); });   // (task ST4) the old garden's haze hills: one stood bare and olive in the lake; they are put away for the ride
  const hanging: T.Object3D[] = []; o.scene.traverse(x => { if (x.name === 'oa-isles' || x.name === 'oa-isle-bodies') hanging.push(x); });   // (task ST4, V7-11) the court's hanging isles are made to be seen from the court: from under them on the water they are crumpled lumps
  const farSpray = ['lake-wall-spray', 'lake-wall-droplets'].flatMap(n => { const f: T.Object3D[] = []; o.scene.traverse(x => { if (x.name === n) f.push(x); }); return f; });
  const lens = { ...RIDE_LENS, ...o.lens }; let seat: SteeredSeat = steeredSeat(sur, RIDE_FEELS.board, lens, o.reduced);
  let phase: Phase = 'off', t = 0, th: RideThing | null = null, fit: ReturnType<typeof fitThing> | null = null, idle = 0, lazyT = 0, auto = 0, aDir = 1, coolCalm = 0, firstHigh = false, spin = 0, spinV = 0;
  const shot = { pos: new T.Vector3(), look: new T.Vector3(), raw: true, rate: 1000, shake: 0, cut: undefined as number | undefined };
  const from = new T.Vector3(), out = new T.Vector3(), c1 = new T.Vector3(), c2 = new T.Vector3(), hit = new T.Vector3(), p = new T.Vector3(), q = new T.Quaternion(), v = new T.Vector3(), v2 = new T.Vector3(), up = new T.Vector3(), prev = new T.Vector3(), vel = new T.Vector3(), aLens = new T.Vector3(), aLook = new T.Vector3(), aUp = new T.Vector3(), fwd = new T.Vector3(), right = new T.Vector3(), m = new T.Matrix4(), worldUp = new T.Vector3(0, 1, 0);
  const fovWas = () => ownFov(o.camera); /* (task ST1, W1226-JB1-15) */ let touch: [number, number, number] = [0, 0, 0], stance = 0, homeAt = new T.Vector3(), zipQ = new T.Quaternion();
  // (task LW1, round 2) `tl` is the thread's own (it wrote over the place the lens comes from: the view flew off to the town); the lens's way back from the rest; whether the player has steered
  const tl = new T.Vector3(), bPos = new T.Vector3(), bLook = new T.Vector3(), bUp = new T.Vector3(); let coastAt = 0 /* (task ST4) */; let bt = 1e9, steer = 0, steered = false, homeT = 0, clock = 0, level = 0; const flatQ = new T.Quaternion();
  const say = (w: string) => o.on?.(w), loud = () => o.sound !== false;

  // ── the thread to a thing that tows him ──
  const N = 18, tg = new T.BufferGeometry(), tp = new Float32Array(N * 2 * 3); tg.setAttribute('position', new T.BufferAttribute(tp, 3).setUsage(T.DynamicDrawUsage)); tg.setIndex(Array.from({ length: N - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  const thread = new T.Mesh(tg, new T.MeshBasicMaterial({ color: '#fff0c4', side: T.DoubleSide, fog: false })); thread.name = 'wall-ride-thread'; thread.frustumCulled = false; group.add(thread);
  function drawThread(a: T.Vector3, b: T.Vector3) { for (let i = 0; i < N; i++) { const k = i / (N - 1); v.lerpVectors(a, b, k).addScaledVector(up, -Math.sin(k * Math.PI) * .35); v2.subVectors(b, a).cross(tl.subVectors(o.camera.position, v)).normalize().multiplyScalar(.018); v.clone().add(v2).toArray(tp, i * 6); v.clone().sub(v2).toArray(tp, i * 6 + 3); } tg.attributes.position.needsUpdate = true; }

  // ── (task LW1, round 2) a hull's stern seat, and the thin sheet of water a hard turn cuts off the rail ──
  const plank = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: '#c98d5a', emissive: '#5a3218', emissiveIntensity: .3 })); plank.name = 'wall-ride-seat'; plank.visible = false; plank.castShadow = plank.receiveShadow = true; group.add(plank);
  const sheet = buildSheet(S, group, drops.grav);
  /** from one place round him to another (both from him): by angle and distance, never through him */
  function round(a: T.Vector3, b: T.Vector3, k: number, into: T.Vector3) { const a0 = Math.atan2(a.z, a.x), a1 = Math.atan2(b.z, b.x), an = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * k, r0 = Math.hypot(a.x, a.z), r = r0 + (Math.hypot(b.x, b.z) - r0) * k, y = a.y + (b.y - a.y) * k; return into.set(Math.cos(an) * r, y, Math.sin(an) * r); }

  // ── the sound of the water: one bed of noise, its pitch and strength from the speed ──
  let bed: { src: AudioBufferSourceNode; band: BiquadFilterNode; gain: GainNode; hiss: GainNode } | null = null, washT = 0;
  function sound(on: boolean, speed = 0, wet = 0, turn = 0) {
    if (!on || !loud()) { if (bed) { const b = bed, c = b.src.context; bed = null; b.gain.gain.setTargetAtTime(0, c.currentTime, .25); b.hiss.gain.setTargetAtTime(0, c.currentTime, .2); setTimeout(() => { try { b.src.stop(); b.src.disconnect(); b.gain.disconnect(); b.hiss.disconnect(); } catch { /* gone */ } }, 1500); } return; }
    if (!bed) { const A = audio(); if (!A) return; const c = A.ctx, len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), x = buf.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l += (Math.random() * 2 - 1 - l) * .35; x[i] = l * Math.min(1, i / 4000, (len - i) / 4000 + .15); }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true; const band = c.createBiquadFilter(); band.type = 'bandpass'; band.Q.value = .6; const hi = c.createBiquadFilter(); hi.type = 'highpass'; hi.frequency.value = 2600; const gain = c.createGain(), hiss = c.createGain(); gain.gain.value = hiss.gain.value = 0; src.connect(band); band.connect(gain); gain.connect(A.master); src.connect(hi); hi.connect(hiss); hiss.connect(A.master); src.start(); bed = { src, band, gain, hiss }; }
    const now = bed.src.context.currentTime, k = clamp(speed / 36, 0, 1.2), In = crest.inside; bed.band.Q.setTargetAtTime(.6 + 2.2 * In, now, .15); bed.band.frequency.setTargetAtTime((260 + 1100 * k) * (1 - .72 * In), now, .12); /* (task ST4) under the wave: hollow and deep */ bed.gain.gain.setTargetAtTime((.05 + .16 * k) * (.35 + .65 * wet) * (1 + 1.1 * In), now, .1); bed.hiss.gain.setTargetAtTime((.02 + .1 * turn) * k * wet * (1 - .8 * In), now, .06);
  }

  // ── thrown water ──
  let owed = 0;
  function spray(dt: number, k: number) {
    if (o.reduced() || seat.state.off) return; const s = seat.state, sp = clamp(s.speed / 22, 0, 1.8), w = fit!.wide; owed += dt * (60 * sp + 1050 /* (task ST4: 760, with the sheet) */ * Math.max(0, s.slide - .22) * sp) * k; const side = Math.sign(s.turning) || 1;
    while (owed >= 1) { owed--; const hard = Math.random() < s.slide * 1.1, sd = hard ? -side : Math.random() < .5 ? 1 : -1, r = Math.random(), r2 = Math.random();
      // off the outside rail in a turn, a fan; else a little from both sides of the stern
      p.copy(seat.pos).addScaledVector(seat.right, sd * w * (.5 + .4 * r)).addScaledVector(seat.fwd, (hard ? .3 : -.7) - r2 * 1.1).addScaledVector(seat.up, .05);
      vel.copy(seat.way).multiplyScalar(s.speed * (hard ? .82 : .5) * (.72 + r * .4)).addScaledVector(seat.right, sd * (hard ? 2.5 + r2 * 7 : 1 + r2 * 2.2)).addScaledVector(seat.up, hard ? 2.2 + (1 - r2) * r * 9 : 1 + r * 2.6);
      const mist = Math.random() < (hard ? .08 : .05); drops.throw(p, vel, mist ? .9 : .55 + r * .7, mist ? .8 + r * 1.3 : (.03 + r2 * r2 * r2 * .1) * (hard ? 1.3 : 1), mist ? 1 : 0); }
  }
  /** a burst where he comes down */
  function splash(n: number, k: number) { if (o.reduced()) n *= .25; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = Math.random(), r2 = Math.random(); p.copy(seat.pos).addScaledVector(seat.right, Math.cos(a) * fit!.wide).addScaledVector(seat.fwd, Math.sin(a) * fit!.wide);
    vel.copy(seat.way).multiplyScalar(seat.state.speed * .45 * r).addScaledVector(seat.right, Math.cos(a) * (2 + 6 * r2) * k).addScaledVector(seat.fwd, Math.sin(a) * 3 * k).addScaledVector(seat.up, (2 + 8 * r * r2 + 2 * r) * k); const mist = i % 6 === 0; drops.throw(p, vel, mist ? 1.1 : .7 + r * .7, mist ? 1 + r * 1.3 : .045 + r2 * r2 * .13, mist ? 1 : 0); } }

  // ── him and the thing, on the seat's place ──
  /** (task LW1, round 2) where the thing he rode is set when he is down: to his side, on the walk; one with wings waits higher and further off */
  const asideAt = (into: T.Vector3) => { const A = o.ashore!, side = A.aside ?? 2.6 /* LW1-R32 */, far = fit!.kind === 'towed' ? 1.7 : 1; return into.set(-Math.cos(A.yaw), 0, Math.sin(A.yaw)).multiplyScalar(side * far).add(A.at).setY(far > 1 ? A.at.y + 2.2 : fit!.keep.p.y); };
  let doing = '', airT = 0, weight = 0, side = 1;   // (which shoulder leads: his chest is to the open water, where the lens is)
  // (task ST4) towed, both his hands hold the line, reached toward what pulls him, and it starts there: it hung in the air beside him while his arms hung down.
  // Done as the scene's matrices are made, when every layer of his own pose has been laid (`holds`: 0 … 1, how far he has taken hold)   // (task ST4)
  let holds = 0, pulls = false; const arms: T.Bone[][] = [], gripA = new T.Vector3(), gripB = new T.Vector3(), gripD = new T.Vector3(), gripHint = new T.Vector3(), was: T.Quaternion[] = [0, 1, 2, 3].map(() => new T.Quaternion());   // (task ST4)
  function takeLine() {   // (task ST4)
    if (!arms.length) for (const X of ['L', 'R']) { const b = ['UpperArm', 'LowerArm', 'Hand'].map(n => o.zip.root.getObjectByName(n + X) as T.Bone | undefined); if (b.every(Boolean)) arms.push(b as T.Bone[]); }   // (task ST4)
    if (arms.length < 2) { gripA.copy(o.zip.root.position).addScaledVector(up, .9); drawThread(gripA, homeAt); return; }   // (task ST4)
    o.zip.root.updateWorldMatrix(true, true); arms[0][0].getWorldPosition(gripA); arms[1][0].getWorldPosition(gripB); const wide = gripD.subVectors(gripB, gripA).clone(), long = gripA.distanceTo(arms[0][1].getWorldPosition(gripD)) + gripD.distanceTo(arms[0][2].getWorldPosition(gripHint));   // (task ST4)
    gripA.add(gripB).multiplyScalar(.5); gripD.subVectors(homeAt, gripA).normalize().multiplyScalar(.8).addScaledVector(up, -.32).normalize(); gripA.addScaledVector(gripD, long * .78); wide.normalize();   // (task ST4)
    arms.forEach((A, i) => { was[i * 2].copy(A[0].quaternion); was[i * 2 + 1].copy(A[1].quaternion); reachTwoBone(A[0], A[1], A[2], gripB.copy(gripA).addScaledVector(wide, i ? .035 : -.035).addScaledVector(gripD, i ? .05 : -.03), gripHint.copy(up).negate());   // (task ST4)
      if (holds < 1) { const k = holds * holds * (3 - 2 * holds); A[0].quaternion.copy(was[i * 2].slerp(A[0].quaternion, k)); A[1].quaternion.copy(was[i * 2 + 1].slerp(A[1].quaternion, k)); A[0].updateWorldMatrix(false, true); } });   // (task ST4)
    arms[1][2].getWorldPosition(gripB); drawThread(gripB.clone().addScaledVector(gripD, .05), homeAt);   // (task ST4)
  }   // (task ST4)
  const threadMatrix = thread.updateMatrixWorld.bind(thread); thread.updateMatrixWorld = f => { threadMatrix(f); if (pulls && thread.visible) { pulls = false; takeLine(); } };   // (task ST4)
  function pose(dt: number, wobble = 0) {
    const F = fit!, s = seat.state, obj = th!.obj; q.copy(seat.quat); up.set(0, 1, 0).applyQuaternion(q); fwd.set(0, 0, -1).applyQuaternion(q); right.set(1, 0, 0).applyQuaternion(q);
    spinV += (-spin * 26 - spinV * 3.4) * dt; spin += spinV * dt;
    const tw = F.kind === 'odd' ? Math.sin(t * 3.1) * .16 * (1 + s.slide) : F.kind === 'afloat' ? Math.sin(t * 1.1) * .2 : 0;
    p.copy(seat.pos); const setAside = phase === 'ashore' && o.ashore ? sm(gK, .8, 1) : 0;
    if (F.kind === 'towed') {
      // ahead and above, swaying, its pull felt in a turn
      const off = phase === 'hop' || phase === 'moored' /* (task ST4) at his stone he lets go of the line, and it waits low over the place he gets on again */, lead = off ? 0 : 5.2, k = 1 - Math.exp(-dt * 4); v.copy(p).addScaledVector(fwd, lead).addScaledVector(up, (off ? 1.5 : 3.3) + Math.sin(t * 1.7) * .25).addScaledVector(right, off ? 0 : s.turning * 2.1 + Math.sin(t * .9) * .35); if (off) v.add(asideOf());   // (task ST4)
      if (homeAt.lengthSq() === 0 || homeAt.distanceTo(v) > 14) homeAt.copy(v); else homeAt.lerp(v, Math.max(k, 1 - Math.exp(-dt * s.speed * .5)));
      obj.position.copy(homeAt); if (setAside) obj.position.lerp(asideAt(v), setAside); obj.quaternion.copy(q).multiply(zipQ.setFromAxisAngle(v.set(0, 0, 1), -s.turning * .5)).multiply(F.turn); obj.scale.setScalar(F.scale + (F.keep.s.x - F.scale) * setAside); if (setAside) obj.quaternion.slerp(F.keep.q, setAside);   // (task LW1, round 3, LW1-R34)
      o.zip.root.position.copy(p).addScaledVector(up, .04); holds = off ? Math.max(0, holds - dt * 2.5) : Math.min(1, holds + dt * 2.5) * (1 - setAside); pulls = !off || holds > 0; /* (task ST4) the line is drawn from his hands, once his own pose is done: below */
    } else {
      // the thing's foot point sits `lift` over the water, turned with the seat
      const wob = zipQ.setFromAxisAngle(v.set(0, 1, 0), tw + spin + wobble); obj.quaternion.copy(q).multiply(wob); level += ((phase === 'rest' ? 1 : 0) - level) * (1 - Math.exp(-dt * 2.5)); if (F.kind === 'board') obj.quaternion.multiply(flatQ.copy(nose).slerp(noQ, level)); obj.quaternion.multiply(F.turn); obj.scale.setScalar(F.scale);
      v.copy(F.foot).multiplyScalar(F.scale).applyQuaternion(obj.quaternion); const feet = p.addScaledVector(up, F.lift); obj.position.copy(feet).sub(v); o.zip.root.position.copy(feet).addScaledVector(up, F.kind === 'board' ? .03 : 0);
      // (task LW1, round 2) set down: he steps off it on to the walk, and it goes to his side, clear of the lens
      if (setAside > 0) { const k = setAside; obj.scale.setScalar(F.scale + (F.keep.s.x - F.scale) * k); obj.position.lerp(asideAt(v), k); obj.quaternion.slerp(F.keep.q, k); o.zip.root.position.addScaledVector(up, -F.lift * k); }
    }
    thread.visible = F.kind === 'towed' && setAside < 1 && (phase !== 'hop' && phase !== 'moored' || holds > 0); if (F.kind !== 'towed') holds = 0;   // (task ST4)
    // he stands across it, one shoulder ahead, and leans further than it does; towed, he faces his pull and leans back
    const surfs0 = F.kind === 'board' || F.kind === 'odd', face = Math.cos(s.way); if (Math.abs(face) > .25) side = Math.sign(face); const want = F.kind === 'towed' ? 0 : phase === 'rest' && !(surfs0 && t < 3.3) ? .35 : phase === 'ashore' && gK > .74 ? 0 : F.plank ? -.4 * side : -1.0 * side; stance += (want - stance) * (1 - Math.exp(-dt * 3)); const lean = -s.lean * (F.kind === 'board' ? .1 : F.lean !== null ? Math.max(.32, .55 / F.lean - 1) /* (task LW1, round 3: on a word he leans, it hardly does) */ : .32), back = F.kind === 'towed' ? .24 : F.kind === 'board' && !s.off ? .15 * (1 - level) + clamp(s.slope, -.6, .6) * .06 : -.06 + clamp(s.slope, -.6, .6) * .22 - (s.off ? .1 : 0);
    o.zip.root.quaternion.copy(q).multiply(zipQ.setFromEuler(e.set(back, 0, -lean, 'YXZ'))).multiply(zipQ.setFromAxisAngle(worldUp, stance));
    obj.updateMatrixWorld(true); if (F.plank) { plank.position.copy(F.foot).setY(F.plank.y).multiplyScalar(obj.scale.x).applyQuaternion(obj.quaternion).add(obj.position).addScaledVector(up, -.035); plank.quaternion.copy(q); plank.scale.set(F.plank.wide * obj.scale.x, .06, .42); plank.visible = phase !== 'ashore' || gK < .8; }   // (task LW1, round 2)
    // (task LW1, round 2; ZM1's surfing clips, LW1-R19) on a board or a word he surfs: low and side on, his weight to his toes or heels in a turn, tucked in the air.
    // At the rest he flings an arm up once and looks back, then stands easy. On a ball, in a boat or towed he only crouches. A clip not loaded yet leaves what he does going.
    if (joyT > 0) joyT -= dt; const low = phase === 'ride' || phase === 'calm', surfs = surfs0, joy = surfs && (phase === 'rest' && t > .5 && t < 3.1 || phase === 'ride' && joyT > 0 && !s.off /* (task ST4) */), k = s.turning * side, lead = side > 0 ? 'L' : 'R';
    airT = low && s.off ? airT + dt : 0; if (Math.abs(k) > .4) weight = Math.sign(k); else if (Math.abs(k) < .22) weight = 0;
    const want1 = surfs ? joy ? 'SurfJoy' + lead : low ? (airT > .18 || crest.inside > .45 /* (task ST4) */ ? 'SurfTuck' : weight > 0 ? 'SurfToes' : weight < 0 ? 'SurfHeels' : 'SurfRide') + lead : (phase === 'leap' && t > .5) || (phase === 'rest' && t <= .5) || (phase === 'ashore' && gK < .74) ? 'SurfRide' + lead : '' : low ? 'CrouchIdle' : '';
    if (want1 !== doing) { if (surfs && low && !doing.startsWith('Surf')) o.zip.act?.('CrouchIdle', { loop: true, blend: .45, speed: .06 }); doing = want1; o.zip.act?.(want1 || null, { loop: !joy, hold: true /* (task ST1, LEAP-3) was joy: come aboard at a walk or out of a leap, the speed still in him ended it on the next frame */, blend: want1 ? .35 : .5, speed: want1 === 'CrouchIdle' ? .8 : 1 }); }
    if (joy) o.zip.lookAt?.(null); else if (phase !== 'ashore' && phase !== 'moored' /* (task ST4) on the stone his eyes are his own */) o.zip.lookAt?.(v.copy(seat.pos).addScaledVector(seat.way, 14).addScaledVector(up, 1.2 + s.turning * .2).addScaledVector(right, s.turning * 5));
  }
  const e = new T.Euler(), nose = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), .15), noQ = new T.Quaternion();

  // ── the way on to the water, and off it ──
  function bez(k: number, a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3, into: T.Vector3) { const i = 1 - k; return into.set(0, 0, 0).addScaledVector(a, i * i * i).addScaledVector(b, 3 * i * i * k).addScaledVector(c, 3 * i * k * k).addScaledVector(d, k * k * k); }
  /** the seat's place and tilt while it is not on the water: along a curve, level across, banked a little into it */
  function carry(at: T.Vector3, dt: number, bank = 0) { v.subVectors(at, prev); if (v.lengthSq() > 1e-7) { v.normalize(); fwd.lerp(v, dt ? 1 - Math.exp(-dt * 7) : 1).normalize(); } prev.copy(at); right.crossVectors(fwd, worldUp).normalize(); up.crossVectors(right, fwd).normalize(); up.multiplyScalar(Math.cos(bank)).addScaledVector(right, Math.sin(bank)).normalize(); right.crossVectors(fwd, up).normalize(); m.makeBasis(right, up, v.copy(fwd).negate()); seat.quat.setFromRotationMatrix(m); seat.pos.copy(at); seat.up.copy(up); seat.fwd.copy(fwd); seat.way.copy(fwd); seat.right.copy(right); }

  const lazyStick = () => {
    const s = seat.state, [ca, cb] = D.calm.at; if (lazyT > D.lazy.home || steered && idle > D.lazy.coast /* (task ST4) */) return { x: seat.toward(Math.atan2(cb - s.b, ca - s.a), steered ? .85 : .7), y: 0 };
    if (s.a > D.lazy.along[1]) aDir = -1; else if (s.a < D.lazy.along[0]) aDir = 1;
    const to = D.lazy.mid + D.lazy.swing * Math.sin(lazyT / D.lazy.every * Math.PI * 2 - .4 + coastAt); return { x: seat.toward(Math.atan2(clamp((to - s.b) * .022, -1.5, 1.5), aDir), .55), y: 0 };
  };

  const api = {
    group, surface: S, water, crest, get seat() { return seat; }, get phase() { return phase; }, get active() { return phase !== 'off'; }, get kind() { return fit?.kind ?? null; }, get fit() { return fit; }, wake, riders, get lazy() { return +lazyT.toFixed(1); }, /** s of this ride so far */ get clock() { return +clock.toFixed(1); }, get steered() { return steered; },
    /** how high on the wall he is, 0 … 1 (for the music) */
    get height() { return phase === 'ride' || phase === 'calm' ? clamp(seat.state.b / 262, 0, 1) : 0; },
    get shot() { return phase === 'off' ? null : shot; },
    /** he goes: on `thing`, from `at` (the edge of the walk), facing `yaw` */
    begin(thing: RideThing, at: T.Vector3, yaw?: number) {
      if (phase !== 'off') return false; th = thing; fit = fitThing(thing); seat = steeredSeat(sur, { ...RIDE_FEELS[fit.feel], ...(fit.lean === null ? {} : { lean: fit.lean }), beam: Math.min(1.3, fit.wide) /* (task ST4, W1226-ST4-11) */, ...o.feel }, lens, o.reduced); seat.state.feet = fit.lift; group.visible = true;   /* (task LW1, round 3, LW1-R28, LW1-R29) */ phase = 'leap'; t = 0; onT = 1e9; /* (task ST4) */ bt = 1e9; steer = homeT = clock = level = 0; leapAt = -9; steered = false; sheet.clear(); plank.visible = !!fit.plank; for (const f of [...farBoats, ...farSpray, ...(farSails ? [farSails] : [])]) wasSeen.set(f, f.visible); if (farSails) farSails.visible = false; idle = lazyT = auto = 0; aDir = 1; firstHigh = false; spin = spinV = 0; homeAt.set(0, 0, 0); stance = 0; doing = ''; airT = weight = 0;
      from.copy(at); if (yaw !== undefined) out.set(-Math.sin(yaw), 0, -Math.cos(yaw)); else out.copy(S.tw); fwd.copy(out); prev.copy(at); fovNow = o.camera.fov; /* (task ST1) from the field on screen: no jump as the leap begins */
      const a = (at.x - S.foot.x) * S.ea.x + (at.z - S.foot.z) * S.ea.z + D.leap.along, x = (at.x - S.foot.x) * S.tw.x + (at.z - S.foot.z) * S.tw.z + D.leap.out; let b = -140; while (sur.point(b)[0] < x && b < 0) b += 1;
      touch = [a, b, Math.atan2(D.leap.out, D.leap.along)]; seat.state.t = D.leap.gather + D.leap.fall; seat.set(a, b, touch[2], D.leap.speed); hit.copy(seat.pos); const way = seat.way.clone();
      c1.copy(from).addScaledVector(S.tw, 26).addScaledVector(worldUp, 7); c2.copy(hit).addScaledVector(way, -34).addScaledVector(worldUp, 3.5);
      seat.pos.copy(at); wake.clear(); crest.clear(); riders.place(seat); S.time.value = 0; aUp.copy(worldUp); o.zip.feel?.('wonder'); sfx.whoosh(); carry(from, 0);
      water.U.uAt.value.set(a, b); shot.cut = o.camera.position.distanceTo(at) > 9 || v.copy(o.camera.position).sub(at).dot(S.tw) > -.8 || o.camera.getWorldDirection(v).dot(S.tw) < .75 ? ++cuts : undefined;   // (from in front of him it cuts: swinging round took it through the houses)
      return true;
    },
    /** `dt`: the game's step */
    tick(dt: number) {
      if (phase === 'off' || !fit || !th || dt <= 0) return; t += dt; clock += dt; S.time.value += dt; const s = seat.state, stick = o.input(), push = Math.hypot(stick.x, stick.y), L = D.leap;
      { const was = crest.inside; crest.tick(dt, seat, phase === 'ride'); if (crest.inside > .5 && was <= .5) { if (loud()) { sfx.surf(true); sfx.whoosh(); } o.zip.feel?.('wonder'); say('tube'); } }   // (task ST4, W1226-ST4-11: the wave moves first and then he on it, as it is drawn; it widened under him a step after he was placed) under the falling wave, and out of it into the light
      if (phase === 'leap') {
        const k = clamp((t - L.gather) / L.fall, 0, 1), u = k * k * (1.9 - .9 * k);   // slow over the edge, quick at the bottom
        if (t < L.gather) { const g = sm(t, 0, L.gather); v2.copy(from).addScaledVector(worldUp, .55 * g + Math.sin(t * 5) * .04 * g); fwd.lerp(S.tw, 1 - Math.exp(-dt * 5)).normalize(); prev.copy(v2).addScaledVector(fwd, -.01); carry(v2, dt); }
        else { bez(u, v.copy(from).addScaledVector(worldUp, .55).clone(), c1, c2, hit, v2); carry(v2, dt, -.35 * Math.sin(k * Math.PI)); }
        pose(dt);
        // the lens stays at the edge a breath longer than he does, and sees where he is going; then it drops after him, down the same way
        aLens.copy(from).addScaledVector(S.tw, -3.4 + 1.4 * sm(t, 0, 1.6)).addScaledVector(worldUp, 1.75 + .5 * sm(t, .4, 2)).addScaledVector(S.ea, 1.5);
        v2.copy(seat.pos).addScaledVector(fwd, -5.2).addScaledVector(worldUp, 1.7); aLens.lerp(v2, sm(t, L.gather + L.lag, L.gather + L.lag + 1.3));
        aLook.copy(seat.pos).addScaledVector(worldUp, .9).lerp(v.copy(from).addScaledVector(S.tw, 90).addScaledVector(worldUp, 14), .34 * sm(t, .2, 1.2) * (1 - sm(t, L.gather + .5, L.gather + 1.6)));
        shot.pos.copy(aLens); shot.look.lerp(aLook, t < .05 ? 1 : 1 - Math.exp(-dt * (9 + 30 * sm(t, L.gather + .4, L.gather + 1.4)))); aUp.copy(worldUp);
        s.speed = L.speed * u; sound(true, 34 * u, .15, 0);
        if (k >= 1) { phase = 'ride'; t = 0; coolCalm = 6; /* (task ST4, W1226-ST4-10) from the north end of the edge his way on to the water grazes the still place: hands off, his whole ride was two seconds long */ s.t = S.time.value; seat.set(touch[0], touch[1], touch[2], L.speed); seat.drop(7); splash(150, 1.25); if (loud()) sfx.surf(true); say('touch'); riders.place(seat); aLens.sub(seat.pos); shot.cut = ++cuts; }   // (task LW1, round 3) the lens goes with him from here: eased from a place left behind it lost him at 32 m/s. The new number ends a hand-over that is still on (LW1-R33); the lens stands where the shot is, so nothing jumps
      } else if (phase === 'ride' || phase === 'calm') {
        // let go: after a moment it rides by itself
        idle = push > .12 ? 0 : idle + dt; if (push > .3) steer += dt; else if (idle > .6 && !steered) steer = 0; if (steer > D.lazy.steered) { steered = true; if (push > .3) homeT = 0; } if (steered && idle > D.lazy.coast) homeT += dt; if (steered && idle <= D.lazy.after) { lazyT = 0; coastAt = .4 + Math.asin(clamp((s.b - D.lazy.mid) / D.lazy.swing, -1, 1)); aDir = Math.cos(s.way) >= 0 ? 1 : -1; if (Math.sin(s.way) < 0) coastAt = Math.PI + .8 - coastAt; }   // (task ST4) let go, he swings on from the height and the way he has
          // (task LW1, round 2: a small touch neither makes it his nor puts the way home off)
        if (idle > D.lazy.after) lazyT += dt; auto += ((idle > D.lazy.after ? 1 : 0) - auto) * (1 - Math.exp(-dt / D.lazy.ease * 2)); if (push > .12) auto = 0;
        const mine = lazyStick(), x = stick.x + (mine.x - stick.x) * auto, y = stick.y; coolCalm = Math.max(0, coolCalm - dt);
        const [ca, cb] = D.calm.at, dc = Math.hypot(s.a - ca, s.b - cb); let pace: number | null = null, sx = x; if (steered && idle > D.lazy.coast) { coolCalm = 0; if (dc > D.calm.r) pace = clamp((dc - D.calm.r * .6) / Math.max(1.5, D.lazy.homeIn - homeT), RIDE_FEELS[fit.feel].cruise, Math.min(D.lazy.homeMost, 11 + (dc - D.calm.r * .5) * 1.1)) * Math.min(1, .7 + homeT * .3); }   // (task LW1, round 2)
        if (phase === 'ride' && !coolCalm && dc < D.calm.r && (push < .3 && (idle > .5 || !steered) /* (task ST4: a thumb lifted for a moment in passing is not a wish to stop) */ || s.speed < 9)) { phase = 'calm'; if (loud()) sfx.bellAt(392, .5); }
        if (phase === 'calm') { if (push > .45 && idle === 0) { phase = 'ride'; coolCalm = 7; } else { const gone = Math.cos(s.way) * (ca - s.a) + Math.sin(s.way) * (cb - s.b) < 0 && dc < 15; pace = gone ? 0 : clamp(dc * .42, 0, 17); if (dc > 3 && !gone) sx = seat.toward(Math.atan2(cb - s.b, ca - s.a), 1.2); if (dc < 15 && s.speed < 1.6) { phase = 'rest'; t = 0; say('rest'); } } }
        s.t = S.time.value - dt; seat.tick(dt, { x: sx, y: pace === null ? y : 0 }, pace); const on = seat.events;
        if (on.includes('carve')) { if (loud()) sfx.surf(true); fish.launch(seat, S); say('carve'); }
        if (on.includes('leap') && crest.inside < .3 && clock - leapAt > .7) { leapAt = clock; if (loud()) sfx.whoosh(); say('leap'); }   // (task ST4: under the folding wave he lets go and takes hold many times a second)
        if (on.includes('land') && (crest.inside < .3 || s.hit > 6)) { splash(20 + s.hit * 11, .5 + s.hit * .07); if (fit.kind === 'odd') { spinV += (Math.random() < .5 ? -1 : 1) * s.hit * .9; if (loud() && s.hit > 5) sfx.boing(); } if (loud()) sfx.surf(s.hit > 5); say('land'); }
        if (onT < 1) onT += dt;   // (task ST4) from the stone on to it
        { let I = isles.touch(s.a, s.b, fit.wide * .5 + BARE_ISLE.moor); if (I === left && onT < 1) I = null; if (I && !s.off) {   // (task ST4) its nose comes to the stone, and he steps off
          const da = (s.a - I.a), db = (s.b - I.b), l = Math.hypot(da, db) || 1, at = -(Math.cos(s.way) * da + Math.sin(s.way) * db) / l; s.a = I.a + da / l * (I.r + fit.wide * .5 + BARE_ISLE.moor); s.b = I.b + db / l * (I.r + fit.wide * .5 + BARE_ISLE.moor);   // (task ST4)
          if (at < BARE_ISLE.headed && s.speed > BARE_ISLE.slow) { const w = Math.atan2(db, da), along = w + (Math.sin(s.way - w) >= 0 ? 1 : -1) * Math.PI / 2, turn = Math.atan2(Math.sin(along - s.way), Math.cos(along - s.way)); if (at > 0) { const k = turn * Math.min(1, dt * 9); s.way += k; s.nose += k; } }   // (task ST4) a glancing touch: he slides round the edge and keeps his way (L9)
          else { s.speed = 0; stone = I; phase = 'hop'; t = 0; hopFrom.copy(o.zip.root.position); sur.at(I.a + da / l * (I.r - BARE_ISLE.land), I.b + db / l * (I.r - BARE_ISLE.land), 0, land).setY(I.top); aLens.copy(shot.pos); aLook.copy(shot.look); aUp.copy(o.camera.up); splash(24, .5); if (loud()) sfx.whoosh(); say('isle'); return; } } }   // (task ST4)
        if (!firstHigh && s.b > 215) { firstHigh = true; say('high'); }
        washT -= dt; if (loud() && !s.off && washT < 0 && s.speed > 10) { washT = 1.4 + Math.random(); sfx.surf(false); }
        pose(dt); spray(dt, 1); sound(true, s.speed, s.off ? 0 : 1, s.slide);
        // the lens: the seat's own, and over the first seconds from the edge down to it
        const h = phase === 'ride' ? sm(t, 0, L.lensHome) : 1; if (t < L.lensHome && !homeDone) { shot.pos.lerpVectors(v.copy(aLens).add(seat.pos), seat.lens.pos, h).addScaledVector(worldUp, Math.sin(h * Math.PI) * 1.2); shot.look.lerp(seat.lens.look, Math.max(h, 1 - Math.exp(-dt * 7))); } else { homeDone = true; shot.pos.copy(seat.lens.pos); shot.look.copy(seat.lens.look); }
        aUp.copy(seat.lens.up); if (!homeDone) aUp.lerp(worldUp, 1 - h).normalize();
        // (task LW1, round 2) out of the rest: round him from where the lens stood to behind him, not through him and not in one frame
        if (bt < D.back) { bt += dt; const kk = sm(bt, 0, D.back); p.copy(shot.pos).sub(seat.pos); round(bPos, p, kk, p); shot.pos.copy(seat.pos).add(p); v.copy(bLook).add(seat.pos); shot.look.lerpVectors(v, shot.look, kk); aUp.lerp(bUp, 1 - kk).normalize(); }
      } else if (phase === 'rest') {
        // still: the lens rises a little and goes slowly round to look back at the town over the lit water
        s.t = S.time.value - dt; seat.tick(dt, { x: 0, y: 0 }, 0); pose(dt); sound(true, 1.5, .5, 0); const k = sm(t, 0, 5); v.copy(seat.pos).addScaledVector(S.tw, 5.8 - .6 * k).addScaledVector(S.ea, 3 * (1 - k) - 2.4 * k).addScaledVector(worldUp, 1.3 + .3 * k); const kk = sm(t, 0, 3.4); { p.subVectors(seat.lens.pos, seat.pos); v.sub(seat.pos); const a0 = Math.atan2(p.z, p.x), a1 = Math.atan2(v.z, v.x), an = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * kk, r = Math.hypot(p.x, p.z) + (Math.hypot(v.x, v.z) - Math.hypot(p.x, p.z)) * kk; shot.pos.set(seat.pos.x + Math.cos(an) * r, seat.pos.y + p.y + (v.y - p.y) * kk, seat.pos.z + Math.sin(an) * r); } aLook.copy(seat.pos).addScaledVector(worldUp, 1.4).addScaledVector(S.tw, -13 * k).addScaledVector(worldUp, 1.9 * k) /* (task ST4, V7-08: 16 and 3.1; the kite he stands on was cut off by the picture's foot) */; shot.look.lerpVectors(seat.lens.look, aLook, kk); aUp.copy(seat.lens.up).lerp(worldUp, kk).normalize();
        if (push > .3 && t > .6) { phase = 'ride'; t = 99; idle = 0; lazyT = 0; coolCalm = 7; s.speed = 6; steered = true; homeT = 0; bt = 0; bPos.copy(shot.pos).sub(seat.pos); bLook.copy(shot.look).sub(seat.pos); bUp.copy(aUp); }
        else if (t > D.rest) { if (o.ashore) { phase = 'ashore'; t = gK = gx = gvx = gy = 0; skims = false; from.copy(seat.pos); hit.copy(o.ashore.at); fwd.copy(seat.fwd); prev.copy(from); c1.copy(from).addScaledVector(S.tw, -6).addScaledVector(seat.way, 10).addScaledVector(worldUp, 5) /* (task ST4: was 20: the lens under him looked straight up into the blue overhead, and the evening seemed gone) */; c2.copy(hit).addScaledVector(S.tw, 26).addScaledVector(worldUp, 12); bPos.copy(shot.pos).sub(seat.pos); bLook.copy(shot.look).sub(seat.pos); /* (task ST4, W1226-ST4-08) from him, not from a place left behind */ sfx.whoosh(); } else { api.leave(); o.onDown?.(); return; } }
      } else if (phase === 'ashore') {
        // (task ST4) a last glide, steered: his swing and his dive are laid on the line home, which has him only as he lifts off and as he comes in
        const Q = D.glide, free = sm(gK, Q.free[0], Q.free[1]) * (1 - sm(gK, Q.free[2], Q.free[3])), sx = clamp(stick.x, -1, 1) * free, sy = clamp(stick.y, -1, 1) * free;
        gK = Math.min(1, gK + dt / D.ashore * (1 + (sy > 0 ? sy * Q.quick : sy * Q.slow))); gvx += (sx * Q.push - gx * Q.back - gvx * Q.drag) * dt; gx = clamp(gx + gvx * dt, -Q.wide, Q.wide); if (Math.abs(gx) === Q.wide) gvx = 0; gy += ((sy > 0 ? -sy * Q.dive : -sy * Q.float) - gy) * (1 - Math.exp(-dt * Q.ease));
        const k = sm(gK, 0, 1), hold = 1 - sm(gK, Q.free[2], Q.free[3]); bez(k, from, c1, c2, hit, v2); bez(Math.min(1, k + .02), from, c1, c2, hit, v).sub(v2).setY(0); if (v.lengthSq() > 1e-6) v.normalize(); else v.copy(fwd).setY(0).normalize();
        v2.x -= v.z * gx * hold; v2.z += v.x * gx * hold; const low = from.y + Q.skim; v2.y = Math.max(Math.min(v2.y, low), v2.y + gy * hold); const skim = gy < -3 && v2.y < low + .4 && gK > .1; if (skim && !skims) { splash(60, .8); if (loud()) sfx.surf(true); say('skim'); } skims = skim;
        carry(v2, dt, .25 * Math.sin(k * Math.PI) * (1 - Math.min(1, Math.abs(gvx) * .2)) + clamp(gvx * Q.bank, -.9, .9) * hold); s.turning = clamp(gvx * .08, -1, 1); pose(dt); sound(true, 12 + 22 * Math.sin(k * Math.PI) * (1 + .4 * sy), skim ? 1 : .1, 0); const g = sm(t, .3, 2.6), yaw = o.ashore!.yaw; v.copy(seat.pos).addScaledVector(fwd, -6.2).addScaledVector(worldUp, 2.3); const kr = sm(k, .5, 1); if (kr > 0) { p.copy(v).sub(seat.pos); const ys = yaw + (o.ashore!.seen ?? 0); round(p, v2.set(Math.sin(ys) * 4.2, 1.7, Math.cos(ys) * 4.2), kr, p); v.copy(seat.pos).add(p); }   /* round him to the last picture, never across him; the aim is on him within a second (task LW1, round 2) */ round(bPos, v.sub(seat.pos), g, p); shot.pos.copy(seat.pos).add(p); /* (task ST4, W1226-ST4-08) round him, never through him: it passed over his head, and he and his kite fell out at the picture's foot */ shot.pos.y = Math.max(shot.pos.y, from.y + 1.4 + 2.1 * sm(t, .1, 1.3)); /* (task ST4, W1225-JB1-02) clear of the swell he leaves: the lens lay in it */ { const e1 = sm(t, 0, 1); shot.look.copy(seat.pos).addScaledVector(bLook, 1 - e1).addScaledVector(worldUp, 1.1 * e1 - .5 * Math.sin(g * Math.PI)).addScaledVector(fwd, 3 * g * (1 - kr) * e1); } /* (task ST4) */ aUp.lerp(worldUp, 1 - Math.exp(-dt * 3)).normalize();
        if (gK >= 1) { const yaw = o.ashore!.yaw, at = o.ashore!.at.clone(); api.leave(); o.zip.root.position.copy(at); o.zip.root.rotation.set(0, yaw, 0, 'XYZ'); o.onDown?.(); return; }
      }
      else if (phase === 'hop' || phase === 'moored') {   // (task ST4)
        // (task ST4) the thing lies at the stone's edge and rocks; he goes over to the stone, and from then on he is on his own feet
        if (phase === 'hop' && fit!.kind !== 'towed') { const I = stone!, H = BARE_ISLE, turn = (sm(clamp(t / H.hop, 0, 1), 0, 1) - sm(clamp((t - dt) / H.hop, 0, 1), 0, 1)) * H.aside / I.r, w = Math.atan2(s.b - I.b, s.a - I.a) + turn, r = Math.hypot(s.a - I.a, s.b - I.b); s.a = I.a + Math.cos(w) * r; s.b = I.b + Math.sin(w) * r; s.nose += turn; s.way += turn; }   // (task ST1, W1226-ST4-04) what he stood on swings round the edge as he steps off: it lay under the lens behind him
        s.t = S.time.value - dt; seat.tick(dt, { x: 0, y: 0 }, 0); s.speed = 0; stand.copy(o.zip.root.position); standQ.copy(o.zip.root.quaternion); pose(dt); sound(true, 1.5, .4, 0); isles.tick(dt);   // (task ST4)
        if (phase === 'moored') { o.zip.root.position.copy(stand); o.zip.root.quaternion.copy(standQ); }   // (task ST4)
        else { const H = BARE_ISLE, k = clamp(t / H.hop, 0, 1), e = sm(k, 0, 1), yaw = Math.atan2(land.x - stone!.at.x, land.z - stone!.at.z);   // (facing the middle of the stone)   // (task ST4)
          o.zip.root.position.lerpVectors(hopFrom, land, e).addScaledVector(worldUp, Math.sin(k * Math.PI) * H.high); o.zip.root.quaternion.slerp(zipQ.setFromAxisAngle(worldUp, yaw), sm(k, 0, .7)); if (k >= 1) o.zip.root.rotation.set(0, yaw, 0, 'XYZ');   // (task ST4)
          v.set(-Math.sin(yaw), 0, -Math.cos(yaw)); shot.pos.lerpVectors(aLens, v2.copy(land).addScaledVector(v, -H.lens.back).addScaledVector(worldUp, H.lens.up), e); shot.look.lerpVectors(aLook, v2.copy(o.zip.root.position).addScaledVector(v, H.lens.ahead).addScaledVector(worldUp, 1.2), e); o.camera.up.copy(aUp).lerp(worldUp, e).normalize(); fovNow += (fovWas() - fovNow) * (1 - Math.exp(-dt * 5)); shotFov(o.camera, fovNow); /* (task ST1) */   // (task ST4)
          if (k >= 1) { phase = 'moored'; t = 0; doing = ''; o.zip.act?.(null); o.zip.lookAt?.(null); o.camera.up.set(0, 1, 0); shotFov(o.camera, null, fovNow); fovNow = fovWas(); /* (task ST1) */ o.onMoor?.(land, yaw, stone!); } }   // (task ST4)
      }   // (task ST4)
      const wet = (phase === 'ride' || phase === 'calm' || phase === 'rest') && !s.off ? clamp(s.speed / 14, 0, 1) : 0; wake.tick(S.time.value, s.a, s.b, wet * (.7 + .3 * s.slide), fit.wide * (1 + s.slide * .5));
      // the thrown water falls the way the wall lets it: half the world's down, half the water's own
      sur.frame(s.a, s.b, v, v2, p); drops.grav.value.set(0, -5.4, 0).addScaledVector(p, -4.4); {   // (task ST4)
        const out = crest.cameOut; if (out > RIDE_CREST.tube.least && phase === 'ride') { splash(170, 1.5); if (loud()) { sfx.surf(true); sfx.cadence(); } spinV = 0; joyT = 1.7; o.zip.feel?.('delight'); s.speed = Math.min(seat.feel.top, s.speed + 5); say('out'); } } drops.tick(); fish.tick(dt, S, drops); sheet.tick(o.reduced() || phase !== 'ride' || s.off || !WALL_DROPS.sheet.on /* (task ST4, V7-03, V7-06) it lay on the water like panes of glass with square ends; the thrown drops do its work */ ? 0 : sm(s.slide, .3, .8) * sm(s.speed, 9, 24), seat, fit.wide);   // (task LW1, round 2)
      { const by = Math.abs(s.b - 10) < 75 && phase !== 'ashore'; for (const f of farSpray) f.visible = !by && seenAgain(f); const out = phase === 'leap' || phase === 'ashore'; for (const f of farBoats) f.visible = out && seenAgain(f); for (const f of ridges) { if (!wasSeen.has(f)) wasSeen.set(f, f.visible); f.visible = false; } if (phase !== 'leap') for (const f of hanging) { if (!wasSeen.has(f)) wasSeen.set(f, f.visible); f.visible = phase === 'ashore' && gK > .86 && seenAgain(f); } /* (task ST4) */ }
      water.U.uAt.value.set(s.a, s.b); water.U.uHull.value.set(s.a, s.b, fit.wide * 1.5, phase === 'leap' || phase === 'ashore' ? 0 : 1 / (1 + Math.max(0, s.height - sur.wave!(s.a, s.b, s.t))));
      riders.tick(dt, seat, phase, o.camera.position);   /* (task LW1, round 2) */ herons.tick(dt, seat, phase === 'leap' || phase === 'ashore' ? null : S, t); ring.tick(S.time.value, phase === 'ride' || phase === 'calm' ? seat.pos : null, o.camera.position);
      if (phase === 'hop' || phase === 'moored') return;   // (task ST4) the lens is given back
      isles.tick(dt); if (onT < backT) { const e = sm(onT, 0, backT); o.zip.root.position.lerpVectors(hopFrom, v.copy(o.zip.root.position), e).addScaledVector(worldUp, Math.sin(e * Math.PI) * .7); }   // (task ST4)
      o.camera.up.copy(aUp); const fov = phase === 'leap' ? fovWas() + (lens.fov + 6 - fovWas()) * sm(t, .4, 2.6) : phase === 'ride' || phase === 'calm' ? seat.lens.fov : phase === 'rest' ? lens.fov - 6 * sm(t, 0, 4) : fovWas() + (lens.fov - 6 - fovWas()) * (1 - sm(gK, 0, .8));
      fovNow += (fov - fovNow) * (1 - Math.exp(-dt * 5)); shotFov(o.camera, fovNow);   // (task ST1)
    },
    /** (task ST4) the city is his: the two bare stones lie in the still water */
    openIsles() { isles.show(); isles.isles.forEach((I, i) => S.lee[i]?.set(I.a, I.b, I.r, .93)); }, get isles() { return isles; }, get moored() { return phase === 'moored'; }, get moorAt() { return fit?.kind === 'towed' && stone ? moorV.copy(seat.pos).add(asideOf()) : seat.pos; },   // (task ST4)
    /** (task ST4) from the stone on to it again, away over the water */
    mount() { if (phase !== 'moored' || !stone) return; const s = seat.state, w = Math.atan2(s.b - stone.b, s.a - stone.a); o.zip.act?.(null); hopFrom.copy(o.zip.root.position); backT = BARE_ISLE.back * clamp(hopFrom.distanceTo(seat.pos) / 3.5, 1, 1.9); seat.set(stone.a + Math.cos(w) * (stone.r + 1.6), stone.b + Math.sin(w) * (stone.r + 1.6), headOff(w), 6); left = stone; stone = null; onT = 0; phase = 'ride'; t = 99; idle = lazyT = homeT = 0; coolCalm = 7; steered = homeDone = true; bt = 0; bPos.copy(o.camera.position).sub(seat.pos); o.camera.getWorldDirection(bLook).multiplyScalar(8).add(bPos); bUp.set(0, 1, 0); shot.pos.copy(o.camera.position); shot.look.copy(bLook).add(seat.pos); shot.cut = ++cuts; if (loud()) sfx.surf(true); o.zip.feel?.('delight'); say('off again'); },   // (task ST4)
    /** end it now, wherever he is: the lens, the thing and he are given back (he stays where he is) */
    leave() {
      if (phase === 'off') return; phase = 'off'; group.visible = false; for (const [f, on] of wasSeen) f.visible = on; wasSeen.clear(); homeDone = false; sound(false); o.camera.up.set(0, 1, 0); shotFov(o.camera, null, fovNow); fovNow = fovWas(); /* (task ST1) */ if (doing) { doing = ''; o.zip.act?.(null); } o.zip.lookAt?.(null); o.zip.feel?.(null);
      if (th && fit) { th.obj.quaternion.copy(fit.keep.q); th.obj.scale.copy(fit.keep.s); } o.zip.root.rotation.set(0, Math.atan2(-seat.fwd.x, -seat.fwd.z), 0, 'XYZ');
    },
    dispose() { api.leave(); group.removeFromParent(); water.dispose(); wake.dispose(); drops.dispose(); riders.dispose(); herons.dispose(); ring.dispose(); isles.dispose(); /* (task ST4) */ fish.dispose(); sheet.dispose(); plank.geometry.dispose(); (plank.material as T.Material).dispose(); crest.dispose(); tg.dispose(); (thread.material as T.Material).dispose(); S.dispose(); },
  };
  let gK = 0, gx = 0, gvx = 0, gy = 0, skims = false;   // (task ST4) the glide home: how far along (0 … 1), his swing to the side (m, m/s), his dive or lift (m)
  let leapAt = -9;   // (task ST4) when he last let go of the water (the ride's clock)
  let joyT = 0;   // (task ST4) s left of his joy at coming out of the wave
  let homeDone = false, fovNow = fovWas();   // (task ST1)
  return api;
}
export type WallRide = ReturnType<typeof buildWallRide>;
