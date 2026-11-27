import * as T from 'three';

// The finishing look as data (task G, 27 Nov): which tone curve maps the frame's light to the screen, the grade
// over it, how the glow bleeds, how soft shadows fall, how far the painted-stroke filter smears, the air's height
// band, and a few small dressings. A game supplies two (`before`: the look as it was; `now`: the current look) and
// the address picks one: `look=0` the old one, anything else (the default) the new one, so the two can be compared
// on one machine in one reload. Every tier draws the same look; lower tiers do less of it, never a different one.
// (`look` is already in the study's own address as `look=sunlit`: the switch reads every `look`, so the old look
// is `…&look=0` added to an address that has `look=sunlit` in it.)

export type ToneCurve = 'aces' | 'agx' | 'neutral';

export interface Look {
  /** which curve maps the frame's light to the screen */
  tone: ToneCurve;
  /** multiplies every mood's exposure (the curves differ in how bright a mid grey comes out) */
  exposure: number;
  /** the grade over the tone-mapped frame (High's post pass; lower tiers do it inside each material):
   *  split toning (cool shade, warm light), saturation, an S-curve's strength */
  grade: { split: number; sat: number; curve: number };
  /** High's glow: what is brighter than `threshold` (scene light, before the tone curve) bleeds; strength by day
   *  and how much more when the lamps and stars are out; `nightThreshold`: the threshold when they are (the lit
   *  world is darker then, so lamps can bleed without the day's bright clouds and paving glowing); radius 0 tight
   *  … 1 wide; the tint of each of the five blur rings from tight to wide (a warm halation at the edges) */
  bloom: { threshold: number; nightThreshold: number; strength: number; night: number; radius: number; tint: [number, number, number][];
    /** the brightest scene light the glow takes in (the sun's disc and its core are far brighter: uncapped, they blow out
     *  into a white blob) */
    cap: number };
  /** shadow edge softness in texels of a 4096 map (a tier with a smaller map gets the same softness in metres) */
  shadowSoft: number;
  /** the painted shading's turn from shade to lit across a shadow's soft edge (shadow amounts 0 … 1; narrower is
   *  crisper: it re-sharpens what the soft filter blurred) */
  shadowEdge: [number, number];
  /** distance from the sun's shadow camera to its target (a low sun needs it further back to keep casters in) */
  sunDistance: number;
  /** the far painted-stroke filter's widest radius (pixels at 900 px tall) */
  paintMax: number;
  /** the air: 0 the moods' height band off, 1 as the moods author it */
  heightFog: number;
  /** the hero's own fill: each of the player character's materials glows by this share of its colour, so it keeps
   *  its whites and its colours in shade and against the light (0 none) */
  heroFill: number;
  /** things that fade near the lens blend by coverage (MSAA) instead of a screen-door pattern */
  smoothFade: boolean;
  /** the place name stays clear of the player's character and fades once read */
  quietPlace: boolean;
  /** lamps throw pools of light on the ground */
  lightPools: boolean;
  /** fallen petals gather under the blossom trees (else spread along the walks) */
  gatherPetals: boolean;
}

/** the new look unless the address says `look=0` */
export function lookIsNew(search: URLSearchParams = new URLSearchParams((window as any).__vlSearch ?? location.search)) {
  return !search.getAll('look').includes('0');
}

export function toneMappingOf(t: ToneCurve): T.ToneMapping {
  return t === 'agx' ? T.AgXToneMapping : t === 'neutral' ? T.NeutralToneMapping : T.ACESFilmicToneMapping;
}

// ── drawing things "as authored" under a tone curve ─────────────────────────────────────────────────────────────
// Sky, cloud banks and the cloud sea author their colours as seen. When a post pass tone-maps the whole frame they
// send their colour through the curve's inverse first (`vec3 untone(vec3 y)` in their shaders, written for ACES).
// `retone` swaps that function for the chosen curve's inverse. Inputs stay at or under .8 (as the ACES version).

const glMat = (cols: number[][]) => { // GLSL mat3(columns) → its inverse as GLSL
  const m = new T.Matrix3().set(cols[0][0], cols[1][0], cols[2][0], cols[0][1], cols[1][1], cols[2][1], cols[0][2], cols[1][2], cols[2][2]).invert();
  return `mat3(${m.elements.map(v => v.toFixed(8)).join(', ')})`;
};
const SRGB_TO_2020 = [[.6274, .0691, .0164], [.3293, .9195, .0880], [.0433, .0113, .8956]];
const REC2020_TO_SRGB = [[1.6605, -.1246, -.0182], [-.5876, 1.1329, -.1006], [-.0728, -.0083, 1.1187]];
const AGX_INSET = [[0.856627153315983, 0.137318972929847, 0.11189821299995], [0.0951212405381588, 0.761241990602591, 0.0767994186031903], [0.0482516061458583, 0.101439036467562, 0.811302368396859]];
const AGX_OUTSET = [[1.1271005818144368, -0.1413297634984383, -0.14132976349843826], [-0.11060664309660323, 1.157823702216272, -0.11060664309660294], [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405]];
const col = (c: number[][]) => `mat3(${c.flat().map(v => v.toFixed(8)).join(', ')})`;

