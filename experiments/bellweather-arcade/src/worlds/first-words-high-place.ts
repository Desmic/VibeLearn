// (task HP1, the whole file) One high place worth the trip: where it could stand, what one steps on to get there, who is up there.
// Data only. tools/high-place-plan.mjs reads it and draws the sheet (quality/hp1/plan.jpg); src/city/high-place.ts (step two) builds the one picked.
// World metres, y up; the court's floor is y .13. A place's `at` is the middle of its floor; everything else of it is measured FROM `at`, so moving
// a place is one line. Nothing here is built yet, and no height here has been climbed by a hand.

type V3 = [number, number, number];
/** a thing to stand on: its middle on top (from `at`), half its size along x and z */
export interface Ledge { at: V3; half: [number, number]; note?: string }
/** a way up: `from` where his feet are first (world), then the ledges by name or index, in order */
export interface HighWay { id: string; by: 'legs' | 'words' | 'mount'; from: V3; steps: (number | V3)[]; note: string }
export interface HighPlace {
  id: string; name: string; at: V3; half: [number, number];
  ledges: Ledge[]; ways: HighWay[];
  /** its outline for the plan's pictures: the leg (a strip) and the sail over it (a polygon) */
  leg: V3[]; sail: V3[];
  /** where he stands to look back (from `at`, his feet) and where he looks (world) */
  view: { stand: V3; look: V3 };
}

