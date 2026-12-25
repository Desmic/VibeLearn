// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import * as T from 'three';
import { GameRulesEngine } from '../kit/game-rules';
import type { StationSpec } from '../kit/station';
import { allRings, ladderEngine, lazyLadderRules, ladderTable, ladderWords, type LadderSpec } from '../kit/ladder';
import type { EchoContent, WordSource } from './first-words-echo';
import type { RevealSpec } from '../kit/reveal';
import type { PayoffSpec } from '../kit/payoff';
import type { SayMarkerSpec } from '../kit/say-marker';
import { crowded } from '../kit/route-clear';
import { TOWN_FOLK } from './bellweather-folk';

// The first five minutes (design 13 Nov, FEEL-AND-OPENING-DESIGN section 2; reordered 27 Nov, R-story A-D: the rule,
// the bond and the threat before the chores), as data. The code that plays it is story.ts (beats), echo.ts (words on
// the wind), engine-holo.ts (the ring), kit/ladder.ts (the engine) and kit/made-things.ts (what a spoken word makes).
//   0:00 Start         two lab lines over the glitch (title.ts, worlds/first-words-lab.ts), then Zip's eye opens
//   0:06 The rule      the baker in front of him says "Bread!" and there is a loaf (live camera, no cutscene)
//   0:15 Catch, say    "bloom" rises from the garden; said at the bare bed, flowers come up (Zip's one sim joke)
//   0:40 The wind      "kite" rides the wind to the outlook (Mira races him for it); on the way, the bell-ringer bot that
//                      never blinks; at the outlook Mira splashes petals at a child, who shouts "Shield!" (a small dome)
//   1:10 Say it there  "kite" said in the outlook wind; Mira notices his beep, and his blinking
//   1:30 The lantern   "lantern" at the skiff's hook: the first coil lights ("Is this… a tutorial?"); her game at once
//   2:15 Finish it     Mira's game: she starts a sentence, Zip finishes it on his engine (its favourite is the moon)
//   3:00 The attack    the film holds for his one action, a cast of "shield" (the dome); the Warden's face in the eye
//   4:15 Try to shout  the ring is empty and cracked; the cast is static; a spark of his voice flees.

/** the wake: where the camera holds over the title, and the eye opening on Zip */
export const WAKE = {
  /** the title's shot: from out over the cloud sea past the outlook (Mira, the skiff), the town, and the Warden's engine
   *  on the horizon beyond it */
  title: { from: new T.Vector3(10, 9, -30), look: new T.Vector3(-60, 12, 200) },
  /** where Zip wakes (the bell garden's edge, the garden and the outlook ahead of him) and which way he faces */
  zip: { x: -1.2, z: 5.6, yaw: 0 },
  /** seconds: the eye opens (CSS lids) while the camera eases down behind Zip */
  eye: .9,
  /** how strongly the rivers of letters run to the engine in the morning (faint) and in the attack (all of them) */
  streams: { morning: .18, attack: 1 },
};

/** people of the morning the story places (body-kit people; the town's own folk are painted-life.ts): the baker in front
 *  of Zip as he wakes, and the child at the outlook. at: [x, z]; face: their heading; scale: a child is smaller; onWalk:
 *  why they may stand on a walk the player takes (FOLK_WALKS; they still fade for the lens like everyone) */
export const MORNING_FOLK: { id: string; speaker: string; seed: number; at: [number, number]; face: number; scale: number; onWalk?: string }[] = [
  { id: 'baker', speaker: 'Baker', seed: 61, at: [1.35, 2.75], face: 2.45, scale: 1,
    onWalk: 'the rule first: in front of him as he wakes, at the right edge of a phone\'s frame; further aside she leaves it' },
  // (by the neighbours at the south rail, west of the walks and ahead from the arch, where Mira's petal splash crosses the
  // court to her: until 28 Nov at 4.15, -8.7, in the bend from the court to the kite's stand, she stood between the lens
  // and Zip, a third of the screen)
  { id: 'kid', speaker: 'Kid', seed: 73, at: [0, -10.1], face: -1.41, scale: .66 },
];

