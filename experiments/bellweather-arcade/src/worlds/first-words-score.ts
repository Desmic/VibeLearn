// (task MU1: the whole file) The first level's music, as data for kit/score.ts, and the one who chooses what plays (`runScore`, called every tick
// beside the run's sound). docs/DIRECTING.md 5: sound carries what is not said.
//
// One tune runs through all of it, and it is Zip's: eight bars, E G A and then a note that does not belong (F sharp, the raised fourth), looked at with
// interest and let go. The morning has it whole. In the shut place there are only its bare notes, one at a time. The pool gives it back upside down, a
// piece with each answer. At the seal he gets a little further into it each time and is broken off. When his voice comes it is whole again and ends, for
// the first time, on the high C it always turned away from; the wave carries it wide; the Gate asks it from below and he answers.
// The film sings E G A and leaves out the C. Mira's tune is made of the same four notes. After the loss hers is remembered without its last one.
// The instruments are computed (kit/instruments.ts); nothing here is quoted from anywhere but our own three themes.
import { createScore, type Note, type Piece, type Score } from '../kit/score';
import type { Loudness } from '../kit/loudness';
import type { Soundscape } from '../kit/soundscape';

// ── reading a line: 'E5 1, - .5, G5 2 .8, A3+C4+E4 4' is a note (or a chord, or a rest), its beats, and how hard ──
const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (s: string) => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw new Error('no such note: ' + s); return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
const read = (text: string) => text.split(/[,|]/).map(x => x.trim()).filter(Boolean).map(x => { const [p, d, v] = x.split(/\s+/), n: Note = p === '-' ? null : p.includes('+') ? p.split('+').map(midi) : midi(p); return (v === undefined ? [n, +d] : [n, +d, +v]) as [Note, number, number?]; });
/** a left hand: five touches a bar, 3 + 3 + 2 */
const hand = (...bars: string[]) => read(bars.map(b => { const [a, c, d, e, f] = b.split(' '); return `${a} .5, ${c} 1 .7, ${d} 1 .85, ${e} .5 .75, ${f} 1 .65`; }).join(','));
/** six even touches a bar (a rolling 6/8) */
const roll6 = (...bars: string[]) => read(bars.map(b => b.split(' ').map((n, i) => `${n} 1 ${[1, .66, .74, .84, .7, .62][i]}`).join(',')).join(','));

/** the tune, eight bars. As the morning has it, it comes to rest on E; `TUNE_HOME` goes on up to the C */
const TUNE_A = 'E5 1 .85, G5 1 .9, A5 2, F#5 1.5 .92, G5 .5 .8, D5 2 .85, E5 1 .85, G5 1 .9, A5 1 .95, B5 1, G5 3 .9, - 1, E5 1 .85, G5 1 .9, A5 2, F#5 1 .92, E5 1 .8, D5 1 .8, A4 1 .75, ';
const TUNE = TUNE_A + 'B4 1.5 .8, D5 .5 .8, G5 2 .95, E5 3 .85, - 1', TUNE_HOME = TUNE_A + 'A5 1 .9, B5 1 .95, D6 2, C6 4';
/** the same notes slower or quicker (`by`), or by whole tones of an octave (`oct`) */
const turned = (text: string, by = 1, oct = 0) => read(text).map(([n, d, v]) => (v === undefined ? [n === null ? null : (n as number) + 12 * oct, d * by] : [n === null ? null : (n as number) + 12 * oct, d * by, v]) as [Note, number, number?]);
const T_HAND = hand('C3 G3 D4 E4 G3', 'C3 A3 D4 F#4 A3', 'B2 G3 D4 E4 G3', 'E3 G3 B3 D4 G3', 'A2 E3 C4 G4 E4', 'D3 A3 C4 F#4 A3', 'G2 D3 B3 D4 G3', 'C3 G3 D4 E4 G3');
const T_BED = 'G3+C4+E4 4, A3+D4+F#4 4, G3+B3+D4 4, G3+B3+E4 4, A3+C4+E4 4, A3+C4+F#4 4, G3+B3+D4 4, G3+C4+E4 4', T_LOW = 'C3 4, C3 4, B2 4, E2 4, A2 4, D2 4, G2 4, C3 4';

