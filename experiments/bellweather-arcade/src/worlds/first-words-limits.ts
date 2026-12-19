// The three limits on the Wind Garden crossing (task PF1, behind `?limits=1`, docs/PLAY-FIRST.md): beads (tokens), the ribbon
// (the context window) and the ghosts of what comes next. Rules as data; src/dream/limits.ts plays them, kit/beads.ts counts
// beads, kit/likely.ts weighs the ghosts with the game's own next-word model (kit/ngram.ts) reading what each place "says".
import type { BeadRules } from '../kit/beads';
import type { LikelySource } from '../kit/likely';

export interface LimitMode {
  /** beads the chest ring holds */
  ring: number;
  /** beads the ribbon holds (its fixed length) */
  ribbon: number;
  /** the far bell rings (and refills the ring) every this many seconds */
  beat: number;
  /** wildness before the player shouts (0 calm .. 1 wild) */
  wild: number;
}
export type LimitChallenge = 'toy' | 'tokens' | 'memory' | 'wild';
export const LIMIT_MODES: Record<LimitChallenge, LimitMode> = {
  // no challenge: generous, a toy
  toy: { ring: 40, ribbon: 30, beat: 14, wild: .1 },
  // cross on twelve beads (the bell still rings, slowly, so nobody is ever stuck)
  tokens: { ring: 12, ribbon: 30, beat: 30, wild: .1 },
  // a ribbon that holds two things ("a plank" is two beads)
  memory: { ring: 40, ribbon: 4, beat: 14, wild: .1 },
  // the wild setting: many flickering ghosts, results bigger and less exact
  wild: { ring: 40, ribbon: 30, beat: 14, wild: .7 },
};

/** a word of up to five letters is one bead ("plank"), up to nine two ("bri·dge", "flow·ers"), longer three ("magn·ifi·cent") */
export const BEAD_RULES: BeadRules = { one: 5, two: 9 };

/** what the surroundings say: the next-word model reads each text; the nearer a source, the more it counts */
export const LIMIT_SOURCES: LikelySource[] = [
  { id: 'gap', at: [60, -44.6], reach: 7, text: 'A bridge over the gap. Take the bridge to the bell. A long bridge over the gap. A bridge. A plank over the gap, then a plank more. A plank. A cloud carries you over the gap.' },
  { id: 'wind', at: [60, -46.2], reach: 5.5, weight: .7, text: 'A cloud in the wind. A cloud. A kite in the wind. A balloon on the wind. A cloud carries you.' },
  { id: 'flowers', at: [57.05, -40.7], reach: 4.6, text: 'A flower bridge. Flower bridge. A flower bridge for the garden. A flower. Flower bridge over the gap. Flower and flower and flower bridge.' },
  { id: 'bell', at: [60, -51.25], reach: 6.5, text: 'A bridge home. A bell. A cloud home. A bridge.' },
];

/** the ghosts there may be: what saying it would make, and its content words (in order) for the odds */
export interface GhostSpec { say: string; words: string[]; /** only on the wild setting */ wild?: boolean }
export const LIMIT_GHOSTS: GhostSpec[] = [
  { say: 'a bridge', words: ['bridge'] }, { say: 'a plank', words: ['plank'] }, { say: 'a cloud', words: ['cloud'] },
  { say: 'a flower bridge', words: ['flower', 'bridge'] }, { say: 'a kite', words: ['kite'] }, { say: 'a balloon', words: ['balloon'] },
  { say: 'a long bridge', words: ['long', 'bridge'] },
  // the wild setting dreams further
  { say: 'a duck', words: ['duck'], wild: true }, { say: 'a cake', words: ['cake'], wild: true }, { say: 'a boat', words: ['boat'], wild: true },
  { say: 'a tower', words: ['tower'], wild: true }, { say: 'a bell', words: ['bell'], wild: true },
];

export const LIMIT_LOOK = {
  /** ghosts shown: calm, and up to this many more at full wildness */
  ghosts: 3, wildGhosts: 5,
  /** a ghost said costs its plain beads; anything else this many times over */
  unlikely: 2,
  /** shouting: each capital letter's share and each exclamation mark raise wildness this much (capped) */
  caps: .7, capsMax: .45, bang: .14, bangMax: .4,
  /** the warning before the piece underfoot crumbles (s) */
  warnSecs: 2,
  /** colours: a lit bead, a spent one, calm ghosts, wild ghosts, a thread, a warning */
  bead: '#ffd36b', spent: '#3a4658', ghost: '#bff6ff', hot: '#ff7ab8', thread: '#fff1c2', warn: '#ff7a8a',
  /** a wild result: its size times 1 + (random - .25) * wildness * this; its colour changes at random this often per wildness */
  wildSize: 1.4, wildColour: .8, wildSwap: .3,
  colours: ['#ff5f7e', '#ffb13b', '#7de38a', '#62c8ff', '#c27dff', '#fff07a'],
};

/** Zip's lines (each said once, the first time it happens) */
export const LIMIT_LINES = {
  cut: 'Out of beads mid-word. Half a {thing}, then.',
  'cut-none': 'Out of beads. Nothing left to say it with.',
  empty: 'No beads. Wait for the bell.',
  snap: 'It fell off the end of my ribbon.',
  warn: 'The floor is slipping off my ribbon!',
  rescued: 'Note to self: remember the floor.',
  unlikely: 'Nobody pictured that. Heavy to say.',
  wild: 'Did I do that? I did that!',
};
