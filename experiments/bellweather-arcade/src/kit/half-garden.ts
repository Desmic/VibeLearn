import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { waterLight, fallMaterial, ribbon, pool } from './water';
import { styledWater, flowRibbon, WaterMask, type StyledWater, type StyledWaterLook, type WaterTier } from './styled-water';

// A half garden for a built place (any game): what grows, flows and nests in a paved court, built in code from data. Open
// water in a stone channel (a shallow rill: it is walked through, never a wall), stepping stones, a reed bed; a nest wall
// (a honeycomb of hollows) with birds that come and go; a breath bed (a planted bed that lets out slow mist) with a grown
// bench; grown arches and a living bridge of braided branches; lift envelopes (soft translucent domes holding things up); a
// ring gate standing closed on a small rock; and wild ridges far off. Everything static is gathered into one draw per
// material (stone, leaf, light); what moves (water, birds, mist, envelopes, the gate's film) is one draw each. The game
// gives the places, sizes and colours (data), and says what is solid; this module builds and animates.

type XZ = [number, number]; type XYZ = [number, number, number];

export interface GardenLook {
  stone: string; stoneDark: string; stoneWarm: string; moss: string; bark: string; straw: string;
  leaf: string[]; flower: string[]; light: string; bird: string; mist: string;
  water: { deep: string; shallow: string; foam: string };
  envelope: string; envelopeRim: string; rib: string; film: string[];
  ridge: { low: string; mid: string; high: string; rock: string };
}
export interface StreamSpec { path: XZ[]; y: number; width: number; curb: number; curbH: number; stones: [number, number, number][]; spill?: { from: XYZ; to: XYZ; width: number }; speed?: number;
  /** (task WT1) the channel's water drawn by kit/styled-water.ts in this look (else the plain stream shader) */
  styled?: StyledWaterLook }
export interface ReedSpec { at: XZ; rx: number; rz: number; yaw?: number; count: number; height: number; y: number }
export interface NestWallSpec { from: XZ; to: XZ; bow: number; y: number; height: number; ends: number; thick: number; rows: number; hole: number; nests: number; birds: number; seed: number }
export interface BreathSpec { at: XZ; yaw: number; length: number; depth: number; height: number; y: number; bench: number; mist: number; seed: number }
export interface ArchSpec { at: XYZ; yaw: number; span: number; height: number; seed: number }
export interface BridgeSpec { from: XYZ; to: XYZ; width: number; rise: number; seed: number }
export interface EnvelopeSpec { at: XYZ; r: number; h: number; tether?: XYZ }
export interface RockSpec { at: XYZ; r: number; depth: number; seed: number; tree?: number }
export interface GateSpec { at: XYZ; yaw: number; radius: number }
export interface RidgeSpec { at: XYZ; yaw: number; width: number; depth: number; height: number; seed: number }
export interface HalfGardenSpec {
  look: GardenLook; low: boolean;
  /** (task WT1) the tier the styled water is drawn at (fewer octaves and ripples below High); `oldWater`: the plain stream shader */
  waterTier?: WaterTier; oldWater?: boolean;
  stream?: StreamSpec; reeds?: ReedSpec[]; nestWall?: NestWallSpec; breath?: BreathSpec; arches?: ArchSpec[]; bridges?: BridgeSpec[];
  envelopes?: EnvelopeSpec[]; rocks?: RockSpec[]; gate?: GateSpec; ridges?: RidgeSpec[];
  /** a stone texture in metres (painted tileable), multiplied by the vertex colours; and its repeat in metres */
  stoneMap?: string; stoneMetres?: number;
}

// ---------------------------------------------------------------- small helpers
const rng = (seed: number) => { let s = (seed * 9301 + 49297) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const hash2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x: number, y: number) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; };
const C = new T.Color();
/** a geometry made plain (non-indexed, position + normal + uv + colour) and painted one colour, jittered by `vary` */
function paint(g: T.BufferGeometry, hex: string, vary = 0, r?: () => number): T.BufferGeometry {
  let f = g.index ? g.toNonIndexed() : g; if (f !== g) g.dispose();
  for (const n of Object.keys(f.attributes)) if (!['position', 'normal', 'uv'].includes(n)) f.deleteAttribute(n);
  if (!f.getAttribute('normal')) f.computeVertexNormals();
  if (!f.getAttribute('uv')) f.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(f.getAttribute('position').count * 2), 2));
  const n = f.getAttribute('position').count, col = new Float32Array(n * 3);
  C.set(hex); const k = vary && r ? 1 + (r() * 2 - 1) * vary : 1;
  for (let i = 0; i < n; i++) { col[i * 3] = C.r * k; col[i * 3 + 1] = C.g * k; col[i * 3 + 2] = C.b * k; }
  f.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return f;
}
/** world-metre UVs (the painted tileable repeats in metres): planar by the face's main axis */
function metreUV(g: T.BufferGeometry) {
  const P = g.getAttribute('position'), N = g.getAttribute('normal'), uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i));
    const [u, v] = ny >= nx && ny >= nz ? [P.getX(i), P.getZ(i)] : nx >= nz ? [P.getZ(i), P.getY(i)] : [P.getX(i), P.getY(i)]; uv[i * 2] = u; uv[i * 2 + 1] = v; }
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g;
}
const at = (g: T.BufferGeometry, p: XYZ | T.Vector3, yaw = 0, s: number | XYZ = 1, rx = 0, rz = 0) =>
  g.applyMatrix4(new T.Matrix4().compose(Array.isArray(p) ? new T.Vector3(...p) : p, new T.Quaternion().setFromEuler(new T.Euler(rx, yaw, rz, 'YXZ')), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s)));
