import type { Performance } from '../kit/acting';
import { GAZE, type GazeNumbers, type HandHold, type LifeNumbers } from '../kit/motion-layers';
import type { PlayOpts } from './body-motion';

// The real people's look, face and motions (task PM1; src/people/real-people.ts). Numbers, not code.
// Pose turns as the court's acting writes them (worlds/first-words-court-acting.ts): radians added to a bone over the
// clips; x+ tips a bone forward-up (an arm raised forward, the head up, the spine back), y+ turns it to the person's
// left, z+ rolls it toward their left (so a left arm's z+ brings it in across the body, a right arm's z+ takes it out). `Curl` is not a bone: [left, right] finger curl (0 open … 1 closed).

/** the painted look: self-light, rim, the normal map's strength, the eyes' light (so they read in shade) */
export const PEOPLE_LOOK = { fill: .2, rim: .26, normalScale: .8, eyeFill: .3 };

/** the face. `neutral` is added to the smile (the sculpts smile a little at rest: rest is neutral, not a smile);
 *  a smile below zero turns the corners down (`down`) and presses the lips (`press`); `openMax` the mouth's widest;
 *  the eyes' turn (rad) at a full glance; the lids follow the eyes down (`lidFollow`) and close a little past shut
 *  (`lidOver`); emptied (the colour gone past `emptyAt`) the lids hang `heavy` and the fingers curl a little more */
export const PEOPLE_FACE = {
  rest: 'neutral', neutral: -.32, down: .7, press: .9, openMax: .65,
  eyeYaw: .34, eyePitch: .2, lidFollow: .55, lidOver: 1.08, heavy: .32, emptyAt: .45,
  curlRest: .2, curlEmpty: .25, curlMax: [.85, .95] as [number, number],
  feelings: {
    /** the colour gone: nothing held in the face, the eyes a little down */
    emptied: { smile: 0, browSad: .12, blink: .12 },
    /** a decision: the mouth set, the brows level and low. (task MF1) Mira's is in `shapes` below; the smile here only
     *  undoes `neutral`, so nothing but `firm` sets her lips (the elder, without those shapes, never wears it) */
    resolve: { smile: .32, browSad: 0, blink: .13 /* (task MF2) */ },
    /** to him, before she goes: a small smile that is not happy */
    // (task MF2, R5: at .45 and .55 she read as pleased) the brow carries the cost, the mouth only just holds
    parting: { smile: .2, browSad: .9, blink: .22 },
  },
  /** (task MF1) what a feeling adds on a face that has these shapes of its own (mira.glb: authoring/characters/people/
   *  mira_face_mf1.py; a face without them is untouched). `firm`: the parting level and set, no upturned corners;
   *  `browKnit`: brows down and together; `eyeWide`: the upper lids up (the lid bones with them, `lidUp` rad at 1);
   *  `lidTense`: the lower lids held. Eased in and out at `shapeRate` per s; `firm` also takes the smile out of her EE */
  shapes: {
    // (task MR1: firm .88, knit .85, wide .75, tense .7 read as worry from the front: knit brows over wide eyes) level, quiet, open
    // (task MF2, D1222-40: "she leans worried more than resolved": the knit brows alone left their inner ends high) the whole brow down and level, the lids a little lowered under it (`feelings.resolve.blink`)
    resolve: { firm: .8, browKnit: .5, browLow: .85, eyeWide: 0, lidTense: .6 },
  } as Record<string, Record<string, number>>,
  shapeRate: 5, lidUp: .07,
  /** (task MR1) the ball drawn back under a lid coming down: past `from` of shut, to `to` of its size at shut, so no white is left at the corners */
  ballShut: { from: .55, to: .93 },
  /** (task MF1) a smile that is not held like a mask, on a face with `firm`: it drifts between all of itself and `low` of
   *  itself (`rates` per s, two slow waves), sits at `talk` of itself while she speaks, and the painted corners ease with
   *  it (`firm` of the shape at the lowest) */
  smileLife: { low: .45, rates: [.13, .31] as [number, number], talk: .55, firm: .45, rate: 2.5 },
};

