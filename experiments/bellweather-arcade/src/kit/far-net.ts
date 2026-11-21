import * as T from 'three';
import { mulberry32 } from '../vendor/rng';

// A vast neural net standing on the horizon: layers of nodes stacked into a tower, links between
// neighbouring layers, and activations that climb it in slow waves. Seen from far off it reads as a
// lattice silhouette against the sky (normal blending, so it shows in daylight) lit by moving light
// (additive). All of the motion is in the shaders: per frame it costs one uniform, so the device's
// budget only decides how many nodes and links there are.
// Game-agnostic: the game gives where it stands, its size, its colours, and how dense it is.

export interface FarNetOpts {
  at: T.Vector3;            // the foot of the axis (may be below the clouds)
  height: number;
  /** radius of a layer at height fraction f (0 at the foot, 1 at the top) */
  radius?: (f: number) => number;
  layers?: number; perLayer?: number; links?: number;
  seed?: number;
  lattice?: string; glow?: string; spark?: string;
  /** how strongly the haze softens it (0 none … 1 nearly gone) */
  haze?: number; hazeColor?: string;
  /** node size in world units */
  size?: number;
  /** a soft glow over the crown and a faint light up the axis (0 for none) */
  crown?: number;
  /** how it holds up far off in bright haze (task K): its links drawn as ribbons at least a few pixels wide (they keep the
   *  net's silhouette and survive a painted, smoothing filter), aerial haze that thickens toward the foot (it stands in
   *  the cloud sea) and on its far side, a rim where the sun is behind it, light climbing along the links with the
   *  activations, and a faint veil over the whole tower (a lathe) so it has mass against the haze. The cost does not
   *  scale beyond the links the tier already has. Omit to draw the links as hair-thin lines. */
  skin?: FarNetSkin;
}
export interface FarNetSkin {
  /** a link's width in world units, the least width on screen (pixels at a 900 px tall view; scales with the view),
   *  and its opacity */
  width?: number; minPx?: number; alpha?: number;
  /** the veil (opacity, 0 none), how much the foot sinks into the haze (0 … 1) */
  fill?: number; foot?: number;
  /** the rim of light where the sun stands behind it (0 none), how bright light runs along the links */
  rim?: number; pulse?: number;
  /** veil lathe resolution: around, up */
  segments?: [number, number];
}

const vert = /* glsl */`
  attribute float layer; attribute float seed;
  uniform float uTime, uSize, uLayers, uSurge, uScale, uAdd;
  varying float vLit; varying float vSeed;
  float wave(float l, float t, float speed, float width) {
    float d = abs(fract(t * speed - l / uLayers) - .5) * 2.;   // a front climbing the tower
    return 1. - smoothstep(0., width, d);
  }
  void main() {
    float l = layer;
    float lit = wave(l, uTime + seed * .37, .055, .16) * .8 + wave(l, uTime * 1.3 + 7.1, .033, .1) * .5;
    lit += uSurge * smoothstep(.0, .2, 1. - abs(uSurge * uLayers * 1.2 - l) / 3.);   // a surge, foot to crown
    lit *= .55 + .45 * step(.62, fract(seed * 13.7));                                  // not every node fires
    vLit = lit; vSeed = seed;
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_PointSize = max(1.5, uSize * (uAdd > .5 ? 1. + lit * .9 : .8) * uScale / -mv.z);
    gl_Position = projectionMatrix * mv;
  }`;
const fragPts = /* glsl */`
  uniform vec3 uLattice, uGlow, uSpark; uniform float uHaze; uniform vec3 uHazeColor; uniform float uAdd, uGain;
  varying float vLit; varying float vSeed;
  void main() {
    vec2 c = gl_PointCoord - .5; float r = length(c); if (r > .5) discard;
    float core = smoothstep(.5, .0, r);
    vec3 hot = mix(uGlow, uSpark, step(.9, fract(vSeed * 7.3)));
    // (lit by the square of the wave: fewer nodes alight at once and those brighter, so by day they read as light, not haze)
    if (uAdd > .5) { gl_FragColor = vec4(hot * core * core * core * vLit * vLit * 1.5 * uGain * (1. - uHaze * .6), 1.); return; }
    vec3 col = mix(uLattice, uHazeColor, uHaze);
    gl_FragColor = vec4(col, smoothstep(.5, .25, r) * .8 * (1. - uHaze * .55));
  }`;
