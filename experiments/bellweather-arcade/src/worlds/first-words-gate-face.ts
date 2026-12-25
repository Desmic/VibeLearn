import type { GateFaceData, GateKey } from '../city/gate-face';

// (task GT2) The Gate's face as data: which files it is, what its expressions are, how it is timed. The driver is city/gate-face.ts.
// Who it is (docs/WORLD-BIBLE.md, "The Gate"; docs/THE-STORY.md 3): a very old being whose pursuit is reading. It reads whoever comes up the
// path as it would a page. It asks one thing, gets an answer it has nothing written for, looks it up, does not find it, and is glad.
// Whether anybody is in there is never said: everything it does could be a rule being followed, or somebody.
//
// Weights are AS2's (TASK-AS2-NOTES.md, "The Gate's face"), nudged where the acting asked for it. Seconds, degrees, metres.
// Another face with the same node names and keys goes in by changing `files.face`.

/** when the lens is where (worlds/first-words-run.ts `gate.shots` has the same numbers: `comes` is played against them) */
export const GATE_TIMES = { wake: 3.6, zip: 7.6, two: 9.9, ask: 11.1, reply: 6.6 };
/** (task ST4) s after the question that her page comes by, s it takes, and s more that he looks after it before he answers */
export const GATE_PAGE = { at: 2.2, secs: 4.2, answer: 3.4, through: [.4, 2.1, -6] as [number, number, number] };
const W = GATE_TIMES.wake;
/** a page of Mira's blows over the arch into the Gate's book, after the name. A NEW STORY FACT, for Desmic when he plays: false takes it out */
const MIRA_PAGE = true;