/** (task PM3) painting 34's palette for the crowd's cloth: coral, red, ochre, cream, turquoise, indigo, violet, magenta;
 *  no yellow-green to green (`green`, a share of the hue circle) unless muted (saturation under `greenSat`). A turned
 *  tint that lands there anyway is greyed toward `greenSat` in the shader (real-people.ts), so no tint can read as neon;
 *  a cloth's own paint (no turn) is left as made (the gardener's leaves). */
export const PEOPLE_PALETTE = { green: [.19, .43] as [number, number], greenSat: .2 };

/** (task PM2) the townspeople's painted faces (Meshy's): they smile a little at rest as painted, so rest is the paint
 *  (`neutral` 0); the lids close by a shape (`lidOver` is not used); the mouth opens a little less (its parting is cut in
 *  a few large painted triangles) */
export const TOWN_FACE = { ...PEOPLE_FACE, neutral: 0, down: .6, press: .8, openMax: .55, heavy: .3 };

export type Motion = 'breathe' | 'walk' | 'dome' | 'offer' | 'go' | 'emptied' | 'plant' | 'turn' | 'shield' | 'mine' | 'stand' | 'hush' /* (task MF2) */;

const P = (o: Record<string, [number, number, number]>) => o;
/** held motions run once and hold their last pose (a long `secs`) */
export /* (task MF2) */ const HOLD = 600;
/** (task MF2) Mira's feet as she stands before Zip: apart, one a little ahead, the knees not locked */
const APART = { UpperLegL: [.1, 0, -.1], LowerLegL: [-.1, 0, 0], UpperLegR: [-.1, 0, .1], LowerLegR: [-.06, 0, 0], FootL: [0, 0, .1], FootR: [.16, 0, -.1] /* the soles flat again */ } as Record<string, [number, number, number]>;   // (task MF2)

