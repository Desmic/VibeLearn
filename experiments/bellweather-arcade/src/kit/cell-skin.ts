import * as T from 'three';
import type { LivingPatterns } from './living-patterns';

// A body made of millions of tiny plates that hold a shape together (task ZN1). One patch on a lit (Lambert) material:
//
//  - the surface is a mosaic of small irregular plates (a Voronoi of the rest pose, so it needs no picture and moves with every
//    bone), fine where the mesh says fine and larger, like scales, where it says so; each plate has its own tilt, so each
//    takes the light by itself, and a slow lean passes over them all as it does over a flock turning;
//  - two states of plate: raised (`light`) and closed (`deep`), the second dark with a film of colour that turns with the view.
//    Which plate is which follows `cellForm.x`, plate by plate and breathing, so a figure is drawn without an outline;
//  - lines of light (kit/living-patterns.ts) run between them on a bed of closed plates: light on a sunlit pale skin is lost,
//    light in a dark groove is not;
//  - what can happen to it: waves (a making, a ripple), the plates parting (`gap`: some of them are away), greyness that leaves
//    plate by plate (`back` 0..1), a side that takes up a neighbour's two colours, a side that goes pale and shuts, and a body
//    built or let go plate by plate (`form` 0..1).
// Far off, where a plate is smaller than a pixel, the plates' differences fade and the lean, the figure, the film and the lines stay.
//
// The mesh carries `cellForm` (vec4): x raised 0..1, y scale size (0 fine .. 1 large), z loose (extremities; for motes), w how much
// of the material's own painting to keep (1: a face). It reads living-patterns' two fields too (u: metres from the source).
// `low`: one size of plate, no film. Game-agnostic: colours and strengths are the caller's.

export interface CellSkinState {
  light: T.Color; warm: T.Color; deep: T.Color; film: number; plates: number; shimmer: number; pace: number; seamGlow: number; line: number;
  fill: number; rim: number; rimCol: T.Color; gap: number; thin: number;
  /** 0 .. 1 how grey the body is where its colour has not come back; `back` 0..1 how much has */
  grey: number; back: number; greyCol: T.Color;
  /** 0 nothing .. 1 whole */
  form: number;
}
export const CELL_NEAR = 2, CELL_WAVES = 3;

const HEAD = /* glsl */`
uniform float cT, cFilm, cPlates, cShim, cPace, cSeam, cLine, cFill, cRim, cGap, cGrey, cBack, cForm, cPaleK;
uniform vec3 cLight, cWarm, cDeep, cRimCol, cGreyCol, cPaint, cPaleCol; uniform vec4 cWave[${CELL_WAVES}]; uniform vec3 cWaveCol[${CELL_WAVES}];
uniform vec4 cNear[${CELL_NEAR}]; uniform vec3 cNearA[${CELL_NEAR}], cNearB[${CELL_NEAR}]; uniform float cNearBeat[${CELL_NEAR}]; uniform vec3 cPale;
varying vec3 vCellP, vCellN; varying vec4 vCellF; varying float vCellTip;
vec3 cH3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
// the plate this point is on: its three numbers, and how far (in plates) the nearest seam is
vec4 cPlate(vec3 p) {
  vec3 b = floor(p - .5), r1 = vec3(0.), r2 = vec3(0.), id = b; float d1 = 9., d2 = 9.;
  for (int i = 0; i < 8; i++) {
    vec3 c = b + vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1)), r = c + .5 + (cH3(c + 7.) - .5) * .62 - p; float d = dot(r, r);
    if (d < d1) { d2 = d1; r2 = r1; d1 = d; r1 = r; id = c; } else if (d < d2) { d2 = d; r2 = r; }
  }
  return vec4(cH3(id + 41.), dot(.5 * (r1 + r2), normalize(r2 - r1 + 1e-5)));
}`;

