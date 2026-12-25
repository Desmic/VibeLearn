import type { StyledWaterLook } from '../kit/styled-water';
import { QUIET_POOL_WATER } from './first-words-water';

// The two quiet islands (task QI1): data only; src/city/quiet-isles.ts builds them. Metres in the court's frame, north is -z, the
// wall of water stands to the east (+x). Angles are in half-turns (1 = pi) round an island's centre: 0 east, .5 south (where he
// arrives), 1 west, 1.5 north.
//
// The pool: somebody made it and has looked after it for years. One long fold of pale stone, never finished, keeps the west wind off
// it, planted along its crease; the east is left open to the wall of water. You can see to the bottom.
// The seal's island: laid by the same hands. Then his: toward the seal the crooked stones turn equal and square, the colour goes out
// of them, the planting stops. When the seal gives way the colour comes back into every stone and joint (also in a
// saved game made after it); the squares stay square.

/** the water's look over a floor that is drawn (the floor carries the colour of the depth; the surface only moves and shines) */
export const QUIET_WATER: StyledWaterLook = { ...QUIET_POOL_WATER, deep: '#0d6f8a', shallow: '#7fdccf', opacity: [.3, .05], reflection: .2, shoreFoam: .1, shoreGlow: .04, drops: .25, patches: [.08, 1.3, .8] };

/** one fold of stone: it stands on an arc round (cx, cz); radii are to its crease; every pair or list runs from its beginning to its end */
export interface FoldPlan {
  at: [number, number]; arc: [number, number]; seed: number;
  /** the crease: how far out, how high above the ground */
  r: number[]; creaseY: number[];
  /** the near lip (people sit on it): how high, how far in from the crease */
  lipY: number[]; lipIn: number[];
  /** the tall side: how high its edge stands, how far out it leans, how far its top curls back over */
  crestY: number[]; lean: number[]; curl: number[];
  /** where it begins to run out into its point (share of the length; 1 none), and the point: [angle, radius, height] */
  runs: number; tip: [number, number, number];
  /** worn hollow in the lip: [share of the length, half its width in m, depth] */
  worn?: [number, number, number];
  /** true: not a curling fold but a flat sheet, creased once */
  sheet?: boolean;
  /** how much of it is the Warden's (0 the keeper's, 1 his): at its beginning and its end */
  his: [number, number]; thick: number;
}