export const GATE_FACE: GateFaceData = {
  files: { face: 'way/gate-face-r5', arch: 'way/gate-arch-grown' },
  /** round five is the Gate's face (supervisor, 24 Dec). Round four comes if five is not there or lacks a part; ?gateface=r4 asks for it */
  others: { r4: 'way/gate-face' }, spare: 'way/gate-face',
  names: { sheet: 'GateFace', eyes: ['GateEyeL', 'GateEyeR'], irises: ['GateIrisL', 'GateIrisR'], line: 'Glow', arch: 'Prop_gate_arch' },
  /** the eyes' reach (degrees; + is toward +x, and down) and what a lid's key is worth, so that no lid cuts a pupil */
  eyes: { yaw: 31, up: -15, down: 25, perX: 32, perY: 25, quick: .042, still: 1.3 },
  /** the whole sheet leans a little after the eyes: `follow` of the look, never past `max`; `pivot` where it hangs from */
  head: { pivot: [0, 3.35, .1], follow: .13, max: [2.8, 3.2, 2.4], secs: .55 },
  breath: { secs: 5.2, tip: .55, asleep: { secs: 7.5, tip: 1.1 } },
  blink: { every: [2.6, 6.2], shut: .075, hold: .03, open: .17 },
  /** how bright the irises and the arch's line of light are at 1 */
  light: { iris: 1.0, line: 1.15 },
  poses: {
    asleep: { blink: 1, browSad: .15, browUp: -.3 },
    stirring: { blink: .6, browSad: .2, browUp: .1 },
    sinking: { blink: .88, browSad: .15, browUp: -.15 },
    rest: { smile: .06 },
    seen: { blink: -.28, browUp: .75, browSad: .1, smile: .05 },
    reading: { narrow: .5, browSad: -.25, closed: .2 },
    asking: { browR: .85, browUp: .15, narrow: .05 },
    listening: { browUp: .3, browSad: .25, narrow: .1 },
    puzzled: { browR: 1, browSad: .45, smile: -.35, blink: -.2 },
    searching: { narrow: .35, browSad: -.4, browL: .25, closed: .3, smile: -.1 },
    through: { smile: 1, browUp: .85, browSad: .45, narrow: .05 },
    fond: { smile: .55, browUp: .3, browSad: .3 },
    /** the look it keeps for whoever is left when he has gone on: his question, not said */
    andYou: { smile: .42, browR: .95, browUp: .12, browSad: .1 },
  },
  acts: {
    asleep: [{ at: 0, pose: 'asleep', secs: .01, look: [0, 6], light: .22 }],
    // he comes: it is asleep in the stone until the lens is near; a page lifts, a lid tries, sinks, and then it has seen him
    comes: [
      { at: 0, pose: 'asleep', secs: .01, look: [0, 8], light: .22 },
      { at: W + .25, pages: [[0, 0], [.35, .22], [.95, .04]], sound: 'page' },
      { at: W + .5, pose: 'stirring', secs: .5, light: .4 },
      { at: W + 1.05, pose: 'sinking', secs: .4 },
      { at: W + 1.6, pose: 'rest', secs: .3, look: 'him', light: .8, sound: 'wake' },
      { at: W + 2.05, blink: .1 },
      { at: W + 2.35, pose: 'seen', secs: .22, tip: -1.6 },
      { at: W + 3.2, pose: 'reading', secs: .45, tip: 1.2, read: { secs: 2.6, lines: 4, wide: 7, from: -1, to: 13 } },
      { at: GATE_TIMES.two, pose: 'reading', secs: .3, look: 'him', read: { secs: .75, lines: 2, wide: 5, from: 0, to: 3 } },
      { at: GATE_TIMES.two + .8, pose: 'rest', secs: .3 },
    ],
    asks: [
      { at: 0, pose: 'asking', secs: .28, look: 'him', turn: 1.6 },
      { at: 1.9, blink: 0 },
      { at: 2.4, pose: 'listening', secs: .5, turn: 0 },
      // (task ST4) the question is out, and one of the pages she marks her way with comes in off the water, turns before him and goes on under the arch: what he is after, shown and not said. A NEW PICTURE, for Desmic when he plays
      ...(MIRA_PAGE ? [
        { at: GATE_PAGE.at, leaf: { secs: GATE_PAGE.secs, path: [[4.6, 3.6, 1.0], [2.5, 2.35, 2.6], [1.0, 1.68, 3.15], [.55, 1.55, 2.95], [.25, 1.6, 1.3], [.1, 1.75, -1.2], [.5, 2.3, -5.0], [1.6, 3.6, -9.5]], size: [.6, .75, 0], on: true } },
        { at: GATE_PAGE.at + .25, look: 'leaf', pose: 'seen', secs: .3 }, { at: GATE_PAGE.at + 2.5, look: 'him', pose: 'listening', secs: .5 },
      ] as GateKey[] : []),
    ],
    // his answer has been heard. From the cut to its face: it waits for the rest of it; there is no rest; it looks it up; it is not in there
    answered: [
      { at: 0, pose: 'asking', secs: .01, look: 'him', turn: 1.6 },
      { at: .55, pose: 'puzzled', secs: .26, turn: -2.2 },
      { at: 1.05, blink: 0 },
      { at: 1.55, pose: 'searching', secs: .3, look: [29, 11], turn: 0 },
      { at: 1.85, pages: [[0, 0], [.4, 1], [.62, .1], [1.0, .95], [1.2, .15], [1.6, 1], [2.1, .3]], sound: 'riffle' },
      { at: 2.75, look: [-29, 11] },
      { at: 3.75, look: 'him', pose: 'puzzled', secs: .35 },
      { at: 4.1, blink: .3, slow: 3 },
      { at: 4.45, pose: 'through', secs: .6, light: 1.7, sound: 'through' },
      { at: 5.3, tip: 2.8, secs: .3 },
      { at: 5.75, tip: 0, secs: .45 },
    ],
    // the wide: he goes in under it; it follows him as far down as its eyes go
    passes: [{ at: 0, pose: 'through', look: 'him', secs: .4, pages: [[0, .3], [1.2, .1]] }, { at: 2.6, pose: 'fond', secs: .8 }],
    // the last picture: it listens after him; then it finds that somebody is still standing there
    last: [
      { at: 0, pose: 'fond', secs: .01, look: [-22, -9], light: 1.25, turn: -2, pages: [[0, .3], [2, .08]] },
      { at: 2.3, blink: .12, slow: 1.8 },
      { at: 2.62, look: 'lens', turn: 0, pose: 'rest', secs: .4 },
      { at: 3.5, pose: 'andYou', secs: .45, turn: 1.8 },
      { at: 5.6, blink: .05, slow: 1.5 },
      ...(MIRA_PAGE ? [
        { at: 8.2, leaf: { secs: 3.4, path: [[3.2, 5.7, -1.2], [1.9, 5.2, 1.6], [.5, 4.45, 2.5], [-1.3, 4.1, 2.3], [-2.0, 3.55, 1.5], [-1.3, 3.1, .78]], size: [.5, .62, 0] } },
        { at: 9.0, look: 'leaf', pose: 'seen', secs: .3 }, { at: 11.4, look: [-29, 6], pages: [[0, 0], [.3, .8], [.75, 0]], sound: 'page' }, { at: 12.5, look: 'lens' },
      ] as GateKey[] : []),
      { at: 12.6, pose: 'fond', secs: 1.4, turn: 0 },
    ],
    awake: [{ at: 0, pose: 'rest', secs: .8, look: 'him', turn: 0, light: 1 }],
  },
  /** its words while there is no clip: letters to mouth shapes, `letter` s each (a clip's own mouth is used the moment there is one) */
  flap: { letter: .072, shapes: { a: { open: .8 }, e: { open: .3, wide: .5 }, i: { open: .22, wide: .6 }, o: { open: .45, round: .6 }, u: { open: .12, round: .95 }, y: { round: .7, open: .15 }, w: { round: .9 }, h: { open: .4 }, f: { teeth: 1 }, v: { teeth: 1 }, m: { closed: 1 }, b: { closed: 1 }, p: { closed: 1 }, r: { open: .2, round: .3 }, t: { open: .1, wide: .25 }, n: { open: .1, wide: .2 }, s: { wide: .35 }, l: { open: .3 } } },
};
