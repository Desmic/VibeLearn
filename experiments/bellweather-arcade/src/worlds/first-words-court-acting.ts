import type { Performance } from '../kit/acting';
import type { PersonSound } from '../kit/soundscape';
import type { Piece } from '../people/repertoire';

// The court's morning as acting (task SC1; docs/DIRECTING.md 1-3, docs/OPENING-STORYBOARD.md boards 4 and 7, paintings 39
// and 40). Five small scenes people play whether or not anyone watches, each a few seconds round, played by
// kit/acting.ts over the shared clips: nobody names a feeling, nobody speaks to Zip. When the player slows near one
// of them the film comes in on them (kit/close-in.ts) and the court narrows to their sound (kit/soundscape.ts person).
//
// Pose turns are radians added to a bone over what the clips do (x+ tips a bone forward-up: an arm raised forward,
// the head looking up, the spine leaning back; y+ turns it to the person's left; z+ rolls it toward their left).
// `look` names where the eyes and head go (LOOKS below, or another actor's id: their face). `cue` is what Zip's
// patterns answer with while the film is on them (zip-v3-feelings.ts names). Feelings are kit/face-rig.ts names, or
// ACTING_FEELINGS below.

/** the face's own held shapes these scenes need (added to kit/face-rig.ts FEELINGS) */
export const ACTING_FEELINGS = {
  /** a look far off: lids a little down, the mouth at rest, brows soft */
  far: { blink: .32, browSad: .25 },
  /** (task MR1) before the Warden, on the court's own faces (the sculpts smile at rest): the mouth's corners down through all of it.
   *  Seeing him; the words gone from him; emptied, no ease in it */
  graveSee: { smile: -.75, browUp: .5, browSad: .5, blink: -.1 },
  graveLost: { smile: -.8, browSad: .75, blink: .15 },
  /** the baker's sculpt smiles widest, and she stands behind Mira in her line. (task MF2: smile was -1.7, which tore the corners of her mouth open into two black holes;
   *  her hand is over it now, worlds/first-words-run.ts crowd) */
  graveHer: { smile: -.7, browUp: .35, browSad: .9, blink: .05 },   // (task MF2)
  graveStill: { smile: -.6, browSad: .2, blink: .4 },
  /** about to speak: the mouth parts, the brows lift */
  about: { open: .32, browUp: .45 },
  /** lit up, telling it */
  lit: { smile: .8, browUp: .7, open: .35 },
  /** all question */
  asking: { browUp: 1, open: .22, smile: .2 },
  /** a small laugh, late */
  laugh: { smile: 1, open: .4, blink: .45 },
  /** looking down at their own hands */
  inward: { blink: .4, browSad: .35 },
  // (task SN1) not one round smile on everyone: each face has its own rest and its own laugh
  /** at work, alone with it: the mouth flat, a little heavy at the brow */
  plain: { smile: -.45, browSad: .2, blink: .22 },
  /** a breath held: lips pressed, the eyes wide, the brows up */
  pressed: { smile: -.55, browUp: .6, blink: -.25 },
  /** the friend's own rest: a small closed mouth */
  quiet: { smile: -.25, blink: .3 },
  /** a laugh to oneself: the eyes go, the mouth only half */
  chuckle: { smile: .6, open: .12, blink: .62 },
  /** the child: everything open */
  beam: { smile: 1, open: .62, browUp: .55, blink: .2 },
  /** the old woman's laugh: soft, the eyes closing */
  softLaugh: { smile: .7, open: .16, blink: .6, browSad: .15 },
  /** the old woman at rest: fond */
  fond: { smile: .35, blink: .36, browSad: .12 },
  /** the rider, gone quiet: the mouth set */
  set: { smile: -.3, browUp: .15, blink: .1 },
};

export interface CourtActor {
  id: string;
  /** the town's seed (first-words-pursuits.ts PURSUIT_FOLK dresses it) */
  seed: number;
  at: [number, number];
  /** which way they face (radians: 0 faces -z, north) */
  face: number;
  /** the body's size (a child is small) */
  scale?: number;
  perf: Performance;
  /** their own sound when the film comes in (kit/soundscape.ts person); `notes`: midi, a hummed tune */
  sound: { kind: PersonSound; notes?: number[]; every?: number };
  /** a thing in their hands (built in court-scene.ts): glass flowers */
  holds?: 'glass-lily';
  /** glass flowers set in a row at their feet */
  bed?: { at: [number, number]; n: number };
  /** (task SN1) their face when their scene names none (not the kit's round smile) */
  rest?: string;
  /** (task SN1) played in step with another actor (their performances start together and stay together) */
  follows?: string;
  /** (task SN1) the close shot staged for the contact: the lens moved `side` m to one side of the line from their face
   *  to Zip (+: to Zip's right as he faces them), `lift` m up, and aimed `mix` of the way from their eyes to `aim` (a look
   *  name: their hands, the flowers, the sleeve, another actor) */
  lens?: { side: number; lift?: number; aim?: string; mix?: number };
  /** (task SN1) empty places for a recorded breath or laugh (none recorded yet): `at` s into their performance, `secs`
   *  long; the court's sound leaves room there. Listed for the voice session in TASK-SN1-NOTES.md */
  slots?: { id: string; at: number; secs: number; kind: 'breath' | 'laugh' | 'sigh' }[];
  /** (task AN1) captured clips under the performance (people/body-motion.ts, the shared library): each starts when the
   *  performance passes `at` s, on the turns of the loop where (turn % every) === on (default every turn); `opts` as
   *  PlayOpts (loop, hold, speed, then, thenOpts); `stop` instead goes back to the standing clip */
  clips?: { at: number; clip?: string; stop?: boolean; opts?: Record<string, unknown>; every?: number; on?: number }[];
  /** (task AN1) how much of the performance's own turns is laid over the clips (1: all; less where a clip carries it) */
  clipPose?: number;
  /** (task AN2) one who sits (people/body-motion.ts carry; court-scene.ts): `at` is the seat (on the bench, the rim), its
   *  height found from the place itself; `start` standing a step in front of it or seated on it; each time Zip comes
   *  within `near` m (after being `far` m away) they change: the one standing sits down, the one sitting gets up */
  sit?: { start: 'standing' | 'seated'; near?: number; far?: number;
    /** (task PM3) how they sit down (COURT_SIT.down if none) and what they do seated, in turn (COURT_SIT.idle if none):
     *  a clip held for `secs` (a clip once through: secs 0), then the next */
    down?: string; idles?: { clip: string; secs: number; pace?: number }[] };
}

/** (task AN2) sitting: the clips (meshy-sit.json) and their pace, the hip joint's height over the seat (m, a share of the
 *  body's size), and how long after a change before the next may come */