export const PEOPLE_MOTIONS: Record<Motion, Performance> = {
  /** standing, breathing: the clips' idle as it is */
  breathe: { secs: HOLD, keys: [{ at: 0, pose: P({}) }] },
  /** walking: the stroll clip carries it; the head a little forward */
  walk: { secs: HOLD, keys: [{ at: 0, pose: P({ Head: [-.06, 0, 0], Chest: [-.03, 0, 0] }) }] },
  /** turning to look: the head is the look's (lookAt); the chest comes a little after */
  turn: { secs: HOLD, keys: [{ at: 0, pose: P({}) }, { at: .6, pose: P({ Chest: [0, .18, 0], Spine: [0, .1, 0] }) }] },
  /** Mira's dome: both hands come up and out, palms up, and stay; the chest lifts, the head up a little */
  dome: { secs: HOLD, keys: [
    { at: 0, pose: P({}), feel: 'resolve' },
    { at: .55, pose: P({ UpperArmL: [1.0, 0, -.3], LowerArmL: [.8, .3, 0], UpperArmR: [1.0, 0, .3], LowerArmR: [.8, -.3, 0], Chest: [.06, 0, 0], Curl: [.3, .3, 0] }) },
    { at: 1.2, pose: P({ UpperArmL: [1.95, 0, -.7], LowerArmL: [.25, .5, 0], UpperArmR: [1.95, 0, .7], LowerArmR: [.25, -.5, 0], Chest: [.1, 0, 0], Head: [.16, 0, 0], Curl: [.05, .05, 0] }), hips: [0, -.01, 0] },
    { at: 2.4, pose: P({ UpperArmL: [1.85, 0, -.75], LowerArmL: [.3, .5, 0], UpperArmR: [1.85, 0, .75], LowerArmR: [.3, -.5, 0], Chest: [.08, 0, 0], Head: [.12, 0, 0], Curl: [.08, .08, 0] }), hips: [0, -.01, 0] },
  ] },
  /** (task MF2, R15) her offer: a step's weight forward, both arms open to him, low and wide, palms up, as he holds his: seen from behind her, against the light; held.
   *  (Was both hands out before her, which her back hid.) */
  offer: { secs: HOLD, keys: [
    { at: 0, pose: P({}), feel: 'resolve' },
    { at: 1.1, pose: P({ Spine: [.03, 0, 0], Chest: [.06, 0, 0], UpperArmL: [.5, 0, -.72], LowerArmL: [.42, .9, 0], UpperArmR: [.5, 0, .72], LowerArmR: [.42, -.9, 0], Head: [.1, 0, 0], Curl: [.05, .05, 0] }), hips: [0, 0, -.05] },
    { at: 2.6, pose: P({ Spine: [.02, 0, 0], Chest: [.05, 0, 0], UpperArmL: [.46, 0, -.66], LowerArmL: [.4, .9, 0], UpperArmR: [.46, 0, .66], LowerArmR: [.4, -.9, 0], Head: [.12, 0, 0], Curl: [.08, .08, 0] }), hips: [0, 0, -.05] },
  ] },   // (task MF2)
  /** (task MV3, `mine=meshy`) she steps between: all of it the clip's; the face as in her offer */
  shield: { secs: HOLD, keys: [{ at: 0, pose: P({}), feel: 'resolve' }] },
  /** (task MR1) `They're mine!`: she stands over her feet and does not lean; the chest comes up and the chin with it as the hand
   *  lands on her breastbone (PEOPLE_HANDS.mine), then one breath let half out and held. The hands are laid, not turned */
  mine: { secs: HOLD, keys: [
    { at: 0, pose: P({ ...APART, Spine: [.03, 0, 0], Chest: [.05, 0, 0] }), feel: 'resolve', hips: [0, -.012, 0] },   // (task MF2: from `stand`)
    { at: .55, pose: P({ ...APART, Spine: [.03, 0, 0], Chest: [.07, -.05, 0], Head: [.02, .03, 0], Curl: [.18, .22, 0] }), hips: [0, 0, -.02] },
    { at: .8, pose: P({ ...APART, Spine: [.02, 0, 0], Chest: [.035, -.05, 0], Head: [-.02, .03, 0], Curl: [.24, .22, 0] }), hips: [0, -.004, -.025] },
    { at: 2.6, pose: P({ ...APART, Spine: [.03, 0, 0], Chest: [.05, -.04, 0], Head: [.01, .02, 0], Curl: [.2, .25, 0] }), hips: [0, 0, -.025] },
  ] },
  /** (task MF2, D1222-46) she comes between them and stands: the step's weight goes down through both legs, then the chest comes up over it */
  stand: { secs: HOLD, keys: [
    { at: 0, pose: P({ Chest: [-.02, 0, 0] }), feel: 'resolve' },
    { at: .85, pose: P({ Spine: [-.05, 0, 0], Chest: [-.04, 0, 0], Curl: [.45, .2, 0] }) },
    { at: 1.2, pose: P({ ...APART, UpperLegL: [.16, 0, -.1], LowerLegL: [-.22, 0, 0], LowerLegR: [-.16, 0, 0], FootL: [.06, 0, .1], FootR: [.26, 0, -.1], Spine: [-.04, 0, 0], Chest: [-.02, 0, 0], Curl: [.6, .15, 0] }), hips: [0, -.03, 0] },
    { at: 1.65, pose: P({ ...APART, Spine: [.03, 0, 0], Chest: [.05, 0, 0], Head: [.02, 0, 0], Curl: [.55, .15, 0] }), hips: [0, -.012, 0] },
  ] },
  /** (task MF2, D1222-42) a hand gone to the mouth, and kept there (PEOPLE_HANDS.hush); the shoulders drawn in, the head a little down */
  hush: { secs: HOLD, keys: [
    { at: 0, pose: P({}) },
    { at: 1.1, pose: P({ Spine: [-.03, 0, 0], Chest: [-.06, 0, 0], Head: [-.08, 0, 0], Curl: [.35, .22, 0] }) },
  ] },
  /** going: walking away without looking back; the head level and forward, the arms quiet */
  go: { secs: HOLD, keys: [{ at: 0, pose: P({ Head: [-.04, 0, 0], Chest: [.02, 0, 0], UpperArmL: [-.05, 0, -.03], UpperArmR: [-.05, 0, .03] }), feel: 'resolve' }] },
  /** stood emptied: the shoulders down, the head a little forward, still */
  emptied: { secs: HOLD, keys: [{ at: 0, pose: P({ Spine: [-.06, 0, 0], Chest: [-.12, 0, 0], Head: [-.26, 0, 0], UpperArmL: [-.05, 0, .04], UpperArmR: [-.05, 0, -.04], LowerArmL: [.12, 0, 0], LowerArmR: [.12, 0, 0] }), hips: [0, -.012, 0] }] },
  /** the old man plants a glass flower: bends and reaches, sets it, the hand opens and stays, then the slow return */
  plant: { secs: 11, vary: .1, gap: [.5, 1.5], keys: [
    { at: 0, pose: P({ Head: [-.2, 0, 0], UpperArmR: [.4, 0, -.1], LowerArmR: [.8, 0, 0], Curl: [.25, .6, 0] }), look: 'flowers' },
    { at: 1.6, pose: P({ Spine: [-.5, 0, 0], Chest: [-.16, 0, 0], UpperArmR: [1.05, 0, -.18], LowerArmR: [.25, 0, 0], Head: [-.22, 0, 0], UpperLegL: [.32, 0, 0], LowerLegL: [-.5, 0, 0], UpperLegR: [.18, 0, 0], LowerLegR: [-.3, 0, 0], Curl: [.3, .6, 0] }), hips: [0, -.06, 0] },
    { at: 2.5, pose: P({ Spine: [-.52, 0, 0], Chest: [-.16, 0, 0], UpperArmR: [1.0, 0, -.18], LowerArmR: [.3, 0, 0], Head: [-.18, 0, 0], UpperLegL: [.32, 0, 0], LowerLegL: [-.5, 0, 0], UpperLegR: [.18, 0, 0], LowerLegR: [-.3, 0, 0], Curl: [.3, .6, 0] }), hips: [0, -.06, 0] },
    // the hand opens, and does not come back; he looks at the lake
    { at: 3.1, pose: P({ Spine: [-.48, 0, 0], Chest: [-.12, 0, 0], UpperArmR: [1.0, 0, -.18], LowerArmR: [.3, 0, 0], Head: [.05, .5, 0], UpperLegL: [.3, 0, 0], LowerLegL: [-.46, 0, 0], UpperLegR: [.16, 0, 0], LowerLegR: [-.28, 0, 0], Curl: [.3, 0, 0] }), hips: [0, -.055, 0], look: 'lake' },
    { at: 6.4, pose: P({ Spine: [-.46, 0, 0], Chest: [-.1, 0, 0], UpperArmR: [.98, 0, -.18], LowerArmR: [.32, 0, 0], Head: [.08, .55, 0], UpperLegL: [.3, 0, 0], LowerLegL: [-.46, 0, 0], UpperLegR: [.16, 0, 0], LowerLegR: [-.28, 0, 0], Curl: [.3, .05, 0] }), hips: [0, -.055, 0], feel: 'far' },
    // the slow return
    { at: 9.2, pose: P({ Spine: [-.08, 0, 0], UpperArmR: [.35, 0, -.08], LowerArmR: [1.1, 0, 0], Head: [-.25, .08, 0], Curl: [.25, .35, 0] }), look: 'flowers', feel: null },
    { at: 11, pose: P({ Head: [-.2, 0, 0], UpperArmR: [.4, 0, -.1], LowerArmR: [.8, 0, 0], Curl: [.25, .6, 0] }) },
  ] },
};

