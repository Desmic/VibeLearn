// (task SD1) What the small sounds of "The First Words" are and how loud: his feet on each ground, his landing, the making of a thing,
// cloth and breath, what he made as it goes on living, the creatures, the people. Data for kit/small-sounds.ts (how each is made) and
// city/living-sounds.ts (when each is heard). Levels were set by measurement (quality/sd1/table-all.txt); nobody has judged them by ear yet.
import type { Bell, Breath, Ground, Making } from '../kit/small-sounds';
import type { Voice } from '../kit/voices';
import type { Material } from '../sfx';

/** he is made of motes: light, and yet there. The town's paving is close-laid stone; a letter is a hollow block; letters laid across a gap lie loose */
export const GROUNDS = {
  paving: { thump: [116, .34, .085], click: [1500, .42], sole: [820, .3, .085], modes: [[288, .15, .045], [655, .075, .028]], motes: .016 },
  letter: { thump: [138, .2, .07], click: [1900, .22], sole: [1000, .16, .06], modes: [[342, .17, .085], [811, .08, .05], [1338, .03, .03]], motes: .016 },
  bridge: { thump: [104, .24, .11], click: [1700, .2], sole: [900, .17, .07], modes: [[262, .19, .13], [622, .085, .075], [1024, .03, .045]], gives: [.085, .42], motes: .016 },
  wood: { thump: [98, .3, .11], click: [1150, .3], sole: [700, .2, .08], modes: [[196, .17, .1], [431, .13, .06], [905, .04, .035]], gives: [.11, .16], motes: .016 },
} satisfies Record<string, Ground>;
export type GroundName = keyof typeof GROUNDS;

/** the making of a thing, by what it is made of (sfx.ts `Material`) */
export const MAKINGS: Record<Material, Making> = {
  cloth: { gather: [.2, 420, 1500, .1], body: [92, .24, .22], stuff: [{ at: 0, type: 'lowpass', from: 720, to: 220, v: .42, a: .03, d: .4 }, { at: .19, from: 1500, to: 620, v: .2, a: .05, d: .24, q: .5 }, { at: .37, from: 1250, to: 520, v: .13, a: .06, d: .3, q: .5 }, { at: .6, from: 1000, to: 480, v: .08, a: .08, d: .4, q: .5 }], modes: [] },
  glass: { gather: [.2, 900, 3000, .07], body: [150, .17, .12], stuff: [{ at: 0, type: 'highpass', from: 5200, to: 5200, v: .05, a: .001, d: .02 }], modes: [{ at: 0, f: 784, v: .085, d: 1.5 }, { at: .003, f: 1819, v: .036, d: .8 }, { at: .005, f: 3105, v: .016, d: .4 }, { at: .16, f: 1174.7, v: .026, d: 1.1, a: .02 }] },
  wood: { gather: [.18, 380, 1200, .09], body: [104, .34, .17], stuff: [{ at: 0, from: 1300, to: 600, v: .26, a: .001, d: .035 }, { at: .13, from: 1000, to: 520, v: .15, a: .001, d: .03 }], modes: [{ at: 0, f: 262, v: .16, d: .13 }, { at: 0, f: 581, v: .07, d: .08 }, { at: .13, f: 312, v: .1, d: .11 }, { at: .13, f: 730, v: .04, d: .06 }] },
  wings: { gather: [.2, 500, 1900, .08], body: [108, .15, .15], stuff: [[0, .36, .2], [.21, .28, .23], [.46, .19, .27], [.77, .1, .33]].map(([at, v, d]) => ({ at, type: 'lowpass' as const, from: 760, to: 210, v, a: d * .35, d, q: .7 })), modes: [{ at: 0, f: 140, v: .08, d: .2, a: .05, slide: -50 }, { at: .21, f: 134, v: .06, d: .2, a: .05, slide: -46 }] },
  water: { gather: [.2, 300, 1100, .09], body: [100, .22, .18], stuff: [{ at: 0, from: 1700, to: 480, v: .3, a: .006, d: .42, q: .9 }, { at: .12, type: 'lowpass', from: 620, to: 260, v: .14, a: .09, d: .6 }], modes: [], drops: 8 },
  stone: { gather: [.24, 220, 700, .12], body: [68, .5, .3], stuff: [{ at: 0, from: 950, to: 340, v: .4, a: .001, d: .05 }, { at: .02, type: 'lowpass', from: 520, to: 130, v: .36, a: .006, d: .32 }, { at: .16, from: 1500, to: 800, v: .06, a: .01, d: .3, q: .6 }], modes: [{ at: 0, f: 176, v: .15, d: .16 }, { at: 0, f: 402, v: .07, d: .09 }] },
  light: { gather: [.3, 800, 3200, .05], body: [131, .11, .5], stuff: [{ at: 0, from: 1800, to: 3400, v: .035, a: .2, d: .9, q: 1.2 }], modes: [{ at: 0, f: 392, v: .05, d: 1.3, a: .06 }, { at: .07, f: 587.3, v: .042, d: 1.5, a: .09 }, { at: .16, f: 880, v: .022, d: 1.4, a: .12 }] },
  thing: { gather: [.18, 450, 1500, .085], body: [118, .3, .16], stuff: [{ at: 0, from: 1200, to: 500, v: .2, a: .002, d: .06 }], modes: [{ at: 0, f: 330, v: .1, d: .16, slide: 60 }, { at: .09, f: 440, v: .045, d: .2, a: .01 }] },
};

