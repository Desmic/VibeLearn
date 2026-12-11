// The score of "The First Words" (task P1-M; world bible section 7): three written themes, original, as data for
// kit/soundscape.ts (notes are MIDI numbers: C4 = 60; durations in beats). The instruments are kit/instruments.ts.
//
// How the three are one family (the town's key is C major pentatonic: C D E G A):
//   "First Word" (Zip)      E G A C, rising, one note per compile stage. It starts with a rising minor third (E to G)
//                           and its fourth note lands on C, the town's home note, an octave above where a C would sit
//                           under the E: the word arrives. (Why not 1-2-3-5 or 5-6-1-3: those end on the fifth or the
//                           third, which sound open, not arrived; and only a tune that opens with a minor third can
//                           give the Warden his falling minor third below.)
//   "Follow my lights"      the same four pitches, re-ordered and pushed off the beat (every note but the first comes
//   (Mira)                  half a beat early): C A E G, then E A G C. She sings his notes before he can; her second
//                           bar zig-zags up and lands on his C. She taught him his first word.
//   "Hush" (the Warden)     his first two notes turned downward: G falling to E, a minor third, in A minor (the
//                           town's relative minor), after one long held E: the very note Zip's word begins on. Heard in
//                           A minor, E is the fifth and G the flat seventh: the lullaby rocks between them and never
//                           steps down to A, its home. (The ending's clue: he knows Zip's first word, upside down.
//                           In the ending it is played on Zip's celesta: the "celesta" arrangement.)
// Nothing here quotes or imitates an existing tune: the melodies come from these constraints alone.
import type { ThemeSpec } from '../kit/soundscape';

// note names, for reading the scores
const E3 = 52, F3 = 53, G3 = 55, A2 = 45, C3 = 48, C4 = 60, E4 = 64, G4 = 67, A4 = 69, C5 = 72, E5 = 76, G5 = 79, A5 = 81, C6 = 84;

export const FIRST_WORDS_THEMES: Record<string, ThemeSpec> = {
  // "First Word" (Zip): four rising notes, one per compile stage; celesta and viola; the full ensemble for the Peal
  'first-word': {
    tempo: 66, home: C4, rising: 4,
    melody: [[E4, 1], [G4, 1], [A4, 1], [C5, 3]],
    arrangements: {
      // the celesta alone, an octave up (a compile plays these one per stage; the fray backwards, stopping on the third)
      bare: { lines: [{ inst: 'celesta', notes: [[E5, 1], [G5, 1], [A5, 1], [C6, 3]] }] },
      // the first flight: the celesta's word over the viola rising beneath it (C, E, G: sixths and thirds below)
      warm: { lines: [
        { inst: 'celesta', notes: [[E5, 1], [G5, 1], [A5, 1], [C6, 3]] },
        { inst: 'viola', notes: [[C4, 1.6], [null, .4], [E4, .6], [null, .4], [G4, 3]], level: .9 },
      ] },
      // the Peal's top step: the whole ensemble. The brass choir moves from A minor to the town's C as the word
      // arrives; the alto sings the arrival note under the celesta
      full: { lines: [
        { inst: 'celesta', notes: [[E5, 1], [G5, 1], [A5, 1], [C6, 3]] },
        { inst: 'viola', notes: [[C4, 1.6], [null, .4], [E4, .6], [null, .4], [G4, 3]], level: .7 },
        { inst: 'brass', notes: [[[A2, E3, C4], 1.5], [null, .5], [[C3, G3, E4], 4]], level: .75 },
        { inst: 'alto', notes: [[null, 3], [C5, 3]], level: .65 },
      ] },
    },
  },
  // "Follow my lights" (Mira): quick and syncopated, on the piano with the alto voice; it carries on from her beacons
  'follow-my-lights': {
    tempo: 132, home: C4, relates: [{ theme: 'first-word', as: 'reordered' }],
    melody: [[C5, .5], [A4, 1], [E4, 1], [G4, 1.5], [E4, .5], [A4, 1], [G4, 1], [C5, 1.5]],
    arrangements: {
      // the piano alone (her beacons: quieter, panned toward the lantern)
      bare: { lines: [{ inst: 'piano', notes: [[C5, .5], [A4, 1], [E4, 1], [G4, 1.5], [E4, .5], [A4, 1], [G4, 1], [C5, 1.5]], level: .8 }] },
      // her first lines: the alto sings the long, pushed notes with the piano (two lines)
      warm: { lines: [
        { inst: 'piano', notes: [[C5, .5], [A4, 1], [E4, 1], [G4, 1.5], [E4, .5], [A4, 1], [G4, 1], [C5, 1.5]], level: .8 },
        { inst: 'alto', notes: [[null, .5], [A4, .8], [null, 1.2], [G4, 1.3], [null, 1.2], [A4, .8], [null, 1.2], [C5, 1.5]], level: .8 },
      ] },
    },
  },
  // "Hush" (the Warden): one held glass-harmonica note, then a two-note lullaby falling a minor third, never resolved
  hush: {
    tempo: 54, home: 57, minor: true, cadence: false, relates: [{ theme: 'first-word', as: 'turned-down' }],
    melody: [[E5, 4], [G4, 1], [E4, 2], [G4, 1], [E4, 3]],
    arrangements: {
      // the glass alone (the town's music rests under it)
      bare: { lines: [{ inst: 'glass', notes: [[E5, 3.5], [null, .5], [G4, 1], [E4, 2], [G4, 1], [E4, 3]] }] },
      // with a viola holding F under the lullaby: the E above it is a major seventh that never settles
      warm: { lines: [
        { inst: 'glass', notes: [[E5, 3.5], [null, .5], [G4, 1], [E4, 2], [G4, 1], [E4, 3]] },
        { inst: 'viola', notes: [[null, 4], [F3, 7]], level: .7 },
      ] },
      // the ending: on Zip's celesta (its held note cannot hold: it rings once and fades)
      celesta: { lines: [{ inst: 'celesta', notes: [[E5, 4], [G4, 1], [E4, 2], [G4, 1], [E4, 3]] }] },
    },
  },
};