const UNTONE: Record<ToneCurve, () => string> = {
  aces: () => '',   // the shaders' own
  // Khronos PBR Neutral (three's NeutralToneMapping), inverted: the highlight shoulder above .76, then the toe offset
  neutral: () => /* glsl */`vec3 untone(vec3 y) {
    vec3 c = clamp(y, 0., .8); float pk = max(c.r, max(c.g, c.b));
    if (pk > .76) c *= (.0576 / (1. - pk) + .52) / pk;
    float m = min(c.r, min(c.g, c.b)); float off = m < .04 ? sqrt(max(m, 0.)) * .4 - m : .04;
    return (c + off) / uExposure;
  }
`,
  // AgX (three's AgXToneMapping), inverted: matrices inverted here, the sigmoid by bisection
  agx: () => /* glsl */`vec3 vlAgxS(vec3 x) { vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232; }
  vec3 untone(vec3 y) {
    vec3 o = pow(max(${col(SRGB_TO_2020)} * clamp(y, 0., .8), 0.), vec3(1. / 2.2));
    vec3 s = ${glMat(AGX_OUTSET)} * o, lo = vec3(0.), hi = vec3(1.);
    for (int i = 0; i < 16; i++) { vec3 mid = (lo + hi) * .5; vec3 b = step(vlAgxS(mid), s); lo = mix(lo, mid, b); hi = mix(mid, hi, b); }
    vec3 c = exp2((lo + hi) * .5 * 16.499999 - 12.47393);
    return max(${col(REC2020_TO_SRGB)} * (${glMat(AGX_INSET)} * c), 0.) / uExposure;
  }
`,
};
const UNTONE_FN = /vec3 untone\(vec3 y\) \{[\s\S]*?\n\s*\}\n/;

/** give one shader material (sky, cloud banks, cloud sea) the chosen curve's inverse; false if it has none */
export function retone(m: T.Material, t: ToneCurve) {
  const s = m as T.ShaderMaterial;
  if (!s.isShaderMaterial || t === 'aces' || !UNTONE_FN.test(s.fragmentShader)) return false;
  s.fragmentShader = s.fragmentShader.replace(UNTONE_FN, UNTONE[t]());
  s.needsUpdate = true;
  return true;
}
/** every such material under a root */
export function retoneAll(root: T.Object3D, t: ToneCurve, also: T.Material[] = []) {
  let n = 0; const seen = new Set<T.Material>();
  const one = (m: T.Material) => { if (!seen.has(m)) { seen.add(m); if (retone(m, t)) n++; } };
  root.traverse(o => { const ms = (o as T.Mesh).material; if (ms) for (const m of Array.isArray(ms) ? ms : [ms]) one(m); });
  also.forEach(one);
  return n;
}

/** set a glow pass (three's UnrealBloomPass) to the look */
export function applyBloom(bloom: { threshold: number; radius: number; bloomTintColors: T.Vector3[]; materialHighPassFilter?: T.ShaderMaterial }, b: Look['bloom']) {
  bloom.threshold = b.threshold; bloom.radius = b.radius;
  // (the glow pass's own guard clamps what it takes in at 64; the look's cap replaces that number)
  const hp = bloom.materialHighPassFilter;
  if (hp && hp.fragmentShader.includes('clamp( texel.rgb, 0.0, 64.0 )')) { hp.fragmentShader = hp.fragmentShader.replace('clamp( texel.rgb, 0.0, 64.0 )', `clamp( texel.rgb, 0.0, ${b.cap.toFixed(2)} )`); hp.needsUpdate = true; }
  b.tint.forEach((c, i) => bloom.bloomTintColors[i]?.set(c[0], c[1], c[2]));
}
/** the glow for how dark it is (0 day … 1 lamps and stars out): strength and threshold */
export function bloomFor(b: Look['bloom'], night: number) {
  const k = Math.min(1, Math.max(0, night));
  return { strength: b.strength + b.night * k, threshold: b.threshold + (b.nightThreshold - b.threshold) * k };
}