/** (task MR1) hands laid on something while a motion plays (kit/motion-layers.ts layHand), in the frame of the bone they are laid
 *  on (body frame: the person faces -z, their left is -x): the left palm flat on her breastbone, the fingers toward the other
 *  shoulder; the right held low and open behind her hip toward the one she stands before. `from`, `to`: s into the motion the hand
 *  sets out and is there; `off`: s it takes to let go when the motion ends */
export type LaidHand = HandHold & { from: number; to: number; off: number };
/** (task MF2, R7) motions that begin as a step lands: a foot caught on its way down goes on to the ground and lies flat (it was held as it was caught, toe down, a little off the paving) */
export const PEOPLE_PLANTS: readonly Motion[] = ['stand', 'mine'];
export const PEOPLE_HANDS: Partial<Record<Motion, Partial<Record<'L' | 'R', LaidHand>>>> = {
  mine: {
    L: { on: 'Chest', at: [.0, .06, -.15], fingers: [.9, .42, .06], palm: [0, 0, 1], elbow: [-.75, -.65, -.05], from: .05, to: .6, off: 1.3 },
    R: { on: 'Chest', at: [.32, -.2, -.12], fingers: [.5, -.62, -.35], palm: [-.1, -.2, 1], elbow: [.5, -.3, .8], from: 0, to: .8, off: .9 },
  },
  // (task MF2) the same low open hand as she steps before him: it comes back toward him as she lands
  stand: { R: { on: 'Chest', at: [.32, -.2, -.12], fingers: [.5, -.62, -.35], palm: [-.1, -.2, 1], elbow: [.5, -.3, .8], from: .45, to: 1.25, off: .9 } },
  // (task MF2) the fingers laid over the mouth, the palm toward the face (the baker's: her head bone lies a little behind her face)
  hush: { R: { on: 'Head', at: [.02, .055, -.15], fingers: [-.86, .5, .08], palm: [0, .05, 1], elbow: [.55, -.8, -.1], from: .15, to: 1.0, off: 1.2 } },
};

