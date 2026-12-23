// (task FT1) How Zip walks and runs under the player's hand: the numbers of kit/stride.ts, each with what it does to the hand.
import type { StrideNumbers } from '../kit/stride';

/** his two paces (m/s): Shift on the keys walks, about a third of the stick does too; the rim of the stick and a key held on run. Read these, never a number of your own (the leap, the high place, the footsteps, the tap) */
export const STRIDE_SPEEDS = { walk: 1.5, run: 4.8 };

export const STRIDE: StrideNumbers = {
  least: .8,          // a thumb that barely leans: he strolls. Lower and he creeps
  jog: 3.2,           // what a key gives at once (the pace he had before 23 Dec); about two thirds of the stick
  run: STRIDE_SPEEDS.run,     // the rim of the stick, a key held on
  curve: 1.5,         // over 1: more of the thumb's travel is given to the slow paces
  rim: .95,           // the last bit of the stick is all run, so a thumb need not strain for it
  keyHold: .3,        // a key let go sooner than this never becomes a run: small steps stay small
  keyOpen: .8,        // then the jog opens into the run over this long
  kick: .7,           // seen in the frame the push comes. Higher feels eager, then nervous
  gather: 28,         // from rest: at the jog in about an eighth of a second. Lower feels heavy, then late
  gatherRun: 5,       // near the run: the last of the speed is earned over a step or two
  brake: 24,          // let go: from a run he takes about half a metre, from a walk a hand's breadth
  ease: 11,           // the thumb eases back: he slows down like somebody who means to
  turnSlow: 18,       // slow, he turns nearly on the spot
  turnRun: 7,         // at a run he curves: about .7 m round. Lower feels like a cart
  turnGain: 13,       // how eagerly the last of a turn closes
  curveCost: .3,      // a sharp corner taken at a run costs this share of the speed
  round: 2.2,         // pushed back further than this (126 degrees) he plants and pushes off
  roundFrom: 1.9,     // only when he goes faster than this; slower, he just turns
  roundBrake: 30,     // how hard the plant is
  roundTurn: 1.6,     // his body starts to come round while the last of the speed goes into the foot
  press: 1.2,         // at a wall he leans on it at this pace, and leaves it at this pace
};
