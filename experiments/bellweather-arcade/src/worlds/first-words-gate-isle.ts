// (task OR1) The Gate's isle as data: the place the level ends. All of this file is task OR1's.
//
// One path of open pages, one Gate, one great mass of crimson, a dark quiet foreground where the game's name stands.
// World metres; a height is over the isle's ground (`y`). +z is where he lands, the Gate stands at z 46 and looks to +z.
// The plan between the two marks is plain JSON with // notes: authoring/props/gate-isle/build_gate_isle.py reads the same lines, so
// a still from Blender and the isle in the game cannot drift apart. Keep it so (quoted names, no trailing commas).

import type { LeafLook } from '../kit/painted-foliage';
import { PF_CRIMSON } from './first-words-foliage';

export type P2 = [number, number];
export type P3 = [number, number, number];
/** a shelf of leaves: its middle and half sizes (metres, from the tree's foot); `n`: sprays on it */
export interface LeafPad { at: P3; r: P3; n: number }
/** a bough: points from the tree's foot, and its thickness at each */
export interface Bough { pts: P3[]; r: number[] }
export interface CrimsonTree { boughs: Bough[]; pads: LeafPad[] }
export interface Planted { tree: string; at: P2; turn: number; scale: number }
/** a mass that sits on the ground, without a trunk */
export interface Mass { at: P3; r: P3; n: number; tone?: 'crimson' | 'dark' }
export interface GateIslePlan {
  centre: P2; radius: number; y: number;
  sun: P3;
  colours: Record<string, string>;
  crimsonRamp: string[]; darkRamp: string[];
  /** size, perSpray: the Blender still's own leaf. spray: the game's leaf (kit/painted-foliage.ts), as a share of the great tree's */
  leaf: { size: P2; perSpray: number; spray: number };
  near: number;
  fallen: { n: number; x: P2; z: P2; size: P2 };
  path: { from: number; to: number; w: number; wGate: number; page: P2; gap: number };
  fore: P2;
  walls: { id: string; rows: { x: number; z: P2; h: P2 }[] }[];
  ladder: { foot: P3; head: P3; w: number; rungs: number };
  trees: Record<string, CrimsonTree>;
  shadeTree: Planted;
  low: Mass[];
  arrangements: Record<string, { says: string; planted: Planted[]; masses: Mass[] }>;
}

