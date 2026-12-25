import type { Detail, Lands, LeafLook, LeafShape, Spray, TreeSpec, V3, WindLook, MassSpec } from '../kit/painted-foliage';

// This level's plants as data (task PT1), drawn by kit/painted-foliage.ts. Painting 34 leads: every plant is cut from one
// pointed, folded leaf; the great tree's dark boughs are followed with the eye and sky shows between its pads of leaf.

/** the leaf: five points, the middle one long, one side curling more than the other. FR1, GP1, OR1, QI1: take this outline */
export const PF_LEAF: LeafShape = { half: [[.34, .08], [.21, .32], [.54, .56], [.17, .64]], hub: .42, fold: .34, curl: .4, droop: .16 };
/** the same leaf with three points, for the lower tiers */
export const PF_LEAF_PLAIN: LeafShape = { half: [[.5, .40], [.18, .60]], hub: .46, fold: .34, curl: .4, droop: .16 };
/** the oak's leaf: rounded lobes, no points. And with fewer corners */
export const PF_LEAF_ROUND: LeafShape = { half: [[.24, .18], [.18, .34], [.38, .50], [.24, .68], [.24, .88]], hub: .5, fold: .26, curl: .3, droop: .2 };
export const PF_LEAF_ROUND_PLAIN: LeafShape = { half: [[.30, .24], [.36, .58], [.18, .92]], hub: .5, fold: .26, curl: .3, droop: .2 };
/** the small leaf of hedges and flower beds: a plain oval, so a clump reads as a clump */
export const PF_LEAF_SMALL: LeafShape = { half: [[.29, .28], [.27, .62]], hub: .5, fold: .3, curl: .3, droop: .2 };
/** a dab of flower */
export const PF_DAB: LeafShape = { half: [[.42, .22], [.46, .66]], hub: .5, fold: .3, curl: .2, droop: .1 };
/** the long leaf of the beds: the same cut and fold without the side points */
export const PF_BLADE: LeafShape = { half: [[.17, .30], [.12, .66]], hub: .45, fold: .55, curl: .35, droop: .3 };

const SPRAY: Spray = [
  { at: .10, turn: 66, size: .50 }, { at: .24, turn: -60, size: .54 }, { at: .46, turn: 46, size: .52 }, { at: .56, turn: -40, size: .50 }, { at: .66, turn: 3, size: .52 }];
const SPRAY_PLAIN: Spray = [{ at: .14, turn: 58, size: .52 }, { at: .26, turn: -54, size: .55 }, { at: .52, turn: 42, size: .55 }, { at: .58, turn: -36, size: .53 }, { at: .68, turn: 3, size: .58 }];
const ROSETTE: Spray = [{ at: 0, turn: 0, size: 1 }];

/** the morning wind over the court comes off the water, from the east */
export const PF_WIND: WindLook = { dir: [-.94, .34], speed: 7, every: 9, push: .42, flutter: 1 };

export const PF_CRIMSON: LeafLook = { shape: PF_LEAF, plain: PF_LEAF_PLAIN, spray: SPRAY, plainSpray: SPRAY_PLAIN, paint: ['#5e1444', '#b01c40', '#ee4538', '#ffa268'], glow: .095, through: .26, cut: .36, split: .06 };
export const PF_GREEN: LeafLook = { ...PF_CRIMSON, paint: ['#173f3c', '#2f6b45', '#6f9c45', '#cfd06a'], glow: .06, through: .2 };
export const PF_OAKLEAF: LeafLook = { ...PF_GREEN, shape: PF_LEAF_ROUND, plain: PF_LEAF_ROUND_PLAIN, paint: ['#1a3a34', '#28573a', '#4b7c3c', '#98a84a'], glow: .04, through: .14 };
export const PF_HEDGE: LeafLook = { ...PF_GREEN, shape: PF_LEAF_SMALL, plain: PF_LEAF_SMALL };
export const PF_BEDLEAF: LeafLook = { ...PF_CRIMSON, shape: PF_LEAF_SMALL, plain: PF_LEAF_SMALL };
export const PF_FLOWERS: LeafLook = { ...PF_CRIMSON, shape: PF_DAB, plain: PF_DAB, spray: ROSETTE, plainSpray: ROSETTE, paint: ['#d8577c', '#f08a74', '#ffc46a', '#fff0cc'], glow: .12, through: .2, cut: .2 };
export const PF_BLADES: LeafLook = { shape: PF_BLADE, plain: PF_BLADE, spray: ROSETTE, plainSpray: ROSETTE, paint: ['#123247', '#1c5a5c', '#3f9478', '#e0b45c'], glow: .05, through: .16, cut: .7, split: .2 };

/** how much of a plant each tier draws: the same tree, cut from fewer and larger leaves */
export const PF_DETAIL: Record<'high' | 'medium' | 'low', Detail> = {
  high: { share: 1, plain: false, ring: 1, falling: 1 }, medium: { share: .48, plain: true, ring: .8, falling: .7 }, low: { share: .24, plain: true, ring: .6, falling: .35 },
};

