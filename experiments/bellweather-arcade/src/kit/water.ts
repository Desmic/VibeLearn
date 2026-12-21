import * as T from 'three';

// Water as a wonder: springs that brim over the edge of a floating isle and fall away into the cloud sea,
// painterly waterfalls (two-tone body, fast streaks of light, foam at the lip and the edges, dissolving
// into mist as they fall), mist that billows where the water meets the clouds and catches a rainbow
// when the sun is behind you, and still pools with ripples, a sky sheen and the sun's glint.
// Techniques after "How we made the waterfall in Season" (realtimevfx: world-aligned layered scrolling
// noise, accelerating UVs, separate foam and highlight layers, painterly two-tone colour from the time
// of day) and the Unity nature shaders talk (two noise scales scrolling at different speeds, ripples).
// One clock and one light for all water (tickWater). Game-agnostic: games give the shapes and places.

const L = {
  uTime: { value: 0 }, uSunDir: { value: new T.Vector3(.4, .6, .3).normalize() }, uSunCol: { value: new T.Color('#fff1d8') },
  uSky: { value: new T.Color('#9fc4ef') }, uShade: { value: new T.Color('#7a86c8') },
  uProjInv: { value: new T.Matrix4() }, uCamWorld: { value: new T.Matrix4() },
};
/** the time and the light (a SkyMood state fits: sunDir, sunColor, hemiSky, shade colour) */
export function tickWater(t: number, light?: { sunDir: T.Vector3; sunColor: T.Color; sunIntensity?: number; hemiSky: T.Color; shade?: T.Color }) {
  L.uTime.value = t;
  if (light) { L.uSunDir.value.copy(light.sunDir).normalize(); L.uSunCol.value.copy(light.sunColor).multiplyScalar(Math.max(0, light.sunIntensity ?? 3.7) / 3.7); L.uSky.value.copy(light.hemiSky); if (light.shade) L.uShade.value.copy(light.shade); }
}

// Shared references keep the sky lake and the smaller pools in the same light.
export const waterLight = {uSunDir:L.uSunDir, uSunCol:L.uSunCol, uSky:L.uSky, uShade:L.uShade, uTime:L.uTime};

const NOISE = /* glsl */`
  float wH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float wN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(wH(i), wH(i + vec2(1, 0)), f.x), mix(wH(i + vec2(0, 1)), wH(i + vec2(1, 1)), f.x), f.y); }
`;

export interface WaterLook { deep?: string; shallow?: string; foam?: string; glow?: number }

