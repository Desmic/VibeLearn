import * as T from 'three';
import { WIND } from './wind';

// Painted foliage (task PT1): plants cut out of one leaf. A leaf is a real shape, not a picture on a card: a pointed outline
// folded along its middle, each half one flat plane, so its edge is sharp at every size and nothing is thrown away per pixel.
// Leaves gather into a flat spray along a twig; sprays lie over masses (the pads at a tree's bough ends, a hedge, a bed). A mass is
// solid: a few cut lumps in the same paints, and the leaves lie on it and break its edge, so a crown is pads and not single leaves.
//  - buildPaintedTree(spec): a trunk and its boughs, drawn where the data says, side branches grown from them, a flat pad of
//    sprays at each end with sky between the pads; hands back root, masses (places and radii) and tick(dt);
//  - buildPaintedMasses(list, look): the same sprays over any list of masses: a hedge, hanging green, a bed.
// Shape, colours, places and counts are data. The sun is the scene's first directional light, read in the shader: no angle here.
// Wind is in the vertex shader on wind.ts's one clock: a gust travels, each bough answers in its own time, and the wood and its
// leaves move by the same rule, so nothing comes off. Shadows are of the plant at rest.

export type V3 = [number, number, number];
/** half a leaf from its foot (0,0) to its tip (0,1): the outline's points on one side, seen from `hub` on the midrib without
 *  crossing (a star round the hub). `fold`: how far the sides rise from the midrib; `curl`: one side more than the other;
 *  `droop`: how far the tip hangs */
export interface LeafShape { half: [number, number][]; hub: number; fold: number; curl: number; droop: number }
/** a spray: leaves along a twig of length 1. Each: where on the twig, its angle from it (degrees, + to the right), its size */
export type Spray = { at: number; turn: number; size: number }[];
export interface LeafLook {
  shape: LeafShape;
  /** the same leaf with fewer corners, for the lower tiers */
  plain: LeafShape;
  spray: Spray; plainSpray: Spray;
  /** four paints from the darkest underside to the sunlit edge */
  paint: [string, string, string, string];
  /** light of its own in shade, light through the leaf toward the sun, both as shares of the sun */
  glow: number; through: number;
  /** how much a single leaf's own plane shows against its mass's round (0 one soft mass, 1 every leaf for itself) */
  cut: number;
  /** how much lighter one half of a leaf is painted than the other */
  split: number;
}
export interface WindLook { dir: [number, number]; /** m/s */ speed: number; /** s between gusts */ every: number; /** m a bough's end is pushed */ push: number; flutter: number }
/** how much of a plant is drawn: `share` of its sprays (each larger to make up for it), the plain leaf or the full one */
export interface Detail { share: number; plain: boolean; ring: number; falling: number }
export interface Mass { c: T.Vector3; r: T.Vector3; bough: number }

export interface BoughSpec { path: V3[]; r: number; /** its thickness at each point of the path, in place of the taper from `r` */ rs?: number[]; /** side branches: where along it (0 to 1) and how long, + to its right */ sides: [number, number][]; /** the pad at its end (0: none) */ pad: number }
/** a pad set by hand, for a crown whose places are already drawn: its middle, its half sizes, how many sprays */
export interface PadSpec { at: V3; r: V3; n: number }
export interface TreeSpec {
  at: V3; yaw: number; seed: number;
  /** `roots` broad ones run out of the trunk's own foot, `flare` metres at the ground: one body, no separate limbs */
  trunk: { path: V3[]; r: [number, number]; flare: number; roots: number };
  boughs: BoughSpec[];
  pads?: PadSpec[];
  /** sprays per square metre of pad; a spray's length (m), from and to; a pad's thickness as a share of its radius */
  pad: { density: number; spray: [number, number]; flat: number; side: number; under: number; even?: number; /** the solid lumps' size against the leaves over them (1 if left out) */ core?: number };
  leaf: LeafLook;
  wood: { dark: string; warm: string; lit: string };
  wind: WindLook;
  falling: { n: number; every: number; size: number };
  /** holes in the shade it casts, so that light falls through in patches: metres from one to the next, the share of the shade that is open */
  dapple?: [number, number];
}

const rng = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const UP = new T.Vector3(0, 1, 0);