/** (task SD1, HP1) the old brass bell on the high stone: long, dark, a little out of round. Its hum is a low A; the third above it is flat, as old bells are. `ref`: at this many metres it
 *  is at half; `least`: never under this share, for the whole court hears it; `rest`: one going-into rings once (s); `letGo`: the ring before it fades under the new one (s) */
export const HIGH_BELL: { bell: Bell; v: number; ref: number; least: number; rest: number; letGo: number } = {
  bell: { hum: 110, wow: .34, soft: [420, .3], parts: [[1, .2, 11], [2, .19, 8], [2.37, .13, 6.5], [2.98, .06, 4.2], [4.02, .11, 3.6], [5.3, .035, 2.1], [6.1, .028, 1.5], [8.2, .012, .8]] },
  v: .8, ref: 9, least: .2, rest: .35, letGo: 1.6,
};

/** how loud each family is at the world's bus, and how far it carries. `ref`: at this many metres it is at about half; past `far` it is not heard */
export const LEVELS = {
  step: 1.15, settle: 1, land: .75, make: .95, turn: .85, stop: .8, wind: .6, breath: .45,
  leap: .8, open: .8, fold: .7, gust: .8, glide: .1,   // (task SD1, JG1) `glide`: the air under his open wings, at its fastest
  wings: { v: .6, ref: 2.6, far: 11 }, cloth: { v: .95, ref: 2.6, far: 10 }, trickle: { v: 1.6, ref: 1.7, far: 6 }, leaves: { v: 1.7, ref: 2.4, far: 8 }, crackle: { v: 1.4, ref: 1.8, far: 7 }, paws: { v: 1.3, ref: 2.4, far: 9 }, purr: { v: .22, ref: .9, far: 2.6 }, croak: { v: .5, ref: 3, far: 11 },
  creature: { v: .85, ref: 4, far: 18 }, person: { v: 1.1, ref: 2.4, far: 8 },
  ride: { air: .2, wings: .9, timber: 1.5, cloth: 1 },
};