// ── the morning ── the film's last chord (A, C, E, G) is still in the air; one low F opens under it and it is a wide warm day.
// The tunes sit in five notes (C D E G A) over richer chords, and at half the pace of Mira's theme, so hers fits over any bar of it
const MORNING: Piece = {
  tempo: 66, meter: 4, breathe: .022, loose: .014, level: 1,
  order: ['wake', 'open', 'air', 'people', 'wide', 'air', 'play', 'rest'], loop: 1,
  sections: {
    wake: { bars: 4, lines: [
      { inst: 'choir', role: 'bed', vel: .3, send: .6, attack: 1.6, notes: read('E4+A4 4, - 12') },
      { inst: 'strings', role: 'bed', vel: .4, send: .4, attack: 1.8, notes: read('A3+C4+E4+G4 4, F3+C4+E4+G4 8, E3+C4+D4+G4 4') },
      { inst: 'low', role: 'bed', vel: .42, send: .15, attack: .8, notes: read('- 4, F2 8, E2 4') },
      { inst: 'felt', role: 'moves', vel: .44, ring: 5, notes: read('- 4, F2 .5, C3 1 .7, A3 1 .8, E4 1.5 .8, - 2, E4 .5 .7, G4 .5 .8, D5 1 .9, - 1, G4 1 .7, E4 2 .6') },
    ] },
    open: { bars: 8, lines: [
      { inst: 'felt', role: 'tune', vel: .62, ring: 2.6, send: .34, notes: read(TUNE) },
      { inst: 'felt', role: 'moves', vel: .5, ring: 3.4, send: .25, pan: -.15, notes: T_HAND },
      { inst: 'strings', role: 'bed', vel: .28, send: .42, notes: read(T_BED) },
      { inst: 'low', role: 'bed', vel: .34, send: .12, from: .5, notes: read(T_LOW) },
      { inst: 'chime', role: 'tune', vel: .34, send: .5, pan: .3, from: .5, ring: 3, notes: read('- 15, D6 1 .8, - 15, D6 1 .8') },
    ] },
    // air: the birds and the talk have it; a chord, and three notes left lying
    air: { bars: 5, lines: [
      { inst: 'halo', role: 'bed', vel: .24, send: .7, notes: read('E5+G5 7, - 1, D5+G5 12') },   // (task MU1, AS1226-08: its last bar was a rest, and with a page that stood still beside it seven seconds of nothing. Now it leads on)
      { inst: 'strings', role: 'bed', vel: .22, send: .4, from: .55, notes: read('F3+C4+E4 7, - 1, E3+C4+D4 8, - 4') },
      { inst: 'felt', role: 'moves', vel: .42, ring: 6, notes: read('F2+C3 4, - 1, E4 1 .8, G4 2 .9, - 3, D4 1 .7, C4 5 .75, G3 1.5 .6, B3 1.5 .7') },   // (task MU1)
      { inst: 'strings', role: 'bed', vel: .24, send: .5, attack: 1.4, release: 1, notes: read('- 15, G3+B3+D4 5') },   // (task MU1)
      { inst: 'harp', role: 'moves', vel: .38, ring: 4, send: .5, pan: .35, chance: .6, notes: read('- 6, A4 .25, E5 .25 .8, G5 1.5 .7, - 12') },
    ] },
    // the people: a lower voice, bowed, that has lived here a while
    people: { bars: 8, lines: [
      { inst: 'bow', role: 'tune', vel: .5, send: .42, pan: -.12, notes: read('E4 3, D4 1 .85, B3 2 .9, D4 2 .9, C4 3 .95, A3 1 .8, G3 3 .8, - 1, A3 2 .85, D4 2 .9, G4 3, E4 1 .85, A4 2, G4 2 .9, D4 4 .8') },
      { inst: 'harp', role: 'moves', vel: .56, ring: 4, send: .42, pan: .25, notes: read('A2 2, A4 .5 .8, E5 .5 .85, G5 1 .8, E3 2, G4 .5 .8, D5 .5 .85, G5 1 .75, F3 2, A4 .5 .8, E5 .5 .85, G5 1 .8, G2 4, D3 2, A4 .5 .8, D5 .5 .85, E5 1 .8, E3 2, G4 .5 .8, D5 .5 .85, G5 1 .8, F3 2, A4 .5 .8, D5 .5 .85, E5 1 .8, G2 4') },
      { inst: 'strings', role: 'bed', vel: .28, send: .4, notes: read('E3+A3+C4 4, E3+G3+B3 4, F3+A3+C4 4, G3+C4+E4 4, F3+A3+D4 4, G3+B3+D4 4, A3+C4+D4 4, G3+C4+D4 4') },
      { inst: 'low', role: 'bed', vel: .36, send: .12, notes: read('- 16, D2 4, E2 4, F2 4, G2 4') },
      { inst: 'choir', role: 'bed', vel: .28, send: .6, from: .55, over: .2, notes: read('- 16, A3+D4 4, B3+G4 4, C4+A4 4, C4+G4 4') },
    ] },
    // the first tune again, wider: the bow has it, the piano answers
    wide: { bars: 8, lines: [
      { inst: 'bow', role: 'tune', vel: .5, send: .42, pan: -.1, notes: turned(TUNE, 1, -1) },
      { inst: 'felt', role: 'tune', vel: .46, ring: 3, send: .4, pan: .15, notes: read('- 14, D5 .5 .8, G5 .5 .9, B5 1, - 14, G5 .5 .8, D6 1.5 .9') },
      { inst: 'felt', role: 'moves', vel: .52, ring: 3.4, send: .25, pan: -.15, notes: T_HAND },
      { inst: 'strings', role: 'bed', vel: .37, send: .42, notes: read(T_BED) },
      { inst: 'low', role: 'bed', vel: .38, send: .12, notes: read(T_LOW) },
      { inst: 'horn', role: 'bed', vel: .34, send: .5, from: .6, notes: read('- 16, A3+C4 4, A3+C4 4, G3+B3 4, G3+C4 4') },
    ] },
    // the play: Mira's own tune comes by on the harp, all of it, down to the note it lands on; the piano answers it with something odd
    play: { bars: 8, lines: [
      { inst: 'harp', role: 'tune', vel: .66, ring: 1.6, send: .3, pan: .12, notes: read('C5 .25, A4 .5, E4 .5 .85, G4 .75, E4 .25 .8, A4 .5, G4 .5 .9, C5 .75, - 4, D5 .25, B4 .5, G4 .5 .85, E4 .75 .9, G4 .25 .8, B4 .5, A4 .5 .9, G4 .75, - 4, - 2, E4 .25 .8, A4 .5, G4 .5 .9, C5 .75, - 4, E5 .25, G5 .5, E5 .5 .9, D5 .75, C5 .25 .8, A4 .5 .9, G4 .5 .85, E4 .75 .8, G4 1 .8, - 3') },
      { inst: 'felt', role: 'tune', vel: .54, ring: 1.4, send: .32, pan: -.1, notes: read('- 4, - 2.25, D5 .25 .8, E5 .5, G5 1, - 4, - 1.25, E5 .25 .8, G5 .5, A5 2, - 4, - 1.25, D5 .25 .8, G5 .5, E5 .5 .9, D5 1.5 .85, - 8') },
      { inst: 'felt', role: 'moves', vel: .46, ring: .8, send: .2, pan: -.2, notes: read('F2 .75, A3+C4 .75 .8, F3 .5 .7, C3 .75 .85, A3+E4 .75 .8, F3 .5 .7, G2 .75, B3+D4 .75 .8, G3 .5 .7, D3 .75 .85, B3+E4 .75 .8, G3 .5 .7, E3 .75, G3+B3 .75 .8, E3 .5 .7, B2 .75 .85, G3+D4 .75 .8, E3 .5 .7, A2 .75, C4+E4 .75 .8, A3 .5 .7, E3 .75 .85, C4+G4 .75 .8, A3 .5 .7,' +
        'F2 .75, A3+C4 .75 .8, F3 .5 .7, C3 .75 .85, A3+E4 .75 .8, F3 .5 .7, G2 .75, B3+D4 .75 .8, G3 .5 .7, D3 .75 .85, B3+E4 .75 .8, G3 .5 .7, E3 .75, G3+C4 .75 .8, E3 .5 .7, G3 .75 .85, C4+E4 .75 .8, G3 .5 .7, C3 1, - 3') },
      { inst: 'chime', role: 'tune', vel: .36, send: .45, pan: .4, from: .65, ring: 2, notes: read('- 3.25, C6 .75, - 11.25, C6 .75, - 3.25, C6 .75, - 8, G5 4 .8') },
      { inst: 'strings', role: 'bed', vel: .28, send: .35, notes: read('A3+C4 4, B3+D4 4, G3+B3 4, C4+E4 4, A3+C4 4, B3+D4 4, G3+C4 4, G3+C4+D4 4') },
      { inst: 'low', role: 'bed', vel: .3, send: .1, release: .4, from: .55, notes: read('F2 4, G2 4, E2 4, A2 4, F2 4, G2 4, E2 4, C2 4') },
    ] },
    rest: { bars: 4, lines: [
      { inst: 'strings', role: 'bed', vel: .23, send: .5, notes: read('A3+C4+E4+G4 8, G3+C4+D4 6, - 2') },
      { inst: 'felt', role: 'moves', vel: .4, ring: 6, notes: read('- 2, E4 1 .8, A4 5, - 3, G4 1 .8, D4 4 .8') },
    ] },
  },
};

// ── the chase ── her page is loose on the wind: his tune at a run. The ground climbs a step every two bars and never arrives; the catch is what lands it
const skip = (...bars: string[]) => read(bars.map(b => { const [a, f, c] = b.split(' '); return `${a} .5, ${c} .5 .62, ${c} .5 .5, ${f} .5 .85, ${c} .5 .6, ${a} .5 .75, ${c} .5 .7, ${f} .5 .6`; }).join(','));
const CHASE: Piece = { tempo: 138, meter: 4, loose: .008, level: 1, swell: [.7, 1.1], open: [3500, 12000], order: ['run'], loop: 0, sections: { run: { bars: 8, lines: [
  { inst: 'felt', role: 'moves', vel: .52, ring: .8, send: .16, pan: -.15, notes: skip('C3 G3 E4+G4', 'C3 G3 E4+G4', 'D3 A3 F#4+A4', 'D3 A3 F#4+A4', 'E3 B3 G4+B4', 'F3 C4 A4+C5', 'G3 D4 B4+D5', 'G3 D4 C5+D5') },
  { inst: 'harp', role: 'tune', vel: .7, ring: 2, send: .3, pan: .15, notes: read('E5 .5 .85, G5 .5 .9, A5 1, F#5 .75 .9, G5 .25 .8, D5 1 .85, - 4, F#5 .5 .85, A5 .5 .9, B5 1, G5 .75 .9, A5 .25 .8, E5 1 .85, - 4, G5 .5 .85, B5 .5 .9, D6 1, B5 .75 .9, D6 .25 .8, G5 1 .85, A5 .5 .85, B5 .5 .9, D6 1, A5 .75 .9, B5 .25 .8, G5 1 .85, B5 .5 .9, D6 .5 .95, E6 1, D6 .75 .9, B5 .25 .8, A5 1 .85, B5 .5 .9, D6 .5 .9, E6 .5, D6 .5 .9, B5 .5 .9, A5 .5 .85, G5 .5 .85, D5 .5 .8') },
  { inst: 'chime', role: 'tune', vel: .46, send: .45, pan: .4, from: .6, ring: 2, notes: read('- 5, A5 .5 .8, G5 .5 .8, D6 1, - 1, - 5, B5 .5 .8, A5 .5 .8, E6 1, - 1, - 16') },
  { inst: 'low', role: 'moves', vel: .52, send: .1, attack: .05, release: .3, notes: read('C2 1.5, C2 2.5 .8, C2 1.5, C2 2.5 .8, D2 1.5, D2 2.5 .8, D2 1.5, D2 2.5 .8, E2 1.5, E2 2.5 .8, F2 1.5, F2 2.5 .8, G2 1.5, G2 2.5 .8, G2 1.5, G2 1 .8, G2 1.5') },
  { inst: 'drum', role: 'moves', vel: .4, send: .25, from: .7, notes: read(Array.from({ length: 8 }, () => 'C3 1.5, G2 1 .6, C3 1.5 .75').join(',')) },
  { inst: 'strings', role: 'bed', vel: .4, send: .35, attack: .3, notes: read('G3+C4+E4 8, A3+D4+F#4 8, B3+E4+G4 4, C4+F4+A4 4, D4+G4+B4 4, D4+G4+C5 4') },
  { inst: 'horn', role: 'bed', vel: .42, send: .4, from: .8, notes: read('- 8, D4+F#4 8, E4+G4 4, F4+A4 4, G4 4, D4+G4 4') },
] } } };
/** caught: it lands, on the beat it happens, and is given the room to */
const CAUGHT: Piece = { tempo: 96, meter: 4, breathe: .02, loose: .008, level: 1, order: ['land'], sections: { land: { bars: 4, lines: [
  { inst: 'harp', role: 'moves', vel: .74, ring: 9, roll: .035, send: .45, notes: read('C3+G3+D4+E4+G4+D5 8, D3+A3+F#4 4 .6, C3+G3+E4 4 .65') },
  { inst: 'drum', role: 'moves', vel: .6, send: .4, notes: read('C3 16') },
  { inst: 'chime', role: 'tune', vel: .6, ring: 5, send: .5, pan: .2, notes: read('G5 1, E5 .5 .8, G5 .5 .85, A5 2, F#5 1.5 .9, G5 .5 .8, D5 2 .85, E5 8 .9') },
  { inst: 'bow', role: 'tune', vel: .54, send: .45, pan: -.1, attack: .1, notes: read('G4 1, E4 .5 .8, G4 .5 .85, A4 2, F#4 1.5 .9, G4 .5 .8, D4 2 .85, E4 6 .85, - 2') },
  { inst: 'strings', role: 'bed', vel: .46, send: .45, attack: .12, release: 1.6, notes: read('G3+C4+E4+G4 4, A3+D4+F#4 4, G3+C4+E4 7, - 1') },
  { inst: 'low', role: 'bed', vel: .56, send: .15, attack: .06, notes: read('C2 8, C3 7 .8, - 1') },
] } } };