// ---- the leaf ---------------------------------------------------------------------------------------------------------------
interface Raw { pos: number[]; nor: number[]; leaf: number[] }
/** one leaf into `out`, placed by `m`; `tone` its own lightness */
function cutLeaf(out: Raw, S: LeafShape, m: T.Matrix4, tone: number) {
  const nm = new T.Matrix3().getNormalMatrix(m), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const at = (x: number, y: number, side: number) => new T.Vector3(x * side, y, x * S.fold * (side > 0 ? 1 + S.curl : 1 - S.curl) - y * y * S.droop);
  for (const side of [1, -1]) {
    const hub = at(0, S.hub, side), pts = [at(0, 0, side), ...S.half.map(p => at(p[0], p[1], side)), at(0, 1, side)];
    // the whole half is one plane to the light: the mean of its triangles
    const n = new T.Vector3();
    for (let i = 0; i + 1 < pts.length; i++) n.add(a.copy(pts[i]).sub(hub).cross(b.copy(pts[i + 1]).sub(hub)));
    if (n.z < 0) n.negate(); n.normalize().applyMatrix3(nm).normalize();
    for (let i = 0; i + 1 < pts.length; i++) for (const p of side > 0 ? [hub, pts[i], pts[i + 1]] : [hub, pts[i + 1], pts[i]]) {
      c.copy(p).applyMatrix4(m); out.pos.push(c.x, c.y, c.z); out.nor.push(n.x, n.y, n.z); out.leaf.push(tone, side, p.y);
    }
  }
}
function geometryOf(raw: Raw) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(raw.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(raw.nor, 3)); g.setAttribute('aLeaf', new T.Float32BufferAttribute(raw.leaf, 3));
  return g;
}
/** a single leaf, its foot at the origin, its tip at y 1 */
export function leafGeometry(S: LeafShape) { const raw: Raw = { pos: [], nor: [], leaf: [] }; cutLeaf(raw, S, new T.Matrix4(), 0); return geometryOf(raw); }
/** the leaf's outline from its foot round to its foot again, for whoever paints it flat (fallen leaves on the ground) */
export function leafOutline(S: LeafShape): [number, number][] { return [[0, 0], ...S.half, [0, 1], ...S.half.map(([x, y]) => [-x, y] as [number, number]).reverse()]; }
/** a spray along +y, its upper side +z */
function sprayGeometry(S: LeafShape, spray: Spray, seed: number) {
  const raw: Raw = { pos: [], nor: [], leaf: [] }, r = rng(seed), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  spray.forEach((l, i) => {
    // (the lower leaves lie a little under the upper ones; each rolls and dips by itself)
    e.set((r() - .62) * .5, 0, -l.turn * Math.PI / 180, 'ZYX'); q.setFromEuler(e).multiply(new T.Quaternion().setFromAxisAngle(UP, Math.sign(l.turn || 1) * .22 + (r() - .5) * .55));
    m.compose(new T.Vector3(0, l.at, .015 * i - l.at * l.at * .12), q, new T.Vector3(l.size, l.size, l.size));
    cutLeaf(raw, S, m, (r() - .5) * 2);
  });
  return geometryOf(raw);
}

// ---- the wind and the paint -------------------------------------------------------------------------------------------------
const WIND_GLSL = (W: WindLook) => /* glsl */`
uniform float pfT;
// how hard the gust blows here and now: a front crossing the plant along the wind
float pfGust(vec3 p){ float w = .5 + .5 * sin(6.2832 * (pfT / ${W.every.toFixed(2)} - dot(p.xz, vec2(${W.dir[0].toFixed(3)}, ${W.dir[1].toFixed(3)})) / ${(W.every * W.speed).toFixed(2)})); w *= w; return w * w; }
// a bough's own sway: none at the trunk, all of it at its end
vec3 pfSway(vec3 p, float flex, float ph){ float g = pfGust(p), t = pfT;
  float along = .10 * sin(t * .9 + ph) + g * (.8 + .22 * sin(t * 2.7 + ph * 2.));
  return vec3(${W.dir[0].toFixed(3)} * along, .09 * sin(t * 1.15 + ph * 1.7) - .30 * g, ${W.dir[1].toFixed(3)} * along) * flex * flex * ${W.push.toFixed(3)}; }
`;
type Patch = (m: T.Material) => void;

/** `core`: the same paint on a mass's solid lumps in place of its leaves */
function leafMaterial(L: LeafLook, W: WindLook, name: string, core = false) {
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.name = name;
  const U = { pfT: WIND, pfPaint: { value: L.paint.map(c => new T.Color(c)) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aLeaf; attribute vec4 aMass; attribute vec3 aSpray; varying float vPfTone; varying float vPfThin; varying float vPfTop; ${core ? 'varying vec3 vPfAt;' : ''}
${WIND_GLSL(W)}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec3 foot = instanceMatrix[3].xyz; float g = pfGust(foot);
    // leaves shake on their stalks, the spray's end lifts and dips; then the whole spray goes with its bough
    ${core ? 'vPfAt = (instanceMatrix * vec4(position, 1.)).xyz;' : ''}
    transformed.z += ${core ? '0. *' : ''} (aLeaf.z * .10 * sin(pfT * 6.3 + aLeaf.x * 9. + aSpray.y * 5. + foot.x * 2.) + position.y * position.y * .12 * sin(pfT * 2.1 + aSpray.y + foot.z)) * (.18 + g) * ${W.flutter.toFixed(3)};
    mat3 im = mat3(instanceMatrix); transformed += transpose(im) * pfSway(foot, aMass.w, aSpray.y) / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]));
    vPfTone = aSpray.x ${core ? '+ mix(-.21, .19, smoothstep(-.12, .42, pfUp))' : ''} - .26 * pfUnder + .16 * vPfTop + aLeaf.x * .11 + aLeaf.y * ${L.split.toFixed(3)} + g * .05; vPfThin = aSpray.z; }`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
  // lit by the round of its mass, cut by the leaf's own two planes; no flicker from which side one sees
  // of a leaf that lies on top, does one see the underside (pfUnder) or its upper side
  float pfUnder = 0.; vPfTop = 0.; ${core ? 'float pfUp = 0.; // (which way this plane of the lump faces: its top is light and its underside dark, from wherever one looks)' : ''}
  { ${core ? 'mat3 nm = mat3(instanceMatrix); vec3 ln = normalize(nm[0] * objectNormal.x / dot(nm[0], nm[0]) + nm[1] * objectNormal.y / dot(nm[1], nm[1]) + nm[2] * objectNormal.z / dot(nm[2], nm[2])), mn = ln; pfUp = ln.y;'
    : 'vec3 ln = normalize(mat3(instanceMatrix) * objectNormal), mn = aMass.xyz; if (dot(ln, mn) < 0.) ln = -ln;'}
    if (mn.y > ${core ? '.15' : '0.'}) { float seen = dot(normalize(cameraPosition - (modelMatrix * instanceMatrix[3]).xyz), normalize(mat3(modelMatrix) * ln)); pfUnder = 1. - smoothstep(-.55, -.12, seen); vPfTop = smoothstep(-.08, .3, seen); }
    transformedNormal = normalize(normalMatrix * mix(mn, ln, ${L.cut.toFixed(3)})); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 pfPaint[4]; varying float vPfTone; varying float vPfThin; varying float vPfTop;${core ? `
