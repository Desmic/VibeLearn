// The sound of "The First Words": music moods per story beat and ambience per place, as data
// for kit/soundscape.ts. Sparse on purpose: a few notes, then the wind and the birds.
// The three themes (worlds/first-words-themes.ts) play at the story's moments named in `cues` (story.ts and main.ts call
// them by name), after the spoken lines in `lines`; each mood's phrases quote its place's theme now and then.
import type { SoundscapeSpec } from '../kit/soundscape';
import { FIRST_WORDS_THEMES } from './first-words-themes';

export const FIRST_WORDS_SOUND: SoundscapeSpec = {
  moods: {
    // the festival town before the attack: bright, unhurried (C major pentatonic)
    town: { scale: [0, 2, 4, 7, 9], root: 261.6, rest: [7, 16], notes: [3, 5], level: .8, theme: 'first-word' },
    // after the attack: a minor colour, sparser, a low drone underneath (A). (Task P1-M: the minor seventh, G, joined the
    // scale so the town after the attack can quote "Hush": G falling to E)
    tension: { scale: [0, 2, 3, 7, 8, 10], root: 220, rest: [9, 18], notes: [2, 4], level: .7, drone: .6, theme: 'hush' },
    // thinking at a puzzle: very sparse, open chords, nothing to hurry you (F maj7)
    puzzle: { scale: [0, 4, 7, 11], root: 174.6, rest: [12, 22], notes: [2, 3], level: .5 },
    // flying the skiff: lydian lift, more notes, a soft drone (D)
    flight: { scale: [0, 2, 4, 6, 7, 9, 11], root: 293.7, rest: [4, 9], notes: [4, 7], level: .9, drone: .4, span: 2, theme: 'first-word' },
    // Blossom Isle: warm and open (G major pentatonic)
    isle: { scale: [0, 2, 4, 7, 9], root: 196, rest: [8, 15], notes: [3, 5], level: .8, theme: 'follow-my-lights' },
    // Loom Isle: a weaver's dorian (E)
    loom: { scale: [0, 2, 3, 5, 7, 9, 10], root: 164.8, rest: [8, 16], notes: [3, 5], level: .75, theme: 'follow-my-lights' },
    // Chime Isle: bells gone quiet, A major pentatonic, a little brighter (it had no music before task G)
    chime: { scale: [0, 2, 4, 7, 9], root: 220, rest: [8, 15], notes: [3, 5], level: .8, span: 2, theme: 'first-word' },
  },
  // the score (task P1-M): Zip's, Mira's and the Warden's themes; a cadence falls back to Zip's
  themes: FIRST_WORDS_THEMES,
  mainTheme: 'first-word',
  // the story's moments, by name (wait: seconds a theme may wait for a line or another theme to end before it lets go)
  cues: {
    // each compile in front of the player: "First Word", one note per stage (lattice, fill, glyphs, resolve) on the celesta
    // (P1-M2: `under`: the notes land on the stages seen, a line or not; `overlap`: a compile right after another starts at
    // once, the last one's note ringing on)
    compile: { theme: 'first-word', arrangement: 'bare', inKey: true, level: .8, wait: 3, under: true, overlap: true },
    // the attack's fray (the Warden lifts the town's voices): the same notes backwards, stopping on the third
    // (it outranks "Hush", still playing from the ship's arrival: the moment the voices are lifted is the fray's)
    fray: { theme: 'first-word', arrangement: 'bare', reverse: true, count: 3, level: .7, wait: 4, under: true, priority: 3 },
    // Mira's first lines: her theme, warm, after her line
    'mira-first': { theme: 'follow-my-lights', arrangement: 'warm', inKey: true, wait: 20, once: true },
    // "Follow my lights." as she is taken: her theme bare, over the Warden's (it outranks it)
    'mira-lights': { theme: 'follow-my-lights', arrangement: 'bare', wait: 8, priority: 2, level: .85 },
    // each of her beacons lighting, after she is taken: her theme in the distance (quieter; the caller pans it toward
    // the lantern), in the isle's key
    // (P1-M2: it outranks her first-line cue, which her beacon line can also be)
    beacon: { theme: 'follow-my-lights', arrangement: 'bare', inKey: true, level: .5, wait: 15, priority: 2 },
    // the Warden's ship and his words: "Hush" on the glass, the town's music resting under it
    // (P1-M2: `under`: its held note begins as the ship arrives, under the attack's talk)
    'warden-ship': { theme: 'hush', arrangement: 'bare', rest: true, wait: 4, every: 60, priority: 2, under: true },
    'warden-words': { theme: 'hush', arrangement: 'bare', rest: true, wait: 10, every: 90 },
    // the first flight: "First Word", warm, as the skiff rises
    'first-flight': { theme: 'first-word', arrangement: 'warm', inKey: true, wait: 6, once: true },
    // each stop done (the stars banner): the place's theme's last two notes as a cadence
    'stop-done': { theme: 'place', arrangement: 'bare', last: 2, inKey: true, wait: 6, fallback: 'first-word' },
    // the Peal's top step: the full ensemble (its layers keep playing)
    'peal-top': { theme: 'first-word', arrangement: 'full', inKey: true, wait: 8, priority: 2 },
  },
  // spoken lines that cue a theme once they have been said
  lines: [
    { speaker: 'Mira', cue: 'mira-first', first: true },
    { speaker: 'Mira', text: 'Follow my lights.', cue: 'mira-lights' },
    { speaker: 'Warden', cue: 'warden-words' },
  ],
  // the Peal's layers (worlds/first-words-peal.ts): one joins per step and stays, after Devil May Cry 5's song that
  // grows with the rank. A hum, then a pulse, handbells, a counter-melody, a pad, a choir, and a shimmer at the top
  layers: {
    hum: { kind: 'hum', level: .7 },
    pulse: { kind: 'pulse', level: .8, every: [3.2, 3.2] },
    handbells: { kind: 'handbells', level: 1, every: [2.4, 4.8] },
    counter: { kind: 'counter', level: .9, every: [6, 10] },
    pad: { kind: 'pad', level: .8 },
    choir: { kind: 'choir', level: .7 },
    shimmer: { kind: 'shimmer', level: .8, every: [3, 6] },
  },
  places: {
    town: { wind: .5, birds: .8, water: .4, chimes: .6 },
    // the town after the ship: the birds have gone quiet, the bells still stir
    'town-after': { wind: .7, birds: .15, water: .4, chimes: .3 },
    sky: { wind: 1 },
    isle: { wind: .4, birds: 1, chimes: .2 },
    loom: { wind: .5, birds: .5, water: .2 },
    chime: { wind: .4, birds: .6, chimes: .9 },
  },
};

/** which mood and place each story beat sounds like (null mood: the music rests) */
export const FIRST_WORDS_BEAT_SOUND: Record<string, { mood: string | null; place: string }> = {
  meet: { mood: 'town', place: 'town' },
  attack: { mood: null, place: 'town' },
  spark: { mood: 'tension', place: 'town-after' },
  skiff: { mood: 'tension', place: 'town-after' },
  puzzle: { mood: 'puzzle', place: 'town-after' },
  fly: { mood: 'flight', place: 'sky' },
  isle: { mood: 'isle', place: 'isle' },
  'to-loom': { mood: 'isle', place: 'isle' },
  loom: { mood: 'loom', place: 'loom' },
  'loom-puzzle': { mood: 'puzzle', place: 'loom' },
  'loom-done': { mood: 'loom', place: 'loom' },
  'to-chime': { mood: 'loom', place: 'loom' },
  chime: { mood: 'chime', place: 'chime' },
  'chime-puzzle': { mood: 'puzzle', place: 'chime' },
  'chime-done': { mood: 'chime', place: 'chime' },
};