// ── the shut place ── what is left of his tune when he has no voice: its notes, one at a time, far apart, over one still chord
const BARE: Piece = { tempo: 54, meter: 4, loose: .04, level: 1, order: ['a', 'b'], loop: 0, sections: {
  a: { bars: 8, lines: [
    { inst: 'halo', role: 'bed', vel: .34, send: .7, attack: 2, notes: read('E4+B4 14, - 2, D4+A4 14, - 2') },
    { inst: 'strings', role: 'bed', vel: .3, send: .5, attack: 2.4, release: 2, notes: read('E3+B3 15, - 1, A3+E4 15, - 1') },
    { inst: 'felt', role: 'tune', vel: .46, ring: 9, send: .6, free: .07, notes: read('- 3, E4 5 .85, G4 6 .9, A4 9, F#4 5 .9, D4 4 .8') },
  ] },
  b: { bars: 6, lines: [
    { inst: 'halo', role: 'bed', vel: .32, send: .7, attack: 2, notes: read('G4+D5 11, - 1, A4+E5 11, - 1') },
    { inst: 'strings', role: 'bed', vel: .28, send: .5, attack: 2.4, release: 2, notes: read('G3+D4 11, - 1, A3+C4 11, - 1') },
    { inst: 'felt', role: 'tune', vel: .42, ring: 9, send: .6, free: .07, notes: read('- 5, G4 1 .75, B4 8 .85, A4 10 .8') },
  ] },
} };

// ── her page ── the harp is hers: it had her tune in the morning, and nothing else in the shut place has a harp. A chord turned over as the page is, warm
// after so much E and B, and her tune at half its pace, close, up to the note where it used to land. Nothing lands there; it asks once more
const PAGE: Piece = { tempo: 88, meter: 4, loose: .015, level: 1, order: ['a'], sections: { a: { bars: 5, lines: [
  { inst: 'harp', role: 'moves', vel: .56, ring: 9, roll: .085, send: .5, notes: read('F3+C4+E4+A4 11, G3+B3+E4 9 .7') },
  { inst: 'harp', role: 'tune', vel: .66, ring: 4, send: .45, free: .035, notes: read('- 1.5, C5 .5, A4 1 .92, E4 1 .84, G4 1.5 .92, E4 .5 .8, A4 1 .9, G4 1 .9, - 3.5, E4 .5 .7, A4 1 .78, G4 7 .68') },
  { inst: 'strings', role: 'bed', vel: .24, send: .5, attack: .7, release: 1.6, notes: read('F3+A3+C4 11, E3+G3+B3 8, - 1') },
  { inst: 'low', role: 'bed', vel: .2, send: .2, attack: .5, release: 1.2, notes: read('F2 11, E2 8, - 1') },
] } } };
/** further along, once, where another page of hers hangs: the same chord turned over, and her first four notes, from up ahead */
const FARTHER: Piece = { tempo: 84, meter: 4, loose: .015, level: .9, order: ['a'], sections: { a: { bars: 3, lines: [
  { inst: 'harp', role: 'moves', vel: .48, ring: 9, roll: .1, send: .9, notes: read('F3+C4+E4+A4 12') },
  { inst: 'harp', role: 'tune', vel: .58, ring: 5, send: .9, free: .035, notes: read('- 1.5, C5 .5, A4 1 .9, E4 1 .82, G4 8 .85') },
  { inst: 'halo', role: 'bed', vel: .3, send: .9, attack: .9, notes: read('A4+E5 10, - 2') },
] } } };

// ── the pool ── for thinking beside. Glass and low strings that hardly move; now and then somebody touches one key. It takes its own way round,
// each answer he finds brings one more voice, and the longer he stays the less there is of it
const POOL: Piece = {
  tempo: 50, meter: 4, loose: .05, level: 1, swell: [.4, 1.1], order: ['still', 'deep', 'near', 'open'],
  sections: {
    still: { bars: 4, next: ['deep', 'near'], lines: [
      { inst: 'halo', role: 'bed', vel: .36, send: .7, notes: read('A4+E5 8, G4+D5 8') },
      { inst: 'low', role: 'bed', vel: .3, send: .2, attack: 1.6, from: .14, over: .16, notes: read('D3 8, G2 8') },
      { inst: 'felt', role: 'tune', vel: .46, ring: 8, send: .6, from: .14, notes: read('- 3, A4 1 .8, D5 4, - 8') },
      { inst: 'felt', role: 'tune', vel: .4, ring: 8, send: .6, from: .14, chance: .5, notes: read('- 11, G4 1 .8, E4 4') },
    ] },
    deep: { bars: 4, next: ['near', 'open', 'still'], lines: [
      { inst: 'halo', role: 'bed', vel: .32, send: .7, notes: read('G4+E5 8, G4+D5 8') },
      { inst: 'strings', role: 'bed', vel: .26, send: .5, attack: 2, from: .3, over: .24, notes: read('F3+C4+E4 8, E3+C4+D4 8') },
      { inst: 'low', role: 'bed', vel: .3, send: .2, attack: 1.6, from: .14, over: .16, notes: read('F2 8, E2 8') },
      { inst: 'felt', role: 'tune', vel: .44, ring: 8, send: .6, from: .14, notes: read('- 2, C4 .5 .7, G4 1.5 .85, A4 4, - 8') },
      { inst: 'bow', role: 'tune', vel: .36, send: .6, from: .42, attack: .5, notes: read('- 8, G3 3, D4 4 .9, - 1') },
    ] },
    near: { bars: 4, next: ['open', 'still', 'deep', 'open'], lines: [
      { inst: 'halo', role: 'bed', vel: .32, send: .7, notes: read('E4+B4 8, G4+D5 8') },
      { inst: 'strings', role: 'bed', vel: .26, send: .5, attack: 2, from: .3, over: .24, notes: read('A3+C4+E4 8, G3+D4+A4 8') },
      { inst: 'low', role: 'bed', vel: .3, send: .2, attack: 1.6, from: .14, over: .16, notes: read('A2 8, G2 8') },
      { inst: 'felt', role: 'tune', vel: .44, ring: 8, send: .6, from: .14, notes: read('- 9, D4 1 .75, A4 1 .85, G4 5') },
      { inst: 'choir', role: 'bed', vel: .26, send: .8, from: .62, attack: 1.8, notes: read('C4+E4 8, D4+G4 8') },
      { inst: 'chime', role: 'tune', vel: .34, send: .8, pan: .3, from: .8, ring: 5, notes: read('- 4, E5 .5, G5 .5 .8, D6 3 .8, - 8') },
    ] },
    // almost nothing: one glass note, and the water has it
    open: { bars: 3, next: ['still', 'deep', 'near'], lines: [
      { inst: 'halo', role: 'bed', vel: .3, send: .8, attack: 1.8, notes: read('D5 7, A4 5') },
      { inst: 'harp', role: 'tune', vel: .36, ring: 7, send: .7, from: .3, chance: .5, pan: .25, notes: read('- 5, A3 .5 .8, E4 .5 .9, G4 6') },
    ] },
  },
};