export const COURT_SIT = { down: 'StandToSit', idle: 'ChairSit', up: 'SitToStand', downPace: .9, idlePace: .7, upPace: .95,
  clear: .09, near: 2.8, far: 5, rest: 6,
  /** (task PM3) each seated clip's hips over the feet, as a share of standing (the baked files: standing .748); the body is
   *  raised onto the seat by this (ChairSit's .444 before) */
  seatedHips: { ChairSit: .444 / .748, ChairSitF: .52 / .748, SitAnswer: .54 / .748, SitClap: .451 / .748, StandToSit: .444 / .748, LookBackSit: .421 / .748,
    // (task AN3) the recorded sitters (cmu-story.json; their stools were lower than our bench, the body is raised to it)
    StoolChin: .33 / .74, StoolAnkleChin: .383 / .74, StoolLean: .439 / .74, ChairIdle: .497 / .74,
    // (task AN4) meshy-life.json
    Doze: .427 / .748, SitLeanBack: .451 / .748, ClapSit: .453 / .748,
    // (task AN5) mixamo-story.json (the Mixamo performer's standing hips .74)
    StandToSitM: .42 / .74, SitToStandM: .42 / .74, SitTalkM: .45 / .74 } as Record<string, number>,
  /** (task AN4) a thing made within `clapNear` m of one sitting: they stand, clap and sit again (ClapSit), at most every `clapRest` s */
  clap: 'ClapSit', clapNear: 7, clapRest: 20,
  /** (AN4 second pass) one dozing wakes with a start when Zip comes within `near` m; eyes on him for `look` s */
  doze: { clip: 'Doze', near: 4.2, start: 'Startle', startPace: 1.15, blend: .3, look: 3.2 },
  /** (task AN4) what they do seated is drawn at random (never the same twice running), each held its time x this range */
  secsVary: [.75, 1.3] as [number, number] };

/** where the eyes go (world metres): the lake is the sky-sea past the outlook (the north, beyond the rail), low */
export const LOOKS: Record<string, [number, number, number]> = {
  lake: [6, 1.4, -40],
  wall: [30, 6, -24],
  sky: [4, 30, -30],
};

// one gesture key a little shorter to write
const P = (o: Record<string, [number, number, number]>) => o;

