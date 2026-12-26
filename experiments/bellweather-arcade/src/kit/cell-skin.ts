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
// A body whose plates are SCULPTED (task ZM1) gives them by three pictures instead of the mosaic (`CellSculpt`): each plate's three
// numbers, a form picture (r raised 0..1, g how far to the plate's edge, 0..6 mm, b the carving's own shading), and its normal map (task ZM1)
// (drawn by the material as usual). Everything above then happens to the plates that were carved, and close up each is seen to be (task ZM1)
// made of cells again. A painted face with `mask` keeps its painting's alpha as "made of closed plates here" (brows, lashes). (task ZM1)
// On carved plates `cellForm.x` says how far the carving gives way to the cells (0 plates .. 1 one skin of cells): broad plates side by side read as scales. (task ZM1)
// Its four corners are flat swatches for what is not skin (a mouth's inside, teeth): those are drawn plain, with no cells. (task ZM1)
// `low`: one size of plate, no film. Game-agnostic: colours and strengths are the caller's.

export interface CellSkinState {
  light: T.Color; warm: T.Color; deep: T.Color; film: number; plates: number; shimmer: number; pace: number; seamGlow: number; line: number;
  fill: number; rim: number; rimCol: T.Color; gap: number; thin: number;
  /** (task ZM1) pieces of him that are away: how many (0 .. 1) off one arm, and off the whole trunk and both arms; `home`: they are coming back, each lit as it sits down */
  lent?: { arm: number; all: number; home: boolean };
  /** 0 .. 1 how grey the body is where its colour has not come back; `back` 0..1 how much has */
  grey: number; back: number; greyCol: T.Color;
  /** 0 nothing .. 1 whole */
  form: number;
}
export const CELL_NEAR = 2, CELL_WAVES = 3;
/** a sculpted body's plates, in the material's normal map's uv; or `mask`: a face's painting, whose alpha is 0 where he is closed plates (task ZM1) */
export type CellSculpt = { plates: T.Texture; form: T.Texture } | { mask: true };   // (task ZM1)