/** each answer he finds: a piece of his tune, and the water giving it back upside down; with the third, both at once */
const MIRROR: { up: string; down: string; late: number }[] = [
  { up: 'E5 1 .8, G5 1 .9, A5 3', down: 'E4 1 .8, C4 1 .85, B3 4 .9', late: 3.4 },
  { up: 'F#5 1.5 .9, G5 .5 .8, D5 3', down: 'D4 1.5 .9, C4 .5 .8, F#4 4 .85', late: 3.4 },
  { up: 'E5 1 .85, G5 1 .9, A5 2, F#5 1.5 .9, G5 .5 .8, D5 5 .9', down: 'E4 1 .85, C4 1 .9, B3 2, D4 1.5 .9, C4 .5 .8, F#4 5 .9', late: 0 },
];
export const mirrored = (S: Score, i: number) => { const M = MIRROR[i]; if (!M) return;
  S.over({ inst: 'chime', role: 'tune', vel: .5, ring: 5, send: .7, pan: .2, notes: read(M.up) }, 63, .5); S.over({ inst: 'felt', role: 'tune', vel: .52, ring: 6, send: .6, pan: -.2, notes: read(M.down) }, 63, .5 + M.late); S.over({ inst: 'halo', role: 'tune', vel: .34, send: .8, attack: .3, notes: read(M.up) }, 63, .5); };

// ── the seal ── his effort. It speaks a word every 4.2 s and each sinks (sfx.advance); his pulse is an A, the third of his four, and he says his tune
// against it. Three exchanges, each a different height of the same climb: a bare pulse and the first two notes; then it walks, and he has three; then
// everything, and he has the whole line, up to the B under the C and no further. Each is broken off by a chord struck and left to ring (BROKEN)
const beat = (bars: number, kind: 0 | 1 | 2, roots: string[]) => read(Array.from({ length: bars * 4 }, (_, i) => { const r = roots[Math.floor(i / 4) % roots.length], a = i % 4 ? .84 : 1;
  return kind === 0 ? `${r} .35 ${a}, ${r} .65 .5` : kind === 1 ? `${r} .5 ${a}, ${r} .25 .55, ${r} .25 .7` : `${r}+A4 .25 ${a}, ${r} .25 .55, ${r}+E4 .25 .8, ${r} .25 .65`; }).join(','));
const SEAL_PIECE: Piece = {
  tempo: 60 / 1.05, meter: 4, loose: .004, level: 1, swell: [.66, 1.12], open: [1500, 10000], order: ['meet', 'one', 'two', 'three'],
  sections: {
    meet: { bars: 2, next: ['meet'], lines: [{ inst: 'low', role: 'bed', vel: .4, send: .2, attack: 1.4, release: 1.2, notes: read('A2 8') }, { inst: 'strings', role: 'bed', vel: .34, send: .5, attack: 1.4, release: 1.2, notes: read('A3+E4 8') }] },
    one: { bars: 4, next: ['one'], lines: [
      { inst: 'felt', role: 'moves', vel: .54, ring: .7, send: .16, notes: beat(4, 0, ['A3']) },
      { inst: 'low', role: 'bed', vel: .46, send: .15, notes: read('A2 8, A2 8') },
      { inst: 'strings', role: 'bed', vel: .36, send: .4, notes: read('A3+E4 8, A3+C4+E4 8') },
      { inst: 'bow', role: 'tune', vel: .54, send: .4, attack: .4, free: .03, notes: read('- 4, E4 2 .85, G4 5 .95, - 1, E4 1.5 .85, G4 2.5') },
    ] },
    two: { bars: 4, next: ['two'], lines: [
      { inst: 'felt', role: 'moves', vel: .58, ring: .5, send: .14, notes: beat(4, 1, ['A3', 'G3', 'F3', 'E3']) },
      { inst: 'low', role: 'bed', vel: .54, send: .15, attack: .15, notes: read('A2 4, G2 4, F2 4, E2 4') },
      { inst: 'drum', role: 'moves', vel: .46, send: .3, notes: read('A2 4, A2 4, A2 2.5, A2 1.5 .7, A2 2, A2 2 .85') },
      { inst: 'strings', role: 'bed', vel: .44, send: .4, notes: read('A3+C4+E4 4, B3+D4+G4 4, A3+C4+F4 4, B3+E4+G4 4') },
      { inst: 'horn', role: 'bed', vel: .44, send: .4, from: .5, notes: read('- 4, G3+D4 4, A3+C4 4, B3+E4 4') },
      { inst: 'bow', role: 'tune', vel: .6, send: .4, attack: .25, free: .03, notes: read('E4 1 .85, G4 1 .9, A4 3, - 1, E4 1 .85, G4 1 .9, A4 4, G4 1 .85, A4 1 .9, B4 2') },
    ] },
    three: { bars: 4, next: ['three'], lines: [
      { inst: 'felt', role: 'moves', vel: .64, ring: .5, send: .14, notes: beat(4, 2, ['A3', 'B3', 'C4', 'D4']) },
      { inst: 'low', role: 'bed', vel: .62, send: .15, attack: .1, notes: read('A2 4, B2 4, C3 4, D3 2, E3 2') },
      { inst: 'drum', role: 'moves', vel: .6, send: .3, notes: read('A2 1.5, A2 2.5 .8, A2 1.5, A2 2.5 .8, A2 1.5, A2 1 .75, A2 1.5 .85, A2 1 .85, A2 1 .9, A2 1 .95, A2 1') },
      { inst: 'strings', role: 'bed', vel: .54, send: .4, attack: .3, notes: read('A3+E4+A4 4, B3+D4+G4 4, C4+E4+G4 4, D4+F#4+A4 2, E4+G4+B4 2') },
      { inst: 'horn', role: 'bed', vel: .56, send: .4, attack: .12, notes: read('A3+E4 4, B3+D4 4, C4+E4 4, D4+F#4 2, E4 2') },
      { inst: 'bow', role: 'tune', vel: .7, send: .4, attack: .14, free: .03, notes: read('E5 1 .85, G5 1 .9, A5 2, F#5 1.5 .95, G5 .5 .85, D5 2 .9, E5 1 .9, G5 1 .95, A5 2, A5 1 .95, B5 3') },
      { inst: 'choir', role: 'bed', vel: .5, send: .6, from: .6, notes: read('E4+A4 4, D4+G4 4, G4+C5 4, A4+D5 2, G4+B4 2') },
    ] },
  },
};
/** broken off: what he was playing stops where it is. His next note is begun and choked, a chord that rubs is struck with it and damped at once, and there
 *  is a second with only the hall's answer in it; then the note he has not let go of. A higher and harder one each time */
const BROKEN: Piece = { tempo: 60, meter: 4, loose: .003, level: 1, order: ['one', 'two', 'held'], sections: {
  one: { bars: 1, next: ['held'], lines: [
    { inst: 'bow', role: 'moves', vel: .74, send: .6, attack: .04, release: .07, notes: read('A4 .24, - 3.76') },
    { inst: 'felt', role: 'moves', vel: .8, ring: .3, release: .1, send: .7, notes: read('A2+E3+F3+B3 4') }, { inst: 'drum', role: 'moves', vel: .66, ring: .3, release: .12, send: .6, notes: read('A2 4') },
    { inst: 'halo', role: 'bed', vel: .34, send: .7, attack: 1, notes: read('- 1.7, A4 2.3') }] },
  two: { bars: 1, next: ['held'], lines: [
    { inst: 'bow', role: 'moves', vel: .82, send: .6, attack: .04, release: .07, notes: read('C5 .26, - 3.74') }, { inst: 'horn', role: 'moves', vel: .7, send: .6, attack: .04, release: .08, notes: read('F3+B3 .26, - 3.74') },
    { inst: 'felt', role: 'moves', vel: .88, ring: .34, release: .1, send: .7, notes: read('F2+C3+E3+B3 4') }, { inst: 'drum', role: 'moves', vel: .8, ring: .34, release: .12, send: .6, notes: read('A2 4') },
    { inst: 'halo', role: 'bed', vel: .36, send: .7, attack: 1, notes: read('- 1.9, A4 2.1') }] },
  held: { bars: 2, next: ['held'], lines: [{ inst: 'halo', role: 'bed', vel: .36, send: .6, attack: 1.4, notes: read('A4+E5 8') }, { inst: 'felt', role: 'moves', vel: .4, ring: 2, send: .4, notes: read('- 1, A3 .4, A3 3.6 .55, A3 .4 .9, A3 2.6 .5') }] },
} };
/** it gives way: a breath, and the floor drops away under a harp running up, out of the E minor he held it with into D, which he had only passed through; its F sharp is where the Gate's tune goes;
 *  then it is let go of, and one note of it goes on, by itself, until his voice is there to meet it */
