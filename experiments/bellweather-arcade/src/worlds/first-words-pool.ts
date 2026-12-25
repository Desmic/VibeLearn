// The living pool (task IN1): data only. Who lives at the quiet water and at the seal, where each stands, how the water goes on
// by itself, what happens for somebody who stands still there, and what is said to somebody who comes to the seal too soon.
// src/city/pool-life.ts plays it. Places are metres in the court's frame; a yaw of 0 faces +z.
//
// The one idea: there is one fish in the pool. The fisher has never had it, the heron has never had it. It takes the words that
// miss, and it comes of its own accord to whoever stands still.

export const POOL = {   // (task IN1)
  /** the heron: its root this far under the water (its feet do not show), its own yaw (three-quarter to the way he comes), how far its neck turns */
  heron: { at: [3.45, -33.45] as [number, number], yaw: -1.25, under: .14, neck: 1.75, /** the strike: s into the clip it touches, and where, out from its root */ hitAt: 2.27, reach: .6, top: 1.62 },
  /** the small boat with its lamp, along the rim */
  boat: { at: [.9, -32.6] as [number, number], yaw: -.6, bob: .02, sway: .035, top: 1.72 },
  /** the fisher: his seat, how far the rod's tip is raised (rad), where the rod sits in the hand, how much larger than modelled the float is drawn */
  fisher: { person: 4107, seat: .62, rodUp: .42, grip: [0, -.075, -.024] as [number, number, number], float: 2.4, top: 1.9,
    doze: 'Doze', awake: 'ChairSit', upperArm: [.16, -.78, -.6] as [number, number, number], foreArm: [-.1, .02, -1] as [number, number, number] },
  /** the one asleep by the seal, sitting on the bench; the arm that points back to the water */
  sleeper: { person: 5213, clip: 'Doze', top: 1.6, point: 3.4 },
  /** the lily: its pads lie in the water; the largest bloom is the one that speaks */
  lily: { top: .95, pads: [[0, 0, .46, .3], [.52, .34, .3, 2.1], [-.44, .42, .26, 4.0], [.3, -.5, .22, 5.2], [-.55, -.24, .19, 1.2]] as [number, number, number, number][],
    blooms: [[0, 0, .34], [.5, .36, .15], [-.42, .4, .11]] as [number, number, number][] },
  lodge: { top: 2.62, sway: .05 },
  /** the frog: its own letters (kit/letter-creature.ts), so high off the ground that they stand on it */
  frog: { plan: 'worm', colour: '#ff8a3d', scale: .7, up: .12, top: 1.15 },   // (task IN1, IN1-R2)
  /** more pads, out on the water, and reeds standing in its far edge (from the pool's centre: x, z, size, turn) */
  pads: [[-1.9, 1.05, .24, 1], [-2.15, .55, .17, 3], [-.3, -2.2, .22, .4], [.25, -2.05, .15, 5], /* (task ST3) the frog's own */ [.42, 1.68, .27, 2.2], [.93, 1.62, .3, 4.4], [1.52, 1.52, .26, 1.2]] as [number, number, number, number][],
  reeds: [[-.95, -2.42, 1.0], [-.6, -2.5, .8], [-1.3, -2.25, .72], [2.42, -.62, .7]] as [number, number, number][],
  /** the tree that leans over from behind, and what it lets fall (from the pool's centre) */
  tree: { at: [4.45, -3.2] as [number, number], yaw: .5, scale: .9 } /* (task ST3, V6-01) on the wave's side: from the west his lens goes in and out of it (it was at [-4.9, -3.3], 1.45: a red sheet over the seal's first words) */, petals: 16,
  /** the rim: stones laid round, each its own tone */
  rim: { stones: 46, depth: .34, high: .13, colors: ['#f1e4cd', '#e9d6c4', '#d9c6d6', '#f6ecd8', '#cdb9cf'] },
};

/** the fish: how fast it wanders and hurries (m/s), how near the rim it keeps, how high it leaps, its length (m) */
export const POOL_FISH = { wander: .34, hurry: 2.6, room: 1.95, leap: .95, long: .5, color: '#ff8a3c', pale: '#ffe2b0' };   // (task IN1)

