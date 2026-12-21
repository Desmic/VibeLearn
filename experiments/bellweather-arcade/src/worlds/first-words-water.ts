import type { StyledWaterLook } from '../kit/styled-water';
import type { WallSprayOpts } from '../kit/wall-spray';
import { OA_LAKE } from './first-words-city';

// The court's still and running water drawn by kit/styled-water.ts (task WT1): the place's painted palette (paintings 34
// and 39): teal shallows over pale stone, a deep blue-violet where it is deep, warm cream foam, the sky band from the
// court's pale horizon to its high blue. `?water=old` draws the water as it was before WT1.

/** the lily pool on the court's arrival plaza (painted-promenade.ts): still, the mirror on High, petals dropping in */
export const POOL_WATER: StyledWaterLook = {
  deep: '#33389a', shallow: '#4fd2c6', foam: '#fff1dc', skyLow: '#7fd8d4', skyHigh: '#c6eef6',
  opacity: [.96, .74], reflection: .25, mirror: .6, shoreGlow: .12, shoreFoam: .4, specular: [220, 1.4], glint: 1.2, flecks: .25,
  rippleBoost: 6, flowSpeed: .5, scale: 1.2, drops: .45,
};

/** the channel across the court's south end (worlds/first-words-court-garden.ts stream): running, foam at the stones */
export const CHANNEL_WATER: StyledWaterLook = {
  deep: '#1f78b4', shallow: '#4fe0d2', foam: '#fff0da', skyLow: '#6fd6d4', skyHigh: '#c8f0f8',
  opacity: [.94, .72], reflection: .2, shoreGlow: .14, shoreFoam: .45, specular: [200, 1.3], glint: 1.4, depth: .8, flecks: .55,
  rippleBoost: 9, flowSpeed: .55, scale: 1.2, drops: .2,
};

/** the spray at the wall of water's foot (kit/wall-spray.ts on the game's mist): a band of white billows where the wall rises
 *  out of the lake (OA_LAKE), along the stretch seen from the court, a rainbow in it when the sun is behind the viewer */
export const WALL_SPRAY: WallSprayOpts = {
  waterY: OA_LAKE.y, from: -650, to: 650, every: 24, front: 4,
  radius: 11, drops: 44, size: 4.5, rise: 3.2, strength: .4, bow: 1,
};