/** the walks the player takes through the town (task K4): nobody idles or strolls within FOLK_CLEAR m of them. The follow
 *  camera trails behind Zip along the way he came, so a bystander on a walk stands between the lens and him sooner or
 *  later (the child at the outlook filled a third of the screen on the RTX, 27 Nov). [x, z] polylines: from his waking
 *  spot and from the skiff beat's start straight on through the bell frame and the garden arch to the outlook rail (W
 *  held); from the arch to the pilot stone; to the kite's stand and on to Mira; forward-right into the court's east lane;
 *  to the bare bed. Mira is where a walk ends, not a bystander */
export const FOLK_WALKS: [number, number][][] = [
  [[-1.2, 5.6], [1, 4.75]], [[1, 7], [1, .25], [1, -2.1], [1.25, -3], [1.25, -10.2]],
  [[1.5, -5.35], [2.4, -10.25]],
  [[1.5, -5.35], [2.5, -7.6], [2.75, -8.6], [3.5, -9.85], [3.9, -10.6], [4.3, -10.3]],
  [[1.5, -5.35], [4.2, -6.2], [4.6, -7.5]],
  [[-1.2, 5.6], [-.35, 2.6]],
];
export const FOLK_CLEAR = 1.2;
/** does anyone of the town or the morning idle or stroll on a walk? */
export const FOLK_CONTENT_CHECK = () => crowded([
  ...TOWN_FOLK.stand.map(f => ({ id: f.key, at: f.at })), ...TOWN_FOLK.stroll.map(f => ({ id: f.key, stroll: [f.a, f.b] as [[number, number], [number, number]] })),
  ...MORNING_FOLK.filter(f => !f.onWalk).map(f => ({ id: f.id, at: f.at })),
], FOLK_WALKS, FOLK_CLEAR).map(c => `${c.id} stands ${c.gap} m from a walk the player takes (keep ${FOLK_CLEAR} m clear)`);

/** the rule, shown first (R-story A; blind runs 44-45: "catching floating words without knowing why"): moments after his
 *  eye opens, the baker in front of him says her word and it is real on her tray, on the live camera. `after`: seconds
 *  after the eye has opened */
export const FIRST_MAKE = { who: 'baker', word: 'bread', makes: 'loaf', line: 'start', after: .9 };

/** catch, then say (R-story A): each word Zip catches on the morning wind has a place it is said at, and there it is
 *  real, each with its own moment (kit/made-things.ts). at: where the thing stands [x, y, z]; anchor: where it is tied
 *  and said at (a kite's string to the rail); stand: where Zip stands to say it [x, z] (walkable; default under `at`);
 *  r: how near that he says it from; spot: what waits there before (SPOTS); 'hook': the skiff's own hook (the lantern
 *  is the skiff's: story.ts plays its film).
 *  fly: seconds the word is in the air (run 46 looked 0.35 s after the tap and saw a bare bed: a say lands at once);
 *  payoff: what bursts there as it lands (kit/payoff.ts); marker: how the place shows itself once the word is in hand
 *  (kit/say-marker.ts; run 46: "nothing showed me where that was") */
export interface SaySpot { word: string; place: string; at: [number, number, number] | 'hook'; anchor?: [number, number, number]; stand?: [number, number]; r: number; makes: string; spot?: string;
  fly: number; payoff: PayoffSpec; marker: SayMarkerSpec }
export const SAY_SPOTS: SaySpot[] = [
  { word: 'bloom', place: 'the bare bed', at: [-.35, .13, 1.2], r: 2.0, makes: 'bloom', spot: 'bed', fly: .18,   // (off the line past the baker: at .55, 1.45 she stood between the bed and the lens)
    // the bed pops open: petals thrown up out of it and a sparkle over it
    payoff: { y: .45, flash: { color: '#fff2c4', size: 1.8, secs: .7 }, petals: { colors: ['#ff8fb1', '#ffd36b', '#b98cff', '#ffffff', '#ff9e6b'], count: 36, speed: 1.6, up: 2.6, secs: 1.8 }, ring: { color: '#ffd36b', radius: 1.4, secs: .7 } },
    marker: { ring: { color: '#ffd36b', radius: 1.05 } } },
  { word: 'kite', place: 'the outlook wind', at: [4.5, 3.4, -15.3], anchor: [3.75, 1.25, -12.35], stand: [3.9, -10.6], r: 2.2, makes: 'kite', fly: .18,
    // the kite leaps off the rail: a gust shoots up with it
    payoff: { y: .2, flash: { color: '#fff6dc', size: 1.4, secs: .5 }, streaks: { color: '#e9fbff', count: 12, length: .9, speed: 5.5, secs: .9 } },
    // ribbons of wind stream off the rail and across the outlook, up over the skiff (across the view from the bell garden:
    // streaming straight out to sea they were end-on from there, short strokes)
    marker: { ring: { color: '#bff3ff', radius: 1.0 }, wind: { color: '#3fd0e6', count: 5, to: [-3.5, 6.5, -14.5], rise: .8, width: .7 } } },
  { word: 'lantern', place: 'the skiff\'s hook', at: 'hook', r: 2.8, makes: 'lantern', fly: .2,
    // the lantern flares on its hook
    payoff: { y: 0, flash: { color: '#ffd36b', size: 1.7, secs: 1.0 }, ring: { color: '#ffd36b', radius: 1.6, secs: .8 } },
    marker: { glint: { color: '#ffe9a8', size: .9, every: 1.6 } } },
];
export const SAY_WORDS = SAY_SPOTS.map(s => s.word);

