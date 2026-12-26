// The first look inward, and the seal (task PF3; docs/THE-WHOLE-GAME.md section 3 row 1, "see it, get it, use it").
// Data only. The idea: the likely next word; what he knows (the counts of what he has read) against what is in front of
// him (the last word on his ribbon). The play reads this (src/city/play.ts through kit/inward.ts and kit/seal-duel.ts).
//
// How the words work here, all from the real next-word engine (kit/ngram.ts), never from a table of answers:
// - Everything he hears is read by his engine (each pair of neighbouring words is counted) and goes onto his ribbon, in
//   order. A thing's own word is his for good when he touches it (met); every other word of its line is only heard
//   (borrowed): it can be said while its bead is still on the ribbon, and fades as the ribbon moves on.
// - His ghosts are the engine's likeliest next words after the last word on the ribbon, brightest first.
// - In the inward place he cannot pick a word: he can only say a ghost. A lock takes its word only when it is the
//   brightest ghost as it is said; a weaker ghost arrives thin and bounces off.
// - The place is drowsy: things trail off mid-line, which leaves the ribbon ending on the word they stopped at.
//   (tools/probes/pl4-solve.mjs walks every order of hearing and saying, and every order of touching everything.)

/** a thing or a person by the water (or by the seal) who says a short line when touched; each touch says the next line */
export interface InwardSource {
  id: string;
  /** thing: its own word is met when touched (his for good); person: only heard */
  kind: 'thing' | 'person';
  /** the word a thing gives up when touched */
  word?: string;
  /** where (x, z), in the court's frame */
  at: [number, number];
  /** what it looks like (kit/inward-props.ts builds it) */
  look: 'reed' | 'frog' | 'lily' | 'boat' | 'heron' | 'fisher' | 'sleeper' | 'door' | 'bud';
  lines: string[];
  /** how close he has to come (m); never less than the place's own least for a tap (3.2) and for the key (2.6) */
  reach?: number;
  yaw?: number;
  /** (task ST3) nobody walks nearer its middle than this (m) */
  solid?: number;
}

/** the walk after the gap (task PL4: on the city's own isles, joined by its ribbon bridges of hard light): the landing (the
 *  gap's far side), a bridge, the quiet isle with its pool, a bridge, the seal's isle, and the way on. Every place is at the
 *  court's height. `isles` are drawn by the city with its other free isles (src/city/city.ts): `at` is the isle's walking
 *  top; `bridges` with its ribbon bridges. `walk`: circles (x, z, r) that become walkable once he is over the gap. */
