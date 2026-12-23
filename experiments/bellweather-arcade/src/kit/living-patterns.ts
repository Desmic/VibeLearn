import * as T from 'three';

// Living patterns: thin lines of light that run over a character's skin and change with what it feels, drawn by the
// character's own material from two baked fields, with no picture per feeling.
//
// The mesh carries (names below, copied there by the caller from wherever its file keeps them):
//   - `patternField` (vec2): u = distance over the skin from the pattern's source, in metres; v = the lane, 0..1, constant
//     along the way the light runs (round the source an angle, so lines are rays from it; on a limb the angle round
//     the limb), so a band of v is a stream;
//   - `patternMask` (vec4): r = where the fine cells may show (0..1), g = region code (0 trunk and legs, .25 arms,
//     .5 hands, .75 head and neck, 1 face), b = bend (unused here), a = 1.
// A look (data) says the colours, how the light travels (outward from the source, falling down the body like rain on
// glass, curling, straight and fast, drawn inward), how fast, how many lanes are lit and how wide, how far from the
// source it reaches, how much the cells light, how bright, how unsteady, and how much each region shows. `set` moves
// to a new look over a given time (every number flows; nothing snaps) and, if the look has a burst, sends one wave of
// light out from the source. `mute` darkens a band of the field (for a voice taken: the throat) while the rest runs on.
// `marks` adds up to four standing streams (an unlocked ability's sign): a colour on a range of regions.
// Cheap: a handful of hashes and one loop of four per pixel; `low` leaves the cells out.

export interface PatternLook {
  colour: string; colour2: string;
  /** relative weights of the ways the light travels */
  travel: { out?: number; fall?: number; curl?: number; straight?: number; inward?: number };
  /** how fast it travels (about metres a second along the skin) */
  speed: number;
  /** share of lanes lit (0..1) and a lit line's width (share of its lane, 0..1) */
  lanes: number; width: number;
  /** how far from the source the lines reach (metres over the skin) */
  reach: number;
  /** how strongly the cells light (0..1); the lines' brightness; unsteadiness (0..1) */
  cells: number; glow: number; flicker: number;
  /** how much each region shows: trunk and legs, arms, hands, head and neck, face */
  regions: [number, number, number, number, number];
  /** a wave of light sent out from the source when the look begins (its strength, 0: none) */
  burst?: number;
}
export interface PatternMark { colour: string; /** region codes from..to */ regions: [number, number]; lanes: number; glow: number; speed: number }