/** the morning's words: they rise from the bell garden's flowers and ride the wind up to the outlook, where Mira
 *  catches whatever reaches her (and the flowers give it again). One to say at a time: the next comes into reach
 *  (`step`) when the one before has been said. `need`: the words the morning asks for */
export const MORNING_TO: [number, number] = [5.0, -10.4];   // Mira's net, at the outlook
const rise = (id: string, word: string, at: [number, number], delay: number, need = false, secs = 26, step = 0): WordSource & { need?: boolean } =>
  // (run 37: the words were "small and kind of hard to spot", and an offer "vanished before I could press it": they read
  // half as big again, can be absorbed from 3.6 m, and a word on offer hovers where it is until it is taken or left)
  ({ id: 'morning-' + id, word, line: '', kind: 'object', at, y: .5, reach: 3.6, size: 1.5, wind: { to: MORNING_TO, secs, delay, again: 7 }, need, step });
export const MORNING_WORDS = [
  // in sight from the start, a few steps from the bare bed (run 37: "words just hanging in the air. I didn't really know
  // what I was supposed to do": now the baker has just shown what a word does)
  // (beside him, to his left, where the camera behind him sees it: at -1.6, 2.6 it hung straight ahead of him, behind his
  // head from the lens; the supervisor saw it half hidden on the RTX)
  rise('bloom', 'bloom', [-2.9, 3.4], 1.6, true),
  // up out of the flowers he just made, and away on the wind to the outlook: follow it there
  rise('kite', 'kite', [-.35, 1.2], .5, true, 22, 1),
  // at the outlook, by the skiff (a short way on the wind to Mira's net: he is right there)
  rise('lantern', 'lantern', [3.4, -8.6], .8, true, 16, 2),
  // Mira's: she catches what he leaves (the race)
  rise('bell', 'bell', [-3.0, -.2], 6.5),
  rise('sun', 'sun', [.6, -1.4], 12.5),
];
export const MORNING_NEED = MORNING_WORDS.filter(w => w.need).map(w => w.word);

/** "Shield!" set up before the attack needs it (R-story A): when Zip first comes near Mira, she splashes petals at a child,
 *  who shouts the word and a small dome of light pops over them; the word then drifts to Zip (it is in his ring when the
 *  ship comes). `near`: how close to Mira Zip comes first */
export const PETAL_SPLASH = { kid: 'kid', word: 'shield', makes: 'dome', near: 7.5 };

/** the odd machine (R-story B; run 44: the Warden's "You beep. You blink. You think." had lost its setup): the town's
 *  bell-ringer bot, a plain machine on a loop at the bell frame. Its one eye never blinks. at: [x, z]; face: heading;
 *  every: seconds between pulls of its rope */
export const BELL_BOT = { at: [3.35, -2.1] as [number, number], face: Math.PI, every: 3.4 };

/** the film's one action (R-story C; runs 42-45: "Cast “shield”" was missed 4 of 4 times in a ~4 s window): the attack
 *  waits at `at` (film time) until he casts, or `secs` of real time pass */
