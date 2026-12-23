// The play of the first level, "all his powers, then none" (task PF2; docs/PLAY-FIRST.md, the three 20 December sections).
// Data only: what kind of thing a word is, what a made thing's properties are, what catches Mira's page, the three acts, the
// open problems on the way out of the court and what counts as solving them, where words are met after the Warden, and Zip's
// lines. The kit reads it (kit/word-kind.ts, kit/letter-creature.ts, kit/thing-world.ts); src/city/play.ts plays it.
import type { KindSpec, PropRule } from '../kit/word-kind';
import { PLAY_LINES_MAKING } from './first-words-play-making';   // (task SP1)
export { PLAY_BODIES, PLAY_ACTS, PLAY_STOP, PLAY_NUMBERS, PLAY_FACES, PLAY_FLAPS, PLAY_ACT_LOOK, PLAY_TOWN } from './first-words-play-making';   // (task SP1)
import { PLAY_LINES_PROBLEMS } from './first-words-play-problems';   // (task SP1)
export { PLAY_SOURCES, PLAY_TOWN_TEXT, PLAY_PROBLEMS, PLAY_GAP_FAR, PLAY_MISS_MARK, PLAY_PAGES } from './first-words-play-problems';   // (task SP1)
export type { PlaySource, PlayAnswer, PlayProblem } from './first-words-play-problems';   // (task SP1)
import { PLAY_LINES_PAGE } from './first-words-play-page';   // (task SP1)
export { PLAY_PAGE } from './first-words-play-page';   // (task SP1)
export { PLAY_ALL_TEXT, PLAY_STAPLES } from './first-words-play-guesses';   // (task SP1)

/** the kinds a word can be, as directions in the word space (worlds/first-words-dream-words.ts VECTORS: same dimensions).
 *  A word not in the space at all falls to `fallback` by its letters (deterministic): never refused. */
export const PLAY_KINDS: KindSpec = {
  kinds: {
    flies: 'air:2 beast:2 life:.5',
    floats: 'air:2.5 soft:1 round:.6',
    lights: 'shine:3 warm:.4',
    bridges: 'cross:3 long:1.2 flat:.5',
    carries: 'ride:3',
    follows: 'beast:2.2 life:1 soft:.6 play:.6',
    blocks: 'hard:2.4 flat:1 tall:.8 home:.6',
    rings: 'ring:3',
    climbs: 'tall:3 hard:.5',
    grows: 'life:3 soft:.4',
    // (task PF3: food is carried and eaten; a word with food in it was a wall before)
    eats: 'food:3 soft:.3',
  },
  // the category dimensions say what part of speech a word is; a kind is about what it does, so they are left out
  ignore: ['thing', 'size', 'colour', 'stuff', 'count', 'how'],
  // a word that is nothing at all (not in the space, no ending he knows) is a small creature that looks confused (task PF3:
  // nonsense used to fly)
  fallback: ['confused'],
  // a few word endings that say what a made-up word is (checked before the letters' hash)
  endings: [['light', 'lights'], ['lamp', 'lights'], ['fly', 'flies'], ['bird', 'flies'], ['wing', 'flies'], ['boat', 'carries'], ['ship', 'carries'],
    ['wall', 'blocks'], ['bridge', 'bridges'], ['way', 'bridges'], ['bell', 'rings'], ['song', 'rings'], ['cat', 'follows'], ['dog', 'follows'], ['saur', 'follows'], ['tree', 'grows'], ['flower', 'grows'],
    ['net', 'catches'], ['web', 'catches'], ['mesh', 'catches'], ['pizza', 'eats'], ['cake', 'eats'], ['pie', 'eats']],
};

/** a made thing's properties (0..1), read off its word's direction: each is a sum of weights over the (meaning) dimensions,
 *  then the kind's own (PLAY_KIND_PROPS) on top. The world answers them (kit/thing-world.ts): weight sinks, floats rises,
 *  wind takes what is light, lights pushes back the dark, rings is heard, holds and sticks catch, spans reaches across. */