export const INWARD_WAY = {
  isles: [
    { isle: 'isle-s', at: [2.5, .06, -19.6] as [number, number, number], yaw: .7, scale: [.36, .34, .36] as [number, number, number] },
    { isle: 'isle-m', at: [2.5, .06, -31.5] as [number, number, number], yaw: Math.PI / 2, scale: [.78, .5, .72] as [number, number, number] },
    // (round 2) the seal's isle is set back so its own stump stands behind the seal, out of the walk
    { isle: 'isle-s', at: [2.5, .06, -48.4] as [number, number, number], yaw: 2.1, scale: [.8, .44, .8] as [number, number, number] },
  ],
  bridges: [
    { from: [2.5, .122, -21.4] as [number, number, number], to: [2.5, .122, -25.6] as [number, number, number], bow: .01, width: 2.2 },   // (task SB3, AP1-12) just under his soles (.13): the walk is flat, and a bowed deck stood over his feet
    { from: [2.5, .122, -37.4] as [number, number, number], to: [2.5, .122, -42.6] as [number, number, number], bow: .01, width: 2.2 },   // (task SB3, AP1-12)
  ],
  /** the bridge on past the seal, drawn once the seal is broken (by the place itself) */
  beyondBridge: { from: [2.5, .122, -54.4] as [number, number, number], to: [2.5, .122, -63] as [number, number, number], bow: .01, width: 2.2 },   // (task SB3, FOOT-2)
  /** walk regions on the first bridge and round to the pool's rim */
  path: [[2.5, -21.8, 1.1], [2.5, -22.8, 1.1], [2.5, -23.8, 1.1], [2.5, -24.8, 1.1], [2.5, -25.8, 1.2]] as [number, number, number][],
  /** the quiet place: a still pool (not walkable) with a rim to walk round */
  pool: { at: [2.5, -31.5] as [number, number], r: 2.6, rim: 5.6 },
  /** from the pool to the seal */
  path2: [[2.5, -37.2, 1.2], [2.5, -38.2, 1.1], [2.5, -39.2, 1.1], [2.5, -40.2, 1.1], [2.5, -41.2, 1.1], [2.5, -42.2, 1.1]] as [number, number, number][],
  /** the seal's platform and the seal itself (it closes the way at `at`); `back`: where a lost duel sets him */
  seal: { centre: [2.5, -44.3] as [number, number], r: 3.5, at: [2.5, -47.7] as [number, number], back: [2.5, -38.4] as [number, number] },
  /** the way on, walkable once the seal is broken */
  /** (task CM1) the isles' own tops are dunes: under the walk they are level at this height (just under his soles), `ease` m outside it they are
   *  themselves again; `ends`: walked places the lists here do not hold (the landing, the bridges' ends) */
  level: { y: .118, ease: .9, most: 1.2, fill: .4, ends: [[2.5, -19.6, 2.1], [2.5, -36.4, 1.4], [2.5, -41.2, 1.3]] as [number, number, number][] },
  beyond: [[2.5, -48.6, 1.2], [2.5, -50, 1.4], [2.5, -51.6, 1.4], [2.5, -53.2, 1.3], [2.5, -54.8, 1.1], [2.5, -56.4, 1.1]] as [number, number, number][],   // (task ST3, C8) no farther than the bridge's light: it thins out to nothing past z -58
};

/** the inward place (task PL4: a puzzle of foresight). Every speaker says one line, the same each time, and its words hang
 *  faintly over it before it is heard, so the player can see what a line would add. Hearing is not free: the ribbon holds
 *  `ribbon` words and the oldest fall off. The engine never forgets a count, so a line heard can make another word surer for
 *  good, until something else is heard more often. tools/probes/pl4-solve.mjs walks the ways through and the touch-everything
 *  orders: lock 1 one line (the frog itself is no help); lock 2 two lines, with nothing heard between them (anything else pushes
 *  "home" off the ribbon); lock 3 two lines in order, while the heron's line, which ends where the fisher's should, makes
 *  "night" the surer word. */
export const INWARD = {
  /** his ribbon's length here, in words (a heard word lasts while its bead is on it) */
  ribbon: 8,
  /** how many ghosts show */
  ghosts: 4,
  /** where the ring opens: within this distance of the pool's centre */
  openWithin: 6.4,
  /** the three locks, in turn, over the water (from the pool's centre): the word each wants */
  locks: [
    { word: 'frog', at: [-.2, 2.5, -1.4] as [number, number, number] },
    { word: 'home', at: [-.2, 2.5, -1.4] as [number, number, number] },
    { word: 'dawn', at: [-.2, 2.5, -1.4] as [number, number, number] },   // (task ST3: one place, one circle at a time; from there it floats clear of what else is in the picture)
  ],
  sources: [
    { id: 'frog', kind: 'thing', word: 'frog', look: 'frog', at: [3.45, -29.85] /* (task ST3) on its pads in the water: on the bank he stood in its letters (V6-16, V5-33) */, lines: ['Wake me at…'], reach: 1.9 },
    { id: 'lily', kind: 'thing', word: 'lily', look: 'lily', at: [1.2, -30.1], lines: ['At night, a bee, a frog, a frog, a…'], reach: 2.4 },   // (task IN1)
    { id: 'boat', kind: 'thing', word: 'boat', look: 'boat', at: [.9, -32.6], lines: ['The tide takes the boat home.'], reach: 2.1, yaw: .4 },
    { id: 'heron', kind: 'thing', word: 'heron', look: 'heron', at: [3.45, -33.45] /* (task ST3, V5-38) out from behind the rod */, lines: ['I fish at night, at night, at…'], reach: 1.6 },
    { id: 'reed', kind: 'thing', word: 'reed', look: 'reed', at: [-.6, -35.0], lines: ['Boat rocks. Reeds lean to the boat.'], reach: 1.6 },   // (task IN1)
    { id: 'fisher', kind: 'person', look: 'fisher', at: [5.4, -31.0], lines: ['I fish at dawn.'], reach: 1.8, yaw: -1.5 },
  ] as InwardSource[],
};