const GIVES: Piece = { tempo: 60, meter: 4, loose: .003, level: 1, order: ['gives'], sections: { gives: { bars: 5, lines: [
  { inst: 'harp', role: 'moves', vel: .7, ring: 9, send: .6, notes: read('- .3, A3 .11 .8, D4 .11 .8, E4 .11 .82, F#4 .11 .84, A4 .11 .86, B4 .11 .88, D5 .11 .9, E5 .11 .92, F#5 .11 .94, A5 .11 .96, D6 .11, F#6 18.49') },
  { inst: 'felt', role: 'moves', vel: .7, ring: 9, send: .6, notes: read('- .3, D3+A3+F#4 19.7') }, { inst: 'drum', role: 'moves', vel: .6, send: .7, notes: read('- .3, D2 19.7') },
  { inst: 'low', role: 'bed', vel: .74, send: .2, attack: .25, release: 2.4, notes: read('- .3, D2+D3 5.2, - 14.5') },
  { inst: 'horn', role: 'bed', vel: .62, send: .5, attack: .5, release: 2, notes: read('- .3, A3+D4 5, - 14.7') },
  { inst: 'strings', role: 'bed', vel: .78, send: .55, attack: .9, release: 3, notes: read('- .3, D4+A4+F#5 5.4, - 14.3') }, { inst: 'choir', role: 'bed', vel: .64, send: .8, attack: .9, release: 2.8, notes: read('- .3, F#4+A4 5, - 14.7') },
  { inst: 'halo', role: 'bed', vel: .46, send: .7, attack: 1.6, release: 2, notes: read('- 2, B4+E5 17, - 1') },
] } } };

// ── "First Word" ── his voice is back and the four notes with it. Each is given room; before the last there is a breath with nothing in it
const WORD: Piece = {
  tempo: 60, meter: 4, breathe: .015, loose: .01, level: 1, order: ['word', 'home'],
  sections: {
    word: { bars: 4, lines: [
      { inst: 'chime', role: 'tune', vel: .66, ring: 6, send: .5, pan: .12, notes: read('E5 1.5 .85, G5 1.5 .9, A5 3 .95, C6 10') },
      { inst: 'felt', role: 'tune', vel: .5, ring: 6, send: .4, notes: read('E4 1.5 .85, G4 1.5 .9, A4 3 .95, C5 10') },
      { inst: 'bow', role: 'tune', vel: .5, send: .5, pan: -.1, attack: .3, notes: read('E4 1.5 .75, G4 1.5 .85, A4 2.2 .95, - .8, C5 7, - 3') },
      { inst: 'strings', role: 'bed', vel: .44, send: .5, attack: .7, release: 2.6, notes: read('A3+C4 3 .5, F3+C4+E4 2.2 .6, - .8, G3+C4+E4+G4 7, - 3') },
      { inst: 'low', role: 'bed', vel: .44, send: .12, release: 2.2, notes: read('- 3, F2 2.2 .7, - .8, C2 6, - 4') },
      { inst: 'harp', role: 'moves', vel: .52, ring: 8, roll: .075, send: .5, notes: read('- 6, C3+G3+D4+E4+G4+D5 10') },
      { inst: 'choir', role: 'bed', vel: .4, send: .7, from: .5, attack: .6, release: 2.6, notes: read('- 6, E4+G4+C5 6, - 4') },
    ] },
    // and his tune, whole, finds its way home
    home: { bars: 8, lines: [
      { inst: 'felt', role: 'tune', vel: .6, ring: 3, send: .4, notes: read(TUNE_HOME) },
      { inst: 'bow', role: 'tune', vel: .5, send: .5, pan: -.15, attack: .3, notes: turned(TUNE_HOME, 1, -1) },
      { inst: 'felt', role: 'moves', vel: .46, ring: 3.4, send: .25, pan: -.15, notes: T_HAND },
      { inst: 'strings', role: 'bed', vel: .42, send: .42, notes: read(T_BED) },
      { inst: 'horn', role: 'bed', vel: .4, send: .5, notes: read('- 16, A3+C4 4, A3+D4 4, G3+B3 2, B3+D4 2, G3+C4 4') },
      { inst: 'chime', role: 'tune', vel: .4, send: .55, pan: .3, ring: 5, notes: read('- 28, C6 1 .9, E6 1 .7, G6 2 .7') },
      { inst: 'low', role: 'bed', vel: .46, send: .12, release: 2, notes: read(T_LOW) },
    ] },
  },
};