export const COURT_ACTORS: CourtActor[] = [
  // Board 4: the man with the glass flowers. He sets them in a row by the water; one hand stays in the air too long, and
  // he is looking at the lake, not at the flowers. Then the hand comes back, slowly.
  { id: 'glass', seed: 111, at: [-3.9, 4.25], face: -1.6, holds: 'glass-lily', bed: { at: [-3.35, 4.3], n: 5 },
    sound: { kind: 'work', every: 2.9 }, rest: 'plain',
    lens: { side: 2.6, lift: .6, aim: 'flowers', mix: .55 },
    slots: [{ id: 'glass-breath-out', at: 8.2, secs: 1.4, kind: 'breath' }],
    // (task AN1) the body on a captured kneel and fix (5.2 s, played over 8.4 s: down, the work, up as he straightens),
    // the authored turns laid lighter over it (the hand left in the air, the look to the lake)
    // (task AN3) and on the other turns a recorded old man's tending, bent over the bed from the hips (CMU 80_09, 7.6 s over 10.9 s)
    // (task ST1) he kneels to them every time, his back long (minus bends forward here: the captured kneel folds him, these lift him again) and his head up: a person who loves this work, never one bent by it
    clips: [{ at: 0, clip: 'KneelFix', opts: { speed: .56 } }], clipPose: .4,
    // (task ST1) he is found on his feet, tall, with the next flower in his hand, and stands a good while between two
    perf: { secs: 17, vary: .12, gap: [0, 1.2], from: 8.8, keys: [   // (was 11 s, down again as soon as he was up)
      { at: 0, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [.55, 0, -.12], LowerArmR: [.9, 0, 0], Head: [-.16, 0, 0] }), look: 'flowers', feel: null, cue: 'curiosity', sound: .7 },
      { at: 1.7, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [1.05, 0, -.18], LowerArmR: [.25, 0, 0], Head: [-.1, 0, 0] }) /* (task ST1) */, look: 'flowers', sound: 1 },
      // set down; the hand does not come back
      { at: 2.6, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [1.0, 0, -.18], LowerArmR: [.3, 0, 0], Head: [.1, .55, 0] }) /* (task ST1) */, look: 'lake', cue: 'sorrow', idle: .25, sound: .15 },
      { at: 6.2, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [.98, 0, -.18], LowerArmR: [.32, 0, 0], Head: [.12, .6, 0] }) /* (task ST1) */, feel: 'far' },
      // the hand comes back to him, slowly; he straightens and looks at what he made
      { at: 8.4, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [.35, 0, -.08], LowerArmR: [1.25, 0, 0], Head: [-.28, .1, 0] }), look: 'flowers', cue: 'calm', idle: 1, sound: .5 },
      { at: 11, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [.55, 0, -.12], LowerArmR: [.9, 0, 0], Head: [-.05, .2, 0] }), look: 'lake', feel: 'eased' },   // (task ST1) up, the next one in his hand, and the water to look at
      { at: 17, pose: P({ Spine: [.6, 0, 0], Chest: [.35, 0, 0], UpperArmR: [.55, 0, -.12], LowerArmR: [.9, 0, 0], Head: [-.16, 0, 0] }), feel: null },
    ] } },

  // Two friends by the bench. One draws breath to say something and holds it, and does not say it; the other, looking at
  // their own hands, laughs a beat later (at that, or at nothing said); then the first lets the breath go and smiles late,
  // smaller. (task SN1: played in step, so the hold and the laugh never land together)
  { id: 'friendA', seed: 112, at: [-4.75, 6.95], face: -1.15, sound: { kind: 'breath', every: 3.4 }, rest: 'quiet',
    lens: { side: -1.3, lift: .25, aim: 'friendB', mix: .5 },
    // (task AN2) listening while the breath is held; after the late smile, a nod on one turn and a small shrug on the next
    clips: [{ at: 0, clip: 'Listen', opts: { speed: .75, blend: .5, loop: true } }, { at: 4.3, stop: true }, { at: 7.4, clip: 'Agree', opts: { speed: .8, blend: .45 }, every: 2, on: 0 }, { at: 7.4, clip: 'Shrug', opts: { speed: .75, blend: .45 }, every: 2, on: 1 }], clipPose: .85,
    slots: [{ id: 'friendA-held-breath', at: 1.2, secs: 3.0, kind: 'breath' }, { id: 'friendA-late-laugh', at: 5.6, secs: 1.2, kind: 'laugh' }],
    perf: { secs: 9, vary: 0, gap: [0, 0], keys: [
      { at: 0, pose: P({}), look: 'friendB', feel: null, cue: 'calm', sound: .4 },
      // breath in to speak: chest up, shoulders lift, the head comes up, a hand starts to rise
      { at: 1.2, pose: P({ Chest: [.12, 0, 0], Head: [.14, 0, 0], UpperArmL: [.12, 0, 0], UpperArmR: [.16, 0, -.18], LowerArmR: [.7, 0, 0] }), feel: 'about', cue: 'doubt', sound: 1 },
      // and holds it: quite still, lips pressed
      { at: 1.6, pose: P({ Chest: [.13, 0, 0], Head: [.15, 0, 0], UpperArmL: [.13, 0, 0], UpperArmR: [.17, 0, -.18], LowerArmR: [.72, 0, 0] }), feel: 'pressed', sound: 0 },
      { at: 4.0, pose: P({ Chest: [.13, 0, 0], Head: [.16, .04, 0], UpperArmL: [.13, 0, 0], UpperArmR: [.17, 0, -.18], LowerArmR: [.72, 0, 0] }) },
      // and lets it go: the breath out, the head down, the hand back
      { at: 4.4, pose: P({ Spine: [-.08, 0, 0], Chest: [-.06, 0, 0], Head: [-.3, -.2, 0] }), look: 'ground', feel: 'inward', sound: .6, cue: 'sorrow' },
      // the late smile, smaller than the other's
      { at: 5.6, pose: P({ Spine: [-.04, 0, 0], Chest: [.04, 0, 0], Head: [-.05, .1, 0], UpperArmR: [.2, 0, -.15], LowerArmR: [.8, 0, 0] }), look: 'friendB', feel: 'chuckle', cue: 'joy', sound: .5 },
      { at: 7.4, pose: P({}), feel: null, cue: 'calm', sound: .4 },
      { at: 9, pose: P({}) },
    ] } },
  { id: 'friendB', seed: 113, at: [-3.85, 7.3], face: -2.1, sound: { kind: 'hum', notes: [57, 60, 62, 60, 57, 55], every: 3.2 }, rest: 'inward', follows: 'friendA',
    lens: { side: -1.3, lift: .25, aim: 'friendA', mix: .5 },
    // (task AN2) after the laugh, telling the friend something, the right hand (TalkRight), then back to the hands
    // (task AN4) and on the other turns a hand on the hip as they tell it (Meshy TalkHip)
    clips: [{ at: 3.6, clip: 'TalkRight', opts: { speed: .8, blend: .5 }, every: 2, on: 0 }, { at: 3.6, clip: 'TalkHip', opts: { speed: .85, blend: .5 }, every: 2, on: 1 }, { at: 7.2, stop: true }], clipPose: .7,
    slots: [{ id: 'friendB-laugh', at: 2.6, secs: 1.6, kind: 'laugh' }],
    perf: { secs: 9, vary: 0, gap: [0, 0], keys: [
      // their own hands: both forearms up in front, the head down to them
      { at: 0, pose: P({ UpperArmL: [.35, 0, .15], LowerArmL: [1.15, 0, 0], UpperArmR: [.35, 0, -.15], LowerArmR: [1.15, 0, 0], Head: [-.45, 0, 0], Spine: [-.06, 0, 0] }), look: 'hands', feel: 'inward', cue: 'calm', sound: .6 },
      // the friend's breath drawn: the head lifts a little, not yet looking
      { at: 1.8, pose: P({ UpperArmL: [.38, 0, .16], LowerArmL: [1.2, 0, 0], UpperArmR: [.34, 0, -.16], LowerArmR: [1.1, 0, 0], Head: [-.3, .15, 0], Spine: [-.06, 0, 0] }), sound: .3 },
      // a beat later, the laugh, from somewhere inside; the head comes up to the friend
      { at: 2.6, pose: P({ UpperArmL: [.3, 0, .1], LowerArmL: [1.0, 0, 0], UpperArmR: [.3, 0, -.1], LowerArmR: [1.0, 0, 0], Head: [.08, -.1, 0], Chest: [.1, 0, 0] }), look: 'friendA', feel: 'laugh', cue: 'joy', sound: .7 },
      { at: 2.9, pose: P({ UpperArmL: [.3, 0, .1], LowerArmL: [1.0, 0, 0], UpperArmR: [.3, 0, -.1], LowerArmR: [1.0, 0, 0], Head: [-.06, -.1, 0], Chest: [-.05, 0, 0] }) },
      { at: 3.2, pose: P({ UpperArmL: [.3, 0, .1], LowerArmL: [1.0, 0, 0], UpperArmR: [.3, 0, -.1], LowerArmR: [1.0, 0, 0], Head: [.06, -.1, 0], Chest: [.08, 0, 0] }) },
      { at: 3.5, pose: P({ UpperArmL: [.3, 0, .1], LowerArmL: [1.0, 0, 0], UpperArmR: [.3, 0, -.1], LowerArmR: [1.0, 0, 0], Head: [-.04, -.1, 0], Chest: [-.03, 0, 0] }) },
      // then back to the hands, still smiling at them
      { at: 5.0, pose: P({ UpperArmL: [.35, 0, .15], LowerArmL: [1.15, 0, 0], UpperArmR: [.35, 0, -.15], LowerArmR: [1.15, 0, 0], Head: [-.45, 0, 0], Spine: [-.06, 0, 0] }), look: 'hands', feel: 'chuckle', cue: 'calm' },
      { at: 7.2, pose: P({ UpperArmL: [.35, 0, .15], LowerArmL: [1.15, 0, 0], UpperArmR: [.35, 0, -.15], LowerArmR: [1.15, 0, 0], Head: [-.45, 0, 0], Spine: [-.06, 0, 0] }), feel: 'inward' },
      { at: 9, pose: P({ UpperArmL: [.35, 0, .15], LowerArmL: [1.15, 0, 0], UpperArmR: [.35, 0, -.15], LowerArmR: [1.15, 0, 0], Head: [-.45, 0, 0], Spine: [-.06, 0, 0] }) },
    ] } },

  // Back from the wall of water: lit up, telling it with both arms to whoever will listen; then, in the middle of it, quite
  // still, looking back the way they came.
  { id: 'rider', seed: 114, at: [3.35, 4.0], face: 2.35, sound: { kind: 'breath', every: 2.4 }, rest: 'set',
    lens: { side: -1.6, lift: .25, aim: 'child', mix: .5 },
    // (task AN2) the telling on a captured talk with both hands (Meshy), the authored wave and fall laid at half over it;
    // the still middle on nothing; then telling again, a chat, on the other turns
    // (task AN4) the telling changes manner from turn to turn: both hands, then with passion (Meshy TalkPassion), then
    // both hands slower; the chat after the still middle on two turns of three
    clips: [{ at: 0, clip: 'TalkHands', opts: { speed: .9, blend: .4 }, every: 3, on: 0 }, { at: 0, clip: 'TalkPassion', opts: { speed: 1, blend: .5, from: .05 }, every: 3, on: 1 },
      { at: 0, clip: 'TalkHands', opts: { speed: .78, blend: .5 }, every: 3, on: 2 }, { at: 5.6, stop: true },
      { at: 10.8, clip: 'Chat', opts: { speed: .85, blend: .5 }, every: 3, on: 0 }, { at: 10.8, clip: 'TalkHip', opts: { speed: .9, blend: .5 }, every: 3, on: 1 }], clipPose: .55,
    slots: [{ id: 'rider-breath-telling', at: .8, secs: 1.0, kind: 'breath' }],
    perf: { secs: 12, vary: 0, gap: [0, 0], keys: [
      { at: 0, pose: P({ UpperArmL: [.9, 0, .55], LowerArmL: [.5, 0, 0], UpperArmR: [.9, 0, -.55], LowerArmR: [.5, 0, 0], Chest: [.06, 0, 0], Head: [.12, 0, 0] }), look: 'child', feel: 'lit', cue: 'joy', sound: 1 },
      // the wave: both arms up and over
      { at: .9, pose: P({ UpperArmL: [2.3, 0, .35], LowerArmL: [.4, 0, 0], UpperArmR: [2.2, 0, -.3], LowerArmR: [.3, 0, 0], Chest: [.14, 0, 0], Head: [.3, 0, 0] }), look: 'sky' },
      { at: 1.9, pose: P({ UpperArmL: [1.2, 0, 1.1], LowerArmL: [.2, 0, 0], UpperArmR: [1.3, 0, -1.0], LowerArmR: [.2, 0, 0], Spine: [-.12, 0, 0], Chest: [-.04, .2, 0], Head: [0, .15, 0] }), look: 'woman' },
      // it came down like this
      { at: 2.8, pose: P({ UpperArmL: [.4, 0, .9], LowerArmL: [.1, 0, 0], UpperArmR: [.5, 0, -.9], LowerArmR: [.1, 0, 0], Spine: [-.22, 0, 0], Chest: [-.08, -.15, 0], Head: [-.1, -.1, 0] }), look: 'child' },
      { at: 3.6, pose: P({ UpperArmL: [1.0, 0, .3], LowerArmL: [1.2, 0, 0], UpperArmR: [1.0, 0, -.3], LowerArmR: [1.2, 0, 0], Chest: [.1, 0, 0], Head: [.18, 0, 0] }), sound: .8 },
      // and in the middle of it: quite still, the arms come down, the eyes go back to the wall of water
      { at: 5.6, pose: P({ UpperArmL: [.15, 0, .05], LowerArmL: [.25, 0, 0], UpperArmR: [.15, 0, -.05], LowerArmR: [.25, 0, 0], Chest: [0, -.35, 0], Head: [.08, -.5, 0] }), look: 'wall', feel: 'set', cue: 'curiosity', idle: .2, sound: .15 },
      { at: 9.6, pose: P({ UpperArmL: [.12, 0, .05], LowerArmL: [.2, 0, 0], UpperArmR: [.12, 0, -.05], LowerArmR: [.2, 0, 0], Chest: [0, -.38, 0], Head: [.1, -.55, 0] }) },
      { at: 10.8, pose: P({ UpperArmL: [.6, 0, .35], LowerArmL: [.6, 0, 0], UpperArmR: [.6, 0, -.35], LowerArmR: [.6, 0, 0], Chest: [.04, 0, 0], Head: [.08, 0, 0] }), look: 'child', feel: 'lit', cue: 'joy', idle: 1, sound: .9 },
      { at: 12, pose: P({ UpperArmL: [.9, 0, .55], LowerArmL: [.5, 0, 0], UpperArmR: [.9, 0, -.55], LowerArmR: [.5, 0, 0], Chest: [.06, 0, 0], Head: [.12, 0, 0] }) },
    ] } },

  // (task AN2) Two on the bench under the breath wall, back to it, looking out over the court: one stands by it and sits
  // down as Zip passes; the other sits and gets up when he does (and the next time the other way round)
  { id: 'benchA', seed: 117, at: [-5.15, 8.12], face: 0, sound: { kind: 'breath', every: 3.8 }, rest: 'plain', sit: { start: 'standing', down: 'LookBackSit', idles: [{ clip: 'ChairSitF', secs: 14 }, { clip: 'SitClap', secs: 0 }, { clip: 'Doze', secs: 21, pace: .85 }, { clip: 'ChairSit', secs: 9, pace: .8 }, { clip: 'SitAnswer', secs: 9.6, pace: .9 }] },   // (task ST1, G-OLDNUMBERS-2) SitAnswer (a tall stool's clip) here, not at benchB: on this bench it suits only the shorter body   // (task AN4) she nods off (Doze) and wakes when Zip comes near
    perf: { secs: 10, vary: .1, gap: [0, 1], keys: [
      { at: 0, pose: P({}), look: 'lake', feel: null, cue: 'calm', sound: .3 },
      { at: 6, pose: P({}), look: 'benchB' },
      { at: 10, pose: P({}) },
    ] } },
  { id: 'benchB', seed: 118, at: [-4.0, 8.12], face: 0, sound: { kind: 'hum', notes: [60, 62, 64, 62], every: 3.4 }, rest: 'quiet', sit: { start: 'seated', idles: [{ clip: 'StoolAnkleChin', secs: 11, pace: .8 }, { clip: 'SitClap', secs: 0 }, { clip: 'StoolChin', secs: 9, pace: .8 }, { clip: 'ChairSit', secs: 5 }, { clip: 'SitLeanBack', secs: 0, pace: .8 }, { clip: 'SitLeanBack', secs: 9, pace: .7 }] },   // (task AN4) hands behind the head, leaning back (SitLeanBack)   // (task AN3) chin in hand, an ankle up on the knee: recorded (CMU 14_30, 13_04)
    perf: { secs: 12, vary: .1, gap: [0, 1], keys: [
      { at: 0, pose: P({}), look: 'sky', feel: null, cue: 'calm', sound: .3 },
      { at: 5, pose: P({}), look: 'lake' },
      { at: 12, pose: P({}) },
    ] } },

  // A child listening to it: all question, the whole body. Pulls at the old woman's sleeve, bounces, tilts; laughs first.
  // (task GL1, Astra's AV3 pair040: her feet and the woman's hem met the channel's water) both moved .44 m off the channel,
  // keeping their places to each other: the child was .36 m from its middle line (in the water), now .8; the woman .47, now .91
  { id: 'child', seed: 115, at: [2.48, 4.34], face: -.75, scale: .64, sound: { kind: 'hum', notes: [72, 74, 76, 79, 76], every: 2.2 }, rest: 'asking', follows: 'rider',
    // (task AN4) on every other turn, waiting for the next telling, they cannot keep still: hopping on the spot (ExcitedWalk)
    clips: [{ at: 9.2, clip: 'ExcitedWalk', opts: { speed: 1.1, blend: .45, from: .1 }, every: 2, on: 1 }, { at: 11.9, stop: true, every: 2, on: 1 }],
    lens: { side: -1.6, lift: .25, aim: 'woman', mix: .45 },
    slots: [{ id: 'child-laugh-first', at: 3.8, secs: 1.1, kind: 'laugh' }],
    perf: { secs: 12, vary: 0, gap: [0, 0], keys: [
      { at: 0, pose: P({ Head: [.35, 0, .2], Chest: [.08, 0, 0] }), hips: [0, 0, 0], look: 'rider', feel: 'asking', cue: 'curiosity', sound: .6 },
      { at: .5, pose: P({ Head: [.4, 0, -.15], Chest: [.1, 0, 0], UpperArmL: [.4, 0, .2] }), hips: [0, .045, 0] },
      { at: .9, pose: P({ Head: [.35, 0, .25], Chest: [.06, 0, 0] }), hips: [0, 0, 0] },
      { at: 1.9, pose: P({ Head: [.5, .1, .1], Chest: [.14, 0, 0], UpperArmR: [.5, 0, 0], LowerArmR: [.6, 0, 0], UpperArmL: [.3, 0, .2] }), hips: [0, .03, 0], look: 'sky', sound: 1 },
      { at: 2.8, pose: P({ Head: [.2, 0, .3], Chest: [.04, 0, 0], UpperArmL: [.5, 0, .5], LowerArmL: [.2, 0, 0] }), hips: [0, 0, 0], look: 'rider' },
      // laughs first, with all of it
      { at: 3.8, pose: P({ Head: [.25, 0, 0], Chest: [.2, 0, 0], Spine: [.1, 0, 0], UpperArmL: [.9, 0, .4], UpperArmR: [.9, 0, -.4], LowerArmL: [.8, 0, 0], LowerArmR: [.8, 0, 0] }), hips: [0, .06, 0], feel: 'beam', cue: 'joy' },
      { at: 4.15, pose: P({ Head: [.1, 0, 0], Chest: [-.05, 0, 0], Spine: [-.1, 0, 0], UpperArmL: [.6, 0, .3], UpperArmR: [.6, 0, -.3], LowerArmL: [.9, 0, 0], LowerArmR: [.9, 0, 0] }), hips: [0, 0, 0] },
      { at: 4.5, pose: P({ Head: [.25, 0, 0], Chest: [.15, 0, 0], Spine: [.06, 0, 0], UpperArmL: [.8, 0, .35], UpperArmR: [.8, 0, -.35], LowerArmL: [.8, 0, 0], LowerArmR: [.8, 0, 0] }), hips: [0, .05, 0] },
      // then the sleeve: she is on the child's left; the left hand takes her sleeve and pulls, the face up at her, asking
      { at: 6.0, pose: P({ Head: [.45, .55, -.12], Chest: [0, .45, 0], UpperArmL: [.85, 0, .42], LowerArmL: [.3, 0, 0] }), hips: [0, 0, 0], look: 'woman', feel: 'asking', cue: 'curiosity' },
      { at: 6.4, pose: P({ Head: [.45, .55, -.12], Chest: [-.06, .5, 0], UpperArmL: [.7, 0, .38], LowerArmL: [.65, 0, 0] }), hips: [0, -.02, 0] },
      { at: 6.8, pose: P({ Head: [.45, .55, -.12], Chest: [0, .45, 0], UpperArmL: [.85, 0, .42], LowerArmL: [.3, 0, 0] }), hips: [0, 0, 0] },
      { at: 7.2, pose: P({ Head: [.45, .55, -.12], Chest: [-.06, .5, 0], UpperArmL: [.7, 0, .38], LowerArmL: [.65, 0, 0] }), hips: [0, -.02, 0] },
      { at: 9.2, pose: P({ Head: [.4, -.3, -.2], Chest: [.05, -.2, 0] }), hips: [0, .03, 0], look: 'rider' },
      { at: 12, pose: P({ Head: [.35, 0, .2], Chest: [.08, 0, 0] }), hips: [0, 0, 0] },
    ] } },

  // An old woman beside them (board 7): laughs half a beat after the others, a hand to her chest, then smooths her sleeve
  // where the child pulled it.
  { id: 'woman', seed: 116, at: [2.13, 3.91] /* (GL1: was 1.85, 4.25) */, face: -1.2, sound: { kind: 'hum', notes: [55, 57, 59, 62, 59, 57], every: 3.6 }, rest: 'fond', follows: 'rider',
    lens: { side: -1.6, lift: .25, aim: 'child', mix: .5 },
    // (task AN2) she listens (a captured listening, its weight on one hip) while he tells it, and when he goes quiet she
    // nods him on (Agree); her laugh and her sleeve stay her own
    clips: [{ at: 0, clip: 'Listen', opts: { speed: .8, blend: .5, loop: true } }, { at: 4.3, stop: true }, { at: 10.6, clip: 'Agree', opts: { speed: .8, blend: .45 } }], clipPose: .8,
    slots: [{ id: 'woman-laugh-late', at: 4.4, secs: 1.4, kind: 'laugh' }],
    perf: { secs: 12, vary: 0, gap: [0, 0], keys: [
      { at: 0, pose: P({ Spine: [-.05, 0, 0], Head: [-.05, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.25, 0, -.12], LowerArmR: [.9, 0, 0] }), look: 'rider', feel: null, cue: 'calm', sound: .5 },
      { at: 4.0, pose: P({ Spine: [-.05, 0, 0], Head: [-.05, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.25, 0, -.12], LowerArmR: [.9, 0, 0] }) },
      // half a beat after everyone: the laugh, the right hand to her chest
      { at: 4.4, pose: P({ Spine: [.04, 0, 0], Chest: [.08, 0, 0], Head: [.12, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.6, 0, .5], LowerArmR: [1.75, 0, 0] }), feel: 'softLaugh', cue: 'joy', sound: 1 },
      { at: 4.75, pose: P({ Spine: [-.03, 0, 0], Chest: [-.03, 0, 0], Head: [.02, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.6, 0, .55], LowerArmR: [1.8, 0, 0] }) },
      { at: 5.1, pose: P({ Spine: [.03, 0, 0], Chest: [.06, 0, 0], Head: [.1, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.6, 0, .5], LowerArmR: [1.75, 0, 0] }) },
      { at: 6.6, pose: P({ Spine: [-.02, 0, 0], Head: [-.08, .2, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.55, 0, .5], LowerArmR: [1.7, 0, 0] }), look: 'child', feel: 'warm' },
      // and smooths her left sleeve with the right hand, twice
      { at: 7.6, pose: P({ Spine: [-.06, 0, 0], Head: [-.35, .25, 0], UpperArmL: [.45, 0, .25], LowerArmL: [1.0, 0, 0], UpperArmR: [.55, 0, .55], LowerArmR: [1.15, 0, 0] }), look: 'sleeve', cue: 'calm', sound: .6 },
      { at: 8.3, pose: P({ Spine: [-.06, 0, 0], Head: [-.35, .25, 0], UpperArmL: [.45, 0, .25], LowerArmL: [1.0, 0, 0], UpperArmR: [.45, 0, .35], LowerArmR: [1.35, 0, 0] }) },
      { at: 9.0, pose: P({ Spine: [-.06, 0, 0], Head: [-.35, .25, 0], UpperArmL: [.45, 0, .25], LowerArmL: [1.0, 0, 0], UpperArmR: [.55, 0, .55], LowerArmR: [1.15, 0, 0] }) },
      { at: 9.7, pose: P({ Spine: [-.06, 0, 0], Head: [-.35, .25, 0], UpperArmL: [.45, 0, .25], LowerArmL: [1.0, 0, 0], UpperArmR: [.45, 0, .35], LowerArmR: [1.35, 0, 0] }) },
      { at: 10.8, pose: P({ Spine: [-.05, 0, 0], Head: [-.05, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.25, 0, -.12], LowerArmR: [.9, 0, 0] }), look: 'rider', feel: null },
      { at: 12, pose: P({ Spine: [-.05, 0, 0], Head: [-.05, 0, 0], UpperArmL: [.25, 0, .12], LowerArmL: [.9, 0, 0], UpperArmR: [.25, 0, -.12], LowerArmR: [.9, 0, 0] }) },
    ] } },
];

