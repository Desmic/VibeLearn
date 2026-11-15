import type { BigSaySpec } from '../kit/big-say';

// The Big Say for "The First Words" (task G, 15 Nov; FLAIR-RESEARCH "Recommendations" B). Fired only by what the
// engine really did on a cast (kit/big-say.ts); at most once a cast, never twice running for the same reason.
// Where the main path reaches them (title → Chime Isle):
//   runaway         Mira's game: left to finish "Skiff fly to", Zip's whole engine says "the moon ." by itself
//   wakes-first     Mira's game: "Skiff fly to Blossom" finishes to Blossom Isle on its first cast
//   beat-favourite  the skiff's first cast: calling that it won't be sure ("um") when its favourite was "slowly"
// Held back: the skiff's own waking (its finale already writes the sentence over the skiff; two would be one too many)
// and Chime Isle's bard (its console is not an engine cast yet).
export const FIRST_WORDS_BIG_SAY: BigSaySpec = {
  schema: 'vibelearn.bigsay.v1',
  triggers: [
    { id: 'runaway', when: 'runaway', min: 3, stations: ['mira-sentence', 'wake-skiff'], word: 'runaway', chord: [0, 4, 7, 11, 14], line: 'runaway', after: .85 },
    { id: 'skywrite', when: 'wakes-first', stations: ['mira-sentence'], word: 'skywrite', chord: [0, 7, 12, 16, 19], line: 'skywrite', after: 3.4 },   // (in place of the engine's own banner, once the hologram has gone)
    { id: 'wordquake', when: 'beat-favourite', stations: ['wake-skiff'], word: 'wordquake', chord: [-5, 2, 7, 11, 14], after: .85 },   // (no line: the Peal speaks for this cast)
  ],
  hold: .15, beat: .16, stay: 1.7,
  text: {
    en: {
      runaway: 'Runaway Sentence!', skywrite: 'Skywrite!', wordquake: 'Wordquake!',
      // Zip, after (never explaining what the player just saw)
      'line.runaway': 'I said ALL of that? I\'ve never even been to the moon.',
      'line.skywrite': 'Words, doing things. I could get used to this.',
    },
  },
};
