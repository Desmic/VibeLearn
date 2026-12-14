// The first area as one district of a floating city (task C1; docs/WORLD-BIBLE.md sections 2 and 5: "the town is larger
// than the court"). Data only, behind `?city=1` (src/city/city.ts builds it): the lower town's terraces stepping down 20-80 m
// below and around the outlook rail, the buildings on them, the spires, the ribbon bridges, the neighbour districts on their
// own rock, the court's own underside, and what moves in the air. Every model is a family from authoring/city/ (public/city/
// city-<family>.glb, nodes `city-<family>-<variant>`); a place is a family variant, a position, a turn, a scale and a district.
// A district is drawn as one draw per material, so the districts are also the units the camera culls.
//
// Coordinates: the game's (metres; y up; the court's walk at y 0.13, its outlook rail along z -11.9 looking north, -z;
// Blossom Isle south at 0, 48). Frame rules held by the layout (bible "feels like art"): the lower town is below the rail and
// to the sides, so the court and its arch keep the focal point; the bridges run from the court's drop toward the far
// districts (lines lead in, never across the arch); spires stand on the left horizon of the outlook (north-west), the moon's
// side kept clear; nothing new stands inside the court's walk or in the bench views' centres.

export type CityTier = 'low' | 'medium' | 'high';
export interface CityPlace {
  /** `city-<family>-<variant>` */
  piece: string;
  at: [number, number, number];
  /** turn about y (radians); a building's door faces +z at 0 */
  yaw?: number;
  scale?: number | [number, number, number];
  district: string;
  /** the lowest tier that draws it (default low: every tier) */
  from?: CityTier;
}

/** the model families (public/city/city-<family>.glb) */
export const CITY_FAMILIES = ['terrace', 'underside', 'home', 'rowhouse', 'tower', 'foundry', 'signworks', 'market', 'stairs', 'garden', 'dome', 'spire', 'craft'];

/** what holds a district up and walks on it: a terrace's top is its `at` y; scale [x, depth, z] over the family's 10 m unit */
export const CITY_TERRACES: CityPlace[] = [
  // north, below the outlook rail (the view out and down): three steps, then three, then the deep one
  { piece: 'city-terrace-a', at: [-4, -20, -40], yaw: .3, scale: [2.3, 1.1, 1.25], district: 'north' },
  { piece: 'city-terrace-b', at: [30, -27, -50], yaw: -.5, scale: [2.0, 1.1, 1.4], district: 'north' },
  { piece: 'city-terrace-c', at: [-36, -32, -62], yaw: 1.1, scale: [2.3, 1.2, 1.6], district: 'north' },
  { piece: 'city-terrace-a', at: [8, -42, -86], yaw: 2.2, scale: [3.0, 1.4, 1.8], district: 'north-mid' },
  { piece: 'city-terrace-b', at: [52, -50, -98], yaw: .9, scale: [2.3, 1.3, 1.6], district: 'north-mid' },
  { piece: 'city-terrace-c', at: [-46, -56, -108], yaw: -.4, scale: [2.6, 1.4, 1.8], district: 'north-mid' },
  { piece: 'city-terrace-a', at: [2, -66, -138], yaw: 1.6, scale: [3.6, 1.6, 2.1], district: 'north-far' },
  // the sides: east and west, stepping down from the court's flanks
  { piece: 'city-terrace-b', at: [36, -22, -8], yaw: 1.7, scale: [1.6, 1.0, 2.0], district: 'east' },
  { piece: 'city-terrace-a', at: [62, -36, 20], yaw: .2, scale: [2.0, 1.2, 1.9], district: 'east' },
  { piece: 'city-terrace-c', at: [-38, -24, -12], yaw: -1.4, scale: [1.6, 1.0, 2.2], district: 'west' },
  { piece: 'city-terrace-b', at: [-64, -40, 16], yaw: 2.6, scale: [2.0, 1.2, 2.0], district: 'west' },
  // south, either side of the way to Blossom Isle (kept clear between x -14 and 14)
  { piece: 'city-terrace-c', at: [-34, -26, 36], yaw: .6, scale: [1.8, 1.0, 1.4], district: 'south' },
  { piece: 'city-terrace-a', at: [36, -30, 42], yaw: -.8, scale: [1.8, 1.0, 1.4], district: 'south' },
];