/** the film coming in (kit/close-in.ts): near enough, stopped long enough, and the shot over his shoulder */
export const COURT_CLOSE_IN = {
  reach: 2.4, still: .12, leave: .6, dwell: 1.05, secsIn: 1.6, secsOut: 1.1,
  back: 1.1, side: .55, drop: .08, between: .22, zoom: .8, face: .9, clearHero: 1.8,
  /** the lens's soft background and how much of the court's sound gives way to theirs, at the close shot */
  soft: .8, sound: 1,
  /** a face's oval on screen kept sharp (share of the screen's height; the width follows the screen's shape) */
  focus: .22,
};

/** what Zip does while the film is on someone: the head and chest turn to them, his breeze drops (his scarf settles) */
export const COURT_ZIP = { wind: .25, feelSecs: 1.6 };

/** the glass flowers: a stem, a cup of glass, a little light in it */
export const GLASS_LILY = { stem: '#7fb89a', glass: '#bfeff0', heart: '#ffe7a8', h: .34 };

// ── scene B: the Warden's first case (painting 41) ──
/** his figure (src/warden-figure.ts; task SC2, toward painting 41's crop): very tall (`height`, m), pale satin in long folds
 *  (`satin`; `shade`: the cool emissive that keeps him pale in shadow), thin red lines down him (`lines`: a share of the way
 *  round from his front), a porcelain mask (`maskR`: its size, a share of his height), the hood's dark (`hollow`) with its
 *  lenses ([x, y, r] in his height) and their faint red glint (`glintK`: how bright, kept low), long hands (`hand`);
 *  the hem fades into the haze (`hem`: the share of the gradient); the ring of discs in bands (r, disc: a share of his
 *  height; `y`, `back` too); `slow`: how quickly he moves toward a pose (1/s: he is tired, never sudden) */