varying vec3 vPfAt;
vec3 pfR(vec3 p){ return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
// flat dabs of paint the size of a leaf: the nearest of scattered points, each with a lightness of its own
float pfDab(vec3 p){ vec3 i = floor(p), f = p - i, o = vec3(0.); float d = 9.; for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) for (int z = 0; z < 2; z++) { vec3 g = vec3(float(x), float(y), float(z)) + step(.5, f) - 1., r = pfR(i + g), q = abs(g + r - f); float e = q.x + q.y + q.z; if (e < d) { d = e; o = r; } } return o.x; }` : ''}`)
      .replace('#include <map_fragment>', `
  // four flat paints with a narrow join, not a ramp
  { float pt = vPfTone${core ? ' + (pfDab(vPfAt * vec3(4.2, 6., 4.2)) - .5) * .42' : ''};
    #if NUM_DIR_LIGHTS > 0
    pt += .26 * smoothstep(.2, .75, dot(normalize(vNormal), directionalLights[0].direction)); // (the planes turned to the sun take its colour)
    #endif
    vec3 c = mix(pfPaint[0], pfPaint[1], smoothstep(.17, .25, pt)); c = mix(c, pfPaint[2], smoothstep(.44, .52, pt)); diffuseColor.rgb *= mix(c, pfPaint[3], smoothstep(.80, .88, pt)); }`)
      .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  { float th = pow(saturate(dot(-geometryViewDir, directionalLights[0].direction)), 1.6);
    // (where the leaves lie thin the sun comes through them, warmer than the leaf's own paint; where they lie thick it does not)
    reflectedLight.indirectDiffuse += directionalLights[0].color * (diffuseColor.rgb * ${L.glow.toFixed(3)} * (1. + 1.3 * vPfTop) + mix(diffuseColor.rgb, pfPaint[3], .22 * th) * (${L.through.toFixed(3)} * th * vPfThin)); }
  #endif`);
  };
  m.customProgramCacheKey = () => `pf-leaf${core ? '-core' : ''}|${L.glow},${L.through},${L.cut},${L.split}|${W.dir},${W.speed},${W.every},${W.push},${W.flutter}`;
  return m;
}

/** the shade of a crown with holes in it. They are laid out across the light's own way, so one hole goes through everything that hangs behind it, and by the
 *  world's places, so they stay where they are when the light's frame moves along with the player */
function dappleShade([size, open]: [number, number]) {
  const m = new T.MeshDepthMaterial({ side: T.DoubleSide }), f = (x: number) => x.toFixed(4); m.name = 'pf-dapple';
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPfL;').replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 w = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
    w = instanceMatrix * w;
    #endif
    vPfL = (mat3(viewMatrix) * (modelMatrix * w).xyz).xy / ${f(size)}; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPfL;').replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 i = floor(vPfL), p = vPfL - i; for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) { vec2 g = vec2(float(x), float(y)) + step(.5, p) - 1., c = i + g, h = fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453), q = abs(g + h - p); if (q.x + q.y < ${f(Math.sqrt(open / 2))} * (.5 + h.x)) discard; } }`);
  };
  m.customProgramCacheKey = () => `pf-dapple|${size},${open}`;
  return m;
}

function woodMaterial(C: TreeSpec['wood'], W: WindLook, name: string) {
  const m = new T.MeshLambertMaterial({ color: '#ffffff', flatShading: true }); m.name = name;
  const U = { pfT: WIND, pfDark: { value: new T.Color(C.dark) }, pfWarm: { value: new T.Color(C.warm) }, pfLit: { value: new T.Color(C.lit) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aWood; varying vec2 vPfBark; ${WIND_GLSL(W)}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  transformed += pfSway(position, aWood.x, aWood.y); vPfBark = aWood.zw;`);
    // dark wood with the light cut into it in long strokes: the painting's boughs, ember on the lit side
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 pfDark, pfWarm, pfLit; varying vec2 vPfBark;
float pfH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pfN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(pfH(i), pfH(i + vec2(1, 0)), f.x), mix(pfH(i + vec2(0, 1)), pfH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float cut = pfN(vec2(vPfBark.x * 9. + vPfBark.y * .8, vPfBark.y * 1.6)), fine = pfN(vec2(vPfBark.x * 22. + vPfBark.y, vPfBark.y * 3.2));
    float l = .3;
    #if NUM_DIR_LIGHTS > 0
    l = dot(normal, directionalLights[0].direction);
    #endif
    // (the side away from the sun keeps a stroke of warmth here and there: dark wood, not a hole in the picture)
    float s = max(l * .8 + .16, .04) + (cut - .5) * .5 + (fine - .5) * .22;
    // (an ember edge along the sun's side)
    s += .75 * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5) * smoothstep(-.25, .25, l);
    diffuseColor.rgb *= mix(mix(pfDark, pfWarm, smoothstep(.22, .34, s)), pfLit, smoothstep(.72, .84, s)); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[0].color * .13;
  #endif`);
  };
  m.customProgramCacheKey = () => `pf-wood|${W.dir},${W.speed},${W.every},${W.push}`;
  return m;
}

