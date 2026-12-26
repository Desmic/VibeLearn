import type { GroundSpec, LeapFeel } from '../kit/leap';

// (task JG1, the whole file) Jump and glide in the first level: how they feel, what can be stood on, and what each place does when he
// leaves the ground by it. Data only; src/kit/leap.ts moves him. `node tools/leap-table.mjs` prints the places and draws the curves.
// Desmic, 23 December: "I think jump and glide is a good mechanic." Every number here is a proposal for his hand to judge.

/** what each number does to the hand: height, how light the top feels, how surely he goes where he is leaned, how far a glide goes */
export const LEAP_FEEL: LeapFeel = {
  height: 1.2, low: .25,                       // over the rail (.86 m) with room; a tap of a key hops a little over half of it
  gravity: 19, hang: { speed: 1.7, k: .5 }, down: 1.35,   // off the ground quickly, a breath at the top, down with some weight
  most: 11,
  air: { speed: 3.3, turn: 15, rest: 3.5 },     // he goes where she leans; let go of the push and he carries on a little
  glide: { speed: 5, sink: 1.15, turn: 6.5, rest: 1.6, catch: .55, after: .1, clear: .45 },   // never slower than his run (leap-place.ts holds it to STRIDE_SPEEDS.run); 4.3 m along for each metre down; it banks round and does not snap
  late: .11, early: .14,
  lip: .22, step: .24,
  land: { soft: 5, full: 11, slow: .5, secs: .14, more: .24 },
  back: { under: 2.4, speed: 7, secs: [.7, 1.3], high: 1.2, far: 60 },
  turned: { after: 1, speed: 5, secs: [1.1, 2.2], high: .5 },   // leaning into the wind he hangs a second, no longer: a gust with petals swings him round and sets him down
  lens: { rise: .3, under: .35, foot: 9, jump: 5, open: 4.5, out: 1.1, each: .22, most: 3, ease: 2.4 },
};

/** the court's paving (his feet's height) and its rim */
export const LEAP_FLOOR = .13;
export const LEAP_COURT: [number, number, number, number] = [-9, 9, -12, 10];

/** the low things of the court he can stand on: src/facade.ts (the four rails, the south curb), OA_BEDS (src/worlds/first-words-city.ts;
 *  its height h is over the paving). Tops not measured on the drawn picture yet: the table prints them beside the drawn ones when it has them */
export const LEAP_RAILS: GroundSpec['low'] = [   // (task ST1, AP1-06: 1.285 is the top of the bar as drawn, the court kit's rail)
  { x: [-9, -8.72], z: [-12, 10], top: .965 }, { x: [8.72, 9], z: [-12, -3.5], top: 1.285 /* (task ST1, AP1-06) */ }, { x: [8.72, 9], z: [-3.5, 6.4], top: 1.135 /* (task ST1, G-OLDNUMBERS-1) the wooden bar's drawn top (OA_RAIL: .13 + .95 + .055), over the old parapet */ }, { x: [8.72, 9], z: [6.4, 10], top: .965 },
  { x: [-9, -3], z: [-12, -11.72], top: .965 }, { x: [-3, 1.3], z: [-12, -11.72], top: 1.285 }, { x: [3.7, 9], z: [-12, -11.72], top: 1.285 },   // (task ST1, LEAP-4) open where the doorway is
  { x: [-9, 9], z: [9.7, 10], top: .45 },
  // (task ST1, G-OLDNUMBERS-6) the long seat on the west side as it is drawn (COURT_SEAT_STONE), and the planter behind it. They meet at z 5.43 so that the planter's solid (to 5.47) counts as the planter's height alone
  { x: [-9, -3.87], z: [5.43, 6.1], top: .82 }, { x: [-9, -3.95], z: [4.17, 5.43], top: 1.2 },
];
/** (task ST1, AP1-06) the kit's rail as it is drawn: a bar .1 m wide, narrower than what stops a walker. Whoever stands on it is eased on to its line: the north one's z, the east one's x */
export const LEAP_BAR = { top: 1.285, north: -11.86, east: 8.86, /** (task ST1, G-CONTACT-7) the wooden one, from z -3.5 on */ wood: { top: 1.135, x: 8.95 } };
/** what stands on the beds with no solid of its own, once he can get up there: the great tree's trunk, the stall (x, z, r) */
export const LEAP_POSTS: [number, number, number][] = [[-7, -4.1, .85], [-4.4, -3.85, .7], [-3.5, -3.85, .7], [-2.7, -3.85, .7]];

/** past every edge the air blows home, toward the nearest ground: he hangs on it like a kite about three metres out, and it sets him down
 *  where he let go of the ground. It is why nothing beyond an edge can be reached before its way is open, and it is nice to do */
export const LEAP_HOME = { from: .7, full: 4.4, push: 8, up: 1.2, high: 1.3, lift: 1.7 };