export const WARDEN_COURT = {
  height: 14, satin: '#f2f3f6', shade: '#5c6370', mask: '#f6f4f1', hand: '#f1f0ee', hollow: '#2a2226', feature: '#8a8e98',
  red: '#d8363a', glint: '#ff3b2f', glintK: .9, dotK: 1.15, bowl: '#dfe3ea', disc: '#eceef2',
  lines: [0, .11, -.11, .5], hem: .16, maskR: .062,
  lenses: [[0, 0, .011], [-.024, .01, .009], [-.012, .03, .01], [.012, .036, .008], [-.034, -.012, .008], [-.02, -.028, .009], [.004, -.03, .007], [-.04, .022, .006], [-.006, .052, .007]] as [number, number, number][],
  slow: .55,
  ring: { y: .84, back: .14, bands: [{ r: .3, disc: .028, n: 18, phase: .25 }, { r: .43, disc: .036, n: 22, phase: 0 }, { r: .58, disc: .045, n: 26, phase: .5 }] },
  /** where he stands: from Mira at the rail, out over the sea and up (m) */
  hover: [2.4, 1.3, -4.4] as [number, number, number],
};

/** what the court does under him (story.ts, court-scene.ts, painted-life.ts): the glyphs that lift off people as their
 *  words go (pale, small, slow, drifting to him); colour leaving from the edges inward (Zip, Mira and her dome keep
 *  theirs); the quiet coming one thing at a time; a few who went with him by choice stay pale afterwards */
