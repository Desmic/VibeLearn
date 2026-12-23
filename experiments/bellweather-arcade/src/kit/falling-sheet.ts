import * as T from 'three';
import type { LakeWall } from './lake-wall';
import { noiseLUT, type WaterTier } from './styled-water';
import { waterLight } from './water';

// A lake wall's sheet drawn as water falling and held (task WT2): sheets pour down the face from a bright lip at its top
// edge, in streaks that travel and speed up as they fall (slow at the lip, stretched and quick near the foot), break into
// white toward the foot and churn where the face meets the water below; where the sun is behind the sheet its light comes
// through it, most where the water runs thin. Painted, in the same hand as kit/styled-water.ts: the streaks are its noise
// look-up (boona13's, MIT, notice in styled-water.ts) read in long bands; the accelerating pattern is the technique of
// kit/water.ts's falls ("How we made the waterfall in Season", realtimevfx). It patches the sheet's own shader in place
// (kit/lake-wall.ts is not edited: its colours, haze, far shore, riders and ends stay as they are) and adds no draw. One
// clock: the wall's own (`tick`). Game-agnostic: the game gives the colours and speeds (FallingSheetLook).

export interface FallingSheetLook {
  /** the level of the water the sheet falls into (world y): the churn stands where the face crosses it */
  waterY: number;
  /** colours: between the streaks (a multiplier on the sheet's own colour, < 1 darker), the streaks, their bright cores, the
   *  lip, the light coming through, the foam */
  gap: number; streak: string; core: string; lip: string; through: string; foam: string;
  /** m/s at the lip; metres over which it gathers speed (larger: slower to speed up) */
  speed: number; gather: number;
  /** streak widths across (m): broad, mid, fine; and lengths at the lip (m) */
  across: [number, number, number]; length: [number, number, number];
  /** the lip's depth down the face (m); the churn's height at the foot (m); how far up from the foot the sheets break (0 … 1) */
  lipDepth: number; churn: number; breakFrom: number;
  /** strengths: streak light, cores, the light through, the breaking foam, the churn */
  k: { streak: number; core: number; through: number; breaking: number; churn: number };
}

/** the anchors in kit/lake-wall.ts's fragment shader this patch needs; if one is missing nothing is changed */
const DECL_AT = 'float h1(vec2 p)';
const BODY_AT = '    // the far shore: painted terraces following the curve';

const DECL = /* glsl */`
  uniform sampler2D uFallLUT; uniform vec3 uFallSun, uFallSunCol, uFallStreak, uFallCore, uFallLip, uFallThrough, uFallFoam;
  uniform float uFallFoot, uFallD0, uFallK, uFallGap, uFallLipD, uFallChurn, uFallBreak;
  uniform vec3 uFallAcross, uFallLen; uniform vec4 uFallStr; uniform float uFallChurnK;
  // the look-up's value, its contrast widened (the smoothed field sits close to .5)
  float fallN(vec2 q){ return clamp((texture2D(uFallLUT, q / 256.).r - .5) * 2.4 + .5, 0., 1.); }
`;