/** the great tree, in the old one's place (OA_PLACE 'tree'). Metres from its foot, x east (over the court and the water), z south
 *  (toward where Zip starts). Three times as wide as its crown is deep, in tiers that lie nearly level. Boughs run over the three bells
 *  (OA_TREE_BELLS): (4.4, 6.2, .9), (2.6, 7.0, 2.5), (5.6, 6.0, -.9) */
export const GREAT_TREE: TreeSpec = {
  at: [-7.0, .43, -4.1], yaw: 0, seed: 34,
  trunk: { path: [[0, -.15, 0], [.42, 1.0, .16], [-.1, 2.0, .34], [.24, 3.2, .12]], r: [.98, .66], flare: 1.6, roots: 5 },
  boughs: [
    // the long one: past the first bell, out over the middle of the court; its leaves are the top edge of the first view
    { path: [[.12, 2.5, .15], [1.2, 3.8, .45], [2.8, 4.9, .4], [4.5, 6.3, 1.0], [6.8, 6.55, 3.0], [9.2, 6.35, 5.0], [11.8, 6.45, 6.6]], r: .62, sides: [[.5, -1.7], [.62, 2.1], [.7, -2.2], [.8, 2.0], [.9, -1.9]], pad: 1.45 },
    // behind it, over the third bell and on toward the water
    { path: [[.15, 2.7, .1], [1.2, 4.3, -.4], [3.0, 5.3, -.8], [5.2, 6.15, -.9], [7.4, 6.3, -2.0], [9.8, 7.0, -3.0]], r: .46, sides: [[.62, -2.0], [.76, 1.9], [.88, -1.7]], pad: 1.4 },
    // toward the one who looks: over the second bell
    { path: [[.1, 2.7, .25], [.35, 4.2, .9], [1.3, 5.8, 1.3], [2.1, 7.1, 2.0], [3.1, 7.25, 3.0], [4.4, 7.2, 4.3]], r: .38, sides: [[.72, -2.0], [.86, 1.7]], pad: 1.3 },
    // west, a long level one over the nest wall
    { path: [[.05, 2.5, .2], [-1.3, 3.7, .55], [-3.0, 4.3, .9], [-5.0, 5.3, 1.1], [-7.2, 5.45, 2.0], [-9.3, 5.7, 2.2]], r: .54, sides: [[.55, -1.9], [.68, 2.0], [.84, -1.7]], pad: 1.4 },
    { path: [[.05, 2.8, .05], [-1.0, 4.5, -.7], [-2.6, 5.9, -1.4], [-4.8, 6.8, -2.6], [-7.2, 7.0, -3.6]], r: .42, sides: [[.66, 2.0], [.84, -1.6]], pad: 1.45 },
    // the top tier: two that lie down where the others climbed
    { path: [[.18, 2.8, .1], [.3, 4.6, 0], [-.4, 6.4, .2], [-1.6, 7.9, .3], [-3.6, 8.25, .5]], r: .38, sides: [[.7, 1.7], [.82, -1.8]], pad: 1.65 },
    { path: [[.2, 2.8, .05], [.5, 4.7, -.5], [.5, 6.6, -.9], [1.5, 8.1, -1.2], [3.7, 8.4, -1.5]], r: .36, sides: [[.72, -1.7], [.84, 1.8]], pad: 1.65 },
    // and three that fill the middle, over the trunk: one at the top, one toward the one who looks, one behind
    { path: [[.15, 2.8, .15], [-.1, 4.8, .5], [.5, 6.8, .6], [.3, 8.3, .9], [-.3, 8.85, 1.7]], r: .32, sides: [[.72, 1.8], [.84, -1.8]], pad: 1.6 },
    { path: [[.05, 2.7, .2], [-.6, 4.4, 1.1], [-1.1, 6.0, 1.8], [-1.5, 6.6, 3.0]], r: .32, sides: [[.72, 1.7]], pad: 1.5 },
    { path: [[.2, 2.8, 0], [.9, 4.6, -1.0], [1.0, 6.1, -2.1], [1.3, 6.6, -3.3]], r: .3, sides: [[.74, -1.6]], pad: 1.45 },
    // north, over the way
    { path: [[.15, 2.8, .05], [.2, 4.6, -1.2], [-.2, 6.3, -2.8], [.4, 6.9, -5.0]], r: .34, sides: [[.76, 1.7]], pad: 1.35 },
    // low, to the south-west: the one the bench sits under
    { path: [[.05, 2.4, .3], [-.6, 3.6, 1.2], [-1.7, 4.5, 2.6], [-2.4, 5.1, 4.6]], r: .34, sides: [[.8, -1.5]], pad: 1.2 },
  ],
  pad: { density: 5.0, spray: [.44, .66], flat: .32, side: 1.12, under: .32 },
  leaf: PF_CRIMSON,
  wood: { dark: '#2e151f', warm: '#73301f', lit: '#ff9548' },   // (task ST1) near black with burning edges, as painting 34 has it; it was one brown (5a332c, 96492f, f28c4c)
  wind: { ...PF_WIND, push: .55 },
  falling: { n: 26, every: 9, size: .2 },
  dapple: [.62, .36],
};
/** its leaves come down on the paving (y .13, its foot stands at .43) or on the planter it grows in (the first of OA_BEDS). Handed over where the tree is built */
export const GREAT_TREE_LANDS: Lands = { y: -.30, bed: [1.35, .2, 3.6, 2.2] };

