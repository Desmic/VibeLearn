// The sound of "The First Words": music moods per story beat and ambience per place, as data
// for kit/soundscape.ts. Sparse on purpose: a few notes, then the wind and the birds.
// The three themes (worlds/first-words-themes.ts) play at the story's moments named in `cues` (story.ts and main.ts call
// them by name), after the spoken lines in `lines`; each mood's phrases quote its place's theme now and then.
import type { SoundscapeSpec, Soundscape } from '../kit/soundscape';
import { FIRST_WORDS_THEMES } from './first-words-themes';
import { FILM } from './first-words-film';
import { sfx, type Material } from '../sfx';
import { landing } from '../kit/landing';   // (task FS1)

import { runScore, wordSoon } from './first-words-score';   // (task MU1)
import { tickLivingSounds } from '../city/living-sounds';   // (task MU1, for SD1)
/** (task MU1) the level's music (first-words-score.ts); `score=0` on the address leaves it out */
const SCORE = typeof location === 'undefined' || new URLSearchParams(location.search).get('score') !== '0';
export const FIRST_WORDS_SOUND: SoundscapeSpec = {
  moods: {
    // the festival town before the attack: bright, unhurried (C major pentatonic)
    town: { scale: [0, 2, 4, 7, 9], root: 261.6, rest: [7, 16], notes: [3, 5], level: .8, theme: 'first-word' },
    // after the attack: a minor colour, sparser, a low drone underneath (A). (Task P1-M: the minor seventh, G, joined the
    // scale so the town after the attack can quote "Hush": G falling to E)
    tension: { scale: [0, 2, 3, 7, 8, 10], root: 220, rest: [9, 18], notes: [2, 4], level: .7, drone: .6, theme: 'hush' },
    // thinking at a puzzle: very sparse, open chords, nothing to hurry you (F maj7)
    puzzle: { scale: [0, 4, 7, 11], root: 174.6, rest: [12, 22], notes: [2, 3], level: .5 },
    // flying the skiff: lydian lift, more notes, a soft drone (D)
    flight: { scale: [0, 2, 4, 6, 7, 9, 11], root: 293.7, rest: [4, 9], notes: [4, 7], level: .9, drone: .4, span: 2, theme: 'first-word' },
    // Blossom Isle: warm and open (G major pentatonic)
    isle: { scale: [0, 2, 4, 7, 9], root: 196, rest: [8, 15], notes: [3, 5], level: .8, theme: 'follow-my-lights' },
    // Loom Isle: a weaver's dorian (E)
    loom: { scale: [0, 2, 3, 5, 7, 9, 10], root: 164.8, rest: [8, 16], notes: [3, 5], level: .75, theme: 'follow-my-lights' },
    // Chime Isle: bells gone quiet, A major pentatonic, a little brighter (it had no music before task G)
    chime: { scale: [0, 2, 4, 7, 9], root: 220, rest: [8, 15], notes: [3, 5], level: .8, span: 2, theme: 'first-word' },
  },
  // the score (task P1-M): Zip's, Mira's and the Warden's themes; a cadence falls back to Zip's
  themes: FIRST_WORDS_THEMES,
  mainTheme: 'first-word',
  // the story's moments, by name (wait: seconds a theme may wait for a line or another theme to end before it lets go)
  cues: {
    // each compile in front of the player: "First Word", one note per stage (lattice, fill, glyphs, resolve) on the celesta
    // (P1-M2: `under`: the notes land on the stages seen, a line or not; `overlap`: a compile right after another starts at
    // once, the last one's note ringing on)
    compile: { theme: 'first-word', arrangement: 'bare', inKey: true, level: .8, wait: 3, under: true, overlap: true },
    // the attack's fray (the Warden lifts the town's voices): the same notes backwards, stopping on the third
    // (it outranks "Hush", still playing from the ship's arrival: the moment the voices are lifted is the fray's)
    fray: { theme: 'first-word', arrangement: 'bare', reverse: true, count: 3, level: .7, wait: 4, under: true, priority: 3 },
    // Mira's first lines: her theme, warm, after her line
    'mira-first': { theme: 'follow-my-lights', arrangement: 'warm', inKey: true, wait: 20, once: true },
    // "Follow my lights." as she is taken: her theme bare, over the Warden's (it outranks it)
    'mira-lights': { theme: 'follow-my-lights', arrangement: 'bare', wait: 8, priority: 2, level: .85 },
    // each of her beacons lighting, after she is taken: her theme in the distance (quieter; the caller pans it toward
    // the lantern), in the isle's key
    // (P1-M2: it outranks her first-line cue, which her beacon line can also be)
    beacon: { theme: 'follow-my-lights', arrangement: 'bare', inKey: true, level: .5, wait: 15, priority: 2 },
    // the Warden's ship and his words: "Hush" on the glass, the town's music resting under it
    // (P1-M2: `under`: its held note begins as the ship arrives, under the attack's talk)
    'warden-ship': { theme: 'hush', arrangement: 'bare', rest: true, wait: 4, every: 60, priority: 2, under: true },
    'warden-words': { theme: 'hush', arrangement: 'bare', rest: true, wait: 10, every: 90 },
    // the first flight: "First Word", warm, as the skiff rises
    'first-flight': { theme: 'first-word', arrangement: 'warm', inKey: true, wait: 6, once: true },
    // each stop done (the stars banner): the place's theme's last two notes as a cadence
    'stop-done': { theme: 'place', arrangement: 'bare', last: 2, inKey: true, wait: 6, fallback: 'first-word' },
    // the Peal's top step: the full ensemble (its layers keep playing)
    'peal-top': { theme: 'first-word', arrangement: 'full', inKey: true, wait: 8, priority: 2 },
  },
  // spoken lines that cue a theme once they have been said
  lines: [
    { speaker: 'Mira', cue: 'mira-first', first: true },
    { speaker: 'Mira', text: 'Follow my lights.', cue: 'mira-lights' },
    { speaker: 'Warden', cue: 'warden-words' },
  ],
  // the Peal's layers (worlds/first-words-peal.ts): one joins per step and stays, after Devil May Cry 5's song that
  // grows with the rank. A hum, then a pulse, handbells, a counter-melody, a pad, a choir, and a shimmer at the top
  layers: {
    hum: { kind: 'hum', level: .7 },
    pulse: { kind: 'pulse', level: .8, every: [3.2, 3.2] },
    handbells: { kind: 'handbells', level: 1, every: [2.4, 4.8] },
    counter: { kind: 'counter', level: .9, every: [6, 10] },
    pad: { kind: 'pad', level: .8 },
    choir: { kind: 'choir', level: .7 },
    shimmer: { kind: 'shimmer', level: .8, every: [3, 6] },
  },
  // (task SN1) the quiet's voices (kit/soundscape.ts QuietSpec), set by measurement (tools/probes/sn1listen.mjs, the RTX, 20 Dec):
  // AV2: a falling note, a brief upper partial and a quieter return of warmth.
  quiet: { note: { hz: 329.63, level: .0026, sink: 0, secs: 15 } /* (task MU1, G1225-03: it was a D under the voice, sinking three semitones; now one level note, and it stays) */, thin: { hz: 987.75, level: .00085 }, warm: { hz: 220, level: .005 }, room: { level: .02 }, air: { level: .02 } /* (task MU1, AS1226-07) */ },
  direct: (s, dt) => runSound(s, dt),
  places: {
    // (task SN1) the court has people in it: small splashes at the pool and people about (SN2: and their talk, far off, no words in it)
    town: { wind: .17, birds: .47, water: .11, chimes: 0, splash: 0, life: .49, leaves: .32, surf: .62, voices: .3 }, // (task AV5) P05
    // the town after the ship: the birds have gone quiet, the bells still stir
    'town-after': { wind: .7, birds: .15, water: .4, chimes: .3 },
    sky: { wind: 1 },
    isle: { wind: .4, birds: 1, chimes: .2 },
    loom: { wind: .5, birds: .5, water: .2 },
    chime: { wind: .4, birds: .6, chimes: .9 },
  },
};