// ---- sprays laid over masses ------------------------------------------------------------------------------------------------
class Sprays {
  private m: T.Matrix4[] = []; private mass: number[] = []; private spray: number[] = [];
  private x = new T.Vector3(); private z = new T.Vector3(); private y = new T.Vector3(); private b = new T.Matrix4();
  /** a spray from `foot` along `dir`, its upper side toward `up`; `out` the mass's outward direction there */
  lay(foot: T.Vector3, dir: T.Vector3, up: T.Vector3, size: number, tone: number, out: T.Vector3, flex: number, phase: number, thin: number) {
    this.y.copy(dir).normalize(); this.x.crossVectors(this.y, up).normalize(); this.z.crossVectors(this.x, this.y);
    this.m.push(this.b.makeBasis(this.x, this.y, this.z).clone().scale(new T.Vector3(size, size, size)).setPosition(foot));
    this.mass.push(out.x, out.y, out.z, flex); this.spray.push(tone, phase, thin);
  }
  get count() { return this.m.length; }
  build(L: LeafLook, W: WindLook, D: Detail, name: string, patch?: Patch) {
    const g = sprayGeometry(D.plain ? L.plain : L.shape, D.plain ? L.plainSpray : L.spray, 7);
    g.setAttribute('aMass', new T.InstancedBufferAttribute(new Float32Array(this.mass), 4)); g.setAttribute('aSpray', new T.InstancedBufferAttribute(new Float32Array(this.spray), 3));
    const mat = leafMaterial(L, W, name); patch?.(mat);
    const im = new T.InstancedMesh(g, mat, this.m.length); im.name = name; im.castShadow = im.receiveShadow = true;
    this.m.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); im.boundingSphere!.radius += W.push * 1.5; /* (room for the wind) */ return im;
  }
}
/** a lump of leaf cut in flat planes: a low dome over a flatter underside, its edge broken; radius 1 across, about 1 high */
function lumpGeometry(seg: number, plain: boolean) {
  const r = rng(91), raw: Raw = { pos: [], nor: [], leaf: [] }, edge = Array.from({ length: seg }, (_, j) => (j % 2 ? .84 : 1.04) + (r() - .5) * .14);
  const ring = (k: number, y: number, rough: number) => Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, R = k > .95 ? edge[j] : k * (1 + (r() - .5) * rough); return new T.Vector3(Math.cos(a) * R, y + (r() - .5) * rough * .5, Math.sin(a) * R); });
  const rings = plain ? [ring(.7, .7, .2), ring(1, 0, .12)] : [ring(.5, .84, .3), ring(.86, .44, .2), ring(1, 0, .12), ring(.62, -.3, .25)], last = rings.length - 1, top = new T.Vector3(.06, 1, -.04), low = new T.Vector3(0, -.34, 0), n = new T.Vector3(), u = new T.Vector3();
  const tri = (a: T.Vector3, b: T.Vector3, c: T.Vector3) => { n.subVectors(b, a).cross(u.subVectors(c, a)).normalize(); const t = (r() - .5) * 1.2; for (const p of [a, b, c]) { raw.pos.push(p.x, p.y, p.z); raw.nor.push(n.x, n.y, n.z); raw.leaf.push(t + n.y * 1.6, 0, 0); } };
  for (let j = 0; j < seg; j++) { const k = (j + 1) % seg; tri(top, rings[0][k], rings[0][j]); for (let i = 0; i < last; i++) { tri(rings[i][j], rings[i][k], rings[i + 1][j]); tri(rings[i][k], rings[i + 1][k], rings[i + 1][j]); } tri(rings[last][j], rings[last][k], low); }
  return geometryOf(raw);
}
class Lumps {
  private m: T.Matrix4[] = []; private mass: number[] = []; private spray: number[] = [];
  put(at: T.Vector3, r: V3, yaw: number, tone: number, flex: number, phase: number) { this.m.push(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(...r)).setPosition(at)); this.mass.push(0, 1, 0, flex); this.spray.push(tone, phase, .42); }
  get count() { return this.m.length; }
  build(L: LeafLook, W: WindLook, D: Detail, name: string, patch?: Patch) {
    const g = lumpGeometry(D.ring > .9 ? 12 : D.ring > .7 ? 9 : 8, D.ring < .7); g.setAttribute('aMass', new T.InstancedBufferAttribute(new Float32Array(this.mass), 4)); g.setAttribute('aSpray', new T.InstancedBufferAttribute(new Float32Array(this.spray), 3));
    const mat = leafMaterial(L, W, name, true); patch?.(mat); const im = new T.InstancedMesh(g, mat, this.m.length); im.name = name; im.castShadow = im.receiveShadow = true;
    this.m.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); im.boundingSphere!.radius += W.push * 1.5; return im;
  }
}
/** keep `share` of the sprays, evenly, each larger to cover for the others. Under a share of .48 it does not cover all (at Low's .24 about half of the leaf): larger ones
 *  would read as single stars, and the solid lumps under them keep a pad whole */
const thinned = (n: number, share: number) => ({ n: Math.max(3, Math.round(n * share)), k: Math.min(1.45, 1 / Math.sqrt(share)) });

// ---- wood -------------------------------------------------------------------------------------------------------------------
interface WoodRaw { pos: number[]; nor: number[]; wood: number[]; idx: number[] }
/** a limb: a tube with ridges, a little angular; `rad(t, a, h)` its radius along, round and at that height, `flex(t)` how much of the
 *  wind it takes; `warp` over 1 puts more rings near its start. Its normals are those of the surface as it is cut, so ridges and roots take light */