/** a standing oak in JOIN_OAK's own measures (JN1): 2.9 m of trunk, a crown 1.9 m to each side, 5.6 m tall. Its crown is its own object */
export const PF_OAK: TreeSpec = {
  at: [0, 0, 0], yaw: 0, seed: 12,
  trunk: { path: [[0, -.02, 0], [.09, .8, .03], [-.05, 1.6, 0], [0, 2.4, 0]], r: [.46, .34], flare: .55, roots: 5 },
  boughs: [
    { path: [[0, 1.7, 0], [.5, 2.3, .1], [.9, 2.7, .3], [1.15, 2.95, .35]], r: .26, sides: [], pad: 1.1 },
    { path: [[0, 1.75, 0], [-.5, 2.4, -.1], [-.9, 2.8, -.1], [-1.2, 3.05, -.2]], r: .26, sides: [], pad: 1.1 },
    { path: [[0, 1.9, 0], [.0, 2.5, .5], [-.15, 2.9, 1.0]], r: .22, sides: [], pad: .9 },
    { path: [[0, 1.9, 0], [.1, 2.6, -.5], [.2, 3.0, -1.05]], r: .22, sides: [], pad: .9 },
    { path: [[0, 2.0, 0], [.3, 3.0, .1], [.9, 3.75, .15]], r: .2, sides: [], pad: 1.15 },
    { path: [[0, 2.0, 0], [-.3, 3.1, -.05], [-.85, 3.85, -.1]], r: .2, sides: [], pad: 1.15 },
    { path: [[0, 2.1, 0], [.05, 3.4, .1], [.05, 4.3, .1]], r: .18, sides: [], pad: 1.2 },
  ],
  pad: { density: 21, spray: [.38, .54], flat: .74, side: .95, under: .16, even: .5, core: .8 },
  leaf: PF_OAKLEAF, wood: { dark: '#3b2a3e', warm: '#7a4c2a', lit: '#d08a4a' }, wind: { ...PF_WIND, push: .14 }, falling: { n: 0, every: 9, size: .2 },
};

/** a piece of hedge and a corner of a bed, to look at the leaf on them (the page only: their places in the court wait). Round
 *  clumps of unlike size, each a dark heart under small leaves, light along the top; flowers are dabs of colour over them */
const clump = (at: V3, w: number, h: number, n: number, size: number, tone = 0): MassSpec => ({ at, r: [w, h, w * .8], way: 'drape', n, size: [size * .8, size * 1.15], tone, heart: 1 });
const dabs = (at: V3, w: number, h: number, n: number, size = .16): MassSpec => ({ at, r: [w, h, w * .8], way: 'drape', n, size: [size * .7, size * 1.25], tone: .1, over: 1.24 });
export const PF_HEDGE_TRY: MassSpec[] = [clump([-.2, .5, 0], .72, .58, 70, .4), clump([.75, .36, .16], .48, .4, 36, .36, -.05), clump([1.7, .64, -.05], .82, .72, 84, .42, .04), clump([2.75, .38, .18], .46, .42, 34, .36, -.06), clump([3.6, .54, 0], .7, .6, 66, .4), clump([4.5, .34, .1], .44, .38, 30, .34)];
export const PF_BED_TRY: { leaf: LeafLook; masses: MassSpec[] }[] = [
  { leaf: PF_BLADES, masses: [{ at: [-.1, 0, 1.0], r: [.5, .5, .5], way: 'rise', n: 17, size: [.8, 1.35] }, { at: [2.9, 0, .8], r: [.35, .4, .35], way: 'rise', n: 11, size: [.5, .85] }] },
  { leaf: PF_BEDLEAF, masses: [clump([1.35, .55, .1], .9, .72, 86, .46, .02), clump([2.5, .3, .3], .5, .38, 34, .38, -.05), clump([3.6, .46, -.1], .72, .58, 62, .42)] },
  { leaf: PF_FLOWERS, masses: [dabs([-.2, .5, 0], .72, .58, 30), dabs([1.7, .64, -.05], .82, .72, 26), dabs([3.6, .54, 0], .7, .6, 22)].map(m => ({ ...m, at: [m.at[0] - 5.6, m.at[1], m.at[2]] as V3 })) },
];