/** a tube along points, painted */
const tube = (pts: T.Vector3[], r: number, hex: string, seg = 6, taper = 0) => {
  const curve = new T.CatmullRomCurve3(pts), g = new T.TubeGeometry(curve, Math.max(6, pts.length * 4), r, seg, false);
  if (taper) { const P = g.getAttribute('position'), rings = Math.max(6, pts.length * 4) + 1, v = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < rings; i++) { const k = 1 - taper * i / (rings - 1); curve.getPointAt(i / (rings - 1), c);
      for (let j = 0; j <= seg; j++) { const idx = i * (seg + 1) + j; v.fromBufferAttribute(P, idx).sub(c).multiplyScalar(k).add(c); P.setXYZ(idx, v.x, v.y, v.z); } }
    g.computeVertexNormals(); }
  return paint(g, hex);
};
/** a cluster of blossom (a few small lumps) round p */
const blossom = (out: T.BufferGeometry[], p: T.Vector3, r: number, hex: string[], n: number, rr: () => number) => {
  for (let i = 0; i < n; i++) { const g = new T.IcosahedronGeometry(r * (.5 + rr() * .6), 0);
    out.push(paint(at(g, new T.Vector3(p.x + (rr() - .5) * r * 3, p.y + (rr() - .5) * r * 2, p.z + (rr() - .5) * r * 3), rr() * 6, [1, .7, 1]), hex[Math.floor(rr() * hex.length)], .12, rr)); }
};
/** a leaf blade: a bent, tapering strip from `base` along `dir`, `len` long */
const blade = (base: T.Vector3, dir: T.Vector3, len: number, w: number, bend: number, hex: string, rr: () => number) => {
  const pos: number[] = [], steps = 4, side = new T.Vector3(-dir.z, 0, dir.x).normalize(); if (side.lengthSq() < .01) side.set(1, 0, 0);
  for (let i = 0; i <= steps; i++) { const t = i / steps, ww = w * (1 - t * .9);
    const p = base.clone().addScaledVector(dir, len * t).add(new T.Vector3(0, -bend * t * t * len, 0));
    pos.push(p.x - side.x * ww, p.y, p.z - side.z * ww, p.x + side.x * ww, p.y, p.z + side.z * ww); }
  const idx: number[] = []; for (let i = 0; i < steps; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return paint(g, hex, .15, rr);
};
/** sweep a 2D profile (u across, v up) along a path of points on the ground; closed: a loop */
function sweep(path: T.Vector3[], profile: XZ[], hex: string, closed = false) {
  const pos: number[] = [], idx: number[] = [], n = path.length, m = profile.length, t = new T.Vector3(), s = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    t.subVectors(b, a).setY(0).normalize(); s.set(-t.z, 0, t.x);
    for (const [u, v] of profile) pos.push(path[i].x + s.x * u, path[i].y + v, path[i].z + s.z * u);
  }
  const rows = closed ? n : n - 1;
  for (let i = 0; i < rows; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = ((i + 1) % n) * m + k; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return paint(g, hex);
}
const smooth = (pts: XZ[], y: number, step = .25) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, y, z)), false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.ceil(c.getLength() / step))); };

// ---------------------------------------------------------------- shaders
const NOISE = /* glsl */`
  float hH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float hN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hH(i), hH(i + vec2(1, 0)), f.x), mix(hH(i + vec2(0, 1)), hH(i + vec2(1, 1)), f.x), f.y); }`;