const HEAD = /* glsl */`
uniform float cHeart /* (task SB3) */, cT, cFilm, cPlates, cShim, cPace, cSeam, cLine, cFill, cRim, cGap, cGrey, cBack, cForm, cPaleK, cMost; uniform vec3 cLent;   // (task ZM1)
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

const BODY = (low: boolean, head: boolean, atlas = false, face = false) => /* glsl */`   // (task ZM1)
{
  vec3 cP = vCellP; float cU = vPatField.x > 5. ? 1.1 + vCellTip * .5 : vPatField.x, keep = vCellF.w;
  float px = max(1e-5, length(fwidth(cP)));
  ${face ? 'vec3 cN0 = normal;' : ''}   // (task ZM1)
  // -- the plate --
  ${atlas ? `vec3 sF = texture2D(cFormMap, vNormalMapUv).rgb; const float SB = .02; vec4 pl = vec4(texture2D(cPlateMap, vNormalMapUv).xyz, sF.g * .3), big = pl; float S = mix(.011, .03, vCellF.y);` : `const float SB = ${face ? '.0105' : '.021'}, SF = ${face ? '.0044' : '.0085'};`}   // (task ZM1)
  ${face ? 'float mask = cFaceMask; keep *= mix(.25, 1., mask);' : ''}   // (task ZM1)
  ${atlas ? '' : 'vec4 big = cPlate(cP / SB); float S = SB; vec4 pl = big;'}   // (task ZM1)
  ${(low && !face) || atlas ? '' : `if (vCellF.y + (big.x - .5) * .5 < .5) { pl = cPlate(cP / SF); S = SF; }`}   // (task ZM1)
  float vis = 1. - smoothstep(.22, .75, px / S), aa = px / ${atlas ? 'SB' : 'S'};   // (task ZM1)
  ${face ? 'float lid = clamp((vCellF.w - 1.) * 4., 0., 1.); keep = mix(min(keep, 1.), .35, lid); float visF = vis;' : ''}   // (task ZM1, R1: skin that is drawn out as a lid carries no plates: they would be stretched into streaks) (task ZT1: not any more: they are laid on it where it now is, vCellP below)
  ${(atlas || face) && !low ? `// (task ZM1, his words of 22 Dec: millions of them) the cells double in size as he goes from the lens, so they are always seen as cells: never one flat plate
  float sz = clamp(log2(max(px * 3.4 / .0026, 1.)), 0., 2.), sf = smoothstep(.25, .75, fract(sz)), SC = .0026 * exp2(floor(sz)); vec4 cell = cPlate(cP / SC); if (sf > .001) cell = mix(cell, cPlate(cP / (SC * 2.)), sf); SC *= 1. + sf;   // (task ZM1)
  float cellK = (1. - smoothstep(.24, .62, px / SC)) * (1. - keep * .8) * ${face ? 'mix(.5, .7, lid)' : '1.'};   // (task ZM1)
  ${atlas ? 'pl.w = max(0., pl.w + (cell.x - .5) * .15 * cellK * smoothstep(.0, .05, pl.w));' : ''}   // (task ZM1: a plate's edge is a row of them, not a cut)` : ''}   // (task ZM1)
  ${atlas ? `float calm = ${low ? '0.' : 'vCellF.x * cellK'}; normal = normalize(mix(normal, nonPerturbedNormal, calm * .75)); pl.xyz = mix(pl.xyz, vec3(.5), calm * .8);` : ''}   // (task ZM1: one skin of cells, not scales; ZM1-R21, R24: only as far as the cells are there to be seen, or nothing takes the plates' place)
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
  float want = ${atlas ? 'mix(.1, .95, sF.r)' : 'vCellF.x'} + cPlates + (lean - .5) * .16 + wK * .6;   // (task ZM1)
  // (carved plates: the edge between raised and closed is the form picture's own smooth line, about a pixel wide) (task ZM1, R14)
  ${atlas ? `float wantR = want + (pl.x - .5) * .34${low ? '' : ' + (cell.y - .5) * .5 * cellK'}, wantW = clamp(fwidth(sF.r) * .8, .02, .3);` : ''}   // (task ZM1, R14; supervisor 23 Dec 19:40: the outer quotes are backticks, it held an expression and stopped every type check)
  float up = mix(smoothstep(.22, .78, want), ${atlas ? 'smoothstep(.5 - wantW, .5 + wantW, wantR)' : 'step(.5, want + (pl.x - .5) * .44)'}, vis); up = max(up, keep);${face ? ' up *= mask;' : ''}   // (task ZM1)
  // -- whose colour: grey where it has not come back --
  float ord = clamp(cU / 1.5, 0., 1.) * .68 + big.y * .3 + .02, has = smoothstep(ord - .012, ord + .012, cBack * 1.02), grey = cGrey * (1. - has);
  ${face ? 'has = smoothstep(.12, .8, cBack); grey = cGrey * (1. - has);' : ''}   // (task ZT1, V6-20) his face takes its colour back whole and slowly: by distance it stopped half way, a dark patch with a hard rim on each temple
  float turning = ${face ? '0. * ' : ''}cGrey * exp(-pow((ord - cBack * 1.02) / .035, 2.)) * step(.004, cBack) * step(cBack, .985);
  // -- colour --
  vec3 lightC = mix(cLight, cWarm, smoothstep(.45, .95, pl.y) * .75) * (.9 + .2 * pl.z), deepC = cDeep * (.72 + .6 * pl.z);
  lightC = mix(lightC, mix(cLight, cWarm, .45), 1. - vis);
  vec3 paint = ${atlas ? 'vec3(1.)' : face ? 'mix(vec3(1.), clamp(diffuseColor.rgb / cPaint, 0., 1.35), mask * (1. - .85 * lid))' : 'clamp(diffuseColor.rgb / cPaint, 0., 1.35)'};   // (task ZM1)
  ${head && atlas ? 'lightC *= mix(1., mix(.58, 1.1, smoothstep(.0, .6, vCellTip)), smoothstep(0., .06, vCellTip));' : head ? 'if (vPatField.x > 5.) { float strand = .82 + .18 * sin(cP.x * 190. + cP.z * 150. + sin(cP.y * 60.) * 1.6); lightC *= mix(.46, 1.06, smoothstep(.0, .75, vCellTip)) * strand; }\n  lightC = mix(lightC, cLight, keep * .8) * paint; deepC *= paint;' : 'lightC *= mix(1., clamp(dot(paint, vec3(.333)), .55, 1.15), .35);'}   // (task ZM1)
  vec3 base = mix(deepC, lightC, up);
  float ndv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); // (task AP2)
  float farK = ${head ? '0.' : 'smoothstep(1.9, 3.6, length(vViewPosition))'}; // (task AP2) retain the nearest machine detail; quiet lit grooves before they become a net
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
    // (task ZM1, HA1-D2) no darker than half of what it lies on: a dark cloth's colour in light plates read as holes in him
    nc *= max(1., .5 * dot(base, vec3(.3, .59, .11)) / max(dot(nc, vec3(.3, .59, .11)), .02));   // (task ZM1)