/** which mood and place each story beat sounds like (null mood: the music rests) */
export const FIRST_WORDS_BEAT_SOUND: Record<string, { mood: string | null; place: string }> = {
  meet: { mood: 'town', place: 'town' },
  attack: { mood: null, place: 'town' },
  spark: { mood: 'tension', place: 'town-after' },
  skiff: { mood: 'tension', place: 'town-after' },
  puzzle: { mood: 'puzzle', place: 'town-after' },
  fly: { mood: 'flight', place: 'sky' },
  isle: { mood: 'isle', place: 'isle' },
  'to-loom': { mood: 'isle', place: 'isle' },
  loom: { mood: 'loom', place: 'loom' },
  'loom-puzzle': { mood: 'puzzle', place: 'loom' },
  'loom-done': { mood: 'loom', place: 'loom' },
  'to-chime': { mood: 'loom', place: 'loom' },
  chime: { mood: 'chime', place: 'chime' },
  'chime-puzzle': { mood: 'puzzle', place: 'chime' },
  'chime-done': { mood: 'chime', place: 'chime' },
};

// ── (task SN1) the run's sound: the director (called by the soundscape every tick) and the cues re-voiced by what is
// happening. It reads the run (window.__vlRun, src/first-run.ts) and the play (window.__vlPlay, src/city/play.ts); it changes
// neither. docs/DIRECTING.md 5: the Warden is heard as things going quiet. ──