// --- falls ------------------------------------------------------------------------------------------
const fallVert = /* glsl */`
  #include <common>
  #include <fog_pars_vertex>
  attribute float aSide; attribute float aAlong;
  varying float vSide, vAlong; varying vec3 vPosW, vNW;
  void main() {
    vSide = aSide; vAlong = aAlong;
    vec4 w = modelMatrix * vec4(position, 1.); vPosW = w.xyz; vNW = normalize(mat3(modelMatrix) * normal);
    vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const fallFrag = /* glsl */`
  #include <common>
  #include <fog_pars_fragment>
  uniform float uTime, uLen, uHalfW, uSeed, uFadeFrom, uGlow, uLip; uniform vec3 uSunDir, uSunCol, uSky, uShade, uDeep, uShallow, uFoam;
  varying float vSide, vAlong; varying vec3 vPosW, vNW;
  ${NOISE}
  void main() {
    float x = vSide * uHalfW, y = vAlong, yn = clamp(y / uLen, 0., 1.);
    // the water speeds up as it falls: the pattern stretches down the length
    float ya = pow(yn, .72) * uLen;
    float n1 = wN(vec2(x * 2.6 + uSeed, ya * .45 - uTime * 2.));
    float n2 = wN(vec2(x * 7.5 + uSeed * 2.3, ya * 1.5 - uTime * 4.2));
    float n3 = wN(vec2(x * 16. + uSeed, ya * 3.6 - uTime * 7.));
    float streak = n1 * .55 + n2 * .3 + n3 * .15;
    vec3 N = normalize(vNW); if (!gl_FrontFacing) N = -N;
    float lit = smoothstep(-.15, .35, dot(N, uSunDir));
    vec3 body = mix(uDeep, mix(uShallow, vec3(1.), .55), smoothstep(.25, .7, streak));
    vec3 col = body * mix(uShade * 1.1 + .25, uSunCol * .9 + .15, lit) + uSky * .12;
    // bright streaks: light running down the fall
    float hl = smoothstep(.6, .78, streak);
    col = mix(col, uSunCol * 1.25 + .1, hl * mix(.35, .75, lit));
    // foam: the lip, the edges, the churn
    float edge = abs(vSide);
    float foam = max(smoothstep(.62, .98, edge + (n2 - .5) * .45), 1. - smoothstep(.1, 1.4, abs(y - uLip) + (n3 - .5) * .6));
    // before the lip it is a calm channel: less foam, less churn
    foam *= mix(.35, 1., smoothstep(uLip - .8, uLip, y));
    foam = max(foam, smoothstep(.82, .95, n2 * .6 + n3 * .4) * .7);
    col = mix(col, mix(uShade * 1.3 + .3, vec3(1.02, 1.01, .98) * (uSunCol * .35 + .7), lit), foam);
    // the sun shining through
    float back = pow(max(dot(normalize(vPosW - cameraPosition), uSunDir), 0.), 4.);
    col += uSunCol * back * .45 * (1. - foam * .5);
    col += uShallow * uGlow * (.4 + .6 * streak);
    float a = mix(.5, .97, max(max(hl, foam), smoothstep(.3, .7, streak) * .6));
    a *= 1. - smoothstep(.86, 1.02, edge + (n1 - .5) * .35);
    a *= 1. - smoothstep(uFadeFrom, uLen, y + (n1 - .5) * uLen * .12);
    if (a < .01) discard;
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

/** a waterfall material: `len` metres long, `width` across; fades out from `fadeFrom` metres down */
export function fallMaterial(len: number, width: number, look: WaterLook = {}, fadeFrom = len * .6, lip = 0) {
  return new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...L, uLen: { value: len }, uHalfW: { value: width / 2 }, uSeed: { value: Math.random() * 50 }, uFadeFrom: { value: fadeFrom }, uLip: { value: lip },
      uDeep: { value: new T.Color(look.deep ?? '#4f93bd') }, uShallow: { value: new T.Color(look.shallow ?? '#bfeef0') }, uFoam: { value: new T.Color(look.foam ?? '#ffffff') }, uGlow: { value: look.glow ?? 0 } },
    vertexShader: fallVert, fragmentShader: fallFrag, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true,
  });
}

/** a ribbon along a path of points (any shape: a channel over the ground, a lip, a fall); `widths` per point */
export function ribbon(pts: T.Vector3[], widths: number[] | number) {
  const n = pts.length, pos: number[] = [], side: number[] = [], along: number[] = [], idx: number[] = [];
  let s = 0; const up = new T.Vector3(0, 1, 0), t = new T.Vector3(), sv = new T.Vector3(), flat = new T.Vector3();
  for (let i = 0; i < n; i++) {
    if (i) s += pts[i].distanceTo(pts[i - 1]);
    t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]);
    flat.set(t.x, 0, t.z); if (flat.lengthSq() < 1e-6) flat.set(1, 0, 0);
    sv.crossVectors(up, flat).normalize();
    const w = (Array.isArray(widths) ? widths[i] : widths) / 2;
    // a little bulge across the fall: the middle bows out (water is thicker there)
    for (const k of [-1, -.5, 0, .5, 1]) {
      const bow = (1 - k * k) * w * .12; const nrm = new T.Vector3().crossVectors(sv, t).normalize();
      pos.push(pts[i].x + sv.x * w * k - nrm.x * bow, pts[i].y + sv.y * w * k - nrm.y * bow, pts[i].z + sv.z * w * k - nrm.z * bow);
      side.push(k); along.push(s);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 1, c = a + 5, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aSide', new T.Float32BufferAttribute(side, 1)); g.setAttribute('aAlong', new T.Float32BufferAttribute(along, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return { geometry: g, length: s };
}

/** the path water takes when it brims over a lip at `from`, heading `dir` (horizontal), falling `drop` metres */
export function fallPath(from: T.Vector3, dir: T.Vector3, drop: number, speed = 1.6, steps = 48) {
  const d = new T.Vector3(dir.x, 0, dir.z).normalize(), out: T.Vector3[] = [], g = 9.8;
  const tEnd = Math.sqrt(2 * drop / g);
  for (let i = 0; i <= steps; i++) { const tt = tEnd * Math.pow(i / steps, 1.4); out.push(from.clone().addScaledVector(d, speed * tt).add(new T.Vector3(0, -.5 * g * tt * tt, 0))); }
  return out;
}