/** what the inward place says and shows (Zip's lines are barks; the place itself never explains) */
export const INWARD_LINES: Record<string, string> = {
  open: 'Oh. That’s… everything I have.',   // (task LX1) (task RP1)
  'no-ghost': '',
  thin: '“{w}”…? No.',   // (task RP1)
  wrong: '',
  lock: '',
  faded: '“{w}”. I had it. I had it in my hand.',   // (task RP1)
  ghosts: 'Wait. I know this one.',   // (task RP1)
  leave: '',
};

/** the seal the Warden left across the way (a small duel of words: docs/DUEL-OF-WORDS.md "make him say it").
 *  It has its own next-word engine, trained on `reads`; it speaks one word a beat from the last word in the air, and its
 *  ghosts (what it is about to say) hang over it. Every word said or heard near it goes into the air, and both engines
 *  read it. Each exchange it starts a sentence (`opens`); it loses the exchange if it says a word off that sentence
 *  (`path`: it misfired) or, unless `overrides`, when it has nothing to follow the last word with (it stumbled); Zip loses
 *  it when the seal reaches `threat`, and wins it at once by saying one of `answers` first. */
export interface SealExchange { opens: string[]; path: string[]; threat: string; answers: string[]; overrides?: boolean }
export const SEAL = {
  reads: 'The tide takes everything. The tide takes everything. You will forget. You will forget. Rest is kind. Rest is kind. The way stays shut. The way stays shut. Nothing is lost.',
  /** seconds a beat (how long the seal takes over each word); while his fan is open time slows by `slow` */
  beat: 4.2, slow: .3, /** (task TS4, D1222-06) s of a beat that may be slowed: one line's worth; touching again and again no longer stops it */ hold: 4,
  /** how close the duel starts (m from the seal) */
  near: 7.2,
  exchanges: [
    { opens: ['the'], path: ['the', 'tide', 'takes', 'everything'], threat: 'everything', answers: [] },
    { opens: ['you'], path: ['you', 'will', 'forget'], threat: 'forget', answers: ['rest'], overrides: true },
    { opens: ['the', 'way'], path: ['the', 'way', 'stays', 'shut'], threat: 'shut', answers: ['open'], overrides: true },
  ] as SealExchange[],
  /** a lost duel (this many exchanges lost) sets him back this far */
  loseAfter: 3, setBack: 4.5,
  sources: [
    { id: 'sleeper', kind: 'person', look: 'sleeper', at: [5.3, -43.8], lines: ['I will rest here.', 'Wake me at dawn.'], reach: 2, yaw: -1.4, solid: .95 /* (task ST3) */ },
    { id: 'door', kind: 'thing', word: 'door', look: 'door', at: [-1.3, -46.6], lines: ['This door stays open. It stays open!'], reach: 4.2, yaw: .8 },   // (task PS1: a keeper's lodge at the rim beside the seal; it stood free on the paving, between the lens and the exchange)
  ] as InwardSource[],
};
/** the seal's voice (the Warden's: tired and kind). Silent until the voice session. */
export const SEAL_LINES = {
  meet: 'You again. Or one like you. Turn back; it’s kinder.',
  between: 'You finish my sentences. I used to do that.',
  broken: 'Then go. I hope it goes differently for you.',
};
/** Zip in the duel (barks) */
export const SEAL_ZIP: Record<string, string> = {
  stumble: 'Go on. …No?',   // (task RP1)
  turned: 'Ha. Say it again.',   // (task RP1)
  answered: 'You were saying?',   // (task RP1)
  taken: '“{w}”… Hey.',   // (task RP1)
  lost: 'Ow. …Those are mine.',   // (task RP1)
  back: '“{w}”. Come here.',   // (task RP1)
  won: '',   // (task RP1)
};