/** what a made thing is made of, by its word (then by its kind) */
export const MADE_MATERIAL: Record<string, Material> = {
  kite: 'cloth', flag: 'cloth', sail: 'cloth', banner: 'cloth', scarf: 'cloth', ribbon: 'cloth', cloth: 'cloth', blanket: 'cloth', tent: 'cloth', cape: 'cloth', balloon: 'cloth', parachute: 'cloth', umbrella: 'cloth', hat: 'cloth', net: 'cloth',
  glass: 'glass', flower: 'glass', lily: 'glass', bottle: 'glass', window: 'glass', bell: 'glass', cup: 'glass', mirror: 'glass', jar: 'glass', crystal: 'glass', ice: 'glass',
  boat: 'wood', raft: 'wood', bridge: 'wood', ladder: 'wood', chair: 'wood', table: 'wood', box: 'wood', door: 'wood', cart: 'wood', wheel: 'wood', plank: 'wood', stick: 'wood', tree: 'wood', barrel: 'wood', fence: 'wood', ship: 'wood', house: 'wood', swing: 'wood', drum: 'wood', stairs: 'wood', bench: 'wood', oar: 'wood',
  bird: 'wings', heron: 'wings', owl: 'wings', butterfly: 'wings', bat: 'wings', gull: 'wings', dragon: 'wings', bee: 'wings', moth: 'wings', swan: 'wings', duck: 'wings', eagle: 'wings', crow: 'wings', dove: 'wings', goose: 'wings', hawk: 'wings', parrot: 'wings',
  fish: 'water', frog: 'water', whale: 'water', rain: 'water', wave: 'water', fountain: 'water', puddle: 'water', river: 'water', lake: 'water', cloud: 'water', turtle: 'water', otter: 'water',
  rock: 'stone', stone: 'stone', wall: 'stone', tower: 'stone', castle: 'stone', statue: 'stone', mountain: 'stone', hill: 'stone',
  star: 'light', moon: 'light', sun: 'light', lantern: 'light', lamp: 'light', light: 'light', firefly: 'light', candle: 'light', fire: 'light', spark: 'light',
};
const KIND_MATERIAL: Record<string, Material> = { flies: 'wings', floats: 'cloth', lights: 'light', bridges: 'wood', carries: 'wood', blocks: 'stone', rings: 'glass', climbs: 'wood' };
export const materialOf = (word: string, kind?: string): Material => {
  const w = word.toLowerCase().trim(), last = w.split(/\s+/).pop() ?? w;
  return MADE_MATERIAL[last] ?? MADE_MATERIAL[last.replace(/s$/, '')] ?? (kind ? KIND_MATERIAL[kind] : undefined) ?? 'thing';
};
/** the run's sound over time (seconds; levels 0 … 1 of the bed) */
export const RUN_SOUND = {
  /** the words leave: the held note gives way to the thin line over this long */
  empty: 3.2,
  /** she goes: the warm tone is cut this long after 'gone' (she is gone in his light) */
  warmCut: 1.2,
  /** (task AV5) control returns in silence, then the bed comes back after this long, trimmed to `bed` and rising to
   *  `bedLater` over `bedSecs` (thinner and lower than the morning) */
  back: 1.4, bed: .55, bedLater: .85, bedSecs: 75,
  /** the lab: the outdoor bed cut in this long; a low room tone under the two lines */
  lab: .6,
  /** (task SN2) the title's lab room comes up over this long at the first touch; it is the same room under Start, the two lines and
   *  the lab's last shot, and it is cut in `roomCut` as the film's text goes */
  roomIn: 2.4, roomCut: .2,
  /** (task SN2, W03) their speech: how many go on talking once the Warden is listened to (one stops after another, `fall` a second);
   *  then each one's word is taken, at these seconds after 'take', the last one alone */
  hushed: .8, fall: .12, taken: [.2, .84, 1.48, 2.12, 2.76, 3.4, 4.04],   // (task MU1, G1225-03) `hushed`: all seven talk on while he does, at this level; then counted out, one every .64 s
  /** (task SN2, S02) inside the seal the wind, the water and the music stand back, so the threat is what is heard */
  sealTrim: .72, sealFloor: .34,
};