/** what the water does for somebody who stands still beside it: the first after `after` s of standing still, and so on; when the
 *  list has been played it goes round from `again`. Nothing here is asked of the player, changes the puzzle or says a word.
 *    nibble  the fish tries the float while the fisher dozes; the float goes under; he wakes, too late
 *    strike  the heron watches it come, strikes and misses; the fish goes over its bent neck; the heron looks round at the only witness
 *    visit   the fish comes to the rim beside him and stays as long as he is still */
export const POOL_WAIT: { after: number; act: 'nibble' | 'strike' | 'visit' }[] = [   // (task IN1)
  { after: 14, act: 'nibble' }, { after: 62, act: 'strike' }, { after: 88, act: 'visit' },
];
export const POOL_AGAIN = { every: 34, acts: ['nibble', 'strike', 'visit'] as ('nibble' | 'strike' | 'visit')[] };   // (task IN1)
/** standing still: slower than this (m/s), within this far of the pool's centre (m) */
export const POOL_STILL = { speed: .25, near: 6.4, visit: 26 };   // (task IN1)
/** by itself, now and then, whoever is there (s between, least and most) */
export const POOL_OWN = { heron: [17, 31] as [number, number], leap: [38, 70] as [number, number] };   // (task IN1)

/** somebody at the seal before he has been to the water: within `near` m of it for `after` s; the sleeper answers with his eyes
 *  shut and one arm out toward the pool; again only once he has gone and come back, or after `again` s */
export const TOO_SOON = { near: 7.2, after: 2.2, again: 38, who: 'sleeper',   // (task IN1)
  /** the first is only for somebody who has heard nobody at the water yet (he always walks past it): afterwards it would be untrue (IN1-R9) */
  lines: ['You’re early. It only argues with people who’ve listened to the water.', 'Still early.'] };   // (task IN1)

/** (TRIAL until a person has played it) nobody is left stuck at a lock. After this many words that did not open it, or this many lines heard at it, Zip helps
 *  (src/kit/inward-help.ts): he turns to whoever would help and at last to the lock, starts the word under his breath, and says it over to himself until it is
 *  the likeliest on his own ring. Aloud `breaths` times at a lock, `every` s apart; after that he only looks. 0: never by that count. `breath` is only the start of the word, never the word */
export const POOL_HELP = { misses: 3, heard: 10, every: 9, breaths: 3, breath: { frog: 'fr…', home: 'ho…', dawn: 'da…' } as Record<string, string> };   // (task IN1)
/** the way with one guess at a lock, behind `?guesses=1`: the lines as they were before two of them got a second guess in */
export const POOL_ONE_GUESS: Record<string, string[]> = { lily: ['Lily holds a frog, a…'], reed: ['Reeds lean to the boat.'] };   // (task IN1)

export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [   // (task IN1)
  { speaker: 'inward-sleeper', text: TOO_SOON.lines[0], direction: 'to the newcomer, eyes shut, not lifting the head: dry, helpful by accident' },
  { speaker: 'inward-sleeper', text: TOO_SOON.lines[1], direction: 'the same, a minute later: hardly awake, certain' },
  { speaker: 'inward-lily', text: 'At night, a bee, a frog, a frog, a…', direction: 'a flower counting its visitors, slowly; it loses the thread on the last word and does not mind' },   // (task IN1, IN1-R5)
  { speaker: 'inward-reed', text: 'Boat rocks. Reeds lean to the boat.', direction: 'two dry whispers, the second a little longer, like wind going through' },   // (task IN1, IN1-R5)
  { speaker: 'Zip', text: POOL_HELP.breath.frog, direction: 'under his breath, to himself: the start of a word he nearly has; not to anybody' },   // (task IN1, IN1-R5)
  { speaker: 'Zip', text: POOL_HELP.breath.home, direction: 'the same' },   // (task IN1, IN1-R5)
  { speaker: 'Zip', text: POOL_HELP.breath.dawn, direction: 'the same' },   // (task IN1, IN1-R5)
];