function limb(out: WoodRaw, c: T.Curve<T.Vector3>, rings: number, seg: number, rad: (t: number, a: number, h: number) => number, flex: (t: number) => number, phase: number, ridge: number, seed: number, warp = 1) {
  const base = out.pos.length / 3, r = rng(seed), L = c.getLength(), ph = [r() * 6, r() * 6], P: T.Vector3[] = [], O: T.Vector3[] = [], n = new T.Vector3(), b = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3(), row = seg + 1;
  { const t0 = c.getTangentAt(0); n.set(Math.abs(t0.x) < .8 ? 1 : 0, 0, Math.abs(t0.x) < .8 ? 0 : 1); }
  for (let i = 0; i <= rings; i++) {
    const t = Math.pow(i / rings, warp), p = c.getPointAt(t), tan = c.getTangentAt(t); n.addScaledVector(tan, -n.dot(tan)).normalize(); b.crossVectors(tan, n);
    for (let j = 0; j <= seg; j++) {
      const a = (j % seg) / seg * Math.PI * 2, k = 1 + ridge * (Math.sin(a * 3 + ph[0] + t * 7) * .6 + Math.sin(a * 5 + ph[1] + t * 9) * .4), o = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
      O.push(o); P.push(p.clone().addScaledVector(o, rad(t, a, p.y) * k)); out.wood.push(flex(t), phase, j / seg, t * L + phase * 3);
    }
  }
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
    const q = i * row + j, m = j % seg; u.subVectors(P[i * row + (m + 1) % seg], P[i * row + (m + seg - 1) % seg]); w.subVectors(P[Math.min(rings, i + 1) * row + m], P[Math.max(0, i - 1) * row + m]); u.cross(w);
    if (u.dot(O[q]) < 0) u.negate(); if (u.lengthSq() < 1e-10) u.copy(O[q]); u.normalize(); out.pos.push(P[q].x, P[q].y, P[q].z); out.nor.push(u.x, u.y, u.z);
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = base + i * row + j, d = a + row; out.idx.push(a, a + 1, d, d, a + 1, d + 1); }
}
const V = (p: V3) => new T.Vector3(...p);
const curve = (pts: T.Vector3[]) => new T.CatmullRomCurve3(pts, false, 'centripetal');