const lineVert = /* glsl */`
  attribute float layer; attribute float seed;
  uniform float uTime, uLayers, uSurge;
  varying float vLit;
  float wave(float l, float t, float speed, float width) {
    float d = abs(fract(t * speed - l / uLayers) - .5) * 2.;
    return 1. - smoothstep(0., width, d);
  }
  void main() {
    vLit = wave(layer, uTime + seed * .37, .055, .16) * .8 + wave(layer, uTime * 1.3 + 7.1, .033, .1) * .5
         + uSurge * smoothstep(.0, .2, 1. - abs(uSurge * uLayers * 1.2 - layer) / 3.);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;
const lineFrag = /* glsl */`
  uniform vec3 uLattice, uGlow; uniform float uHaze, uAdd, uLineA, uGain; uniform vec3 uHazeColor;
  varying float vLit;
  void main() {
    if (uAdd > .5) { gl_FragColor = vec4(uGlow * vLit * .35 * uGain * (1. - uHaze * .6), 1.); return; }
    gl_FragColor = vec4(mix(uLattice, uHazeColor, uHaze), uLineA * (1. - uHaze * .5));
  }`;

// aerial perspective and the sun's rim, shared by the links and the veil: haze thickens toward the foot (down in the
// cloud sea) and on the far side, never the whole of it; the rim is strongest on the sun's side with the sun behind
const AIR = /* glsl */`
  float airK(float f, float back) {
    float k = clamp(uHaze * mix(1.1, .35, smoothstep(.3, .9, f)) + uFoot * (1. - smoothstep(.0, .42, f)), 0., .92);
    return mix(k, .95, .25 * back);
  }
  float rimK(vec3 n, vec3 V, float k) {
    float edge = clamp(1. - abs(dot(n, V)), 0., 1.); edge *= edge;
    return edge * (.3 + .7 * max(0., -dot(V, uSunDir))) * clamp(dot(n, uSunDir) * .6 + .4, 0., 1.) * uRim * (1. - k * .6);
  }`;
const WAVE = /* glsl */`
  float wave(float l, float t, float speed, float width) { float d = abs(fract(t * speed - l / uLayers) - .5) * 2.; return 1. - smoothstep(0., width, d); }`;
// the links as ribbons: each a quad between two nodes, widened on screen to at least uMinPx
const ribbonVert = /* glsl */`
  attribute vec3 other; attribute float side, layer, seed;
  uniform float uScale, uViewH, uWidth, uMinPx, uH, uHaze, uFoot, uRim, uLayers; uniform vec3 uSunDir;
  varying float vLayer, vK, vRim, vSeed, vThin;
  ${AIR}
  void main() {
    vLayer = layer; vSeed = seed;
    vec4 c0 = projectionMatrix * modelViewMatrix * vec4(position, 1.), c1 = projectionMatrix * modelViewMatrix * vec4(other, 1.);
    vec3 wp = (modelMatrix * vec4(position, 1.)).xyz, rad = mat3(modelMatrix) * vec3(position.x, 0., position.z);
    vec3 n = rad * inversesqrt(max(dot(rad, rad), 1e-6)), toCam = cameraPosition - wp, V = toCam * inversesqrt(max(dot(toCam, toCam), 1e-6));
    vK = airK(position.y / uH, clamp(-dot(n, V), 0., 1.)); vRim = rimK(n, V, vK);
    if (c0.w < .5 || c1.w < .5) { vThin = 0.; gl_Position = vec4(0., 0., -2., 1.); return; }   // behind the eye: not drawn
    float asp = projectionMatrix[1][1] / projectionMatrix[0][0];
    vec2 d = (c1.xy / c1.w - c0.xy / c0.w) * vec2(asp, 1.); float L = length(d);
    vec2 dir = L > 1e-6 ? d / L : vec2(1., 0.), nrm = vec2(-dir.y, dir.x) / vec2(asp, 1.);
    float px = uWidth * uScale / c0.w; vThin = mix(.7, 1., clamp(px / uMinPx, 0., 1.));
    gl_Position = c0; gl_Position.xy += nrm * side * max(px, uMinPx) / uViewH * c0.w;
  }`;
const ribbonFrag = /* glsl */`
  uniform float uTime, uLayers, uSurge, uGain, uPulse, uLinkA;
  uniform vec3 uLattice, uGlow, uSpark, uHazeColor, uSunCol;
  varying float vLayer, vK, vRim, vSeed, vThin;
  ${WAVE}
  void main() {
    if (vThin <= 0.) discard;
    // light climbing along the links with the activation waves (as the nodes fire), and now and then a spark of its own
    float lit = wave(vLayer, uTime, .055, .16) * .8 + wave(vLayer, uTime * 1.3 + 7.1, .033, .1) * .5 + uSurge * smoothstep(.0, .2, 1. - abs(uSurge * uLayers * 1.2 - vLayer) / 3.);
    float p = fract(vLayer * .5 - uTime * .09 + vSeed * 9.); float run = step(.7, vSeed) * smoothstep(.0, .04, p) * (1. - smoothstep(.04, .12, p));
    // (the waves in the net's own violet, the running sparks warm: gold reads as light against a blue morning)
    vec3 col = mix(uLattice, uHazeColor, vK) + uSunCol * vRim + (uGlow * lit * .16 * uGain + uSpark * run * 1.8 * min(uGain, 1.)) * uPulse * (1. - vK * .7);
    gl_FragColor = vec4(col, uLinkA * vThin * (1. - vK * .45));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// the veil: a lathe over the tower's profile
const veilVert = /* glsl */`
  varying float vF; varying vec3 vN; varying vec3 vW;
  void main() {
    vF = uv.y; vN = mat3(modelMatrix) * normal;
    vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const veilFrag = /* glsl */`
  uniform float uHaze, uFoot, uRim, uFill; uniform vec3 uLattice, uHazeColor, uSunDir, uSunCol;
  varying float vF; varying vec3 vN; varying vec3 vW;
  ${AIR}
  void main() {
    vec3 n = vN * inversesqrt(max(dot(vN, vN), 1e-8)), toCam = cameraPosition - vW, V = toCam * inversesqrt(max(dot(toCam, toCam), 1e-8));
    if (!gl_FrontFacing) n = -n;
    float k = airK(vF, gl_FrontFacing ? 0. : 1.);
    gl_FragColor = vec4(mix(uLattice, uHazeColor, k) + uSunCol * rimK(n, V, k) * .25, uFill * (1. - k * .75) * (gl_FrontFacing ? 1. : .5));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function buildFarNet(scene: T.Scene, o: FarNetOpts) {
  const rnd = mulberry32(o.seed ?? 7);
  const layers = o.layers ?? 16, per = o.perLayer ?? 64, fan = o.links ?? 2, H = o.height;
  const radius = o.radius ?? (f => 40 * (1 - .55 * Math.sin(f * Math.PI * .9)) + 28 * Math.pow(f, 6));
  const pos: number[] = [], lay: number[] = [], sd: number[] = [], rings: T.Vector3[][] = [];
  for (let l = 0; l < layers; l++) {
    const f = l / (layers - 1), y = f * H, r = radius(f), ring: T.Vector3[] = [];
    // each layer a loose ring of nodes, slightly twisted from the last, a few strays inside it
    const twist = l * .37;
    for (let i = 0; i < per; i++) {
      const a = twist + (i / per) * Math.PI * 2 + (rnd() - .5) * .08, rr = r * (rnd() < .2 ? .35 + rnd() * .5 : .92 + rnd() * .16);
      const p = new T.Vector3(Math.cos(a) * rr, y + (rnd() - .5) * H / layers * .35, Math.sin(a) * rr);
      ring.push(p); pos.push(p.x, p.y, p.z); lay.push(l); sd.push(rnd());
    }
    rings.push(ring);
  }
  // links: each node to a few nodes in the layer above, near in angle (a net, not a hairball)
  const lp: number[] = [], ll: number[] = [], ls: number[] = [];
  for (let l = 0; l < layers - 1; l++) for (let i = 0; i < per; i++) for (let k = 0; k < fan; k++) {
    const a = rings[l][i], j = (i + Math.round((rnd() - .5) * per * .12) + per) % per, b = rings[l + 1][j], s = rnd();
    lp.push(a.x, a.y, a.z, b.x, b.y, b.z); ll.push(l, l + 1); ls.push(s, s);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('layer', new T.Float32BufferAttribute(lay, 1)); geo.setAttribute('seed', new T.Float32BufferAttribute(sd, 1));
  const lgeo = new T.BufferGeometry();
  lgeo.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lgeo.setAttribute('layer', new T.Float32BufferAttribute(ll, 1)); lgeo.setAttribute('seed', new T.Float32BufferAttribute(ls, 1));
  const shared = {
    uTime: { value: 0 }, uSurge: { value: 0 }, uLayers: { value: layers }, uSize: { value: o.size ?? 2.2 }, uScale: { value: 800 },
    // a denser net draws each link fainter, so the lattice keeps the same weight at every tier
    uLineA: { value: .2 * Math.min(1, Math.sqrt(48 / per)) },
    uLattice: { value: new T.Color(o.lattice ?? '#3d3566') }, uGlow: { value: new T.Color(o.glow ?? '#d9c4ff') }, uSpark: { value: new T.Color(o.spark ?? '#ffe3a1') },
    uGain: { value: 1 }, uHaze: { value: o.haze ?? .45 }, uHazeColor: { value: new T.Color(o.hazeColor ?? '#b9d4ea') },
  };
  const mat = (add: boolean, v: string, f: string) => new T.ShaderMaterial({ uniforms: { ...shared, uAdd: { value: add ? 1 : 0 } }, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending });
  const group = new T.Group(); group.name = 'far-net'; group.position.copy(o.at);
  const objs = [new T.LineSegments(lgeo, mat(false, lineVert, lineFrag)), new T.Points(geo, mat(false, vert, fragPts)), new T.LineSegments(lgeo, mat(true, lineVert, lineFrag)), new T.Points(geo, mat(true, vert, fragPts))];
  objs.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = -5 + i; group.add(m); });
  // the crown's glow and a column of light up the middle (billboards: they turn to the view)
  const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; })();
  const crownMat = new T.SpriteMaterial({ map: glowTex, color: shared.uGlow.value, transparent: true, opacity: .4, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const crown = new T.Sprite(crownMat); const CR = o.crown ?? radius(1) * 2.6; crown.scale.set(CR, CR * .7, 1); crown.position.y = H * .98; crown.visible = CR > 0; group.add(crown);
  const colCv = document.createElement('canvas'); colCv.width = 32; colCv.height = 4; { const c = colCv.getContext('2d')!, g = c.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 4); }
  const colTex = new T.CanvasTexture(colCv); colTex.colorSpace = T.SRGBColorSpace;
  const colMat = new T.MeshBasicMaterial({ map: colTex, color: shared.uGlow.value, transparent: true, opacity: .06, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide });
  const column = new T.Mesh(new T.PlaneGeometry(radius(.4) * .9, H), colMat); column.position.y = H / 2; column.visible = CR > 0; group.add(column);
  // the skin (task K): the links as ribbons in place of the hair-thin lines, and the veil (both sides, far side first,
  // as two meshes so no material flips sides each frame)
  const skinMats: T.ShaderMaterial[] = [], skinGeos: T.BufferGeometry[] = []; let skinMinPx: { value: number } | null = null, viewH: { value: number } | null = null;
  const sun = { uSunDir: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color('#ffe0b0') } };
  if (o.skin) {
    const sk = o.skin;
    const air = { ...sun, uH: { value: H }, uFoot: { value: sk.foot ?? .6 }, uRim: { value: sk.rim ?? 1 } };
    skinMinPx = { value: 1.5 };
    // four corners per link: this end and the other, either side
    const n = lp.length / 6, rp = new Float32Array(n * 12), ro = new Float32Array(n * 12), rs = new Float32Array(n * 4), rl = new Float32Array(n * 4), rd = new Float32Array(n * 4), idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const A = lp.slice(i * 6, i * 6 + 3), B = lp.slice(i * 6 + 3, i * 6 + 6);
      [[A, B, -1, ll[i * 2]], [A, B, 1, ll[i * 2]], [B, A, 1, ll[i * 2 + 1]], [B, A, -1, ll[i * 2 + 1]]].forEach(([p, q, sd2, l], k) => {
        const v = i * 4 + k; rp.set(p as number[], v * 3); ro.set(q as number[], v * 3); rs[v] = sd2 as number; rl[v] = l as number; rd[v] = ls[i * 2];
      });
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    const rg = new T.BufferGeometry();
    rg.setAttribute('position', new T.BufferAttribute(rp, 3)); rg.setAttribute('other', new T.BufferAttribute(ro, 3)); rg.setAttribute('side', new T.BufferAttribute(rs, 1));
    rg.setAttribute('layer', new T.BufferAttribute(rl, 1)); rg.setAttribute('seed', new T.BufferAttribute(rd, 1)); rg.setIndex(idx);
    // a denser net draws each link fainter, so the lattice keeps its weight at every tier
    const rm = new T.ShaderMaterial({ uniforms: { ...shared, ...air, uViewH: { value: 900 }, uWidth: { value: sk.width ?? 1.2 }, uMinPx: skinMinPx, uPulse: { value: sk.pulse ?? 1 }, uLinkA: { value: (sk.alpha ?? .55) * Math.min(1, Math.sqrt(48 / per)) } },
      vertexShader: ribbonVert, fragmentShader: ribbonFrag, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, forceSinglePass: true });
    rm.name = 'far-net-links'; skinMats.push(rm); skinGeos.push(rg); viewH = rm.uniforms.uViewH;
    const ribbons = new T.Mesh(rg, rm); ribbons.name = 'far-net-links'; ribbons.frustumCulled = false; ribbons.renderOrder = -5;
    objs[0].visible = false; objs[2].visible = false;   // (the hair-thin lines it replaces)
    group.add(ribbons);
    if ((sk.fill ?? .16) > 0) {
      const [sa, su] = sk.segments ?? [48, 32], pts: T.Vector2[] = [];
      for (let j = 0; j <= su; j++) { const f = j / su; pts.push(new T.Vector2(Math.max(.5, radius(f) * .92), f * H)); }
      const vg = new T.LatheGeometry(pts, sa); skinGeos.push(vg);
      for (const side of [T.BackSide, T.FrontSide]) {
        const m = new T.ShaderMaterial({ uniforms: { ...shared, ...air, uFill: { value: sk.fill ?? .16 } }, vertexShader: veilVert, fragmentShader: veilFrag, transparent: true, depthWrite: false, fog: false, side });
        m.name = 'far-net-veil'; skinMats.push(m);
        const mesh = new T.Mesh(vg, m); mesh.name = 'far-net-veil'; mesh.frustumCulled = false; mesh.renderOrder = side === T.BackSide ? -7 : -6; group.add(mesh);
      }
    }
  }
  scene.add(group);
  let surgeT = -1; const camW = new T.Vector3(), colBase = colMat.opacity;
  return {
    group,
    nodes: layers * per, links: (layers - 1) * per * fan,
    tick(t: number, dt: number, camera?: T.Camera) {
      shared.uTime.value = t; group.rotation.y = t * .012;   // turning, very slowly
      if (surgeT >= 0) { surgeT += dt / 3.2; shared.uSurge.value = surgeT < 1 ? surgeT : 0; if (surgeT >= 1) surgeT = -1; }
      crownMat.opacity = (.32 + .08 * Math.sin(t * .7) + (surgeT > .7 ? (1 - Math.abs(surgeT - .85) / .15) * .5 : 0)) * Math.min(1.6, shared.uGain.value) * (o.skin ? Math.min(1, shared.uGain.value ** 2) : 1); colMat.opacity = colBase * Math.min(1.5, shared.uGain.value);
      if (camera) { camera.getWorldPosition(camW); column.rotation.y = Math.atan2(camW.x - group.position.x, camW.z - group.position.z) - group.rotation.y; }
    },
    /** the view, so a node keeps its world size on screen: drawing-buffer height and vertical fov */
    view(heightPx: number, fovDeg: number) { shared.uScale.value = heightPx / (2 * Math.tan(fovDeg * Math.PI / 360)); if (skinMinPx) skinMinPx.value = Math.max(1.7, (o.skin?.minPx ?? 2) * heightPx / 900); if (viewH) viewH.value = heightPx; },
    /** one bright wave from the foot to the crown (a few seconds) */
    surge() { surgeT = 0; },
    /** time of day: how brightly it glows (1 = daylight design) and how much haze softens it */
    mood(gain: number, haze?: number, hazeColor?: T.Color, sunDir?: T.Vector3, sunColor?: T.Color) { shared.uGain.value = gain; if (haze !== undefined) shared.uHaze.value = haze; if (hazeColor) shared.uHazeColor.value.copy(hazeColor); if (sunDir && sunDir.lengthSq() > 1e-8) sun.uSunDir.value.copy(sunDir).normalize(); if (sunColor) sun.uSunCol.value.copy(sunColor); },
    set haze(v: number) { shared.uHaze.value = v; },
    dispose() { scene.remove(group); geo.dispose(); lgeo.dispose(); objs.forEach(m => (m.material as T.Material).dispose()); crownMat.dispose(); colMat.dispose(); skinMats.forEach(m => m.dispose()); skinGeos.forEach(g => g.dispose()); glowTex.dispose(); colTex.dispose(); column.geometry.dispose(); },
  };
}
