import type { PealSpec } from '../kit/peal';
import { ladderRoute } from '../kit/ladder';
import { CHIME_LOCK_STATION, CHIME_BARD_STATION, CHIME_KNOT_STATION } from './stop3-chime';

// The Peal for "The First Words" (task G, 15 Nov; FLAIR-RESEARCH "Recommendations" A): a rank for reading the engine.
// The town's bells are the meter. Every call the player makes before an outcome, and gets right, rings it up; a wrong
// one holds it. It never falls, is never spent, gates nothing and is not evidence (kit/peal.ts; tools/pealcheck.mjs).
//
// Where the main path already asks the player to call an outcome before seeing it (title → Chime Isle):
//   Stop 1  the skiff, first cast    "Skiff rise": which word will it say? (new in task G: its fan was visible and
//                                    nothing asked; the right call is that it won't be sure, "um", which counts double)
//           the skiff, the twist     "…toward": which word? (its favourite, "Bellweather")
//           the Gate                 where will it open, given these notes? (once per pair of notes)
//           the Gate, new orders     where will it open now the Warden's sign is in it? (once)
//   Stop 2  the Word Loom            how many slots will this message need? (once)
//   Stop 3  the vault lock           on Zip's ring (task R): the dial and the words are set before the cast, a call on
//                                    what they will make it say; right only when the whole set is (I6: the words that
//                                    make dusk its favourite, and cold), never by a lucky draw (once)
//           the bard                 the same, for a fresh line (warm), judged on the choice, not the draw (once)
//           the great bell           the same with the Warden's word pinned in front (once)
// Not feeds: Mira's sentence (a game between friends, nothing judged), the relay (building a message, not a call),
// the loom's assembled call (a build), the tower's two guided casts (chance, not a read: the research's anti-pattern).
//
// What a careful player reaches (pealcheck prints the most possible): by the end of Stop 1 about 4–5 (Chime, Peal at
// most), Stop 2 one more, Stop 3 up to four more: the top only at Chime Isle.

export const FIRST_WORDS_PEAL: PealSpec = {
  schema: 'vibelearn.peal.v1',
  steps: [
    { id: 'beep', at: 1, bells: 1, layer: 'hum' },
    { id: 'boop', at: 2, bells: 2, layer: 'pulse' },
    { id: 'ding', at: 3, bells: 3, layer: 'handbells' },
    { id: 'chime', at: 4, bells: 4, layer: 'counter' },
    { id: 'peal', at: 5, bells: 5, layer: 'pad' },
    { id: 'full-peal', at: 7, bells: 6, layer: 'choir' },
    { id: 'bellweather', at: 9, bells: 7, layer: 'shimmer' },
  ],
  sources: [
    // the skiff's engine: one state per ring (the words, in order); the call settles as the said word lands on the skiff
    { station: 'wake-skiff', decision: 'predict-next', stop: 1, points: 1, double: ['um'], keyBy: { fields: ['s0', 's1', 's2', 's3', 's4'] },
      settle: '^outcome:', delay: 3.1, drop: ['word-loaded', 'word-unloaded'], cap: 3 },
    // the Gate: one state per pair of notes (in either slot); it settles as the Gate runs (task P1-L2: on the ring)
    { station: 'blossom-gate', decision: 'destination-prediction', stop: 1, points: 1, keyBy: { fields: ['s0', 's1'], sorted: true },
      settle: '^outcome:', delay: 1.6, cap: 2 },
    { station: 'blossom-gate', decision: 'literal-prediction', stop: 1, points: 1, settle: '^gate-east$', delay: 2.2, cap: 1 },
    { station: 'loom-fit', decision: 'predict-pieces', stop: 2, points: 1, settle: '^loom-splits$', delay: 2.4, cap: 1 },
    // (task R: the tower's machines are on Zip's ring; the console's sources went with it, `?chime=console`)
    { station: 'chime-lock', decision: 'warmth-for-exact', stop: 3, points: 1, settle: '^outcome:', delay: 3.4, cap: 1 },
    { station: 'chime-bard', decision: 'warmth-for-fresh', stop: 3, points: 1, settle: '^outcome:', delay: 3.0, cap: 1 },
    { station: 'chime-knot', decision: 'rule-holds', stop: 3, points: 1, settle: '^outcome:', delay: 3.4, cap: 1 },
  ],
  soft: { bell: 4, volume: .45 },
  top: { brighten: .45, secs: 2.4 },
  rise: { secs: 1.5, flash: '#ffc56e', flashK: .75, flashSecs: 1.0, brighten: .25 },
  text: {
    en: {
      // the ladder of invented words (letter grades without the letters); a native speaker should vet them for India
      words: { beep: 'Beep', boop: 'Boop', ding: 'Ding', chime: 'Chime', peal: 'Peal', 'full-peal': 'Full Peal', bellweather: 'BELLWEATHER!' },
      // Zip, the first time it rises: what fed it (so the player knows what the bells are for)
      first: 'You called what I\'d say before I said it. The bells keep score of that, apparently. Nosy bells.',
      // Zip, once per step (then the bells speak for him)
      lines: {
        beep: 'Beep. That was me, guessing me. Weird hobby.',
        boop: 'Boop! You read my engine before it read itself.',
        ding: 'Ding! Somewhere a bell is keeping score. I didn\'t ask it to.',
        chime: 'Chime. Apparently I\'m predictable. Rude, but fair.',
        peal: 'Peal! The bells have formed an opinion about you. It\'s good.',
        'full-peal': 'Full Peal. You know what I\'ll say before I do. That\'s… a lot of trust.',
        bellweather: 'Every bell in the sky just agreed with you. Don\'t let it go to your head. It went to mine.',
      },
    },
  },
};