export const SHIELD_HOLD = { at: 4.7, secs: 8 };
/** the attack turned around (task P1-S; v14 script beat 1, review D 6.4): the shield HOLDS. The Eye's beam breaks on it;
 *  the Warden turns to the square and lifts the town's voices off it as threads of warm light (the square frays: its
 *  colour drains, world bible 1); Mira works out what he wants, steps out of the dome and trades herself for their
 *  voices; they come back as he takes her. If Zip never casts, Mira casts it herself (no fail state, same scene).
 *  steps: in order, each `wait` seconds after the one before has finished (a line: its voice, else `sec` on screen);
 *  line: [dialogue, line] in first-words-story.ts; out: how far she steps out toward the Eye (m); walk: seconds;
 *  drain: the sky-mood forced while the voices are gone (a greyed copy of the morning: `k` of its colour drained,
 *  light `light`), and seconds to drain and to come back; voices: the threads (colour, per head, seconds in flight);
 *  near: townsfolk within this many metres of Mira give up their voices; fade: seconds the dome takes to go once the
 *  Eye has gone */
export const ATTACK_TRADE = {
  steps: [
    { id: 'breaks', wait: .25 },
    { id: 'good', wait: .5, line: ['warden', 'good'], sec: 3.2 },
    { id: 'drain', wait: 0 },
    { id: 'quiet', wait: 1.0, line: ['mira_trade', 'start'], sec: 2.4 },   // (task P1-Y: was 1.6)
    { id: 'step', wait: .5 },
    { id: 'give', wait: .6, line: ['mira_trade', 'give'], sec: 2.8 },
    { id: 'lights', wait: .3, line: ['mira_trade', 'lights'], sec: 1.8 },
    { id: 'go', wait: .5 },
  ] as { id: string; wait: number; line?: [string, string]; sec?: number }[],
  out: 1.7, walk: .9,
  drain: { k: .9, light: .6, secs: 2.4, back: 2.8 },
  voices: { color: '#ffc46b', per: 24, secs: 2.4, back: 1.6, size: .075 },
  near: 34, fade: 1.2,
};
/** (task WC1) the Warden's first case, "What is it for?" (THE-STORY section 7, [15]; painting 41), on the city level: the
 *  same trade, argued. Under the dome he asks the square, kindly; the music carries on a moment and then thins away, and
 *  person by person, nearest first, the square goes still and looks down (the baker at her loaf); he lets the silence
 *  stand; he offers to take the question away, and as the voices lift as threads the faces under them ease (eyes closed,
 *  a small smile: it looks like relief). Mira steps out as before. After "Hush." has taken Zip's voice he says `either`.
 *  steps: as ATTACK_TRADE's (`still`: a push on the shield does not cut the pause before this step: the silence is the
 *  scene); hush: the first person stills `after` s after the question begins, the next `gap` s later (nearest the Eye
 *  first); music: the score is held to `level` over `secs` from `after` s into the question, and back over `back` s once
 *  the voices return; either: film time of his last word to Zip (after the bolt, before the Eye climbs away); shot: the
 *  square from beside the dome while he asks and offers (offsets from Mira's spot [x, y, z]; the look's [x, y, z]) */
export const ATTACK_CASE = {
  steps: [
    { id: 'breaks', wait: .25 },
    { id: 'ask', wait: .6, line: ['warden', 'ask'], sec: 2.2 },
    { id: 'offer', wait: 2.4, line: ['warden', 'offer'], sec: 5.2, still: true },
    { id: 'drain', wait: 0 },
    { id: 'quiet', wait: 1.6, line: ['mira_trade', 'start'], sec: 2.4 },
    { id: 'step', wait: .5 },
    { id: 'give', wait: .6, line: ['mira_trade', 'give'], sec: 2.8 },
    { id: 'lights', wait: .3, line: ['mira_trade', 'lights'], sec: 1.8 },
    { id: 'go', wait: .5 },
  ] as { id: string; wait: number; line?: [string, string]; sec?: number; still?: boolean }[],
  hush: { after: 1.1, gap: .5 },
  music: { after: 1.0, level: .12, secs: 2.6, back: 2.4 },
  either: { at: 7.9, sec: 2.2 },
  // (from out over the sea behind the outlook, looking back at the square: the people face the Eye, so their faces are
  // toward the lens, the dome in front of them and the Eye at the frame's right. Two first tries, from the court's side and
  // from the outlook's east end, were blocked by the arrival canopy and a post and slid in behind Mira, 19 Dec)
  // (task SC1: in close enough to read the faces easing: from just past the rail, on the two by the outlook and the child)
  shot: { offs: [[-4.8, 1.5, -2.5], [-3.8, 1.6, -2.9], [-5.6, 1.5, -2.2]] as [number, number, number][], look: [-1.1, 1.4, -10.7] as [number, number, number],
    /** (task SC1) first, low behind the crowd looking up at him (offsets from Mira; `up`: how far above his feet it looks) */
    low: { offs: [[-5.4, .5, 2.6], [-4.8, .55, 3.6], [-3.8, .55, 4.4]] as [number, number, number][], up: 2.3, secs: 3.4 } },
};