// where falls end, for whoever adds mist there (falls are built lazily, island by island)
const fallEnds: { at: T.Vector3; r: number }[] = [], fallSinks: ((at: T.Vector3, r: number) => void)[] = [];
/** a fall ends here (world space; r: how wide its spray spreads) */
export function registerFallEnd(at: T.Vector3, r: number) { fallEnds.push({ at, r }); for (const f of fallSinks) f(at, r); }

// --- mist and the rainbow --------------------------------------------------------------------------
const mistVert = /* glsl */`
  attribute vec4 aP; uniform float uTime, uScale; uniform vec3 uDrift; varying float vA; varying vec3 vC;
  void main() {
    float life = fract(uTime * aP.w + aP.z);
    vec3 p = position + vec3(sin(aP.z * 40. + uTime * .3), life * 3.5, cos(aP.z * 31. + uTime * .27)) * aP.y * .35;
    // (WT2) a mist that drifts: carried along over its life (0: it billows in place)
    p += uDrift * (life - .5) / aP.w;
    vA = sin(life * 3.14159) * .9; vC = p;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_PointSize = aP.x * (1. + life * .8) * uScale / max(-mv.z, .1);
    gl_Position = projectionMatrix * mv;
  }`;
const mistFrag = /* glsl */`
  uniform vec3 uSunDir, uSunCol, uSky, uShade; uniform float uK, uBow; uniform mat4 uProjInv, uCamWorld; uniform vec2 uRes;
  varying float vA; varying vec3 vC;
  vec3 spectrum(float h) { return clamp(vec3(abs(h * 6. - 3.) - 1., 2. - abs(h * 6. - 2.), 2. - abs(h * 6. - 4.)), 0., 1.); }
  void main() {
    vec2 q = gl_PointCoord - .5; float d = length(q); if (d > .5) discard;
    float a = smoothstep(.5, .05, d); a *= a * vA * uK;
    // lit from the sun's side, cool in its own shade
    vec3 col = mix(uShade * .9 + uSky * .3, uSunCol * 1.05 + .1, .55 + .45 * q.y * -1.);
    // the rainbow: a circle 40–42° round the point opposite the sun, in every drop of the mist
    vec4 v = uProjInv * vec4(gl_FragCoord.xy / uRes * 2. - 1., 1., 1.); vec3 rd = normalize((uCamWorld * vec4(v.xyz / v.w, 0.)).xyz);
    float ang = acos(clamp(dot(rd, -normalize(uSunDir)), -1., 1.));
    float h = (ang - .698) / .035;                       // 0 at 40°, 1 at 42°
    float bow = smoothstep(-.15, .1, h) * smoothstep(1.15, .9, h) * step(.0, uSunDir.y);
    col += spectrum(1. - clamp(h, 0., 1.)) * bow * uBow * 2.4;
    a = min(1., a * (1. + bow * uBow * .8));
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export interface Mist { points: T.Points; puff(at: T.Vector3, r: number, n: number, size?: number, rise?: number): void; view(heightPx: number, fovDeg: number, w: number): void }

/** one pool of mist for a whole world: puff() adds a billowing cloud of drops somewhere (static after build) */
export function buildMist(scene: T.Object3D, o: { max?: number; strength?: number; bow?: number; falls?: boolean } = {}): Mist {
  const N = o.max ?? 2400, pos = new Float32Array(N * 3), prm = new Float32Array(N * 4); let n = 0;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aP', new T.BufferAttribute(prm, 4)); g.setDrawRange(0, 0);
  const U = { ...L, uScale: { value: 400 }, uK: { value: o.strength ?? .3 }, uBow: { value: o.bow ?? 1 }, uRes: { value: new T.Vector2(1, 1) }, uDrift: { value: new T.Vector3() } };
  const m = new T.ShaderMaterial({ uniforms: U, vertexShader: mistVert, fragmentShader: mistFrag, transparent: true, depthWrite: false });
  const points = new T.Points(g, m); points.frustumCulled = false; points.name = 'water-mist'; points.renderOrder = 7; scene.add(points);
  points.onBeforeRender = (r, _s, cam) => {
    L.uProjInv.value.copy((cam as T.PerspectiveCamera).projectionMatrixInverse); L.uCamWorld.value.copy(cam.matrixWorld);
    // the pixel grid this draw lands on (the screen, or a post target)
    const rt = r.getRenderTarget(); if (rt) U.uRes.value.set(rt.width, rt.height); else r.getDrawingBufferSize(U.uRes.value);
  };
  const api: Mist = {
    points,
    puff(at, r, count, size = 6, rise = 1) {
      for (let i = 0; i < count && n < N; i++, n++) {
        const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * r;
        pos.set([at.x + Math.cos(a) * rr, at.y + (Math.random() - .3) * r * .3, at.z + Math.sin(a) * rr], n * 3);
        prm.set([size * (.6 + Math.random() * .8), rise * (1 + Math.random()), Math.random(), .02 + Math.random() * .05], n * 4);
      }
      g.attributes.position.needsUpdate = true; (g.attributes.aP as T.BufferAttribute).needsUpdate = true; g.setDrawRange(0, n);
    },
    view(h, fov, w) { U.uScale.value = h / (2 * Math.tan(fov * Math.PI / 360)); U.uRes.value.set(w, h); },
  };
  // every fall gets a billow of mist where it ends, and a little spray
  const atEnd = (at: T.Vector3, r: number) => { const rr = Math.min(r, 14); api.puff(at, rr, Math.round(Math.min(160, 24 + rr * 9)), Math.min(9, Math.max(1.6, rr * .9)), 1); };
  // (task WT1) `falls: false`: a mist of its own (spray somewhere), not given the falls' billows
  if (o.falls !== false) { fallEnds.forEach(f => atEnd(f.at, f.r)); fallSinks.push(atEnd); }
  return api;
}

// --- still water ---------------------------------------------------------------------------------
const poolFrag = /* glsl */`
  #include <common>
  #include <fog_pars_fragment>
  uniform float uTime, uR, uGlow; uniform vec3 uSunDir, uSunCol, uSky, uShade, uDeep, uShallow, uFoam; varying vec3 vPosW, vL;
  ${NOISE}
  void main() {
    float r = length(vL.xz) / uR;
    vec2 p = vL.xz;
    // ripples: two noise fields drifting apart give the surface its slope
    float e = .08;
    float h0 = wN(p * 2.2 + uTime * .35) + .5 * wN(p * 5.3 - uTime * .6);
    float hx = wN((p + vec2(e, 0.)) * 2.2 + uTime * .35) + .5 * wN((p + vec2(e, 0.)) * 5.3 - uTime * .6);
    float hz = wN((p + vec2(0., e)) * 2.2 + uTime * .35) + .5 * wN((p + vec2(0., e)) * 5.3 - uTime * .6);
    vec3 N = normalize(vec3(h0 - hx, e * 6., h0 - hz));
    vec3 V = normalize(cameraPosition - vPosW);
    float fres = .0204 + .9796 * pow(1. - clamp(dot(N, V), 0., 1.), 5.);
    vec3 col = mix(uDeep, uShallow, smoothstep(.2, 1., r));
    col = mix(col, uSky * 1.05 + .04, fres);
    vec3 H = normalize(uSunDir + V); col += uSunCol * pow(max(dot(N, H), 0.), 220.) * 3.;
    col += uShallow * uGlow * (.5 + .5 * wN(p * 3. + uTime * .2));
    // a ring of foam where the water laps the stones
    col = mix(col, uFoam * (uSunCol * .3 + .75), smoothstep(.9, 1., r + (wN(p * 8. + uTime) - .5) * .08) * .45);
    gl_FragColor = vec4(col, mix(.82, .95, fres));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;
const poolVert = /* glsl */`
  #include <common>
  #include <fog_pars_vertex>
  varying vec3 vPosW, vL;
  void main() { vL = position; vec4 w = modelMatrix * vec4(position, 1.); vPosW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;

/** a still pool, a disc of radius `r` (lies in its parent's x/z plane) */
export function pool(r: number, look: WaterLook = {}) {
  const g = new T.CircleGeometry(r, 48); g.rotateX(-Math.PI / 2);
  const m = new T.ShaderMaterial({ uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...L, uR: { value: r }, uDeep: { value: new T.Color(look.deep ?? '#173c5c') }, uShallow: { value: new T.Color(look.shallow ?? '#4fa3aa') }, uFoam: { value: new T.Color(look.foam ?? '#ffffff') }, uGlow: { value: look.glow ?? 0 } },
    vertexShader: poolVert, fragmentShader: poolFrag, transparent: true, depthWrite: false, fog: true });
  const mesh = new T.Mesh(g, m); mesh.name = 'water-pool'; mesh.renderOrder = 3; return mesh;
}
