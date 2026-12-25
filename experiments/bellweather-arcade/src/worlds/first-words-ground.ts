// Data only (task GP1): the court's painted ground (src/city/ground-paint.ts). World metres, north is -z, the paving at .13.
// PROVISIONAL until LT1's plan of light: how dark each part is stands in `dark`, as plain numbers, for LT1 to set.
// The hand is the town's (docs/TOWN-SHAPES.md): long uneven slabs cut along sure slanting lines that draw together toward the
// water (+x), a faint fold across each, a thin pale line where an edge is worn.

import { OA_BEDS } from './first-words-city';   // (task GP1, GP1-R5)

type V2 = [number, number];

export interface GroundSpec {
  /** what is covered: x0, x1, z0, z1; the surface's height (over the old tiles' .13 by a hair, under his contact spot's .131) */
  area: [number, number, number, number]; y: number;
  /** pixels along the longer side of the painted map, by tier */
  map: { high: number; medium: number; low: number };
  /** where the painted map is densest (x, z) and how wide that place is across and along (m) */
  focus: [number, number, number, number];
  stone: { tones: string[]; joint: string; worn: string; walk: string; /** what shade gives back */ lift: string; /** sunlit stone, times this (r, g, b) */ sunlit: [number, number, number];
    /** a course's depth and a slab's shortest and longest (m); the lie of the courses (rad); how fast they draw together toward +x (per m) */
    course: number; slab: V2; lie: number; gather: number; jointW: number };
  /** the one brushed sweep: its line (x, z, half its width), where it runs dry (0 wet paint, 1 nearly gone) along it */
  sweep: { line: [number, number, number][]; dry: V2[]; colors: Record<string, { deep: string; body: string; lit: string }>; use: string; cover: number; /** what shade gives back on the paint; its sunlit parts, times this */ lift: string; sunlit: [number, number, number] };
  /** the way's light, carried in the sweep's own edge in place of the old band of light: colour, strength, how far in from the edge (0 middle, 1 edge) */
  thread: { color: string; k: number; at: number };
  /** where people walk: paler and smoother (lines of x, z), how wide (m), how much */
  walks: { lines: V2[][]; w: number; k: number };
  /** where water lies: x, z, half length, half width, turn (rad) */
  wet: [number, number, number, number, number][];
  /** what the wet places hold: the tree over them (x, z, radius, height), the wall of water beyond x, the sky */
  holds: { tree: [number, number, number, number]; /** (task GP1, GP1-R6) its long bough: where it ends (x, z), how far its leaves reach to each side (m) */ limb: [number, number, number]; treeLit: string; treeDeep: string; wallX: number; wallTop: number; wall: string; wallDeep: string; sky: string; skyLow: string };
  /** the broken leaf shade: metres one painted bough covers, how high the leaves are (the sun's slant moves it), where it falls (x, z, radius) */
  shade: { bough: number; high: number; falls: [number, number, number][] };
  /** fallen leaves: drifts (x, z, radius, count), colours, sizes (m) */
  leaves: { drifts: [number, number, number, number][]; colors: string[]; size: V2; /** none lie within so many metres of this line (the channel) */ clear: [V2[], number]; /** (task GP1, GP1-R5) nor inside these (x and z ranges: the beds) */ off: { x: V2; z: V2 }[]; stir: { r: number; from: number } };
  dark: {
    /** the whole stone and the whole sweep, times this */ stone: number; sweep: number;
    /** the joints: 0 not seen, 1 their own colour */ joint: number;
    /** how much of the sun the leaves take (0 none, 1 all) */ shade: number;
    /** light the stone and the sweep give back in shade (0 none) */ lift: number; sweepLift: number;
    /** (task GP1, GP1-R2) the sun these numbers were set under (its colour's brightness times its strength; LT1's `morning` is 3.19), and how far the lift, the held
     *  sky and the thread go down with a weaker one (0 not at all, 1 fully). LT1's `taken` comes to .49, `emptied` .57, `gate` .63 */ day: V2;
    /** wet stone against dry, and how bright the held sky is */ wet: number; held: number };
}

