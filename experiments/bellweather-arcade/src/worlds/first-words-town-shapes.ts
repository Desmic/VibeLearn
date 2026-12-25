// (task TN1) The town's own shapes as they stand in the first level (docs/TOWN-SHAPES.md): numbers and colours only. Built by
// authoring/props/town/, drawn by src/city/town-shapes.ts.

/** the court's gate: two sails on folded legs over the way north, the five bells under its brow. The file's origin is `at`, on the paving. */
export const TOWN_GATE = {
  file: 'town/court-gate', /** the same gate drawn cheaper, for phones */ low: 'town/court-gate-low',
  at: [1.1, .13, -4.4] as [number, number, number],
  /** (task TN1, TN1-R3) the two walls as boxes, world metres: a thing made is not put where one of them hides it from the lens (city/play.ts hidden()).
   *  Never among the camera's solids: the lens passes through this stone, which thins for it */
  piers: [{ x: [-2.20, -1.31], z: [-5.47, -3.17], h: 3 }, { x: [3.22, 4.34], z: [-5.45, -3.35], h: 3 }] as { x: [number, number]; z: [number, number]; h: number }[],
  /** the stone thins right by the lens and on the line from the lens to him (canopy.ts clearSight), as the old arcade's did */
  near: [1.0, 1.5] as [number, number], side: [.25, .8] as [number, number],
  /** the shade the dark lays on the stone round it: how much light is left while the way is dark, and after; `soft` m to fade out in, up to `top` m */
  shade: { dark: .30, lit: .90, soft: .9, top: 3.7 },
  /** the floor under it: a soft shade, deeper while the way is dark */
  floor: { color: '#1a0f22', dark: .62, lit: .20, grow: .7 },
  /** warm light low at the far end while the way is dark: something is on the other side */
  far: { color: '#ffcf8a', height: 1.6, dark: .12, breath: .04 },
  /** the lit gap between the two sails: how bright, and what the dark leaves of it */
  gap: { bright: .95, dark: .18, breath: .05 },
};