export const GATE_ISLE_PLAN: GateIslePlan = /*plan*/{
  "centre": [0, 48], "radius": 10, "y": 0.13,
  // where the sun stands (a direction to it; LT1's plan, 23 Dec): from the lens's left, 10 degrees behind it, 15 degrees high. It rakes the
  // Gate's face, never comes from behind it, and lays the shade tree across the path under the game's name
  "sun": [-16, 4.35, 2.82],
  "colours": {
    "floor": "#8d7396", "floorWarm": "#a98698", "floorFore": "#4f3f6b", "rock": "#a77f92", "rockDeep": "#5c4270",
    "page": "#e0c1ad", "pageB": "#cdaaa6", "pageFore": "#84708f", "pageEdge": "#a98a9e",
    "wall": "#c99f9e", "wallTop": "#e6c3a8", "wallShade": "#6f6699", "wallWarm": "#b98592",
    "bark": "#4a2b46", "barkLit": "#8a4a4c", "wood": "#7d5240"
  },
  "crimsonRamp": ["#4d1540", "#7f1b46", "#b4233f", "#dc3a35", "#f2653f"],
  "darkRamp": ["#1a2145", "#213255", "#2a4a60", "#3b6067", "#567a6c"],
  "leaf": { "size": [0.30, 0.46], "perSpray": 7, "spray": 0.8 },
  // the small things and the full old tree are drawn while the lens is this near the isle's middle; past it the ground, path, walls and a lighter tree
  "near": 42,
  // leaves already down, on the side the wind leaves them
  "fallen": { "n": 46, "x": [1.0, 5.5], "z": [43.5, 53.5], "size": [0.16, 0.27] },
  // each step of the path is one open book: a gutter down the middle, its two pages lifting a finger's width to the sides
  "path": { "from": 57.6, "to": 40.2, "w": 2.7, "wGate": 3.5, "page": [0.95, 1.55], "gap": 0.05 },
  // from here toward the landing the floor and the pages go into dusk colour: the game's name stands over them
  // (drawn back, the last picture sees the ground from z 50.8 on, and the name covers z 47 to 51)
  "fore": [46.9, 49.4],
  // on the old hedges' own footprint (x 1.7 to 9.7 either side, z 45.7 to 46.3), so what stops him can be seen. z and h: front, back
  "walls": [
    { "id": "east", "rows": [
      { "x": 2.35, "z": [46.38, 45.66], "h": [0.44, 0.50] }, { "x": 4.4, "z": [46.44, 45.60], "h": [0.46, 0.52] },
      { "x": 6.6, "z": [46.42, 45.62], "h": [0.50, 0.60] }, { "x": 8.6, "z": [46.34, 45.70], "h": [0.74, 0.92] },
      { "x": 10.9, "z": [46.16, 46.06], "h": [1.86, 1.92] } ] },
    { "id": "west", "rows": [
      { "x": -2.35, "z": [46.36, 45.66], "h": [0.50, 0.62] }, { "x": -4.2, "z": [46.38, 45.64], "h": [0.74, 0.92] },
      { "x": -6.4, "z": [46.36, 45.66], "h": [1.00, 1.22] }, { "x": -8.6, "z": [46.30, 45.72], "h": [1.10, 1.36] },
      { "x": -10.6, "z": [46.12, 46.04], "h": [2.05, 2.12] } ] }
  ],
  // somebody is at work up there: his basket is on the top rung (GT2's old man of the orchard; the supervisor, 23 Dec: the ladder stays)
  "ladder": { "foot": [-6.5, 0, 44.9], "head": [-6.6, 3.8, 43.5], "w": 0.42, "rungs": 10 },
  "trees": {
    // an old one: its long bough climbs on the Gate's left, passes over the head with sky under it, and comes down on the right to a
    // point against the water. The crown is a roof over the head, never the ground behind it (the supervisor's choice, 23 Dec)
    "old": {
      "boughs": [
        { "pts": [[0, -0.1, 0], [-0.35, 0.9, 0.05], [-0.1, 2.1, 0.1], [0.7, 3.3, 0.05], [1.5, 4.6, 0]], "r": [0.88, 0.56, 0.47, 0.40, 0.33] },
        { "pts": [[1.5, 4.6, 0], [2.4, 5.8, 0], [4.2, 6.65, -0.1], [6.6, 6.98, -0.2], [9.0, 6.85, -0.1], [11.4, 5.95, 0], [13.5, 4.85, 0.1], [15.4, 4.3, 0.1]], "r": [0.33, 0.27, 0.23, 0.19, 0.15, 0.11, 0.07, 0.03] },
        { "pts": [[-0.1, 2.1, 0.1], [-1.1, 3.3, 0.3], [-2.2, 4.4, 0.3], [-3.4, 5.0, 0.3]], "r": [0.36, 0.26, 0.17, 0.05] },
        { "pts": [[-1.1, 3.3, 0.3], [-2.7, 3.4, 0.6], [-4.2, 3.7, 0.6]], "r": [0.16, 0.11, 0.04] },
        { "pts": [[0.7, 3.3, 0.05], [0.5, 4.9, -0.1], [0.2, 6.3, 0]], "r": [0.26, 0.18, 0.06] }
      ],
      "pads": [
        { "at": [0.2, 6.6, 0], "r": [1.9, 0.70, 1.7], "n": 95 }, { "at": [-2.1, 5.1, 0.2], "r": [2.3, 0.75, 1.7], "n": 110 },
        { "at": [-4.0, 3.8, 0.6], "r": [1.6, 0.50, 1.2], "n": 48 }, { "at": [3.4, 6.85, -0.1], "r": [1.8, 0.45, 1.5], "n": 80 },
        { "at": [6.2, 7.2, -0.2], "r": [1.9, 0.45, 1.5], "n": 82 }, { "at": [8.9, 7.1, -0.1], "r": [1.6, 0.45, 1.4], "n": 66 },
        { "at": [11.2, 6.15, 0], "r": [1.9, 0.55, 1.3], "n": 74 }, { "at": [13.3, 5.05, 0.1], "r": [1.7, 0.42, 1.1], "n": 52 }, { "at": [15.0, 4.4, 0.1], "r": [1.2, 0.22, 0.55], "n": 20 }
      ]
    },
    // a younger one, narrower, the same lean
    "young": {
      "boughs": [
        { "pts": [[0, -0.1, 0], [-0.15, 1.0, 0], [0.2, 2.1, 0], [0.9, 3.2, 0]], "r": [0.38, 0.24, 0.19, 0.13] },
        { "pts": [[0.9, 3.2, 0], [2.0, 3.9, 0], [3.6, 4.1, 0]], "r": [0.13, 0.09, 0.03] },
        { "pts": [[0.2, 2.1, 0], [-0.9, 3.0, 0.2], [-1.9, 3.4, 0.2]], "r": [0.13, 0.09, 0.03] },
        { "pts": [[0.9, 3.2, 0], [0.8, 4.4, -0.1], [0.6, 5.0, -0.1]], "r": [0.12, 0.08, 0.03] }
      ],
      "pads": [
        { "at": [-1.4, 3.55, 0.1], "r": [1.6, 0.60, 1.3], "n": 58 }, { "at": [0.6, 5.0, -0.1], "r": [2.0, 0.80, 1.6], "n": 88 },
        { "at": [2.5, 4.25, 0], "r": [1.7, 0.50, 1.2], "n": 52 }, { "at": [4.1, 4.1, 0], "r": [1.0, 0.22, 0.5], "n": 16 }
      ]
    },
    // the young one without its left bough: at the rim that bough hung its leaves into the arrival picture with no wood to be seen
    "rim": {
      "boughs": [
        { "pts": [[0, -0.1, 0], [-0.15, 1.0, 0], [0.2, 2.1, 0], [0.9, 3.2, 0]], "r": [0.38, 0.24, 0.19, 0.13] },
        { "pts": [[0.9, 3.2, 0], [2.0, 3.9, 0], [3.6, 4.1, 0]], "r": [0.13, 0.09, 0.03] },
        { "pts": [[0.9, 3.2, 0], [1.2, 4.4, -0.1], [1.4, 5.0, -0.1]], "r": [0.12, 0.08, 0.03] }
      ],
      "pads": [
        { "at": [1.5, 5.0, -0.1], "r": [1.6, 0.70, 1.4], "n": 66 }, { "at": [2.8, 4.25, 0], "r": [1.5, 0.50, 1.2], "n": 48 }, { "at": [4.1, 4.1, 0], "r": [1.0, 0.22, 0.5], "n": 16 }
      ]
    }
  },
  // stands on the old lilac's foot at the west rim, just out of the last picture: the low sun lays its shade over the path under the name
  "shadeTree": { "tree": "rim", "at": [-8.3, 49.4], "turn": -90, "scale": 0.85 },
  // few, large, low and dark: they hold the picture's lower corners. He walks through them
  "low": [
    { "at": [-3.3, 0, 52.3], "r": [1.25, 0.42, 0.9], "n": 34, "tone": "dark" }, { "at": [3.7, 0, 51.6], "r": [1.35, 0.38, 1.0], "n": 34, "tone": "dark" },
    { "at": [-8.0, 0, 49.6], "r": [1.2, 1.7, 1.5], "n": 80, "tone": "dark" }, { "at": [-6.8, 0, 53.8], "r": [1.3, 0.5, 1.1], "n": 34, "tone": "dark" }, { "at": [7.4, 0, 54.0], "r": [1.5, 0.55, 1.3], "n": 38, "tone": "dark" },
    { "at": [8.2, 0, 48.8], "r": [1.1, 0.50, 1.4], "n": 32, "tone": "dark" }
  ],
  "arrangements": {
    "lean": {
      "says": "one old tree on the left behind the Gate, one long bough over it, down to a point against the water",
      "planted": [{ "tree": "old", "at": [-5.0, 43.0], "turn": 0, "scale": 1 }],
      "masses": [{ "at": [-8.7, 0, 43.3], "r": [1.2, 0.6, 1.1], "n": 32 }, { "at": [7.2, 0, 43.7], "r": [1.5, 0.6, 1.1], "n": 34 }]
    },
    "wave": {
      "says": "no tree: a bank of crimson that rises behind the wall like a wave, high on the left, low on the right, the sky open over the Gate",
      "planted": [],
      "masses": [
        { "at": [-9.0, 0, 43.8], "r": [2.4, 4.7, 1.9], "n": 190 }, { "at": [-6.4, 0, 42.9], "r": [2.3, 5.5, 1.9], "n": 220 },
        { "at": [-4.5, 0, 43.2], "r": [1.7, 3.3, 1.4], "n": 110 }, { "at": [4.4, 0, 43.3], "r": [1.6, 1.5, 1.2], "n": 62 },
        { "at": [6.8, 0, 43.5], "r": [1.9, 1.1, 1.3], "n": 62 }, { "at": [9.0, 0, 44.0], "r": [1.4, 0.8, 1.1], "n": 38 }
      ]
    },
    "grove": {
      "says": "three smaller trees on the right, against the water; the left stays open",
      "planted": [{ "tree": "young", "at": [4.8, 40.6], "turn": 12, "scale": 1.32 }, { "tree": "young", "at": [7.0, 43.7], "turn": -14, "scale": 1.0 },
        { "tree": "young", "at": [3.6, 39.4], "turn": 170, "scale": 1.05 }],
      "masses": [{ "at": [-7.4, 0, 44.0], "r": [1.6, 0.6, 1.1], "n": 36 }, { "at": [5.6, 0, 43.0], "r": [2.4, 0.8, 1.1], "n": 56 }]
    }
  }
}/*end*/;