/** his own body: when cloth and breath are heard (seconds, m/s, radians a second) */
export const BODY = {
  run: 3.4, walk: .35,   // (task FT1: over 3.4 he runs; the jog of 3.2 is not a run)
  /** turning faster than this swings the scarf; at most once in `rest` */ turn: 3.4, turnRest: [.8, 1.5] as [number, number],
  /** a run at least this long, then a stop: he gets his breath back, at most once in `breathRest` */ winded: 7, breathRest: 24,
  /** a word is about to be said: the breath before it, at most once in this long */ wordRest: 28,
  /** (task SD1) a foot that has come down is a step only if he has gone this far over the ground since it left it (m): the slowest stroll goes .3, a clip that treads on the spot nothing */ ground: .1,
  /** (task SD1, JG1) landing out of the leap: what a soft one weighs, how much the leap's own `hard` adds, and a landing with his wings open */ soft: .1, hard: .85, winged: .03,
  /** (task SD1, JG1) open, now and then a wing's edge lets go of the air (s) */ flutter: [1.3, 3.4] as [number, number],
  /** a drop at least this high (m) is a landing; from `high` on it is as hard as it gets */ drop: .22, high: 2.6,
};
/** alone in the court. Control comes back in silence (RUN_SOUND.back): `breaths` at these seconds; his sounds stand `lift` higher and the
 *  empty square answers them, for `secs`, then both sink to `later` over `ease` and stay there until his voice comes back */
export const ALONE = { breaths: [[.55, 'shaken'], [5.4, 'uneven'], [11.8, 'steadier']] as [number, string][], lift: 1.5, echo: .6, secs: 20, ease: 40, later: .35 };

/** his breaths: a small throat, never a sigh with a meaning in it */
export const BREATHS: Record<string, Breath> = {
  shaken: { in: .62, hold: .34, out: 1.25, force: .8, shake: .75, throat: 1.24, seed: 11 },
  uneven: { in: .7, hold: .16, out: 1.2, force: .62, shake: .42, throat: 1.24, seed: 23 },
  steadier: { in: .8, hold: .1, out: 1.3, force: .5, shake: .12, throat: 1.24, seed: 37 },
  winded: { in: .4, hold: .03, out: .55, force: .72, shake: .08, throat: 1.24, seed: 41 },
  winded2: { in: .5, hold: .05, out: .75, force: .5, shake: .06, throat: 1.24, seed: 59 },
  word: { in: .38, hold: 0, out: 0, force: .42, shake: 0, throat: 1.24, seed: 67 },
};

/** what a made thing goes on sounding like, by its word, then by what it is made of; anything else is still */
export type Living = 'wings' | 'cloth' | 'trickle' | 'leaves' | 'crackle' | 'dog' | 'cat' | 'frog';
export const LIVING_WORD: Record<string, Living | null> = { tree: 'leaves', bush: 'leaves', forest: 'leaves', fire: 'crackle', campfire: 'crackle', candle: null, dog: 'dog', wolf: 'dog', fox: 'dog', cat: 'cat', frog: 'frog', fish: null, whale: null, cloud: null, turtle: null, otter: null, ice: null, hat: null, net: null };
export const LIVING_OF: Partial<Record<Material, Living>> = { wings: 'wings', cloth: 'cloth', water: 'trickle' };
/** how big a wing is (0 … 1), by word */
export const WING_SIZE: Record<string, number> = { dragon: 1, swan: .6, eagle: .55, heron: .6, goose: .5, owl: .42, bird: .3, dove: .26, butterfly: .04, moth: .04, bee: .03, bat: .2 };
/** a thing heard for this long (s) has been heard: it goes on, this much lower, until he has been away from it for `away` s */
export const FAMILIAR = { secs: 12, to: .38, away: 6 };
/** a flock: at most this many wings are told apart; the rest are one soft rush. One bird more is never twice as loud */
export const FLOCK = { told: 3, share: .14, rush: 1.1, every: .5 };