/** (task P1-Y, blind run 51: "during the long talky cutscene with the Warden I just sat there waiting"; task P1-Y2, blind run 52:
 *  "I keep hitting hold the shield and nothing changes. Am I supposed to hold it down?") the acts the attack already implies, on
 *  the one action button, each a tap, none needed (a player who does nothing sees the same film), never while the Warden speaks:
 *  push: while the dome holds and the trade plays, "Push back": Zip shoves at the dome (`lunge` m and back over `secs`), the dome
 *  swells by `swell` and flares, a wave of its light breaks outward (from the dome's radius to `wave.r` m over `wave.secs`), the beam
 *  above it flickers, and the pause before the next line is cut (a line being said never is);
 *  reach: as the Eye lifts her, "Reach for Mira": Zip lunges `dash` m toward her and a stream of his light (`stream` motes) runs
 *  from him to her hand; call: from film time `at` (his voice torn out, the Eye leaving), "Call Mira": the film ends there and he
 *  tries to shout her name (static) */
/** (task P1-Y2, blind run 52: "Did I catch it? Nothing popped up"; "when I said bloom the camera swung and I thought the bed was
 *  still dirt") the first word caught flies `scale` x bigger over `secs` into Zip's chest with `burst` motes (echo.ts first); a say's
 *  shot holds on the place at least `min` s, and until its thing has landed and finished coming into being, then `after` s more,
 *  `max` s at most */
export const FIRST_CATCH = { scale: 2.2, secs: 1.1, burst: 36, flash: 2.2 };   // (flash: a glow that rides the word in, m)
export const SAY_HOLD = { min: 1.8, after: 1.2, max: 6 };
export const ATTACK_ACTS = { push: { label: 'Push back ✦', lunge: .35, secs: .4, swell: .2, wave: { r: 2.8, secs: .6, color: '#c6f6ee' } },
  reach: { label: 'Reach for Mira ✦', dash: 1.0, secs: .35, stream: 46, flare: 2.6 }, call: { at: 7.8 } };   // (7.8: just after "Hush." and the bolt)

/** Mira's tray in her game: her three words and "the" (R-story A: "the" is hers to give, not a word to chase) */
// ── Mira's sentence game: she starts, Zip finishes, and what his engine adds happens ──
// His engine is whole this morning (the Warden cracks it later): it keeps saying words until the sentence
// ends. What it has read: their game, and the festival's sayings. Its favourite after "fly to" is "the moon".
const CORPUS = [
  'Fly to the moon.', 'Kites fly to the moon.', 'Wishes fly to the moon.', 'Lanterns fly to the moon.',
  'Petals fly to Blossom Isle.', 'Boats fly to Blossom Isle.', 'Welcome to Blossom Isle.',
  'Hang the lantern high.', 'Light the lantern.',
];
export const MIRA_WORDS = ['Skiff', 'fly', 'to'];
export const MIRA_TRAY = [...MIRA_WORDS, 'the'];
export const MIRA_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1',
  slots: 5,
  engine: { n: 3, sure: .5, top: 3, corpus: CORPUS, end: '.', unsure: 'um', finish: 4 },
  grammar: {
    subject: 'skiff', moves: ['fly'], fails: {}, toward: 'to',
    places: [{ words: ['blossom', 'isle'], goal: true, name: 'Blossom Isle' }, { words: ['the', 'blossom', 'isle'], goal: true, name: 'Blossom Isle' }, { words: ['the', 'moon'], name: 'the moon' }],
  },
  display: { skiff: 'Skiff', blossom: 'Blossom', isle: 'Isle' },
  // her three words, "the" from her tray and what he said or was given this morning; "Blossom" only once the engine has had its say (run 37: with
  // "Blossom" already caught, the tester overrode the engine's "moon?" at once and never saw what it adds). The obvious
  // first try is to let it finish; after the skiff rears at the moon Mira tosses "Blossom" over ("Not the moon! Here.")
  reach: [
    { rung: 1, name: 'morning', words: [...MIRA_WORDS, 'lantern', 'the', 'shield'], obvious: [...MIRA_WORDS] },
    { rung: 2, name: 'toss', after: 'wrong-way', words: ['Blossom'] },
  ],
  made: 'Isle',
  outcomes: {
    nothing: { scene: 'wobble' }, 'rises-and-hangs': { scene: 'hang' }, 'wrong-way': { scene: 'moon' },
    unfinished: { scene: 'strain' }, awake: { scene: 'point', success: true },
  },
};
export const MIRA_SENTENCE_RULES = lazyLadderRules(MIRA_LADDER, { id: 'first-words.mira-sentence', version: '1', decisions: { loop: 'next-input', predict: 'predict-next' } });
/** what Mira says when the skiff does each thing (her bark ids in first-words-story.ts `sentence`) */
export const MIRA_REACT: Record<string, string> = { 'wrong-way': 'moon', 'rises-and-hangs': 'hang', nothing: 'nothing' };
/** Zip's own thought after an outcome of her game (thought ids in first-words-story.ts; each plays once) */
export const MIRA_ZIP_REACT: Record<string, string> = { 'wrong-way': 'moon-self' };