export const WARDEN_TAKES = {
  glyphs: { per: 4, height: .24, rise: .5, secs: 3.4, stagger: 1.6, color: '#f4f6fa' },
  /** the colour's leaving: how long (s) and how far (0 … 1), and the keep round Zip, Mira and her dome (share of the screen) */
  drain: { secs: 5, most: .9, keep: .2 },
  /** the quiet: seconds from his question to the single held note */
  quiet: { secs: 7, back: 4 },
  /** those of the court who went with his offer by choice: pale, at ease, making nothing, afterwards (court actors) */
  after: ['glass', 'friendB'],
  /** the crowd's colour leans toward him a little, as grass leans (a share of its turn toward him) */
  lean: .25,
};

// ── (task AN4) the morning lived: the remade court's everyday people (painted-life.ts places them as the town's folk; their
// cast is town-people.ts FOLK_CAST by key). Each has a repertoire (people/repertoire.ts): what they do when nothing is asked
// of them, chained, never the same piece twice running, so a player who watches one of them for a minute sees a person.
// Paintings 39 and 34: people sitting on the ground under the great tree, someone at the kite-maker's stall, a gardener
// down in the flowers, people leaning on the rail looking at the water overhead.

/** the repertoires by name */
export const REPERTOIRES: Record<string, Piece[]> = {
  /** down in the flowers at the dais's edge: pulling, looking at what came up, tending bent from the hips, a breath stood up */
  gardener: [
    { clip: 'PullPlant', once: true, hold: [.6, 2], pace: [.85, 1], weight: 2.2 },
    { clip: 'KneelFix', once: true, pace: [.55, .7], weight: 2.2 },   // (task ST1) was 1, and a stoop from the hips 1.2
    { clip: 'HandsOnHips', hold: [3.5, 7], weight: .8 },
    { clip: '', hold: [2, 4], weight: .5 },
    // (task AN5) Quaternius's second library (ual2-life.json): a seed put in, something picked (task ST1: the watering is gone, its hand held nothing)
    { clip: 'PlantSeed', once: true, pace: [.8, .95], weight: 1.2 },
    { clip: 'Harvest', once: true, pace: [.85, 1], weight: .8 },
  ],
  /** at the stall: a drink, waiting, a word with whoever keeps it, a rest */
  stall: [
    { clip: 'Drink', once: true, hold: [0, 1.2], pace: [.85, 1], weight: 1.6 },
    { clip: 'Waiting', hold: [5, 9], weight: 1 },
    { clip: 'TalkHip', once: true, pace: [.85, 1], weight: .9 },
    { clip: 'WaitArms', hold: [4, 8], weight: .7 },
    { clip: '', hold: [2, 4], weight: .5 },
  ],
  /** sitting cross-legged on the ground (second pass): staying there, a few words to the other with the hands, a stretch of
   *  the arms; now and then getting up (CMU's get-up from sitting), standing a while, and down again (the same, backwards) */
  floor: [
    { clip: 'SitFloor', once: true, hold: [7, 14], pace: [.8, .9], at: 'floor', weight: 2 },
    { clip: 'SitFloor', once: true, hold: [5, 8], pace: [.8, .9], at: 'floor', over: 'TalkHands', overPace: .85, weight: 1.4 },
    { clip: 'SitFloor', once: true, hold: [4.5, 7], pace: [.8, .9], at: 'floor', over: 'TalkPassion', overPace: .8, weight: .8 },
    { clip: 'SitFloor', once: true, hold: [3.4, 4.2], pace: [.8, .9], at: 'floor', over: 'ReachUp', overPace: .75, overLoop: false, weight: .7 },
    // (third pass) CMU's get-up starts leaning far back on the hands (hips 54 degrees back) and shuffles 4 s before it
    // rises: begun at 4 s (sitting up, about 20 degrees), quicker, it reads as one getting up; sat down into only so far
    // (task AN5) the slow get-up from the ground is gone (AN4: it read as a struggle): getting up is now the seat's, below,
    // with Mixamo's chair sit and stand. These stay for the standing pieces' sake but are never reached from the ground
    { clip: 'BreatheShort', once: true, pace: [.85, .95], at: 'stand', weight: 1 },
    { clip: 'HandsOnHips', hold: [4, 7], at: 'stand', weight: .8 },
    { clip: 'ReachUp', once: true, pace: [.8, .9], at: 'stand', weight: .6 },
  ],
  /** (third pass) on the low stone seat round the great tree's trunk (OA_BENCH): sitting on it in the chair's ways, a few words
   *  to the one on the ground with the hands, chin on a hand, a lean on the knees; eyes up at the bells between */
  seat: [
    // (the seat is low, .45 m: of the recorded sitters these have the hips low enough for it; the chair's own rest and its
    // forward sit put the hips higher, and the feet went under the paving)
    { clip: 'StoolAnkleChin', hold: [9, 15], pace: [.8, .9], weight: 2, at: 'sit' },
    { clip: 'ChairSit', hold: [4.5, 7], pace: [.65, .75], blend: [.8, 1.1], over: 'TalkHands', overPace: .85, weight: 1.3, at: 'sit' },
    { clip: 'StoolLean', hold: [5, 8], pace: [.8, .9], blend: [.9, 1.2], weight: 1, at: 'sit' },
    { clip: 'ChairSit', hold: [6, 10], pace: [.65, .75], blend: [.8, 1.1], weight: .8, at: 'sit' },
    // (task AN5) up off the seat (Mixamo's Sit To Stand, carried a step forward), a look up at the bells with a hand shading
    // the eyes and a point at them, and down onto the seat again (Stand To Sit, carried back)
    { clip: 'SitToStandM', once: true, pace: [.9, 1], blend: [.5, .7], carry: true, at: 'sit', to: 'stand', weight: .5 },
    { clip: 'ShadeEyes', once: true, pace: [.85, .95], at: 'stand', weight: 1.4 },
    { clip: 'PointFwd', once: true, pace: [.85, .95], at: 'stand', weight: 1 },
    { clip: 'StandToSitM', once: true, pace: [.9, 1], blend: [.4, .6], carry: true, at: 'stand', to: 'sit', weight: 2.2 },
  ],
  /** at the rail looking out at the water overhead: leaning on it, standing back a little, arms folded */
  //  (second pass: the lean held and its weight shifted at another pace, a point up at the town overhead from the lean, and
  //  a slow push off it to stand arms folded, blended over two seconds, never a pop)
  rail: [
    { clip: 'RailLean', hold: [12, 20], pace: [.8, .95], weight: 2 },
    { clip: 'RailLean', hold: [8, 12], pace: [.6, .7], blend: [1.2, 1.6], weight: 1.2 },
    { clip: 'RailLean', hold: [4.5, 6], pace: [.8, .9], over: 'PointFar', overPace: .8, overLoop: false, weight: .8 },
    { clip: 'WaitArms', hold: [5, 8], blend: [1.8, 2.4], weight: .35 },
    // (task AN5) Quaternius's rail lean (ual2-life.json): forearms on the rail, and a call across the water, a hand to the mouth
    { clip: 'RailIdle', hold: [8, 13], pace: [.85, .95], blend: [1, 1.4], weight: 1.2 },
    { clip: 'RailCall', once: true, hold: [.5, 1.5], pace: [.9, 1], blend: [.8, 1], weight: .7 },
  ],
  /** (the folk of AN3, now with more than one thing each) the one at the outlook: arms folded, shifting, a look round */
  view: [{ clip: 'Waiting', hold: [8, 14] }, { clip: 'WaitArms', hold: [6, 11] }, { clip: 'BreatheShort', once: true, pace: [.85, .95], weight: .7 }, { clip: '', hold: [2.5, 5], weight: .6 }],
  /** (task ST1, V2-34) the baker in front of Zip as he wakes: nobody had given them anything to do, and they stood with their arms a little out through the whole morning */
  baker: [{ clip: 'HandsOnHips', hold: [6, 10], weight: 1.4 }, { clip: 'WaitIdle', hold: [5, 8] }, { clip: 'HandsOnHips', hold: [3, 4.5], over: 'ShadeEyes', overPace: .8, overLoop: false, weight: .8 }, { clip: 'WaitArms', hold: [5, 8], blend: [1, 1.4], weight: .9 }, { clip: 'BreatheShort', once: true, pace: [.85, .95], weight: .6 }],
  /** and the child at the outlook, who cannot stand still for long */
  kid: [{ clip: 'WaitIdle', hold: [3, 6], pace: [1.05, 1.2] }, { clip: 'Waiting', hold: [3, 5], pace: [1.1, 1.2] }, { clip: '', hold: [1.5, 3], weight: .5 }],
  /** under the canopy: hands on the hips, waiting, shifting */
  canopy: [{ clip: 'HandsOnHips', hold: [7, 12] }, { clip: 'WaitIdle', hold: [6, 11] }, { clip: 'Waiting', hold: [5, 9], weight: .7 }, { clip: '', hold: [2, 4], weight: .5 }],
};