/** the cloth's sway per bone: back from the walk (rad per m/s), a breath of wind (rad, at `rate`), lifted by a turn,
 *  and the spring that carries it (stiffness, damping) */
export const PEOPLE_CLOTH: Record<string, { walk: number; wind: number; rate: number; turn: number; stiff: number; damp: number }> = {
  default: { walk: .25, wind: .03, rate: .9, turn: .04, stiff: 38, damp: 8 },
  CapeB1: { walk: .14, wind: .02, rate: .8, turn: .03, stiff: 45, damp: 9 },
  CapeB2: { walk: .22, wind: .05, rate: 1.1, turn: .05, stiff: 32, damp: 7 },
  PanelF: { walk: .16, wind: .025, rate: 1.3, turn: .02, stiff: 40, damp: 8 },
  BeardB: { walk: .1, wind: .03, rate: 1.0, turn: .02, stiff: 50, damp: 9 },
  Sash1: { walk: .2, wind: .04, rate: 1.2, turn: .04, stiff: 36, damp: 8 },
  Sash2: { walk: .24, wind: .05, rate: 1.4, turn: .05, stiff: 30, damp: 7 },
};

/** Mira under the Warden (painted-life.ts): how long her look to Zip holds on her second answer (s) */
export const MIRA_ACT = { lookSecs: 2.2, turn: .3 };
/** (task MV3) `?mine=meshy`: her second answer acted on the motion made from words (MineShield), in place of the held dome, the
 *  walk out and the reach. The clip turns its head about 60 degrees left of its body and steps that way, so her body is turned
 *  `turn` rad off him (toward Zip and the crowd): the head and the two steps then go to him and the right arm back over the
 *  crowd. `look` s on Zip first (until the clip's own head turns); `rate` how fast the body turns there (per s) */
export const MIRA_SHIELD = { turn: -1.04, look: 1.3, rate: 3 };
/** (task AN2) Meshy's clips in the real people's acting: emptied (the colour gone), a slow turn round on the spot, held
 *  where it ends (the Depressed turn, slowed); Mira's greeting, a wave and then open hands as she speaks */
export const PEOPLE_MESHY = {
  emptied: { clip: 'SadTurn', opts: { speed: .55, blend: .8, hold: true } },
  // (task AN3) the wave is a recorded performer's (CMU 141_16: the hand up, a few waves, down), not the Meshy WaveBig
  greet: { clip: 'WaveHello', opts: { speed: .95, blend: .3, then: 'TalkHands', thenOpts: { speed: .85, blend: .45 } } },
};
/** (her body turns this part of the way to Zip for the look; the head the rest) */

/** (task AN1) how each of them stands when nothing is asked of them (kit/motion-layers.ts createLifeLayer): a breath
 *  (per s, the chest's lift in rad), a slow shift of weight from leg to leg (s for the whole, m the hips travel, rad
 *  their roll), and a stance held over the clip (rad per bone, as the acting writes them). Mira stands up, light, the
 *  weight moving often; the old man stoops a little, breathes slower, his elbows soft and his weight shifts seldom. */