/** the neighbour districts, each on its own rock at three distances (two values at 200 m and beyond: bible rule 7) */
export const CITY_ISLES: CityPlace[] = [
  { piece: 'city-terrace-c', at: [118, -34, -132], yaw: .5, scale: [4.0, 1.8, 3.2], district: 'isle-near' },
  { piece: 'city-terrace-a', at: [-120, -40, -175], yaw: 2.0, scale: [5.2, 2.2, 4.2], district: 'spire-quarter' },
  { piece: 'city-terrace-b', at: [150, -28, -380], yaw: 1.2, scale: [7.0, 2.6, 5.0], district: 'isle-far' },
  // the court's own isle: rock under the court's slab, its top hidden inside it (moorings under the outlook)
  { piece: 'city-underside-a', at: [0, -.55, -1], yaw: Math.PI, scale: [.83, 1, .86], district: 'court' },
  { piece: 'city-underside-b', at: [0, -.6, 48], scale: [1.05, .9, 1.05], district: 'south', from: 'medium' },
];

/** buildings placed by hand: the districts' landmarks and the long pieces */
export const CITY_LANDMARKS: CityPlace[] = [
  // north, first step: the market hall along the terrace and a sign-works, a stair-street down from the second step
  { piece: 'city-market-a', at: [-17, -20, -45], yaw: .35, district: 'north' },
  { piece: 'city-signworks-a', at: [19, -20, -44], yaw: -.5, district: 'north' },
  { piece: 'city-garden-b', at: [4, -20, -42], yaw: 1.3, district: 'north' },
  { piece: 'city-garden-a', at: [0, -20, -34], yaw: 0, district: 'north' },
  { piece: 'city-stairs-b', at: [20, -27, -44], yaw: 2.2, district: 'north' },
  { piece: 'city-rowhouse-b', at: [32, -27, -58], yaw: -.35, district: 'north' },
  { piece: 'city-foundry-b', at: [-38, -32, -64], yaw: .5, district: 'north' },
  { piece: 'city-dome-a', at: [20, -42, -92], yaw: 0, district: 'north-mid' },
  { piece: 'city-market-b', at: [-6, -42, -82], yaw: .15, district: 'north-mid' },
  { piece: 'city-rowhouse-a', at: [-14, -42, -98], yaw: .3, district: 'north-mid' },
  { piece: 'city-market-a', at: [54, -50, -96], yaw: -.6, district: 'north-mid' },
  { piece: 'city-dome-b', at: [-44, -56, -104], yaw: .2, district: 'north-mid' },
  { piece: 'city-spire-c', at: [-30, -56, -116], yaw: .4, scale: .95, district: 'north-mid' },
  { piece: 'city-spire-b', at: [22, -66, -146], yaw: 1.1, scale: 1.0, district: 'north-far' },
  { piece: 'city-foundry-a', at: [-8, -66, -132], yaw: .1, district: 'north-far' },
  { piece: 'city-rowhouse-b', at: [40, -22, -6], yaw: -1.5, district: 'east' },
  { piece: 'city-dome-b', at: [64, -36, 14], yaw: -1.2, district: 'east' },
  { piece: 'city-signworks-b', at: [-36, -24, -4], yaw: 1.2, district: 'west' },
  { piece: 'city-market-a', at: [-62, -40, 16], yaw: 1.3, district: 'west' },
  { piece: 'city-rowhouse-a', at: [-34, -26, 38], yaw: -2.4, district: 'south' },
  { piece: 'city-dome-a', at: [36, -30, 44], yaw: 2.6, district: 'south' },
  // the spire quarter (north-west, the outlook's left horizon): six to ten spires 40-120 m, on their isle and the far step
  { piece: 'city-spire-a', at: [-120, -40, -175], yaw: 0, scale: 1.2, district: 'spire-quarter' },
  { piece: 'city-spire-b', at: [-88, -40, -157], yaw: .7, scale: 1.25, district: 'spire-quarter' },
  { piece: 'city-spire-a', at: [-154, -40, -193], yaw: 1.4, scale: .95, district: 'spire-quarter' },
  { piece: 'city-spire-c', at: [-102, -40, -205], yaw: 2.1, scale: 1.3, district: 'spire-quarter' },
  { piece: 'city-spire-b', at: [-140, -40, -147], yaw: 2.8, scale: 1.05, district: 'spire-quarter' },
  { piece: 'city-spire-c', at: [-74, -40, -187], yaw: .3, scale: 1.0, district: 'spire-quarter' },
  { piece: 'city-spire-a', at: [-176, -40, -167], yaw: 1.9, scale: .8, district: 'spire-quarter', from: 'medium' },
  // the near isle: a foundry and its bell tower
  { piece: 'city-foundry-b', at: [112, -34, -128], yaw: -.8, district: 'isle-near' },
  { piece: 'city-tower-c', at: [130, -34, -144], yaw: .3, scale: 1.2, district: 'isle-near' },
  { piece: 'city-spire-c', at: [100, -34, -146], yaw: 1.5, scale: 1.1, district: 'isle-near' },
  // the far isle: two spires against the haze
  { piece: 'city-spire-a', at: [140, -28, -386], yaw: .5, scale: 1.1, district: 'isle-far' },
  { piece: 'city-spire-b', at: [176, -28, -364], yaw: 1.5, scale: 1.0, district: 'isle-far' },
];

