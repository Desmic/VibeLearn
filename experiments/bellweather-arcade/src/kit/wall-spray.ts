import * as T from 'three';
import { buildMist, waterLight } from './water';
import type { LakeWall } from './lake-wall';

// Spray at a lake wall's foot (task WT1): where the great sheet of water rises out of the lake, a band of white mist billows
// up along the waterline and catches a rainbow when the sun is behind the viewer. Built on the game's own mist (kit/water.ts
// buildMist and puff: soft drops that rise and thin, lit from the sun's side, the rainbow in every drop), as a mist of its
// own (it does not take the falls' billows), puffed at intervals along the foot. Static after build: one draw, no per-frame
// work but its view size. Game-agnostic: the game says where along the wall, how often and how big (WallSprayOpts).
// (three.quarks was looked at for this and not used: its package needs `quarks.core`, a second package not on disk.)
// (task WT2) spray, not cloud: the mist low and drifting along the foot in many small overlapping puffs (no row of billows),
// and fine droplets thrown up from where the sheets land, falling back in arcs (one more draw: each droplet's flight is worked
// out in its vertex shader from its launch, so nothing is done per frame on the main thread), lit by the sun, brightest
// with the sun behind them.

export interface WallSprayOpts {
  /** the level of the water the wall rises out of (world y): the spray stands where the sheet crosses it */
  waterY: number;
  /** metres along the wall from its middle: from, to, and a puff every `every` m */
  from: number; to: number; every: number;
  /** how far in front of the sheet (toward the viewer, m) the puffs stand */
  front?: number;
  /** each puff: its radius (m), its drops, the drops' size and how high they rise (water.ts puff) */
  radius: number; drops: number; size: number; rise: number;
  /** the mist's strength and its rainbow (water.ts buildMist) */
  strength?: number; bow?: number;
  /** (WT2) the mist drifts along the wall at this speed (m/s; 0 still) */
  drift?: number;
  /** (WT2) droplets thrown up and falling in arcs: how many a metre along, their size (m), launch speeds up and out toward
   *  the viewer (m/s), how far (m) along the foot they spread from where they rise, and how bright */
  droplets?: { perMetre: number; size: [number, number]; up: [number, number]; out: [number, number]; spread: number; bright: number };
}

/** add-ons a game hangs on every lake wall as it is built (kit/lake-wall.ts runs them, one hook) */
export const lakeWallAddOns: ((wall: LakeWall) => void)[] = [];
export function runLakeWallAddOns(wall: LakeWall) { for (const f of lakeWallAddOns) f(wall); }

const DROP_VERT = /* glsl */`
  attribute vec4 aD; attribute float aSide;   // up speed, out speed, phase, size; speed along
  uniform float uTime, uScale, uG; uniform vec3 uOut, uAlong; uniform vec3 uSunDir;
  varying float vA; varying float vBack;
  void main() {
    float life = 2. * aD.x / uG * 1.08, tn = fract(uTime / life + aD.z), t = tn * life;
    vec3 p = position + uOut * aD.y * t + uAlong * aSide * t + vec3(0., aD.x * t - .5 * uG * t * t, 0.);
    vA = smoothstep(0., .06, tn) * (1. - smoothstep(.72, 1., tn));
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    float ps = aD.w * uScale / max(-mv.z, .1);
    // smaller than a pixel and a half: drawn at that and fainter (no flicker)
    vA *= clamp(ps / 1.5, 0., 1.); gl_PointSize = max(ps, 1.5);
    vBack = pow(max(dot(normalize((modelMatrix * vec4(p, 1.)).xyz - cameraPosition), normalize(uSunDir)), 0.), 4.) * step(0., uSunDir.y);
    gl_Position = projectionMatrix * mv;
  }`;