export const QUIET = {
  /** colours. keeper: warm stone in the light, several tones side by side, violet in the joints and in the shade, a pale worn edge (the court's
   *  hand, first-words-ground.ts); his: one cool flat grey, darker than any of them */
  stone: { slabs: ['#ecc294', '#dda67e', '#c98f80', '#b58ba4', '#f0d0a2', '#a67f9e'], worn: '#f6dcb8', edge: '#ffe3b8', low: '#b97f82', wet: '#35305c', moss: ['#5f8456', '#86a05c', '#477a68'], earth: '#5d4468', his: '#8c94a8', hisJoint: '#3c4255', shade: '#7f7fe0', /** what is left of a colour in leaf shade */ leaf: '#8d7fd0' },
  /** the brushed sweep goes on from the court's (its colours are the court's): x, z, half its width; dry 0 (wet paint) .. 1. Toward the seal it is taken away, and comes back with the rest */
  sweep: { area: [-3, 5, -48.6, -24.6] as [number, number, number, number], lines: [
    { dry: [.5, .3, .18, .22, .36, .7], line: [[2.4, -24.9, .36], [1.5, -26.5, .5], [-.7, -28.35, .62], [-1.85, -31.1, .6], [-1.15, -34, .52], [.9, -36.3, .42], [2.35, -38, .34]] },
    { dry: [.45, .22, .2, .35, .6], line: [[2.45, -42.3, .42], [2.05, -43.7, .56], [2.3, -45.3, .54], [2.5, -46.8, .46], [2.5, -48.4, .34]] },
  ] as { dry: number[]; line: [number, number, number][] }[], cover: .94 },
  /** broken leaf shade: where it falls (x, z, radius), how much sun it takes, metres one painted bough covers. The near bank's is what makes the picture's foreground dark (LT1) */
  leafShade: { falls: [[-1.6, -34.6, 3.6], [-2.2, -29.6, 3.1], [1.4, -26.3, 3.0], [.4, -42.9, 2.0], [4.6, -42.7, 1.3]] as [number, number, number][], take: .82, bough: 4.4 },

  plant: { reds: ['#b3233f', '#d5303a', '#e6503a', '#8d1f45'], tips: ['#ff8a5c', '#ffb09a'], greens: ['#2f7d62', '#6fa354', '#24606a'], bleached: '#dfe0e6' },

  pool: {
    at: [2.5, -31.5] as [number, number],
    /** the water's edge: a mean radius and [times round, how far, turn] added to it. It never comes nearer the middle than 2.25 */
    edge: { r: 2.56, waves: [[2, .13, .6], [3, .07, 2], [5, .035, 0]] as [number, number, number][] },
    /** the bank: how many stones, how deep each is (from the edge out), how high; the low place to kneel and the high shoulder [angle, half width, height, depth] */
    bank: { stones: 23, depth: .46, high: .11, kneel: [.56, .105, .03, .95] as [number, number, number, number], shoulder: [.95, .15, .36, .74] as [number, number, number, number] },
    /** the floor: pale ledges a hand under, then the deep: [distance in from the edge, depth] */
    floor: { steps: [[0, .05], [.36, .17], [.5, .42], [.95, .55], [1.75, 1.7], [2.6, 2]] as [number, number][], stone: '#f0dcc0', stone2: '#c9a9b4', deep: '#04506e', clear: [1.5, .38, .3] as [number, number, number] },
    /** slabs: how far apart, how far out they are laid, how often one is left out off the way */
    paving: { step: .92, rows: [4.12, 4.98, 5.86, 6.32] /* (the courses run round the water; the first begins at the bank) */, out: 5.75, east: .65 /* (less that way: the rock ends) */, missing: .16 },
    fold: {
      at: [2.5, -31.5], arc: [.7, 1.225], seed: 5, r: [6.2, 6.1, 6.0, 5.95, 5.95], creaseY: [.03, .16, .26, .4, .9], lipY: [.05, .36, .46, .5, 1.1], lipIn: [.3, .42, .46, .42, .3],
      crestY: [.07, .48, .78, 1, .95] /* (task ST3: was 1.2, 2.2: its tall end stood between the lens and him at the reeds) */ /* (low where he may stand with his back to it: the look comes over it) */, lean: [.6, .74, .86, .8, .5], curl: [0, .05, .2, .42, .5], runs: .74, tip: [1.275, 5.75, .9] /* (task ST3: was 2.2) */ /* (short of the seal's rings, seen from the bank) */, worn: [.47, .62, .1], his: [0, 0], thick: .13,
    } as FoldPlan,
  },

  seal: {
    at: [2.5, -44.3] as [number, number],
    /** where his order begins and where it is complete (z) */
    his: [-43.4, -46.1] as [number, number],
    /** the terrace: how far it reaches to the sides and north, and how far south (the rock ends there; a built edge carries it) */
    paving: { step: .64, out: 3.6, south: 1.8, missing: .1 },
    /** the same fold three times and once more: planted and leaning by the bridge, past the bench a sheet with one sharp crease, then flat, upright and equal beside the seal */
    folds: [
      { at: [2.5, -44.3], arc: [.9, 1.075], seed: 11, r: [3.25, 3.35, 3.5, 3.65, 3.75], creaseY: [.03, .16, .24, .26, .2], lipY: [.05, .33, .42, .44, .4], lipIn: [.28, .4, .42, .36, .24],
        crestY: [.1, .4, .62, .74, .7] /* (task ST3, V6-24) was up to 1.32: it stood in the near corner of the whole meeting and hid the lodge's foot */, lean: [.4, .52, .55, .5, .4], curl: [0, .1, .24, .34, .3], runs: .8, tip: [1.1, 3.5, .8], his: [0, .12], thick: .11 },
      { at: [2.5, -44.3], arc: [-.125, -.24], seed: 12, r: [3.3, 3.35, 3.4], creaseY: [.04, .12, .1], lipY: [.06, .3, .2], lipIn: [.2, .36, .22],   // (task ST3, V6-07) these three were flat blank slabs, his order said in stone; they read as unfinished pieces. Now the keeper's folds, low, paler toward him
        crestY: [.2, .62, .78, .6], lean: [.3, .44, .36], curl: [0, .2, .28], runs: .8, tip: [-.25, 3.3, .55], his: [.1, .5], thick: .1 },
      { at: [2.5, -44.3], arc: [-.272, -.36], seed: 13, r: [4.15, 4.15, 4.15], creaseY: [.05, .12, .1], lipY: [.06, .26, .16], lipIn: [.2, .32, .2],
        crestY: [.24, .7, .8, .5], lean: [.3, .42, .36], curl: [0, .2, .26], runs: .78, tip: [-.372, 4.05, .5], his: [.1, .6], thick: .1 },
      { at: [2.5, -44.3], arc: [1.272, 1.36], seed: 14, r: [4.15, 4.15, 4.15], creaseY: [.05, .12, .1], lipY: [.06, .26, .16], lipIn: [.2, .32, .2],
        crestY: [.24, .7, .8, .5], lean: [.3, .42, .36], curl: [0, .2, .26], runs: .78, tip: [1.372, 4.05, .5], his: [.1, .6], thick: .1 },
    ] as FoldPlan[],
  },

  /** the seal's face: rows of what it has taken, no letters of any alphabet; seen only where the light crosses it */
  face: { rows: 15, glyph: .155, color: '#e4e8ee', cut: .5, /** the light: s from side to side, how wide (m) */ every: 11, wide: .62, lift: .22, ticks: 96, band: '#eef0f3' },
};