const LANES = 28;
const vertexHead = `attribute vec2 patternField; attribute vec4 patternMask; varying vec2 vPatField; varying vec4 vPatMask; varying float vPatY;`;
const vertexBody = `vPatField = patternField; vPatMask = patternMask; vPatY = position.y;`;
const fragmentHead = (low: boolean) => `
uniform float pT, pSpeed, pLanes, pWidth, pReach, pCells, pGlow, pFlicker, pMute, pBurst, pBurstK, pInward;
uniform vec3 pColA, pColB; uniform vec4 pTravel; uniform float pRegion[5]; uniform vec2 pMuteBand;
uniform vec4 pMarkCol[4]; uniform vec4 pMarkArea[4];
varying vec2 vPatField; varying vec4 vPatMask; varying float vPatY;
float pH(float x) { return fract(sin(x * 127.1 + 3.7) * 43758.5453); }
float pStreak(float ph) { float f = fract(ph); return smoothstep(0., .06, f) * pow(max(1. - f, 0.), 3.); }
// (task ZN1) for a skin that draws its own ground under the lines: where a line's bed lies, how many lanes a pixel is, and the throat gone dark
float patBed = 0., patThroat = 0., patAa = 1.;
vec3 livingPatterns() {
  float u = vPatField.x, v = vPatField.y, reg = vPatMask.g;
  float tw = pTravel.x + pTravel.y + pTravel.z + pTravel.w + pInward + 1e-4;
  float wig = (pTravel.z / tw) * 1.3 * sin(u * 22. - pT * pSpeed * 5. + floor(v * ${LANES}.) * 1.7);
  float lc = v * ${LANES}. + wig;
  float id = floor(lc), f = fract(lc), h = pH(id + 1.);
  float lit = smoothstep(1. - pLanes, 1. - pLanes + .05, h);
  // a line keeps at least ~1.5 px of width when the lanes are fine on screen, and gives up brightness instead
  float aa = max(fwidth(lc), 1e-4);
  float w = pWidth * (.6 + .8 * pH(id + 7.));
  float wpx = w * .5 / aa, cov = clamp(wpx / .75, .25, 1.);
  float line = (1. - smoothstep(max(wpx, .75), max(wpx, .75) + 1., abs(f - .5) / aa)) * cov;
  float tr = pTravel.x * pStreak(u * 4. - pT * pSpeed * 4. + h * 9.)
    + pTravel.y * pStreak(vPatY * 7. + pT * pSpeed * 5. + h * 13.)
    + pTravel.z * (.55 + .45 * sin(u * 14. - pT * pSpeed * 6. + h * 6.))
    + pTravel.w * pStreak(u * 2.5 - pT * pSpeed * 9. + h * 2.)
    + pInward * pStreak(u * 5. + pT * pSpeed * 5. + h * 9.);
  tr /= tw;
  float reachK = 1. - smoothstep(pReach - .12, pReach, u);
  float r4 = clamp(reg * 4., 0., 4.); int i0 = int(min(floor(r4), 3.));
  float rw = mix(pRegion[i0], pRegion[i0 + 1], r4 - float(i0));
  float band = smoothstep(pMuteBand.x - .03, pMuteBand.x, u) * (1. - smoothstep(pMuteBand.y, pMuteBand.y + .03, u)) * smoothstep(.6, .75, reg);
  float mute = 1. - pMute * band;
  float fl = 1. - pFlicker * .7 * step(.55, pH(floor(pT * 13.) + id * 3.));
  patBed = lit * reachK * rw * mute * (1. - smoothstep(max(w * .9 / aa, 1.3), max(w * .9 / aa, 1.3) * 1.7 + 1., abs(f - .5) / aa)) * clamp(w * .9 / aa / 1.1, .3, 1.) * min(1., pGlow) * step(u, 5.);   // (task ZN1)
  patThroat = pMute * band; patAa = aa;
  vec3 col = mix(pColA, pColB, step(.5, pH(id + 3.)));
  vec3 e = col * line * lit * tr * reachK * rw * mute * fl;
  ${low ? '' : `
  vec2 cg = vec2(u * 42., v * ${LANES}. * 1.6); vec2 ci = floor(cg), cf = fract(cg);
  float ch = pH(ci.x * 31. + ci.y * 7.);
  vec2 ca = max(fwidth(cg), vec2(1e-4));
  float edge = (1. - smoothstep(0., 1., min(min(cf.x, 1. - cf.x) / ca.x, min(cf.y, 1. - cf.y) / ca.y))) * clamp(.35 / max(ca.x, ca.y), 0., 1.);
  float twk = smoothstep(.55, 1., .5 + .5 * sin(pT * (1.5 + ch * 3.) + ch * 40.));
  e += mix(pColA, pColB, .5) * vPatMask.r * pCells * edge * twk * (.4 + .6 * rw) * mute;`}
  e += pColA * pBurstK * exp(-pow((u - pBurst) * 9., 2.)) * (.3 + .7 * rw);
  e *= pGlow;
  for (int k = 0; k < 4; k++) {
    vec4 A = pMarkArea[k];
    if (pMarkCol[k].a <= 0.) continue;
    float inR = smoothstep(A.x - .06, A.x, reg) * (1. - smoothstep(A.y, A.y + .06, reg));
    float mh = pH(id + 11. + float(k) * 5.);
    float ml = step(1. - A.z, mh) * (1. - smoothstep(max(.06 / aa, .75), max(.06 / aa, .75) + 1., abs(f - .5) / aa)) * clamp(.06 / aa / .75, .3, 1.);
    patBed = max(patBed, inR * step(1. - A.z, mh) * (1. - smoothstep(max(.2 / aa, 1.3), max(.2 / aa, 1.3) * 1.7 + 1., abs(f - .5) / aa)) * clamp(.2 / aa / 1.1, .3, 1.));   // (task ZN1: a mark has its bed too)
    e += pMarkCol[k].rgb * pMarkCol[k].a * inR * ml * (.45 + .55 * pStreak(u * 3. - pT * A.w * 4. + mh * 5.));
  }
  return e * (1. - pMute * band * .6);
}`;

/** a look's numbers, flattened for blending */
function flat(L: PatternLook, out: number[]) {
  const a = new T.Color(L.colour), b = new T.Color(L.colour2), t = L.travel;
  out.length = 0;
  out.push(a.r, a.g, a.b, b.r, b.g, b.b, t.out ?? 0, t.fall ?? 0, t.curl ?? 0, t.straight ?? 0, t.inward ?? 0,
    L.speed, L.lanes, L.width, L.reach, L.cells, L.glow, L.flicker, ...L.regions);
  return out;
}