export const PEOPLE_LIFE: Record<'mira' | 'elder', LifeNumbers> = {
  mira: { breath: { rate: .26, amp: .028 }, shift: { secs: 8.5, travel: .024, roll: .04 }, side: 1,
    stance: { Head: [.03, 0, .05], Chest: [.02, 0, 0], UpperArmL: [.03, 0, .02], LowerArmL: [.16, 0, 0], UpperArmR: [.06, 0, -.03], LowerArmR: [.22, 0, 0] } },
  elder: { breath: { rate: .21, amp: .024 }, shift: { secs: 12, travel: .015, roll: .025 }, side: -1,
    stance: { Spine: [-.07, 0, 0], Chest: [-.06, 0, 0], Neck: [.06, 0, 0], Head: [.03, 0, -.04], UpperArmL: [.05, 0, .03], LowerArmL: [.24, 0, 0], UpperArmR: [.05, 0, -.03], LowerArmR: [.28, 0, 0] } },
};
/** (task PM2) the townspeople: each one's breath, weight shift and stance drawn from these ranges by their seed (as
 *  TOWNSFOLK_LIFE in townsfolk-rig.ts): some stand up, some stoop, elbows soft or straight, the head tipped */
export const TOWN_LIFE = { rate: [.2, .3], amp: [.018, .03], secs: [7, 13], travel: [.012, .026], roll: [.02, .045], elbow: [.08, .28], tilt: [-.05, .05], stoop: [-.07, .02], chest: [-.03, .04] };
export function townLife(rnd: () => number): LifeNumbers {
  const L = TOWN_LIFE, pick = (r: number[]) => r[0] + rnd() * (r[1] - r[0]), elbow = pick(L.elbow);
  return { breath: { rate: pick(L.rate), amp: pick(L.amp) }, shift: { secs: pick(L.secs), travel: pick(L.travel), roll: pick(L.roll) }, side: rnd() < .5 ? 1 : -1, phase: rnd(),
    stance: { Spine: [pick(L.stoop), 0, 0], Chest: [pick(L.chest), 0, 0], Head: [0, 0, pick(L.tilt)], LowerArmL: [elbow * (.7 + rnd() * .6), 0, 0], LowerArmR: [elbow * (.7 + rnd() * .6), 0, 0] } };
}
/** their eyes and head (kit/motion-layers.ts createGaze): the eyes' reach is the face rig's (PEOPLE_FACE eyeYaw, eyePitch) */
export const PEOPLE_GAZE: GazeNumbers = { ...GAZE, eyes: [.34, .2], glance: [.6, .13], glanceEvery: [1.8, 4.6], headRate: 6 };

/** (task AN1) motions acted on a captured clip (people/body-motion.ts, the acting file): the clip and how it plays,
 *  and how much of the motion's coded pose is still laid over it (0 … 1) */
export const PEOPLE_CLIP_MOTIONS: Partial<Record<Motion, { clip: string; opts?: PlayOpts; pose?: number }>> = {
  // Mira's dome: a thing spoken into being: the hands gather (SpellEnter) and stay up holding it (SpellIdle), the dome's
  // own open palms laid at half over them
  dome: { clip: 'SpellEnter', opts: { speed: 1.1, blend: .3, then: 'SpellIdle', thenOpts: { loop: true, speed: .8 } }, pose: .5 },
  // (task MF2, R15) her offer at the rim is the coded pose alone (AN5 had the recorded reach, ReachOut, here): the reach goes forward with the right hand, and she is seen from behind, so her own body hid it
  // (task MV3) the motion made from words (Meshy text-to-motion, meshy-story.json), whole, at its own pace, held at its end
  shield: { clip: 'MineShield', opts: { blend: .6, hold: true, travel: true } },
};

/** (task AN4) a shrug's shoulders: our 17 bones have no collarbones, so a captured shrug kept the arms' turn and lost the
 *  shoulders' lift. While one of these clips plays, the upper arms' joints are raised `lift` m (their parent's space) over
 *  its window (s into the clip, as acted), eased up and down */
export const PEOPLE_SHRUG = { lift: .045, clips: { Shrug: [.3, 1.7], ShrugOpen: [.2, 1.5], ShrugSmall: [.2, 1.6] } as Record<string, [number, number]> };