type RunDbg = { phase: string; step: string | null; labDone?: boolean; state: { quiet: number } };
type PlayDbg = { // (task AV5) S02
  seal?: { state: string; losses: number }; inward?: { open: boolean };
  things: { word: string; kind: string; members: number; props: Record<string, number> }[]; riding: boolean; blocks: [string, number, number, number][]; problems: { id: string; solved: boolean; how: string | null }[] };
const win = () => (typeof window === 'undefined' ? null : window as unknown as { __vlFilm?: { playing: boolean; t: number }; __vlRun?: RunDbg; __vlPlay?: PlayDbg });
let sealWas = '';   // (task MU1)
let floor = 0, emptyK = 0, warmOn = false, warmCutAt = -1, backAt = -1, bedT = -1, wasPhase = '', wasStep: string | null = null, clock = 0;
landing.on = speed => sfx.block(Math.min(1, speed / 4));   // (task FS1, CR3c-06) letter blocks meeting the stone: each is heard as it lands, told by the block itself
let folkK = 1, takeAt = -1, takenN = 0, sealK = 0, lastUp = false; // (task SN2)
function runSound(s: Soundscape, dt: number) {
  clock += dt;
  tickLivingSounds(dt, s, materialOf);   // (task MU1, for SD1, FT1) his steps, his scarf and breath, the things he makes; it is silent by itself in the title, the film and the lab
  if (SCORE) runScore(s, dt, FILM.cast.handover.at);   // (task MU1) before the title's and the film's early returns
  const R = win()?.__vlRun, phase = R?.phase ?? 'off', step = R?.step ?? null;
  // The film owns the room and sky. Bring up the same live court under the final tie.
  const film = win()?.__vlFilm, app = typeof document === 'undefined' ? null : document.getElementById('app');
  // (task SN2, F15, title) the title and the film's first lines are the same lab: its room, and nothing of the town. (The town's bed,
  // birds and music used to play under the black page until the film's own clock began.)
  if (!film?.playing && (app?.classList.contains('vl-film') || document.querySelector('.title-screen:not(.over-world)'))) { s.bed(0, .3); s.room(1, RUN_SOUND.roomIn); s.folk(null); wasPhase = 'film'; return; }
  if (film?.playing) {
    s.bed(Math.min(1, Math.max(0, (film.t - (FILM.cast.handover.at - 2.2)) / 3.4) /* (task HA1) */), .09);
    s.room(film.t < FILM.lab.clear ? 1 : 0, RUN_SOUND.roomCut);
    wasPhase = 'film';
    return;
  }
  if (wasPhase === 'film') s.bed(1);
  if (phase === 'scene') {
    // the quiet comes one thing at a time as the run asks (its own pace), and does not come back until control does
    floor = Math.max(floor, R?.state.quiet ?? 0);
    if (step && ['take', 'drain', 'refuse', 'give', 'fall', 'gone', 'after'].includes(step)) emptyK = Math.min(1, emptyK + dt / RUN_SOUND.empty);
    if (step === 'give' && !warmOn && warmCutAt < 0) { warmOn = true; s.warm(true); }
    if (step === 'gone' && wasStep !== 'gone') warmCutAt = clock + RUN_SOUND.warmCut;
    if (warmCutAt > 0 && clock >= warmCutAt && warmOn) { warmOn = false; s.warm(false, true); }
  } else if (wasPhase === 'scene' && phase === 'after') {
    // (task AV5) W08. Let the pause survive the return of control.
    backAt = clock + RUN_SOUND.back;
  }
  if (backAt > 0 && clock >= backAt) { backAt = -1; floor = 0; emptyK = 0; bedT = 0; if (warmOn) { warmOn = false; s.warm(false); } }
  if (phase !== 'scene' && backAt < 0 && floor > 0 && wasPhase !== 'scene') floor = 0;
  // (task SN2, S02) inside the seal: the town stands back while the words come at him
  const S2 = win()?.__vlPlay, inSeal = !!S2?.inward?.open || S2?.seal?.state === 'exchange'; sealK += ((inSeal ? 1 : 0) - sealK) * Math.min(1, dt / .5); if (sealK < .01) sealK = 0;
  s.floor(Math.max(floor, RUN_SOUND.sealFloor * sealK)); s.trim(1 - RUN_SOUND.sealTrim * sealK, SCORE ? 1 : 1 - .9 * sealK); /* (task MU1: the pool and the seal have music of their own) */ s.empty(emptyK);
  if (bedT >= 0) { bedT += dt; s.bed(RUN_SOUND.bed + (RUN_SOUND.bedLater - RUN_SOUND.bed) * Math.min(1, bedT / RUN_SOUND.bedSecs), 2); }
  if (phase === 'gate' && wasPhase !== 'gate') {
    if (!SCORE) s.theme('first-word', 'warm', { level: .48, delay: 1.3 });   // (task MU1: the score has it)
  }
  // the lab is indoors: the outdoor bed cut before its lines, a low room under them
  // (task SN2) and once that shot is over the world is heard again under the last picture, with his theme as the name comes (it stayed in the lab)
  if (phase === 'end' && !R?.labDone) { s.bed(0, RUN_SOUND.lab); s.room(1); s.empty(0); } else s.room(0, .8);
  if (phase === 'end' && R?.labDone && !lastUp) { lastUp = true; bedT = -1; s.bed(1, 2.5); s.theme('first-word', 'warm', { level: .7, delay: 3.4, wait: 6 }); }
  // (task SN2, W03) the people. In the morning they talk; as the Warden is listened to one after another stops; then the words of those
  // still talking are taken out of their mouths, and nobody is heard until they have them back
  if (phase === 'scene') {
    const i = step ? ['hush', 'offer', 'joke', 'either', 'stung', 'dome'].includes(step) ? 1 : ['take', 'drain', 'refuse', 'give', 'own', 'mine', 'look', 'seen', 'fall', 'gone', 'loss', 'after'].includes(step) ? 2 : 0 : 0;
    if (i === 1) folkK = Math.max(RUN_SOUND.hushed, folkK - dt * RUN_SOUND.fall);
    if (i === 2) { if (takeAt < 0) { takeAt = clock; takenN = 0; } const n = RUN_SOUND.taken.length; while (takenN < n && clock - takeAt >= RUN_SOUND.taken[takenN]) { s.taken(n - 1 - takenN); takenN++; } folkK = Math.min(folkK, RUN_SOUND.hushed); /* (task MU1, G1225-03) whose voice it is goes silent as its tone begins; the last leaves nothing */ }
    s.folk(i === 2 ? 1 - takenN / RUN_SOUND.taken.length : 1, 7 * folkK); /* (task MU1: 1.7; the talk is what is heard once the music has gone, so it is known whose voices go) */ // (nothing else is left to cover them)
  } else if (phase === 'after' || phase === 'gate' || phase === 'end') { folkK = 0; s.folk(0); }
  else { folkK = 1; takeAt = -1; s.folk(null); }
  wasPhase = phase; wasStep = step;
  const P = win()?.__vlPlay;
  { const st = P?.seal?.state ?? ''; if (st === 'won' && (sealWas === 'exchange' || sealWas === 'between')) sealGives = true; else if (st !== 'won') sealGives = false; sealWas = st; }   // (task MU1, AS1226-09)
  if (P?.seal?.state !== 'exchange') { sealBeat = 0; sealLosses = P?.seal?.losses ?? 0; } // (task AV5) S02
}