/** the way over the gap once it is solved: the wind lies down there and bears him a little, so a leap and a glide are just enough */
export const LEAP_CALM: { until: 'gap'; at: [number, number, number, number]; up: number }[] = [{ until: 'gap', at: [.2, 4.8, -18, -11.5], up: .55 }];
/** the dark, until it is lit: it stands across the whole court, over the beds and out past both rails (or he glides round it), and breathes him back.
 *  In the east it reaches out only .8 m, so that it does not blow on the high place beside the gate (HP1's spot A) */
export const LEAP_HOLDS: { until: 'dark'; x: [number, number]; z: [number, number]; blow: [number, number]; reach: number }[] = [
  { until: 'dark', x: [-16, 2.5], z: [-6.3, -4.6], blow: [0, 9], reach: 2.2 }, { until: 'dark', x: [2.5, 18], z: [-6.3, -4.6], blow: [0, 9], reach: .8 }];

/** half his width in the air, the walk's own (ZIP_R in src/facade.ts), so that he never comes down where the walk will not stand; how much of his foot may hang over an edge */
export const LEAP_BODY = { body: .34, toe: .1 };

/** what a jump and a glide do at each place. `try`: from where, which way he pushes (tools/leap-table.mjs flies it and says where he comes down);
 *  `hold`: he keeps asking, so he opens; `solved`: problems done by then */
export interface LeapPlace { id: string; owner: string; what: string; breaks: string; empty: string; out: string; answer: 'its own' | 'worth it' | 'both' | 'nothing'; propose: string;
  try?: { from: [number, number, number?]; to: [number, number]; solved?: ('dark' | 'door' | 'gap')[] }[] }