${head && !atlas ? `    // (task ZM1, HA1-D2) on a painted face it is their light on his cheek, soft, never plates of another colour
    if (vPatField.x < 5.) { vec3 hue = nc / max(max(nc.r, nc.g), max(nc.b, .02)); float soft = smoothstep(-.35, .75, f * .8 + cNear[i].w * .8 - .75) * (1. - grey * .8);
      base *= mix(vec3(1.), mix(vec3(1.), hue, .5) * 1.06, soft); nE += hue * soft * .035 * cNear[i].w; continue; }` : ''}   // (task ZM1)
    ${atlas ? 't = smoothstep(-.25, .45, w) * mix(.62, .25 + .45 * big.x, visB); nc = mix(nc, mix(cNearA[i], cNearB[i], smoothstep(.2, .9, drift)) * max(1., .5 * dot(base, vec3(.3, .59, .11)) / max(dot(mix(cNearA[i], cNearB[i], smoothstep(.2, .9, drift)), vec3(.3, .59, .11)), .02)), .7);' : ''}   // (task ZM1, R5: on carved plates a wash, each plate taking its own share, never a torn patch)
    float beat = pow(.5 + .5 * sin(cT * cNearBeat[i] - cP.y * 7. + big.z * visB), 3.);
    t *= 1. - grey * .8; base = mix(base, nc, t * .92); nE += nc * t * (.10 + .5 * beat) * cNear[i].w; }
  // -- the side that goes pale and shuts --
  float pale = cPaleK * smoothstep(-.25, .5, dot(facing, cPale) + (pl.x - .5) * .5) * (1. - keep * .4);
  base = mix(base, cPaleCol * (.8 + .3 * pl.z), pale * .85);
  // -- grey --
  { float l = dot(base, vec3(.3, .59, .11)); base = mix(base, cGreyCol * (${head ? '.16 + l * 1.18' : '.08 + l * .7 + .62 * up'}), grey * .94); } // (task AP2) preserve light plates over a dark bed when colour is taken
  // -- the lines of light, on their dark bed --
  vec3 lines = livingPatterns(); float bed = clamp(patBed, 0., 1.);
  // (where the lanes open out, down the middle of a trunk, a line would be a broad bar: there it is let go)
  { float wide = mix(.04, 1., smoothstep(17., 29., patAa / px)); lines *= wide; bed *= wide; }
  // (carved plates: the light runs in the grooves between them, and only glances over the plates themselves) (task ZM1)
  ${atlas ? 'float gro = mix(.45, 1. - smoothstep(.05, .13, pl.w), vis); lines *= mix(.16, 1.9, gro); bed *= mix(.10, 1., gro);' : ''}   // (task ZM1)
  base = mix(base, cDeep * .5, bed * .82 * (1. - grey)); lines *= cLine * (1. - grey * .8);
  ${face ? '' : 'base *= 1. - patThroat * .72;'}   // (task ZT1, V6-20) the dark throat of a voice taken stays on the throat: on the head its band lay over jaw and temple, a hard dark patch in profile
  // (the source is set in closed plates, so its light is seen in the sun; the plates round it stand in a halo that breathes)
  float setting = 1. - smoothstep(.030, .052, cU + (pl.x - .5) * .012), halo = exp(-pow((cU - .062) / .02, 2.)) * (.6 + .4 * sin(cT * 1.9)); base = mix(base, cDeep * .35, setting * (1. - .5 * grey));
  ${atlas ? 'base *= mix(1., clamp(sF.b * 1.5, .3, 1.35), (.9 - .6 * calm) * (1. - .35 * grey) * (1. - .5 * farK)) * mix(1., .74 + .26 * smoothstep(.0, .14, pl.w), vis * (1. - .85 * calm));' : ''}   // (task AP2) soften stone-like carving in the drained state
  // -- the seams, and what shows between the plates when some are away --
  float awayK = step(1. - cGap * .55 * (.35 + vCellF.z), pl.x) * step(.01, cGap) * (1. - keep);
  float gapW = .05 + .10 * cGap + pale * .05, seam = (1. - smoothstep(gapW, gapW + max(aa, .05), pl.w)) * vis * (1. - keep * .86)${atlas ? ' * (1. - .85 * calm)' : ''} * (1. - .8 * grey) * (1. - .8 * farK);   // (task AP2) no black web over grey plates
  float open = max(seam, awayK * vis);
  base *= 1. - open * ${atlas ? 'mix(.62, .40, up)' : '.62'};${face ? ' { float hold = (1. - visF) * (1. - smoothstep(.3, 1.1, px / SB)) * (1. - keep) * (1. - lid); base *= 1. - hold * (.20 * (1. - smoothstep(.10, .10 + max(px / SB, .08), big.w)) - .10 * (big.y - .5)); }' : ''}   // (task ZM1, R11: small on the screen, temples and jaw keep a faint pattern, or his face reads as bare skin)
  base *= 1. + (smoothstep(gapW, .42, pl.w) - .55) * .22 * vis * (1. - keep)${atlas ? ' * (1. - calm)' : ''} * (1. - .8 * farK);   // (task AP2) broad plates keep their silhouette while fine relief recedes
  // -- each plate's own tilt, and the flock's: the light goes over them one by one --
  ${(atlas || face) && !low ? 'base *= 1. - cellK * (.34 * (1. - smoothstep(.03, .10 + px / SC, cell.w)) - .26 * (cell.x - .5));' : ''}   // (task ZM1)
  { vec3 tilt = ((pl.xyz - .5) * ${atlas ? '.24' : face ? '.34' : '.62'}${(atlas || face) && !low ? ' + (cell.xyz - .5) * .46 * cellK' : ''}) * ${(atlas || face) && !low ? 'max(vis, cellK)' : 'vis'} * (1. - keep * .9) + vec3(sin(ph), cos(ph * .8 + 1.), 0.) * .13 * (1. - keep * .7);   // (task ZM1)
    normal = normalize(normal + tilt * (1. - grey * .6)); }
  // -- the pieces that have gone out of him: dark beds with lit edges where they sat, and a spark as each sits down again -- (task ZM1)
  float lentR = max(cLent.x * step(.12, vPatMask.g) * step(vPatMask.g, .6) * step(0., cP.x), cLent.y * step(.03, cU) * step(cU, .75)) * (1. - keep) * ${head ? '0.' : '1.'}, lentA = lentR * .62;
  float lentK = mix(lentA * .7, step(pl.x, lentA) * step(.01, lentA), vis), lentE = lentK * vis * (1. - smoothstep(.02, .02 + max(aa, .06), pl.w)), lentHome = cLent.z * step(.01, lentR) * exp(-pow(max(0., pl.x - lentA) / .05, 2.)) * (1. - lentK) * vis;
  base = mix(base, cDeep * .16, lentK); 
  diffuseColor.rgb = base;
  float glint = crest * cShim * (1. - grey) * (1. - open) * (1. - pale), rimK = 1. - ndv;
  ${low ? '' : `#if NUM_DIR_LIGHTS > 0
  { float sp = pow(max(dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))), 0.), 46.); totalEmissiveRadiance += directionalLights[0].color * sp * (.10 + .34 * up) * (1. - keep * .8) * (1. - grey * .85) * mix(vec3(1.), film * 1.5, .4) * .32 * cShim; }
  #endif`}
  totalEmissiveRadiance += base * cFill + (base * .9 + film * .12) * glint * .42 * (1. - keep * .75)${atlas ? ' * (.35 + .65 * up)' : ''}
    + cRimCol * pow(rimK, 2.6) * cRim * (1. - keep * .35) * (1. - grey * .7)
    + pColA * (halo * .55 + setting * .25) * (1. - grey * .85) * cLine * .5 + pColA * mix(.16 * (1. - keep), open, vis) * cSeam * (1. - grey) * (1. - .85 * farK) * exp(-cU * 1.1) + lines + nE + wE * (${atlas ? '.10' : '.35'} + up) * (1. - keep * .6) + mix(pColA, vec3(1.), .4) * turning * .9; // (task AP2) lit seams fade at middle distance
  // (task ZM1) and they are at work: here and there one lights and goes out, more of them where the slow front passes
  ${(atlas || face) && !low ? 'float tw = fract(cell.z * 7. + cT * (.10 + .16 * cell.y)), lit = pow(max(0., 1. - abs(tw * 2. - 1.) * 3.), 2.) * step(.55, cell.x) * cellK * (.22 + crest) * (1. - open); totalEmissiveRadiance += mix(pColA, cWarm, .45 + .4 * up) * lit * .55 * cShim * (1. - grey);' : ''}   // (task ZM1)
  totalEmissiveRadiance *= 1. - lentK * .9; totalEmissiveRadiance += cWarm * (lentE * .55 + lentHome * .7) * (1. - grey);   // (task ZM1)
  // (his own light has a ceiling, lower over the face: a joy, a pulse and a wave together washed out his smile and his whole chest) (task ZM1, G06)
  { float most = cMost * ${head ? 'mix(1., .5, step(vCellTip, .02))' : '1.'}, l = max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b)); totalEmissiveRadiance *= most * (1. - exp(-l / most)) / max(l, 1e-4); }
  // (task SB3, R4) his chest light seen from any side: the cells of his trunk warm to gold and shine, most at his outline. Over the ceiling: under it, on his cream back, it could not be told from the sun
  { float hk = cHeart * exp(-pow((vCellP.y - 1.16) / .24, 2.)) * ${head ? '.12' : '1.'}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .58, .14), .34 * min(1., hk)); totalEmissiveRadiance += vec3(1., .60, .16) * hk * (.06 + 1.15 * pow(rimK, 1.8) + .22 * crest); }   // (task SB3, R4; task ZP1, AP2-02: it lights his chest and his outline, his plates and his face stay his own)
  ${face ? 'if (cPlain) { diffuseColor.rgb = mix(cOwn, vec3(dot(cOwn, vec3(.3, .6, .1))), grey); normal = cN0; totalEmissiveRadiance = diffuseColor.rgb * cFill; }' : ''}   // (task ZM1)
}`;

/** the cells' parameters shared by every material of one body */
/** (task SB3, R4) his chest and back brighten, 0..1: his own skin, so it is seen from behind him too (city/pieces-place.ts sets it) */
export const CELL_HEART = { value: 0 };   // (task SB3)
export function createCellSkin(pat: LivingPatterns, o: { low?: boolean; paint: T.ColorRepresentation; state: CellSkinState }) {
  const S = o.state, V4 = (n: number) => Array.from({ length: n }, () => new T.Vector4()), C3 = (n: number) => Array.from({ length: n }, () => new T.Color(0, 0, 0));
  const U = {
    cHeart: CELL_HEART /* (task SB3) */, cT: { value: 0 }, cFilm: { value: 0 }, cPlates: { value: 0 }, cShim: { value: 0 }, cPace: { value: 0 }, cSeam: { value: 0 }, cLine: { value: 1 }, cFill: { value: 0 }, cRim: { value: 0 },
    cGap: { value: 0 }, cThin: { value: 0 }, cGrey: { value: 0 }, cBack: { value: 1 }, cForm: { value: 1 }, cPaleK: { value: 0 }, cMost: { value: 1e3 }, cLent: { value: new T.Vector3() } /* (task ZM1) */, cPale: { value: new T.Vector3(0, 0, -1) }, cPaleCol: { value: new T.Color('#cfd6e6') },
    cLight: { value: S.light }, cWarm: { value: S.warm }, cDeep: { value: S.deep }, cRimCol: { value: S.rimCol }, cGreyCol: { value: S.greyCol }, cPaint: { value: new T.Color(o.paint) },
    cWave: { value: V4(CELL_WAVES) }, cWaveCol: { value: C3(CELL_WAVES) }, cNear: { value: V4(CELL_NEAR) }, cNearA: { value: C3(CELL_NEAR) }, cNearB: { value: C3(CELL_NEAR) }, cNearBeat: { value: new Array(CELL_NEAR).fill(6) as number[] },
  };
  const waves = Array.from({ length: CELL_WAVES }, () => ({ t: 9, speed: 0, width: .1, k: 0, fade: 1 })); let nextWave = 0;
  return {
    pat, uniforms: U, state: S,
    /** (after pat.patch) `head`: the material's own painting (brows, lips) is kept under the plates, and it has `crownTip` */
    patch(m: T.Material, key: string, head = false, sculpt?: CellSculpt) {   // (task ZM1)
      const prev = m.onBeforeCompile, low = !!o.low, atlas = !!sculpt && 'plates' in sculpt, face = !!sculpt && !atlas;   // (task ZM1)
      m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r); Object.assign(sh.uniforms, U); if (sculpt && 'plates' in sculpt) { sh.uniforms.cPlateMap = { value: sculpt.plates }; sh.uniforms.cFormMap = { value: sculpt.form }; }   // (task ZM1)
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cellForm; uniform float cThin; varying vec3 vCellP, vCellN; varying vec4 vCellF; varying float vCellTip;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvCellP = position; vCellN = normal; vCellF = cellForm; vCellTip = ${head ? 'crownTip' : '0.'}; transformed -= normal * cThin * (1. - cellForm.w);`)
          // (task ZT1) skin drawn out as a lid takes its cells from where it has come to, so they are never stretched: a shut lid is scaled like the face round it
          .replace('#include <morphtarget_vertex>', '#include <morphtarget_vertex>' + (face ? '\nfloat drawn = smoothstep(.0015, .008, length(transformed - position)); if (cellForm.w > 1.) vCellF.w = mix(.62, cellForm.w, drawn); vCellP = mix(position, transformed, clamp((cellForm.w - 1.) * 4., 0., 1.));' : ''));   // (task ZT1: only a lid that has come down is a lid; over an open eye it is quiet skin)
        // (the plates draw the lines themselves: they need to know where each lies)
        sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance += livingPatterns();', '').replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + (atlas ? 'uniform sampler2D cPlateMap, cFormMap;\n' : '') + HEAD)   // (task ZM1)
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
            float cEdge = 0.; if (cForm < .999) { vec4 fp = cPlate(vCellP / .021); float o = (vCellP.y / 1.65) * .66 + fp.y * .33; if (o > cForm) discard; cEdge = 1. - smoothstep(0., .05, cForm - o); }`)
          // (the painting's alpha is read and put back before anything can cut by it: the near fade's dither made holes of his brows) (task ZM1)
          .replace('#include <map_fragment>', '#include <map_fragment>' + (face ? '\nfloat cFaceMask = clamp(diffuseColor.a / max(opacity, .001), 0., 1.); diffuseColor.a = opacity; vec2 cCorner = abs(vMapUv - .5); bool cPlain = min(cCorner.x, cCorner.y) > .445; vec3 cOwn = diffuseColor.rgb;' : ''))   // (task ZM1)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + BODY(low, head, atlas, face) + '\ntotalEmissiveRadiance += mix(pColA, vec3(1.), .5) * cEdge * 1.6;');   // (task ZM1)
      };
      const k0 = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => k0() + '-cells-' + key + (head ? 'h' : '') + (atlas ? '-atlas' : face ? '-face' : '') + (low ? '-low' : '');   // (task ZM1)
    },
    /** a wave out from the source: `speed` m/s over the skin; `side` 1 / -1: down that arm only; it fades as it goes */
    wave(col: T.Color, w: { speed?: number; width?: number; k?: number; fade?: number; side?: number } = {}) {
      const i = nextWave; nextWave = (nextWave + 1) % CELL_WAVES; waves[i] = { t: 0, speed: w.speed ?? 1.6, width: w.width ?? .09, k: w.k ?? 1, fade: w.fade ?? 1.2 }; U.cWave.value[i].w = w.side ?? 0; U.cWaveCol.value[i].copy(col);
    },
    /** the side toward `dir` (rest space) takes up two colours, at `k` 0..1, to their rhythm (rad/s) */
    near(i: number, dir: T.Vector3 | null, k: number, a?: T.Color, b?: T.Color, beat = 6) { const N = U.cNear.value[i]; if (dir) N.set(dir.x, dir.y, dir.z, k); else N.w = k; if (a) U.cNearA.value[i].copy(a); if (b) U.cNearB.value[i].copy(b); U.cNearBeat.value[i] = beat; },
    /** the side toward `dir` goes pale and its plates shut */
    pale(dir: T.Vector3 | null, k: number) { if (dir) U.cPale.value.copy(dir); U.cPaleK.value = k; },
    /** `still` (reduced motion): his own drift stands, but a wave still ages and fades, or its glow would never go (task ZM1, CR3b-03) */
    update(dt: number, still = false) {
      // (the pace is summed, so a change of pace never jumps the front)
      if (!still) { U.cT.value += dt; U.cPace.value += dt * S.pace; } U.cFilm.value = S.film; U.cPlates.value = S.plates; U.cShim.value = S.shimmer; U.cSeam.value = S.seamGlow; U.cLine.value = S.line; U.cFill.value = S.fill; U.cRim.value = S.rim;
      U.cGap.value = S.gap; U.cThin.value = S.thin; U.cLent.value.set(S.lent?.arm ?? 0, S.lent?.all ?? 0, S.lent?.home ? 1 : 0); U.cGrey.value = S.grey; U.cBack.value = S.back; U.cForm.value = S.form;
      waves.forEach((w, i) => { const W = U.cWave.value[i]; w.t += dt; W.x = w.t * w.speed; W.y = w.width; W.z = W.x > 2.4 ? 0 : w.k * Math.exp(-w.t * w.fade); });
    },
  };
}
export type CellSkin = ReturnType<typeof createCellSkin>;