const DROP_FRAG = /* glsl */`
  uniform vec3 uSunCol, uSky; uniform float uBright;
  varying float vA; varying float vBack;
  void main() {
    vec2 q = gl_PointCoord - .5; float d = length(q); if (d > .5) discard;
    float a = smoothstep(.5, .15, d) * vA * uBright;
    vec3 col = mix(uSky * .35 + .55, uSunCol * 1.1 + .2, .65) + uSunCol * vBack * .9;
    gl_FragColor = vec4(col, min(1., a * (1. + vBack)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function buildWallSpray(wall: LakeWall, o: WallSprayOpts) {
  const W = wall.opts, n = Math.max(1, Math.floor((o.to - o.from) / o.every) + 1);
  const mist = buildMist(wall.root, { max: n * o.drops, strength: o.strength ?? .32, bow: o.bow ?? 1, falls: false });
  mist.points.name = 'lake-wall-spray';
  // where the bend crosses the water: foot.y + R (1 - cos th) = waterY
  const th = Math.acos(Math.min(1, Math.max(-1, 1 - (o.waterY - W.foot[1]) / W.radius))), v = th / W.sweep;
  const toward = new T.Vector3(W.toward[0], 0, W.toward[1]).normalize(), along = new T.Vector3(toward.z, 0, -toward.x), p = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const m = o.from + i * o.every + (Math.random() - .5) * o.every * .5;
    wall.at(.5 + m / W.width, v, 0, p).addScaledVector(toward, -(o.front ?? 0)); p.y = o.waterY;
    mist.puff(p, o.radius * (.7 + Math.random() * .6), o.drops, o.size, o.rise);
  }
  if (o.drift) { const u = (mist.points.material as T.ShaderMaterial).uniforms.uDrift; if (u) (u.value as T.Vector3).copy(along).multiplyScalar(o.drift); }
  // its view size each draw (the game's own mist is told in the main loop; this one tells itself)
  const size = new T.Vector2(), before = mist.points.onBeforeRender;
  mist.points.onBeforeRender = (r, s, cam, g, mat, grp) => { r.getDrawingBufferSize(size); mist.view(size.y, (cam as T.PerspectiveCamera).fov ?? 50, size.x); before.call(mist.points, r, s, cam, g, mat, grp); };

  // (WT2) the droplets: launched from the foot line just in front of the sheet, up and out, falling back under gravity
  const D = o.droplets;
  let drops: T.Points | null = null;
  if (D && D.perMetre > 0) {
    const N = Math.round((o.to - o.from) * D.perMetre), pos = new Float32Array(N * 3), prm = new Float32Array(N * 4), side = new Float32Array(N);
    const r = (a: [number, number]) => a[0] + Math.random() * (a[1] - a[0]);
    for (let i = 0; i < N; i++) {
      // thicker in clumps where the heavier sheets land: two of every three take a spot near a clump's middle
      const m0 = o.from + Math.random() * (o.to - o.from), clump = Math.round(m0 / 23) * 23, m = Math.random() < .66 ? clump + (Math.random() - .5) * 12 : m0;
      wall.at(.5 + m / W.width, v, 0, p).addScaledVector(toward, -(o.front ?? 0) * Math.random()); p.y = o.waterY - .3;
      pos.set([p.x, p.y, p.z], i * 3);
      prm.set([r(D.up), r(D.out), Math.random(), r(D.size)], i * 4);
      side[i] = (Math.random() - .5) * 2 * D.spread / 1.5;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aD', new T.BufferAttribute(prm, 4)); g.setAttribute('aSide', new T.BufferAttribute(side, 1));
    const U = { uTime: waterLight.uTime, uScale: { value: 400 }, uG: { value: 9.8 }, uOut: { value: toward.clone().negate() }, uAlong: { value: along.clone() },
      uSunDir: waterLight.uSunDir, uSunCol: waterLight.uSunCol, uSky: waterLight.uSky, uBright: { value: D.bright } };
    const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: DROP_VERT, fragmentShader: DROP_FRAG, transparent: true, depthWrite: false });
    drops = new T.Points(g, mat); drops.name = 'lake-wall-droplets'; drops.frustumCulled = false; drops.renderOrder = 7;
    drops.onBeforeRender = (rr, _s, cam) => { rr.getDrawingBufferSize(size); U.uScale.value = size.y / (2 * Math.tan(((cam as T.PerspectiveCamera).fov ?? 50) * Math.PI / 360)); };
    wall.root.add(drops);
  }
  return { mist, drops };
}