/** the rest of each terrace's top: houses, towers and gardens placed by rule (src/city/city.ts expandLots: each lot puts
 *  `count` pieces from `mix` inside the ellipse rx x rz around `at`, none closer than their footprints, every door turned
 *  toward the court within `turn` radians, scale 0.9-1.1; `seed` makes it the same every time). Pieces already placed by
 *  hand on the terrace are kept clear of. The expanded table is window.__vlCity.places. */
export interface CityLot { at: [number, number, number]; rx: number; rz: number; count: number; mix: [string, number][]; district: string; seed: number; turn?: number;
  /** no piece's top above this height (y): the steps beside the court stay under its rail, so the court keeps the frame */
  maxTop?: number }
const HOMES: [string, number][] = [['city-home-a', 3], ['city-home-b', 3], ['city-home-c', 2], ['city-tower-a', 1.5], ['city-tower-b', 1], ['city-garden-a', 1.2], ['city-signworks-a', .4], ['city-dome-b', .3]];
const TALL: [string, number][] = [['city-home-b', 2.5], ['city-tower-a', 1.2], ['city-tower-b', 1], ['city-tower-c', .6], ['city-home-a', 2], ['city-home-c', 1.5], ['city-dome-b', .6], ['city-garden-b', 1], ['city-garden-a', .8]];
export const CITY_LOTS: CityLot[] = [
  { at: [-4, -20, -40], rx: 20, rz: 11, count: 9, mix: HOMES, district: 'north', seed: 11, maxTop: -6 },
  { at: [30, -27, -50], rx: 17, rz: 12, count: 7, mix: HOMES, district: 'north', seed: 12, maxTop: -4 },
  { at: [-36, -32, -62], rx: 20, rz: 14, count: 8, mix: TALL, district: 'north', seed: 13 },
  { at: [8, -42, -86], rx: 27, rz: 16, count: 12, mix: TALL, district: 'north-mid', seed: 14 },
  { at: [52, -50, -98], rx: 20, rz: 14, count: 7, mix: HOMES, district: 'north-mid', seed: 15 },
  { at: [-46, -56, -108], rx: 23, rz: 16, count: 9, mix: TALL, district: 'north-mid', seed: 16 },
  { at: [2, -66, -138], rx: 32, rz: 18, count: 12, mix: TALL, district: 'north-far', seed: 17 },
  { at: [36, -22, -8], rx: 14, rz: 18, count: 6, mix: TALL, district: 'east', seed: 18, maxTop: 1 },
  { at: [62, -36, 20], rx: 18, rz: 17, count: 7, mix: TALL, district: 'east', seed: 19 },
  { at: [-38, -24, -12], rx: 14, rz: 20, count: 6, mix: TALL, district: 'west', seed: 20, maxTop: 1 },
  { at: [-64, -40, 16], rx: 18, rz: 18, count: 7, mix: TALL, district: 'west', seed: 21 },
  { at: [-34, -26, 36], rx: 16, rz: 12, count: 5, mix: TALL, district: 'south', seed: 22, maxTop: 4 },
  { at: [36, -30, 42], rx: 16, rz: 12, count: 5, mix: TALL, district: 'south', seed: 23, maxTop: 4 },
  { at: [118, -34, -132], rx: 36, rz: 28, count: 12, mix: TALL, district: 'isle-near', seed: 24 },
  { at: [-120, -40, -175], rx: 46, rz: 38, count: 10, mix: TALL, district: 'spire-quarter', seed: 25 },
  { at: [150, -28, -380], rx: 62, rz: 44, count: 12, mix: TALL, district: 'isle-far', seed: 26 },
];
/** each piece's height (m, at scale 1), for a lot's maxTop */
export const CITY_HEIGHT: Record<string, number> = {
  'city-home-a': 9.5, 'city-home-b': 13.5, 'city-home-c': 8.1, 'city-tower-a': 22, 'city-tower-b': 29.7, 'city-tower-c': 37.5, 'city-garden-a': 6.8,
  'city-garden-b': 5.2, 'city-signworks-a': 12.2, 'city-signworks-b': 13, 'city-dome-a': 16.6, 'city-dome-b': 14,
};
/** each piece's footprint radius (m), for the lots' spacing */
export const CITY_FOOTPRINT: Record<string, number> = {
  'city-home-a': 4.2, 'city-home-b': 5, 'city-home-c': 5, 'city-tower-a': 3.6, 'city-tower-b': 4.2, 'city-tower-c': 4.6, 'city-garden-a': 4.3,
  'city-garden-b': 4, 'city-signworks-a': 5.6, 'city-signworks-b': 5.2, 'city-dome-a': 6.2, 'city-dome-b': 4.3, 'city-rowhouse-a': 9, 'city-rowhouse-b': 11,
  'city-market-a': 11, 'city-market-b': 15, 'city-foundry-a': 12, 'city-foundry-b': 15, 'city-stairs-a': 8, 'city-stairs-b': 11, 'city-spire-a': 7.5,
  'city-spire-b': 6.5, 'city-spire-c': 5.5,
};