// ── the wall of water ── the one place it all opens. `wallMusic(height)`: low down a harp and a bass turning over; strings, horns, voices and the
// tune come in as he climbs, and the tone and level open with them. The second chord lifts a step where every other piece would have stayed
const TUNE_UP = TUNE_A.replace('G5 3 .9, - 1', 'G5 4 .9') + 'B4 1.5 .85, D5 .5 .85, G5 2 .95, A5 2, B5 2';
/** the skin under it: a long stride, two bars of it */
const DRIVE = (bars: number) => read(Array.from({ length: bars / 2 }, (_, i) => `G2 3, D3 2 .55, D3 1 .5, G2 3 .85, ${i % 2 ? 'D3 1 .6, D3 1 .7, G2 1 .8' : 'D3 3 .6'}`).join(','));
/** strings that keep saying it: three short bows, the first leaning */
const bowed = (...bars: string[]) => read(bars.map(c => `${c} .8 1, - .2, ${c} .8 .62, - .2, ${c} .8 .7, - .2, ${c} .8 .92, - .2, ${c} .8 .62, - .2, ${c} .8 .74, - .2`).join(','));
const WALL: Piece = {
  tempo: 176, meter: 6, breathe: 0, loose: .012, level: 1, swell: [.5, 1.2], open: [2200, 13000], order: ['rise', 'crest', 'sky', 'still', 'land'],
  sections: {
    rise: { bars: 16, next: ['sky'], lines: [
      { inst: 'harp', role: 'moves', vel: .6, ring: 7, send: .35, pan: .1, notes: roll6('C3 G3 E4 G4 D4 G3', 'C3 G3 E4 C5 G4 E4', 'C3 A3 F#4 A4 E4 A3', 'C3 A3 D4 A4 F#4 D4', 'B2 G3 D4 G4 E4 D4', 'B2 G3 B3 D4 G4 D4', 'E3 B3 E4 G4 D4 B3', 'E3 G3 B3 E4 G4 B4', 'A2 E3 C4 E4 G4 E4', 'A2 E3 C4 E4 A4 E4', 'D3 A3 D4 F#4 A4 F#4', 'D3 A3 C4 F#4 A4 D5', 'G3 B3 D4 G4 D4 B3', 'G3 B3 D4 G4 B4 G4', 'G3 C4 D4 G4 C5 G4', 'G3 B3 D4 G4 B4 D5') },
      { inst: 'low', role: 'bed', vel: .56, send: .12, attack: .1, notes: read('C2 6, C2 6 .8, C2 6, C2 6 .8, B2 6, B2 6 .8, E2 6, E2 6 .8, A2 6, A2 6 .8, D2 6, D2 6 .8, G2 6, G2 6 .8, G2 6, G2 3 .9, G2 3') },
      { inst: 'drum', role: 'moves', vel: .62, send: .3, from: .26, over: .3, notes: DRIVE(16) },
      { inst: 'strings', role: 'moves', vel: .5, send: .25, attack: .03, release: .12, from: .4, over: .3, notes: bowed('G3+E4', 'G3+E4', 'A3+F#4', 'A3+F#4', 'G3+D4', 'G3+D4', 'B3+E4', 'B3+E4', 'C4+E4', 'C4+E4', 'C4+F#4', 'C4+F#4', 'B3+D4', 'B3+D4', 'C4+G4', 'D4+G4') },
      { inst: 'strings', role: 'bed', vel: .46, send: .4, from: .16, over: .3, notes: read('G3+C4+E4 12, A3+D4+F#4 12, G3+B3+D4 12, G3+B3+E4 12, A3+C4+E4 12, A3+C4+F#4 12, G3+B3+D4 12, C4+D4+G4 6, B3+D4+G4 6') },
      { inst: 'bow', role: 'tune', vel: .62, send: .45, from: .1, until: .8, over: .16, notes: turned(TUNE_UP, 3) },
      { inst: 'strings', role: 'tune', vel: .76, send: .45, from: .5, over: .24, attack: .14, release: .5, notes: turned(TUNE_UP, 3) },
      { inst: 'horn', role: 'bed', vel: .6, send: .45, from: .42, over: .24, notes: read('C4+E4 12, D4+F#4 12, B3+D4 12, B3+E4 12, C4+E4 12, C4+F#4 12, B3+D4 12, C4+D4 6, B3+D4 6') },
      { inst: 'choir', role: 'bed', vel: .54, send: .6, from: .66, over: .24, notes: read('G4+C5 12, F#4+A4 12, G4+B4 12, G4+B4 12, A4+C5 12, A4+C5 12, G4+B4 12, G4+C5 6, B4+D5 6') },
      { inst: 'chime', role: 'tune', vel: .5, send: .55, pan: .25, from: .76, ring: 9, notes: read('- 12, - 9, D6 3 .8, - 12, - 6, D6 3 .8, G6 3 .8, - 12, - 9, D6 3 .8, - 6, D6 3 .8, G6 3 .9, C6 6 .9, D6 6 .9') },
    ] },
    // over the top: the tune a fourth higher, everything there is, and it comes down on the C
    crest: { bars: 8, next: ['sky'], lines: [
      { inst: 'harp', role: 'moves', vel: .68, ring: 7, send: .35, pan: .1, notes: roll6('F3 C4 F4 A4 C5 A4', 'F3 C4 G4 A4 C5 F5', 'F3 D4 G4 B4 D5 B4', 'F3 D4 G4 B4 D5 G5', 'A3 E4 A4 C5 E5 C5', 'A3 E4 A4 C5 E5 A5', 'G3 D4 G4 B4 D5 B4', 'C4 G4 C5 E5 G5 E5') },
      { inst: 'low', role: 'bed', vel: .66, send: .12, attack: .06, notes: read('F2 6, F2 6 .85, F2 6, F2 6 .85, A2 6, A2 6 .85, G2 6, C2 6') },
      { inst: 'drum', role: 'moves', vel: .8, send: .35, notes: DRIVE(8) },
      { inst: 'strings', role: 'moves', vel: .58, send: .25, attack: .03, release: .12, notes: bowed('A3+F4', 'A3+F4', 'B3+G4', 'B3+G4', 'C4+A4', 'C4+A4', 'B3+G4', 'C4+G4') },
      { inst: 'strings', role: 'tune', vel: .86, send: .45, attack: .1, release: .5, notes: read('A5 3 .9, C6 3 .95, D6 6, B5 4.5 .95, C6 1.5 .85, G5 6 .9, C6 3 .95, D6 3, E6 6, D6 4.5, E6 1.5 .9, C6 6') },
      { inst: 'horn', role: 'tune', vel: .76, send: .5, attack: .1, notes: read('A3 3 .9, C4 3 .95, D4 6, B3 4.5 .95, C4 1.5 .85, G3 6 .9, C4 3 .95, D4 3, E4 6, D4 4.5, E4 1.5 .9, C4 6') },
      { inst: 'choir', role: 'bed', vel: .66, send: .6, attack: .3, notes: read('A4+C5 12, G4+B4 12, A4+C5 12, G4+B4 6, G4+C5 6') },
      { inst: 'chime', role: 'tune', vel: .56, send: .55, pan: .25, ring: 9, notes: read('F6 6, C6 6 .8, G6 6, D6 6 .8, E6 6, C6 6 .8, D6 6, G6 6') },
    ] },
    // the horns have his word, long, under everything
    sky: { bars: 16, next: ['rise'], lines: [
      { inst: 'harp', role: 'moves', vel: .56, ring: 7, send: .35, pan: .1, notes: roll6('A2 E3 C4 G4 E4 C4', 'A2 E3 B3 E4 C4 E3', 'E3 B3 D4 G4 D4 B3', 'E3 G3 B3 D4 G4 D4', 'F3 C4 E4 A4 E4 C4', 'F3 A3 C4 G4 E4 C4', 'C3 G3 E4 G4 D4 G3', 'C3 G3 D4 E4 G4 C5', 'D3 A3 F#4 A4 E4 A3', 'D3 A3 D4 F#4 A4 D5', 'F3 C4 E4 G4 E4 C4', 'F3 A3 C4 E4 A4 E4', 'G3 C4 D4 G4 D4 C4', 'G3 D4 G4 C5 G4 D4', 'G3 B3 D4 G4 D4 B3', 'G3 B3 D4 G4 A4 B4') },
      { inst: 'low', role: 'bed', vel: .56, send: .12, attack: .1, notes: read('A2 6, A2 6 .8, E2 6, E2 6 .8, F2 6, F2 6 .8, C2 6, C2 6 .8, D2 6, D2 6 .8, F2 6, F2 6 .8, G2 6, G2 6 .8, G2 6, G2 6 .8') },
      { inst: 'drum', role: 'moves', vel: .6, send: .3, from: .3, over: .3, notes: DRIVE(16) },
      { inst: 'strings', role: 'bed', vel: .46, send: .4, from: .16, over: .3, notes: read('A3+C4+E4 12, G3+B3+E4 12, A3+C4+E4 12, G3+C4+E4 12, A3+D4+F#4 12, A3+C4+E4+G4 12, G3+C4+D4 12, G3+B3+D4 12') },
      { inst: 'horn', role: 'tune', vel: .66, send: .5, from: .4, over: .24, notes: read('E4 12, G4 12, A4 12, - 3, G4 3 .8, E4 3 .8, D4 3 .8, F#4 12, A4 9, G4 3 .85, G4 12, A4 6, B4 6') },
      { inst: 'bow', role: 'tune', vel: .5, send: .45, from: .3, until: .5, over: .2, notes: read('E4 12, G4 12, A4 12, - 3, G4 3 .8, E4 3 .8, D4 3 .8, F#4 12, A4 9, G4 3 .85, G4 12, A4 6, B4 6') },
      { inst: 'strings', role: 'tune', vel: .56, send: .45, from: .66, over: .24, notes: read('C5+E5 12, B4+D5 12, C5+E5 12, G5 9, E5 3, F#5+A5 12, E5+G5 12, D5+G5 12, D5+G5 6, D5+B5 6') },
      { inst: 'choir', role: 'bed', vel: .52, send: .6, from: .72, over: .24, notes: read('E4+A4 12, G4+B4 12, A4+C5 12, G4+C5 12, A4+D5 12, A4+C5 12, G4+C5 12, G4+B4 12') },
      { inst: 'chime', role: 'tune', vel: .46, send: .55, pan: .25, from: .8, ring: 9, notes: read('- 6, E6 6, - 6, G6 6 .8, - 6, E6 6, - 6, G6 6 .8, - 6, F#6 6, - 6, E6 6 .9, - 6, D6 6, - 6, G6 6 .8') },
    ] },
    // the still water under the ring of lanterns: his four notes, one a lantern, and the last is there
    still: { bars: 8, next: ['still'], lines: [
      { inst: 'chime', role: 'tune', vel: .56, ring: 14, send: .7, pan: .1, notes: read('E5 6 .8, G5 6 .85, A5 6 .9, C6 30') },
      { inst: 'harp', role: 'moves', vel: .46, ring: 12, send: .5, notes: read('C3 2, G3 2 .8, D4 2 .85, E4 6 .8, F3 2, C4 2 .8, A4 2 .85, C3 2, G3 2 .8, E4 2 .85, G4 24 .7') },
      { inst: 'strings', role: 'bed', vel: .4, send: .5, attack: 1, notes: read('G3+C4+E4 12, A3+C4+F4 6, G3+C4+E4 30') },
      { inst: 'low', role: 'bed', vel: .42, send: .15, notes: read('C2 12, F2 6, C2 30') },
    ] },
    // down: it lets him off gently
    land: { bars: 4, lines: [
      { inst: 'harp', role: 'moves', vel: .5, ring: 14, roll: .09, send: .5, notes: read('C3+G3+E4+G4+D5 12, C3 12 .5') },
      { inst: 'strings', role: 'bed', vel: .38, send: .5, release: 1.8, notes: read('G3+C4+E4 14, - 10') },
      { inst: 'low', role: 'bed', vel: .44, send: .15, release: 1.4, notes: read('C2 14, - 10') },
      { inst: 'bow', role: 'tune', vel: .44, send: .5, attack: .4, release: 1, notes: read('- 3, E4 3 .9, G4 6 .8, - 12') },
    ] },
  },
};