/** where a leaf that let go comes to rest: `y`, the ground's height from the tree's foot; inside `bed` (middle x, z, half sizes, from the foot) it rests at the foot's own height */
export interface Lands { y: number; bed?: [number, number, number, number] }
/** a tree from its data. `patch` may add to a material before it is used (a lens that must see past the leaves) */
export function buildPaintedTree(S: TreeSpec, o: { detail: Detail; name: string; patch?: { leaf?: Patch; wood?: Patch }; /** boughs and leaves in a group of their own under this name, turning about `at`: a crown somebody else moves */ crown?: { name: string; at: V3 }; lands?: Lands }) {
  const D = o.detail, r = rng(S.seed), root = new T.Group(); root.name = o.name; root.position.set(...S.at); root.rotation.y = S.yaw;
  const wood: WoodRaw = { pos: [], nor: [], wood: [], idx: [] }, /* (a crown by itself: its wood is apart from the trunk's) */ trunk: WoodRaw = o.crown ? { pos: [], nor: [], wood: [], idx: [] } : wood, masses: Mass[] = [], pads: { c: T.Vector3; R: number; along: T.Vector3; ph: number; bough: number; flex: number; tip: T.Vector3; set?: PadSpec }[] = [];
  const seg = Math.max(4, Math.round(8 * D.ring));
  // the trunk; its foot runs out into a few broad roots, one surface with it
  const tc = curve(S.trunk.path.map(V)), [r0, r1] = S.trunk.r;
  const roots = Array.from({ length: S.trunk.roots }, (_, i) => ({ a: 4.25 + (i + r() * .3) / S.trunk.roots * Math.PI * 2, far: .82 + r() * .38, w: .30 + r() * .12 }));
  const reach = (a: number) => roots.reduce((m, q) => { const d = Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)) / q.w; return Math.max(m, q.far * Math.exp(-d * d)); }, 0);
  limb(trunk, tc, Math.max(8, Math.round(16 * D.ring)), Math.max(14, Math.round(20 * D.ring)), (t, a, h) => r1 + (r0 - r1) * (1 - t) + S.trunk.flare * Math.pow(Math.max(0, 1 - Math.max(0, h) / (S.trunk.flare * .85)), 2.2) * (.16 + reach(a + h * .3)), t => t * .05, 0, .17, S.seed + 1, 1.7);
  // each root runs on from the foot, low and bending, and goes under the ground
  roots.forEach((q, i) => { const F = S.trunk.flare * q.far, d = new T.Vector3(Math.cos(q.a), 0, -Math.sin(q.a)), s = new T.Vector3(-d.z, 0, d.x).multiplyScalar((i % 2 ? 1 : -1) * (.2 + r() * .25) * F), at = (k: number, y: number, b: number) => d.clone().multiplyScalar(r0 * .5 + F * k).addScaledVector(s, b).setY(y * F);
    limb(trunk, curve([at(.05, .3, 0), at(.55, .13, 0), at(1.05, .05, .5), at(1.45, .0, 1.2), at(1.75, -.24, 1.5)]), Math.round(9 * D.ring), Math.max(5, Math.round(7 * D.ring)), t => F * (.25 * (1 - t) + .05), () => 0, 0, .16, S.seed + 20 + i); });
  S.boughs.forEach((B, bi) => {
    const c = curve(B.path.map(V)), phase = bi * 1.7 + .4, radius = (t: number) => { if (!B.rs) return .05 + (B.r - .05) * Math.pow(1 - t, 1.15); const x = t * (B.rs.length - 1), i = Math.min(B.rs.length - 2, Math.floor(x)); return B.rs[i] + (B.rs[i + 1] - B.rs[i]) * (x - i); }, flex = (t: number) => .05 + .95 * t * t;
    limb(wood, c, Math.round(16 * D.ring), seg, radius, flex, phase, .12, S.seed + 40 + bi);
    const end = c.getPointAt(1), dir = c.getTangentAt(1); if (B.pad > 0) pads.push({ c: end, R: B.pad, along: dir.clone().setY(0).normalize(), ph: phase, bough: bi, flex: 1, tip: end });
    B.sides.forEach(([t, len], si) => {
      const p = c.getPointAt(t), tan = c.getTangentAt(t), flat = tan.clone().setY(0).normalize(), right = new T.Vector3().crossVectors(flat, UP), sgn = Math.sign(len), L = Math.abs(len);
      const d = flat.multiplyScalar(.62).addScaledVector(right, sgn * .8).normalize(), kink = right.clone().multiplyScalar((r() - .5) * .3 * L);
      const pts = [p, p.clone().addScaledVector(d, L * .3).add(kink).setY(p.y + L * .2), p.clone().addScaledVector(d, L * .68).addScaledVector(kink, -.6).setY(p.y + L * (.2 + r() * .16)), p.clone().addScaledVector(d, L).setY(p.y + L * (.24 + r() * .14))];
      const f0 = flex(t), bc = curve(pts); limb(wood, bc, Math.round(8 * D.ring), Math.max(4, seg - 3), u => .03 + radius(t) * .62 * (1 - u * .85), u => f0 + (.95 - f0) * u * u, phase, .1, S.seed + 80 + bi * 9 + si);
      pads.push({ c: pts[3], R: S.pad.side * (.82 + r() * .36) * Math.min(1.25, .72 + L * .16), along: d, ph: phase, bough: bi, flex: .95, tip: pts[3] });
    });
  });
  // (OR1-R1) a pad set by hand hangs on the wood nearest to it, a bough or the trunk itself, and moves as that wood does there
  const ways = S.pads?.length ? [{ c: tc, bough: 0, ph: 0, flex: (t: number) => t * .05 }, ...S.boughs.map((B, i) => ({ c: curve(B.path.map(V)), bough: i, ph: i * 1.7 + .4, flex: (t: number) => .05 + .95 * t * t }))].map(w => ({ ...w, pts: w.c.getSpacedPoints(120) })) : [];
  for (const P of S.pads ?? []) { const c = V(P.at); let far = Infinity, hold = { bough: 0, ph: 0, flex: 0 };
    for (const w of ways) w.pts.forEach((p, j) => { const d = p.distanceToSquared(c); if (d < far) { far = d; hold = { bough: w.bough, ph: w.ph, flex: w.flex(j / 120) }; } });
    pads.push({ c, R: P.r[0], along: new T.Vector3(1, 0, 0), ...hold, tip: c, set: P }); }
  // a few twigs hold each pad: under the leaves one sees what they hang on
  if (D.ring > .6) pads.forEach((P, i) => { const r = rng(S.seed * 97 + i * 13 + 1); for (let k = 0; k < 3; k++) { const a = Math.atan2(P.along.z, P.along.x) + (k - 1) * 1.05 + (r() - .5) * .4, L = P.R * (.62 + r() * .25), d = new T.Vector3(Math.cos(a), 0, Math.sin(a));
    limb(wood, curve([P.tip, P.tip.clone().addScaledVector(d, L * .5).setY(P.tip.y + L * .1), P.tip.clone().addScaledVector(d, L).setY(P.tip.y + L * .02)]), 3, 4, t => .034 * (1 - t * .7), () => P.flex, P.ph, 0, i * 7 + k); } });

  // the leaves: each pad a flat, layered rosette, its sprays pointing out from the middle and dropping at the rim
  const sp = new Sprays(), lumps = new Lumps(), foot = new T.Vector3(), dir = new T.Vector3(), up = new T.Vector3(), out = new T.Vector3(), side = new T.Vector3();
  const ys = pads.map(p => p.c.y), lo = Math.min(...ys), hi = Math.max(...ys);
  // (each pad draws its chances from a stream of its own, so every tier builds the same pads)
  for (const [pi, P] of pads.entries()) {
    const r = rng(S.seed * 131 + pi * 17 + 7);
    const area = Math.PI * P.R * P.R, { n, k } = thinned(P.set ? P.set.n : area * S.pad.density, D.share), h = P.set ? P.set.r[1] * .7 : P.R * S.pad.flat, wide = P.set ? P.set.r[2] / P.set.r[0] : .92, long = P.set ? 1.1 : 1.22, ph = P.ph, l1 = r() * 6, l2 = r() * 6, high = (P.c.y - lo) / Math.max(.1, hi - lo);
    side.crossVectors(P.along, UP); masses.push({ c: new T.Vector3(P.c.x, P.c.y + h * .35, P.c.z), r: new T.Vector3(P.R * 1.2, h * 1.3 + .2, P.R * 1.2), bough: P.bough });
    // one lump in the middle and smaller ones against it, so a pad is a cluster and no disc
    { const yaw = Math.atan2(-P.along.z, P.along.x), K = S.pad.core ?? 1, R = P.R * .74 * K; lumps.put(foot.copy(P.c).setY(P.c.y + h * .12), [R * long * .86, h * 1.15 * K, R * wide], yaw, .42 + .05 * high, P.flex, ph);
      for (let k = 0, a0 = r() * 6; k < 4; k++) { const a = a0 + k * 1.75 + r() * .5, q = R * (.42 + r() * .16); foot.copy(P.c).addScaledVector(P.along, Math.cos(a) * R * long * .66).addScaledVector(side, Math.sin(a) * R * wide * .66); foot.y += h * (.05 + r() * .5) * K; const tall = h * (.7 + r() * .35) * K, turn = r() * 6, tone = .40 + r() * .12; if (k < 3 || D.ring > .9) lumps.put(foot, [q * 1.15, tall, q], turn, tone, P.flex, ph); } }
    for (let i = 0; i < n; i++) {
      // golden-angle places, so the cover is even and the gaps are between pads, not in them
      const low = (i * .754878) % 1 < S.pad.under, u = (i + .5) / n, a = i * 2.39996 + (r() - .5) * .5, rho = Math.pow(low ? .45 + .55 * r() : u, S.pad.even ?? .42) /* (more of them toward the edge: the middle is solid; .5 lays them evenly) */, ca = Math.cos(a), sa = Math.sin(a), rim = 1 + .2 * Math.sin(3 * a + l1) + .13 * Math.sin(5 * a + l2);
      out.set(0, 0, 0).addScaledVector(P.along, ca * long).addScaledVector(side, sa * wide);
      foot.copy(P.c).addScaledVector(out, rho * P.R * .74 * rim); foot.y += low ? h * (-.1 - r() * .2) : h * (1.12 * (1 - rho * rho) + .16) + (r() - .5) * h * .2;
      out.normalize();
      const pitch = low ? -.12 - r() * .4 : .30 - rho * .85 + (r() - .5) * .3;
      dir.copy(out).multiplyScalar(Math.cos(pitch)); dir.y += Math.sin(pitch); dir.addScaledVector(side, (r() - .5) * .5);
      up.copy(UP).addScaledVector(out, .35 * rho).add(new T.Vector3((r() - .5) * .45, 0, (r() - .5) * .45));
      // (tops warm, undersides deep: that is what makes one see the tiers)
      const tone = low ? .02 + r() * .22 : .60 + .24 * (1 - rho * rho) + .06 * high + (r() - .5) * .24 + (rho > .8 ? .05 : 0);
      out.multiplyScalar(.25 + .75 * rho); out.y = low ? -.55 : 1.05 - rho * .45; out.normalize();
      sp.lay(foot, dir, up, (S.pad.spray[0] + r() * (S.pad.spray[1] - S.pad.spray[0])) * k * (rho > .75 ? .92 : 1), tone, out, P.flex, ph, low ? .3 + .5 * rho * rho : .28 + .72 * rho * rho);
    }
  }
  const crown = o.crown ? new T.Group() : root, wm = woodMaterial(S.wood, S.wind, o.name + '-wood'); o.patch?.wood?.(wm); if (o.crown) { crown.name = o.crown.name; crown.position.set(...o.crown.at); root.add(crown); }
  const hang = (m: T.Object3D, to: T.Object3D) => { if (to !== root) m.position.set(-o.crown!.at[0], -o.crown!.at[1], -o.crown!.at[2]); to.add(m); };
  const timber = (W: WoodRaw, name: string, to: T.Object3D) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(W.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(W.nor, 3)); g.setAttribute('aWood', new T.Float32BufferAttribute(W.wood, 4)); g.setIndex(W.idx); const m = new T.Mesh(g, wm); m.name = name; m.castShadow = m.receiveShadow = true; hang(m, to); };
  timber(trunk, o.name + '-wood', root); if (trunk !== wood) timber(wood, o.name + '-boughs', crown);
  const leaves = sp.build(S.leaf, S.wind, D, o.name + '-leaves', o.patch?.leaf), solid = lumps.build(S.leaf, S.wind, D, o.name + '-pads', o.patch?.leaf); hang(solid, crown); hang(leaves, crown);
  if (S.dapple) { const shade = dappleShade(S.dapple); leaves.customDepthMaterial = solid.customDepthMaterial = shade; }

  // leaves that let go: a few at a time, turning as they fall, down the wind; one lies still a moment before it is gone
  const F = S.falling, nf = Math.round(F.n * D.falling), fall = nf ? new T.InstancedMesh(leafGeometry(D.plain ? S.leaf.plain : S.leaf.shape), new T.MeshLambertMaterial({ side: T.DoubleSide, emissive: new T.Color(S.leaf.paint[1]), emissiveIntensity: .3 }), nf) : null;
  const fl = Array.from({ length: nf }, () => ({ p: new T.Vector3(), a: r() * 6, s: F.size * (.8 + r() * .5), wait: r() * F.every, lie: 0, turn: .7 + r() * 1.2 }));
  const from = (f: typeof fl[0]) => { const M = masses[Math.floor(r() * masses.length)]; f.p.set(M.c.x + (r() - .5) * M.r.x, M.c.y - M.r.y * .5, M.c.z + (r() - .5) * M.r.z); f.lie = 0; };
  if (fall) { fall.name = o.name + '-falling'; (fall.material as T.Material).name = fall.name; fall.frustumCulled = false; fl.forEach((f, i) => { from(f); fall.setColorAt(i, new T.Color(S.leaf.paint[1 + i % 3])); }); root.add(fall); }
  // (one that drifts right past the lens is not drawn: that near it is a flat red disc and no leaf)
  if (fall) { const fm = fall.material as T.Material; fm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'transformed *= smoothstep(1.6, 3., length((modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz));\n#include <project_vertex>'); }; fm.customProgramCacheKey = () => 'pf-falling'; }
  const rest = (p: T.Vector3) => { const b = o.lands?.bed; return b && Math.abs(p.x - b[0]) < b[2] && Math.abs(p.z - b[1]) < b[3] ? .04 : (o.lands?.y ?? 0) + .04; };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s3 = new T.Vector3();
  const tick = (dt: number) => {
    if (!fall) return;
    fl.forEach((f, i) => {
      if (f.wait > 0) { f.wait -= dt; m4.makeScale(0, 0, 0); fall.setMatrixAt(i, m4); return; }
      if (!f.lie && f.p.y > rest(f.p)) { f.a += dt * f.turn * 2; const g = Math.sin(f.a); f.p.y -= dt * (.55 + .35 * g * g); f.p.x += dt * (S.wind.dir[0] * .5 + g * .5); f.p.z += dt * (S.wind.dir[1] * .5 + Math.cos(f.a * .8) * .4); e.set(-Math.PI / 2 + g * .9, f.a * .6, Math.cos(f.a) * .5); }
      else { f.lie += dt; e.set(-Math.PI / 2, 0, f.a); if (f.lie > 4) { from(f); f.wait = r() * F.every; } }
      q.setFromEuler(e); m4.compose(f.p, q, s3.setScalar(f.s * Math.min(1, Math.max(.001, (4 - f.lie) * 2)))); fall.setMatrixAt(i, m4);
    });
    fall.instanceMatrix.needsUpdate = true;
  };
  tick(0); root.updateMatrixWorld(true);
  root.userData.pfCounts = { sprays: sp.count, pads: pads.length };   // (for a probe that finds the tree by its name)
  return { root, masses, tick, holds: pads.map(P => ({ at: P.tip, flex: P.flex, ph: P.ph })), counts: { sprays: sp.count, leaves: sp.count * (D.plain ? S.leaf.plainSpray : S.leaf.spray).length, pads: pads.length, woodTris: (wood.idx.length + (trunk !== wood ? trunk.idx.length : 0)) / 3, leafTris: sp.count * leaves.geometry.attributes.position.count / 3, padTris: lumps.count * solid.geometry.attributes.position.count / 3 } };
}