/** which arrangement stands: the supervisor's choice of 23 Dec (quality/or1/crimson-three-ways.jpg), with the head against sky */
export const GATE_ISLE_CRIMSON = 'lean';

/** where a person would like to be (world x, height over the ground, z; `face`: radians, 0 looks to +z). For GT2's gate-folk.ts */
export const GATE_ISLE_PLACES = [
  { id: 'ladder', at: [-6.55, 1.9, 44.2] as P3, face: 3.14, why: 'on the ladder, his head among the leaves: the old man (the ladder and its basket always stand, he or no he)' },
  { id: 'cloth', at: [5.4, .5, 46.0] as P3, face: 0, why: 'the wide low wall on the sunny side: two, with a cloth between them' },
  { id: 'foot', at: [2.15, 0, 46.95] as P3, face: .3, why: 'against the Gate\'s warm foot' },
  { id: 'edge', at: [8.2, .7, 46.0] as P3, face: 1.4, why: 'where the wall begins to lift: one, looking at the water' },
];

/** the low dark plants (the supervisor, 23 Dec: broad painted masses, two or three values and an edge of light, no spikes): the kit's masses with
 *  a broad blunt leaf. `share`: of the plan's counts, which were for small leaves */
export const GATE_ISLE_BROAD: LeafLook = { ...PF_CRIMSON,
  shape: { half: [[.24, .06], [.46, .34], [.44, .66], [.22, .92]], hub: .45, fold: .16, curl: .3, droop: .30 }, plain: { half: [[.42, .22], [.42, .70]], hub: .45, fold: .16, curl: .3, droop: .30 },
  spray: [{ at: 0, turn: -24, size: .78 }, { at: .08, turn: 26, size: .74 }, { at: .22, turn: 2, size: .82 }], plainSpray: [{ at: 0, turn: -22, size: .82 }, { at: .16, turn: 18, size: .86 }],
  paint: ['#1b2348', '#2a3f62', '#3b6170', '#7f9c98'], glow: .05, through: .10, cut: .18, split: .03 };