const BODY = (low: boolean, head: boolean) => /* glsl */`
{
  vec3 cP = vCellP; float cU = vPatField.x > 5. ? 1.1 + vCellTip * .5 : vPatField.x, keep = vCellF.w;
  float px = max(1e-5, length(fwidth(cP)));
  // -- the plate --
  const float SB = .021, SF = .0085;
  vec4 big = cPlate(cP / SB); float S = SB; vec4 pl = big;
  ${low ? '' : `if (vCellF.y + (big.x - .5) * .5 < .5) { pl = cPlate(cP / SF); S = SF; }`}
  float vis = 1. - smoothstep(.22, .75, px / S), aa = px / S;
  // -- the lean of the flock: a slow front that turns as it goes --
  float ph = dot(cP, vec3(5.1, 8.3, 3.7)) + 1.6 * sin(dot(cP, vec3(-6.2, 3.1, 7.4)) + cT * .31) - cPace;
  float lean = .5 + .5 * sin(ph + (pl.y - .5) * .9 * vis), crest = pow(lean, 7.);
  // -- waves --
  vec3 wE = vec3(0.); float wK = 0.;
  for (int i = 0; i < ${CELL_WAVES}; i++) { if (cWave[i].z <= .001) continue;
    // (x: how far from the source it has got; y: its width; z: strength; w: 0 everywhere, 1 / -1 the trunk's middle and the arm on that side)
    float side = cWave[i].w == 0. ? 1. : max(smoothstep(.2, .1, cU), step(.12, vPatMask.g) * step(vPatMask.g, .6) * step(0., cP.x * cWave[i].w));
    float g = exp(-pow((cU - cWave[i].x + (pl.z - .5) * .05) / cWave[i].y, 2.)) * cWave[i].z * side; wK += g; wE += cWaveCol[i] * g; }
  // -- raised or closed --
  float want = vCellF.x + cPlates + (lean - .5) * .16 + wK * .6;
  float up = mix(smoothstep(.22, .78, want), step(.5, want + (pl.x - .5) * .44), vis); up = max(up, keep);
  // -- whose colour: grey where it has not come back --
  float ord = clamp(cU / 1.5, 0., 1.) * .68 + big.y * .3 + .02, has = smoothstep(ord - .012, ord + .012, cBack * 1.02), grey = cGrey * (1. - has);
  float turning = cGrey * exp(-pow((ord - cBack * 1.02) / .035, 2.)) * step(.004, cBack) * step(cBack, .985);
  // -- colour --
  vec3 lightC = mix(cLight, cWarm, smoothstep(.45, .95, pl.y) * .75) * (.9 + .2 * pl.z), deepC = cDeep * (.72 + .6 * pl.z);
  lightC = mix(lightC, mix(cLight, cWarm, .45), 1. - vis);
  vec3 paint = clamp(diffuseColor.rgb / cPaint, 0., 1.35);
  ${head ? 'if (vPatField.x > 5.) { float strand = .82 + .18 * sin(cP.x * 190. + cP.z * 150. + sin(cP.y * 60.) * 1.6); lightC *= mix(.46, 1.06, smoothstep(.0, .75, vCellTip)) * strand; }\n  lightC = mix(lightC, cLight, keep * .8) * paint; deepC *= paint;' : 'lightC *= mix(1., clamp(dot(paint, vec3(.333)), .55, 1.15), .35);'}
  vec3 base = mix(deepC, lightC, up);
  float ndv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
  ${low ? 'vec3 film = vec3(.5);' : 'vec3 film = .5 + .5 * cos(6.2832 * (ndv * 1.15 + pl.x * .16 * vis + lean * .22 + vec3(.02, .36, .68)));'}
  base *= mix(vec3(1.), .5 + film, cFilm * mix(1., .5, up) * (1. - keep * .85) * (1. - grey));
  // -- a neighbour's colours on the side that faces them --
  vec3 nE = vec3(0.), facing = normalize(vec3(cP.x, 0., cP.z) * 2.2 + vCellN * .5 + 1e-4);
  float visB = 1. - smoothstep(.22, .75, px / SB);
  for (int i = 0; i < ${CELL_NEAR}; i++) { if (cNear[i].w <= .004) continue;
    // (a patch, whole at its heart and thinning plate by plate; its two colours lie in drifts)
    float f = dot(facing, cNear[i].xyz) + .3 * sin(cP.y * 13. + 2. + cT * .35), w = f * .8 + cNear[i].w * .8 - .9 - keep * .6;
    float t = mix(smoothstep(-.2, .3, w), step(big.x * .5 - .2, w), visB);
    float drift = .5 + .5 * sin(cP.y * 17. + cP.x * 9. + 2. * sin(cP.z * 14. + cT * .3)); vec3 nc = mix(cNearA[i], cNearB[i], mix(smoothstep(.45, .75, drift), step(.6, drift + (big.y - .5) * .5), visB)) * (.85 + .3 * pl.z);
    float beat = pow(.5 + .5 * sin(cT * cNearBeat[i] - cP.y * 7. + big.z * visB), 3.);
    t *= 1. - grey * .8; base = mix(base, nc, t * .92); nE += nc * t * (.10 + .5 * beat) * cNear[i].w; }
  // -- the side that goes pale and shuts --
  float pale = cPaleK * smoothstep(-.25, .5, dot(facing, cPale) + (pl.x - .5) * .5) * (1. - keep * .4);
  base = mix(base, cPaleCol * (.8 + .3 * pl.z), pale * .85);
  // -- grey --
  { float l = dot(base, vec3(.3, .59, .11)); base = mix(base, cGreyCol * (.35 + l * .9), grey * .94); }
  // -- the lines of light, on their dark bed --
  vec3 lines = livingPatterns(); float bed = clamp(patBed, 0., 1.);
  // (where the lanes open out, down the middle of a trunk, a line would be a broad bar: there it is let go)
  { float wide = mix(.04, 1., smoothstep(17., 29., patAa / px)); lines *= wide; bed *= wide; }
  base = mix(base, cDeep * .5, bed * .82 * (1. - grey)); lines *= cLine * (1. - grey * .8);
  base *= 1. - patThroat * .72;
  // (the source is set in closed plates, so its light is seen in the sun; the plates round it stand in a halo that breathes)
  float setting = 1. - smoothstep(.030, .052, cU + (pl.x - .5) * .012), halo = exp(-pow((cU - .062) / .02, 2.)) * (.6 + .4 * sin(cT * 1.9)); base = mix(base, cDeep * .35, setting * (1. - .5 * grey));
  // -- the seams, and what shows between the plates when some are away --
  float awayK = step(1. - cGap * .55 * (.35 + vCellF.z), pl.x) * step(.01, cGap) * (1. - keep);
  float gapW = .05 + .10 * cGap + pale * .05, seam = (1. - smoothstep(gapW, gapW + max(aa, .05), pl.w)) * vis * (1. - keep * .86);
  float open = max(seam, awayK * vis);
  base *= 1. - open * .62; base *= 1. + (smoothstep(gapW, .42, pl.w) - .55) * .22 * vis * (1. - keep);
  // -- each plate's own tilt, and the flock's: the light goes over them one by one --
  { vec3 tilt = (pl.xyz - .5) * .62 * vis * (1. - keep * .9) + vec3(sin(ph), cos(ph * .8 + 1.), 0.) * .13 * (1. - keep * .7);
    normal = normalize(normal + tilt * (1. - grey * .6)); }
  diffuseColor.rgb = base;
  float glint = crest * cShim * (1. - grey) * (1. - open) * (1. - pale), rimK = 1. - ndv;
  ${low ? '' : `#if NUM_DIR_LIGHTS > 0
  { float sp = pow(max(dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))), 0.), 46.); totalEmissiveRadiance += directionalLights[0].color * sp * (.10 + .34 * up) * (1. - keep * .8) * (1. - grey * .85) * mix(vec3(1.), film * 1.5, .4) * .32 * cShim; }
  #endif`}
  totalEmissiveRadiance += base * cFill + (base * .9 + film * .12) * glint * .42 * (1. - keep * .75)
    + cRimCol * pow(rimK, 2.6) * cRim * (1. - keep * .35) * (1. - grey * .7)
    + pColA * (halo * .55 + setting * .25) * (1. - grey * .85) * cLine * .5 + pColA * mix(.16 * (1. - keep), open, vis) * cSeam * (1. - grey) * exp(-cU * 1.1) + lines + nE + wE * (.35 + up) * (1. - keep * .6) + mix(pColA, vec3(1.), .4) * turning * .9;
}`;

/** the cells' parameters shared by every material of one body */
export function createCellSkin(pat: LivingPatterns, o: { low?: boolean; paint: T.ColorRepresentation; state: CellSkinState }) {
  const S = o.state, V4 = (n: number) => Array.from({ length: n }, () => new T.Vector4()), C3 = (n: number) => Array.from({ length: n }, () => new T.Color(0, 0, 0));
  const U = {
    cT: { value: 0 }, cFilm: { value: 0 }, cPlates: { value: 0 }, cShim: { value: 0 }, cPace: { value: 0 }, cSeam: { value: 0 }, cLine: { value: 1 }, cFill: { value: 0 }, cRim: { value: 0 },
    cGap: { value: 0 }, cThin: { value: 0 }, cGrey: { value: 0 }, cBack: { value: 1 }, cForm: { value: 1 }, cPaleK: { value: 0 }, cPale: { value: new T.Vector3(0, 0, -1) }, cPaleCol: { value: new T.Color('#cfd6e6') },
    cLight: { value: S.light }, cWarm: { value: S.warm }, cDeep: { value: S.deep }, cRimCol: { value: S.rimCol }, cGreyCol: { value: S.greyCol }, cPaint: { value: new T.Color(o.paint) },
    cWave: { value: V4(CELL_WAVES) }, cWaveCol: { value: C3(CELL_WAVES) }, cNear: { value: V4(CELL_NEAR) }, cNearA: { value: C3(CELL_NEAR) }, cNearB: { value: C3(CELL_NEAR) }, cNearBeat: { value: new Array(CELL_NEAR).fill(6) as number[] },
  };
  const waves = Array.from({ length: CELL_WAVES }, () => ({ t: 9, speed: 0, width: .1, k: 0, fade: 1 })); let nextWave = 0;
  return {
    pat, uniforms: U, state: S,
    /** (after pat.patch) `head`: the material's own painting (brows, lips) is kept under the plates, and it has `crownTip` */
    patch(m: T.Material, key: string, head = false) {
      const prev = m.onBeforeCompile, low = !!o.low;
      m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r); Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cellForm; uniform float cThin; varying vec3 vCellP, vCellN; varying vec4 vCellF; varying float vCellTip;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvCellP = position; vCellN = normal; vCellF = cellForm; vCellTip = ${head ? 'crownTip' : '0.'}; transformed -= normal * cThin * (1. - cellForm.w);`);
        // (the plates draw the lines themselves: they need to know where each lies)
        sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance += livingPatterns();', '').replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + HEAD)
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
            float cEdge = 0.; if (cForm < .999) { vec4 fp = cPlate(vCellP / .021); float o = (vCellP.y / 1.65) * .66 + fp.y * .33; if (o > cForm) discard; cEdge = 1. - smoothstep(0., .05, cForm - o); }`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + BODY(low, head) + '\ntotalEmissiveRadiance += mix(pColA, vec3(1.), .5) * cEdge * 1.6;');
      };
      const k0 = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => k0() + '-cells-' + key + (head ? 'h' : '') + (low ? '-low' : '');
    },
    /** a wave out from the source: `speed` m/s over the skin; `side` 1 / -1: down that arm only; it fades as it goes */
    wave(col: T.Color, w: { speed?: number; width?: number; k?: number; fade?: number; side?: number } = {}) {
      const i = nextWave; nextWave = (nextWave + 1) % CELL_WAVES; waves[i] = { t: 0, speed: w.speed ?? 1.6, width: w.width ?? .09, k: w.k ?? 1, fade: w.fade ?? 1.2 }; U.cWave.value[i].w = w.side ?? 0; U.cWaveCol.value[i].copy(col);
    },
    /** the side toward `dir` (rest space) takes up two colours, at `k` 0..1, to their rhythm (rad/s) */
    near(i: number, dir: T.Vector3 | null, k: number, a?: T.Color, b?: T.Color, beat = 6) { const N = U.cNear.value[i]; if (dir) N.set(dir.x, dir.y, dir.z, k); else N.w = k; if (a) U.cNearA.value[i].copy(a); if (b) U.cNearB.value[i].copy(b); U.cNearBeat.value[i] = beat; },
    /** the side toward `dir` goes pale and its plates shut */
    pale(dir: T.Vector3 | null, k: number) { if (dir) U.cPale.value.copy(dir); U.cPaleK.value = k; },
    update(dt: number) {
      // (the pace is summed, so a change of pace never jumps the front)
      U.cT.value += dt; U.cPace.value += dt * S.pace; U.cFilm.value = S.film; U.cPlates.value = S.plates; U.cShim.value = S.shimmer; U.cSeam.value = S.seamGlow; U.cLine.value = S.line; U.cFill.value = S.fill; U.cRim.value = S.rim;
      U.cGap.value = S.gap; U.cThin.value = S.thin; U.cGrey.value = S.grey; U.cBack.value = S.back; U.cForm.value = S.form;
      waves.forEach((w, i) => { const W = U.cWave.value[i]; w.t += dt; W.x = w.t * w.speed; W.y = w.width; W.z = W.x > 2.4 ? 0 : w.k * Math.exp(-w.t * w.fade); });
    },
  };
}
export type CellSkin = ReturnType<typeof createCellSkin>;