export const PLAY_PROPS: Record<string, PropRule> = {
  weight: { base: .45, dims: { hard: .7, big: .45, home: .3, wood: .2, air: -.7, soft: -.45, magic: -.1 } },
  floats: { base: 0, dims: { air: 1.1, soft: .3, round: .2, hard: -.4 } },
  flies: { base: 0, dims: { air: .9, beast: .5, ride: .2 } },
  lights: { base: 0, dims: { shine: 1.3, warm: .3 } },
  burns: { base: 0, dims: { warm: 1.1, shine: .2, cold: -.8, water: -.6 } },
  reflects: { base: 0, dims: { shine: .5, hard: .5, cold: .3, flat: .3 } },
  holds: { base: 0, dims: { home: .6, wear: .7, sit: .5, round: .2 } },
  carries: { base: 0, dims: { ride: 1.3 } },
  sticks: { base: 0, dims: { food: .5, soft: .4, life: .2 } },
  grows: { base: 0, dims: { life: 1.1 } },
  rings: { base: 0, dims: { ring: 1.3 } },
  spans: { base: 0, dims: { cross: 1.2, long: .7 } },
  alive: { base: 0, dims: { beast: 1.2, life: .5 } },
  tall: { base: 0, dims: { tall: 1.2, big: .3 } },
};
/** what each kind brings to the card whatever the word (so a made-up word that flies, flies) */
export const PLAY_KIND_PROPS: Record<string, Record<string, number>> = {
  flies: { flies: 1, alive: .8, weight: .2 }, floats: { floats: 1, weight: .1 }, lights: { lights: 1, burns: .3 }, bridges: { spans: 1, weight: .6 },
  carries: { carries: 1, floats: .5 }, follows: { alive: 1 }, blocks: { weight: .9, tall: .6 }, rings: { rings: 1 }, climbs: { tall: 1, weight: .7 }, grows: { grows: 1, sticks: .4, alive: .4 },
  eats: { sticks: .6, weight: .3 }, catches: { holds: 1, weight: .2, spans: .2 }, confused: { alive: .5, weight: .25 },
};
/** a painted thing's kind from what it already does in the catalogue (DREAM_WORDS archetypes), before its word's direction */
export const PLAY_ARCHETYPE_KIND: Record<string, string> = { span: 'bridges', light: 'lights', climb: 'climbs', sound: 'rings' };
/** a painted carrying thing's kind by how it moves */
export const PLAY_MOVES_KIND: Record<string, string> = { fly: 'flies', float: 'floats', roll: 'carries' };

/** the limits that exist and are far away in the powerful minutes (nothing runs out) */
export const PLAY_LIMITS = { beads: 64, ribbon: 40, maxThings: 28,
  /** (task LN1) the tree's leaf masses, by their name in the scene: nothing is made in them */ canopy: 'oa-canopy-body',
  /** (task WL1, LN1-D6) the court's gate, where the bells hang: nothing made is stood before it (x, z; half its width, its height) */ gate: { at: [1.25, -2.1] as [number, number], r: 1.7, h: 3.2 } };

/** Zip's lines in the play (barks); `{w}` is the word, `{k}` its kind */
export const PLAY_LINES: Record<string, string> = {
  ...PLAY_LINES_MAKING,
  ...PLAY_LINES_PAGE,
  // after the Warden
  'lost': '…I’m still in here.',   // (task LX1) (task RP1)
  ...PLAY_LINES_PROBLEMS,
};
/** letters as stepping stones over a gap: the most room between two stones, the gap's width (m) */
/** ... loose letters: (task CS2) `view` s the player's own view is kept while a word falls and is read (no coming in on a person);
 *  nobody near them for `settle.after` s, they settle to `settle.to` of their size; (task SW2) `clear` px are kept free round the
 *  newest word by whatever is said while it is read (`view` s); `fold`: s in which a thing hanging before the lens draws in, and out */
export const PLAY_STONES = { step: 1.15, width: 5.4, life: 20, view: 5, clear: 6, fold: [.35, .8], settle: { after: 5, to: .42 },
  /** (task SW3) the colours a word's letters take in turn once most words are gone, and the one before that */
  colours: ['#ffb02e', '#3fd2ff', '#ff7ac8', '#7be05a'], gold: '#ffd36b',
  /** (task SW3) the lens while the stones form and he crosses: `side` m off the line of the stones, `up` m over the ground, looking at
   *  `look` m over it and never further along than `ahead` m past the middle of the way; `rest` s it stays once he is over (or the word
   *  proved short), `back` s in which it goes back to the player's own view */
  shot: { side: 5.2, up: 1.75, look: .55, back: .9, rest: .5, short: 3 },
  /** (task SW2) where a dropped word lies: a word of more than `fit` letters has smaller blocks, down to `least`, so it stays as wide
   *  as one of `fit` (any word with no clean place is tried at `least`, and kept so if it scores `gain` better); the ground weighed, from `near` to `far` m ahead of him and `across` m to either side in
   *  steps of `step`; `edge`: the share of the half view a letter must keep inside; `body`: half his width (m) with his arms;
   *  `apart`: m from him; `thin`: the least a thing over a letter counts, however thin; `low`: things by name one may walk over but
   *  a letter is lost behind or on; `sway`, `person`: how far (m) a hanging thing or a person reaches round its points; `ahead`: s
   *  between the places a walking person will be in that are weighed; `tall`: a letter
   *  taller than this share of the view is too near; `before`: how far (m) in front of a letter the ground is looked at for
   *  something standing; `tries`: places whose ground is looked at; (task SW3) `slice`: ms a frame the weighing may take. Weights a letter: not whole in
   *  the frame, behind him, something over it (by its breadth), under the thumb's stick, too near, bad ground, on or across an older word; a word: whole, each m further, each m aside */
  place: { fit: 5, least: .6, gain: 1.5, near: 1.3, far: 5.5, across: 5.6, step: .2, edge: .9, body: .5, apart: .8, thin: .55, low: ['bare-bed'] as string[], sway: .16, person: .42, ahead: .6, tall: .16, before: [.7, 1.1, 1.6], tries: 400, slice: 3, poor: -40, rest: 40,
    w: { seen: 14, him: 12, over: 12, thumb: 6, tall: 12, ground: 8, old: 2 /* (less than a letter hidden: old rows in the way crumble) */, whole: 3, far: .35, aside: .3 } } };