/** ribbon bridges of hard light (a deck of light between two cream edge ribbons, people as far dots on them): from, to,
 *  how high the ribbon bows (m, negative sags), width (m); the court's ones leave from below its drop, never from its walk */
export interface CityBridge { from: [number, number, number]; to: [number, number, number]; bow: number; width: number; district: string; people?: number }
export const CITY_BRIDGES: CityBridge[] = [
  { from: [-4, -20, -28], to: [-4, -3.2, -14.5], bow: 2, width: 2.4, district: 'north', people: 4 },           // up to the court's cradle moorings
  { from: [16, -20, -46], to: [24, -27, -40], bow: -1.5, width: 2.2, district: 'north', people: 2 },
  { from: [-22, -20, -44], to: [-28, -32, -52], bow: 3, width: 2.2, district: 'north', people: 3 },
  { from: [30, -27, -64], to: [20, -42, -76], bow: 4, width: 2.6, district: 'north-mid', people: 3 },
  { from: [-30, -32, -76], to: [-12, -42, -80], bow: -2, width: 2.6, district: 'north-mid', people: 3 },
  { from: [34, -42, -92], to: [42, -50, -90], bow: 2, width: 2.2, district: 'north-mid', people: 2 },
  { from: [-20, -42, -98], to: [-34, -56, -100], bow: 3, width: 2.2, district: 'north-mid', people: 2 },
  { from: [6, -42, -104], to: [4, -66, -120], bow: 6, width: 3, district: 'north-far', people: 4 },
  { from: [26, -22, -18], to: [32, -27, -38], bow: 2, width: 2.2, district: 'east', people: 2 },
  { from: [56, -36, 4], to: [44, -22, 0], bow: 3, width: 2.2, district: 'east', people: 2 },
  { from: [-30, -24, -30], to: [-34, -32, -46], bow: 2, width: 2.2, district: 'west', people: 2 },
  { from: [-50, -40, 6], to: [-44, -24, 0], bow: 3, width: 2.2, district: 'west', people: 2 },
  // toward Blossom Isle (its rock at 0, 48): from both south terraces to under its landing
  { from: [-18, -26, 38], to: [-8, -6, 46], bow: 4, width: 2.4, district: 'south', people: 3 },
  { from: [20, -30, 44], to: [8, -7, 50], bow: 4, width: 2.4, district: 'south', people: 3 },
  // out to the neighbour districts
  { from: [70, -50, -104], to: [92, -34, -124], bow: 8, width: 3, district: 'isle-near', people: 4 },
  { from: [-70, -56, -120], to: [-86, -40, -150], bow: 10, width: 3.4, district: 'spire-quarter', people: 4 },
];

/** what moves in the air: lanes of small craft (closed loops through the points, `craft` of them, m/s), kites over the
 *  terraces (swaying on their lines of light), lamp drones drifting in small circles */
