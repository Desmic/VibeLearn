// (task WL2) DATA: the door of the way, the swifts and the small golden animal of the court: where they are, when they do what.
// The things themselves: city/way-door.ts, city/swifts.ts, city/ground-animal.ts. Metres; heights are over the ground unless said.
type V3 = [number, number, number];

/** the door of the way (public/props/way/way-door.glb; TASK-AS2-NOTES.md, "The door of the way") */
export const WAY_DOOR = {
  file: ['way-door', '/props/way/'] as [string, string],
  /** its middle; it faces +z, the side the player comes from */
  at: [2.5, -10.95] as [number, number],
  /** he may stand open there all morning, so the loss is what shuts it (false: it comes with the loss, as the old one did) */
  morning: true,
  /** degrees: how far each leaf turns (the right one a little further, so its gold catch stays behind the stone), and the latch */
  leaf: { l: 60, r: 68 }, latch: 62,
  /** seconds after the door is answered: when the latch lifts for each answer (`latch`, `slip`: its sound is at 1.15), how long each part takes */
  open: { wait: { latch: 1.1, slip: 1.1 } as Record<string, number>, waitElse: .4, latch: .55, seam: .3, leaves: 1.9, leavesFrom: .4 },
  shut: 1.1,
  /** a heavy thing or his hand: degrees at the hardest shake */
  shake: { leaf: 1.5, latch: 3, seam: .6 },
  /** solids, x and z from its middle: the stone at both sides always; the middle until the leaves are clear (a share of their turn) */
  sides: [[-1.56, -.74], [.74, 1.56]] as [number, number][], deep: [-.38, .45] as [number, number], clear: .7,
  /** its paint lit from itself by this share: its face is on the shade side in the morning */
  fill: { stone: .2, leaf: .34 }, seam: 1.5,
  /** (task ST1, AG1226-01) in the morning the arch is a place to look out from: its own branches grown across the opening, low enough to lean on (city/door-rail.ts). m, from the
   *  arch's middle: `half` the opening, `past` how far each branch goes by the middle, `z` where it stands, `top` its height (he is 1.05 m tall); `hold`: solid, z from here to there;
   *  `back`: s to draw back into the stone when the door shuts */
  rail: { half: .8, past: .16, z: .2, top: .54, thick: .034, shoots: 6, clumps: 8, clump: .13, trail: 6, flowers: 30, flower: .062, hold: [-1.05, .45] as [number, number], back: .9,
    bark: '#a8765a', barkLight: '#dcae88', under: '#6b4a58', leaf: ['#5f9a55', '#7cb35e', '#4a8560'], bloom: ['#e8384a', '#ff7a62', '#c92a4c', '#ffd3b8'] },
};

/** the swifts. Perches: `x, y, z` of the bird on a wall that faces `out` (x, z); `roll` in radians, how it hangs */
export interface Perch { at: V3; out: [number, number]; roll: number; yaw?: number }
export const SWIFTS = {
  files: { near: '/props/life/swift.glb', far: '/props/life/swift-far.glb' },
  count: { high: 9, medium: 7, low: 5 }, farCount: { high: 24, medium: 16, low: 10 },
  scale: 1.45, farScale: 2.6, fill: .22, farFill: .2,
  /** under the top edge of the stone passage in the middle of the court (its south face is at z -2.8, its top 4.03) */
  perches: [
    { at: [-.98, 3.42, -2.8], out: [0, 1], roll: .3 }, { at: [-.42, 3.6, -2.8], out: [0, 1], roll: -.22, yaw: .35 },
    { at: [4.05, 3.6, -2.8], out: [0, 1], roll: .12 }, { at: [4.5, 3.3, -2.8], out: [0, 1], roll: -.38, yaw: -.4 }, { at: [4.72, 3.62, -2.8], out: [0, 1], roll: .24 },
  ] as Perch[],
  /** the nest wall behind the great tree: a ray from in front of it finds its face (z, y) */
  wall: { name: 'oa-nestwall', from: -6, spots: [[-2.3, 2.5], [-3.3, 2.2], [-8.1, 2.7], [-9.3, 2.2]] as [number, number][] },
  /** the way they fly, closed: in low over the court from the west, out over the rail, up along the water, round behind the tree */
  way: [[-6.5, 4.6, 7.2], [-1.6, 3.5, 3.4], [3.2, 3.9, 2.2], [8.2, 5.2, 4.8], [15, 7, 3], [17, 9.5, -8], [9, 9.2, -16], [-3, 10.5, -17], [-15, 11.5, -10], [-17, 9.5, 2], [-12.5, 6.5, 8.5]] as V3[],
  farWay: [[12, 7.2, -5], [18, 9, -13], [12, 12, -21], [0, 11.5, -22], [-4, 9.5, -16], [6, 8, -13], [14, 5.6, 0], [18, 7, 6]] as V3[],
  speed: [7.6, 9.6] as [number, number], farSpeed: 8.4,
  /** how close together they keep on the way (m along it), and to its sides */
  string: 1.7, spread: [1.5, .8, 1.5] as V3,
  low: 2.7, lens: 4.4,
  /** seconds: how long they cling, how long they are out */
  rest: [11, 20] as [number, number], out: [15, 24] as [number, number], first: 5,
  /** he runs (m/s) within this many metres of one that clings: they burst off */
  scatter: { speed: 3, within: 6.4 },
  /** the Warden comes: away over the water, and gone after `secs`; back with the voice, one alone and the rest `after` it */
  leave: { to: [70, 26, -30] as V3, speed: 15, secs: 6.5 }, back: { from: [46, 17, -14] as V3, after: 7, apart: .9 },
};

/** the small golden animal: one, with its own business. `on`: a height it jumps up to; `face`: how it sits (radians, 0 looks along +z) */
export interface AnimalSpot { at: [number, number]; on?: number; from?: [number, number]; face?: number; secs: [number, number] }
export const GROUND_ANIMAL = {
  file: '/props/life/ground-animal.glb', scale: 1.12, fill: .12,
  start: 0,
  spots: [
    { at: [5.35, -2.52], on: .66, from: [4.35, -1.7], face: -1.35, secs: [12, 20] },   // on the lip of the flower bed, before the water
    { at: [-.9, .2], secs: [7, 12] },                                                  // the open paving before the passage
    { at: [2.6, 1.3], secs: [6, 11] },
    { at: [5.55, 5.15], on: .61, from: [4.4, 5.9], face: 1.1, secs: [10, 18] },        // the bed by the lilies: it looks at the lake
    { at: [-2.6, 1.9], secs: [6, 10] },
  ] as AnimalSpot[],
  /** the ground it knows (x0, x1, z0, z1) */
  ground: [-8, 8.4, -2.4, 9.4] as [number, number, number, number],
  hop: 1.6, flee: 3.4, retry: 5,   // (task WL2) (mend 25 Dec) `retry`: s before it sets out again for a place it was called to and could not come to
  /** a run within `run` m, or anybody's step within `touch` m, startles it */
  startle: { run: 3.6, speed: 2.6, touch: 1.15, again: 5 },
  /** he stands still for `secs` within `near` m: it comes and sits this far from him */
  trust: { secs: 3.5, near: 7.5, sits: 1.9, rest: 26 },
  hide: [-7.0, 1.9] as [number, number],
};