/** players for tools/pealcheck.mjs, played through the real rules of each station on the main path: [stop, station, actions] */
const ABSORB = ['absorb.Skiff', 'absorb.rise', 'absorb.sink'];
// (the tower on Zip's ring: the routes a player who plays it straight takes, from data)
const route = (st: typeof CHIME_LOCK_STATION, notch: string) => ladderRoute(st.content.ladder, st.content.target.split(' '), notch);
const LOCK = route(CHIME_LOCK_STATION, 'cold'), BARD = route(CHIME_BARD_STATION, 'warm'), KNOT3 = route(CHIME_KNOT_STATION, 'cold');
const beforeLast = (r: string[]) => r.slice(0, r.lastIndexOf('cast'));
// (the Gate on the ring, task P1-L2: Mira's page and the old poster first, then the poster back and the keeper's notice in)
const GATE_PAIR = ['take-satchel', 'absorb.mira', 'load.mira', 'absorb.poster', 'load.poster'], GATE_SWAP = ['unload.1', 'absorb.keeper', 'load.keeper'];
export const FIRST_WORDS_PEAL_PLAYS = {
  schema: 'vibelearn.peal-plays.v1',
  /** steps a careful player must reach by these stops (the brief: "Ding" in Stop 1) */
  mustReach: { ding: 1 },
  // calls before each cast where asked; tries a wrong pair at the Gate first (and calls that too)
  careful: [
    [1, 'wake-skiff', [...ABSORB, 'load.Skiff', 'load.rise', 'predict.um', 'cast', 'absorb.toward', 'load.toward', 'predict.Bellweather', 'cast',
      'absorb.to', 'unload.2', 'load.to', 'cast', 'load.Blossom', 'cast', 'loop-run']],
    [1, 'blossom-gate', [...GATE_PAIR, 'predict.um', 'support.route', 'cast', ...GATE_SWAP, 'predict.lotus', 'cast', 'orders.east']],
    [2, 'loom-fit', ['lift', 'lift', 'lift', 'predict.pieces']],
    [3, 'chime-lock', LOCK], [3, 'chime-bard', BARD], [3, 'chime-knot', KNOT3],
  ],
  // reasonable but imperfect: calls the favourite after "rise" (it was unsure), the Gate's first pair wrong, the Warden's
  // sign wrong, the loom right, the cold call wrong, then both dials right
  imperfect: [
    [1, 'wake-skiff', [...ABSORB, 'load.Skiff', 'load.rise', 'predict.slowly', 'cast', 'absorb.toward', 'load.toward', 'predict.Bellweather', 'cast',
      'absorb.to', 'unload.2', 'load.to', 'cast', 'load.Blossom', 'cast', 'loop-run']],
    [1, 'blossom-gate', [...GATE_PAIR, 'predict.lotus', 'support.route', 'cast', ...GATE_SWAP, 'predict.lotus', 'cast', 'orders.gardens']],
    [2, 'loom-fit', ['lift', 'lift', 'lift', 'predict.pieces']],
    // (the evening bell cast warm first, a gamble; then cold. The bard cast cold first, then warm)
    [3, 'chime-lock', [...beforeLast(LOCK).filter(a => a !== 'dial.cold'), 'cast', 'dial.cold', 'cast']], [3, 'chime-bard', [...beforeLast(BARD), 'dial.cold', 'cast', 'dial.warm', 'cast']], [3, 'chime-knot', KNOT3],
  ],
  // calls everything wrong (and casts wrong): the rank stays at nothing
  wrong: [
    [1, 'wake-skiff', [...ABSORB, 'load.Skiff', 'load.rise', 'predict.toward', 'cast', 'absorb.toward', 'load.toward', 'predict.Blossom', 'cast', 'cast', 'unload.2', 'load.toward', 'cast']],
    [1, 'blossom-gate', [...GATE_PAIR, 'predict.east', 'support.safe', 'cast', ...GATE_SWAP, 'predict.um', 'cast', 'orders.nowhere']],
    [3, 'chime-lock', [...beforeLast(LOCK).filter(a => a !== 'dial.cold'), 'dial.hot', 'cast', 'cast']], [3, 'chime-bard', [...beforeLast(BARD), 'unload.3', 'dial.cold', 'cast', 'dial.hot', 'cast']],
  ],
};