export function createLivingPatterns(opts: { low?: boolean; muteBand?: [number, number] } = {}) {
  const U = {
    pT: { value: 0 }, pSpeed: { value: 0 }, pLanes: { value: 0 }, pWidth: { value: .3 }, pReach: { value: 0 }, pCells: { value: 0 },
    pGlow: { value: 0 }, pFlicker: { value: 0 }, pMute: { value: 0 }, pBurst: { value: -1 }, pBurstK: { value: 0 }, pInward: { value: 0 },
    pColA: { value: new T.Color() }, pColB: { value: new T.Color() }, pTravel: { value: new T.Vector4() },
    pRegion: { value: [0, 0, 0, 0, 0] }, pMuteBand: { value: new T.Vector2(...(opts.muteBand ?? [.12, .26])) },
    pMarkCol: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, pMarkArea: { value: [0, 1, 2, 3].map(() => new T.Vector4()) },
  };
  const now: number[] = [], want: number[] = [];
  let rate = 1, burstK = 0, burst = -1, muteNow = 0, muteWant = 0, first = true;
  const col = new T.Color();
  function apply() {
    const n = now;
    U.pColA.value.setRGB(n[0], n[1], n[2]); U.pColB.value.setRGB(n[3], n[4], n[5]);
    U.pTravel.value.set(n[6], n[7], n[8], n[9]); U.pInward.value = n[10];
    U.pSpeed.value = n[11]; U.pLanes.value = n[12]; U.pWidth.value = n[13]; U.pReach.value = n[14]; U.pCells.value = n[15];
    U.pGlow.value = n[16]; U.pFlicker.value = n[17];
    for (let i = 0; i < 5; i++) U.pRegion.value[i] = n[18 + i];
  }
  return {
    uniforms: U,
    /** draw the patterns on a material (Lambert or Standard): its emissive gets them */
    patch(m: T.Material, key: string) {
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r);
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vertexHead).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vertexBody);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + fragmentHead(!!opts.low))
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += livingPatterns();');
      };
      const k0 = m.customProgramCacheKey.bind(m);
      m.customProgramCacheKey = () => k0() + '-vl-pattern-' + key + (opts.low ? '-low' : '');
    },
    /** move to a look over `secs` (0: at once) */
    set(L: PatternLook, secs = 1.2) {
      flat(L, want);
      if (first || secs <= 0) { now.length = 0; now.push(...want); first = false; apply(); }
      rate = secs > 0 ? 3 / secs : 1e3;
      if (L.burst) { burst = 0; burstK = L.burst; }
    },
    /** the voice taken (0..1): the band of the field round the throat goes dark; the rest runs on */
    mute(k: number) { muteWant = T.MathUtils.clamp(k, 0, 1); },
    /** standing streams (up to four) */
    marks(list: PatternMark[]) {
      for (let i = 0; i < 4; i++) {
        const M = list[i];
        if (!M) { U.pMarkCol.value[i].set(0, 0, 0, 0); continue; }
        col.set(M.colour); U.pMarkCol.value[i].set(col.r, col.g, col.b, M.glow);
        U.pMarkArea.value[i].set(M.regions[0], M.regions[1], M.lanes, M.speed);
      }
    },
    /** `still` (reduced motion): the lines stand where they are, but a new look and a taken voice still arrive (task ZM1, MF2-R27) */
    update(dt: number, still = false) {
      if (!still) U.pT.value += dt;
      const k = 1 - Math.exp(-dt * rate);
      for (let i = 0; i < now.length; i++) now[i] += (want[i] - now[i]) * k;
      apply();
      if (burst >= 0) { burst += dt * 1.4; burstK *= Math.exp(-dt * 1.2); if (burst > 2) burst = -1; }
      U.pBurst.value = burst; U.pBurstK.value = burst >= 0 ? burstK : 0;
      muteNow += (muteWant - muteNow) * (1 - Math.exp(-dt * 2.5)); U.pMute.value = muteNow;
    },
    /** the current main colour and brightness (for pieces drawn by the caller: a crown's tips, a source's own light) */
    get colour() { return U.pColA.value; },
    get colour2() { return U.pColB.value; },
    get glow() { return U.pGlow.value; },
  };
}
export type LivingPatterns = ReturnType<typeof createLivingPatterns>;