export const MIRA_SENTENCE_STATION: StationSpec & { content: EchoContent } = {
  kind: 'station', id: 'mira-sentence', name: 'Finish Mira\'s sentence', teaches: ['sequence'],
  place: { anchor: 'pilotStone', r: 2.4 }, action: 'Finish her sentence', rules: 'first-words.mira-sentence',
  // a game between friends: nothing here is judged, scored or starred
  decisions: [],
  stars: { title: '', rows: [] },
  content: {
    slots: MIRA_LADDER.slots,
    target: 'Skiff fly to Blossom Isle',
    ladder: MIRA_LADDER,
    lines: {
      open: 'Mira started it. <b>Cast</b>, and your engine finishes her sentence.',
      empty: 'The ring is empty. Tap a word to load it.',
      reading: 'Reading the ring…',
      heard: 'The skiff heard <b>“{heard}”</b>',
      predict: '', predicted: '',
      loopBroken: '', again: '', newest: '',
      partial: 'The skiff heard <b>“{heard}”</b>',
      repaired: '', selfRun: '',
      done: '<b>Listen…</b>',
      launch: '<b>“{sentence}.”</b>',
    },
    realEngines: '',
  },
};

/** Mira's game, the engine's favourite ending: the skiff rears at the moon. The engine's shot faces away from the moon (it
 *  hangs over the town, behind the player), so the scene is watched from beyond the skiff, out over the open sea: the
 *  skiff rearing, the outlook, the Warden's engine and the ringed moon over them (measured: Lp/moontry.mjs). Run 41 step
 *  24: the camera turned in place toward the moon behind it and stared into the underside of the outlook's canopy.
 *  spots: [m back from the skiff, away from the moon; m to the side; height over it], the first with a clear line to
 *  the skiff wins; look: [height over the skiff, m on from it toward the moon] */
export const MOON_WATCH = { spots: [[9, 0, 2], [7, 0, 1.5], [9, 2, 2.5], [7, -2, 1.5]] as [number, number, number][], look: [1.6, 4] as [number, number] };

/** the attack: the ring holds Mira's last word and what he caught; casting makes the dome (every outcome is the shield) */
export const SHIELD_WORD = 'shield';

/** the grab, a directed shot in the attack (story.ts; blind runs 40-41: "I barely saw Mira get taken. I mostly worked it
 *  out from her hat lying on the ground"; "did he take Mira? I did not even see it happen"). The over-the-shoulder shot
 *  holds while Zip can cast; when the dome cracks (or the chance to cast is gone) the film cuts low to the open-sea side
 *  of the outlook, looking up the beam: Mira rising into the ship's belly, her hat falling, nothing between, and the
 *  film runs slower while she rises. Measured (Lp/grabtry.mjs, /tmp/claude-0/L/grab, grab2): from 5-6.5 m back and 2 m
 *  up, the ship's belly, the beam and Mira rising into it are in one frame; from 1 m up, Mira is bigger but leaves
 *  through the top of the frame before she reaches the ship.
 *  spots: [m back from Mira, away from the Warden's engine; m to the side; height over her feet], the first with a clear
 *  line to `subj` (m over her feet: her head, clear of the rail she stands at) wins; look: the point first looked at, this
 *  high over where she stood; follow: how far the look then follows her up toward the ship; rate: film speed while she
 *  rises; at: the cut time the chance to cast ends (the cut comes then at the latest); until: when the next shot (close on
 *  Zip) takes over */
