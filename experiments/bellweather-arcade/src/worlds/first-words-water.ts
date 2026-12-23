import type { StyledWaterLook } from '../kit/styled-water';
import type { WallSprayOpts } from '../kit/wall-spray';
import type { FallingSheetLook } from '../kit/falling-sheet';
import { OA_LAKE } from './first-words-city';

// The court's still and running water drawn by kit/styled-water.ts (task WT1): the place's painted palette (paintings 34
// and 39): teal shallows over pale stone, a deep blue-violet where it is deep, warm cream foam, the sky band from the
// court's pale horizon to its high blue. `?water=old` draws the water as it was before WT1.
// (task WT2) one water across the level: the lake under the wall on the same water, the wall itself drawn as water falling
// (kit/falling-sheet.ts), the spray at its foot thrown and falling; the pool calmed and pulled toward the lake's teal.
// `?lake=old` draws the lake and the wall as they were before WT2.

/** the lily pool on the court's arrival plaza (painted-promenade.ts): still, the mirror on High, petals dropping in.
 *  (WT2) calmer: fewer, larger ripples (a coarser pattern, a gentler slope, fewer drops), its deep pulled from blue-violet
 *  toward the lake's teal */
export const POOL_WATER: StyledWaterLook = {
  deep: '#0a7c94', shallow: '#46c8c0', foam: '#fff1dc', skyLow: '#62cfce', skyHigh: '#a2e2e8',   // (task WL1, D1222-54: the middle was greyed by the pale sky in it)
  opacity: [.95, .74], reflection: .18, mirror: .2, shoreGlow: .1, shoreFoam: .3, specular: [220, 1.2], glint: .8, flecks: .12,
  rippleBoost: 2.6, flowSpeed: .22, scale: .55, drops: .12,
};

/** the channel across the court's south end (worlds/first-words-court-garden.ts stream): running, foam at the stones */
export const CHANNEL_WATER: StyledWaterLook = {
  deep: '#0a7c94', shallow: '#33bdbb', /* (task WL1, D1222-54: the lake's teal, it was bluer than the lake and the pool) */ foam: '#fff0da', skyLow: '#6fd6d4', skyHigh: '#c8f0f8',
  opacity: [.94, .72], reflection: .2, shoreGlow: .14, shoreFoam: .45, specular: [200, 1.3], glint: 1.4, depth: .95 /* (task WL1, WL1-R11: nearer the lake's depth of colour) */, flecks: .4,
  rippleBoost: 9, flowSpeed: .55, scale: 1.2, drops: .2,
};

/** (task WL1, D1222-54) the round pool on the way north (src/city/inward-place.ts): the lily pool's water, a little shallower
 *  and without a mirror; it was slate blue with a grid of white dots */
export const QUIET_POOL_WATER: StyledWaterLook = { ...POOL_WATER, mirror: undefined, reflection: .14, opacity: [1, .94], shoreFoam: .22, flecks: 0, glint: 1, drops: .7, patches: [.2, 1.3, .8], glitter: [.42, .5, 3.2] /* (task WL1, WL1-R13: it was one flat disc) */ };

/** (WT2) the lake between the court and the wall's foot (court-paint.ts buildLake, over OA_LAKE's rectangle): deep teal, its
 *  sky band the wall's own turquoise low and the pale sky high (it mirrors the wall), a long slow swell rolling away from the
 *  wall's foot, the sun's glint; a shore of foam under the court's rim; fading at its far ends into the cloud sea */
export const LAKE_WATER: StyledWaterLook = {
  deep: '#0a7f96', shallow: '#35c2c4', foam: '#f4fbff', skyLow: '#2aaab8', skyHigh: '#7ccfd6',
  opacity: [1, 1], reflection: .18, shoreGlow: .06, shoreFoam: .85, specular: [60, .3], glint: .2, flecks: 0, patches: [.34, 6, 17], glitter: [.8, .3] /* (task WL1, D1222-52: a livelier tone, and the sun on it) */, fog: .35,
  rippleBoost: 1.3, flowSpeed: .5, scale: .1, drops: 0, swell: [.22, 46, 2.4, -1, .15],
};
/** (WT2) the lake's shape: shallow over `shore` m from its court edge (OA_LAKE.x[0]), fading out over the last `fade` m of its
 *  ends along the wall; `landing`: churned white from x to x, at the wall's foot; the mask's texels a metre */
export const LAKE_SHAPE = { shore: 14, fade: 260, perMetre: .35, landing: [84, 105] };

/** (WT2) the wall of water drawn as water falling and held (kit/falling-sheet.ts over kit/lake-wall.ts's sheet): pale turquoise
 *  streaks over the wall's deep teal, white cores, a bright lip at the top edge, the sun's light through it, breaking white
 *  toward the foot and churning where it meets the lake (OA_LAKE.y) */
export const WALL_FALL: FallingSheetLook = {
  waterY: OA_LAKE.y,
  gap: .78, streak: '#5ad6d2', core: '#e2fbf4', lip: '#f4fffb', through: '#8ff2e2', foam: '#f6fcff',
  speed: 5, gather: 4, across: [16, 5.5, 2.4], length: [34, 22, 5],
  lipDepth: 5, churn: 9, breakFrom: .68,
  k: { streak: .5, core: .5, through: .42, breaking: .5, churn: .9 },
};

/** the spray at the wall of water's foot (kit/wall-spray.ts on the game's mist): a band of white billows where the wall rises
 *  out of the lake (OA_LAKE), along the stretch seen from the court, a rainbow in it when the sun is behind the viewer.
 *  (WT2) a low drifting mist (no billows: small overlapping puffs, little rise, drifting along) and droplets thrown up from
 *  where the sheets land, falling back in arcs */
export const WALL_SPRAY: WallSprayOpts = {
  waterY: OA_LAKE.y, from: -650, to: 650, every: 7, front: 3,
  // (task WL1, D1222-53) finer and lower mist, so its top is no longer a row of soft puffs; the edge is the thrown drops', some much higher than others
  radius: 4.5, drops: 22, size: 1.35, rise: .35, strength: .17, bow: 1, drift: 1.6,
  droplets: { perMetre: 8, size: [.22, .62], up: [3, 15], out: [1, 6], spread: 4, bright: 1.2 },
};