export const GATE_ISLE_LOW = { share: .8, size: [.62, .95] as P2, tone: -.24, heart: .35 };

/** the old isle's things that go from sight: everything in the kit's dressing (`root`) but what begins with one of `keep`, and `also` inside those */
export const GATE_ISLE_HIDE = { root: 'island-dressing:blossom-isle', keep: ['island-base', 'water-'], also: ['island-top'] };

/** true where the isle is the new one: the first level in the city, not the old game (`play=old`, `run=0`, `beat=`): story.ts `runMode`'s own test. One answer
 *  for the picture and for what is solid, so neither can stand without the other */
export const gateIsleIsNew = () => { const q = new URLSearchParams(location.search); return q.get('level') === 'city' && q.get('play') !== 'old' && q.get('run') !== '0' && !q.get('beat'); };

/** what stops a walking player on the isle, and nothing else does: each is something he can see. World metres. The old game's solids all go */
export const GATE_ISLE_SOLIDS = {
  /** x, z, r: the old tree's foot, the rim tree's, the spring's basin (the old isle's, which stays; gate-isle.ts reads it as the third), the ladder's lower half */
  circles: [[-5.0, 43.0, .75], [-8.3, 49.4, .4], [-7.9, 51.6, .9], [-6.5, 44.55, .4]] as P3[],
  /** x0, x1, z0, z1: each wall with the Gate's leg beside it */
  boxes: [[-9.9, -1.5, 45.62, 46.42], [1.5, 9.9, 45.62, 46.42]] as [number, number, number, number][],
};
