import type { HandPicture } from '../kit/hand-marks';

// (task HN1, the whole file) What the world shows of what a hand can do in the first level, for each kind of hand: the marks (kit/hand-marks.ts), when each
// comes and how long it waits for the player to find it alone. src/hand-signs.ts shows them, one at a time. The keys are those of
// worlds/first-words-hands.ts and kit/leap-ask.ts; a changed key is changed here too. null: another sign already does it.

export type HandKind = 'keys' | 'touch' | 'pad';
export type SignId = 'send' | 'glide' | 'jump' | 'move' | 'look' | 'say' | 'take' | 'talk';

export const HAND_SIGNS: Record<SignId, Record<HandKind, HandPicture | null>> = {
  /** (a finger has the painted thumb on the stick, hud-world.ts) */
  move: { keys: { kind: 'keys', keys: ['W', 'A', 'S', 'D'] }, touch: null, pad: { kind: 'stick', key: 'L', does: 'up' } },
  look: { keys: { kind: 'mouse', does: 'drag' }, touch: { kind: 'finger', does: 'drag' }, pad: { kind: 'stick', key: 'R', does: 'sides' } },
  /** his line is shut: this opens it */
  say: { keys: { kind: 'key', key: 'Enter' }, touch: { kind: 'finger', does: 'tap' }, pad: { kind: 'key', key: 'X' } },
  /** words stand on his line and wait: this says them */
  send: { keys: { kind: 'key', key: 'Enter' }, touch: { kind: 'finger', does: 'tap' }, pad: { kind: 'key', key: 'X' } },
  /** a word standing round him goes on his line (a pad lights them, src/hands.ts) */
  take: { keys: { kind: 'mouse', does: 'tap' }, touch: { kind: 'finger', does: 'tap' }, pad: { kind: 'key', key: 'A' } },
  /** (a finger has the microphone's own mark on the line) */
  talk: { keys: { kind: 'key', key: 'Tab', hold: true, over: 'voice' }, touch: null, pad: { kind: 'key', key: 'RB', hold: true, over: 'voice' } },
  jump: { keys: { kind: 'key', key: 'Space', over: 'up' }, touch: { kind: 'finger', does: 'flick' }, pad: { kind: 'key', key: 'Y', over: 'up' } },
  glide: { keys: { kind: 'key', key: 'Space', hold: true, over: 'wings' }, touch: { kind: 'finger', does: 'flick-hold' }, pad: { kind: 'key', key: 'Y', hold: true, over: 'wings' } },
};
/** walking with his line open: a letter would be written on it, an arrow walks */
export const WALK_BY_ARROWS: HandPicture = { kind: 'keys', keys: ['↑', '←', '↓', '→'] };
export const BREATH: HandPicture = { kind: 'breath' };
/** shut in the shell: his chest held is the way to his words (city/pieces-place.ts `tickSign`) */
export const CHEST_SIGN: Record<HandKind, HandPicture> = { keys: { kind: 'key', key: 'F', hold: true }, touch: { kind: 'finger', does: 'hold' }, pad: { kind: 'key', key: 'X', hold: true } };

export const SIGN_TIMES = {
  /** s the moment has lasted before its sign comes: the player may find it alone */
  after: { move: 2.2, look: 2.2, say: 2.6, send: 1.6, take: 3.5, talk: 4, jump: .35, glide: .5 } as Record<SignId, number>,
  /** (task FW1) the same, until something has been said: they have waved to him already; the word stands there and he waits */
  first: { move: .1, send: .5, take: 1.2, say: 1.2 } as Partial<Record<SignId, number>>, /** (task FW1) s after the first minute before the sign for turning the view comes by itself, once */ lookLater: 60,
  /** s between one sign gone and the next */
  rest: 1.1,
  /** a sign nobody answers goes after this long, and comes back after that long */
  stay: 14, away: 22,
  /** (task SB3; supervisor, 25 Dec) these two are shown at most this many times, `awayLong` s apart, and then never again: a sign that keeps coming back nags whoever has understood it */
  most: { move: 2, look: 2 } as Partial<Record<SignId, number>>, awayLong: 60,
};
/** how tall one key is on the screen: a share of its height, never under or over (px) */
export const SIGN_SIZE = { share: .068, least: 34, most: 78 };
/** what counts as done: m walked, px dragged (or s with a key), s spent open in the air */
export const SIGN_DONE = { walk: 1.6, drag: 90, turn: .35 };

/** where a leap pays: along the court's rails (kit world metres; `out`: the way over it), and the foot of the high stone */
export const LEAP_SPOTS = {
  rails: [{ x: [-8.86, -8.86], z: [-11, 9] }, { x: [8.86, 8.86], z: [-1, 9] }, { x: [-8, 8], z: [9.85, 9.85] }] as { x: [number, number]; z: [number, number] }[],
  /** (how near he is, m; how high over the rail the mark stands) */
  near: 2.3, over: 2.15,
  stone: { at: [8.1, 1.5, -3.05] as [number, number, number], near: 4.2, over: .75 },
};

/** Zip waiting for a word after Mira's last line: s before each, his look (s, and s between two), then the key's own sign */
export const WAITING = { breath: 1.2, look: 3, looks: 2.6, between: 7, sign: 14, /** the hoop on his chest (m) */ ring: { up: 1.1, wide: .42 }, /** he turns until the player is this far off his front (rad), at most this fast (rad/s) */ turn: { within: .7, rate: 2.6 } };