/** the masses as one unseen InstancedMesh under `name`, for whoever asks where a crown is (reads matrices and bounding sphere). A pad is flat and whoever asks takes each
 *  mark for a ball, so a pad is marked by seven small ones, one in the middle and six round it, and the air above and below it stays open */
export function massMarks(root: T.Object3D, masses: Mass[], name: string) {
  root.updateMatrixWorld(true);
  const im = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), masses.length * 7); im.name = name; im.visible = false;
  im.material.name = name; im.geometry.computeBoundingSphere(); const m = new T.Matrix4();
  masses.forEach((M, i) => { for (let k = 0; k < 7; k++) { const a = k * Math.PI / 3, d = k ? .56 : 0; im.setMatrixAt(i * 7 + k, m.makeScale(M.r.x * .56, Math.min(M.r.y, M.r.x * .56), M.r.z * .56).setPosition(M.c.x + Math.cos(a) * d * M.r.x, M.c.y, M.c.z + Math.sin(a) * d * M.r.z).premultiply(root.matrixWorld)); } }); im.computeBoundingSphere(); return im;
}

/** `drape`: sprays point out and down over a lip or a wall. `rise`: they stand up from the ground and arch over */
export interface MassSpec { at: V3; r: V3; way: 'drape' | 'rise'; n: number; size: [number, number]; /** lighter or darker as a whole */ tone?: number; /** a dark solid heart under the leaves, as a share of its size (none: leaves alone) */ heart?: number; /** how far out from its round the leaves stand (1: on it) */ over?: number }
/** one look of leaf over many masses: a hedge, a bed, hanging green. One draw for the leaves, one for the hearts if there are any; hands back a group */
export function buildPaintedMasses(list: MassSpec[], L: LeafLook, W: WindLook, o: { detail: Detail; name: string; seed: number; patch?: Patch }) {
  const sp = new Sprays(), lumps = new Lumps(), all = new T.Group(), r = rng(o.seed), foot = new T.Vector3(), dir = new T.Vector3(), up = new T.Vector3(), out = new T.Vector3();
  for (const M of list) {
    const { n, k } = thinned(M.n, o.detail.share), over = M.over ?? 1;
    if (M.heart) for (let j = 0, a0 = r() * 6; j < 4; j++) { const q = M.heart * (j ? .62 : .9), a = a0 + j * 2.1; foot.set(M.at[0] + (j ? Math.cos(a) * M.r[0] * .42 : 0), M.at[1] - M.r[1] * .25 + (j ? (r() - .4) * M.r[1] * .4 : 0), M.at[2] + (j ? Math.sin(a) * M.r[2] * .42 : 0)); lumps.put(foot, [M.r[0] * q, M.r[1] * q * 1.25, M.r[2] * q], r() * 6, (M.tone ?? 0) + .2, .25, M.at[0] * .7 + M.at[2]); }
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + r() * .5, u = (i + .5) / n, y = M.way === 'rise' ? 1 - u : 1 - u * 1.55, rr = Math.sqrt(Math.max(0, 1 - y * y));
      out.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
      if (M.way === 'rise') { foot.set(out.x * M.r[0] * .55, 0, out.z * M.r[2] * .55); dir.set(out.x * 1.1, .35 + y * 1.1, out.z * 1.1); up.set(-out.x, .9, -out.z); }
      else { foot.set(out.x * M.r[0] * .86 * over, out.y * M.r[1] * .86 * over, out.z * M.r[2] * .86 * over); dir.set(out.x, -.35 - (1 - y) * .3, out.z).addScaledVector(out, .3); up.copy(out).addScaledVector(UP, .3); }
      dir.x += (r() - .5) * .5; dir.z += (r() - .5) * .5; foot.x += M.at[0]; foot.y += M.at[1]; foot.z += M.at[2];
      sp.lay(foot, dir, up, (M.size[0] + r() * (M.size[1] - M.size[0])) * k, (M.tone ?? 0) + .10 + y * .66 + (r() - .5) * .22, out.clone().setY(out.y + .25).normalize(), .25, M.at[0] * .7 + M.at[2], .5 + .5 * Math.max(0, y));
    }
  }
  all.name = o.name; if (lumps.count) all.add(lumps.build(L, W, o.detail, o.name + '-hearts', o.patch)); all.add(sp.build(L, W, o.detail, o.name + '-leaves', o.patch)); return all;
}
