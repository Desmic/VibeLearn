import { generateIslandSpec, type IslandTheme } from '../kit/generate';
import type { IslandSpec } from '../kit/dress';
import { BELLWEATHER_MEADOW } from './blossom-isle';
import { LOOM_HARVEST } from './loom-isle';

// Scenery islands along the skiff's flight, generated from two themes. They sit
// clear of the wind rings (the lane in flight.ts) and are only shown in the sky.

export const MEADOW_THEME: IslandTheme = {
  id: 'meadow', palette: BELLWEATHER_MEADOW,
  trees: [{ role: 'tree.blossom', scale: [.36, .5] }, { role: 'tree.lilac', variants: [0], scale: [.32, .4] }, { role: 'tree.broadleaf', scale: [.34, .44] }],
  shrubs: [{ role: 'shrub.flowering', scale: [.34, .44] }, { role: 'shrub.round', scale: [.4, .5] }],
  rocks: [{ role: 'rock.boulder', scale: [.22, .32] }],
  scatter: [
    { role: 'grass.tuft', density: .45, scale: [.22, .34], spacing: .4, variants: [0, 1, 2] },
    { role: 'flower.cluster', density: .06, scale: [.2, .28], spacing: .9 },
    { role: 'petal.scatter', density: .2, scale: [.32, .46], spacing: .4, pathClear: -1, region: { kind: 'around', placements: 'landmarks', r: 1.8 } },
  ],
};

export const HARVEST_THEME: IslandTheme = {
  id: 'harvest', palette: LOOM_HARVEST,
  trees: [{ role: 'tree.autumn', scale: [.36, .48] }, { role: 'tree.pine', variants: [0, 1, 2], scale: [.3, .38] }],
  shrubs: [{ role: 'shrub.ember', scale: [.34, .44] }],
  rocks: [{ role: 'rock.boulder', scale: [.22, .3] }],
  scatter: [
    { role: 'grass.tuft', density: .45, scale: [.24, .36], spacing: .4, variants: [1, 2, 3] },
    { role: 'plant.fern', density: .08, scale: [.3, .4], spacing: .9 },
    { role: 'mushroom', density: .1, scale: [.24, .34], spacing: .5, region: { kind: 'around', placements: 'landmarks', r: 1.6 } },
  ],
};

// a spring that brims over the side the flight passes (a wonder to fly by); what grew there makes room
function withSpring(spec: IslandSpec, at: [number, number], r: number, fall: { drop: number; width: number }): IslandSpec {
  const clear = (p: { at: readonly [number, number] }) => Math.hypot(p.at[0] - at[0], p.at[1] - at[1]) > r + 1.6;
  return { ...spec, landmarks: spec.landmarks.filter(clear), waters: [{ at, r, fall }] };
}

export const SKY_ROUTE = [
  generateIslandSpec({ seed: 101, center: [-22, -64], radius: 5, elevation: 2, theme: MEADOW_THEME, busyness: .6 }),
  withSpring(generateIslandSpec({ seed: 202, center: [-50, -40], radius: 4, elevation: 7, theme: HARVEST_THEME, busyness: .5 }), [2.1, .4], .7, { drop: 26, width: 1.5 }),
  // the great fall of the route: you fly right past it on the way out
  withSpring(generateIslandSpec({ seed: 303, center: [-57, -6], radius: 7, elevation: 11, theme: MEADOW_THEME, busyness: .4 }), [4.0, -.6], 1.4, { drop: 34, width: 2.6 }),
  generateIslandSpec({ seed: 404, center: [-52, 24], radius: 4, elevation: 5, theme: HARVEST_THEME, busyness: .6 }),
  generateIslandSpec({ seed: 505, center: [-30, 52], radius: 5, elevation: -3, theme: MEADOW_THEME, busyness: .5 }),
];