// ── the Gate ── it asks him his own tune, from underneath and upside down; what he answers with is the word, and the tune's end
const GATE: Piece = { tempo: 66, meter: 4, breathe: .02, loose: .01, level: 1, order: ['asks', 'answers'], sections: {
  asks: { bars: 2, lines: [
    { inst: 'horn', role: 'tune', free: .035, vel: .6, send: .6, attack: .2, notes: read('E4 1 .85, C4 1 .9, B3 2, D4 1.5 .9, C4 .5 .8, F#4 2 .95') }, { inst: 'low', role: 'bed', vel: .5, send: .2, attack: .6, notes: read('A2 4, D3 4') }, { inst: 'choir', role: 'bed', vel: .34, send: .8, attack: 1, notes: read('G3+B3 4, A3+D4 4') },
  ] },
  answers: { bars: 5, lines: [
    { inst: 'chime', role: 'tune', free: .035, vel: .58, ring: 6, send: .55, pan: .1, notes: read('E5 1 .85, G5 1 .9, A5 2, F#5 1.5 .9, G5 .5 .8, D5 2 .85, A5 1 .9, B5 1 .95, D6 2, C6 8') }, { inst: 'bow', role: 'tune', free: .035, vel: .46, send: .5, pan: -.1, notes: read('E4 1 .85, G4 1 .9, A4 2, F#4 1.5 .9, G4 .5 .8, D4 2 .85, A4 1 .9, B4 1 .95, D5 2, C5 7, - 1') },
    { inst: 'harp', role: 'moves', vel: .52, ring: 6, roll: .07, send: .5, notes: read('C3+G3+E4 4, C3+A3+F#4 4, G2+D3+B3+G4 4, C3+G3+D4+E4+G4 8') }, { inst: 'strings', role: 'bed', vel: .4, send: .5, release: 2.4, notes: read('G3+C4+E4 4, A3+D4+F#4 4, G3+B3+D4 4, G3+C4+E4 7, - 1') },
    { inst: 'low', role: 'bed', vel: .46, send: .12, release: 2, notes: read('C3 4, C3 4, G2 4, C2 7, - 1') },
  ] },
} };

export const FIRST_WORDS_PIECES = { morning: MORNING, chase: CHASE, caught: CAUGHT, bare: BARE, page: PAGE, farther: FARTHER, pool: POOL, seal: SEAL_PIECE, broken: BROKEN, gives: GIVES, word: WORD, wall: WALL, gate: GATE };
export type PieceName = keyof typeof FIRST_WORDS_PIECES;

/** when things play and how loud (seconds; levels) */
/** a written theme of the soundscape's beside ours: what is left of ours meanwhile */
const UNDER = { tune: 0, moves: .1, bed: .6 };
export const RUN_SCORE = {
  /** everything, into the music bus */ level: 1,
  hall: { secs: 2.7, dark: 3000, level: .55 },
  /** each piece beside the others */
  mix: { morning: .95, chase: .9, caught: 1, bare: 1, page: 1, farther: 1.05, pool: 1, seal: .75, broken: .9, gives: 1, word: 1, wall: .72, gate: .95 } as Record<PieceName, number>,
  /** how loud it leaves (kit/loudness.ts): the quiet pieces drawn up toward the loud ones, low parts lifted where a small speaker still has them */
  loud: { gain: 9, cut: 38, body: [360, 2.5], glue: [-30, 2.2], ceiling: -3 } as Loudness,
  /** the morning begins as the film's lens comes down behind him. How full it is: at first, with each thing he makes (up to `most`), while the page is loose, once it is caught */
  morning: { /** after the film it comes in under the child's laugh, this long before the lens comes down, from so many dB under, over so many seconds (W1225-SUP-01) */ early: 1, grow: [9, 2.4] as [number, number], first: .3, each: .09, most: .66, caught: .74 },
  /** her page loose: from … to over so many seconds; if nobody runs after it, it eases off again after `long` */ chase: { from: .5, to: 1, secs: 14, long: 50, least: .45 },
  /** the shut place: his bare notes, this long after it has closed, and again this long after whatever else played there */ bare: { first: 4, again: 3 },
  /** he has come: the tune is gone in the middle of what it was saying, the hand stops, the bed thins away (s) */
  leave: { tune: .6, moves: 1.6, bed: 7 },
  /** her page: this long after he has read it */ page: 1.8, /** the later trace: as he comes to this page of hers on the way (its index: the first past the gap) */ farther: 3,
  /** the pool: how full with nothing answered, and with each answer; staying, it thins over `thin` s to `least` of that */
  pool: { first: .24, each: .22, thin: [90, 300] as [number, number], least: .3 },
  /** how fast what plays is gone as the seal breaks him off, and as it gives way (s; the hall goes on by itself) */ cut: { broken: .12, gives: .5 },
  /** the seal: how far each exchange begins and climbs over so many of its words; an exchange lost, the next begins higher */
  seal: { from: [.2, .34, .5], to: [.6, .8, 1], words: 4, lost: .08 },
  /** his voice is back: this long after the world lets go, once he has done speaking (it waits `wait` s at most) */
  word: { after: 1, wait: 5, full: .8, arrival: .3, /** said for the first time to the Gate, there are seven seconds before the dark: quicker by this */ gate: 1.55 },
  /** the run holds the music at this from the loss on (first-run.ts `hold(.45, 3)`); these pieces are written for their own level, so it is made up for */
  heldAfter: .45,
};

type Run = { phase: string; step: string | null; labDone?: boolean; state: { quiet: number } };
type Play = { page?: { state: string }; trap?: { state: string }; seal?: { state: string; exchange?: number; losses: number }; inward?: { open: boolean; opened?: number; solved?: boolean }; regained?: boolean; riding?: boolean; things?: unknown[]; pagesOn?: number[] };
type Win = { __vlFilm?: { playing: boolean; t: number }; __vlRun?: Run; __vlPlay?: Play; __vlScore?: unknown };
let score: Score | null = null, tap: AudioNode | null = null, clock = 0, height = 0, wallOn = false, was = { phase: '', page: '', seal: '', open: false, ex: -1, pages: [] as number[], held: 1 };
let pageAt = -1, farDone = false, wordAt = -1, wordBegan = -1e9, wordFrom = -1e9, wordDone = false, arrived = false, stay = 0, sealT = 0, raised = -1, stood = false, chosen = 'nothing yet';
let calmNow = false, calmWas = false, crested = false, looseAt = -1, restAt = -1, bareNow = false;
/** (for the wall's ride) how high he is, 0 … 1; `calm`: he is at the still water; 0 when the ride ends */
export function wallMusic(k: number, calm = false) { height = Math.max(0, Math.min(1, k)); calmNow = calm; }
/** forget the run (a new game, a probe) */
export function resetScore() { score?.stop(.3); forget(); }
function forget() { clock = height = 0; wallOn = false; was = { phase: '', page: '', seal: '', open: false, ex: -1, pages: [], held: 1 }; pageAt = wordAt = -1; wordBegan = wordFrom = -1e9; farDone = wordDone = arrived = stood = crested = bareNow = false; looseAt = restAt = -1; stay = sealT = 0; }
const start = (name: PieceName, o: Parameters<Score['play']>[2] = {}) => { chosen = name; score!.play(name, FIRST_WORDS_PIECES[name], { ...o, level: RUN_SCORE.mix[name] * (o.level ?? 1) }); };