/** the four spots drawn side by side; the supervisor picks one */
export const HIGH_PLACES: HighPlace[] = [
  { id: 'fold', name: 'The leaning fold (east bed, beside the gate)', at: [5.8, 7.25, -3.3], half: [1.1, 1],
    // a broad foot in the east bed, where a solid already stands; a zigzag of folded lips up its water side; all of it south of z -4.4
    ledges: [
      { at: [1.1, -5.65, .65], half: [.45, .4] }, { at: [2.5, -4.75, .1], half: [.4, .45] }, { at: [1.1, -3.8, -.3], half: [.45, .4] },
      { at: [-.2, -2.85, .4], half: [.45, .4], note: 'level with the gate\'s roof today (4.25)' }, { at: [.7, -1.9, 1.5], half: [.45, .4] }, { at: [1.9, -.95, .7], half: [.45, .4] },
    ],
    ways: [
      { id: 'legs', by: 'legs', from: [6.9, .68, -2.75], steps: [0, 1, 2, 3, 4, 5, [0, 0, 0]], note: 'from the flower bed (.55 m over the paving), lip to lip' },
      { id: 'roof', by: 'words', from: [4.6, 4.25, -3.1], steps: [3, 4, 5, [0, 0, 0]], note: 'off the gate\'s roof, or off a made tower\'s drum beside it' },
      { id: 'mount', by: 'mount', from: [2, 9, 3], steps: [[0, 0, 0]], note: 'a flying mount sets him down on it (RD1: MOUNT_LAND)' },
    ],
    leg: [[-.9, -6.6, -1.9], [1.3, -6.6, -.9], [1.0, 0, -.6], [-.7, 0, -.6]], sail: [[-1.5, 2.1, -.5], [-.2, 2.45, -.7], [1.4, 2.3, -.6], [3.2, 2.7, -.3], [1.4, 1.85, .3], [-.9, 1.7, .5]],
    view: { stand: [-.2, 0, .8], look: [-1.2, 0, 4.2] } },
  { id: 'crown', name: 'Over the great tree\'s crown (nest wall)', at: [-9.6, 9.5, -5.8], half: [1.2, 1.2],
    ledges: [
      { at: [.9, -8.55, 6.2], half: [.3, .8], note: 'the west rail' }, { at: [-.2, -7.6, 5.7], half: [.5, .4] }, { at: [-1.2, -6.7, 5.0], half: [.45, .4] }, { at: [-.1, -5.75, 4.8], half: [.45, .3] },
      { at: [-.7, -4.95, 4.2], half: [1, .7], note: 'the nest wall\'s south end' }, { at: [-2.4, -4.0, 3.6], half: [.45, .45] }, { at: [-3.3, -3.05, 2.6], half: [.45, .45] },
      { at: [-3.4, -2.1, 1.3], half: [.45, .45] }, { at: [-2.9, -1.05, .2], half: [.45, .45] },
    ],
    ways: [{ id: 'legs', by: 'legs', from: [-8.2, .13, .4], steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, [0, 0, 0]], note: 'rail, nest wall, then round behind the crown, over open air' }],
    leg: [[-1.6, -5, -.8], [-.4, -5, .8], [.5, 0, .4], [-.6, 0, -.5]], sail: [[-1.6, 1.9, .3], [0, 2.6, 0], [3.2, 3, .2], [.9, 1.8, .7]],
    view: { stand: [.9, 0, .9], look: [2, 0, 4] } },
  { id: 'roof', name: 'The gate\'s roof', at: [1.8, 4.25, -3.7], half: [3, .85],
    ledges: [{ at: [5.1, -2.65, 1.05], half: [.45, .4] }, { at: [6.5, -1.75, .5], half: [.4, .45] }, { at: [5.1, -.8, .1], half: [.45, .4] }],
    ways: [{ id: 'legs', by: 'legs', from: [6.9, .68, -2.75], steps: [0, 1, 2, [1.9, 0, 0]], note: 'three lips in the east bed, then the roof' }],
    leg: [], sail: [[-3.1, 0, .9], [3.1, 0, .9], [3.1, .2, -.8], [-3.1, .2, -.8]],
    view: { stand: [0, 0, .6], look: [0, 0, 3.5] } },
  { id: 'isle', name: 'A small isle, hung behind the gate', at: [.4, 8.1, -10.6], half: [1.5, 1.2],
    ledges: [{ at: [6.5, -6.5, 7.95], half: [.45, .4] }, { at: [7.9, -5.6, 7.4], half: [.4, .45] }, { at: [6.5, -4.65, 7], half: [.45, .4] }, { at: [2.9, -3.85, 5.4], half: [1.5, 2.2], note: 'the gate\'s roof' },
      { at: [2.2, -2.9, 2.3], half: [.5, .45] }, { at: [3.3, -1.95, 1.2], half: [.45, .45] }, { at: [2.7, -.95, 0], half: [.45, .45] }],
    ways: [{ id: 'legs', by: 'legs', from: [6.9, .68, -2.75], steps: [0, 1, 2, 3, 4, 5, 6, [0, 0, 0]], note: 'the bed, the roof, then three hung stones over the back court' }],
    leg: [[-1.5, 0, .5], [1.5, 0, .3], [.3, -2.6, 0], [-.3, -2.2, 0]], sail: [[-1.7, 0, .7], [-.9, 1.5, 0], [.2, 2.2, -.2], [1.7, .1, .6]],
    view: { stand: [0, 0, 1], look: [0, 0, 13] } },
];
/** HP1's choice; the supervisor's to change */
export const HIGH_PICK = 'fold';

/** what lives there. The bible's Bell-singer "climbs a ribbon ladder and sings into a bell's mouth ... after one note for a century"
 *  (docs/WORLD-BIBLE.md, section 4): already one of the court's people (PURSUIT_FOLK 38). A proposal; the supervisor settles it with CT1. */
export const HIGH_LIFE = {
  who: { seed: 38, at: [.55, 0, -.45] as V3, face: 2.2 },
  /** the old bell under the sail: it turns slowly and catches the sun, and that small light is what is seen from the court; a ribbon runs from the point */
  bell: { at: [1.05, 1.95, -.25] as V3, r: .42, turn: .32, sway: .06 }, ribbon: { from: [3.2, 2.7, -.3] as V3, long: 3.2 },
};

/** what the plan takes for granted until its owner has a number: each is drawn as a range */
export const HIGH_GUESS = { heights: [1.0, 1.2, 1.4], walk: 3.15, run: 5, eye: 1.45 };