/** the morning's new people (painted-life.ts): their key (town-people.ts FOLK_CAST), seed, where they stand (x, z), which
 *  way they face (0: north), and their repertoire; `look`: where their eyes rest when nothing passes (a person's key, or a
 *  point x, y, z) */
export interface LifeSpot { key: string; seed: number; at: [number, number]; face: number; rep: string; look?: string | [number, number, number];
  /** (third pass) seated on a seat whose top is this high (m): the body raised onto it by the seated clip's own hip height */
  seat?: number }
const BELLS: [number, number, number] = [-3.4, 5.6, -2.6];
export const MORNING_LIFE: LifeSpot[] = [
  // under the great tree (third pass): one on the low stone seat round its trunk (OA_BENCH: its middle, facing out from the
  // trunk), watching the bells; the other down on the ground at the seat's east end, turned to them (out of the roots)
  { key: 'floorA', seed: 151, at: [-4.65, 1.15], face: 2.56, rep: 'floor', look: 'floorB' },
  { key: 'floorB', seed: 152, at: [-5.92, .88], face: -2.93, rep: 'seat', look: BELLS, seat: .58 },
  // the gardener down in the flowers at the dais's east end, by the stall (seen from the court's middle; the west end is lost
  // in the tree's roots and shade)
  { key: 'bed', seed: 153, at: [-1.62, -3.0], face: Math.PI / 2, rep: 'gardener' },
  // at the kite-maker's stall, facing it
  { key: 'stall', seed: 154, at: [-3.3, -1.3], face: -.12, rep: 'stall' },
  // a second at the rail, along from the one who reads there (OA_RAIL.lean: the body .35 m back from the rail at x 8.95)
  // (the clear stretch runs z -1.7 .. 2.5; the bed's bush stands at its north end)
  { key: 'rail2', seed: 155, at: [8.6, -.05], face: -Math.PI / 2, rep: 'rail', look: [60, 40, -10] },
];
/** (task AN4) where those at the rail look when nothing passes: up at the far shore's town hanging overhead */
export const RAIL_LOOK: [number, number, number] = [60, 40, -10];