export const COURT_GROUND: GroundSpec = {
  area: [-9, 9, -12, 10], y: .1303,
  map: { high: 2048, medium: 1536, low: 1024 }, focus: [-.2, 7.4, 4, 3.6],
  stone: { tones: ['#8f82a0', '#9e8ea4', '#7f7698', '#ac9aa4'], joint: '#463a5e', worn: '#e8cfc6', walk: '#bca8b0', lift: '#ffab9c', sunlit: [2.15, 2.7, 3.95],
    course: 1.3, slab: [2.2, 4.6], lie: -.22, gather: .05, jointW: .011 },
  sweep: {
    // (task ST1) it runs under him where he first stands (-1.2, 5.6) and over the stones, so the eye comes along it to him; it swept past him at x .9
    line: [[-4.6, 10.2, .6], [-3.0, 9.2, .78], [-1.75, 7.9, .9], [-1.2, 6.5, .9], [-1.0, 5.3, .82], [-.5, 4.15, .72], [.6, 2.95, .66], [1.3, 1.1, .6], [1.12, -1.6, .54], [1.1, -4.6, .5], [.75, -8, .44], [.2, -11.8, .34]],
    dry: [[0, .2], [.2, .3], [.4, .42], [.7, .55], [1, .85]],
    colors: {
      vermilion: { deep: '#ca505c', body: '#e6686a', lit: '#f59290' },
      saffron: { deep: '#a9602c', body: '#d9963a', lit: '#f6c469' },
      teal: { deep: '#0d5366', body: '#14838c', lit: '#46b8b2' },
      chalk: { deep: '#c9ab9c', body: '#f0dcc4', lit: '#fff4e2' },
    },
    use: 'vermilion', cover: .96, lift: '#ffb8a8', sunlit: [.74, 1, 1.6] },
  thread: { color: '#ffcf7a', k: .45, at: .72 },
  walks: { lines: [[[-1.3, 9.4], [-1.1, 6.6], [-.6, 4.2], [-.9, 1.4], [.6, -2.4], [1.1, -6]], [[-.6, 4.2], [2.8, 1.8], [5.8, .6]], [[-.9, 1.4], [-3.4, .1], [-7.4, .8]]], w: .62, k: .5 },
  // by the channel's near kerb, under its spill, a worn hollow before him, one past the water, one by the west bed
  wet: [] /* (task ST1, V2-39) five smooth discs that held the colours over them: they read as stains, teal by the stream, grey and crimson on the red path (were [-.1, 5.2, .5, .24, .1], [2.75, 7.0, .5, .3, .9], [-2.15, 7.0, .46, .24, -.5], [2.5, 2.3, .62, .3, .3], [-3.6, 1.7, .6, .26, .2]) */,
  holds: { tree: [-7, -4.1, 7, 6.8], limb: [4.8, 2.5, 2.6] /* (task GP1, GP1-R6: the first bough of GREAT_TREE) */, treeLit: '#e0486a', treeDeep: '#7c1840', wallX: 13, wallTop: 17, wall: '#25b4c4', wallDeep: '#177f9f' /* (task GP1: was #0c6f94; the wet places read as holes in the joined build) */, sky: '#6fb0ee', skyLow: '#d8c0dc' },
  shade: { bough: 4.6, high: 4.2, falls: [] },   // (none: PT1's tree throws its real shadow, and every tier draws the sun's shadow map)
  leaves: { drifts: [[-4.1, 6.3, 1.0, 34], [-6.6, 1.2, 1.2, 34], [3.1, 6.2, .55, 14], [-3, -1.1, 1.1, 22], [-1.5, 6.8, 3.2, 20], [1.5, 1.5, 4, 22]],
    colors: ['#d8323a', '#ee5a3c', '#b41f46', '#f58a4c'], size: [.085, .15], clear: [[[3.72, 6.95], [2.7, 5.55], [1.1, 4.25], [-.6, 4.15], [-2.3, 3.75], [-3.9, 3.35], [-6.5, 3.05]], .62], off: OA_BEDS, stir: { r: .75, from: 1.6 } },
  dark: { stone: .76, sweep: 1, joint: .75, shade: .82, lift: .28 /* (task ST1) was .13: the shaded floor of the first view was near black violet */, sweepLift: .7, wet: .68 /* (task GP1: was .56) */, held: .5 /* (task ST1) was .8: discs of teal and crimson lay on the floor */, day: [3.19, 1] },
};