// the cues re-voiced by what is happening (sfx.route): nothing cheerful in the Warden's scene; a made thing by its
// material; a solve its small cadence (a latch clicks first); a ride on an air thing lifts; letters loosen silently and
// knock as they land; a word read is kept with one low note
let wasRiding = false;
let sealBeat = 0, sealLosses = 0; // (task AV5) S02
let sealGives = false;   // (task MU1, AS1226-09) it has just been won, and has not opened yet
sfx.route((name, args) => {
  const w = win(), R = w?.__vlRun, P = w?.__vlPlay;
  if (w?.__vlFilm?.playing || (R?.phase === 'end' && !R.labDone)) return null;
  if (document.getElementById('app')?.classList.contains('vl-film')) return null; // (task SN2, F15) nothing of the play under the film's black
  // (task SN2) nor over the lab's title: the hidden town's hung bells rang there as its people brushed them. Only the title's own sounds
  if (!['tick', 'tap', 'glitch', 'whoosh'].includes(name) && document.querySelector('.title-screen:not(.over-world)')) return null;
  if (R?.phase === 'scene') {
    if (name === 'chime') return R.step === 'dome' || R.step === 'stung' ? ['dome', []] : ['swell', [.36]]; // (task SN2, W03: the step's name follows its start)
    if (name === 'hum') return ['hum', [.25]];
    return null;
  }
  if (!P) return undefined;
  // (task AV5) S02. The last threat calls hmm before leaving the exchange.
  if (P.seal?.state === 'exchange') {
    if (name === 'whisper') return ['advance', [sealBeat++]];
    if (name === 'hmm' && P.seal.losses > sealLosses) {
      sealLosses = P.seal.losses;
      return ['setback', [sealLosses]];
    }
  }
  if (name === 'lift' && sealGives) { sealGives = false; return ['opens', []]; }   // (task MU1, AS1226-09) the circle opens: it had the sound a small thing lifts with
  // Incidental proximity and collection bells can stack on the same frame.
  if (name === 'bell') return ['bell', [args[0], .17 * Number(args[1] ?? 1), args[2]]];
  if (name === 'catch' && R?.phase === 'play') return ['kept', []];
  if ((name === 'cadence' || name === 'chime') && SCORE && wordSoon()) return null;   // (task MU1) his own four notes are coming
  if (name === 'chime') return ['kept', []];
  if (name === 'speak') return ['syllable', []];
  if (name === 'thud') return ['knock', [.8]];
  if (name === 'fanfare') return ['cadence', []];
  if (name === 'whoosh') {
    const riding = P.riding, began = riding && !wasRiding; wasRiding = riding;
    if (began) { const t = P.things[P.things.length - 1]; if (t && ((t.props.flies ?? 0) >= .5 || (t.props.floats ?? 0) >= .5 || (t.props.carries ?? 0) >= .5)) return ['lift', []]; }
    return ['air', []];
  }
});