/** the pair by the outlook (folk chatA, chatB): what each does in turn, so the speaker changes and the listener listens.
 *  A phase lasts `secs` (s, a range); the next is drawn at random, never the same twice running. The recorded conversation
 *  (CMU 18_08 / 19_08) starts both halves together at the same pace. */
// (second pass) the one listening stands still (the standing clip's breath) and turned to the one telling, nods now and then
// (Agree, slow); between turns a beat with both still (CHAT_BEAT s) before the other takes it up
const LISTENING: Piece[] = [{ clip: '', hold: [3, 5], weight: 1.3 }, { clip: 'Agree', once: true, pace: [.7, .8], weight: .9 }, { clip: 'Listen', hold: [3.5, 5.5], pace: [.75, .85], weight: .6 },
  { clip: 'HeadShake', once: true, pace: [.85, .95], weight: .45 }];   // (task AN5) now and then a slow shake of the head (Mixamo's)
export const CHAT_PHASES: { a: Piece[]; b: Piece[]; secs: [number, number]; listen?: 'a' | 'b' }[] = [
  { a: [{ clip: 'ConvA', hold: [1e9, 1e9], pace: [1, 1], anywhere: false }], b: [{ clip: 'ConvB', hold: [1e9, 1e9], pace: [1, 1], anywhere: false }], secs: [15, 16.8] },
  { a: [{ clip: 'TalkPassion', once: true, pace: [.9, 1] }, { clip: 'TalkLeft', once: true }, { clip: 'ShrugM', once: true, pace: [.85, .95], weight: .6 }], b: LISTENING, secs: [10, 13], listen: 'b' },   // (AN5: a shrug)
  { a: LISTENING, b: [{ clip: 'TalkHip', once: true }, { clip: 'TalkRight', once: true }, { clip: 'TalkHands', once: true, pace: [.8, .9] }], secs: [9, 12], listen: 'a' },
];
export const CHAT_BEAT: [number, number] = [1.2, 2];

/** who looks at what passes (painted-life.ts): Zip or a walker within `near` m, for `secs` (a range), then not again for `rest` */
export const PASSING_LOOK = { near: 6.5, walkerNear: 4, secs: [1.4, 3.2] as [number, number], rest: [3, 7] as [number, number] };

// ── (task AN5) the Warden comes (people/arrival.ts; the clips are mixamo-story.json's and the libraries' before it) ──
/** one person's fright: `react` the clip they do first (once; `pace`), then `hold` looped while he is there (null: they stand
 *  and stare, breathing). `seated`: one sitting gets up first (that clip, carried: they stand where it ends), then turns to
 *  him. `run`: they run to that person (a key) and stand behind them, away from him. `carry`: the clip travels (backing away)
 *  and they stay where it ends. `turn`: how fast they turn to face him (rad/s; 0: they do not turn) */
export interface FearRole { react?: string | null; pace?: number; hold?: string | null; holdPace?: number; carry?: boolean; seated?: string; run?: string; turn?: number }
export const ARRIVAL = {
  /** the first starts `start` s after he is there; the rest by their distance from him (`near` … `far` m: up to `secs` later) */
  start: .3, near: 10, far: 26, secs: 1,
  /** the run: how fast (m/s), how far behind the one they run to (m, away from him) and to the side; the clip run in */
  run: { speed: 2.4, behind: .42, side: .22, clip: 'Jog' },
  /** how fast the rest turn to face him (rad/s) */
  turn: 2.2,
  /** the court's people (court-scene.ts ids) and the morning's (painted-life.ts keys). The camera favours the old woman and
   *  the child (first-words-run.ts: the low shot from behind the crowd has them on its right; the faces shot is on them and
   *  the rider), so she has the fullest fright */
  roles: {
    woman: { react: 'Terrified', hold: 'TerrifiedHold', holdPace: .85 },
    child: { run: 'woman', hold: 'HandChest', holdPace: .8 },
    rider: { react: 'ReactLook', pace: 1.1, hold: null },
    glass: { react: 'ShadeEyes', pace: .9, hold: null },
    friendA: { react: 'BackAway', carry: true, pace: .95, hold: 'NervousLook', holdPace: .8 },
    friendB: { react: null, hold: 'NervousLook', holdPace: .9 },
    benchA: { seated: 'SitToStandM', react: 'ReactLook', hold: null },
    benchB: { seated: 'SitToStandM', hold: null },
    canopy: { react: 'Cower', hold: 'TerrifiedHold', holdPace: .75 },
    view: { react: 'ShadeEyes', hold: null },
    reader: { react: 'ReactLook', hold: 'NervousLook', holdPace: .8 },
    rail2: { react: 'Terrified', pace: 1.1, hold: 'TerrifiedHold', holdPace: .9 },
    chatA: { react: 'ReactLook', hold: null },
    chatB: { react: null, hold: 'NervousLook', holdPace: .85 },
    stall: { react: 'ReactLook', pace: .9, hold: 'HandChest', holdPace: .8 },
    bed: { react: 'ShadeEyes', hold: null },
    floorB: { seated: 'SitToStandM', hold: null },
    stroll1: { react: 'ReactLook', hold: null }, stroll2: { react: 'Cower', hold: 'TerrifiedHold', holdPace: .8 }, stroll3: { react: null, hold: 'NervousLook' },
  } as Record<string, FearRole>,
  /** those sitting on the ground stay there: a fright's upper body over their sit (body-motion over), looped */
  floor: { over: 'HandChest', pace: .8 },
  /** afterwards, one who stood up from a seat sits down again (this clip, carried back onto it) */
  sitAgain: 'StandToSitM',
};
/** (task AN5) one walking past another standing: both wave (Mixamo's wave over what they do, `secs`), when within `near` m,
 *  then that walker not again for `rest` s */
export const PASS_WAVE = { near: 2.3, secs: 1.4, rest: [16, 30] as [number, number], clip: 'WaveM', pace: .85 };