const BODY = /* glsl */`
    {
      // metres down the face from the lip, and up from where the face meets the water below
      float run = max(0., (sh - v) * uSweep * uR), rise = (v - uFallFoot) * uSweep * uR;
      float H = max(10., (sh - uFallFoot) * uSweep * uR), yn = clamp(run / H, 0., 1.);
      // the fall gathers speed: the pattern runs on s = sqrt(run + d0), so a mark moves 2 sqrt(run + d0) k m/s down the face
      float s = sqrt(run + uFallD0), sl = 2. * sqrt(uFallD0);
      float n1 = fallN(vec2(m.x / uFallAcross.x, (s - uTime * uFallK * .86) * sl / uFallLen.x));
      float n2 = fallN(vec2(m.x / uFallAcross.y + 17.3, (s - uTime * uFallK) * sl / uFallLen.y));
      // short marks carried down inside the sheets: what shows the flow (beads of light, travelling)
      #ifdef FALL_FINE
        float n3 = fallN(vec2(m.x / uFallAcross.z + 41.7, (s - uTime * uFallK * 1.1) * sl / uFallLen.z));
        n3 = mix(.5, n3, 1. - smoothstep(300., 1000., vDist));
      #else
        float n3 = fallN(vec2(m.x / (uFallAcross.z * 2.) + 41.7, (s - uTime * uFallK * 1.1) * sl / (uFallLen.z * 1.6)));
      #endif
      float streak = n1 * .56 + n2 * .44;
      // the body: darker between the sheets, light in them, bright beads running down the thickest; lighter toward the lip
      float lift2 = 1. - yn;
      vec3 f = c * mix(uFallGap, 1., smoothstep(.3, .55, streak));
      f = mix(f, uFallStreak * (.82 + .28 * lift2), smoothstep(.5, .72, streak) * uFallStr.x);
      f = mix(f, uFallCore * (.7 + .3 * uFallSunCol), smoothstep(.6, .78, n3) * smoothstep(.42, .66, streak) * uFallStr.y * (.55 + .45 * lift2));
      // the sun's light through the sheet where it is behind it, most in the thin water between the sheets and high up
      float back = pow(max(dot(normalize(vW - cameraPosition), normalize(uFallSun)), 0.), 3.) * step(0., uFallSun.y);
      f += uFallThrough * uFallSunCol * back * uFallStr.z * (.35 + .65 * (1. - smoothstep(.35, .7, streak))) * (.5 + .5 * lift2);
      // the lip: the water turning over the top edge, bright, its lower edge torn by the streaks; a little shade under it
      float lipB = 1. - smoothstep(0., uFallLipD, run + (n2 - .5) * uFallLipD * .9);
      float curl = smoothstep(uFallLipD * .8, uFallLipD * 1.4, run) * (1. - smoothstep(uFallLipD * 1.4, uFallLipD * 3., run));
      f *= 1. - curl * .16;
      f = mix(f, uFallLip * (.72 + .38 * uFallSunCol), lipB * .9);
      // breaking toward the foot: the streaks fray into white flakes, short and carried down at the foot's own speed (nearly
      // steady over this last stretch, so they keep their length: stretched with the fall they read as spikes standing up)
      float br = smoothstep(uFallBreak, 1., yn);
      float fy = rise + uTime * uFallK * 2. * sqrt(H + uFallD0), fx = m.x + (n2 - .5) * 5.;
      float ft = fallN(vec2(fx / 1.1 + 41.7, fy / 4.2)) * .58 + fallN(vec2(fx / .45 + 9.2, fy / 1.5)) * .42;
      float fn = ft * .6 + streak * .4;
      f = mix(f, uFallFoam * (.75 + .3 * uFallSunCol), smoothstep(.78 - .26 * br, 1. - .26 * br, fn) * br * uFallStr.w);
      // the churn where it meets the water (task WL1, D1222-53: soft billows read as a bank of cloud): splashes thrown up the foot, higher where a sheet
      // lands, their edges torn into short strokes and holes, the thin of them the streaks' own turquoise
      float cn = fallN(vec2(m.x / 6. + 3.1, rise / 5. - uTime * .55)) * .4 + fallN(vec2(m.x / 1.5 + 9.4, rise / 3.2 - uTime * 1.3)) * .36 + fallN(vec2(m.x / .55 + 5.2, rise / 1.5 - uTime * 2.1)) * .24;
      float thick = ((cn - .5) * 1.25 + (streak - .5) * .7 + .4 + ((fallN(vec2(m.x / 52. + 7.7, uTime * .02)) - .5) * 1.5 + (fallN(vec2(m.x / 13. + 2.9, uTime * .05)) - .5) * .7 - .2) /* (task WL1: whole stretches of it low or gone) */ - rise / uFallChurn) * step(-2., rise);
      f = mix(f, mix(uFallStreak, uFallFoam * (.8 + .25 * uFallSunCol), smoothstep(.05, .24, thick)), smoothstep(0., .09, thick) * uFallChurnK);
      c = f;
    }
`;

/** draw `wall`'s sheet as falling water (`tier`: Medium and Low drop the finest streaks, the same colours and motion) */
export function fallingSheet(wall: LakeWall, look: FallingSheetLook, tier: WaterTier = 'high') {
  const sheet = wall.root.getObjectByName('lake-wall-sheet') as T.Mesh | undefined, mat = sheet?.material as T.ShaderMaterial | undefined;
  if (!mat?.fragmentShader?.includes(DECL_AT) || !mat.fragmentShader.includes(BODY_AT)) { console.warn('[kit] falling-sheet: the sheet shader has changed; not applied'); return null; }
  const W = wall.opts, c = (s: string) => new T.Color(s);
  // where the bend crosses the water below: foot.y + R (1 - cos th) = waterY
  const th = Math.acos(Math.min(1, Math.max(-1, 1 - (look.waterY - W.foot[1]) / W.radius)));
  const U: Record<string, T.IUniform> = {
    uFallLUT: { value: noiseLUT() }, uFallSun: waterLight.uSunDir, uFallSunCol: waterLight.uSunCol,
    uFallStreak: { value: c(look.streak) }, uFallCore: { value: c(look.core) }, uFallLip: { value: c(look.lip) }, uFallThrough: { value: c(look.through) }, uFallFoam: { value: c(look.foam) },
    uFallFoot: { value: th / W.sweep }, uFallD0: { value: look.gather }, uFallK: { value: look.speed / (2 * Math.sqrt(look.gather)) }, uFallGap: { value: look.gap },
    uFallLipD: { value: look.lipDepth }, uFallChurn: { value: look.churn }, uFallBreak: { value: look.breakFrom },
    uFallAcross: { value: new T.Vector3(...look.across) }, uFallLen: { value: new T.Vector3(...look.length) },
    uFallStr: { value: new T.Vector4(look.k.streak, look.k.core, look.k.through, look.k.breaking) }, uFallChurnK: { value: look.k.churn },
  };
  Object.assign(mat.uniforms, U);
  mat.fragmentShader = mat.fragmentShader.replace(DECL_AT, DECL + '  ' + DECL_AT).replace(BODY_AT, BODY + BODY_AT);
  mat.defines = { ...(mat.defines ?? {}), FALLING: '' };
  if (tier === 'high') mat.defines.FALL_FINE = '';
  mat.needsUpdate = true;
  return { material: mat, uniforms: U };
}