export interface CityLane { points: [number, number, number][]; craft: number; speed: number; from?: CityTier }
export const CITY_LANES: CityLane[] = [
  { points: [[-60, -12, -30], [0, -10, -24], [60, -14, -36], [80, -24, -90], [10, -28, -112], [-70, -22, -90]], craft: 6, speed: 9 },
  { points: [[-40, -34, 0], [-10, -32, 24], [40, -38, 30], [70, -44, -40], [20, -48, -60], [-50, -44, -50]], craft: 4, speed: 7 },
  { points: [[-70, 9, 60], [-20, 14, 34], [40, 10, 28], [90, 4, 70], [30, 2, 120], [-50, 6, 110]], craft: 3, speed: 8 },
  { points: [[-120, -20, -150], [-40, -16, -170], [60, -24, -170], [120, -14, -100], [40, -6, -60], [-60, -8, -80]], craft: 4, speed: 12, from: 'medium' },
];
export const CITY_KITES: { at: [number, number, number]; line: [number, number, number] }[] = [
  { at: [-8, -6, -48], line: [-6, -20, -44] }, { at: [26, -10, -58], line: [30, -27, -54] }, { at: [-34, -16, -70], line: [-36, -32, -64] },
  { at: [10, -24, -94], line: [8, -42, -88] }, { at: [44, -8, -6], line: [38, -22, -8] }, { at: [-40, -8, -18], line: [-38, -24, -14] },
  { at: [-30, -12, 30], line: [-32, -26, 34] }, { at: [50, -32, -104], line: [52, -50, -98] },
  { at: [-16, 7, 34], line: [-30, -26, 38] }, { at: [24, 4, 38], line: [36, -30, 44] },
];
export const CITY_DRONES: { at: [number, number, number]; r: number }[] = [
  { at: [-2, -14, -36], r: 6 }, { at: [24, -20, -48], r: 5 }, { at: [-30, -24, -58], r: 7 }, { at: [8, -34, -84], r: 8 }, { at: [36, -16, -6], r: 5 },
  { at: [-36, -18, -10], r: 5 }, { at: [-32, -20, 34], r: 5 }, { at: [34, -24, 40], r: 5 }, { at: [50, -44, -96], r: 6 }, { at: [-44, -48, -104], r: 6 },
];

/** the cloud sea under the city (kit/cloud-sea top and base): lowered so the lower town's 20-80 m stand above its crowns
 *  (the court's sea has its crowns at -10 m); the deepest step's feet stay in it */
export const CITY_SEA = { top: -60, base: -122 };

/** what the city replaces (hidden, not removed): the skyline's painted cards of the lower town and its far spires (court
 *  kit); the clouds and landmarks stay. (The vista's old far districts, vista.ts, are not built at all behind the switch.) */
export const CITY_RETIRE = ['skyline-terraces', 'skyline-spires', 'skyline-lights', 'skyline-words'];

/** how the city is drawn */
export const CITY_LOOK = {
  /** the windows' gold by day and at dusk (x the mood's lamps), and the hard light's teal */
  window: '#ffbf66', windowDay: .45, windowDusk: 1.6, light: '#14c4b4', lightGlow: 1.15,
  /** the brass's stepped specular band (the specular allowlist, as the court kit's) */
  band: { k: .08, at: .94, soft: .02, color: '#f2d49a' },
  /** the painted district-scale tileable over the vertex colours: metres per repeat, and its texture size per tier */
  tileMetres: 4,
  /** rule 7: the extra air past `from` m (each further 30 m takes `per30` of the air's colour, at most `max`) */
  air: { from: 60, per30: .035, max: .25 }, tileSize: { high: 512, medium: 256, low: 128 } as Record<CityTier, number>,
  /** the bridges: deck (hard light, seen through), edges (cream), people (shadow ink and cream dots) */
  bridgeDeck: .5, bridgeEdge: '#f4ead6', people: ['#2c2350', '#f4ead6', '#d98a6a', '#5b4a8e'],
};

/** per tier: the share of the lots' pieces kept, whether lanes, kites and drones move, how many craft (High is everything;
 *  Medium is High thinned; Low is the same city reduced, not the old cards) */
export const CITY_TIERS: Record<CityTier, { lots: number; craft: number; kites: boolean; drones: boolean; people: number }> = {
  high: { lots: 1, craft: 1, kites: true, drones: true, people: 1 },
  medium: { lots: .65, craft: .6, kites: true, drones: true, people: .6 },
  low: { lots: .35, craft: .34, kites: false, drones: false, people: 0 },
};