// ── step two: the one that is built (spot A, the supervisor, 23 December) ──
// The still said what the sheet could not: straight up from the east bed the top stands against the pale cliff and its red trees. Only farther out
// is the wall of water behind it. So its foot stays in the bed and the sheet leans out over the east rail, long and thin, and ends in a point over
// the clouds. Everything here is in world metres; this one constant changes its whole shape, and its ground follows.
export interface Slab { at: V3; half: [number, number]; thick: number }
export const HIGH_FORM = {
  /** one folded sheet from the bed to the point: the middle of its upper face, half its width across, how deep the crease under it is */
  spine: [
    { at: [6.5, .45, -3.6], w: .8, deep: .5 }, { at: [8.1, 1.75, -3.25], w: .42, deep: .42 }, { at: [9.9, 3.75, -2.75], w: .30, deep: .36 }, { at: [11.2, 5.35, -2.1], w: .5, deep: .34 },
    { at: [12.55, 5.75, -1.7], w: .95, deep: .3 }, { at: [13.0, 6.5, -1.65], w: .7, deep: .2 }, { at: [13.25, 7.15, -1.6], w: .46, deep: .16 }, { at: [14.0, 7.8, -1.45], w: .26, deep: .1 }, { at: [15.0, 8.4, -1.3], w: .02, deep: .02 },   // (the long point, toward the water: docs/TOWN-SHAPES.md)
  ] as { at: V3; w: number; deep: number }[],
  /** the lips one climbs by, lowest first, and the floor at the end of them (tops) */
  lips: [
    { at: [7.75, 1.55, -2.8], half: [.42, .42], thick: .2 }, { at: [8.5, 2.45, -2.35], half: [.42, .42], thick: .2 }, { at: [9.25, 3.35, -2.8], half: [.42, .42], thick: .2 },
    { at: [10, 4.2, -2.2], half: [.42, .42], thick: .2 }, { at: [10.5, 5.05, -3.15], half: [.45, .4], thick: .2 },
  ] as Slab[],
  floor: { at: [11.75, 5.95, -1.7], half: [1, 1], thick: .22 } as Slab,
  /** what stands on it: the sheet's own curl (min x, max x, min z, max z, foot, top) and whoever sings (x, z, radius, foot, top) */
  curl: [12.78, 13.3, -2.5, -.8, 5.7, 7.8] as [number, number, number, number, number, number],
  who: { at: [12.35, 5.95, -2.35] as V3, r: .24, tall: 1.68 },
  /** the old bell: where it hangs from, the length of its rope, its size; he sets it going by going into it */
  bell: { from: [12.3, 7.25, -1.25] as V3, arm: [13.0, 7.05, -1.55] as V3, rope: .12, r: .3 },
  /** (grey first, the supervisor's word: judged small and grey before any art) */
  look: { stone: '#3b3645', lip: '#565062', brass: '#e8b24e', who: '#8a8090' },
};
/** its ground, for a leap or a rider: `top` the highest of it at (x, z) not above `feet`; `free` whether a body (half `body` wide) has room there;
 *  `roof` how high his feet may go under what hangs over him. Heights are world y */
export function highGround(F: typeof HIGH_FORM = HIGH_FORM, body = .3, tall = 1.5, toe = .1) {
  const all = [...F.lips, F.floor], over = (s: Slab, x: number, z: number, r: number) => Math.abs(x - s.at[0]) < s.half[0] + r && Math.abs(z - s.at[2]) < s.half[1] + r, C = F.curl, P = F.who;
  return {
    top(x: number, z: number, feet: number): number | null { let t: number | null = null; for (const s of all) if (s.at[1] <= feet && over(s, x, z, toe)) t = Math.max(t ?? -1e9, s.at[1]); return t; },
    free(x: number, z: number, feet: number) {
      for (const s of all) if (feet < s.at[1] - .02 && feet + tall > s.at[1] - s.thick && over(s, x, z, body)) return false;
      if (feet < C[5] && feet + tall > C[4] && x > C[0] - body && x < C[1] + body && z > C[2] - body && z < C[3] + body) return false;
      return !(feet < P.at[1] + P.tall && feet + tall > P.at[1] && Math.hypot(x - P.at[0], z - P.at[2]) < P.r + body);
    },
    roof(x: number, z: number, feet: number): number | null { let r: number | null = null; for (const s of all) if (s.at[1] - s.thick > feet + .4 && over(s, x, z, .1)) r = Math.min(r ?? 1e9, s.at[1] - s.thick - tall); return r; },
  };
}