export const LEAP_PLACES: LeapPlace[] = [
  { id: 'court paving', owner: 'WL2', what: 'open ground', breaks: 'nothing', empty: 'nothing', out: 'no', answer: 'nothing', propose: 'He plays with it here first. Nothing to build.', try: [{ from: [1, 6], to: [1, 0] }] },
  { id: 'west and east rails', owner: 'WL2', what: 'low walls .84 m over the paving, the sky behind them', breaks: 'nothing', empty: 'the air past them', out: 'yes: every rail is an edge', answer: 'worth it', propose: 'A rail is a place to stand, run along and step off; the wind home takes an open leap out over the clouds and brings it back. Petals and loose letters should stream toward the court in that wind, so it is seen before it is felt.', try: [{ from: [7.6, -1], to: [20, -1] }, { from: [-7.6, 1.5], to: [-20, 1.5] }] },
  { id: 'north rail beside the door', owner: 'PB1', what: 'the same rail; 5.1 m of air to the landing', breaks: 'the door and the gap, unless something holds him', empty: 'the far bank, which looks like ground and is none until the gap is solved', out: 'yes', answer: 'its own', propose: 'The wind home blows hardest here: up out of the gap and into the court. He hangs on it and is set back. When the gap is solved the wind lies down over the way.', try: [{ from: [5.5, -11.2], to: [5.5, -30], solved: ['dark'] }, { from: [2.5, -11.2], to: [2.5, -30], solved: ['dark', 'door'] }] },
  { id: 'west bed (tree and stall)', owner: 'WL2', what: 'a dais .3 m high, x -9.25 to -2.05, from the front court to the back', breaks: 'the dark: over the dais he is past it in three steps', empty: 'the space behind the tree', out: 'no', answer: 'both', propose: 'Standing on it is good (under the tree). The dark must stand over its back half until it is lit (next row). The trunk and the stall need solids of their own: today the whole bed is one block.', try: [{ from: [-4.6, -.9], to: [-4.6, -9] }, { from: [-5.4, -.9], to: [-5.4, -9], solved: ['dark'] }] },
  { id: 'east beds', owner: 'WL2', what: 'beds .5 and .55 m high', breaks: 'the dark, by the same road', empty: 'nothing', out: 'no', answer: 'both', propose: 'Flowers part under him. Same answer from the dark.', try: [{ from: [5.8, -1.7], to: [5.8, -9] }] },
  { id: 'reeds, channel, stepping stones', owner: 'WL2', what: 'flat; the curb is .07 m', breaks: 'nothing', empty: 'nothing', out: 'no', answer: 'worth it', propose: 'A landing in the channel splashes (a sound and rings on the water).' },
  { id: 'the great tree', owner: 'WL2', what: 'its lowest leaves are over 4 m up', breaks: 'nothing', empty: 'the crown', out: 'no', answer: 'nothing', propose: 'Out of reach of a jump. HP1 decides what is up there; its own ledges, not the branches.' },
  { id: 'the shell', owner: 'AF1', what: 'closed over his head, 6.2 m round the middle', breaks: 'nothing while it is closed all the way over', empty: 'nothing', out: 'no', answer: 'its own', propose: 'It holds him by being closed. A jump against its wall should be answered by the wall as a push is (trap.push is asked only for steps on the ground today).', try: [{ from: [.3, 2.6], to: [12, 2.6] }] },
  { id: 'the dark', owner: 'PB1', what: 'a block x -.6 to 4.2, z -6.3 to -3.4, no roof', breaks: 'itself: round it over either bed, over it from anything higher', empty: 'the back court before its time', out: 'no', answer: 'its own', propose: 'Let the dark be a curtain from rail to rail that closes over the beds and overhead, and breathes out: whoever leaps at it is blown softly back on to the paving. When it is lit it folds away everywhere at once.', try: [{ from: [1.7, -1.4], to: [1.7, -9] }, { from: [1.7, -1.4], to: [1.7, -9], solved: ['dark'] }] },
  { id: 'the door', owner: 'PB1', what: 'x 1.2 to 3.8 in the north rail, taller than a jump', breaks: 'nothing by itself: past the rail there is only the gap', empty: 'the sill behind it', out: 'no', answer: 'its own', propose: 'Give the door the last say on foot: with the wind home beside it a leap round it leads back into the court. A leap at the door itself could make it sing its one note. Until it opens the wind should be seen coming under it.', try: [{ from: [2.5, -9.6], to: [2.5, -20], solved: ['dark'] }] },
  { id: 'the gap, solved', owner: 'PB1', what: 'the crossing he made; open air each side', breaks: 'nothing: it is solved', empty: 'nothing', out: 'off its sides: he is brought back', answer: 'worth it', propose: 'Now the wind lies down and she may cross it by leaping and gliding as well as by what she made: the thing she could not do a minute ago. It must not call crossed() twice.', try: [{ from: [2.5, -11], to: [2.5, -30], solved: ['dark', 'door', 'gap'] }] },
  { id: 'landing and first bridge', owner: 'IN1', what: 'the landing (2.4 m), then a bridge 2.2 m wide', breaks: 'nothing', empty: 'nothing', out: 'off every side', answer: 'worth it', propose: 'The wind home gives the bridge soft sides: step off, open, come back. Nothing to build.', try: [{ from: [2.5, -20.5], to: [2.5, -40], solved: ['dark', 'door', 'gap'] }] },
  { id: 'the pool', owner: 'IN1', what: 'water 2.6 m round, no ground in it', breaks: 'its middle would be a missed edge', empty: 'nothing', out: 'no', answer: 'worth it', propose: 'A glide over the still water is the quietest thing in the level: his picture under him, rings where he comes down. The water should hold him to the ankle (ground at the water\'s height) and let him wade out. The ring must stay as it is while he is up.', try: [{ from: [2.5, -27.6], to: [2.5, -40], solved: ['dark', 'door', 'gap'] }] },
  { id: 'the second bridge and the locks', owner: 'IN1', what: 'on foot nothing in the data stops him here before the locks open', breaks: 'nothing it does not break on foot', empty: 'nothing', out: 'off its sides', answer: 'nothing', propose: 'Same as the first bridge.' },
  { id: 'the seal', owner: 'IN1', what: 'it closes the way at z -47.7; past it there is no ground until it breaks', breaks: 'itself, only if the wind home is missing', empty: 'the far side', out: 'yes, past the isle\'s rim', answer: 'its own', propose: 'The wind home holds him, and here it is the seal\'s own breath: a leap over it is turned back with the word it is saying. When it breaks, the wind lies down.', try: [{ from: [2.5, -45.5], to: [2.5, -60], solved: ['dark', 'door', 'gap'] }] },
  { id: 'the way on', owner: 'IN1', what: 'a bridge toward the ride', breaks: 'nothing', empty: 'nothing', out: 'off its sides', answer: 'nothing', propose: 'Same as the bridges.' },
  { id: 'the Gate\'s isle', owner: 'GT2', what: 'held from the white to the name; then free play. The arch is 4.9 m high', breaks: 'nothing (GT2)', empty: 'over the arch from something high', out: 'the isle\'s rim, 9.4 m round', answer: 'worth it', propose: 'In free play the best glide of the level could start here. The isle\'s walk region gives the wind home its edge.' },
  { id: 'letters lying about', owner: 'QM1', what: 'blocks to about half a metre, walked over today by o.lift', breaks: 'nothing; a row is a stair to a higher thing', empty: 'nothing', out: 'no', answer: 'worth it', propose: 'A letter is a step to jump from. In the air the leap reads their tops as any made thing\'s; o.lift must not lift him while he is up.' },
  { id: 'made things', owner: 'RD1', what: 'a house and a tree 2.7 m, a dragon 1.75 m', breaks: 'nothing in the court', empty: 'nothing', out: 'no', answer: 'worth it', propose: 'The fun of it: say a thing, get on it, leap off and open. Tops and sides from src/kit/thing-body.ts; while the climber or a ride has him the leap is off. A soft thing (a cloud, a bed) could throw him higher.' },
];