export const ATTACK_GRAB = { spots: [[5, 1, 1.9], [6.5, 1.5, 2], [6.5, 1, 1.6], [8, 1, 2]] as [number, number, number][], look: 2.2, follow: .5, subj: 1.9, rate: .5, at: 6.0, until: 7.0 };

/** Does the rules' table agree with the engine, ring for ring? Is there one funny wrong ending and the real one? */
export const MIRA_CONTENT_CHECK = () => {
  const issues: string[] = [], L = MIRA_LADDER, eng = ladderEngine(L), rules = new GameRulesEngine(MIRA_SENTENCE_RULES);
  const words = ladderWords(L), base = rules.initialState();
  for (const ring of allRings(words, L.slots)) {
    const s = { ...base, ...Object.fromEntries(words.map(w => ['has' + w, true])), ...Object.fromEntries(ring.map((w, i) => ['s' + i, w])) };
    const got = rules.apply(s, 'cast').events.map(e => e.id).find(e => e.startsWith('outcome:'))?.slice(8), want = eng.cast(ring).outcome;
    if (got !== want) { issues.push(`"${ring.join(' ')}": the rules say ${got}, the engine ${want}`); if (issues.length > 5) return issues; }
  }
  const t = ladderTable(L, eng);
  if (!t.byOutcome.awake?.length) issues.push('no ring sends the skiff to Blossom Isle');
  if (eng.cast(MIRA_WORDS).outcome !== 'wrong-way') issues.push('left to finish "Skiff fly to", the engine should go its own (funny) way');
  if (eng.cast([...MIRA_WORDS, 'Blossom']).outcome !== 'awake') issues.push('"Skiff fly to Blossom" should be finished to Blossom Isle');
  // the lesson can't be skipped: nothing made from the morning's words reaches the isle before the engine's own say
  const early = allRings(L.reach[0].words, L.slots).filter(r => ['awake', 'unfinished'].includes(eng.cast(r).outcome));
  if (early.length) issues.push(`the lesson can be skipped: "${early[0].join(' ')}" reaches Blossom Isle before the moon`);
  if (L.reach[1]?.after !== eng.cast(L.reach[0].obvious ?? MIRA_WORDS).outcome) issues.push('the obvious first try must be the cast that brings "Blossom" into reach');
  // her tray, and the morning's words her game uses (the lantern he said; the shield the child gave him), can be loaded
  for (const w of [...MIRA_TRAY, 'lantern', PETAL_SPLASH.word]) if (!L.reach[0].words.includes(w)) issues.push(`"${w}" cannot be loaded in her game`);
  if (!MORNING_NEED.every(w => SAY_WORDS.includes(w))) issues.push('every word the morning asks for has a place it is said at');
  return issues;
};

/** the earned reveal (task H1): the garden arch (the conservatory's portal). The way out of the garden runs away from
 *  the world's depths (the outlook faces the open sea; Blossom Isle, the route and the Warden's engine lie the other
 *  way), so the reveal is on the first way back through it: after the attack, chasing the spark into the garden, the
 *  arch frames the engine where Mira was just taken, Blossom Isle (the next stop) and the ringed moon over them. The
 *  engine and the moon are placed for it (first-words-spire.ts, first-words-moods.ts) */
export const ARCH_REVEAL: RevealSpec = {
  id: 'garden-arch', at: [1.1, -4.4], dir: [0, 1], halfWidth: 2.6, beats: ['spark'],
  look: [-9.5, 60], secs: 2.2, rate: 1.1,
  // Blossom Isle is first seen here (and in the plaza pool's reflection): compile it while the attack plays
  warm: ['island-dressing:blossom-isle', 'blossom-isle-greybox'], warmIn: ['attack'],
};
