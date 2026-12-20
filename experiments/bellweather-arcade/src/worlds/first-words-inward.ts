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
//   (tools/probes/pf3-solve.mjs walks every order of hearing and saying, and proves each lock has several ways through
//   and none is open on arrival.)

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
  /** how close he has to come (m) */
  reach?: number;
  yaw?: number;
}

/** the walk after the gap: the landing, a path, the quiet place by the water, a path, the seal, and the way on */
export const INWARD_WAY = {
  /** walk regions (x, z, r) added once he is over the gap: the path to the pool and round its rim */
  path: [[2.5, -21.6, 1.3], [2.5, -23.2, 1.3], [2.6, -24.6, 1.4]] as [number, number, number][],
  /** the quiet place: a still pool (not walkable) with a rim to walk round */
  pool: { at: [2.5, -29.5] as [number, number], r: 2.1, rim: 5.4 },
  /** from the pool to the seal */
  path2: [[2.5, -35.2, 1.4], [2.5, -36.8, 1.3]] as [number, number, number][],
  /** the seal's platform and the seal itself (it closes the way at `at`) */
  seal: { centre: [2.5, -40.5] as [number, number], r: 3.6, at: [2.5, -44.2] as [number, number] },
  /** the way on, walkable once the seal is broken */
  beyond: [[2.5, -46.2, 1.3], [2.5, -47.8, 1.3], [2.5, -49.6, 1.8]] as [number, number, number][],
};

/** the inward place */
export const INWARD = {
  /** his ribbon's length here, in words (a heard word lasts while its bead is on it) */
  ribbon: 8,
  /** how many ghosts show */
  ghosts: 4,
  /** where the ring opens: within this distance of the pool's centre */
  openWithin: 6.2,
  /** the three locks, in turn, over the water: the word each wants */
  locks: [
    { word: 'frog', at: [-.9, 2.2, -1.6] as [number, number, number] },
    { word: 'home', at: [0, 2.6, -2.2] as [number, number, number] },
    { word: 'dawn', at: [.9, 2.2, -1.6] as [number, number, number] },
  ],
  sources: [
    { id: 'frog', kind: 'thing', word: 'frog', look: 'frog', at: [4.9, -27.6], lines: ['Frog frog frog!', 'The frog stares at…'], reach: 1.3 },
    { id: 'lily', kind: 'thing', word: 'lily', look: 'lily', at: [.1, -27.2], lines: ['A frog sits on a lily, a…'], reach: 1.4 },
    { id: 'boat', kind: 'thing', word: 'boat', look: 'boat', at: [-.4, -30.6], lines: ['The tide takes the boat home.'], reach: 1.6, yaw: .4 },
    { id: 'heron', kind: 'thing', word: 'heron', look: 'heron', at: [4.4, -32.2], lines: ['The heron watches the boat.'], reach: 1.4 },
    { id: 'reed', kind: 'thing', word: 'reed', look: 'reed', at: [1.0, -33.6], lines: ['The reed bends to the boat.'], reach: 1.4 },
    { id: 'fisher', kind: 'person', look: 'fisher', at: [5.2, -30.2], lines: ['I fish at dawn, every day at dawn.', 'The tide goes out at…'], reach: 1.7, yaw: -1.2 },
  ] as InwardSource[],
};

/** what the inward place says and shows (Zip's lines are barks; the place itself never explains) */
export const INWARD_LINES: Record<string, string> = {
  open: 'Oh. That’s… me. All of me.',
  'no-ghost': '',
  thin: '“{w}”. Not sure enough. It bounced.',
  wrong: '',
  lock: '',
  faded: '“{w}”… it comes next, I know it does. But the word’s gone.',
  ghosts: 'I can see what comes next. Before I say it.',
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
  beat: 4.2, slow: .3,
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
    { id: 'sleeper', kind: 'person', look: 'sleeper', at: [5.4, -40.2], lines: ['I will rest here.', 'Wake me at dawn.'], reach: 1.6, yaw: -1.4 },
    { id: 'door', kind: 'thing', word: 'door', look: 'door', at: [-.6, -41.4], lines: ['This door stays open. It stays open!'], reach: 1.5, yaw: 1.2 },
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
  stumble: 'It didn’t know what comes after that.',
  turned: 'Ha. It said what I made it hear.',
  answered: 'I finished it first.',
  taken: '“{w}”… it took that one.',
  lost: 'Ow. Back a bit. My words are lying about.',
  back: '“{w}”. Got it back.',
  won: 'It’s open.',
};
