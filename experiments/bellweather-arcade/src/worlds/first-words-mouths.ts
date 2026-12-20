import type { MouthMap } from '../kit/lipsync';

// How each face of "The First Words" follows a recorded line's mouth (task LS1, 20 Dec 2026). kit/lipsync.ts turns
// a clip's Rhubarb cues into five generic weights (open, wide, round, closed, teeth: the upper teeth on the lower
// lip); each map below says, per shape a face really has, how much of each weight it takes (kit/lipsync.ts mapMouth:
// the sum, clamped). Read from the models as they are on 20 Dec: where a face lacks a shape, the nearest it has
// stands in, and MOUTH_SHAPES_TO_ADD says what to sculpt in Blender later.

/** Zip (public/characters/zip-v3.json `shapes`, ZipHead): open, ee, pucker, press of his 18 (also smile, frown,
 *  smileL/R...). Gains follow his own viseme table in that file (A open .7; E open .3 ee .8; O open .45 pucker .8;
 *  U open .15 pucker 1; M press 1; F open .1 press .4 ee .3), so Rhubarb's D reads as his A, F as his U, G as his F. */
export const ZIP_MOUTH: MouthMap = {
  open: { open: .8, round: .07, teeth: .1 },
  ee: { wide: .9, teeth: .3 },
  pucker: { round: .95 },
  // (AN2, tuned by eye on the RTX) his press shape past ~.7 pulls the lips apart into a red gape (seen at a P: an open
  // mouth where a closure should be); held to .5 it reads as the lips pressed, and the rest's own line is closed
  press: { closed: .5, teeth: .2, range: [0, .5] },
};

/** (task ZC5) Zip v4 (authoring/characters/zip-v4): a parted mouth with a dark inside, teeth and tongue; `press` closes
 *  the lips fully (P, B, M), `fv` lays the lower lip under the upper teeth (F, V), `pucker` rounds (O, U, W) */
export const ZIP_V4_MOUTH: MouthMap = {
  open: { open: 1, round: .1, teeth: .1 },   // (ZC5 r2: 1, so speech reads at the play camera)
  ee: { wide: .9, teeth: .25 },
  pucker: { round: 1 },
  press: { closed: 1 },
  fv: { teeth: .9 },
};

/** the people (authoring/characters/people/build_person.py: smile, open, press, browUp, browSad): `open` is the jaw
 *  (real-people.ts scales it by PEOPLE_FACE.openMax), `press` draws the lips together and the corners in a little,
 *  `smile` pulls the corners out and up. No round mouth and no lip under the teeth: a round O is the jaw a little open
 *  with the corners pressed in; an F is a light press; an EE borrows a little of the smile. */
export const PEOPLE_MOUTH: MouthMap = {
  // (AN2, by eye) the jaw a little less: at a full D her open shape bares one lower tooth at the corner
  open: { open: .78, round: .3, wide: .08, teeth: .05 },
  press: { closed: 1, round: .4, teeth: .55 },
  smile: { wide: .3 },
};

/** townsfolk on the body kit (kit/face-rig.ts: only `open` and `smile` on the mouth) */
export const KIT_FACE_MOUTH: MouthMap = {
  open: { open: 1, round: .35, wide: .1, teeth: .08 },
  smile: { wide: .25 },
};

/** the Warden (warden-figure.ts): one jaw bone under his mask, 0 … 1 of its `jaw.open` (radians). No lips: a closure
 *  is the jaw shut, a round or an F only part open. */
export const WARDEN_MOUTH: MouthMap = {
  jaw: { open: 1, wide: .3, round: .45, teeth: .12 },
};

/** shapes the faces lack, for a later Blender pass (build_person.py's face section; Zip is complete for speech) */
export const MOUTH_SHAPES_TO_ADD: Record<string, { shape: string; what: string; stands_in: string }[]> = {
  people: [
    { shape: 'pucker', what: 'lips pushed forward and rounded, the corners drawn in toward the middle (OO, W, the end of "go")', stands_in: 'press .4 with the jaw a third open' },
    { shape: 'fv', what: 'the lower lip lifted and tucked back under the upper teeth, the jaw nearly shut (F, V)', stands_in: 'press .55' },
    { shape: 'wide', what: 'the corners straight out with no lift and no cheek raise, the lips a little apart (EE, S, teeth showing)', stands_in: 'smile .3' },
  ],
  townsfolk: [
    { shape: 'press', what: 'the body kit face has no closed-lips shape; P, B and M are lost (the mouth only opens less)', stands_in: 'nothing' },
  ],
  warden: [
    { shape: '(none)', what: 'a masked figure: the jaw is enough; lips would read only in a close shot of the mask', stands_in: 'jaw' },
  ],
};
