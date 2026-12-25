// (task FR1) The far shore: what lives beyond the wall of water. Data for src/city/far-shore.ts.
// After paintings 34 and 35: a living line of folded pale roofs and crimson trees climbing beside the water, warm
// windows low down, and behind it not a hillside but blue air. Things stand near the water; the higher up the land, the
// fewer, the quieter and the bluer, until there is only air. Shapes: docs/TOWN-SHAPES.md (a sheet folded once, one
// side curling, one end run out to a point). Metres; `x` runs along the wall from its middle (world z = -120 - x).

export type ShoreTier = 'high' | 'medium' | 'low';

export const FAR_SHORE = {
  seed: 3407,
  /** how far along the wall (m from its middle) the shore is built, and where its two ends have gone into air */
  along: [-1500, 1700] as [number, number], ends: 520,
  /** the waterline's bays and points: height (m), length (m), phase. The sheet's shader and the builder read the same sum */
  waterline: [[5.5, 610, .6], [3.1, 233, 1.9], [1.2, 97, .4]] as [number, number, number][],
  /** how things stand: turned this far (radians) from "up the bend" toward the bend's middle. At .7 the court sees fronts
   *  and a little roof, and the rider under the crest sees the same houses stand over him */
  lean: .7,
  /** the terraces: how many at the town's fullest, their steps up and back (m, least and most), the quay's height and how far
   *  it stands out over the water */
  terrace: { most: 4, up: [8, 15] as [number, number], back: [15, 26] as [number, number], quay: 6, fold: 2.1, out: 12, step: 12 },
  /** the villages, each round one hall: middle (x), half length (m), how much town (0 … 1). About two thirds of the line lies quiet
   *  between them: a low roof here and there, a few trees, a bare quay */
  towns: [[-930, 125, .9], [-330, 120, 1], [350, 135, 1], [880, 140, .95]] as [number, number, number][],
  /** where there is nothing but the water's edge: middle (x), half length (m) */
  bare: [[-1240, 90], [-610, 75], [85, 70], [600, 65], [1130, 95]] as [number, number][],
  /** what the eye finds: three red sails stacked over lit rooms, one to a village (x, terrace, width m) */
  halls: [[-930, 1, 90], [-330, 1, 88], [350, 1, 108], [880, 1, 118]] as [number, number, number][],
  /** threads of falling water from the terraces to the lake (x, from terrace, width m) */
  falls: [[268, 2, 5], [-250, 2, 4], [958, 2, 7]] as [number, number, number][],
  /** `quiet`: how readily a lone roof stands on the quiet shore */
  house: { wide: [36, 62] as [number, number], every: 40, quiet: .62, tints: ['#ffffff', '#fff3e2', '#fbe6da', '#efe6f6', '#ffe2cc'], red: .09 },
  tree: { tall: [17, 34] as [number, number], every: 11, tints: ['#ffffff', '#ffe4dc', '#ffb7dc', '#ffd2ac', '#eab0ec', '#d9a0c8'] },
  bush: { size: [3.5, 7] as [number, number], every: 8.5, green: .34, tints: ['#ffffff', '#ffd0c8', '#ffbcd0'], greens: ['#4f7d4a', '#6f9a52', '#3f6b56'] },
  cypress: { tall: [15, 28] as [number, number], every: 105, tints: ['#24503f', '#2d5b3e', '#1f4746'] },
  /** near what the ride passes (x, terraces up to): the fuller trees */
  near: { x: [-540, 190] as [number, number], terrace: 1 },
  paint: {
    // built things
    lit: '#fff1da', cream: '#f3dcc0', blush: '#dfae9c', lilac: '#a898cf', under: '#6f64a8', rim: '#fffaf0', window: '#ffb54e', frame: '#a86a62', red: '#ec4130', ember: '#ff7a48', wine: '#a81f45',
    // the land
    quay: '#f4dfc2', riser: '#8f86bd', path: '#f1d8ae', garden: '#7fa364', garden2: '#4f8064', earth: '#c98f8a',
    // trees
    crown: '#d6203f', crownLit: '#ff5a49', crownRose: '#e63a8c', crownPink: '#ff86a6', crownDeep: '#7d1746', trunk: '#3a2350', sea: '#4f9fb4', water: '#eafcff',
  },
  /** the light on it: shade (a multiplier), the sun's warmth (a multiplier), how much of the light always comes from the lake's
   *  side (0: only the sun's; the shore faces the court, and a morning sun can stand behind it) */
  light: { shade: [.56, .55, .86] as [number, number, number], sun: [1.08, 1.0, .9] as [number, number, number], fromLake: .4, glow: 1.12 },
  /** the air: from what distance (m) and how fast (m) far things pale; from what height up the land (m) to what height; the
   *  air's own turn on the wall's haze colour (a multiplier: bluer than the haze) */
  air: { from: 300, over: 1250, up: [24, 92] as [number, number], tint: [.56, .86, 1.12] as [number, number, number] },
  /** the painted land under it all (in the wall's own sheet): from here to here (m up the land) it thins into the sky */
  sheet: { thin: [6, 66] as [number, number] },
  /** the same town on every tier: `things` is the share of its trees kept, `bushes` of its bushes, `full` the finer shapes. No house is left out */
  tiers: { high: { things: 1, bushes: 1, full: true }, medium: { things: .8, bushes: .6, full: true }, low: { things: .6, bushes: .3, full: false } } as Record<ShoreTier, { things: number; bushes: number; full: boolean }>,
};
export type FarShoreData = typeof FAR_SHORE;