type P2 = [number, number][];
/** a call: pitch points, level points, the band it comes through, how rough. `also`: what the body does with it */
export interface Call { pitch: P2; level: P2; band: [number, number]; type: OscillatorType; v?: number; at?: number }
export interface Moment { calls?: Call[]; body?: ['wing', number, number][] | ['paws', number, number][]; plip?: number; cloth?: [number, number]; /** (task SD1) water falling back after it (s) */ drops?: number }
/** the creatures, by who and at what moment. The ground animal is the funny one: it is far too small for how offended it is */
export const CREATURES: Record<string, Record<string, Moment>> = {
  heron: {
    strike: { plip: 1, body: [['wing', .35, .12]] },
    look: { calls: [{ pitch: [[0, 215], [.05, 260], [.17, 178]], level: [[.012, .3], [.09, .2], [.18, 0]], band: [900, 1.6], type: 'sawtooth' }], cloth: [2, .2] },
  },
  // (task SD1, SD1-R4) IN1's fish: a mouth at the skin of the water; out of it, with some of it; and back, flat
  fish: { nibble: { plip: .3 }, leap: { plip: .75, drops: .5 }, splash: { plip: 1.5, drops: .8 } },
  swift: {
    pass: { calls: [{ pitch: [[0, 4300], [.16, 4900], [.46, 3700]], level: [[.06, .06], [.2, .1], [.46, 0]], band: [4400, 3], type: 'sawtooth', v: .5 }], body: [['wing', .08, 0]] },
    land: { body: [['paws', 0, .05], ['paws', 0, .16]], cloth: [1, .7] },
    scatter: { calls: [0, .09, .21].map((at, i) => ({ at, pitch: [[0, 4700 - 260 * i], [.1, 5200], [.24, 4100]] as P2, level: [[.03, .07], [.24, 0]] as P2, band: [4600, 3] as [number, number], type: 'sawtooth' as const, v: .5 })), body: [['wing', .1, 0], ['wing', .1, .08], ['wing', .1, .15], ['wing', .1, .26]] },
  },
  animal: {
    hop: { body: [['paws', .25, 0]] },
    startle: { calls: [{ pitch: [[0, 1250], [.05, 1980], [.11, 1720]], level: [[.008, .16], [.07, .12], [.115, 0]], band: [1900, 2], type: 'triangle' }, { at: .52, pitch: [[0, 330], [.09, 290], [.2, 240]], level: [[.03, .16], [.12, .12], [.21, 0]], band: [760, 1.4], type: 'sawtooth', v: .5 }], body: [['paws', .3, .13], ['paws', .3, .22], ['paws', .3, .3]] },
  },
};
/** the people: a sound of their work or their body, by name */
export const PEOPLE_DO = ['cloth', 'cup', 'can', 'coat', 'stem'] as const;
export type PersonDoes = typeof PEOPLE_DO[number];

const V = (f0: number, throat: number, breath: number, lively: number, seed: number): Voice => ({ f0, throat, breath, rate: 4.6, lively, seed });
/** the close shots' seven places (first-words-court-acting.ts `slots`), id for id. A breath is worked out by kit/small-sounds.ts, a laugh by
 *  kit/voices.ts: `beats` of it after `wait`; `secs` is the room the scene leaves; `dull` a mouth half shut on it; `v` its level */
export const CLOSE: Record<string, { secs: number; v: number; breath?: Breath; laugh?: { voice: Voice; beats: number; wait: number; fast: number; dull: number } }> = {
  'glass-breath-out': { secs: 1.4, v: .5, breath: { in: 0, hold: .04, out: 1.3, force: .8, shake: .1, throat: 1, seed: 101 } },
  'friendA-held-breath': { secs: 3, v: .55, breath: { in: .66, hold: 2.2, out: 0, force: .8, shake: .12, throat: 1.15, catches: true, seed: 113 } },
  'friendA-late-laugh': { secs: 1.2, v: .22, laugh: { voice: V(214, 1.16, .34, 4, 8), beats: 3, wait: .04, fast: 1.05, dull: 2600 } },
  'friendB-laugh': { secs: 1.6, v: .3, laugh: { voice: V(132, 1.02, .16, 4.5, 27), beats: 6, wait: 0, fast: 1.2, dull: 5200 } },
  'rider-breath-telling': { secs: 1, v: .55, breath: { in: .36, hold: .05, out: .42, force: .9, shake: .05, throat: 1.02, seed: 131 } },
  'child-laugh-first': { secs: 1.1, v: .28, laugh: { voice: V(318, 1.32, .16, 6.5, 35), beats: 4, wait: 0, fast: 1.3, dull: 7000 } },
  'woman-laugh-late': { secs: 1.4, v: .21, laugh: { voice: V(178, 1.1, .42, 3, 21), beats: 3, wait: .16, fast: .98, dull: 2200 } },
};