/** flowing water in a channel: ripples carried along, foam at the banks, the sky at grazing angles, the sun's glint */
function streamMaterial(look: GardenLook['water'], clock: { value: number }, speed: number) {
  return new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...waterLight, uTime: clock, uSpeed: { value: speed }, uDeep: { value: new T.Color(look.deep) }, uShallow: { value: new T.Color(look.shallow) }, uFoam: { value: new T.Color(look.foam) } },
    vertexShader: /* glsl */`
      #include <common>
      #include <fog_pars_vertex>
      attribute float aSide; attribute float aAlong; varying float vSide, vAlong; varying vec3 vPosW;
      void main() { vSide = aSide; vAlong = aAlong; vec4 w = modelMatrix * vec4(position, 1.); vPosW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTime, uSpeed; uniform vec3 uSunDir, uSunCol, uSky, uShade, uDeep, uShallow, uFoam; varying float vSide, vAlong; varying vec3 vPosW;
      ${NOISE}
      void main() {
        vec2 p = vec2(vSide * 1.6, vAlong * 2.2 - uTime * uSpeed);
        float e = .07, h0 = hN(p * 2.) + .5 * hN(p * 5.1 + 3.), hx = hN((p + vec2(e, 0.)) * 2.) + .5 * hN((p + vec2(e, 0.)) * 5.1 + 3.), hz = hN((p + vec2(0., e)) * 2.) + .5 * hN((p + vec2(0., e)) * 5.1 + 3.);
        vec3 N = normalize(vec3(h0 - hx, e * 5., h0 - hz)), V = normalize(cameraPosition - vPosW);
        float fres = .03 + .97 * pow(1. - clamp(dot(N, V), 0., 1.), 5.);
        float bank = abs(vSide);
        vec3 col = mix(uDeep, uShallow, smoothstep(.25, 1., bank) * .8 + .2 * h0);
        col = mix(col, uSky, fres * .6);
        vec3 H = normalize(uSunDir + V); col += uSunCol * pow(max(dot(N, H), 0.), 220.) * 1.1;
        float foam = smoothstep(.72, .98, bank + (hN(p * 6.) - .5) * .25) + smoothstep(.78, 1., hN(p * 3.2 + 9.)) * .35;
        col = mix(col, uFoam * (uSunCol * .35 + .7), clamp(foam, 0., 1.) * .6);
        gl_FragColor = vec4(col, .9);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, fog: true,
  });
}
/** a lift envelope's skin: seen through in the middle, bright and pearled at the edges, gold ribs (longitude bands) */
function envelopeMaterial(look: GardenLook, clock: { value: number }) {
  return new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...waterLight, uTime: clock, uTint: { value: new T.Color(look.envelope) }, uRim: { value: new T.Color(look.envelopeRim) }, uRib: { value: new T.Color(look.rib) } },
    vertexShader: /* glsl */`
      #include <common>
      #include <fog_pars_vertex>
      varying vec3 vN, vPosW; varying vec2 vUv;
      void main() { vUv = uv; vec3 p = position;
        #ifdef USE_INSTANCING
        vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.); vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
        vec4 w = modelMatrix * vec4(p, 1.); vN = normalize(mat3(modelMatrix) * normal);
        #endif
        vPosW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTime; uniform vec3 uTint, uRim, uRib, uSunDir, uSunCol, uSky; varying vec3 vN, vPosW; varying vec2 vUv;
      void main() {
        vec3 N = normalize(vN), V = normalize(cameraPosition - vPosW); if (!gl_FrontFacing) N = -N;
        float f = 1. - abs(dot(N, V));
        float lit = .55 + .45 * max(dot(N, normalize(uSunDir)), 0.);
        float rib = smoothstep(.93, .985, abs(cos(vUv.x * 3.14159 * 8.))) * (.4 + .6 * smoothstep(.1, .6, vUv.y));
        vec3 pearl = .5 + .5 * cos(6.2832 * (f * .9 + vUv.y * .3 + uTime * .02 + vec3(0., .33, .67)));
        vec3 col = mix(uTint, uRim, f) * lit * (uSunCol * .5 + .6) + pearl * f * .18;
        col = mix(col, uRib * (uSunCol * .6 + .5), rib);
        float a = clamp(.16 + .62 * pow(f, 1.6) + rib * .7, 0., .92);
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, side: T.DoubleSide, fog: true,
  });
}
/** a closed gate's film: a dim, slowly turning sheen inside the ring (nothing through it) */
function filmMaterial(look: GardenLook, clock: { value: number }) {
  return new T.ShaderMaterial({
    uniforms: { uTime: clock, uA: { value: new T.Color(look.film[0]) }, uB: { value: new T.Color(look.film[1] ?? look.film[0]) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uA, uB; varying vec2 vUv;
      ${NOISE}
      void main() { vec2 q = vUv - .5; float r = length(q) * 2., a = atan(q.y, q.x);
        float swirl = hN(vec2(a * 2. + r * 3. - uTime * .05, r * 4. + uTime * .03)) * .7 + .3 * hN(vec2(a * 5. - uTime * .08, r * 9.));
        vec3 col = mix(uA, uB, swirl);
        gl_FragColor = vec4(col * 1.2, (.34 + .3 * swirl) * smoothstep(1., .9, r));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  });
}
/** soft points of mist rising slowly from a bed and thinning out */
function mistPoints(seeds: { at: T.Vector3; rx: number; rz: number }[], count: number, hex: string, clock: { value: number }, rr: () => number) {
  const pos = new Float32Array(count * 3), prm = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { const s = seeds[i % seeds.length], a = rr() * Math.PI * 2, d = Math.sqrt(rr());
    pos.set([s.at.x + Math.cos(a) * s.rx * d, s.at.y, s.at.z + Math.sin(a) * s.rz * d], i * 3); prm.set([.7 + rr() * .9, rr(), .025 + rr() * .03, rr() * 6.28], i * 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aP', new T.BufferAttribute(prm, 4));
  const U = { uTime: clock, uCol: { value: new T.Color(hex) }, uScale: { value: 500 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`attribute vec4 aP; uniform float uTime, uScale; varying float vA;
      void main() { float life = fract(uTime * aP.z + aP.y); vec3 p = position + vec3(sin(aP.w + uTime * .4) * .25 * life, life * .8, cos(aP.w * 1.3 + uTime * .33) * .25 * life);   // (task CM2) it stays low over its bed
        vA = sin(life * 3.14159); vec4 mv = modelViewMatrix * vec4(p, 1.); float near = aP.x * .5 * (.6 + life) / max(-mv.z, .2); gl_PointSize = near * uScale;   // (task CM2) half as wide: puffs up to 2.5 m across, seven or eight deep, hid the people behind the bed
        vA *= 1. - smoothstep(.22, .62, near);   // (task WL1, ZN1-D2) a puff close to the lens thins out: a few of them, each wider than the picture, whited out the view
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform vec3 uCol; varying float vA; void main() { vec2 q = gl_PointCoord - .5; float d = length(q); if (d > .5) discard; float a = smoothstep(.5, 0., d); gl_FragColor = vec4(uCol, a * a * vA * .24);   // (task CM2) a breath, seen through: it was .5
      #include <colorspace_fragment>
      }` });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; return { pts, U };
}

// ---------------------------------------------------------------- the pieces
export interface HalfGarden {
  group: T.Group;
  /** invisible boxes the follow camera should treat as solid (tall pieces near the walk) */
  cameraSolids: T.Object3D[];
  /** footprints (minX, maxX, minZ, maxZ) of the pieces nobody should walk through (beds, the bench) */
  footprints: [number, number, number, number][];
  tick(dt: number, screen?: { heightPx: number; fovDeg: number }): void;
  stats: { draws: number; tris: number };
  /** the materials that should step aside for the lens (the game applies its own fade) */
  fadeable: T.Material[];
  /** (task CM2) the same for what is walked under (the arches' trunks and blossom) */
  passUnder: T.Material[];
  /** (task WT1) the styled water bodies (the channel): the game tells them what moves through them (feel) */
  waters: StyledWater[];
}

export function buildHalfGarden(spec: HalfGardenSpec): HalfGarden {
  const L = spec.look, group = new T.Group(); group.name = 'half-garden'; group.userData.halfGarden = true;
  const footprints: [number, number, number, number][] = [], foot = (pts: T.Vector3[], pad = 0) => { const b = new T.Box3().setFromPoints(pts); footprints.push([b.min.x - pad, b.max.x + pad, b.min.z - pad, b.max.z + pad]); };
  const clock = { value: 0 }, stone: T.BufferGeometry[] = [], leaf: T.BufferGeometry[] = [], light: T.BufferGeometry[] = [], cameraSolids: T.Object3D[] = [];
  const ticks: ((dt: number) => void)[] = [], waters: StyledWater[] = [];
  let draws = 0, tris = 0;
  const add = (o: T.Mesh | T.Points | T.InstancedMesh) => { group.add(o); draws++; const g = o.geometry; tris += (g.index ? g.index.count : g.getAttribute('position').count) / 3 * ((o as T.InstancedMesh).isInstancedMesh ? (o as T.InstancedMesh).count : 1); };
  const lowK = spec.low ? .5 : 1;

  // the stream: a curbed channel, its water carried along, stepping stones, the spill from where it starts
  if (spec.stream) {
    const S = spec.stream, path = smooth(S.path, S.y), hw = S.width / 2;
    if (S.styled && !spec.oldWater) {
      // (task WT1) the channel's water from the MIT stylised water (kit/styled-water.ts): carried downstream, ripples where
      // something wades through, foam rings at the stepping stones and lapping at the curbs
      const b = new T.Box3().setFromPoints(path), pad = hw + .4;
      const mask = new WaterMask(b.min.x - pad, b.max.x + pad, b.min.z - pad, b.max.z + pad, 40);
      mask.paintPath(path, hw * .7, hw * .6);
      const sw = styledWater({ geometry: flowRibbon(path, S.width).geometry, mask, look: S.styled, tier: spec.waterTier ?? (spec.low ? 'low' : 'high'), y: S.y, flow: { halfWidth: hw },
        foam: S.stones.map(([x, z, r]) => [x, z, r * 1.75] as [number, number, number]), rippleSpeed: .55, seed: 7 });
      sw.mesh.name = 'garden-stream'; add(sw.mesh); waters.push(sw); ticks.push(dt => sw.tick(dt));
    } else {
      const water = ribbon(path, S.width);
      const wm = streamMaterial(L.water, clock, S.speed ?? .6); const wmesh = new T.Mesh(water.geometry, wm); wmesh.name = 'garden-stream'; wmesh.renderOrder = 3; add(wmesh);
    }
    // the bed under it (seen through the water near the banks) and the two curbs (rounded saidstone, a little proud of the paving)
    stone.push(sweep(path.map(p => p.clone().setY(S.y - .012)), [[-hw, 0], [hw, 0]], L.stoneDark));
    for (const side of [-1, 1]) {
      const c = S.curb, h = S.curbH, u0 = side * hw, u1 = side * (hw + c);
      const prof: XZ[] = side < 0 ? [[u1, -.03], [u1, h * .7], [u1 * .5 + u0 * .5, h], [u0, h * .6], [u0, -.02]] : [[u0, -.02], [u0, h * .6], [u1 * .5 + u0 * .5, h], [u1, h * .7], [u1, -.03]];
      stone.push(sweep(path.map(p => p.clone().setY(S.y - .02)), prof, L.stone));
    }
    const rr = rng(7);
    for (const [x, z, r] of S.stones) {
      const g = new T.CylinderGeometry(r, r * 1.08, .09, 9, 1); const P = g.getAttribute('position');
      for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + .14 * Math.sin(a * 3 + x * 7) + .06 * Math.sin(a * 5 + z); P.setXYZ(i, P.getX(i) * k, P.getY(i), P.getZ(i) * k * .82); }
      g.computeVertexNormals(); stone.push(paint(at(g, [x, S.y + .006, z], rr() * 3), L.stoneWarm, .08, rr));
    }
    if (S.spill) {
      const a = new T.Vector3(...S.spill.from), b = new T.Vector3(...S.spill.to), pts: T.Vector3[] = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * (t * t * .7 + t * .3), a.z + (b.z - a.z) * t)); }
      const r = ribbon(pts, S.spill.width), fm = fallMaterial(r.length, S.spill.width, { deep: L.water.deep, shallow: L.water.shallow, foam: L.water.foam }, r.length * 2);
      const m = new T.Mesh(r.geometry, fm); m.renderOrder = 3; m.name = 'garden-spill'; add(m);
    }
  }

  // reed beds: a curbed oval of still water, reeds and their brown heads leaning a little with the wind
  for (const R of spec.reeds ?? []) {
    const rr = rng(R.at[0] * 13 + R.at[1] * 7), yaw = R.yaw ?? 0, cy = Math.cos(yaw), sy = Math.sin(yaw);
    const ring: T.Vector3[] = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; const lx = Math.cos(a) * R.rx, lz = Math.sin(a) * R.rz; ring.push(new T.Vector3(R.at[0] + lx * cy + lz * sy, R.y - .02, R.at[1] - lx * sy + lz * cy)); }
    stone.push(sweep(ring, [[-.16, -.02], [-.14, .14], [0, .19], [.14, .12], [.16, -.02]], L.stone, true)); foot(ring, .1);
    const pw = pool(1, { deep: L.water.deep, shallow: L.water.shallow, foam: L.water.foam }); pw.scale.set(R.rx - .1, 1, R.rz - .1); pw.rotation.y = yaw; pw.position.set(R.at[0], R.y + .03, R.at[1]); add(pw);
    for (let i = 0; i < R.count * lowK; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * .9, lx = Math.cos(a) * R.rx * d, lz = Math.sin(a) * R.rz * d;
      const base = new T.Vector3(R.at[0] + lx * cy + lz * sy, R.y + .02, R.at[1] - lx * sy + lz * cy), h = R.height * (.55 + rr() * .6);
      const dir = new T.Vector3((rr() - .5) * .35, 1, (rr() - .5) * .35).normalize();
      leaf.push(blade(base, dir, h, .035, .05 + rr() * .12, L.leaf[Math.floor(rr() * L.leaf.length)], rr));
      if (rr() < .25) { const top = base.clone().addScaledVector(dir, h * .9); leaf.push(paint(at(new T.CapsuleGeometry(.03, .14, 2, 6), top, 0, 1, dir.z * .6, -dir.x * .6), L.bark, .1, rr)); }
    }
  }

  // the nest wall: a bowed wall of saidstone with a honeycomb of hollows (a dark back in each, a nest in some), moss and
  // blossom along its crest, and birds that sit in the hollows and fly out over the court and back
  if (spec.nestWall) {
    const W = spec.nestWall, rr = rng(W.seed), A = new T.Vector2(...W.from), B = new T.Vector2(...W.to), len = A.distanceTo(B);
    const dir = B.clone().sub(A).normalize(), nrm = new T.Vector2(dir.y, -dir.x);   // nrm: the side the hollows face is -nrm... (bow goes +nrm)
    // w > 0 toward the side the hollows open on (away from the bow); (u, v, w) to the world is a rotation, so faces keep their winding
    const place = (u: number, v: number, w: number) => { const t = u / len, bow = W.bow * 4 * t * (1 - t); const p = A.clone().addScaledVector(dir, u).addScaledVector(nrm, bow - w); return new T.Vector3(p.x, W.y + v, p.y); };
    const heightAt = (u: number) => { const t = u / len; return W.ends + (W.height - W.ends) * Math.sin(Math.PI * t) + .25 * Math.sin(t * 17 + W.seed); };
    const shape = new T.Shape(); shape.moveTo(0, 0); for (let i = 0; i <= 40; i++) { const u = len * i / 40; shape.lineTo(u, heightAt(u)); } shape.lineTo(len, 0); shape.closePath();
    const holes: { u: number; v: number; r: number }[] = [];
    const rows = W.rows, gap = W.hole * 2.35;
    for (let row = 0; row < rows; row++) { const v = .55 + W.hole + row * gap * .86; for (let u = W.hole * 1.4 + (row % 2) * gap * .5; u < len - W.hole * 1.3; u += gap) {
      const r = W.hole * (.8 + rr() * .4); if (v + r + .25 < heightAt(u) && rr() < .9) { holes.push({ u, v, r }); const hp = new T.Path(); hp.absarc(u, v, r, 0, Math.PI * 2, true); shape.holes.push(hp); } } }
    const ext = new T.ExtrudeGeometry(shape, { depth: W.thick, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 10, steps: 1 });
    { const P = ext.getAttribute('position'); for (let i = 0; i < P.count; i++) { const p = place(P.getX(i), P.getY(i), P.getZ(i) - W.thick / 2); P.setXYZ(i, p.x, p.y, p.z); } ext.computeVertexNormals(); }
    stone.push(metreUV(paint(ext, L.stone)));
    // the hollows' dark backs, set into the wall's far half
    for (const h of holes) { const g = new T.CircleGeometry(h.r * 1.02, 14); const c = place(h.u, h.v, -W.thick * .18), c2 = place(h.u, h.v, -W.thick * .18 + 1);
      const m = new T.Matrix4().lookAt(c2, c, new T.Vector3(0, 1, 0)); g.applyMatrix4(m.setPosition(c)); stone.push(paint(g, L.stoneDark, .1, rr)); }
    // nests in some hollows: a ring of straw and two or three eggs
    const nests = holes.slice().sort(() => rr() - .5).slice(0, W.nests);
    for (const h of nests) { const c = place(h.u, h.v - h.r * .62, W.thick * .08);
      leaf.push(paint(at(new T.TorusGeometry(h.r * .55, h.r * .2, 5, 10), c, 0, [1, 1, 1], Math.PI / 2), L.straw, .1, rr));
      for (let e = 0; e < 2; e++) leaf.push(paint(at(new T.SphereGeometry(h.r * .14, 6, 4), c.clone().add(new T.Vector3((e - .5) * h.r * .25, h.r * .1, 0)), 0, [1, 1.25, 1]), '#8fd6d0')); }
    // moss, trailing vines and blossom along the crest
    for (let u = .3; u < len - .2; u += .45 * (spec.low ? 1.6 : 1)) { const top = place(u, heightAt(u) - .05, 0);
      leaf.push(paint(at(new T.IcosahedronGeometry(.28 + rr() * .2, 0), top, rr() * 6, [1.3, .6, 1]), L.moss, .15, rr));
      if (rr() < .55) blossom(leaf, top.clone().add(new T.Vector3(0, .2, 0)), .11, L.flower, 4, rr);
      if (rr() < .4) { const hang: T.Vector3[] = []; for (let k = 0; k < 4; k++) hang.push(place(u + (rr() - .5) * .2, heightAt(u) - k * (.35 + rr() * .25), W.thick / 2 + .05)); leaf.push(tube(hang, .025, L.leaf[0], 4)); } }
    // the camera treats the wall as a wall
    const box = new T.Box3(); ext.computeBoundingBox(); box.copy(ext.boundingBox!);
    const proxy = new T.Mesh(new T.BoxGeometry(...box.getSize(new T.Vector3()).toArray()), new T.MeshBasicMaterial({ visible: false })); proxy.position.copy(box.getCenter(new T.Vector3())); proxy.visible = false; proxy.name = 'camera-proxy'; group.add(proxy); cameraSolids.push(proxy);
    // birds: swallows, each with a home hollow; rest, fly a loop out over the court, come home
    if (W.birds > 0 && holes.length) {
      const bg = new T.BufferGeometry();
      bg.setAttribute('position', new T.Float32BufferAttribute([0, 0, .16, -.05, 0, -.1, .05, 0, -.1,  0, 0, .05, -.32, .03, -.08, 0, 0, -.06,  0, 0, .05, 0, 0, -.06, .32, .03, -.08,  0, 0, -.08, -.1, 0, -.26, .1, 0, -.26], 3));
      bg.computeVertexNormals();
      const bm = new T.MeshBasicMaterial({ color: L.bird, side: T.DoubleSide });
      const n = Math.round(W.birds * (spec.low ? .5 : 1)), birds = new T.InstancedMesh(bg, bm, n); birds.frustumCulled = false; birds.name = 'garden-birds'; add(birds);
      const out = new T.Vector2(-nrm.x, -nrm.y);   // the hollows face away from the bow
      const flock = Array.from({ length: n }, (_, i) => { const h = holes[Math.floor(rr() * holes.length)], home = place(h.u, h.v - h.r * .3, W.thick * .1);
        const far = home.clone().add(new T.Vector3(out.x * (4 + rr() * 5), 1.5 + rr() * 3, out.y * (4 + rr() * 5))).add(new T.Vector3(dir.x * (rr() - .5) * 8, 0, dir.y * (rr() - .5) * 8));
        const mid1 = home.clone().lerp(far, .4).add(new T.Vector3(dir.x * 2.5, 1, dir.y * 2.5)), mid2 = home.clone().lerp(far, .45).add(new T.Vector3(-dir.x * 2.5, 2, -dir.y * 2.5));
        return { curve: new T.CatmullRomCurve3([home, mid1, far, mid2, home.clone()], false), rest: 2 + rr() * 6, fly: 5 + rr() * 4, t: rr() * 12 + i, flap: 9 + rr() * 4 }; });
      const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), p2 = new T.Vector3(), s = new T.Vector3(), look = new T.Matrix4(), up = new T.Vector3(0, 1, 0);
      ticks.push(dt => { for (let i = 0; i < n; i++) { const b = flock[i]; b.t += dt; const cyc = b.rest + b.fly, k = b.t % cyc;
        if (k < b.rest) { b.curve.getPointAt(0, p); b.curve.getPointAt(.02, p2); s.set(1, .35, 1); }
        else { const u = (k - b.rest) / b.fly, e = u * u * (3 - 2 * u); b.curve.getPointAt(e, p); b.curve.getPointAt(Math.min(1, e + .02), p2); s.set(1, .25 + Math.abs(Math.sin(b.t * b.flap)) * 1.1, 1); }
        if (p2.distanceToSquared(p) < 1e-8) p2.copy(p).add(new T.Vector3(out.x, 0, out.y));
        look.lookAt(p2, p, up); q.setFromRotationMatrix(look); m4.compose(p, q, s); birds.setMatrixAt(i, m4); }
        birds.instanceMatrix.needsUpdate = true; });
    }
  }

  // the breath bed: a low curved bed of saidstone, ferns and white and pink flowers, slow mist rising off it; one end of the
  // bed swells into a grown bench (a seat of stone on root-like legs)
  if (spec.breath) {
    const Bs = spec.breath, rr = rng(Bs.seed), cy = Math.cos(Bs.yaw), sy = Math.sin(Bs.yaw);
    const loc = (u: number, v: number, w: number) => new T.Vector3(Bs.at[0] + u * cy + w * sy, Bs.y + v, Bs.at[1] - u * sy + w * cy);
    const ring: T.Vector3[] = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; ring.push(loc(Math.cos(a) * Bs.length / 2, -.02, Math.sin(a) * Bs.depth / 2 * (1 + .15 * Math.cos(a)))); }
    foot(ring, .2); stone.push(metreUV(sweep(ring, [[-.2, 0], [-.2, Bs.height * .85], [-.08, Bs.height], [.12, Bs.height * .9], [.18, Bs.height * .5], [.18, 0]], L.stone, true)));
    // the soil inside
    { const g = new T.CircleGeometry(1, 24); g.rotateX(-Math.PI / 2); g.scale(Bs.length / 2 - .1, 1, Bs.depth / 2 - .1); at(g, loc(0, Bs.height * .82, 0), Bs.yaw); stone.push(paint(g, L.moss, 0)); }
    const nPl = Math.round(26 * lowK);
    for (let i = 0; i < nPl; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * .8, base = loc(Math.cos(a) * Bs.length / 2 * d, Bs.height * .82, Math.sin(a) * Bs.depth / 2 * d);
      if (rr() < .55) { for (let f = 0; f < 7; f++) { const ang = f / 7 * Math.PI * 2 + rr(); leaf.push(blade(base, new T.Vector3(Math.cos(ang) * .8, .9, Math.sin(ang) * .8).normalize(), .45 + rr() * .35, .07, .35, L.leaf[Math.floor(rr() * L.leaf.length)], rr)); } }
      else { const top = base.clone().add(new T.Vector3((rr() - .5) * .1, .3 + rr() * .45, (rr() - .5) * .1)); leaf.push(tube([base, base.clone().lerp(top, .5).add(new T.Vector3(.03, 0, 0)), top], .012, L.leaf[1] ?? L.leaf[0], 3)); blossom(leaf, top, .07, L.flower, 4, rr); } }
    // the grown bench
    if (Bs.bench > 0) {
      // the seat runs along the bed's court side, a little out from it, bowing gently
      const seat: T.Vector3[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = (t - .5) * Bs.bench; seat.push(loc(u, .44 - Bs.y, -Bs.depth / 2 - .42 - .12 * Math.sin(Math.PI * t))); }
      foot(seat, .3); stone.push(metreUV(sweep(seat, [[-.26, -.06], [-.28, .03], [-.2, .07], [.22, .07], [.28, .03], [.26, -.06]], L.stoneWarm)));
      for (let i = 0; i < 4; i++) { const t = .1 + i * .27, s0 = seat[Math.round(t * 10)]; for (const side of [-1, 1]) { const foot = s0.clone().add(new T.Vector3(side * .22 * cy + (rr() - .5) * .1, -.42, -side * .22 * sy + (rr() - .5) * .1));
        stone.push(tube([s0.clone().add(new T.Vector3(0, -.04, 0)), s0.clone().lerp(foot, .5).add(new T.Vector3((rr() - .5) * .12, 0, (rr() - .5) * .12)), foot], .05, L.bark, 5, .3)); } }
    }
    const nMist = Math.round(Bs.mist * lowK), mist = mistPoints([{ at: loc(0, Bs.height * .9, 0), rx: Bs.length * .45, rz: Bs.depth * .4 }], nMist, L.mist, clock, rr);
    mist.pts.name = 'garden-breath-mist'; add(mist.pts);
    ticks.push(() => {});
    (group.userData as any).mist = mist.U;
  }

  // grown arches: two or three braided trunks rising from each foot and meeting over the middle, vines and blossom on them
  const archStone: T.BufferGeometry[] = [], archLeaf: T.BufferGeometry[] = [];   // (task CM2) a mesh of their own: walked under, they clear the lens from further off than a wall does
  for (const Ar of spec.arches ?? []) { const stone = archStone, leaf = archLeaf;   // (task CM2)
    const rr = rng(Ar.seed), cy = Math.cos(Ar.yaw), sy = Math.sin(Ar.yaw), loc = (u: number, v: number, w = 0) => new T.Vector3(Ar.at[0] + u * cy + w * sy, Ar.at[1] + v, Ar.at[2] - u * sy + w * cy);
    for (let k = 0; k < 3; k++) { const pts: T.Vector3[] = []; const ph = k * 2.1, r0 = .09 + rr() * .04;
      for (let i = 0; i <= 14; i++) { const t = i / 14, a = Math.PI * (1 - t), u = Math.cos(a) * Ar.span / 2, v = Math.sin(a) * Ar.height * (t > .02 && t < .98 ? 1 : .96);
        const tw = .12 * Math.sin(t * 9 + ph); pts.push(loc(u + tw * Math.sin(a), Math.max(0, v - .05 + tw * Math.cos(a) * .5), .1 * Math.cos(t * 7 + ph))); }
      stone.push(tube(pts, k === 2 ? r0 * .6 : r0, k === 2 ? L.bark : L.stoneWarm, 6)); }
    // feet: roots spreading into the paving
    for (const side of [-1, 1]) for (let r = 0; r < 4; r++) { const a = rr() * Math.PI * 2, f = loc(side * Ar.span / 2, 0, 0); stone.push(tube([f.clone().add(new T.Vector3(0, .35, 0)), f.clone().add(new T.Vector3(Math.cos(a) * .3, .08, Math.sin(a) * .3)), f.clone().add(new T.Vector3(Math.cos(a) * .55, 0, Math.sin(a) * .55))], .05, L.bark, 4, .6)); }
    for (let i = 0; i < 18 * lowK; i++) { const t = .15 + rr() * .7, a = Math.PI * (1 - t), p = loc(Math.cos(a) * Ar.span / 2, Math.sin(a) * Ar.height, (rr() - .5) * .3);
      if (rr() < .6) blossom(leaf, p, .12, L.flower, 4, rr); else for (let f = 0; f < 3; f++) { const a = rr() * 6.28; leaf.push(blade(p, new T.Vector3(Math.cos(a), -.3, Math.sin(a)).normalize(), .28, .07, .5, L.leaf[Math.floor(rr() * L.leaf.length)], rr)); } }
  }

  // living bridges: a deck of braided branches arching between two points, and branch rails that arch over it
  for (const Br of spec.bridges ?? []) {
    const rr = rng(Br.seed), A = new T.Vector3(...Br.from), B = new T.Vector3(...Br.to), d = B.clone().sub(A), side = new T.Vector3(-d.z, 0, d.x).normalize();
    const along = (t: number, w: number, lift = 0) => A.clone().lerp(B, t).addScaledVector(side, w).add(new T.Vector3(0, Br.rise * 4 * t * (1 - t) + lift, 0));
    for (let k = 0; k < 7; k++) { const w = (k / 6 - .5) * Br.width, pts: T.Vector3[] = []; for (let i = 0; i <= 12; i++) pts.push(along(i / 12, w + .05 * Math.sin(i * 1.7 + k), .03 * Math.sin(i * 2.3 + k)));
      stone.push(tube(pts, .07 + rr() * .03, k % 2 ? L.bark : L.stoneWarm, 5)); }
    for (const s of [-1, 1]) { const pts: T.Vector3[] = []; for (let i = 0; i <= 12; i++) pts.push(along(i / 12, s * Br.width / 2, .9 + .1 * Math.sin(i * 1.3)));
      stone.push(tube(pts, .05, L.bark, 5));
      for (let i = 1; i < 6; i++) { const t = i / 6; stone.push(tube([along(t, s * Br.width / 2, 0), along(t + .03, s * Br.width / 2 * 1.05, .45), along(t, s * Br.width / 2, .9)], .03, L.bark, 4)); }
      for (let i = 0; i < 10 * lowK; i++) { const t = rr(); if (rr() < .6) blossom(leaf, along(t, s * Br.width / 2, .95), .12, L.flower, 3, rr); else leaf.push(paint(at(new T.IcosahedronGeometry(.18, 0), along(t, s * Br.width / 2, .9), rr() * 6), L.leaf[0], .15, rr)); } }
  }

  // floating rocks (a garden or a gate stands on each): a faceted cone of stone under a planted top, maybe a blossom tree
  for (const Rk of spec.rocks ?? []) {
    // (task FM1, V1-18: this whole block; it was a bare cone under a flat green disc) broken ledges narrowing to a point, a domed green
    // top, roots down its sides, leaves and blossom over the rim, a tree with a full crown
    const rr = rng(Rk.seed), top = new T.Vector3(...Rk.at), R = Rk.r, dark = new T.Color(L.stoneDark), pale = new T.Color(L.stoneWarm), cc = new T.Color(), leafHex = () => L.leaf[Math.floor(rr() * L.leaf.length)];
    const wide = (a: number, t: number) => { const step = Math.floor(t * 5) / 5, c = Math.cos(a), s = Math.sin(a), n = vnoise(c * 1.7 + Rk.seed + step * 3, s * 1.7 + step * 5) - .5; return R * Math.pow(Math.max(0, 1 - (t * .45 + step * .55)), .8) * (1 + n * (.16 + t * .7)); };
    const skin = (a: number, t: number, out = 0) => new T.Vector3(top.x + Math.cos(a) * (wide(a, t) + out), top.y - t * Rk.depth, top.z + Math.sin(a) * (wide(a, t) + out));
    { const N = 18, rows = [0, .06, .19, .205, .39, .405, .59, .605, .79, .805, 1], pos: number[] = []; for (const t of rows) for (let i = 0; i <= N; i++) { const v = skin(i % N / N * Math.PI * 2, t); pos.push(v.x, v.y, v.z); }
      const idx: number[] = []; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g0.setIndex(idx); const g = metreUV(paint(g0, L.stoneWarm)), P = g.getAttribute('position'), K = g.getAttribute('color');
      for (let i = 0; i < P.count; i += 3) { const y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, t = (top.y - y) / Rk.depth, band = vnoise(y * 3.1, Rk.seed) * .3; cc.copy(pale).lerp(dark, Math.min(1, t * .95 + band)).multiplyScalar(.92 + rr() * .16); for (let k = 0; k < 3; k++) K.setXYZ(i + k, cc.r, cc.g, cc.b); }
      stone.push(g); }
    { const N = 26, rows = 6, hump = R * .12, pos: number[] = [], idx: number[] = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= N; i++) { const u = j / rows, a = i % N / N * Math.PI * 2, d = (wide(a, 0) + .05) * u; pos.push(top.x + Math.cos(a) * d, top.y + .02 + hump * (1 - u * u) * (.75 + vnoise(Math.cos(a) * d + 9, Math.sin(a) * d) * .5), top.z + Math.sin(a) * d); }
      for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g0.setIndex(idx); g0.computeVertexNormals(); const g = paint(g0, L.moss), P = g.getAttribute('position'), K = g.getAttribute('color'), m0 = new T.Color(L.moss), m1 = new T.Color(L.leaf[1] ?? L.leaf[0]);
      for (let i = 0; i < P.count; i++) { cc.copy(m0).lerp(m1, vnoise(P.getX(i) * 1.6, P.getZ(i) * 1.6) * .75); K.setXYZ(i, cc.r, cc.g, cc.b); } stone.push(g); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rr() * .5, end = .35 + rr() * .5, pts: T.Vector3[] = []; for (let k = 0; k <= 5; k++) pts.push(skin(a + Math.sin(k * 1.4 + i) * .1, k / 5 * end, .03)); stone.push(tube(pts, .035 + rr() * .035, L.bark, 5, .8)); }
    for (let i = 0; i < 34 * lowK; i++) { const a = i / (34 * lowK) * Math.PI * 2 + rr() * .2, foot = skin(a, 0, -.06).add(new T.Vector3(0, .06, 0)), long = .35 + rr() * .55;
      for (let k = 0; k < 6; k++) { const b = a + (rr() - .5) * 1.5; leaf.push(blade(foot, new T.Vector3(Math.cos(b), .25 - rr() * .5, Math.sin(b)).normalize(), long * (.6 + rr() * .6), .1, 1.1, leafHex(), rr)); }
      if (rr() < .5) blossom(leaf, foot.clone().add(new T.Vector3(Math.cos(a) * .2, .04, Math.sin(a) * .2)), .09, L.flower, 4, rr); }
    for (let i = 0; i < 46 * lowK; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * R * .82; leaf.push(blade(top.clone().add(new T.Vector3(Math.cos(a) * d, R * .1 * (1 - d * d / (R * R)), Math.sin(a) * d)), new T.Vector3((rr() - .5) * .7, 1, (rr() - .5) * .7).normalize(), .22 + rr() * .3, .05, .35, leafHex(), rr)); }
    if (Rk.tree) { const h = Rk.tree, on = (x: number, y: number, z: number) => top.clone().add(new T.Vector3(x * h, y * h, z * h)), fork = on(-.02, .5, .05);
      stone.push(tube([on(0, 0, 0), on(.09, .24, .03), fork], h * .055, L.bark, 7, .3));
      for (const [x, y, z, r] of [[-.34, .8, .12, .27], [.32, .78, -.1, .26], [.02, 1.02, .02, .3], [.06, .8, .34, .22], [-.08, .84, -.32, .22]] as const) { const c = on(x, y, z);
        stone.push(tube([fork, fork.clone().lerp(c, .5).add(new T.Vector3(0, -.03 * h, 0)), c], h * .026, L.bark, 5, .5));
        leaf.push(paint(at(new T.IcosahedronGeometry(r * h * .86, 1), c, 0, [1, .72, 1]), L.flower[L.flower.length - 1]));
        const n = Math.round(130 * lowK); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, w = Math.sqrt(1 - v * v), a = i * 2.39996, o = new T.Vector3(Math.cos(a) * w, v * .72, Math.sin(a) * w);
          leaf.push(blade(c.clone().addScaledVector(o, r * h * .78), o.clone().add(new T.Vector3((rr() - .5) * 1.5, -.25, (rr() - .5) * 1.5)).normalize(), r * h * (.3 + rr() * .16), r * h * .13, .45, L.flower[Math.floor(rr() * Math.min(2, L.flower.length))], rr)); } } }
  }

  // the ring gate: a faceted ring of stone on a plinth, blossom on one shoulder, closed (a dim film turning slowly inside)
  if (spec.gate) {
    const G = spec.gate, rr = rng(5), c = new T.Vector3(G.at[0], G.at[1] + G.radius * 1.12, G.at[2]);
    const ring = new T.TorusGeometry(G.radius, G.radius * .16, 5, 14); stone.push(metreUV(paint(at(ring, c, G.yaw, [1, 1, 1.4]), L.stone, .05, rr)));
    stone.push(metreUV(paint(at(new T.BoxGeometry(G.radius * 1.6, .35, G.radius * .7), [G.at[0], G.at[1] + .17, G.at[2]], G.yaw), L.stoneWarm)));
    const cy = Math.cos(G.yaw), sy = Math.sin(G.yaw);
    for (let i = 0; i < 14 * lowK; i++) { const a = .3 + rr() * 1.1, p = c.clone().add(new T.Vector3(Math.cos(a) * G.radius * cy, Math.sin(a) * G.radius, -Math.cos(a) * G.radius * sy)); blossom(leaf, p, G.radius * .08, L.flower, 3, rr); }
    for (let i = 0; i < 10; i++) { const a = rr() * Math.PI * 2, base = new T.Vector3(G.at[0] + Math.cos(a) * G.radius * .7, G.at[1], G.at[2] + Math.sin(a) * G.radius * .7); leaf.push(blade(base, new T.Vector3(0, 1, 0), G.radius * .25, .06, .3, L.leaf[0], rr)); }
    const film = new T.Mesh(new T.CircleGeometry(G.radius * .92, 32), filmMaterial(L, clock)); film.position.copy(c); film.rotation.y = G.yaw; film.name = 'garden-gate-film'; film.renderOrder = 4; add(film);
  }

  // lift envelopes: soft domes, seen through, with gold ribs, each with a thread down to what it holds; one draw for all
  if (spec.envelopes?.length) {
    const E = spec.envelopes, g = new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * .58);
    { const P = g.getAttribute('position'); for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setY(i, y - .25 + .15 * Math.max(0, .4 - y)); } g.computeVertexNormals(); }
    const im = new T.InstancedMesh(g, envelopeMaterial(L, clock), E.length); im.frustumCulled = false; im.name = 'garden-envelopes'; im.renderOrder = 5;
    const base = E.map(e => new T.Matrix4().compose(new T.Vector3(...e.at), new T.Quaternion(), new T.Vector3(e.r, e.h, e.r)));
    base.forEach((m, i) => im.setMatrixAt(i, m)); add(im);
    const lines: number[] = []; for (const e of E) if (e.tether) for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; lines.push(e.at[0] + Math.cos(a) * e.r * .8, e.at[1] - e.h * .2, e.at[2] + Math.sin(a) * e.r * .8, ...e.tether); }
    if (lines.length) { const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lines, 3)); const ls = new T.LineSegments(lg, new T.LineBasicMaterial({ color: L.rib, transparent: true, opacity: .55 })); ls.frustumCulled = false; group.add(ls); draws++; }
    const m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
    ticks.push(() => { for (let i = 0; i < E.length; i++) { base[i].decompose(p, q, s); const b = 1 + .025 * Math.sin(clock.value * .6 + i * 1.7); p.y += .25 * Math.sin(clock.value * .35 + i); m4.compose(p, q, s.set(s.x * b, s.y / b, s.z * b)); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; });
  }

  // wild ridges: forested slopes and pale rock crests far off, one painted mesh
  const ridgeGeo: T.BufferGeometry[] = [];
  for (const Rd of spec.ridges ?? []) {
    const nx = spec.low ? 24 : 48, nz = spec.low ? 8 : 14, g = new T.PlaneGeometry(Rd.width, Rd.depth, nx, nz); g.rotateX(-Math.PI / 2);
    const P = g.getAttribute('position'), col = new Float32Array(P.count * 3), c0 = new T.Color(Rd ? spec.look.ridge.low : '#000'), c1 = new T.Color(spec.look.ridge.mid), c2 = new T.Color(spec.look.ridge.high), cr = new T.Color(spec.look.ridge.rock), cc = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), fz = .5 - z / Rd.depth;   // 0 at the near edge, 1 far
      const ridge = 1 - Math.abs(vnoise(x * .012 + Rd.seed, z * .02) * 2 - 1), h = Rd.height * (Math.pow(ridge, 1.6) * .75 + vnoise(x * .04, z * .05 + Rd.seed) * .25) * Math.sin(Math.min(1, fz * 1.2) * Math.PI * .9 + .15);
      P.setY(i, h); const k = h / Rd.height; cc.copy(c0).lerp(c1, Math.min(1, k * 1.6)).lerp(c2, Math.max(0, k - .55) * 1.4); if (k > .78) cc.lerp(cr, (k - .78) * 3);
      cc.toArray(col, i * 3); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); at(g, Rd.at, Rd.yaw); ridgeGeo.push(g.toNonIndexed());
  }

  // gather the still pieces: one draw per material
  const stoneMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });   // (swept and bent pieces are lit from whichever side is seen)
  if (spec.stoneMap) { const t = new T.TextureLoader().load(spec.stoneMap); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.repeat.setScalar(1 / (spec.stoneMetres ?? 1)); stoneMat.map = t; }
  stoneMat.name = 'garden-stone';
  const leafMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); leafMat.name = 'garden-leaf';
  const lightMat = new T.MeshBasicMaterial({ color: new T.Color(L.light).multiplyScalar(1.4), toneMapped: false }); lightMat.name = 'garden-light';
  const gather = (gs: T.BufferGeometry[], m: T.Material, name: string, shadow = true) => { if (!gs.length) return null; const g = mergeGeometries(gs, false); gs.forEach(x => x.dispose()); if (!g) return null; g.computeBoundingSphere();
    const mesh = new T.Mesh(g, m); mesh.name = name; mesh.castShadow = shadow; mesh.receiveShadow = true; add(mesh); return mesh; };
  gather(stone, stoneMat, 'garden-stone'); gather(leaf, leafMat, 'garden-leaf'); gather(light, lightMat, 'garden-light', false);
  const archMats = [stoneMat.clone(), leafMat.clone()]; archMats.forEach((m, i) => { m.name = ['garden-arch', 'garden-arch-leaf'][i]; }); gather(archStone, archMats[0], 'garden-arch'); gather(archLeaf, archMats[1], 'garden-arch-leaf');   // (task CM2)
  if (ridgeGeo.length) { const g = mergeGeometries(ridgeGeo, false)!; const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); m.name = 'garden-ridges'; m.receiveShadow = false; add(m); }

  return {
    group, cameraSolids, footprints, stats: { get draws() { return draws; }, get tris() { return Math.round(tris); } } as { draws: number; tris: number },
    fadeable: [stoneMat, leafMat], passUnder: archMats /* (task CM2) */, waters,
    tick(dt, screen) { clock.value += dt; for (const f of ticks) f(dt); const mu = (group.userData as any).mist; if (mu && screen) mu.uScale.value = screen.heightPx / (2 * Math.tan(screen.fovDeg * Math.PI / 360)); },
  };
}