/** what plays now: called every tick beside the run's own sound, before anything there returns. `handover`: the film time at which its lens comes down to him */
export function runScore(scape: Soundscape, dt: number, handover = 61.2) { choose(scape, dt, handover); score?.tick(); }
function choose(scape: Soundscape, dt: number, handover: number) {
  const w = typeof window === 'undefined' ? null : window as unknown as Win, bus = scape.musicTap; if (!w || !bus) return;
  if (!score || tap !== bus) {
    // (the sound context was replaced: what was playing begins again, in the place it was for)
    const again = !!score, later = was.phase === 'after' || was.phase === 'gate', here = w.__vlRun?.phase; if (again) { if (!later) was.phase = ''; was.seal = ''; wallOn = stood = false; }
    tap = bus; raised = -1; score = createScore(bus.context, bus, { hall: RUN_SCORE.hall, loud: RUN_SCORE.loud }); score.prepare(here === 'after' || here === 'gate' ? [BARE, PAGE, FARTHER, POOL, SEAL_PIECE, BROKEN, GIVES, WORD, WALL, GATE] : [MORNING, CHASE, CAUGHT, BARE, PAGE, FARTHER]); w.__vlScore = { get piece() { return score!.playing; }, get section() { return score!.section; }, get intensity() { return +score!.level.toFixed(2); }, get log() { return score!.log; }, get dropped() { return score!.dropped; }, get ready() { return score!.ready; }, get chosen() { return chosen; } }; }
  clock += dt; const S = score, C = RUN_SCORE, R = w.__vlRun, P = w.__vlPlay, film = w.__vlFilm, phase = R?.phase ?? 'off', quiet = R?.state.quiet ?? 0;
  const page = P?.page?.state ?? '', seal = P?.seal?.state ?? '', open = !!P?.inward?.open, on = S.playing;
  // the music bus is held down from the loss on; what is written to be heard there makes up for it, and only for that
  const up = C.level * (phase === 'after' && Math.abs(scape.held - C.heldAfter) < .02 ? 1 / C.heldAfter : 1); if (up !== raised) { raised = up; S.out.gain.setTargetAtTime(up, bus.context.currentTime, .4); }

  const morning = !!film?.playing ? film.t >= handover - C.morning.early : phase === 'play';
  if (morning) {
    if (on !== 'morning' && was.phase !== 'morning') { if (was.phase) forget(); start('morning', { intensity: C.morning.first, ...(film?.playing ? { grow: C.morning.grow } : {}) }); }   // (a second run without a reload begins anew: MU1-R7)
    if (!film?.playing) {
      // her page: a run of its own, landed the moment it is caught; then the morning goes on from its quiet part
      if (page === 'loose' && was.page !== 'loose') { looseAt = clock; start('chase', { fade: .9, intensity: C.chase.from }); }
      else if (page !== 'loose' && was.page === 'loose') { start(page === 'caught' ? 'caught' : 'morning', page === 'caught' ? { fade: .22 } : { fade: 2, at: 'air', intensity: C.morning.caught }); }
      else if (!on && (chosen === 'caught' || chosen === 'chase')) start('morning', { at: 'air', intensity: C.morning.caught });
      if (page === 'loose') { const u = clock - looseAt, H = C.chase; S.intensity(u < H.long ? H.from + (H.to - H.from) * Math.min(1, u / H.secs) : Math.max(H.least, H.to - (u - H.long) / 12)); }
      else S.intensity(page === 'caught' ? C.morning.caught : Math.min(C.morning.most, C.morning.first + C.morning.each * (P?.things?.length ?? 0)));
    }
    // a written theme of the soundscape's (Mira's, after her first line): the same key; ours leaves her the air and keeps only the chord
    const theme = !!scape.playingTheme; if (theme !== stood) { stood = theme; S.back(theme ? UNDER : {}, theme ? .6 : 2.4); }
    was.phase = 'morning'; was.page = page; was.held = scape.held; return;
  }
  if (film?.playing) { if (was.phase) { S.stop(1.2); forget(); } return; }   // (the film again without a reload: what played before it goes, and the morning comes after it as the first time)
  if (phase === 'scene') { if (was.phase !== 'scene') { S.leave(C.leave); chosen = 'he has come: nothing'; S.prepare([BARE, POOL, SEAL_PIECE, BROKEN]); } was.phase = 'scene'; was.page = page; return; }

  if (phase === 'after' || phase === 'gate') {
    if (was.phase !== 'after' && was.phase !== 'gate') { S.prepare([BARE, POOL, SEAL_PIECE, BROKEN, GIVES, WORD, WALL, GATE]);   // (a kept game comes here without the scene that asks for them: MU1-R1)
      if (P?.regained && scape.held > .9) wordDone = true; }   // (task MU1) Continue after his first word: it is not said again, and the Gate still has its lighter one
    // her page, once; then one more trace of her further on
    if (page === 'read' && was.page && was.page !== 'read' && pageAt < 0) pageAt = clock + C.page;
    if (pageAt > 0 && clock >= pageAt && !scapeSpeaks(scape)) { pageAt = 0; if (!on || on === 'bare') start('page', { fade: 1.2 }); }
    const pages = P?.pagesOn ?? [];
    if (!farDone && was.pages.includes(C.farther) && !pages.includes(C.farther) && (!on || on === 'bare' || on === 'page') && page === 'read') { farDone = true; start('farther', { pan: .3 }); }
    was.pages = pages;

    // the seal before the pool: his ring is open at both
    if (seal && seal !== 'waiting' && seal !== 'won' && seal !== 'lost') {
      if (on !== 'seal' && on !== 'broken') { start('seal', { fade: 3, intensity: .2 }); S.prepare([GIVES, WORD, WALL, GATE]); }
      const ex = Math.min(2, Math.max(0, P?.seal?.exchange ?? 0)), K = C.seal;
      if (seal === 'exchange' && was.seal !== 'exchange') { sealT = 0; start('seal', { fade: .8, intensity: K.from[ex], at: ['one', 'two', 'three'][ex] }); }
      if (seal === 'exchange') { sealT += dt; S.intensity(Math.min(1, K.from[ex] + K.lost * (P?.seal?.losses ?? 0) + (K.to[ex] - K.from[ex]) * Math.min(1, sealT / (4.2 * K.words)))); }
      // broken off: a chord struck as it breaks, ringing; then only the note he is holding. (G1225-02: it was cut to nothing)
      if (seal === 'between' && was.seal === 'exchange') start('broken', { fade: C.cut.broken, delay: .06 /* with the stone's own crack (sfx.fracture) */, at: ex >= 2 ? 'two' : 'one' });
    } else if (was.seal && was.seal !== 'waiting' && seal !== was.seal) { if (seal === 'won') start('gives', { fade: C.cut.gives, delay: .06 }); else S.stop(.9); }
    else if (open && !P?.inward?.solved && seal !== 'won') {   // (not in the quiet before his voice: MU1-R8)
      if (on !== 'pool') { start('pool', { fade: 2, intensity: C.pool.first }); stay = 0; }
      stay += dt; const n = P?.inward?.opened ?? 0; if (n !== was.ex) { if (n > Math.max(0, was.ex)) mirrored(S, n - 1); was.ex = n; stay = 0; }
      const T = C.pool.thin, thin = 1 - (1 - C.pool.least) * Math.max(0, Math.min(1, (stay - T[0]) / (T[1] - T[0]))); S.intensity((C.pool.first + C.pool.each * n) * thin, 3);
    } else if (on === 'pool' && !open) S.stop(6);
    // nothing else has the shut place: his bare notes do (G1225-04)
    bareNow = phase === 'after' && !P?.regained && !open && (!seal || seal === 'waiting' || seal === 'lost') && !(pageAt > 0) && height <= .005;
    if (!bareNow) { if (on === 'bare' && (P?.regained || height > .005)) S.stop(2); restAt = -1; } else if (on) restAt = clock + C.bare.again; else { if (restAt < 0) restAt = clock + (was.phase === 'after' ? C.bare.again : C.bare.first); if (clock >= restAt) start('bare'); }
    was.open = open; was.seal = seal;

    // the wall: his to swell
    if (height > .005) { if (!wallOn) { wallOn = true; calmWas = crested = false; start('wall', { fade: 2.5, intensity: height }); } S.intensity(height, 1.2); if (calmNow !== calmWas) { calmWas = calmNow; S.go(calmNow ? 'still' : 'rise'); } if (!calmNow && height > .88 && !crested) { crested = true; S.go('crest'); } else if (height < .5) crested = false; }
    else if (wallOn) { wallOn = false; if (on === 'wall') { S.go('land'); S.intensity(.35, 2); } }

    // his first word aloud: the run lets the world go (its hold goes back to 1), and his four notes come
    if (P?.regained && was.held < .3 && scape.held > .9 && !wordDone && !(R as { wall?: { riding?: boolean } | null } | undefined)?.wall?.riding /* (task MU1) one who said nothing first: the hold is let go of for the ride alone */) { wordDone = true; wordFrom = clock; wordAt = clock + C.word.after; }
    if (wordAt > 0 && clock >= wordAt && (!scapeSpeaks(scape) || clock > wordAt + C.word.wait)) { wordAt = 0; wordBegan = clock; if (!wallOn) start('word', { intensity: C.word.full, pace: phase === 'gate' ? C.word.gate : 1 }); }
    // the Gate, when he spoke long before it: the same four, lighter
    if (phase === 'gate' && was.phase !== 'gate' && wordDone && wordAt === 0 && clock > wordBegan + 30 && on !== 'word' && !arrived) { arrived = true; start('gate', { fade: 3, delay: 1.2, intensity: 1 }); }
    // the town has its voice again: the morning's music comes back to it, softly
    if (phase === 'after' && P?.regained && !on && wordDone && wordAt <= 0 && !wallOn && clock > wordBegan + 20) start('morning', { at: 'air', intensity: C.morning.first + .1, level: .8 });
    was.held = scape.held;
  } else if (on && was.phase !== phase) S.stop(1.2);   // (the lab's end, the title)
  was.phase = phase; was.page = page;
}
const scapeSpeaks = (s: Soundscape) => s.themeState.duck > .1;
/** his four notes have just been, or are about to be, asked for: the small cadence of the effects leaves them the room */
export const wordSoon = () => wordDone && clock - wordFrom < 8;
/** for a probe: the player itself */
export const scoreForProbe = () => score;
