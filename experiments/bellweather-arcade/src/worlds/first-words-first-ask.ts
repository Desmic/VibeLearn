// Data only (task FW1, the whole file): the first minute. The child who tied his scarf runs off over the stones, waves, and asks for a dragon,
// not a nice one; Zip has nothing in his hands and looks over his shoulder at the player; then his line opens. src/run/first-ask.ts plays it.
// `ask=0` on the address keeps the opening as it was before.
type V2 = [number, number];
import type { Deed } from './first-words-town';

export const FIRST_ASK = {
  who: 'child', want: 'dragon',
  /** where the film leaves them (first-words-film.ts, birth.child.after) */
  at: [-.2, 6.15] as V2,
  /** s of play before they run: after the film (the lens is still coming round him), and with no film before it */
  runs: { film: 3.7, alone: 1.5 },
  /** over the stepping stones and along the red paint (x, z), the last where they stop, 4 m before him */
  way: [[-.45, 4.46], [-.75, 3.86], [-.05, 1.7]] as V2[],
  run: { pace: 2.7, gait: 'Jog', gaitK: 1.25 },
  /** s they wave; from when in it he waves back; and after it, until the sign for walking may come */
  wave: { secs: 2.8, his: .9, sign: 1 },
  /** m he may be from them for it to be asked; s he need not have moved: they come to him; m they stop before him; no asking after `last` s */
  near: 2.8, comes: 16, still: .7, before: 1.9, last: 60,
  /** s the request stands in the air at least; from when in it he looks at the player, and how long; s he has stood still when his line opens */
  asks: { secs: 5.4, zip: 1.7, looks: 2.2, open: .4 },
  /** s an open line stands empty before they show what they mean, and again */
  shows: [13, 30], /** and every so many s of it he glances round at the player */ glance: 6.5,
  /** the judging: at most so long after the thing stands (s) their word waits for its picture; s of the picture; and how long after it nothing else begins */
  judge: { wait: 8, secs: 4.2, after: 8 },
  /** what he made stands more than so many rad round him from them: they run to it, and look from at most so many m before him */
  see: { within: .85, from: 2.4, /** and from further than this (m) they run to him wherever it stands */ far: 6 },
  /** s after the first word that nobody has an answer to until the morning goes on */
  silent: 6,
  /** "Don’t turn round.": the reply that says it; s after it the wind comes from behind the lens, how strong (m/s), how long, and s from then to the sign for turning the view; without a dragon's third part it comes once to a player who has made so many things, has never turned the view and has done nothing for so many s */
  behind: { reply: 'dragon-whole', wind: 1.2, gust: 5.5, secs: 4.5, sign: 1.5, made: 2, idle: 10 },
  /** the asking, near: his shoulder and them beyond it. The field (degrees), m up, how high it looks beside him, its eased rate; the distances from him it may stand at (m); the finger's look is shorter, for a phone shows no key to press (s) */
  lens: { deg: 42, up: 1.42, look: 1.1, rate: 2.2, from: [1.7, 1.9, 2.2, 2.5, 2.9], touchLooks: 1.1 },
  /** the judging: the fields it may take, narrowest first; m up (low, so that what he made stands against the sky); `from`: m from the one who judges; `near`, `nearKid`: how much every m to what he made and to them counts (times the field: how small each is drawn); `whole`: and that he is not wholly in it (the thing and their face are what it is for); `least`: m it keeps from what flies; `face`: rad round them from the thing to the lens, at most, for their face to be seen; `steps`: m toward the thing they may go before their line is heard; `his`: half his own width there, his scarf with it (W1226-FW1-03: it lay over their face); `goes`: and every m past the second that the lens would travel; how much brighter its own colours are in that picture, and s to get there */
  verdict: { from: [1.9, 2.3, 2.8, 3.4, 4, 5, 6.2], near: 1.2, nearKid: 1, whole: 6, least: 3.4, face: 1.75, back: 2.5 /* and what every rad past that costs */, steps: [.8, -.9], his: .8, /** (AP1-01) what is judged is measured: half its width (m), least and most; how far it reaches over its own point, least and most, and at least so far for what flies (its wings beat); a wall or a stall before it or before them costs `barred` */ size: { r: [1.1, 2.4], hi: [.7, 2.8], flies: 1.9, sway: .6 }, barred: 8, /** m from his middle to his raised hand, what it costs that he and the thing lie over each other, and how far from the lens he is at least, the square of every m nearer costing `large` (he was cut off at the knee, as tall as the picture) */ brink: .5 /* m past the runnel's kerb */, arm: .55, apart: 9, beside: 3 /* what it costs that the one who judges stands before it */, room: 3.6, large: 2, goes: .8, degs: [36, 42, 48, 56], up: 1.05, bright: 1.9, glow: .16, ease: .5 },
  /** nobody else's walk goes through the pictures of the first minute: m round the middle between the two */
  clear: 3.9,
  /** he comes round so far that his face can be seen (rad between his front and the lens), so fast (rad/s) */
  turn: { within: .08, rate: 3.4 },
};

const seen = (s: string) => s;
export const FIRST_ASK_DEEDS: Record<'beside' | 'run' | 'wave' | 'waits' | 'comes' | 'asks' | 'looksAtYou' | 'shows' | 'home', Deed> = {
  beside: { feel: 'happy', look: 'zip', secs: 1e9, seen: seen('still by him, where the scarf was tied') },
  run: { feel: 'beam', secs: 0, way: FIRST_ASK.way, ...FIRST_ASK.run, seen: seen('runs, over the stones and the red paint') },
  wave: { over: 'WaveBoth', feel: 'beam', look: 'zip', toHim: true, secs: FIRST_ASK.wave.secs, seen: seen('turns, looks back at him and waves with both arms') },
  waits: { feel: 'happy', look: 'zip', toHim: true, secs: 1e9, seen: seen('waits for him, turned to him') },
  comes: { feel: 'beam', look: 'zip', secs: 0, ...FIRST_ASK.run, seen: seen('comes running to him') },
  asks: { over: 'AskHands', feel: 'asking', look: 'zip', toHim: true, secs: 3.2, seen: seen('hands open; quite businesslike') },
  looksAtYou: { feel: 'asking', look: 'lens', secs: 1e9, seen: seen('looks where he looks: at whoever is behind the picture') },
  shows: { over: 'JoyArms', feel: 'shocked', look: 'zip', toHim: true, secs: 3, seen: seen('both arms out for wings, the mouth wide open, and not a sound') },
  home: { feel: 'happy', secs: 0, ...FIRST_ASK.run, seen: seen('runs back over the stones to the old woman') },
};
/** the way back to where they stand all morning, from the stopping place */
export const FIRST_ASK_HOME: V2[] = [[1.0, 3.6], [1.3, 4.58]];
