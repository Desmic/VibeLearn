import { buildDuel, type DuelSave } from './city/duel';
import { buildFlightSchool } from './city/flight-school';
import { whenTownGateStands } from './city/town-shapes';   // (task TN1)
import { festivalLetter, dressFestival, postmark } from './city/festival';
import { deliveryRoute, routeLines, type Route } from './city/word-duel';
import * as T from 'three';
import { buildMiraLight } from './mira-light';
import { clearLine } from './kit/nav';
import { buildFlares } from './kit/flare';
import type { Guide } from './guide';
import { buildSkiffPuzzle, PILOT_STONE, type LearningEvent } from './speech-puzzle';
import { buildIsland } from './island';
import { loadKit, loadProp } from './kit/kit';
import { lambertize } from './painted';
import { createWorld } from './kit/world';
import { SKY_ROUTE } from './worlds/sky-route';
import { LOOM_ISLE } from './worlds/loom-isle';
import { CHIME_ISLE } from './worlds/chime-isle';
import { STOP3_STORY, prepareChimeRules, CHIME_STATION, CHIME_RULES, WARMTH_T, CHIME_CONSOLE, CHIME_LOCK_STATION, CHIME_LOCK_RULES, CHIME_BARD_STATION, CHIME_BARD_RULES, CHIME_SAYINGS, CHIME_CALLS, CHIME_KNOT_STATION, CHIME_KNOT_RULES } from './worlds/stop3-chime';
import { buildChime } from './chime';
import type { Townsperson } from './townsfolk-rig';
import type { Look } from './kit/body-kit';
import { TAVI_LOOK, ORIEL_LOOK } from './worlds/first-words-looks';
import { BELLWEATHER_PROPS } from './worlds/bellweather-props';
import { sfx } from './sfx';
import { naniteSkin } from './kit/nanite-skin';
import { buildNaniteSwarm } from './kit/nanite-swarm';
import { buildSkySurf } from './city/sky-surf';
import { buildFlight, type FlightResult } from './flight';
import { BLOSSOM_FAN, BLOSSOM_PRACTICE, LOOM_FAN, CHIME_FAN, FAN_STARS, WARM_SKY, hopLane, loopLane } from './worlds/first-words-flight';
import { fanVerdict } from './kit/fan-gates';
import { save, type Checkpoint } from './save';
import { createScriptRunner, validateScript } from './kit/story-script';
import { FIRST_WORDS_L1, STORY_CLUES } from './worlds/first-words-story';
import { station } from './worlds/first-words-stations';
import { STOP2_STORY, LOOM_STATION, LOOM_RULES, LOOM_FIT_ROUTE, prepareLoomRules, LOOM_RING_STATION, LOOM_RING_RULES, LOOM_RING_REACT, LOOM_SAYINGS, LOOM_RING_CALLS, KNOT_STATION, KNOT_RULES, KNOT_SAYINGS } from './worlds/stop2-loom';
import { ladderRoute } from './kit/ladder';
import { buildSayings, sayingsInWorld, type BuiltSayings } from './kit/sayings';
import { createStation, stationActs } from './kit/station';
import { createPeal, type PealState } from './kit/peal';
import { buildPealBells } from './kit/peal-bells';
import { FIRST_WORDS_PEAL } from './worlds/first-words-peal';
import { bigSayFor, buildSkyWriting, type CastFacts } from './kit/big-say';
import { hitStop } from './kit/hitstop';
import { FIRST_WORDS_BIG_SAY } from './worlds/first-words-bigsay';
import { entityAt } from './kit/dress';
import { buildLoom } from './loom';
import { buildEcho } from './echo';
import { anomalyFlag, buildEngine, ZIP_AWAKE, type Hear } from './engine-holo';
import { buildVoiceMoment } from './voice-moment';
import { buildFinds } from './kit/finds';
import { FIRST_WORDS_FINDS } from './worlds/first-words-finds';
import { GAME } from './game';
import { createSwingers } from './kit/swing';
import { loadBodyKit, assembleLook } from './kit/body-kit';
import { clearSight } from './canopy';
import { tickHolo, beam as holoBeam, sparks as holoSparks, glyph, HOLO } from './kit/holo';
import { buildSpotRing } from './kit/spot-ring';
import { ZIP_CLARITY } from './worlds/first-words-voice';
import { ZIP_FORM } from './zip-rig';   // (task P1-Z: Zip's chest and head heights at 1.05 m)
import { buildFarNet } from './kit/far-net';
import { DEMO_END } from './worlds/first-words-demo';
import { BLOSSOM_ISLE } from './worlds/blossom-isle';
import { MIRA_MARKS } from './worlds/first-words-marks';
import { buildLeftLantern, buildLightFlight } from './kit/left-lantern';
import { buildWindowFigure } from './kit/silhouette';
import { FIRST_WORDS_MOON, FIRST_WORDS_MOODS } from './worlds/first-words-moods';
import type { Mood } from './kit/sky-mood';
import { portalOn, WARDEN_EXIT } from './worlds/first-words-portal';   // (task W1: the Warden leaves through his ring, ?portal=1)
import { buildWardenPortal } from './portal/warden-portal';
import { buildLabCutin } from './title';
import { LAB_CUTINS, LAB_STATUS } from './worlds/first-words-lab';
import { buildCourtWarden } from './warden-figure';
import { buildFirstRun, type FirstRun } from './first-run';
import { REPERTOIRES as MORNING_REPS /* (task ST1) */, WARDEN_COURT, WARDEN_TAKES } from './worlds/first-words-court-acting';
import { WAKE, MORNING_WORDS, MORNING_NEED, FIRST_MAKE, MORNING_FOLK, SAY_SPOTS, PETAL_SPLASH, BELL_BOT, SHIELD_HOLD, ATTACK_ACTS, FIRST_CATCH, SAY_HOLD, MIRA_WORDS, MIRA_TRAY, MIRA_LADDER, MIRA_SENTENCE_STATION, MIRA_SENTENCE_RULES, MIRA_REACT, MIRA_ZIP_REACT, SHIELD_WORD, ARCH_REVEAL, ATTACK_GRAB, MOON_WATCH, ATTACK_TRADE, ATTACK_CASE, type SaySpot } from './worlds/first-words-opening';

// (task P1-S) the attack's fray (world bible 1: what nobody says frays; its colour drains): a greyed copy of the morning,
// forced over the place while the town's voices are gone (kit/sky-mood force; registered before main builds the moods)
function drainedMood(m: Mood, k: number, light: number): Mood {
  const grey = (hex: string) => { const c = new T.Color(hex), h = { h: 0, s: 0, l: 0 }; c.getHSL(h); return '#' + c.setHSL(h.h, h.s * (1 - k), h.l * (1 - .12 * k)).getHexString(); };
  const out = { ...m } as Record<string, unknown>;
  for (const [key, v] of Object.entries(m)) if (typeof v === 'string' && v.startsWith('#')) out[key] = grey(v);
  return { ...(out as unknown as Mood), sunIntensity: m.sunIntensity * light, glowStrength: m.glowStrength * light, hemiIntensity: m.hemiIntensity * light, exposure: m.exposure * (1 - .1 * k),
    lamps: 0, fireflies: 0, streams: 1, hue: (m.hue ?? 0) * (1 - k), rimK: (m.rimK ?? 0) * light, inscatterK: (m.inscatterK ?? 0) * light };
}
if (!FIRST_WORDS_MOODS.drained) FIRST_WORDS_MOODS.drained = drainedMood(FIRST_WORDS_MOODS.morning, ATTACK_TRADE.drain.k, ATTACK_TRADE.drain.light);
import { crossed, revealYaw, warmsIn } from './kit/reveal';
import { buildMadeThings } from './kit/made-things';
import { ERA_NEW, ERA_COMPILE, ERA_SIGNAL } from './worlds/first-words-era';
import { buildSignalRings, signalSeam } from './kit/signal-bells';
import { quality } from './quality';
import { buildSayMarker } from './kit/say-marker';
import { buildLoopBot } from './kit/loop-bot';
import { buildSilhouette } from './kit/silhouette';
import { SPIRE } from './worlds/first-words-spire';
import { ECHO_SOURCES, ECHO_NEEDED, ECHO_SKIFF_RULES, ECHO_SKIFF_STATION, ECHO_REACT, type EchoContent } from './worlds/first-words-echo';
import { ladderEngine } from './kit/ladder';
import { buildLoud } from './loud';
import { createRareWords } from './kit/rare-words';
import { FIRST_WORDS_RARE } from './worlds/first-words-rare';
import { FIRST_WORDS_LOUD } from './worlds/first-words-loud';
import type { HushCue } from './painted-life';   // (task WC1: the square going quiet)
import './opening-film';   // (task FL1: the opening film registers itself: ?film=1, window.__vlFilm)
import './lab-scene';      // (task FL1: the lab's last shot registers itself: ?lab=1, window.__vlLab)

// Level 1 story controller. One goal at a time, always with a beacon; the
// player acts through one context button. What the story says (lines,
// thoughts, goals, checkpoints, stars) is data in `worlds/first-words-story.ts`;
// this file keeps what it does (cutscene, spark chase, flight).
//   meet Mira → hang the lantern → the attack (skippable) → find the spark
//   → wake the skiff (speech 1) → fly → Blossom Isle gate + relay (speech 2)
// `?beat=skiff|isle|to-loom` starts later for testing; `?story=0` is free walking.

interface Opts {
  guide: Guide; host: HTMLElement; zip: () => T.Vector3;
  /** Zip's facing (yaw: he faces along -sin, -cos); given, word and thing prompts follow where he faces (task K5) */
  zipYaw?: () => number;
  teleport: (x: number, z: number, yaw: number) => void; dim: (k: number) => void; aspect: () => number;
  addBox: (a: number, b: number, c: number, d: number) => object; removeBox: (b: object) => void;
  solid: (x: number, z: number, r: number) => void; addWalk: (x: number, z: number, r: number) => void;
  onEvent?: (e: LearningEvent) => void; walkable: (x: number, z: number) => boolean;
  ride: (p: T.Vector3 | null, yaw: number, lean?: number) => void; input: () => { x: number; y: number };
  // Zip has left the town: hide it (and its costs) and add the island's camera blockers
  enterIsland: (cameraBlockers: T.Object3D[]) => void; /** (task ST4) */ leaveIsland?: () => void;
  adopt?: (root: T.Object3D, cameraBlockers: T.Object3D[]) => void; density?: number; grass?: number;
  setGround?: (y: number) => void;   // the height Zip stands at (islands can sit higher)
  /** hold a time of day over the place's own (kit/sky-mood force): name, how much (0 … 1); null releases */
  moodForce?: (name: string | null, k?: number) => void;
  /** what Zip feels (his visor eyes and ears: zip-rig.ts); null: his usual face */
  zipFeel?: (name: string | null) => void;
  /** Zip shape-shifts (he is nanites, zip-rig.ts): his chest opens, his hand becomes a cage, he grows wings */
  zipShift?: (form: 'chest' | 'cage' | 'wings' | 'signal', on: boolean) => void;
  /** a flash of his engine's light through his chest (a word or a spark going in), 0 … 1 */
  zipPulse?: (k: number) => void;
  zipNote?: (reply: boolean) => void;
  /** a person of the world (animated, seeded look), for isles with their own folk; null without the body kit */
  person?: (seed: number, look?: Look) => Townsperson | null;
  camera: T.Camera;
  /** how far the camera can go from `from` toward `to` before something solid */
  cameraClear?: (from: T.Vector3, to: T.Vector3) => number;
  /** the player asked for reduced motion: directed flourishes are skipped (the outcome is the same) */
  reduced?: () => boolean;
  /** compile the materials of these named objects now (kit/warm.ts), before they are first shown */
  warm?: (names: string[]) => void;
  /** the Peal's rank kept on Zip: `n` lit bells on his scarf (zip-rig.ts); `ring`: the new ones swing */
  zipCharms?: (n: number, ring?: boolean) => void;
  /** ease the player's own camera toward a yaw for a moment (`secs`, closing the angle at `rate` per second); any look
   *  input cancels it at once (kit/reveal.ts) */
  ease?: (yaw: number, secs: number, rate: number) => void;
  /** the soundscape's music layers (kit/soundscape.ts): one joins per step of the Peal and stays; `cue`: a story moment's
   *  written theme, by name (worlds/first-words-sound.ts cues, task P1-M) */
  /** (task SC2) Zip's head turns to a point (null: his own); his words taken (his patterns go nearly out) or back */
  zipLook?: (w: T.Vector3 | null) => void; zipVoice?: (taken: boolean) => void;
  music?: { add: (layer: string) => boolean; clear: () => void; cue?: (id: string, opts?: { step?: number; key?: number; pan?: number }) => void;
    /** (task WC1) hold the score down to a level over some seconds (1: back as written) */
    hold?: (level: number, secs: number) => void };
}
type Beat = 'run' | 'meet' | 'attack' | 'spark' | 'skiff' | 'puzzle' | 'fly' | 'isle' | 'to-loom' | 'loom' | 'loom-puzzle' | 'loom-done' | 'to-chime' | 'chime' | 'chime-puzzle' | 'chime-done';

// Fixed staging at the outlook: Zip's mark facing Mira, and a camera that sees
// both of them against the open sky (the outlook sits under a canopy).
const ZIP_MARK = new T.Vector3(3.4, .13, -9.4), ZIP_FACE = -.886, CAM = new T.Vector3(3.3, 1.9, -5.4);
const SKIFF_ST = station('wake-skiff');
const aimV = new T.Vector3();   // the camera's look, for prompts that follow the player's aim (kit/target.ts)
export const SPARK_AT = new T.Vector3(-2, .13, 1.5);   // in the bell garden, by the pink bed
// the bell frame stands over the garden's north entrance (the passage from the outlook)
const BELL_FRAME = new T.Vector3(1.25, .13, -2.1);

export function buildStory(scene: T.Scene, o: Opts) {
  const g = o.guide;
  const cityLevel = new URLSearchParams(location.search).get('level') === 'city';
  // (task SC2) the first level as one run (src/first-run.ts): the default start on the city level; run=0, play=old or a
  // `beat` to test from start as before
  const runMode = cityLevel && new URLSearchParams(location.search).get('play') !== 'old' && new URLSearchParams(location.search).get('run') !== '0' && !new URLSearchParams(location.search).get('beat');
  let run: FirstRun | null = null;
  const letter = cityLevel && new URLSearchParams(location.search).get('play') === 'old' ? festivalLetter(scene) : null;   // (task PF2) the play (src/city/play.ts) owns Mira's page; play=old: the story's
  const school = cityLevel ? buildFlightSchool(scene) : null;
  const festival = cityLevel ? dressFestival(scene) : null;
  let delivered: Route | null = null, inSeal = false;
  const duel = cityLevel ? buildDuel(scene, o.host, () => save.set('skiff'), () => {
    inSeal = false;
    launchSkiff();
  }) : null;
  if (cityLevel) save.keep('mooring', () => ({ delivered, inSeal, duel: duel?.checkpoint }));
  const skiff = buildSkiffPuzzle(scene, { guide: g, host: o.host, solid: o.solid, onEvent: o.onEvent, aspect: o.aspect });
  const isle = buildIsland(scene, { guide: g, host: o.host, camera: o.camera, walkable: o.walkable, addBox: o.addBox, removeBox: o.removeBox, solid: o.solid, addWalk: o.addWalk, onEvent: o.onEvent, onOpen: () => save.set('gate-open'), onMiss: () => {}, onDone: () => toLoom(), setGoal: (t, b, a) => goal(t, b, a), adopt: o.adopt, density: o.density, grass: o.grass });
  // the next island on the route, dressed from its own world spec (seen from Blossom Isle)
  // the sky beyond Bellweather: the next island and generated scenery islands
  // along the flight, shown only once Zip is in the air or on the islands
  const world = createWorld(scene, loadKit('nature-meadow'), { density: o.density, grass: o.grass, props: BELLWEATHER_PROPS, adopt: o.adopt });
  world.show('next', false); world.show('route', false); world.show('next2', false);
  // the Warden's engine on the horizon, where the ship took Mira: a net like Zip's, but vast, its
  // activations climbing it day and night. Seen from the town from the start; nearer each isle.
  const FLIGHT_THOUGHTS = ['ring-1', 'ring-veteran', 'ring-reply', 'rude', 'warden-flight', 'spire-first', 'engine-why', 'voice-is-engine'];
  const dn = o.density ?? .8, spire = buildFarNet(scene, { ...SPIRE, layers: dn >= 1 ? 24 : dn >= .8 ? 20 : 14, perLayer: dn >= 1 ? 120 : dn >= .8 ? 84 : 48 });
  (window as unknown as { __vlSpire?: typeof spire }).__vlSpire = spire;
  let spireAt = 0;   // it thinks, now and then: a wave of light from the foot to the crown
  world.add(LOOM_ISLE, 'next');
  world.add(CHIME_ISLE, 'next2');   // built once Zip is on Loom Isle (seen from there, the next isle on)
  for (const spec of SKY_ROUTE) world.add(spec, 'route');
  let skyShown = false;
  // the wind rings remind Zip of a certain old superhero game; the Warden has played it too
  const flight = buildFlight(scene, { guide: g, input: o.input, ride: o.ride, view: () => o.camera as T.PerspectiveCamera,
    onRing: n => { if (n === 1) story.thinkOnce('ring-1'); if (n === 3 && story.thinkOnce('ring-veteran')) later(4.5, () => story.thinkOnce('ring-reply')); },
    onLand: () => spire.surge(), onSpotted: () => { story.thinkOnce('rude'); story.thinkOnce('warden-flight'); },
    // an odd word's detour: Zip's quip as the crosswind takes the skiff out past its side isle (each once)
    onDetour: (w, d) => { if (d.quip) g.thinkOnce('detour-' + w, d.quip, 'zip', { react: true }); loud.detour(w, d.isle); } });   // (a misfire card too: task J2)   // (at once: it came a fork late behind the queue)
  // a fan flight's stars (task B2): the fan read (the likely line steered through, or an odd word found and come back
  // from), and the narrowest gate threaded, or (with drones) never spotted once they had a fair chance
  // (task J2: and the verdict itself, `v`, for the flight's combos and its stop's rank: loud.landed)
  const fanStars = (r: FlightResult) => {
    const v = fanVerdict(r.picks ?? []);
    const fan = v.likelyLine ? FAN_STARS.likely : v.odd ? FAN_STARS.odd(v.odd.word === BLOSSOM_FAN.end ? BLOSSOM_FAN.endLabel : v.odd.word) : '', narrowText = v.narrow ? FAN_STARS.narrow(v.narrow.word, Math.round(v.narrow.p * 100)) : '';
    // (task P1-X) the lines' results in plain words: how many forks the player steered (the rest the wind chose)
    const forks = (r.picks ?? []).filter(p => p.gates > 1), low = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
    return { v, read: v.read, narrow: !!v.narrow, fan, narrowText, vars: { fan, narrow: narrowText, fanl: low(fan), narrowl: low(narrowText), steered: FAN_STARS.steered(forks.filter(p => p.yours).length, forks.length), drones: FAN_STARS.drones(r.spotted, r.fair) } };
  };
  // the warmth the sky's gates follow: as the engine read it, until the dial is found at Stop 3; then where it was left
  const skyHeat = () => chimeSt.state.phase === 'done' ? WARMTH_T[chimeSt.state.warmth as keyof typeof WARMTH_T] ?? 1 : 1;
  g.setThinker(o.zip);
  // townsfolk (for Zip's NPC suspicions) and idle tracking
  const folk = (scene.getObjectByName('painted-life')?.children ?? []).filter(c => c.userData.fade && c.name !== 'Mira');
  let firstNpc: T.Object3D | null = null, npcAt = 0, idleT = 0; const lastZip = new T.Vector3(), lookNow = new T.Vector3(), lookWas = new T.Vector3(), IDLE_NAG = 90;
  const mira = scene.getObjectByName('Mira'); if (mira) mira.userData.quiet = true;
  const miraAt = mira ? mira.position.clone() : new T.Vector3(5.3, .13, -10.95);
  const swallow = buildMiraLight(scene, o.walkable), palm = new T.Vector3(), hand = mira?.getObjectByName('HandR');
  let lightPath: [number, number][] | null = null, guiding = false;
  // who can speak from where: speech bubbles and barks sit over these points (guide.anchor)
  const headOf = (o3: T.Object3D | null | undefined, y: number, out = new T.Vector3()) => () => o3 && o3.visible ? out.copy(o3.position).setY(o3.position.y + y * o3.scale.y) : null;
  const miraHead = headOf(mira, 2.0);
  g.anchor('Mira', () => letter && !delivered && letter.ready ? letter.at : swallow.callAt() ?? miraHead());
  // two neighbours near the outlook react out loud to the attack
  const byMira = [...folk].sort((a, b) => a.position.distanceToSquared(miraAt) - b.position.distanceToSquared(miraAt));
  g.anchor('Neighbour', headOf(byMira[0], 2.0)); g.anchor('Gardener', headOf(byMira[1], 2.0));
  // their mouths move with their voices (kit/face-rig.ts)
  ([[byMira[0], 'Neighbour'], [byMira[1], 'Gardener']] as const).forEach(([o3, who]) => { const p = o3?.userData.person as Townsperson | undefined; if (p) p.speaker = who; });
  // the morning's own people (worlds/first-words-opening.ts MORNING_FOLK): the baker in front of Zip as he wakes, the
  // (task PL4) the play's people by the pool are made by the same hand (null until the body kit is in)
  (window as unknown as { __vlPerson?: unknown }).__vlPerson = o.person;
  // child at the outlook. Placed once the body kit is in (o.person gives null until then); they live with the town
  const morningFolk = new Map<string, Townsperson>(), folkHead = new T.Vector3();
  for (const f of MORNING_FOLK) g.anchor(f.speaker, () => { const p = morningFolk.get(f.id); return p && p.root.visible ? p.headTop.getWorldPosition(folkHead).setY(folkHead.y + .2) : null; });
  const placeFolk = () => {
    if (morningFolk.size === MORNING_FOLK.length || !o.person) return;
    for (const f of MORNING_FOLK) {
      if (morningFolk.has(f.id)) continue;
      const p = o.person(f.seed); if (!p) return;
      p.root.position.set(f.at[0], .13, f.at[1]); p.root.rotation.y = f.face; p.root.scale.setScalar(f.scale); p.speaker = f.speaker;
      (scene.getObjectByName('painted-life') ?? scene).add(p.root); o.solid(f.at[0], f.at[1], .36 * f.scale); morningFolk.set(f.id, p); (p as unknown as { idle?: (n: unknown) => void }).idle?.((MORNING_REPS as Record<string, unknown>)[f.id] ?? null);   // (task ST1, V2-34)
    }
  };
  const tickFolk = (dt: number) => {
    placeFolk(); const z = o.zip();
    // (task WC1) at the Warden's question they go still too, in turn with the square (nearest the Eye first): the baker looks
    // at the loaf in her hands, the child at the ground; when he lifts their voices their faces ease and turn up to him
    const hush = caseT >= 0 ? (life() as { hush?: HushCue | null } | undefined)?.hush ?? null : null;
    if (hush) caseT += dt;
    let i = 0; for (const [id, p] of morningFolk) {
      const near = Math.hypot(z.x - p.root.position.x, z.z - p.root.position.z) < 6;
      const stilled = !!hush && caseT >= hush.after + (1.5 + i++) * hush.gap;
      if (stilled && hush!.eased) { p.feel('eased'); p.lookAt(tmp.copy(ship.position)); }
      else if (stilled) { p.feel('lost'); const y = p.root.rotation.y, k = id === FIRST_MAKE.who ? .42 : .9; p.lookAt(tmp.set(p.root.position.x - Math.sin(y) * k, p.root.position.y + (id === FIRST_MAKE.who ? 1.0 : .2), p.root.position.z - Math.cos(y) * k)); }
      else p.lookAt(near ? tmp.copy(z).setY(z.y + 1.2) : null);
      p.update(dt, 0, !!o.reduced?.(), stilled ? 1 : 0);
    }
  };

  // attack props: the Warden's ship, its beam, and Zip's spark
  const ship = new T.Group(); ship.visible = false; scene.add(ship); let shotSkiff: T.Object3D | null | undefined;
  const hullMat = new T.MeshLambertMaterial({ color: '#2a1f40', emissive: '#4a2f7a', emissiveIntensity: .4 });
  const hull = new T.Mesh(new T.CapsuleGeometry(.9, 2.6, 6, 16), hullMat); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, .7); ship.add(hull);
  let eye: T.Object3D = new T.Mesh(new T.SphereGeometry(.28, 16, 10), new T.MeshBasicMaterial({ color: '#c89bff' })); eye.position.set(0, -.55, .45); ship.add(eye);
  // the authored ship (authoring/props/build_warden_ship.py) replaces the capsule when it loads:
  // all ears, one eye and a hatch underneath; its origin is the hatch, where the beam starts
  // (task SC1) in the city the Warden comes himself, as painting 41 has him (src/warden-figure.ts): no ship
  const courtWarden = cityLevel ? buildCourtWarden() : null;
  if (courtWarden && !runMode) { hull.visible = eye.visible = false; ship.add(courtWarden.root); eye = courtWarden.heart; } else if (courtWarden) hull.visible = eye.visible = false;
  if (!courtWarden) loadProp('warden-ship').then(model => {
    lambertize(model);
    const glowMat = new T.MeshBasicMaterial({ color: '#c89bff', side: T.DoubleSide }), eyeMat = new T.MeshBasicMaterial({ color: '#f0e2ff' });
    model.traverse(c => { const m = c as T.Mesh; if (!m.isMesh) return; if (/^ShipHull/.test(m.name)) { const l = m.material as T.MeshLambertMaterial; l.emissive.set('#3a2266'); l.emissiveIntensity = .55; } else if (/^Ship(Glow|Hatch)/.test(m.name)) m.material = glowMat; else if (/^ShipEye/.test(m.name)) m.material = eyeMat; });
    const e = model.getObjectByName('ShipEye'); hull.visible = eye.visible = false; if (e) eye = e;
    model.rotation.x = .18; ship.add(model);   // nose dipped: the eye looks down at the outlook
  }).catch(err => console.warn('[prop] warden ship unavailable; keeping the stand-in', err));
  // the Warden's face (R-story C; run 44: "this Warden guy", "a flying clock-bat thing"): at his first line a lit figure
  // shows in the ship's eye, a shape against its light (kit/silhouette.ts), facing whoever watches
  const wardenFace = buildSilhouette({ size: .62 }); wardenFace.sprite.renderOrder = 12; scene.add(wardenFace.sprite);
  const eyeW = new T.Vector3(), eyeR = { of: null as T.Object3D | null, r: .3 }; let faceK = 0;
  const tickFace = (dt: number, on: boolean) => {
    faceK = T.MathUtils.clamp(faceK + (on ? dt / .5 : -dt / .8), 0, 1); wardenFace.set(faceK * .96);
    if (faceK <= 0) return;
    eye.getWorldPosition(eyeW);
    if (eyeR.of !== eye) { eyeR.of = eye; eyeR.r = Math.max(.12, new T.Box3().setFromObject(eye).getSize(tmp3).length() / 2 / Math.SQRT2); }
    const r = eyeR.r;
    wardenFace.sprite.position.copy(eyeW).addScaledVector(tmp2.copy(o.camera.position).sub(eyeW).normalize(), r * 1.05);
    wardenFace.sprite.scale.setScalar(Math.max(.55, r * 2.3) * (.85 + .15 * faceK));
  };
  const beamMat = new T.MeshBasicMaterial({ color: '#b07bff', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  const beam = new T.Mesh(new T.CylinderGeometry(.5, 1, 1, 20, 1, true), beamMat); beam.visible = false; scene.add(beam);
  // (task W1, ?portal=1) his ring, his hall through it, and the attack's end restaged around it (src/portal/warden-portal.ts)
  const WP = portalOn() ? buildWardenPortal(scene, { camera: o.camera as T.PerspectiveCamera, ground: miraAt.y }) : null;
  const shipVoice = new T.Vector3(); g.anchor('Warden', () => ship.visible ? shipVoice.copy(ship.position).setY(ship.position.y + 1.4) : null);
  const bolt = new T.Mesh(new T.CylinderGeometry(.05, .05, 1, 6, 1, true), new T.MeshBasicMaterial({ color: '#ff5a74', blending: T.AdditiveBlending, transparent: true })); bolt.visible = false;   // (P1-S: the bolt is his word, "Hush.": the Blank's red)
  scene.add(bolt);
  const sparkMat = new T.MeshBasicMaterial({ color: '#fff0a8' });
  const spark = new T.Mesh(new T.IcosahedronGeometry(.13, 1), sparkMat); spark.visible = false; scene.add(spark);
  const sparkHalo = new T.Mesh(new T.SphereGeometry(.32, 16, 10), new T.MeshBasicMaterial({ color: '#ffd36b', transparent: true, opacity: .35, depthWrite: false, blending: T.AdditiveBlending })); spark.add(sparkHalo);
  const sparkFx = holoSparks(scene, 48);
  const sparkPillar = holoBeam({ color: HOLO.made, radius: .045, flow: true }); sparkPillar.mesh.visible = false; scene.add(sparkPillar.mesh);
  // ...and a ring of light on the paving under it, as wide as the catch (run 34: "nothing at ground level telling me 'here, this bit'")
  const sparkRing = buildSpotRing(scene, { color: HOLO.made, radius: 2 });

  // the town's bell-ringer bot (worlds/first-words-opening.ts BELL_BOT, kit/loop-bot.ts): a plain machine on a loop at the
  // bell frame, its one eye never blinking (R-story B: what makes Zip the odd machine). Each pull rings the bells.
  const bellBot = buildLoopBot({ every: BELL_BOT.every, ropeTop: new T.Vector3(1.1, 3.05, 0), onPull: () => { if (beat === 'meet' && o.zip().distanceTo(BELL_FRAME) < 16) bells?.nudge(.22); } });
  bellBot.root.position.set(BELL_BOT.at[0], .13, BELL_BOT.at[1]); bellBot.root.rotation.y = BELL_BOT.face;
  // (supervisor, 20 Dec) in the remade court (OA1; `oa=0` shows the old one) the grey bell-ringer machine is not seen and
  // not in the way: it was the old telling's "odd machine" and reads as a bin in painting 39's garden. Its pull still
  // sways the bells.
  const oldCourt = new URLSearchParams(location.search).get('oa') === '0';
  (scene.getObjectByName('painted-life') ?? scene).add(bellBot.root); if (oldCourt) o.solid(BELL_BOT.at[0], BELL_BOT.at[1], .36); else bellBot.root.visible = false;
  // the bell frame (authoring/props/build_festival_props.py): it gives the bell garden its name.
  // Its bells swing and ring when Zip walks under them, and all ring when the spark lands.
  let bells: ReturnType<typeof createSwingers> | null = null;
  const signal = ERA_NEW ? buildSignalRings(scene, ERA_SIGNAL) : null, seams: ReturnType<typeof signalSeam>[] = [], ringDrop = new T.Vector3(0, -.25, 0);
  // (task TN1) the bells' two posts stop him until the town's gate stands; then the bells hang from its roof and one walks freely under them
  for (const dx of [-1.5, 1.5]) { const x = BELL_FRAME.x + dx, z = BELL_FRAME.z, post = o.addBox(x - .23, x + .23, z - .23, z + .23); whenTownGateStands(() => { o.removeBox(post); }); }
  loadProp('bell-frame').then(model => {
    lambertize(model); model.position.copy(BELL_FRAME); model.name = 'bell-frame'; scene.add(model);
    // the bells too (run 36: "the bells blocked the camera completely"): between the lens and Zip they thin out like the frame
    // (once per material: the five bells share one, and a second clearSight on it breaks its shader)
    const seen = new Set<T.Material>();
    model.traverse(c => { const m = c as T.Mesh, mat = m.material as T.Material; if (m.isMesh && /^(Frame|Pennants|Bell|Rope)/.test(m.name) && !seen.has(mat)) { seen.add(mat); clearSight(mat, 'dither', { near: [.9, 2.8] } /* (task GT1, AV4-N02: a bell 1.6 m from the lens filled a third of the picture; was .5 to 1.5) */); } });
    const hung = [0, 1, 2, 3, 4].map(i => model.getObjectByName('Bell' + i)).filter((b): b is T.Object3D => !!b);
    // (task W) signal bells: brass outside, light inside; a ring pulses light out across the sky (kit/signal-bells.ts)
    const bm = hung[0] ? (((hung[0] as T.Mesh).isMesh ? hung[0] : hung[0].getObjectByProperty('isMesh', true)) as T.Mesh | undefined)?.material as T.Material | undefined : undefined;
    let bellsOnly = !!bm; model.traverse(x => { const m = x as T.Mesh; if (m.isMesh && m.material === bm && !hung.some(b => { let q: T.Object3D | null = m; while (q && q !== b) q = q.parent; return !!q; })) bellsOnly = false; });
    const seam = ERA_NEW && bm && bellsOnly ? signalSeam(bm, hung, ERA_SIGNAL) : null; if (seam) seams.push(seam);
    bells = createSwingers(hung, { reach: 1.2, oncePerPass: { leave: 1.3, rest: .08 }, apart: .22 /* (task HT1, AV4-B08: 51 strikes in 22 s, three at once) */, onRing: (i, v) => { sfx.bell([0, 2, 4, 3, 1][i] ?? i, .4 + .6 * v); if (hung[i]) (window as unknown as { __vlPlay?: { trap?: { hear?: (at: T.Vector3) => void } } }).__vlPlay?.trap?.hear?.(hung[i].getWorldPosition(new T.Vector3())); /* (task TS1) the shell hears any bell */ if (signal && hung[i]) { seam?.ring(v); signal.pulse(hung[i].getWorldPosition(new T.Vector3()).add(ringDrop), v); } } });
  }).catch(err => console.warn('[prop] bell frame unavailable', err));

  // The attack is the town's worst day: everyone stops and stares, the ground shakes, the
  // bells ring in the gust, and afterwards Bellweather talks of nothing else. Mira's sun hat
  // stays where she was taken (a mark on the world until Zip brings her home).
  const life = () => scene.getObjectByName('painted-life')?.userData as { alarm?: T.Vector3 | null; after?: boolean } | undefined;
  let shake = 0, hat: T.Object3D | null = null;
  loadBodyKit().then(kit => {
    const g = assembleLook(kit, { parts: [{ part: 'hat.wide', main: '#ead08f', accent: '#2fa79a' }] }, ['Head']);
    g.computeBoundingBox(); const b = g.boundingBox!, c = new T.Vector3(); b.getCenter(c); g.translate(-c.x, -b.min.y, -c.z);
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true;
    m.position.copy(miraAt).add(new T.Vector3(.35, .015, .25)); m.rotation.set(.18, 1.1, -.12); m.visible = !!life()?.after; m.name = 'miras-hat';
    scene.add(m); hat = m;
  }).catch(() => { /* no kit: no hat */ });
  // Zip's face through the story: a feeling held for a while, then his usual face
  // ...and his shape: the chest opens as a word goes into his speech engine (and while it is open),
  // his hand becomes a cage to hold the spark, and he grows wings to fly
  let chestUntil = -1, cageUntil = -1;
  // A word going in (run 34: his net "was decoration to me. I didn't see it do anything when I absorbed or said a
  // word"): his chest opens as the word flies at him, flares as it lands, and shuts. About 0.75 s open; the next word
  // can't be taken while one is in flight (echo.ts), so each one opens and shuts it on its own.
  let wordFrom = -1, wordUntil = -1;
  const wordTaken = () => {
    if (cityLevel && (delivered || beat === 'skiff')) cageUntil = Math.max(cageUntil, t + .86);
    wordFrom = t + .3; wordUntil = t + 1.05;
  };   // (the word flies .75 s; the chest takes .6 s to open)
  const wordIn = () => { o.zipPulse?.(1); wordUntil = Math.min(wordUntil, t + .15); };
  let feltUntil = 0; const zipFeels = (name: string | null, sec = 0) => { o.zipFeel?.(name); feltUntil = sec ? t + sec : 0; };
  const afterAttack = () => { const l = life(); if (l) { l.after = true; l.alarm = null; } if (hat) hat.visible = true; };

  const fade = document.createElement('div'); fade.className = 'story-fade'; o.host.appendChild(fade);
  const letterbox = document.createElement('div'); letterbox.className = 'letterbox'; letterbox.innerHTML = '<i></i><i></i>'; o.host.appendChild(letterbox);
  const skip = document.createElement('button'); skip.className = 'round story-skip'; skip.style.width = 'auto'; skip.style.padding = '0 16px'; skip.textContent = FIRST_WORDS_L1.labels.skip; skip.hidden = true; o.host.appendChild(skip);

  let talking = false, beat: Beat = 'meet', cut = -1, dimK = 0, dimTo = 0, placeName: string | null = null, t = 0;
  const goal = (text: string | null, at: T.Vector3 | null, arrowOnly = false, coveredBy?: () => void) => { g.setGoal(text, coveredBy); g.setBeacon(at, arrowOnly); };
  const timers: { at: number; fn: () => void }[] = [];
  const later = (sec: number, fn: () => void) => timers.push({ at: t + sec, fn });
  // the script: anchors name places in the world, beats save their checkpoint and name their place
  const S = cityLevel ? structuredClone(FIRST_WORDS_L1) : FIRST_WORDS_L1;
  if (cityLevel) S.dialogues['awake-echo'].start.choices = [{ label: 'Board the skiff', kind: 'primary', on: 'board' }];
  const story = createScriptRunner(S, g, {
    anchors: { mira: () => miraAt, spark: () => sparkHome, pilotStone: () => PILOT_STONE },
    onBeat: b => { if (b.checkpoint) save.set(b.checkpoint as Checkpoint); if (b.place) placeName = b.place; },
    later,
  });
  for (const i of validateScript(S)) (i.level === 'error' ? console.error : console.warn)(`[story] ${i.where}: ${i.msg}`);
  // (task H6: the flight's and Blossom Isle's materials compile during the skiff's beat, not on the first frame of flight)
  let warmed = false, revealWarmed = false;
  const enter = (b: Beat) => { beat = b; story.enter(b); if (!warmed && (b === 'skiff' || b === 'puzzle')) { warmed = true; later(1, () => o.warm?.(['flight', 'blossom-isle-greybox'])); }
    if (!revealWarmed && warmsIn(ARCH_REVEAL, b)) { revealWarmed = true; later(1, () => o.warm?.(ARCH_REVEAL.warm!)); } };

  // ── Echo & Engine (docs/GAME-REDESIGN-ECHO.md): Zip absorbs words from the world
  // and speaks through a holographic engine. `?mech=classic` keeps the old catch game.
  const ECHO = new URLSearchParams(location.search).get('mech') !== 'classic';
  const echoSt = createStation(ECHO_SKIFF_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, ECHO_SKIFF_RULES);
  const needed = () => ECHO_NEEDED.filter(w => !echoSt.state['has' + w]);
  let gatherT = 0;
  const gatherGoal = () => {
    if (beat !== 'skiff' || !ECHO) return;
    const left = needed(), total = ECHO_NEEDED.length;
    if (left.length) goal(S.labels.gather.replace('{n}', String(total - left.length)).replace('{total}', String(total)), echo.nearest(o.zip(), left, true));   // no marker on a word already at his side
    else goal(S.labels.wakeSkiff, PILOT_STONE);
  };
  // while his engine is open, a word that comes on the wind rests beside it, low on the right, in sight: placed from the
  // camera (a fixed spot by the pilot stone fell off the right edge of a phone)
  const restV = new T.Vector3(), REST_NDC = new T.Vector3(.42, -.24, .5);
  const restAt = () => { const c = o.camera.position; return restV.copy(REST_NDC).unproject(o.camera).sub(c).normalize().multiplyScalar(5.2).add(c); };
  const echo = buildEcho(scene, {
    guide: g, camera: o.camera, zip: o.zip, facing: o.zipYaw, sources: ECHO_SOURCES, follow: { skiff: () => skiff.at() },
    restAt: () => engine?.active ? restAt() : null,
    absorb: w => { const ok = echoSt.act('absorb.' + w).ok; if (ok) { wordTaken(); gatherGoal(); } return ok; },   // the count moves at the tap (run 34: "rise" taken, still "1 of 3")
    onAbsorbed: w => {
      wordIn(); engine?.refresh();
      if ((echoSt.spec.content as unknown as EchoContent).ladder.grammar.fails[w.toLowerCase()]) story.thinkOnce('echo-decoy');   // at once: a reaction (run 35: it came ~6 steps late)
      else if (ECHO_NEEDED.includes(w) && !needed().length) later(1, () => story.thinkOnce('echo-ready'));
      gatherGoal();
    },
  });
  // ── The opening (worlds/first-words-opening.ts): Lantern Morning. The rule first (the baker's "Bread!"), then catch and
  // say: words rise from the bell garden and ride the wind up to the outlook, where Mira catches what reaches her; Zip
  // pulls them in from range and says each where it belongs (SAY_SPOTS), and there it is real. One at a time: the next
  // word comes into reach when the one before has been said. "lantern" last, at the skiff's hook (its film). ──
  const FIRST_WORD = 'lantern';   // the word he says again when his voice comes back
  const miraSt = createStation(MIRA_SENTENCE_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, MIRA_SENTENCE_RULES);
  const miraWords = new Set(MIRA_LADDER.reach[0].words);
  let zipGot = 0, miraGot = 0, morningDone = false, wakeT = -1;
  const said = new Set<string>(), morningMissed = new Set<string>();
  const bypass = (w: string) => !!delivered && delivered !== 'bloom' && w !== 'lantern';
  const sayLeft = () => MORNING_NEED.filter(w => !said.has(w) && !bypass(w));
  // where each word is said (the hook is the skiff's: the lantern's film plays there)
  const spotAt = (sp: SaySpot, out = new T.Vector3()) => sp.at === 'hook' ? skiff.hook(out) : out.set(...sp.at);
  const standAt = (sp: SaySpot, out = new T.Vector3()) => sp.at === 'hook' ? out.copy(PILOT_STONE) : sp.stand ? out.set(sp.stand[0], .13, sp.stand[1]) : spotAt(sp, out).setY(.13);
  /** the say on offer: a word he carries and has not said, at its place (the first in SAY_SPOTS order) */
  const sayNext = () => SAY_SPOTS.find(sp => morning.carried.includes(sp.word) && !said.has(sp.word) && !bypass(sp.word)) ?? null;
  const morningGoal = () => {
    if (beat !== 'meet' || !morning.enabled || morningDone || hangT >= 0) return;   // (not over the lantern's film: it is said)
    if (letter && !delivered && !morning.carried.includes('bloom')) {
      goal('Catch Mira’s page', letter.ready ? letter.at : morning.nearest(o.zip(), ['bloom']));
      return;
    }
    const sp = sayNext();
    if (sp) { goal(S.labels.sayAt.replace('{word}', sp.word).replace('{place}', sp.place), standAt(sp, tmpGoal)); return; }
    // the next word to catch: the first not yet said (it may still be in the flowers: then just its name, no marker)
    const w = sayLeft().find(x => !morning.carried.includes(x)); if (!w) return;
    goal(S.labels.catchWord.replace('{word}', w), morning.nearest(o.zip(), [w]));
  };
  const tmpGoal = new T.Vector3();
  const morning = buildEcho(scene, {
    guide: g, camera: o.camera, zip: o.zip, facing: o.zipYaw, sources: MORNING_WORDS, first: FIRST_CATCH, prefer: () => morningDone ? [] : sayLeft().filter(w => !morning.carried.includes(w)),
    // a word the player needs and missed comes round again at a little over half the speed (run 42: "Wait where did the
    // words go? I need 'the'" … "Lost the word again", eleven looks after one word)
    windPace: w => morningMissed.has(w) ? .55 : 1,
    absorb: w => { const ok = miraWords.has(w) ? miraSt.act('absorb.' + w).ok : true; if (ok) wordTaken(); return ok; },
    onAbsorbed: w => {
      wordIn(); zipGot++; if (!MORNING_NEED.includes(w) && !morningDone && zipGot > 1) story.thinkOnce('morning-extra'); else story.thinkOnce('morning-first');
      morningGoal();
    },
    // Mira's net: what reaches the outlook is hers (the flowers give it again a little later)
    onCaught: w => { if (MORNING_NEED.includes(w)) morningMissed.add(w); miraGot++; /* (task PL4: not the old morning's lines on the city level; they fired by the pool) */ if (!cityLevel) { if (miraGot === 1) story.bark('morning', 'mine', 1.4); else if (miraGot === 3) story.bark('morning', 'more', 2); sfx.pop(); } morningGoal(); },
  });
  // what a spoken word makes (kit/made-things.ts): the baker's bread, the child's shield, and Zip's own words
  const made = buildMadeThings(scene, { camera: o.camera, onMade: () => sfx.chime(), compile: ERA_NEW ? ERA_COMPILE[quality().tier] : null, onCompileStage: (i, id) => o.music?.cue?.('compile', { step: i, key: id }) });   // (P1-M: a note of "First Word" per stage)
  // the places waiting for their word (a bare bed): there from the start, a gap in the garden
  for (const sp of SAY_SPOTS) if (sp.spot && sp.at !== 'hook') made.spot(sp.spot, spotAt(sp));
  // each place shows itself once its word is in hand (kit/say-marker.ts; run 46: "I walked the wrong way looking for the
  // outlook wind because nothing showed me where that was"): a ring round the bed, wind streaming off the outlook rail, a
  // glint on the hook. Off again once said
  const markers = SAY_SPOTS.map(sp => ({ sp, m: buildSayMarker(scene, sp.word, sp.marker) }));
  // tests: each say, when it was tapped and when its payoff burst (story seconds), and whether the place was on screen then
  const sayLog: { word: string; at: number; payoff: number; onScreen: boolean | null }[] = [];
  const payoffNow = (word: string, place: T.Vector3) => { const e = sayLog.find(x => x.word === word && x.payoff < 0); if (!e) return; e.payoff = +(t - e.at).toFixed(2); const p = place.clone().project(o.camera); e.onScreen = p.z < 1 && Math.abs(p.x) < .92 && Math.abs(p.y) < .92; };
  const isFrozen = () => !!run?.frozen || !!duel?.active || titleView || miraEngine.active || hangT >= 0 || sayT >= 0 || catchT >= 0 || g.cardOpen || ending >= 0 || cut >= 0 || opening >= 0 || skiff.active || isle.busy || loom.active || chime.active || engine.active || loomRing.active || lockRing.active || bardRing.active || knot.active || knot3.active || voiceMoment.active;
  const waitedBy: Record<string, number> = {};
  let waited = 0;   // seconds of the morning with nothing for the player to do (frozen), from waking to the attack
  const markV = new T.Vector3(), markS = new T.Vector3();
  const tickMarkers = (dt: number) => {
    const live = beat === 'meet' && morning.enabled && !morningDone;
    for (const { sp, m } of markers) {
      const want = live && morning.carried.includes(sp.word) && !said.has(sp.word) && !bypass(sp.word);
      if (want || m.level > 0) { if (sp.anchor) markV.set(...sp.anchor); else spotAt(sp, markV); m.place(markV, standAt(sp, markS)); }
      m.set(want); m.tick(dt, !!o.reduced?.());
    }
  };
  const deliver = (route: Route) => {
    if (!letter || delivered || beat !== 'meet' || morningDone) return;
    delivered = route; letter.catchBy(route); zipFeels('happy', 2);
    // His hand remembers how to cradle a signal before he knows what a signal is.
    cageUntil = t + 1.24;
    sparkFx.burst(letter.at.clone(), 20, 1.3, '#ffce76');
    if (route !== 'bloom') {
      morning.markTaken('bloom'); morning.markTaken('kite'); morning.release('lantern');
      action(null); g.prompt('absorb', null); morningGoal();
    }
    later(1.05, () => { if (beat === 'meet' && !morningDone && !miraEngine.active) g.bark('Mira', routeLines[route], 3); });
  };
  // the rule, shown first (FIRST_MAKE): the baker in front of him says her word, and it is on her tray. Live camera
  const firstMake = () => {
    const p = morningFolk.get(FIRST_MAKE.who), at = p?.root.position ?? new T.Vector3(WAKE.zip.x + 1.6, .13, WAKE.zip.z - 3);
    p?.feel('happy'); story.bark('wake', FIRST_MAKE.line, 1.8);
    const fwd = tmp.set(-Math.sin(p?.root.rotation.y ?? 0), 0, -Math.cos(p?.root.rotation.y ?? 0));   // their rigs face -z
    made.say(FIRST_MAKE.word, at.clone().setY(at.y + 1.55), at.clone().addScaledVector(fwd, .42).setY(at.y + 1.0), FIRST_MAKE.makes, 'Baker');
  };
  // Zip says a word at its place: he turns to it, beeps (he always beeps first: Mira notices), his chest opens, the word
  // leaves it as light and is the thing there, with its own moment. The lantern's is the skiff's film (hangLantern)
  const spotV = new T.Vector3(), anchorV = new T.Vector3();
  // the say's shot: SAY_SHOT seconds looking past Zip at the place as the thing becomes real (he stands; nothing else stops)
  let sayLanded = -1; let sayT = -1, sayId = 110, sayShot: { pos: T.Vector3; look: T.Vector3 } | null = null;
  const sayBase = new T.Vector3(), sayDir = new T.Vector3(), saySide = new T.Vector3(), sayLook = new T.Vector3();
  const tickSay = (dt: number) => {
    if (sayT < 0) return; sayT += dt;
    // (task P1-Y2) the shot holds until the thing has landed and grown (SAY_HOLD): it used to end at 1.8 s, before the bed had flowered
    if (sayT >= SAY_HOLD.max || (sayT >= SAY_HOLD.min && sayLanded >= 0 && !made.busy && t - sayLanded >= SAY_HOLD.after)) { sayT = -1; sayShot = null; chosen.delete(sayId); return; }
    const b = sayBase, d = sayDir, sd = saySide, up = Math.max(0, sayLook.y - b.y - 1.2) * .35;
    // (from beside and a little behind him, so he and the place stand side by side: from straight behind him, run 46's
    // frames had him between the lens and the bed)
    const offs: [number, number, number][] = [[-d.x * 1.6 + sd.x * 2.5, b.y + 2.0 + up, -d.z * 1.6 + sd.z * 2.5], [-d.x * 1.6 - sd.x * 2.5, b.y + 2.0 + up, -d.z * 1.6 - sd.z * 2.5], [-d.x * 3 + sd.x * 1.4, b.y + 2.0 + up, -d.z * 3 + sd.z * 1.4], [-d.x * 3.8, b.y + 2.3 + up, -d.z * 3.8]];
    sayShot = frame(b, offs, sayLook, sayId, 3, 2.4); shot = null;
  };
  // (one function per place: a new one each frame made the button anew each frame, and a tap waiting for it to hold still
  // landed on the next offer instead)
  const sayFns = new Map(SAY_SPOTS.map(sp => [sp.word, () => sayHere(sp)]));
  const sayHere = (sp: SaySpot) => {
    if (sp.at === 'hook') { hangLantern(); return; }
    action(null); g.prompt('absorb', null);
    const z = o.zip(), at = spotAt(sp, spotV), from = new T.Vector3(z.x, z.y + ZIP_FORM.chest, z.z);
    o.teleport(z.x, z.z, Math.atan2(-(at.x - z.x), -(at.z - z.z))); chestUntil = t + 1.4; sfx.speak(3); o.zipPulse?.(.8);
    said.add(sp.word);   // (counted at once: the goal moves on as the word flies)
    // its moment, watched (R-story A: each made thing its own short moment): from behind him, onto the place
    sayBase.copy(z); sayDir.copy(at).sub(z).setY(0); if (sayDir.lengthSq() < 1e-4) sayDir.set(0, 0, -1); sayDir.normalize(); saySide.set(-sayDir.z, 0, sayDir.x);
    if (sp.anchor) sayLook.set(...sp.anchor).lerp(at, .6); else sayLook.copy(at).setY(at.y + .3);
    sayT = 0; sayLanded = -1; sayId++; chosen.delete(sayId);
    sayLog.push({ word: sp.word, at: +t.toFixed(2), payoff: -1, onScreen: null }); const place = (sp.anchor ? new T.Vector3(...sp.anchor) : at.clone());
    made.sayAt(sp.word, from, { at: at.clone(), makes: sp.makes, anchor: sp.anchor ? anchorV.set(...sp.anchor).clone() : undefined, fly: sp.fly, payoff: sp.payoff }, 'zip', () => { sayLanded = t; payoffNow(sp.word, place); saidIt(sp.word); });
    goal(null, null); later(.2, morningGoal);
  };
  // after each of his words is real: his one sim joke (the first), and the next word comes into reach
  const saidIt = (w: string) => {
    zipFeels('happy', 2.5);
    if (w === 'bloom') deliver('bloom');
    if (!cityLevel && made.log.filter(m => m.by === 'zip').length === 1) later(.5, () => story.thinkOnce('sim'));
    const i = MORNING_NEED.indexOf(w), next = MORNING_NEED[i + 1];
    if (next && !said.has(next) && !bypass(next)) later(.6, () => { morning.release(next); morningGoal(); });
    // at the outlook, Mira notices what's odd about him (R-story B): the beep, then the blinking
    if (w === 'kite') later(.9, () => { const d = story.bark('morning', 'beep', 3.2) || 3.2; later(d + .5, () => story.bark('morning', 'blink', 3.4)); });
    morningGoal();
  };
  // "Shield!" (PETAL_SPLASH): the first time Zip comes near Mira, she splashes petals at the child, who shouts the word
  // and a small dome of light pops over them; then the word drifts over to Zip (it is in his ring when the ship comes)
  let splashed = false;
  const petalSplash = () => {
    splashed = true; const kid = morningFolk.get(PETAL_SPLASH.kid); if (!kid) return;
    const mp = mira?.userData.person as Townsperson | undefined; mp?.wave(); mp?.feel('happy'); story.bark('morning', 'splash', 1.4);
    const k = kid.root.position, hand = miraAt.clone().setY(miraAt.y + 1.3);
    for (let i = 0; i < 4; i++) later(.15 + i * .12, () => sparkFx.burst(tmp2.lerpVectors(hand, k, .25 + i * .2).setY(1.2 + i * .05), 9, 1.0, '#ff9ec0'));
    later(.35, () => { kid.feel('happy'); story.bark('kid', 'start', 1.4); made.say(PETAL_SPLASH.word, k.clone().setY(k.y + 1.15), k.clone().setY(k.y + .02), PETAL_SPLASH.makes, 'Kid'); });
    later(1.4, () => sparkFx.burst(k.clone().setY(k.y + .9), 16, 1.6, '#ff9ec0'));   // the petals bounce off it
    later(2.6, () => giveWord(PETAL_SPLASH.word, k.clone().setY(k.y + 1.0), () => { if (!morning.carried.includes(PETAL_SPLASH.word)) morning.carry(PETAL_SPLASH.word); miraSt.act('absorb.' + PETAL_SPLASH.word); wordIn(); }));
  };
  // a word that comes to him through the air (a child's, Mira's toss): it flies to his chest and is his
  const giveWord = (w: string, from: T.Vector3, then: () => void, color: string = HOLO.found) => {
    const m = glyph(MIRA_LADDER.display?.[w.toLowerCase()] ?? w, { height: .26, color, intensity: 2.6, frame: true }); (m.material as T.Material).depthTest = false; m.renderOrder = 36; scene.add(m);
    const mid = new T.Vector3(); let k = 0;
    const step = () => { k = Math.min(1, k + .045); const to = tmp2.copy(o.zip()).setY(o.zip().y + 1.6); mid.lerpVectors(from, to, k); mid.y += Math.sin(k * Math.PI) * 1.4; m.position.copy(mid); m.quaternion.copy(o.camera.quaternion);
      if (k < 1) later(.03, step); else { scene.remove(m); sparkFx.burst(to, 14, 1.2, color); sfx.catch(); then(); } };
    step();
  };
  // Mira's sentence game on his engine: she starts it, he finishes it, and what the engine adds happens. His loop is
  // whole this morning (kit/ladder.ts `finish`): it keeps saying words until the sentence ends.
  let sentenceReady = false;
  // "Blossom" is Mira's to give (run 37): after the engine has had its say (the skiff rears at the moon) she tosses it
  // over, "Not the moon! Here.", and it flies from her hand into his ring's tray (ladder reach step 'toss')
  const tossed: string[] = [];
  const moonDir = new T.Vector3(...FIRST_WORDS_MOON.dir).normalize();
  // the moon scene's own shot: a spot picked once per scene (the skiff then rears inside a still frame)
  const moonShot = { pos: new T.Vector3(), look: new T.Vector3() }; let moonPicked = -99;
  const moonWatch = () => {
    if (t - moonPicked > 1) {
      const base = skiff.at().setY(skiff.at().y - .6), mh = new T.Vector3(moonDir.x, 0, moonDir.z).normalize(), cand = new T.Vector3();
      let bestScore = -1;   // the first spot with a clear line to the skiff, else the clearest
      for (const [b, sd, h] of MOON_WATCH.spots) {
        if (bestScore >= .97) break;
        cand.set(base.x - mh.x * b + mh.z * sd, base.y + h, base.z - mh.z * b - mh.x * sd);
        const full = cand.distanceTo(base), score = (o.cameraClear ? Math.min(full, o.cameraClear(base, cand)) : full) / full;
        if (score > bestScore) { bestScore = score; moonShot.pos.copy(cand); }
      }
      const [ly, lm] = MOON_WATCH.look; moonShot.look.copy(base).setY(base.y + ly).addScaledVector(moonDir, lm);
    }
    moonPicked = t; return moonShot;
  };
  const toss = (step: string) => {
    const ws = MIRA_LADDER.reach.find(r => r.name === step)?.words ?? []; if (!ws.length) return;
    story.bark('sentence', 'toss', 2.4); (mira?.userData.person as Townsperson | undefined)?.feel('happy');
    const from = miraAt.clone().setY(miraAt.y + 1.6);
    ws.forEach((w, i) => later(.5 + i * .3, () => giveWord(w, from, () => { if (miraSt.act('absorb.' + w).ok) tossed.push(w); miraEngine.refresh(); })));
  };
  // ── The Big Say (kit/big-say.ts, worlds/first-words-bigsay.ts): when a cast does something big, time holds for a
  // breath, the net lights the path the engine took, the sentence writes itself across the sky and one coined word lands ──
  const BS = FIRST_WORDS_BIG_SAY, bsText = BS.text.en;
  const skyFx = buildSkyWriting(scene, { camera: o.camera as T.PerspectiveCamera, motes: (o.density ?? .8) >= 1 ? 72 : (o.density ?? .8) >= .8 ? 48 : 24 });
  let bigLast: string | null = null; const bigLog: { t: number; id: string; sentence: string }[] = [];
  const bigSay = (c: CastFacts, light: () => void) => {
    const tr = bigSayFor(BS, c, bigLast); if (!tr) return false;
    bigLast = tr.when; const sentence = [...c.ring, ...c.adds.filter(w => w !== c.end)];
    bigLog.push({ t: +t.toFixed(2), id: tr.id, sentence: sentence.join(' ') });
    hitStop.hold(BS.hold); light(); sfx.hum(1.6);
    // the sentence writes itself once the word has flown and the camera is on what it did
    later(tr.after ?? .85, () => skyFx.write(sentence, bsText[tr.word] ?? tr.word, BS.beat, BS.stay, i => sfx.bellAt(440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12), .35),
      () => { for (const [k, n] of tr.chord.entries()) sfx.bellAt(220 * 2 ** (n / 12), .5, .03 * k); sfx.chime(); if (tr.line && bsText['line.' + tr.line]) later(1.6, () => g.thinkOnce('bigsay-' + tr.id, bsText['line.' + tr.line], 'zip', { react: true })); }, o.aspect() < 1 ? .3 : .38));
    return true;
  };
  (window as unknown as { __vlBigSay?: unknown }).__vlBigSay = { get log() { return bigLog; }, get active() { return skyFx.active; } };
  const miraEngine = buildEngine(scene, {
    guide: g, host: o.host, camera: o.camera, station: miraSt, zip: o.zip, game: { scene: 'point' }, onSaid: bigSay,
    carried: () => [...MIRA_TRAY, ...morning.carried.filter(w => miraWords.has(w) && !MIRA_TRAY.includes(w)), ...tossed], carry: () => {}, target: () => skiff.at(), hear: k => skiff.hear(k as Parameters<typeof skiff.hear>[0]),
    // the moon in frame as the skiff rears at it: the camera looks up past the skiff toward it
    // ...seen from beyond the skiff, the moon over the outlook (worlds/first-words-opening.ts MOON_WATCH): the engine's shot
    // faces away from it (run 41: turned toward it in place, the camera stared into the underside of the canopy)
    watchFrom: k => k === 'moon' ? moonWatch() : null,
    onReach: toss,
    // (the first moon is answered by the toss itself: no second line over it)
    onThought: id => { if (id.startsWith('outcome:')) { const oc = id.slice(8), b = MIRA_REACT[oc], zt = MIRA_ZIP_REACT[oc]; if (b && !(oc === 'wrong-way' && !tossed.length)) later(1.2, () => story.bark('sentence', b, 2.2)); if (zt) { later(2.6, () => story.thinkOnce(zt)); later(6.5, () => labCue(zt)); } } },
    onComplete: () => {
      o.host.classList.remove('mira-game'); sentenceReady = false; action(null); goal(null, null); zipFeels('happy', 4); talking = true;   // (the two-shot: Mira and Zip, while she says it)
      // the want, said aloud (and nothing before the attack warns of it)
      // (O2, run 46 "too many cutscenes and waiting": the beats between her lines and the rumble are short; it was 0.6 + 1.6 s)
      later(.3, () => { const d = story.bark('sentence', 'want', 2.6) || 2.6; later(d + .3, () => { const e = story.bark('sentence', 'why', 2.6) || 2.6; later(e + .7, () => { sfx.rumble(.4); later(.6, startAttack); }); }); });
    },
  });
  // her game is the next goal the moment the lantern hangs (R-story D, run 45: "right after the brain popped up I just
  // waited around"); she says it once the coil's film has played
  const startSentence = (bark = true) => {
    sentenceReady = true; goal(S.labels.sentence, PILOT_STONE); if (bark) story.bark('sentence', 'start', 2.8);
  };
  const miraOpenText = String((S.dialogues.sentence?.open as { text?: string } | undefined)?.text ?? '');
  const openMira = () => {
    action(null); goal(null, null); g.quiet('Mira'); o.teleport(PILOT_STONE.x, PILOT_STONE.z + 1.2, 0);
    // her half is in the ring when it opens (once: whatever he does with it after is his)
    for (const w of MIRA_TRAY) { if (!miraSt.state['has' + w]) miraSt.act('absorb.' + w); }   // (her tray: her words and "the")
    if (!miraSt.state.s0 || miraSt.state.s0 === 'none') for (const w of MIRA_WORDS) miraSt.act('load.' + w);
    o.host.classList.add('mira-game');   // her barks show over the ring (style.css): she reacts to what the skiff does
    miraEngine.open(new T.Vector3(PILOT_STONE.x - .55, 2.8, PILOT_STONE.z - .15), () => { o.host.classList.remove('mira-game'); if (sentenceReady) goal(S.labels.sentence, PILOT_STONE); });
  };
  const voiceMoment = buildVoiceMoment(scene, o.camera, o.zip);
  (window as unknown as { __vlVoiceMoment?: typeof voiceMoment }).__vlVoiceMoment = voiceMoment;   // tests (not __vlVoice: that is the voice kit, main.ts; tools/timing.mjs and mixcheck read it)
  // stray sparks of his voice, off the beaten path: each found lights a little more of his net, and a
  // glimpse of it shows over his head as it does
  const awakeBase = () => beat === 'chime-done' ? ZIP_AWAKE.chime : beat === 'loom-done' || beat === 'to-chime' || beat.startsWith('chime') ? ZIP_AWAKE.loom : (['meet', 'attack', 'spark', 'skiff', 'puzzle'] as Beat[]).includes(beat) ? ZIP_AWAKE.start : ZIP_AWAKE.skiff;
  const finds = buildFinds(scene, { specs: FIRST_WORDS_FINDS, key: GAME.storage.finds ?? 'vibelearn.finds', color: HOLO.made, camera: o.camera, onFind: (_s, n, total) => {
    const b = awakeBase() + (n - 1) * ZIP_AWAKE.find; voiceMoment.play(b, b + ZIP_AWAKE.find, undefined, true); sfx.chime();
    // the count first, over the glimpse of his net; his thought once it has gone
    // (task J2: each spark carries a rare word, said at its place for a small side effect: worlds/first-words-rare.ts)
    const rw = rare.forFind(_s.id);
    g.toast(rw ? FIRST_WORDS_RARE.text.found.replace('{n}', String(n)).replace('{total}', String(total)).replace('{word}', rw.word) : `✦ Stray spark ${n} of ${total}`, 4500);   // (run 28 took one and never knew)
    later(3.3, () => { if (n === 1) story.thinkOnce('stray-first'); else if (n === total) story.thinkOnce('stray-all'); });
    if (rw) later(n === 1 || n === total ? 9 : 4.5, () => g.thinkOnce('rare-hint-' + rw.word, rw.hint, 'zip', { react: true }));
  }, onNear: () => { if (!runMode) sfx.bell(4, .35); } });   // (task SN2) F15: the sparks are hidden in the new run, and their bell rang under the lab's black page
      // a faint chime the first time one is near: findable by ear
  (window as unknown as { __vlFinds?: typeof finds }).__vlFinds = finds;   // tests
  // arriving on an isle with sparks still out there, Zip feels them (run 28: "nothing reminded me")
  const strayHint = (isle: 'blossom' | 'loom') => { if (finds.open.some(f => f.id.startsWith(isle))) story.thinkOnce('strays-' + isle); };
  const bonus = () => finds.count * ZIP_AWAKE.find;
  const engine = buildEngine(scene, {
    guide: g, host: o.host, camera: o.camera, station: echoSt, zip: o.zip, onSaid: bigSay,
    carried: () => echo.carried, carry: w => echo.carry(w), target: () => skiff.at(), hear: k => skiff.hear(k as Parameters<typeof skiff.hear>[0]),
    // Zip notices what the skiff did (never the fix): outcome classes map to his thoughts (station data)
    // (a right call: the Peal answers it with bells, so his generic "Called it" would say it twice)
    onThought: id => { const th = id.startsWith('outcome:') ? ECHO_REACT[id.slice(8)] : id; if (th && th !== 'predict-right') story.thinkOnce(th); }, bonus,
    // the next words come into reach (ladder data): they lift off whoever said them and come on the wind
    onReach: step => { for (const w of (echoSt.spec.content as unknown as EchoContent).ladder.reach.find(r => r.name === step)?.words ?? []) echo.release(w); },
    worldTap: ray => echo.tap(ray),
    // boarding: the short why, after the solve and never before (the road below shows the guess it beat), then his voice
    onComplete: () => { echo.showOrbit(true); later(.3, () => echoSt.finish(() => story.dialogue('awake-echo', { board: () => boardCity() }))); },
  });
  // (supervisor, 21 Dec) the new run never tends the old game's stray sparks: untended, each stood as a gold slab a metre wide (seen at the rail and by the tree)
  if (runMode) finds.root.visible = false;
  const openEngine = () => {
    g.avoidAct(null); action(null); enter('puzzle'); o.teleport(PILOT_STONE.x, PILOT_STONE.z + 1.2, 0); echo.showOrbit(false);
    engine.open(new T.Vector3(PILOT_STONE.x - .55, 2.8, PILOT_STONE.z - .15), () => { echo.showOrbit(true); beat = 'skiff'; gatherGoal(); });
  };

  // ── Stop 2: Loom Isle. Its story, station and rules are data (worlds/stop2-loom.ts) ──
  const toXZ = (id: string) => { const [x, z] = entityAt(LOOM_ISLE, id); return new T.Vector3(x, (LOOM_ISLE.elevation ?? 0) + .13, z); };
  const MOOR = isle.landing.clone().add(new T.Vector3(-3.2, 0, .8)), LOOM_LAND = toXZ('loom-landing'), LOOM_AT = toXZ('word-loom');
  const stop2 = createScriptRunner(STOP2_STORY, g, {
    anchors: { skiffMoor: () => MOOR, 'word-loom': () => LOOM_AT },
    onBeat: b => { if (b.checkpoint) save.set(b.checkpoint as Checkpoint); if (b.place) placeName = b.place; },
    later,
  });
  for (const i of validateScript(STOP2_STORY)) (i.level === 'error' ? console.error : console.warn)(`[story] ${i.where}: ${i.msg}`);
  const enter2 = (b: Beat) => { beat = b; stop2.enter(b); };
  const loomSt = createStation(LOOM_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, LOOM_RULES);
  // the loom's own slots in the world light as the console's rail fills: gold for each piece that
  // lands, violet-red for a call that spills, all bright when it weaves (the console covers the lower
  // screen; the loom stands above it)
  const loomGlow = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; { const c = cv.getContext('2d')!, gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const mats = Array.from({ length: LOOM_STATION.content.slots }, () => new T.SpriteMaterial({ map: tex, color: '#ffd36b', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
    const sprites = mats.map((m, i, all) => { const sp = new T.Sprite(m); sp.scale.setScalar(.55); sp.position.set(-.95 + i * 1.9 / (all.length - 1), 2.52, .08); return sp; });
    let host: T.Object3D | null = null, t0 = -1, n = 0, ok = false, tt = 0;
    const gold = new T.Color('#ffd36b'), bad = new T.Color('#ff6a9a');
    return {
      weave(pieces: number, good: boolean) {
        if (!host) { scene.traverse(x => { if (!host && x.name === 'Prop_word_loom') host = x; }); if (host) sprites.forEach(sp => host!.add(sp)); }
        t0 = 0; n = pieces; ok = good;
      },
      tick(dt: number) {
        if (t0 < 0) return; t0 += dt; tt += dt;
        mats.forEach((m, i) => {
          const on = t0 > i * .11 + .08, spill = !ok && t0 > n * .11 + .3;
          m.color.copy(spill ? bad : gold);
          const done = ok && t0 > n * .11 + .5;
          m.opacity = !on ? 0 : spill ? .55 + .35 * Math.abs(Math.sin(tt * 9)) : done ? .9 + .1 * Math.sin(tt * 4 + i) : .75;
        });
        if (!ok && t0 > n * .11 + 2.6) { t0 = -1; mats.forEach(m => (m.opacity = 0)); }
      },
      clear() { t0 = -1; mats.forEach(m => (m.opacity = 0)); },
    };
  })();
  // at the loom, a shot that keeps the loom (its slots, its band) in the top half of a phone, above the console
  const loomShotV = { pos: new T.Vector3(), look: new T.Vector3() }; let loomObj: T.Object3D | null = null;
  const loomShot = () => {
    if (!loom.active) return null;
    if (!loomObj) scene.traverse(x => { if (!loomObj && x.name === 'Prop_word_loom') loomObj = x; }); if (!loomObj) return null;
    const p = (loomObj as T.Object3D).getWorldPosition(loomShotV.look), portrait = o.aspect() < .8;
    loomShotV.pos.set(p.x + 1.7, p.y + (portrait ? 2.4 : 2.0), p.z + (portrait ? 6.2 : 5.2)); loomShotV.look.set(p.x, p.y + (portrait ? .2 : 1.4), p.z);   // (a little to the side: Zip stands in front of the loom)
    return loomShotV;
  };
  // Tavi is free: the thanks, the gift, and another piece of his voice back
  const taviThanks = () => { freeTavi(); stop2.dialogue('thanks', { endStop: () => {
    // another piece of his voice is back: his net shows above him and more of it lights
    // (his thought while it lights, not after: run 27 heard "Another coil lit" with nothing lit on screen)
    enter2('loom-done'); later(.4, () => voiceMoment.play(ZIP_AWAKE.skiff + bonus(), ZIP_AWAKE.loom + bonus(), () => later(4, () => { stop2.thinkOnce('loom-pieces'); later(5, () => { enter3('to-chime'); later(1.5, () => stop2.thinkOnce('knot-warden')); }); })));
    later(2.2, () => { zipFeels('happy', 4); story.thinkOnce('voice-back'); });
  } }); };
  // (the console's own build step, `?loom=console`, frees Tavi itself; by default the loom has cut, and the call is Zip's)
  const loom = buildLoom({ guide: g, host: o.host, station: loomSt, onWeave: (n, good) => loomGlow.weave(n, good), onShake: () => later(.4, () => stop2.thinkOnce('loom-warden')), onDone: () => loomSt.state.phase === 'done' && !loomSt.engine.spec.actions.weave ? toRing() : loomSt.finish(taviThanks) });

  // ── Task R (audit I3): the call on Zip's own ring. The loom has cut the jam; now Zip says it, his ring counting pieces
  // with the loom's spools, his loop whole, so the engine's words take room as they come in (worlds/stop2-loom.ts) ──
  const loomRingSt = createStation(LOOM_RING_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, LOOM_RING_RULES);
  const loomCarried: string[] = [];
  const loomProp = () => { if (!loomObj) scene.traverse(x => { if (!loomObj && x.name === 'Prop_word_loom') loomObj = x; }); return loomObj as T.Object3D | null; };
  const loomRail = new T.Vector3(), loomRailAt = () => { const p = loomProp(); return p ? p.localToWorld(loomRail.set(0, 2.52, .1)) : loomRail.copy(LOOM_AT).setY(LOOM_AT.y + 2.5); };
  let loomSays: ReturnType<typeof buildSayings> | null = null;
  const sayingAt = (id: string) => { const pl = LOOM_SAYINGS.places.find(p => p.id === id)!; return new T.Vector3(...pl.at); };
  // a word comes into his ring's tray: it flies to him from where it was said or written
  const takeLoomWord = (w: string, from: T.Vector3, delay: number) => later(delay, () => giveWord(w, from, () => { if (loomRingSt.act('absorb.' + w).ok && !loomCarried.includes(w)) loomCarried.push(w); wordIn(); loomRing.refresh(); }));
  // the loom does what it heard: its own six slots light with what was left of the line (gold when it frees Tavi)
  const loomHear = (k: string) => {
    const heardPieces = loomRing.lastHeardPieces ?? 0;
    if (k === 'free') { loomGlow.weave(LOOM_STATION.content.slots, true); return 2.6; }
    loomGlow.weave(heardPieces, false); if (k === 'forgot') taviP?.feel('worried');
    return 2.4;
  };
  const LOOM_HOLO = () => new T.Vector3(LOOM_AT.x - 1.15, LOOM_AT.y + 2.7, LOOM_AT.z + 2.05);
  const loomRing = buildEngine(scene, {
    guide: g, host: o.host, camera: o.camera, station: loomRingSt, zip: o.zip, game: { scene: 'free' }, awake: () => ZIP_AWAKE.skiff,
    carried: () => loomCarried, carry: () => {}, target: loomRailAt, hear: loomHear,
    onThought: id => { if (id.startsWith('outcome:')) { const th = LOOM_RING_REACT[id.slice(8)]; if (th) later(.4, () => stop2.thinkOnce(th)); } },
    // Tavi calls out from behind the cloth, and the words lift off the call into his tray (ladder data: the reach step)
    onReach: step => { const k = LOOM_RING_STATION.content.ladder.reach.findIndex(r => r.name === step), c = LOOM_RING_CALLS.find(x => x.step === k); if (!c) return;
      stop2.bark('tavi', 'calls'); const from = taviHead.getWorldPosition(new T.Vector3()).setY(taviHead.getWorldPosition(new T.Vector3()).y + .3);
      LOOM_RING_STATION.content.ladder.reach[k].words.forEach((w, i) => takeLoomWord(w, from, 1.2 + i * .35)); },
    onComplete: () => later(.3, () => loomRingSt.finish(taviThanks, [loomSt])),
  });
  const openLoomRing = () => {
    g.avoidAct(null); action(null); enter2('loom-puzzle'); o.teleport(LOOM_AT.x - .9, LOOM_AT.z + 3.3, 0);
    loomRing.open(LOOM_HOLO(), () => { if (beat === 'loom-puzzle') beat = 'loom'; });
  };
  // the loom has cut: the jam's words lift off its board into Zip's tray, and his engine opens before the loom
  const toRing = () => {
    if (!loomSays) loomSays = buildSayings(scene, LOOM_SAYINGS);
    const from = sayingAt('stuck').setY(sayingAt('stuck').y + .2), ws = LOOM_RING_STATION.content.ladder.reach[0].words;
    ws.forEach((w, i) => takeLoomWord(w, from, .2 + i * .22));
    later(.6 + ws.length * .22, openLoomRing);
  };
  // Tavi, the weaver, is stuck behind the loom's cloth: a voice and a shadow until freed
  const tavi = new T.Group(); tavi.position.copy(LOOM_AT).add(new T.Vector3(0, -.13, -.75)); tavi.visible = false; scene.add(tavi);
  // a person from the body kit (a face that worries behind the cloth and lights up when freed); a stand-in without the kit
  const taviP = o.person?.(57, TAVI_LOOK) ?? null;
  let taviHead: T.Object3D;
  if (taviP) { taviP.root.position.y = .13; taviP.root.rotation.y = Math.PI; taviP.speaker = 'Tavi'; taviP.feel('worried'); tavi.add(taviP.root); taviHead = taviP.headTop; }
  else {
    const taviBody = new T.Mesh(new T.CapsuleGeometry(.24, .62, 6, 12), new T.MeshLambertMaterial({ color: '#c46a4e' })); taviBody.position.y = .6; tavi.add(taviBody);
    taviHead = new T.Mesh(new T.SphereGeometry(.2, 16, 12), new T.MeshLambertMaterial({ color: '#e8b48c' })); taviHead.position.y = 1.2; tavi.add(taviHead);
    const taviScarf = new T.Mesh(new T.TorusGeometry(.19, .06, 8, 18), new T.MeshLambertMaterial({ color: '#6fb8e8' })); taviScarf.rotation.x = Math.PI / 2; taviScarf.position.y = .98; tavi.add(taviScarf);
  }
  const taviAt = new T.Vector3(); g.anchor('Tavi', () => tavi.visible ? taviHead.getWorldPosition(taviAt).setY(taviAt.y + (taviP ? .05 : .45)) : null);
  const cloth = new T.Mesh(new T.PlaneGeometry(2.2, 1.5), new T.MeshLambertMaterial({ color: '#e3b47e', side: T.DoubleSide, transparent: true, opacity: .92 }));
  cloth.position.copy(LOOM_AT).add(new T.Vector3(0, .95, -.4)); cloth.visible = false; scene.add(cloth);
  let taviFree = -1;
  const freeTavi = () => { zipFeels('happy', 3.5); taviFree = 0; sfx.chime(); taviP?.feel('happy'); taviP?.face?.rest('happy'); };
  let loomReady = false;
  // walking, solids and camera blockers on Loom Isle, once its dressing exists
  const readyLoom = (then: () => void) => {
    const built = world.islands.find(i => i.spec.id === LOOM_ISLE.id);
    if (!built) { setTimeout(() => readyLoom(then), 200); return; }
    if (!loomReady) {
      loomReady = true; prepareLoomRules();   // (task P1-L3: its machines' rules in idle slices)
      o.addWalk(LOOM_ISLE.center[0], LOOM_ISLE.center[1], LOOM_ISLE.radius * .86);
      for (const sld of built.d.solids) o.solid(sld.x, sld.z, sld.r);
      o.solid(LOOM_AT.x, LOOM_AT.z, 1.35);
      o.enterIsland(built.d.cameraBlockers.filter(b => b.name !== 'island-rock'));
      tavi.visible = cloth.visible = true; buildEvalCloth();
      // what Zip's engine reads on the isle, written where the player walks (task R: the ring's calls are read from it)
      if (!loomSays) loomSays = buildSayings(scene, LOOM_SAYINGS);
      for (const p of LOOM_SAYINGS.places) if (p.kind !== 'voice') o.solid(p.at[0], p.at[2], .45);
      buildKnotSays();
    }
    then();
  };
  const landOnLoom = () => {
    isle.leave(); o.setGround?.((LOOM_ISLE.elevation ?? 0)); enter2('loom'); o.teleport(LOOM_LAND.x, LOOM_LAND.z - 1.2, 0);
    later(9, () => strayHint('loom'));
  };
  const toLoom = () => { enter2('to-loom'); labCue('relay-done'); };
  // the hop to Loom Isle is flown too, a short lane of four rings and no drones (run 27: it was a cut,
  // "a little disappointing after the first one")
  const flyLoom = () => {
    const boat = boatRef ?? (() => { const b = skiff.release(); b.position.set(MOOR.x, b.position.y, MOOR.z); return b; })(); boatRef = boat;
    enter('fly'); isle.leave(); o.teleport(o.zip().x, o.zip().z, 0);
    const a = boat.position.clone(), b = LOOM_LAND.clone(), side = new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize(), up = LOOM_ISLE.elevation ?? 0;
    // (task B2: a wide S over the sea, long enough for its forks of three gates)
    const lane = hopLane(a, b, 0, up); void side;
    loud.flying('loom'); flight.start(boat, LOOM_LAND, r => { g.hush(FLIGHT_THOUGHTS); boat.position.set(LOOM_LAND.x - 1.6, boat.position.y, LOOM_LAND.z + .2);
      const f = fanStars(r); loud.landed([true, f.read, f.narrow], f.v); story.stars('hop', [true, f.read, f.narrow], { place: 'Loom Isle', ...f.vars }, () => {}); landOnLoom(); },
    { reveal: LOOM_AT, lane, drones: false, arrive: 'Loom Isle!', goal: 'Fly to Loom Isle', fan: LOOM_FAN, heat: skyHeat() });
  };
  // (task U: no "Onward" card: the skiff goes, and Zip says where in passing)
  const board = () => { action(null); stop2.thinkOnce('hop'); readyLoom(flyLoom); };
  // (task U: Tavi's lines are said in passing, not on cards: the first as Zip comes up, the second as the loom opens)
  let taviCalled = false;
  const talkLoom = () => { action(null); enter2('loom-puzzle'); const first = loomSt.state.phase === 'guided' && (loomSt.state.lifted as number) === 0; loom.open(); if (first) later(.5, () => stop2.bark('tavi', 'how')); };

  // ── Stop 3: Chime Isle (sampling and warmth). Story, station, rules: worlds/stop3-chime.ts; the isle:
  // worlds/chime-isle.ts; the console: chime.ts ──
  const chimeXZ = (id: string) => { const [x, z] = entityAt(CHIME_ISLE, id); return new T.Vector3(x, (CHIME_ISLE.elevation ?? 0) + .13, z); };
  const MOOR2 = LOOM_LAND.clone().add(new T.Vector3(-1.6, 0, .2)),   // (by the landing, in reach from walkable ground: flowcheck)
    CHIME_LAND = chimeXZ('chime-landing'), CHIME_AT = chimeXZ('chime-tower'), ORIEL_AT = chimeXZ('bard-oriel'), CROWD_AT = chimeXZ('crowd');
  const stop3 = createScriptRunner(STOP3_STORY, g, {
    anchors: { chimeMoor: () => MOOR2, 'chime-tower': () => CHIME_AT },
    onBeat: b => { if (b.checkpoint) save.set(b.checkpoint as Checkpoint); if (b.place) placeName = b.place; },
    later,
  });
  for (const i of validateScript(STOP3_STORY)) (i.level === 'error' ? console.error : console.warn)(`[story] ${i.where}: ${i.msg}`);
  const enter3 = (b: Beat) => { beat = b; stop3.enter(b); };
  const chimeSt = createStation(CHIME_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, CHIME_RULES);
  // the tower's moving parts (bells, lock wheel, vault door), found once the isle is dressed
  const tower = { root: null as T.Object3D | null, bells: [] as { p: T.Object3D; v: number; a: number }[], lock: null as T.Object3D | null, door: null as T.Object3D | null, spinT: 0, jamT: 0, doorK: 0, doorTo: 0 };
  const findTower = () => {
    if (tower.root) return true;
    scene.traverse(x => { if (!tower.root && x.name === 'chime-tower') tower.root = x; }); if (!tower.root) return false;
    const seek = (x: T.Object3D) => { if (!x.visible) return; if (/^chime-bell-/.test(x.name)) tower.bells.push({ p: x, v: 0, a: 0 }); if (x.name === 'chime-lock') tower.lock = x; if (x.name === 'chime-door') tower.door = x; x.children.forEach(seek); };
    seek(tower.root as T.Object3D);
    { const m0 = tower.bells[0]?.p.getObjectByProperty('isMesh', true) as T.Mesh | undefined; let only = true; (tower.root as T.Object3D).traverse(x => { const m = x as T.Mesh; if (m.isMesh && m.material === m0?.material && !tower.bells.some(b => { let q: T.Object3D | null = m; while (q && q !== b.p) q = q.parent; return !!q; })) only = false; });   // (only a material the bells alone wear)
    if (ERA_NEW && m0 && only && !Array.isArray(m0.material)) seams.push(towerSeam = signalSeam(m0.material, tower.bells.map(b => b.p), ERA_SIGNAL)); }   // (task W: signal bells)
    return true;
  };
  let towerSeam: ReturnType<typeof signalSeam> | null = null;
  const ringBells = (k = 1, chord = false) => { if (!findTower()) return; towerSeam?.ring(k); tower.bells.forEach((b, i) => { b.v += (chord ? 2.4 : 1.2) * k * (i % 2 ? 1 : -1); if (signal) { const at = b.p.getWorldPosition(new T.Vector3()); setTimeout(() => signal.pulse(at, Math.min(1, .5 * k)), chord ? i * 140 : i * 40); } if (chord) setTimeout(() => sfx.bell([0, 2, 4, 7, 9, 12][i % 6], .6), i * 140); }); };
  // Oriel the bard and a small crowd, from the game's people (main supplies them)
  const people: { p: Townsperson; face: number }[] = [];
  let oriel: (typeof people)[number] | null = null;
  const placePeople = () => {
    if (people.length || !o.person) return;
    const face = (x: number, z: number) => Math.atan2(CHIME_AT.x - x, CHIME_AT.z - z);
    const add = (seed: number, x: number, z: number, look?: Look) => { const p = o.person!(seed, look); if (!p) return null; p.root.position.set(x, CHIME_AT.y, z); p.root.rotation.y = face(x, z); scene.add(p.root); o.solid(x, z, .36); const e = { p, face: p.root.rotation.y }; people.push(e); return e; };
    oriel = add(211, ORIEL_AT.x, ORIEL_AT.z, ORIEL_LOOK); if (oriel) { oriel.p.speaker = 'Oriel'; oriel.p.face?.rest('worried'); }
    for (const [dx, dz, seed] of [[-1.2, .4, 301], [0, 1.1, 302], [1.1, .5, 303], [-.4, -.7, 304]] as const) add(seed, CROWD_AT.x + dx, CROWD_AT.z + dz);
  };
  const orielAt = new T.Vector3(); g.anchor('Oriel', () => oriel ? oriel.p.headTop.getWorldPosition(orielAt) : null);
  const crowd = (what: 'cheer' | 'groan' | 'laugh') => people.forEach((e, i) => {
    if (e === oriel) { if (what === 'cheer') { e.p.face?.rest('happy'); e.p.feel('happy'); } return; }
    if (what === 'cheer') setTimeout(() => e.p.wave(), i * 120); else e.p.setBase('Talk');
    e.p.feel(what === 'groan' ? 'sad' : 'happy'); if (what === 'cheer') e.p.face?.rest('warm');
    setTimeout(() => { e.p.setBase('Idle'); e.p.feel(null); }, 2600);
  });
  const chime = buildChime({ guide: g, host: o.host, station: chimeSt,
    onWorld: (what) => {
      if (what === 'cast') { ringBells(.5); tower.spinT = .8; }
      if (what === 'vault-opens') { tower.doorTo = 1; ringBells(1.2, true); spire.surge(); openJar(); }
      if (what === 'lock-grinds') tower.jamT = .7;
      if (what === 'lock-jams') { tower.jamT = 1.4; later(.4, () => stop3.thinkOnce('chime-warden')); }
      if (what === 'crowd-cheers') { zipFeels('happy', 4); crowd('cheer'); ringBells(1.6, true); spire.surge(); }
      if (what === 'heard-it') { crowd('groan'); zipFeels('worried', 2.5); }
      if (what === 'word-salad') crowd('laugh');
    },
    onDone: () => chimeSt.finish(chimeThanks) });
  function chimeThanks() { stop3.dialogue('thanks', { endStop3: () => {
    enter3('chime-done'); later(.4, () => voiceMoment.play(ZIP_AWAKE.loom + bonus(), ZIP_AWAKE.chime + bonus(), () => { later(3, () => stop3.thinkOnce('chime-done')); later(3 + DEMO_END.delay, () => callEnding()); }));
    later(2.2, () => { zipFeels('happy', 4); story.thinkOnce('voice-back'); });
  } }); }
  // ── The lab's cut-ins (task P1-S; worlds/first-words-lab.ts LAB_CUTINS, title.ts buildLabCutin): queued by story
  // moments, shown when nothing else holds the screen (no film, card or flight), play going on under them. Their status
  // line is Zip's anomaly flag (DECISIONS D1): 1 at the start (the title shows it), +1 at each moment LAB_STATUS.climbs
  // names, plus what the knots recorded (task P1-L: window.__vlFlag, a number of raises or { raised }). ──
  type VoiceLike = { has(w: string, t: string): boolean; play(w: string, t: string, o: object): Promise<void>; duration(w: string, t: string): number };
  const labSpeak = (who: string, text: string) => { const v = (window as unknown as { __vlVoice?: VoiceLike }).__vlVoice; if (!v?.has(who, text)) return 0; void v.play(who, text, { channel: 'bark' }); return v.duration(who, text); };
  // (task P1-W) an open console's header (its top edge to the bottom of its title line): a cut-in waits while it is up, and one
  // already playing never covers it
  const consoleHeads = () => { const hr = o.host.getBoundingClientRect(); return [...o.host.querySelectorAll<HTMLElement>('.relay-head')].filter(e => e.offsetParent !== null).map(e => { const c = (e.parentElement ?? e).getBoundingClientRect(), b = e.getBoundingClientRect(); return { x0: c.left - hr.left, y0: c.top - hr.top, x1: c.right - hr.left, y1: b.bottom - hr.top }; }).filter(r => r.x1 > r.x0); };
  const lab = buildLabCutin(o.host, { speak: labSpeak, skip: S.labels.skip, keepOff: consoleHeads, hold: () => g.cardOpen, holdMax: LAB_STATUS.holdMax });   // (task P1-X: never over a card)
  const labQueue: string[] = [], labPlayed = new Set<string>(), flagRaised = new Set<string>(); let cleanFlight = false, flagShown = 1, labRoom = false;
  const knotFlag = () => { const v = (window as unknown as { __vlFlag?: number | { raised?: number } }).__vlFlag; return typeof v === 'number' ? v : typeof v?.raised === 'number' ? v.raised : 0; };
  /** what the knots say Zip did with the Warden's word: read it as text, not an order (P1-L's { read } count), for the ending */
  const knotsRead = () => { const v = (window as unknown as { __vlFlag?: { read?: number } }).__vlFlag; return typeof v === 'object' && v ? v.read ?? 0 : 0; };
  const flagNow = () => 1 + flagRaised.size + knotFlag();
  const labCue = (when: string) => { if (LAB_STATUS.climbs.includes(when)) flagRaised.add(when); for (const c of LAB_CUTINS) if (c.when === when && !labPlayed.has(c.id)) { labPlayed.add(c.id); labQueue.push(c.id); } };
  const labCond = (k: string) => k === 'misfire:sink' ? !!(window as unknown as { __vlLoud?: { found?: string[] } }).__vlLoud?.found?.includes('sink') : k === 'clean-flight' ? cleanFlight : false;
  const playLab = (id: string, done?: () => void) => {
    const c = LAB_CUTINS.find(x => x.id === id); if (!c) { done?.(); return; }
    const lead = c.first?.find(f => labCond(f.if)), lines = lead ? [...lead.lines, ...c.lines] : c.lines, n = flagNow();
    const status = c.status ?? LAB_STATUS.flag(n), from = !c.status && n !== flagShown ? LAB_STATUS.flag(flagShown) : undefined; if (!c.status) flagShown = n;
    if (!c.black) { labRoom = true; g.makeRoom(true); }
    lab.play({ lines, status, from, black: c.black, done: () => { if (labRoom) { labRoom = false; g.makeRoom(false); } done?.(); } });
  };
  // (and once Zip's thoughts are said: a cut-in holds them, and a held thought comes back later, somewhere else in the view)
  // (task P1-V, one voice at a time: and when no callout or line in passing is on screen; while it plays, the voices under it wait)
  const labFree = () => cut < 0 && opening < 0 && ending < 0 && !titleView && !g.cardOpen && beat !== 'fly' && !flight.active && !g.thinking && !g.barking && !g.voiceAbove('callout') && !g.speaking('callout') && !consoleHeads().length;
  g.voiceFrom('cutin', () => lab.active);   // (its lines; the slim monitor that only shows the flag is not a voice)
  // the screen the story has up (guide.ts): a line asked for in the world waits out a flight or a film, and one asked for in
  // them belongs there (a stop's rank line plays at the landing, never mid-flight: review B 9)
  g.sceneFrom(() => titleView || cut >= 0 || opening >= 0 || ending >= 0 || catchT >= 0 || hangT >= 0 ? 'film' : beat === 'fly' || flight.active ? 'flight' : null);
  const tickLab = (dt: number) => { lab.tick(dt); if (!lab.active && labQueue.length && labFree()) playLab(labQueue.shift()!); };
  (window as unknown as { __vlLab?: unknown }).__vlLab = { get state() { return lab.state; }, get queue() { return labQueue.slice(); }, get flag() { return flagNow(); }, cue: labCue, play: (id: string) => playLab(id) };

  // ── The clues (task P1-S; worlds/first-words-story.ts STORY_CLUES): props with readable text. Each offers its writing
  // close up like a sign (kit/sayings sayingsInWorld, main.ts shows it), and nothing points at it ──
  const C = STORY_CLUES, brass = new T.MeshLambertMaterial({ color: '#b8893a' });
  const clueTex = (lines: string[], s: { bg: string; ink: string; font: string; lh: number; pad: number; W?: number; weave?: string; edge?: string }) => {
    const W = s.W ?? 1024, H = Math.ceil(s.pad * 2 + lines.length * s.lh), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!;
    c.fillStyle = s.bg; c.fillRect(0, 0, W, H);
    if (s.weave) { c.strokeStyle = s.weave; c.lineWidth = 2; for (let x = 0; x < W; x += 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
    if (s.edge) { c.strokeStyle = s.edge; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); }
    c.fillStyle = s.ink; c.font = s.font; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((l, i) => c.fillText(l, W / 2, s.pad + s.lh * (i + .5), W - s.pad * 2));
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return { tex, aspect: H / W };
  };
  // its writing, read close up from in front (like a sign's)
  const clueReader = (id: string, at: T.Vector3, yaw: number, text: string, reach = 2.8): BuiltSayings => {
    const front = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), place = { id, kind: 'plaque' as const, at: [at.x, at.y, at.z] as [number, number, number], yaw, step: 0 };
    return { group: new T.Group(), anchor: k => k === id ? at.clone() : null, glow: () => {},
      near: (p, r = reach) => { const dx = p.x - at.x, dz = p.z - at.z; if (Math.hypot(dx, dz) > r || dx * front.x + dz * front.z < .2 || Math.abs(p.y - at.y) > 4) return null; return { place, text, at: at.clone().setY(at.y + .6) }; } };
  };
  const inFront = (at: T.Vector3, yaw: number, r: number) => { const z = o.zip(), dx = z.x - at.x, dz = z.z - at.z; return Math.hypot(dx, dz) < r && dx * Math.sin(yaw) + dz * Math.cos(yaw) > .2 && Math.abs(z.y - at.y) < 4; };
  // the outlook: the courier's mooring post, its two plates (the older one dim)
  // (task ST1) in the first level there is no post: a worn 14 lies in the paving there (city/court-bed.ts)
  if (!cityLevel) { const [bx, bz] = C.berth.at, f = new T.Vector3(Math.sin(C.berth.yaw), 0, Math.cos(C.berth.yaw));
    const post = new T.Mesh(new T.CylinderGeometry(.05, .07, 1.45, 10), brass); post.position.set(bx, .13 + .725, bz); post.name = 'clue-berth'; scene.add(post); o.solid(bx, bz, .12);
    for (const pl of C.berth.plates) {
      const { tex, aspect } = clueTex([pl.text], pl.old ? { bg: '#5d4b33', ink: '#cdb88c', font: '700 60px Georgia, DejaVu Serif, serif', lh: 88, pad: 22, W: 700, edge: '#3b2f20' } : { bg: '#d8a94a', ink: '#2a1d0e', font: '700 60px Georgia, DejaVu Serif, serif', lh: 88, pad: 22, W: 460, edge: '#8a6424' });
      const w = pl.old ? .86 : .56, m = new T.Mesh(new T.PlaneGeometry(w, w * aspect), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
      m.position.set(bx + f.x * .07, .13 + pl.y, bz + f.z * .07); m.rotation.y = C.berth.yaw; scene.add(m);
    }
    sayingsInWorld.all.unshift(clueReader('clue-berth', new T.Vector3(bx, 1.1, bz), C.berth.yaw, C.berth.plates.map(p => p.text).join('\n')));
  }
  // Loom Isle: a bolt of the loom's old cloth on a rack by the path, the transcript woven in (built with the isle's walks)
  let evalCloth: { at: T.Vector3; yaw: number } | null = null;
  function buildEvalCloth() {
    if (evalCloth) return; const K = C.cloth, y0 = (LOOM_ISLE.elevation ?? 0) + .13, [cx, cz] = K.at, side = new T.Vector3(Math.cos(K.yaw), 0, -Math.sin(K.yaw));
    const rack = new T.Group(); rack.position.set(cx, y0, cz); rack.rotation.y = K.yaw; rack.name = 'clue-cloth'; scene.add(rack);
    const wood = new T.MeshLambertMaterial({ color: '#5b4334' });
    for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.04, .05, 2.3, 8), wood); p.position.set(s * (K.w / 2 + .08), 1.15, 0); rack.add(p); o.solid(cx + side.x * s * (K.w / 2 + .08), cz + side.z * s * (K.w / 2 + .08), .1); }
    const bar = new T.Mesh(new T.CylinderGeometry(.03, .03, K.w + .3, 8), brass); bar.rotation.z = Math.PI / 2; bar.position.y = 2.26; rack.add(bar);
    const { tex, aspect } = clueTex(K.lines, { bg: '#2b2350', ink: '#8ff0dc', font: '600 58px ui-monospace, Consolas, "DejaVu Sans Mono", monospace', lh: 84, pad: 40, weave: '#3a3170', edge: '#e2b45c' });
    const h = K.w * aspect, cl = new T.Mesh(new T.PlaneGeometry(K.w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false, side: T.DoubleSide })); cl.position.y = 2.22 - h / 2; rack.add(cl);
    evalCloth = { at: new T.Vector3(cx, y0 + 2.22 - h / 2, cz), yaw: K.yaw };
    sayingsInWorld.all.unshift(clueReader('clue-cloth', evalCloth.at, K.yaw, K.lines.join('\n'), K.reach));
  }
  // the Chime vault: when it opens, a jar of light with a voice in it that isn't the town's; it says its line on a loop
  let jar: { at: T.Vector3; light: T.Mesh; plays: number; nextAt: number } | null = null;
  const jarHead = new T.Vector3(); g.anchor(C.jar.speaker, () => jar ? jarHead.copy(jar.at).setY(jar.at.y + .75) : null);
  function openJar() {
    if (jar || !findTower() || !tower.door) return;
    const at = tower.door.getWorldPosition(new T.Vector3()), toward = new T.Vector3(CHIME_LAND.x - at.x, 0, CHIME_LAND.z - at.z); if (toward.lengthSq() > .01) at.addScaledVector(toward.normalize(), .9);   // (in front of the door, on the landing's side) at.y = CHIME_AT.y + .02;
    const root = new T.Group(); root.position.copy(at); root.scale.setScalar(3.2); root.name = 'clue-jar'; scene.add(root);
    const glass = new T.Mesh(new T.CylinderGeometry(.09, .09, .18, 16, 1, true), new T.MeshLambertMaterial({ color: '#dfe8f0', transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false })); glass.position.y = .09; root.add(glass);
    const cap = new T.Mesh(new T.CylinderGeometry(.095, .095, .03, 16), new T.MeshLambertMaterial({ color: '#eef1f5' })); cap.position.y = .195; root.add(cap);
    const light = new T.Mesh(new T.SphereGeometry(.05, 12, 8), new T.MeshBasicMaterial({ color: '#ffb46e', toneMapped: false })); light.position.y = .09; root.add(light);
    jar = { at, light, plays: 0, nextAt: t + C.jar.after };
  }
  const tickClues = () => {
    if (evalCloth && (beat.startsWith('loom') || beat === 'to-chime') && !g.cardOpen && inFront(evalCloth.at, evalCloth.yaw, C.cloth.reach)) story.thinkOnce(C.cloth.thought);
    if (!jar) return; const J = C.jar, z = o.zip();
    jar.light.scale.set(1, 1.5, 1).multiplyScalar(1 + .3 * Math.abs(Math.sin(t * 5.3) * Math.sin(t * 2.1)));   // a voice with no sound
    if (jar.plays < J.times && t >= jar.nextAt && Math.hypot(z.x - jar.at.x, z.z - jar.at.z) < J.near) {
      jar.plays++; jar.nextAt = t + J.again; const secs = g.bark(J.speaker, J.line, 3.2, { anon: true, ambient: jar.plays > 1 }) || 3.2;   // (no name: the player should recognise the voice in the lab cut-in, not read it off a label)
      if (jar.plays === 1) { later(secs + .5, () => story.thinkOnce(J.thought)); later(secs + J.cue, () => labCue('jar-heard')); }
    }
  };
  (window as unknown as { __vlClues?: unknown }).__vlClues = { get cloth() { return evalCloth?.at.toArray() ?? null; }, get clothYaw() { return C.cloth.yaw; }, get jar() { return jar ? { at: jar.at.toArray(), plays: jar.plays } : null; }, openJar: () => openJar(), buildCloth: () => buildEvalCloth() };

  // ── Mira's marks (worlds/first-words-marks.ts; the lantern: kit/left-lantern.ts): on each isle, a lantern she said into
  // being and dropped through the Warden's hatch, on the way from the landing to the stop's machine. Reach one and her
  // line plays out of it (her bubble over it); Zip answers in a thought. Shown only near its isle. ──
  const MARK_ISLES = [BLOSSOM_ISLE, LOOM_ISLE, CHIME_ISLE];
  const marks = MIRA_MARKS.marks.map(m => {
    const spec = MARK_ISLES.find(s => s.id === m.isle)!, at = new T.Vector3(spec.center[0] + m.at[0], (spec.elevation ?? 0) + (spec.topY ?? .13), spec.center[1] + m.at[1]);
    const l = buildLeftLantern({ ...MIRA_MARKS.look, tilt: m.tilt }); l.root.position.copy(at); l.root.rotation.y = .35 * Math.sign(m.tilt); l.root.visible = false; scene.add(l.root);
    return { m, at, l, heard: false, solid: false, heardAt: -1 };
  });
  type Mark = (typeof marks)[number];
  const markLight = new T.Vector3();
  const hearMark = (k: Mark) => {
    k.heard = true; k.heardAt = t; k.l.flare(); sfx.chime(); zipFeels('happy', 3);
    o.music?.cue?.('beacon', { pan: .8 * aimV.set(k.at.x - o.camera.position.x, 0, k.at.z - o.camera.position.z).normalize().dot(tmp.setFromMatrixColumn(o.camera.matrixWorld, 0)) });   // (P1-M: her theme from the lantern's side)
    // the view eases round to the side so the lantern isn't hidden behind Zip (any look input cancels it)
    const z = o.zip(), toward = Math.atan2(-(k.at.x - z.x), -(k.at.z - z.z));
    if (!o.reduced?.()) o.ease?.(toward + .75, 1.4, 2.2);
    later(MIRA_MARKS.delay, () => {
      // her voice comes out of the lantern: her bubble sits over it while the line plays, then goes back to her
      g.anchor('Mira', () => k.l.root.visible ? k.l.lightAt(markLight).setY(markLight.y + .55) : null);
      const secs = g.bark('Mira', k.m.line) || 2.2 + k.m.line.length * .055;
      later(secs + .3, () => g.anchor('Mira', headOf(mira, 2.0)));
      const reply = k.m.reply; if (reply) later(secs + MIRA_MARKS.replyAfter, () => g.thinkOnce('mark-' + k.m.id, reply));
    });
  };
  const tickMarks = (dt: number) => {
    const z = o.zip(), free = beat !== 'fly' && !(g.cardOpen || ending >= 0 || isle.busy || loom.active || chime.active || flight.active || voiceMoment.active || engine.active || loomRing.active || lockRing.active || bardRing.active || knot.active || knot3.active);
    for (const k of marks) {
      // (task WO1) the run's Gate is not the old game's isle: her lantern stays away (the run clears the isle of the old game)
      const d = Math.hypot(z.x - k.at.x, z.z - k.at.z), near = d < 45 && Math.abs(z.y - k.at.y) < 6 && beat !== 'fly' && beat !== 'run';
      if (near !== k.l.root.visible) { k.l.root.visible = near; if (near && !k.solid) { k.solid = true; o.solid(k.at.x, k.at.z, .22); } }
      if (!near) continue;
      k.l.tick(dt);
      if (!k.heard && free && d < MIRA_MARKS.reach) hearMark(k);
    }
  };
  (window as unknown as { __vlMarks?: unknown }).__vlMarks = { get why() { return { beat, card: g.cardOpen, ending, isle: isle.busy, loom: loom.active, chime: chime.active, flight: flight.active, voice: voiceMoment.active, engine: engine.active, zip: o.zip().toArray() }; }, get list() { return marks.map(k => ({ id: k.m.id, at: k.at.toArray(), heard: k.heard, shown: k.l.root.visible, glow: k.l.glow })); } };
  // ── The demo's end (worlds/first-words-demo.ts): a beat, not a card. After Stop 3 the last of Mira's lanterns glows
  // again (the goal, its beacon on it); Zip goes to it and stands facing the Warden's tower on the horizon. Its light
  // lets go and streams off over the dusk to a lit window high in the tower, her voice comes back faint along it, and
  // the Warden's shape in the window turns round. Back on the isle: the title "To be continued" over the dusk and Zip's
  // one quiet line, then control comes back by itself. Skippable at any moment; nothing in it waits for input. ──
  const E = DEMO_END, lastMark = marks[marks.length - 1];
  // (his window sits on the tower's axis; it is depth-tested, so the isles hide it like anything else)
  const WINDOW_AT = SPIRE.at.clone().add(new T.Vector3(0, SPIRE.height * E.window.up, 0));
  const warden = buildWindowFigure({ size: E.window.size, window: 1.6, overlay: false, ears: E.window.ears }); warden.root.position.copy(WINDOW_AT); scene.add(warden.root);
  const lightFlight = buildLightFlight(scene, { color: E.window.light });
  let ending = -1, endWas = -1, calling = false, wardenK = 0, turnK = 0, endBlack = false;
  const endV = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 1.6 }, endFrom = new T.Vector3(), endDir = new T.Vector3(), endSide = new T.Vector3();
  const endTitle = document.createElement('div'); endTitle.className = 'end-title'; endTitle.hidden = true; endTitle.innerHTML = '<h2></h2>'; endTitle.querySelector('h2')!.textContent = E.title; o.host.appendChild(endTitle);
  const endSkip = document.createElement('button'); endSkip.type = 'button'; endSkip.className = 'round end-skip'; endSkip.textContent = E.skip; endSkip.hidden = true; o.host.appendChild(endSkip);
  // (a touch acts on pointerup, like the guide's buttons: the click a phone synthesizes after a touch can be lost or land
  // behind; a mouse or a keyboard uses the click. Ending twice does nothing.)
  endSkip.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; e.stopPropagation(); finishEnding(true); });
  endSkip.addEventListener('click', e => { e.stopPropagation(); finishEnding(true); });
  const windowBubble = new T.Vector3(); const wardenWindow = () => ending >= 0 ? windowBubble.copy(WINDOW_AT).setY(WINDOW_AT.y + E.window.size * .75) : null;
  // the last lantern calls: Zip walks to it, and the beat starts there (the bench and the tests can start it anywhere)
  const callEnding = () => { if (beat !== 'chime-done' || ending >= 0) return; calling = true; lastMark.heard = true; lastMark.l.call(true); goal(E.goal, lastMark.at.clone().setY(lastMark.at.y + .4)); };
  const startEnding = () => {
    if (ending >= 0 || beat !== 'chime-done' || chime.active) return;
    calling = false; goal(null, null); g.hush(); g.quiet();
    // Zip stands beside the lantern (it on his left, in the view), facing the tower on the horizon
    endDir.copy(SPIRE_MID).sub(lastMark.at).setY(0).normalize(); endSide.set(-endDir.z, 0, endDir.x);
    const sx = lastMark.at.x - endSide.x * .9 - endDir.x * .2, sz = lastMark.at.z - endSide.z * .9 - endDir.z * .2;
    o.teleport(sx, sz, Math.atan2(-endDir.x, -endDir.z));
    ending = 0; endWas = -1; endV.cut++; endFrom.copy(o.zip()); zipFeels('determined'); o.host.classList.add('cutscene'); endSkip.hidden = false;
    lastMark.l.call(false); lastMark.l.flare(); lastMark.l.glow = 1; wardenK = .45;
  };
  // control comes back: at the end of the beat, or at once on a skip (the title still shows a moment, over play)
  const finishEnding = (skipped: boolean) => {
    if (ending < 0) return;
    ending = -1; endWas = -1; endSkip.hidden = true; o.host.classList.remove('cutscene'); lightFlight.stop(); wardenK = .45; warden.turn(1); warden.glow(0);
    if (endBlack) { endBlack = false; lab.skip(); } labCue('epilogue');   // (P1-S: the lab's last word, once control is back)
    g.quiet('Mira'); g.anchor('Mira', headOf(mira, 2.0)); lastMark.l.glow = .25; zipFeels(null);
    if (skipped) { endTitle.hidden = false; endTitle.classList.add('on'); later(2.2, () => endTitle.classList.remove('on')); }
    else endTitle.classList.remove('on');
    later(2.4, () => { if (ending < 0) endTitle.hidden = true; });
    goal(E.after(finds.count, finds.total), null);
  };
  // (tests and shot scripts: where the beat is)
  (window as unknown as { __vlEnding?: unknown }).__vlEnding = { get t() { return ending; }, get calling() { return calling; }, get flight() { return lightFlight.progress; }, get turn() { return turnK; }, get window() { return wardenK; },
    get title() { return !endTitle.hidden && endTitle.classList.contains('on'); }, get skip() { return !endSkip.hidden; }, get lantern() { return lastMark.at.toArray(); }, get head() { return lightFlight.progress >= 0 ? { at: lightFlight.headAt.toArray(), visible: lightFlight.head.visible, scale: lightFlight.head.scale.x, opacity: (lightFlight.head.material as T.SpriteMaterial).opacity, pts: lightFlight.points.visible } : null; }, at: E.at };
  const tickEnding = (dt: number) => {
    // the far window is always there, faintly lit (from the isles it is a point of light high in the tower)
    if (beat === 'chime-done' || ending >= 0) { warden.set(wardenK); } else warden.set(0);
    if (calling && !g.cardOpen && Math.hypot(o.zip().x - lastMark.at.x, o.zip().z - lastMark.at.z) < MIRA_MARKS.reach) startEnding();
    if (ending < 0) return;
    if (endBlack) { if (lab.active) { ending = endWas; return; } endBlack = false; }   // (the lab's cut-in over black holds the beat)
    const A = E.at, c = ending, c0 = endWas, at = (x: number) => c0 < x && c >= x; endWas = c;
    lightFlight.view(innerHeight * Math.min(2, devicePixelRatio), (o.camera as T.PerspectiveCamera).fov); lightFlight.tick(dt, o.camera);
    if (at(A.release)) {
      // the light lets go of the lantern and goes to him
      sfx.chime(); lightFlight.fly(lastMark.l.lightAt(new T.Vector3()), WINDOW_AT, A.fly, { lift: 6, near: .4, far: 16, done: () => { spire.surge(); sfx.bell(7, .5); } });
    }
    // the lantern's light drains into the flight
    if (c > A.release) lastMark.l.glow = Math.max(.12, 1 - (c - A.release) / 1.6);
    // his window brightens as the light reaches it, then settles
    const arrive = A.release + A.fly; warden.glow(c < arrive ? 0 : Math.max(0, 1 - (c - arrive) / 4));
    if (at(A.cut)) endV.cut++;
    if (at(A.mira)) { g.anchor('Mira', wardenWindow); g.bark('Mira', E.mira); }
    // he turns round in the window: his back to us, then facing us, eyes lit
    turnK = T.MathUtils.smoothstep(c, A.turn, A.turn + 1.1); warden.turn(turnK); if (at(A.turn)) sfx.bell(0, .35);
    if (c > A.cut && c < A.back) wardenK = 1;
    // (P1-S) the twist is his ears and one word: he calls Zip by his number; a second line if Zip read his words, not obeyed
    if (at(A.hello)) { g.anchor('Warden', wardenWindow); g.bark('Warden', E.hello, 2.2, { tone: 'warden' }); }
    if (at(A.read) && knotsRead() > 0) g.bark('Warden', E.read, 2.8, { tone: 'warden' });
    if (at(A.back)) { endV.cut++; wardenK = .45; g.quiet('Mira'); g.quiet('Warden'); g.anchor('Mira', headOf(mira, 2.0)); g.anchor('Warden', () => ship.visible ? shipVoice.copy(ship.position).setY(ship.position.y + 1.4) : null);
      // the lab, over black: the archived checkpoint is drawing power (its lines hold the beat's clock)
      endBlack = true; labPlayed.add('power'); playLab('power'); }
    if (at(A.title)) { endTitle.hidden = false; void endTitle.offsetWidth; endTitle.classList.add('on'); }
    if (at(A.ask)) { lab.status(LAB_STATUS.flag(flagNow()), A.flag); g.think(E.ask); }
    if (at(A.zip)) g.think(E.zip);
    if (c >= A.end) finishEnding(false);
  };
  // the shots: A behind Zip and the lantern, rising, the window high in the frame (the light crosses the frame to it);
  // B close on the window in the tower, a slow push in; then A again, risen, under the title
  const endDirTmp = new T.Vector3(), endLookA = new T.Vector3(), endLookB = new T.Vector3();
  const endShot = () => {
    if (ending < 0) return null;
    const A = E.at, c = ending;
    if (c >= A.cut && c < A.back) {
      const k = (c - A.cut) / (A.back - A.cut), toward = endDirTmp.copy(endFrom).sub(WINDOW_AT).setY(0).normalize();
      endV.pos.copy(WINDOW_AT).addScaledVector(toward, 64 - 16 * k).setY(WINDOW_AT.y - 7 + 2 * k); endV.look.copy(WINDOW_AT).setY(WINDOW_AT.y + 2);
      endV.rate = 3; return endV;
    }
    const k = c >= A.back ? 1 : T.MathUtils.smootherstep(Math.min(c / A.cut, 1), 0, 1);
    endV.pos.copy(endFrom).addScaledVector(endDir, -(3.0 + .7 * k)).addScaledVector(endSide, -(.45 + .2 * k)).setY(endFrom.y + 1.3 + 1.3 * k);   // (not further back: the crowd stands behind)
    // look between the ground ahead of Zip and the window, leaning to the window as the camera rises
    endLookA.copy(endFrom).addScaledVector(endDir, 4).setY(endFrom.y + .8).sub(endV.pos).normalize();
    endLookB.copy(WINDOW_AT).sub(endV.pos).normalize();
    endV.look.copy(endLookA.lerp(endLookB, .26 + .14 * k).normalize()).multiplyScalar(30).add(endV.pos);
    endV.rate = c >= A.back ? 6 : 1.6; return endV;
  };
  // at the tower, a shot that keeps the tower and its bells in the top half of a phone, above the console
  const chimeShotV = { pos: new T.Vector3(), look: new T.Vector3() };
  const chimeShot = () => {
    if (!chime.active) return null;
    const portrait = o.aspect() < .8, p = CHIME_AT;
    chimeShotV.pos.set(p.x + 2.4, p.y + (portrait ? 3.4 : 2.6), p.z + (portrait ? 10.5 : 8.5)); chimeShotV.look.set(p.x, p.y + (portrait ? 1.6 : 3.2), p.z);
    return chimeShotV;
  };
  let chimeReady = false;
  const readyChime = (then: () => void) => {
    world.show('next2', true);
    const built = world.islands.find(i => i.spec.id === CHIME_ISLE.id);
    if (!built) { setTimeout(() => readyChime(then), 200); return; }
    if (!chimeReady) {
      chimeReady = true; prepareChimeRules();   // (task P1-L3: the tower's rules in idle slices, not at the first tap)
      o.addWalk(CHIME_ISLE.center[0], CHIME_ISLE.center[1], CHIME_ISLE.radius * .86);
      for (const sld of built.d.solids) o.solid(sld.x, sld.z, sld.r);
      o.solid(CHIME_AT.x, CHIME_AT.z, 1.45);
      placePeople(); findTower(); buildChimeSays();
    }
    o.enterIsland(built.d.cameraBlockers.filter(b => b.name !== 'island-rock'));
    then();
  };
  const landOnChime = () => {
    o.setGround?.((CHIME_ISLE.elevation ?? 0)); enter3('chime'); o.teleport(CHIME_LAND.x, CHIME_LAND.z - 1.2, 0);
  };
  // the hop to Chime Isle: flown, a lane of five rings, no drones yet
  const flyChime = () => {
    const boat = boatRef ?? (() => { const b = skiff.release(); b.position.set(MOOR2.x, b.position.y, MOOR2.z); return b; })(); boatRef = boat;
    boat.position.set(MOOR2.x, (LOOM_ISLE.elevation ?? 0) + .6, MOOR2.z);
    enter('fly'); o.teleport(o.zip().x, o.zip().z, 0);
    const a = boat.position.clone(), b = CHIME_LAND.clone(), side = new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize(), up0 = LOOM_ISLE.elevation ?? 0, up1 = CHIME_ISLE.elevation ?? 0;
    // (task B2: a wide S over the sea, long enough for its forks of four gates)
    const lane = hopLane(a, b, up0, up1); void side;
    loud.flying('chime'); flight.start(boat, CHIME_LAND, r => { g.hush(FLIGHT_THOUGHTS); boat.position.set(CHIME_LAND.x - 3, boat.position.y, CHIME_LAND.z + 1);
      const f = fanStars(r); loud.landed([true, f.read, f.narrow], f.v); story.stars('hop', [true, f.read, f.narrow], { place: 'Chime Isle', ...f.vars }, () => {}); landOnChime(); },
    { reveal: CHIME_AT, lane, drones: false, arrive: 'Chime Isle!', goal: 'Fly to Chime Isle', fan: CHIME_FAN, heat: skyHeat() });
  };
  // after Stop 3 (once the demo's end has played): fly again, round Chime Isle and back, through the warmth dial in the sky
  // first; the gates after it follow the warmth flown through (task B2)
  // (the skiff waits off the isle's edge; it is boarded from the landing pad beside it)
  const WARM_MOOR = CHIME_LAND.clone().add(new T.Vector3(-3, 0, 1)), WARM_AT = CHIME_LAND.clone().add(new T.Vector3(-.6, 0, -.4)); let warmReady = false;
  (window as unknown as { __vlWarmSky?: unknown }).__vlWarmSky = { moor: [WARM_AT.x, WARM_AT.z], get ready() { return warmReady; } };   // test hook (flowcheck)
  const flyWarm = () => {
    const boat = boatRef ?? (boatRef = skiff.release()); action(null);   // (a save resumed on Chime Isle: the skiff comes over)
    boat.position.set(WARM_MOOR.x, (CHIME_ISLE.elevation ?? 0) + .6, WARM_MOOR.z); o.teleport(o.zip().x, o.zip().z, 0);
    const left = (chimeSt.state.warmth as keyof typeof WARMTH_T) ?? 'warm';
    loud.flying('warm'); flight.start(boat, CHIME_LAND, r => { g.hush(FLIGHT_THOUGHTS); boat.position.set(WARM_MOOR.x, boat.position.y, WARM_MOOR.z); o.teleport(CHIME_LAND.x, CHIME_LAND.z - 1.2, 0);
      const f = fanStars(r), heat = WARM_SKY.gates(left).find(x => x.heat === r.heat)?.label.toLowerCase() ?? left;
      loud.landed([true, f.read, f.narrow], f.v); story.stars('warm', [true, f.read, f.narrow], { heat, ...f.vars }, () => {}); },
    { reveal: CHIME_AT, lane: loopLane(new T.Vector3(CHIME_ISLE.center[0], CHIME_LAND.y, CHIME_ISLE.center[1]), CHIME_LAND), drones: false, arrive: WARM_SKY.arrive, goal: WARM_SKY.goal, fan: WARM_SKY.fan, heat: skyHeat(), heatGates: WARM_SKY.gates(left) });
  };
  const board3 = () => { action(null); stop3.thinkOnce('hop3'); readyChime(flyChime); };
  // ── Rung 4 at Stop 2 (task R): the Warden's knot. To leave, Zip tells the skiff where to go on his ring, with the
  // Warden's "Sink" pinned in front (worlds/stop2-loom.ts KNOT_*): the engine's words must push it out ──
  const knotSt = createStation(KNOT_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, KNOT_RULES);
  const knotCarried: string[] = [];
  let knotSays: ReturnType<typeof buildSayings> | null = null, knotDip = 0;
  const knotAt = new T.Vector3();
  const knotTarget = () => boatRef ? boatRef.getWorldPosition(knotAt).setY(boatRef.position.y + .9) : knotAt.copy(MOOR2).setY(MOOR2.y + 1);
  const knotHear = (k: string) => { if (k === 'sink') { knotDip = 1; sfx.boing(); } else if (k === 'wake') sfx.chime(); return k === 'sink' ? 2.6 : 1.8; };
  const knot = buildEngine(scene, {
    guide: g, host: o.host, camera: o.camera, station: knotSt, zip: o.zip, game: { scene: 'wake' }, awake: () => ZIP_AWAKE.loom,
    carried: () => knotCarried, carry: () => {}, target: knotTarget, hear: knotHear,
    onThought: id => { if (id === 'outcome:sinks' || id === 'outcome:hushed') later(.4, () => stop2.thinkOnce(id === 'outcome:hushed' ? 'knot-hushed' : 'knot-sink')); },
    // it sank: the signpost's "Chime" lifts off into his tray
    onReach: step => { const L2 = KNOT_STATION.content.ladder, k = L2.reach.findIndex(r => r.name === step), pl = KNOT_SAYINGS.places.find(p => p.id === 'signpost')!;
      L2.reach[k]?.words.forEach((w, i) => later(1 + i * .3, () => giveWord(w, new T.Vector3(...pl.at), () => { if (knotSt.act('absorb.' + w).ok && !knotCarried.includes(w)) knotCarried.push(w); wordIn(); knot.refresh(); }))); },
    onComplete: () => later(.3, () => knotSt.finish(() => { stop2.thinkOnce('knot-free'); later(1.2, board3); })),
  });
  // the signpost by the mooring (the knot's one saying not in the town), built with the isle
  function buildKnotSays() { if (knotSays) return; const sp = KNOT_SAYINGS.places.filter(p => p.id === 'signpost'); knotSays = buildSayings(scene, { ...KNOT_SAYINGS, places: sp, lines: KNOT_SAYINGS.lines.filter(l => l.place === 'signpost') }); for (const p of sp) o.solid(p.at[0], p.at[2], .4); }
  const openKnot = () => {
    g.avoidAct(null); action(null); buildKnotSays();
    if (!boatRef) { const b = skiff.release(); b.position.set(MOOR2.x, (LOOM_ISLE.elevation ?? 0) + .6, MOOR2.z); boatRef = b; }
    // his own words, the ones the skiff woke to, go in his tray at once
    for (const w of KNOT_STATION.content.ladder.reach[0].words) if (knotSt.act('absorb.' + w).ok) knotCarried.push(w);
    o.teleport(MOOR2.x - .4, MOOR2.z - 3.1, Math.PI);
    knot.open(new T.Vector3(MOOR2.x + .55, (LOOM_ISLE.elevation ?? 0) + 2.75, MOOR2.z - 1.75), () => {}, Math.PI);
  };
  // (task U: Oriel's lines are said in passing, as Tavi's: the first as Zip comes up to the tower, the second as it opens)
  let orielCalled = false;
  const talkChime = () => {
    if (!CHIME_CONSOLE) { openChimeRing(); return; }
    action(null); enter3('chime-puzzle'); const first = chimeSt.state.phase === 'guided' && !(chimeSt.state.casts as number); chime.open(); if (first) later(.5, () => stop3.bark('bard', 'how'));
  };
  // ── Task R (audit I3): the tower's two machines on Zip's own ring, with the warmth dial (worlds/stop3-chime.ts). The
  // vault's lock asks three times (its tumblers show each word); then Oriel's verse, the crowd's heard lines over them ──
  const lockSt = createStation(CHIME_LOCK_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, CHIME_LOCK_RULES);
  const bardSt = createStation(CHIME_BARD_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, CHIME_BARD_RULES);
  const lockCarried: string[] = [], bardCarried: string[] = [];
  let chimeSays: ReturnType<typeof buildSayings> | null = null;
  // what Zip's engine reads on the isle, written where the player walks (built once the isle is dressed)
  const buildChimeSays = () => { if (chimeSays) return; chimeSays = buildSayings(scene, CHIME_SAYINGS); for (const p of CHIME_SAYINGS.places) if (p.kind !== 'voice') o.solid(p.at[0], p.at[2], .45); };
  const chimeSaying = (id: string) => { const pl = CHIME_SAYINGS.places.find(p => p.id === id)!; return new T.Vector3(...pl.at).setY(pl.at[1] + .2); };
  const takeChimeWord = (st2: typeof lockSt, list: string[], eng2: () => { refresh(): void }, w: string, from: T.Vector3, delay: number) => later(delay, () => giveWord(w, from, () => { if (st2.act('absorb.' + w).ok && !list.includes(w)) list.push(w); wordIn(); eng2().refresh(); }));
  // the lock's three tumblers: each shows the word its ask heard (gold when it is the one the lock wants)
  const lockAt = new T.Vector3(), lockPos = () => { findTower(); return tower.lock ? tower.lock.getWorldPosition(lockAt) : lockAt.copy(CHIME_AT).setY(CHIME_AT.y + 1.4).add(new T.Vector3(0, 0, 1.3)); };
  const tumblers: T.Mesh[] = [];
  const showTumblers = (words: string[]) => {
    for (const m of tumblers.splice(0)) { scene.remove(m); m.geometry.dispose(); }
    const p = lockPos(); words.forEach((w, i) => { const m = glyph(w, { height: .3, color: w === 'dusk' ? HOLO.made : HOLO.foe, intensity: 2.4, frame: true }); (m.material as T.Material).depthTest = false; m.renderOrder = 34; m.position.copy(p).add(new T.Vector3((i - (words.length - 1) / 2) * .78, 1.05, .45)); m.quaternion.copy(o.camera.quaternion); scene.add(m); tumblers.push(m); });
  };
  const lockHear = (k: string, c?: { asks?: { adds: string[] }[]; adds: string[] }) => {
    showTumblers((c?.asks ?? (c ? [c] : [])).map(a => a.adds[0] ?? '…'));
    ringBells(.5); tower.spinT = .8;
    if (k === 'vault-opens') { tower.doorTo = 1; ringBells(1.2, true); spire.surge(); openJar(); g.toast(STOP3_STORY.toasts.vault, 1300); return 3; }
    if (k === 'lock-grinds' || k === 'lock-rattles') { tower.jamT = k === 'lock-rattles' ? 1.1 : .7; return 2.6; }
    return 2.2;
  };
  // the crowd's heard lines hang over it; a line it has heard is booed, nonsense laughed at, a fresh verse cheered
  const heardLines: T.Mesh[] = [];
  const crowdHeard = (line: string, booed: boolean) => {
    const m = glyph(line, { height: .2, color: booed ? HOLO.foe : HOLO.made, intensity: 2, frame: true }); (m.material as T.Material).depthTest = false; m.renderOrder = 33; scene.add(m); heardLines.unshift(m);
    while (heardLines.length > 4) { const x = heardLines.pop()!; scene.remove(x); x.geometry.dispose(); }
    // (over Oriel, the singer, at the right of the engine's shot: over the crowd they were cut off at the left edge at
    // 844x390, and between the crowd and the tower they crossed the hologram)
    heardLines.forEach((x, i) => { x.position.copy(ORIEL_AT).add(new T.Vector3(.6, 2.55 + i * .36, 0)); x.quaternion.copy(o.camera.quaternion); });
  };
  const bardHear = (k: string, c?: { heard: string[] }) => {
    const line = (c?.heard ?? []).filter(w => w !== '.').join(' ');
    if (line) later(.2, () => g.bark('Oriel', `♪ ${line}… ♪`, 2.2));
    later(1.1, () => {
      if (k === 'crowd-cheers') { zipFeels('happy', 4); crowd('cheer'); ringBells(1.6, true); spire.surge(); g.toast(STOP3_STORY.toasts.cheer, 1300); if (line) crowdHeard(line, false); }
      else if (k === 'heard-it') { crowd('groan'); zipFeels('worried', 2.5); if (line) crowdHeard(line, true); }
      else if (k === 'word-salad') { crowd('laugh'); if (line) crowdHeard(line, true); }
    });
    return 3;
  };
  const CHIME_HOLO = () => new T.Vector3(CHIME_AT.x - 1.2, CHIME_AT.y + 2.75, CHIME_AT.z + 2.4);
  const chimeRing = (station: typeof lockSt, carried: string[], target: () => T.Vector3, hear: (k: string, c?: never) => number, onComplete: () => void, onReach?: (step: string) => void) => buildEngine(scene, {
    guide: g, host: o.host, camera: o.camera, station, zip: o.zip, game: { scene: (station.spec.content as unknown as EchoContent).ladder.outcomes.awake.scene as Hear }, awake: () => ZIP_AWAKE.loom,
    carried: () => carried, carry: () => {}, target, hear: (k, c) => hear(k, c as never), onReach, onComplete,
    onThought: id => { if (id === 'outcome:mixed') later(.4, () => stop3.thinkOnce('chime-twice')); if (id === 'outcome:word-salad') later(.4, () => stop3.thinkOnce('chime-warden')); },
  });
  const orielHead = () => oriel ? oriel.p.headTop.getWorldPosition(new T.Vector3()) : ORIEL_AT.clone().setY(ORIEL_AT.y + 1.8);
  const lockRing = chimeRing(lockSt, lockCarried, lockPos, lockHear, () => later(.6, openBard),
    // the lock said noon all three times: Oriel sings the evening song, and "evening" lifts off it
    step => { const k = CHIME_LOCK_STATION.content.ladder.reach.findIndex(r => r.name === step), c = CHIME_CALLS.find(x => x.step === k); if (!c) return;
      stop3.bark('bard', 'evening'); CHIME_LOCK_STATION.content.ladder.reach[k].words.forEach((w, i) => takeChimeWord(lockSt, lockCarried, () => lockRing, w, orielHead(), 1.6 + i * .3)); });
  const bardRing = chimeRing(bardSt, bardCarried, orielHead, bardHear, () => later(.8, openKnot3));
  // rung 4 (task R): the Warden's last word, "Nevermore", pinned on the ring before the great bell; the lock's line no
  // longer fits, and his word must be pushed off by the engine's own words, cold
  const knot3St = createStation(CHIME_KNOT_STATION, { onEvent: o.onEvent, stars: (title, rows, then) => g.stars(title, rows, then) }, CHIME_KNOT_RULES);
  const knot3Carried: string[] = [];
  const bellTop = new T.Vector3(), greatBell = () => { findTower(); return tower.root ? tower.root.getWorldPosition(bellTop).setY(bellTop.y + 5.2) : bellTop.copy(CHIME_AT).setY(CHIME_AT.y + 5); };
  const knot3Hear = (k: string, c?: { asks?: { adds: string[] }[]; adds: string[] }) => {
    if (k === 'bells-ring') { showTumblers((c?.asks ?? []).map(a => a.adds[0] ?? '…')); ringBells(2.4, true); spire.surge(); return 3.2; }
    return lockHear(k, c);
  };
  const knot3 = chimeRing(knot3St, knot3Carried, greatBell, knot3Hear, () => later(.3, () => knot3St.finish(chimeThanks, [lockSt, bardSt])));
  function openKnot3() {
    stop3.thinkOnce('chime-last-word');
    // the words he brought from the lock go in his tray; the Warden's is pinned in front of them
    for (const w of CHIME_KNOT_STATION.content.ladder.reach[0].words) if (knot3St.act('absorb.' + w).ok) knot3Carried.push(w);
    later(1.6, () => { standAtTower(); knot3.open(CHIME_HOLO(), () => { if (beat === 'chime-puzzle') beat = 'chime'; }); });
  }
  const standAtTower = () => { o.teleport(CHIME_AT.x - .9, CHIME_AT.z + 3.7, 0); };
  const openChimeRing = () => {
    g.avoidAct(null); action(null); enter3('chime-puzzle'); buildChimeSays();
    if (bardSt.state.phase === 'awake') { openKnot3(); return; }
    if (lockSt.state.phase === 'awake') { openBard(); return; }
    const fresh = !lockCarried.length;
    if (fresh) { stop3.bark('bard', 'how'); CHIME_LOCK_STATION.content.ladder.reach[0].words.forEach((w, i) => takeChimeWord(lockSt, lockCarried, () => lockRing, w, lockPos().clone().setY(lockPos().y + .6), .2 + i * .22)); }
    later(fresh ? 1.3 : 0, () => { standAtTower(); lockRing.open(CHIME_HOLO(), () => { if (beat === 'chime-puzzle') beat = 'chime'; }); });
  };
  function openBard() {
    const fresh = !bardCarried.length;
    if (fresh) { crowdHeard('Lanterns over the sleeping square ×3', true); crowdHeard('Lanterns over the square ×14', true); CHIME_BARD_STATION.content.ladder.reach[0].words.forEach((w, i) => takeChimeWord(bardSt, bardCarried, () => bardRing, w, chimeSaying('songbook'), .3 + i * .22)); }
    later(fresh ? 1.3 : 0, () => { standAtTower(); bardRing.open(CHIME_HOLO(), () => { if (beat === 'chime-puzzle') beat = 'chime'; }); });
  }
  const tickChime = (dt: number) => {
    tickMarks(dt); tickEnding(dt);   // (Mira's lanterns on every isle, and the demo's end: ticked from here, which runs every frame)
    // the crowd watches the tower; anyone Zip comes close to looks at him (Oriel always, while they talk)
    const z = o.zip();
    for (const e of people) { const near = Math.hypot(z.x - e.p.root.position.x, z.z - e.p.root.position.z) < (e === oriel ? 7 : 3.5); e.p.lookAt(near ? tmp.copy(z).setY(z.y + 1.3) : e === oriel ? null : tmp.copy(CHIME_AT).setY(CHIME_AT.y + 4)); if (e === oriel) e.p.setBase(g.cardOpen && near ? 'Talk' : 'Idle'); e.p.update(dt, 0, false); }
    if (!tower.root) return;
    for (const b of tower.bells) { b.v += -b.a * 18 * dt - b.v * 2.2 * dt; b.a += b.v * dt; b.p.rotation.z = b.a * .35; }
    if (tower.lock) { if (tower.spinT > 0) { tower.spinT -= dt; tower.lock.rotation.z += dt * 9 * tower.spinT; } if (tower.jamT > 0) { tower.jamT -= dt; tower.lock.rotation.z += Math.sin(t * 60) * .04; } }
    if (tower.door) { tower.doorK += (tower.doorTo - tower.doorK) * Math.min(1, dt * 2); tower.door.position.y = .77 - tower.doorK * 1.2; tower.door.visible = tower.doorK < .98; }
  };
  const focusPt = new T.Vector3(), tmpLabel = new T.Vector3(), tmp2 = new T.Vector3(), tmp3 = new T.Vector3();
  let overSide = 1;
  const sparkFrom = new T.Vector3(), shotPos = new T.Vector3(), shotLook = new T.Vector3(), tmp = new T.Vector3();

  // The spark is playful: it hops away when Zip gets close, once, then tires and
  // can be caught by touching it. Cornering it also works. It hops somewhere the
  // player can see (in front of the camera), so the chase is a game of tag, not a
  // search: three blind testers lost it behind them and circled the arch (5 Oct).
  // Run 34: the spot "seemed small" (7 steps lost overshooting): the catch is 2 m, walking through it works, and the
  // ring on the ground shows exactly that 2 m; it hops off when Zip is 3.2 m out (before he reaches the ring).
  const SPARK_HOPS = 1 /* once: it is playful, not a hunt (run 34 lost 7 steps and wondered "if the voice was moving around") */, CATCH_R = 2, HOP_R = 3.2, camFwd = new T.Vector3();
  const sparkHome = new T.Vector3().copy(SPARK_AT), hopFrom = new T.Vector3(), hopTo = new T.Vector3();
  let hops = 0, hopT = -1, rest = 0;
  const toSpark = () => {
    cut = -1; skip.hidden = true; o.host.classList.remove('cutscene'); ship.visible = beam.visible = bolt.visible = false; if (mira) mira.visible = false; afterAttack();
    spark.visible = true; sparkHome.copy(SPARK_AT); spark.position.copy(sparkHome).setY(.6); dimTo = .35; hops = 0; hopT = -1;
    streamsTo = WAKE.streams.morning * 2; morning.enable(false);   // the engine on the horizon glows brighter now
    enter('spark');
    // try to shout (in the player's hands): his ring opens empty and cracked; the spark waits in the flowers until he has
    // (task P1-G, blind run 48: after the attack the first thing on screen is the one objective; Zip's quips come after it)
    guiding = false; lightPath = null;
    shoutPending = true; goal(S.labels.callMiraGoal, null, false, shout);
  };
  // the cracked, empty ring over him, and the cast that comes out as static
  let shoutPending = false;
  const crackRing = new T.Group(); crackRing.visible = false; scene.add(crackRing);
  for (let i = 0; i < 3; i++) { const m = glyph('', { height: .22, color: HOLO.foe, frame: true, intensity: 1.6 }); m.scale.x = .42 / (m.geometry as T.PlaneGeometry).parameters.width; (m.material as T.Material).depthTest = false; m.renderOrder = 35; m.position.set((i - 1) * .5, -.05 * (i - 1) ** 2, 0); m.rotation.z = (i - 1) * .12; crackRing.add(m); }
  const shout = () => {
    if (!shoutPending) return; shoutPending = false; action(null); goal(null, null);
    sfx.static(); zipFeels('afraid', 2); const d = story.bark('static', 'start', 1.6, 'static') || 1.6;
    sparkFx.burst(crackRing.position, 18, 1.6, HOLO.foe); crackRing.visible = false;
    // a spark of his voice wriggles in the flowers, and runs: the chase
    later(d + .4, () => {
      if (beat !== 'spark' || !spark.visible) return;
      guiding = true; sfx.pop(); spark.position.y += .4;
      // The spark supplies its own light. Keep navigation and the offscreen
      // compass without putting a second gem and beam on top of it.
      const gl = story.beat('spark').goal; if (gl) g.setGoal(gl.text);
      g.setBeacon(sparkHome, true);
      later(3, () => { if (beat === 'spark' && spark.visible) story.thinkOnce('voice-gone'); });
    });
  };
  const hop = (z: T.Vector3) => {
    // pick a spot 2.5-4 m away, walkable, inside the garden, away from Zip
    let best: T.Vector3 | null = null, bestD = -1;
    o.camera.getWorldDirection(camFwd); camFwd.y = 0; camFwd.normalize();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, r = 2.5 + (i % 3) * .75, x = sparkHome.x + Math.cos(a) * r, zz = sparkHome.z + Math.sin(a) * r;
      if (Math.hypot(x - SPARK_AT.x, zz - SPARK_AT.z) > 4.5 || !o.walkable(x, zz)) continue;
      if (!clearLine(o.walkable, [sparkHome.x, sparkHome.z], [x, zz])) continue;
      // in view: within about 45° of where the camera looks (spots behind it count for little)
      const cx = x - o.camera.position.x, cz = zz - o.camera.position.z, inView = (cx * camFwd.x + cz * camFwd.z) / Math.hypot(cx, cz) > .7;
      const d = Math.hypot(x - z.x, zz - z.z) * (inView ? 1 : .35); if (d > bestD) { bestD = d; best = new T.Vector3(x, .13, zz); }
    }
    if (!best || Math.hypot(best.x - z.x, best.z - z.z) < Math.hypot(sparkHome.x - z.x, sparkHome.z - z.z) + .5) { story.toast('sparkCornered', 1000); hops = 99; return; } // nowhere better to go
    hopFrom.copy(spark.position); hopTo.copy(best); hopT = 0; hops++; sfx.pop();
    // Let a player cut across and meet the spark as it lands.
    lightPath = null;
    g.setBeacon(hopTo, true);
    if (hops === 1) { story.toast('sparkFlees', 1200); } else if (hops === SPARK_HOPS) story.toast('sparkTiring', 1200);
  };
  // The catch is a moment (run 34: getting the voice back "sort of happened without a moment. That was a bit of a
  // letdown after the Warden scene"), in the lantern's language: the spark flies into Zip's open chest, the camera
  // holds on him, the coil it carries lights in his net, and he says his first word out loud again. ~3 s.
  const CATCH = { fly: .8, say: 1.45, end: 3.1 };
  let catchT = -1, catchPlayed = 0, catchShot: ReturnType<typeof frame> | null = null, catchWord: T.Mesh | null = null, catchLanded = false, catchSaid = false;
  const catchFrom = new T.Vector3(), catchMid = new T.Vector3(), catchChest = new T.Vector3(), catchDir = new T.Vector3(), catchLook = new T.Vector3(), catchSide = new T.Vector3();
  const catchLand = () => {
    if (catchLanded) return; catchLanded = true;
    spark.visible = false; const z = o.zip();
    sparkFx.burst(catchChest.set(z.x, z.y + ZIP_FORM.chest, z.z), 26, 1.8, HOLO.made); sfx.chime(); o.zipPulse?.(1);
    // the coil the Warden drained lights again (the attack played the theft: ZIP_AWAKE.start → 0)
    voiceMoment.play(bonus(), ZIP_AWAKE.start + bonus(), undefined, true);
  };
  const catchEnd = () => {
    catchLand(); catchT = -1; catchShot = null; chosen.delete(103); g.holdThoughts(false); o.host.classList.remove('cutscene');
    if (catchWord) { scene.remove(catchWord); catchWord.geometry.dispose(); (catchWord.material as T.Material).dispose(); catchWord = null; }
    // no card: the coil's discovery is Zip's own thought, and the first word shows how to take it
    later(.3, () => story.thinkOnce(ECHO ? 'coil-new' : 'beep'));
    if (ECHO) { later(3.8, () => streamWakes()); toSkiff(); } else later(.2, () => story.dialogue('coil', { afterCoil: toSkiff }));
  };
  const catchSpark = () => {
    beat = 'skiff'; sparkRing.set(null); g.setBeacon(null); action(null); g.hush();   // (the chase is over: what was queued would play after the catch)
    if (cityLevel) cageUntil = t + CATCH.fly + .28;
    zipFeels('happy', 3.6); catchLanded = false; catchSaid = false;
    sparkFx.burst(spark.position, 20, 2.0, HOLO.made); sfx.pop();
    if (o.reduced?.()) { chestUntil = t + 1.2; story.toast('sparkCaught', 1100); later(.7, catchEnd); return; }   // no flight: the same result
    try {
      const z = o.zip(); catchFrom.copy(spark.position);
      // he turns to the spark (he was walking at it, so the follow camera behind him barely moves), and the shot
      // looks back at him from past it, a little to one side, low enough to see the net light over his head
      catchDir.copy(spark.position).sub(z).setY(0); if (catchDir.lengthSq() < .04) catchDir.copy(z).sub(o.camera.position).setY(0); if (catchDir.lengthSq() < .01) catchDir.set(0, 0, -1); catchDir.normalize();
      catchSide.set(-catchDir.z, 0, catchDir.x);
      o.teleport(z.x, z.z, Math.atan2(-catchDir.x, -catchDir.z));
      chestUntil = t + CATCH.end - .25; catchT = 0; catchPlayed++; chosen.delete(103); g.holdThoughts(true); o.host.classList.add('cutscene');
    } catch (e) { console.warn('[story] the catch moment failed; catching anyway', e); catchEnd(); }
  };
  const tickCatch = (dt: number) => {
    if (catchT < 0) return;
    try {
      catchT += dt; const k0 = catchT, z = o.zip();
      catchChest.set(z.x, z.y + ZIP_FORM.chest, z.z);
      if (k0 < CATCH.fly) {   // the spark arcs up and into his chest
        const u = T.MathUtils.smootherstep(k0 / CATCH.fly, 0, 1), a = 1 - u;
        catchMid.lerpVectors(catchFrom, catchChest, .5).setY(Math.max(catchFrom.y, catchChest.y) + .9);
        spark.position.set(0, 0, 0).addScaledVector(catchFrom, a * a).addScaledVector(catchMid, 2 * a * u).addScaledVector(catchChest, u * u);
        spark.scale.setScalar(1 - .5 * u);
      } else if (!catchLanded) { spark.scale.setScalar(1); catchLand(); }
      if (!catchSaid && k0 >= CATCH.say) {   // his first word, out loud again
        catchSaid = true; sfx.speak(3); o.zipPulse?.(.7);
        catchWord = glyph(FIRST_WORD, { height: .42, color: HOLO.made, intensity: 2.6, backing: false });
        const m = catchWord.material as T.Material; m.depthTest = false; m.transparent = true; catchWord.renderOrder = 30; scene.add(catchWord);
      }
      if (catchWord) {   // it leaves his chest toward us, rises and fades
        const u = Math.min(1, (k0 - CATCH.say) / (CATCH.end - .2 - CATCH.say));
        catchWord.position.copy(catchChest).addScaledVector(tmp.copy(o.camera.position).sub(catchChest).setY(0).normalize(), .4 + .7 * u).setY(catchChest.y + .05 + .45 * T.MathUtils.smoothstep(u, 0, 1));
        catchWord.scale.setScalar(.25 + .75 * T.MathUtils.smoothstep(u, 0, .3)); catchWord.quaternion.copy(o.camera.quaternion);
        (catchWord.material as T.Material & { opacity: number }).opacity = 1 - T.MathUtils.smoothstep(u, .65, 1);
      }
      const portrait = o.aspect() < .8, back = portrait ? 4.1 : 3.5;
      const offs: [number, number, number][] = ([[back, 1.5, 1.3], [back, -1.5, 1.3], [back + .4, 0, 1.6]] as const).map(([bk, sd, up]) => [catchDir.x * bk + catchSide.x * sd, z.y + up, catchDir.z * bk + catchSide.z * sd]);
      catchLook.set(z.x, z.y + (portrait ? 1.75 : 1.5), z.z);
      catchShot = frame(z, offs, catchLook, 103, 3.2, 2.4, catchChest); shot = null;
      if (k0 >= CATCH.end) catchEnd();
    } catch (e) { console.warn('[story] the catch moment failed; catching anyway', e); catchT = -1; catchEnd(); }
  };
  const toSkiff = () => { afterAttack(); spark.visible = false; o.host.classList.remove('cutscene'); skiff.showLantern(); enter('skiff'); if (ECHO) { echo.enable(); gatherGoal(); } };
  let boatRef: T.Object3D | null = null;
  const boardCity = (resume?: DuelSave) => {
    if (!duel) { launchSkiff(); return; }
    inSeal = true;
    g.close(); g.hush(); g.quiet(); goal(null, null); action(null);
    echo.enable(false); g.setAction(null); enter('puzzle'); o.music?.cue?.('fray');
    duel.start(resume, delivered);
  };
  let escortStart = -Infinity;
  const launchSkiff = () => {
    if (duel?.checkpoint.signal) escortStart = t;
    fly();
    if (!cityLevel) later(1.5, () => { story.thinkOnce('engine-why'); story.thinkOnce('voice-is-engine'); });
    later(13, () => { if (beat === 'fly' || beat === 'isle') { spire.surge(); story.thinkOnce('spire-first'); } });
  };
  const fly = () => {
    enter('fly'); echo.enable(false); o.teleport(o.zip().x, o.zip().z, 0);
    const boat = skiff.release(); boatRef = boat;
    // the skiff talks its way to Blossom Isle, and every next word is a fork of wind gates: the player picks each one by
    // flying through it (task B2, audit B2 "fly the fan"; the word road it replaces: docs/WORD-ROAD-DESIGN-20261110.md)
    loud.flying('blossom'); o.music?.cue?.('first-flight'); flight.start(boat, isle.landing, r => {
      // what was said about the flight stays in the flight (run 29: "Flying through rings…" and "Missed one" played after landing)
      g.hush(FLIGHT_THOUGHTS);
      enter('isle'); o.enterIsland(isle.cameraBlockers); o.teleport(isle.landing.x - 1.2, isle.landing.z - 1.4, 0); boat.position.set(isle.landing.x - 3.2, boat.position.y, isle.landing.z + .8); dimTo = 0;
      // (the drones count only once one had a fair chance to see the skiff: a short flight carries no spotted penalty)
      const f = fanStars(r); cleanFlight = !!f.v.likelyLine && r.spotted === 0;   // (a lab cut-in's reactive line)
      if (cityLevel) postmark(.72);
      loud.landed([true, f.read, r.spotted === 0 || r.fair === 0], f.v); story.stars('flight', [true, f.read, r.spotted === 0 || r.fair === 0], { spotted: r.spotted, ...f.vars }, () => {
        isle.greet(() => {
          isle.arrive(); gateAsks();
          later(10, () => strayHint('blossom'));
        });
      });
    }, { reveal: isle.heart,
      bank: cityLevel ? (root, path, length) => buildSkySurf(root, path, length, o.reduced ?? (() => false)) : undefined,
      fan: BLOSSOM_FAN, heat: skyHeat(), practice: BLOSSOM_PRACTICE });
  };
  // The Stream: Zip and the Warden are the only awake machines, and nobody
  // knows. Without its speech engine an ordinary bot goes dark; Zip keeps
  // thinking, and the Warden hears it. That's what the attack was: a test.
  // The falling pair heard during the theft slips through again. This time
  // the receiving hand carries it, and Zip finishes it his own way.
  // (task WC1, THE-STORY section 7) the end of the city level: once the Gate has greeted him by its rules, it asks every
  // arrival one thing, and Zip answers it his way (speech over each of them: no card)
  let gateAsked = false;
  const gateAsks = () => { if (!cityLevel || gateAsked) return; gateAsked = true;
    later(.5, () => { const s = story.bark('gate_ask', 'start', 2.2); later(Math.max(2.2, s) + .35, () => story.bark('gate_ask', 'answer', 2.4)); }); };
  const wardenCall = (echo: boolean) => {
    const ring = (hz: number) => {
      sfx.bellAt(hz, echo ? .24 : .34);
      if (echo) o.zipNote?.(false);
    };
    ring(392);
    later(.6, () => ring(329.63));
  };
  const replyHz: Record<Route, number> = {
    chase: 523.25, bloom: 587.33, music: 659.25, kite: 783.99, lift: 880, canopy: 440,
  };
  const streamWakes = () => {
    if (!story.thinkOnce('stream-warden')) return;
    if (!cityLevel) { story.think('stream-zip'); return; }
    cageUntil = t + 3.05;
    later(.6, () => wardenCall(true));
    later(1.95, () => {
      o.zipNote?.(true);
      sfx.bellAt(replyHz[delivered ?? 'chase'], .29);
    });
  };
  const endAttack = () => {
    zipFeels('sad'); dome.visible = false; dome.scale.setScalar(1); wave.visible = false; waveT = -1; pushT = -1; domeT = -1; kb = -1; g.keepClear('attack-subject', null);
    domeMat.opacity = .62; drainK = drainTo = 0; if (drainHeld) { o.moodForce?.(null); drainHeld = false; } tradeStep = -1; stepK = -1;
    hushSquare(false);   // (task WC1: a skip mid-question gives the square its voices and the music back)
    faceK = 0; wardenFace.set(0);
    if (beat !== 'attack') return;
    shot = null; shake = 0; g.close(); WP?.end();
    if (hat) { hat.position.copy(miraAt).add(new T.Vector3(.35, .015, .25)); hat.rotation.set(.18, 1.1, -.12); }
    if (mira) { mira.visible = false; mira.scale.setScalar(1); mira.userData.shotSubject = false; }
    toSpark();
  };
  skip.addEventListener('click', e => { e.stopPropagation(); if (opening >= 0) endOpening(); else endAttack(); });
  const far = miraAt.clone().add(new T.Vector3(4, 8, -18)), hover = miraAt.clone().add(new T.Vector3(1, 2.8, -2.7)), up = new T.Vector3(0, 1, 0);
  if (courtWarden) { hover.copy(miraAt).add(new T.Vector3(...WARDEN_COURT.hover)); far.copy(hover).add(new T.Vector3(1.5, 6, -9)); }   // (SC1: he stands out over the sea beyond the rail, a little above the court)
  // it leaves over the town toward the Blossom Isle (where the player will follow)
  const away1 = new T.Vector3(2, 9, 3), away2 = new T.Vector3(-30, 40, 92);   // straight up out of the outlook, then away over the town, toward the Warden's engine on the horizon
  const hatFrom = new T.Vector3(), hatRest = new T.Vector3();
  // the grab (worlds/first-words-opening.ts ATTACK_GRAB): its camera spots, measured from Mira away from the engine
  const grabDir = new T.Vector3(SPIRE.at.x - miraAt.x, 0, SPIRE.at.z - miraAt.z).normalize();
  const grabOffs = ATTACK_GRAB.spots.map(([b, sd, h]) => [-grabDir.x * b + grabDir.z * sd, miraAt.y + h, -grabDir.z * b - grabDir.x * sd] as [number, number, number]);
  const grabLook0 = miraAt.clone().setY(miraAt.y + ATTACK_GRAB.look), grabLook = new T.Vector3(), grabSubj = miraAt.clone().setY(miraAt.y + ATTACK_GRAB.subj);
  let grabbing = false;
  const keepMira = () => WP?.through ? null : mira ?? null, keepShip = () => ship;
  // the directed sequence's current shot: a camera cut is a new `cut` number (main.ts snaps instead of gliding)
  let shot: { pos: T.Vector3; look: T.Vector3; shake?: number; cut?: number; rate?: number } | null = null;
  const sPos = new T.Vector3(), sLook = new T.Vector3(), zHead = new T.Vector3();
  // place a shot's camera: never behind a wall (slide toward the subject), and nothing close filling the frame edge
  // Place a shot's camera. Each shot offers a few camera spots (offsets from `base`); the first
  // with a clear line to the subject wins, chosen once per shot so the camera doesn't hop. A
  // shot never sits closer than `minD` to its subject (close things fade out of shots).
  const chosen = new Map<number, number>(), cand = new T.Vector3(), offV = new T.Vector3(), baseV = new T.Vector3();
  const subjV = new T.Vector3();
  // `subj`: what must be in clear sight (defaults to `look`; a sky shot looks up past a roof but must see Zip)
  const frame = (base: T.Vector3, offs: [number, number, number][], look: T.Vector3, id: number, rate = 4, minD = 3.7, subj?: T.Vector3) => {
    base = baseV.copy(base); const sub = subjV.copy(subj ?? look);
    let pick = chosen.get(id);
    if (pick === undefined) {
      let best = 0, bestScore = -1;
      offs.forEach((d, i) => {
        cand.copy(base).add(offV.set(d[0], 0, d[2])).setY(d[1]);
        const full = cand.distanceTo(sub), clear = o.cameraClear ? Math.min(full, o.cameraClear(sub, cand)) : full;
        const score = clear / full - i * .02;   // earlier spots are the director's preference
        if (clear >= full - .15 && bestScore < 1) { best = i; bestScore = 2; } else if (score > bestScore) { best = i; bestScore = score; }
      });
      pick = best; chosen.set(id, pick);
    }
    const d = offs[pick]; const pos = sPos.copy(base).add(offV.set(d[0], 0, d[2])).setY(d[1]);
    if (o.cameraClear) { const full = pos.distanceTo(sub), clear = o.cameraClear(sub, pos); if (clear < full - .2) pos.lerpVectors(sub, pos, Math.max(Math.min(1, minD / full), (clear - .3) / full)); }
    clearForeground(pos, look, Math.atan(Math.tan(26 * Math.PI / 180) * Math.max(.45, o.aspect())));
    shot = { pos, look: sLook.copy(look), shake, cut: id, rate }; return shot;
  };
  // Shield Mira: one brave, doomed button. Zip dashes in and throws his nanites over her as a dome of
  // light; it holds (the film holds with it), then the Warden's beam cracks it from the top and it
  // shatters, and Zip is knocked back. (Blind run 32: the old dash-and-zap "made me feel like the
  // button was fake"; now it visibly works, for a moment.)
  let shielded = false, dash = -1, domeT = -1, kb = -1, shieldWait = 0, shieldCried = false; const dashFrom = new T.Vector3(), dashTo = new T.Vector3();
  // the trade (worlds/first-words-opening.ts ATTACK_TRADE): the shield holds; Mira steps out and trades herself for the
  // town's voices. tradeStep: the step running (-1 none); traded: she has gone out to him (the film runs on);
  // stepK: her walk out of the dome; miraCast: she cast it herself; drain: how much of the square's colour is gone
  let tradeLineEnd = 0, reachT = -1, holdFlare = 0, pushT = -1, pushes = 0, pushMoved = 0; const reachFrom = new T.Vector3(), reachTo = new T.Vector3(), pushFrom = new T.Vector3(), pushTo = new T.Vector3();   // (task P1-Y: the attack's acts, ATTACK_ACTS)
  let shieldRelease = 0, traded = false, tradeStep = -1, tradeWait = 0, stepK = -1, miraCast = false, faceZip = false, drainK = 0, drainTo = 0, drainHeld = false;
  const miraOut = new T.Vector3(), TR = ATTACK_TRADE;
  // (task WC1) the city level argues it: the Warden's first case, "What is it for?" (worlds/first-words-opening.ts ATTACK_CASE)
  const STEPS: typeof ATTACK_CASE.steps = cityLevel ? ATTACK_CASE.steps : TR.steps, CASE = ATTACK_CASE;
  let caseT = -1, caseShot = false; const caseLook = new T.Vector3(...CASE.shot.look), caseSubj = new T.Vector3();
  /** the square goes quiet (painted-life.ts `hush`, and the morning's baker and child here); null: it ends, the music comes back */
  const hushSquare = (on: boolean) => { const l = life() as { hush?: HushCue | null } | undefined;
    if (on) { caseT = 0; if (l) l.hush = { at: ship.position, after: CASE.hush.after, gap: CASE.hush.gap, eased: false }; later(CASE.music.after, () => { if (caseT >= 0) o.music?.hold?.(CASE.music.level, CASE.music.secs); }); }
    else { if (caseT >= 0) o.music?.hold?.(1, CASE.music.back); caseT = -1; caseShot = false; if (l) l.hush = null; for (const p of morningFolk.values()) p.feel(null); } };
  const voiceFx = buildNaniteSwarm(scene, { max: 520, color: TR.voices.color, size: TR.voices.size });
  const eyeAt = new T.Vector3(), shipEye = () => eye.getWorldPosition(eyeAt);
  // the town's heads near the outlook (painted-life folk, the morning's baker and child): whose voices he takes
  const voiceHeads = () => {
    const hs: (() => T.Vector3)[] = [];
    for (const f of folk) if (f.visible && f.position.distanceTo(miraAt) < TR.near) { const v = new T.Vector3(); hs.push(() => v.copy(f.position).setY(f.position.y + 1.65 * f.scale.y)); }
    for (const p of morningFolk.values()) if (p.root.visible) { const v = new T.Vector3(); hs.push(() => p.headTop.getWorldPosition(v)); }
    return hs;
  };
  // (task SC1) the words he takes, as pale glyphs lifting off each person and drifting to his open hands (`back`: home again)
  const GT = WARDEN_TAKES.glyphs, LIFT_WORDS = ['and', 'so', 'yes', 'oh', 'we', 'look', 'why', 'home', 'here', 'you'];
  const lifts: { m: T.Mesh; from: T.Vector3; head: () => T.Vector3; t: number; back: boolean }[] = [];
  const liftGlyphs = (back: boolean) => { voiceHeads().forEach((h, j) => { for (let i = 0; i < GT.per; i++) {
    const m = glyph(LIFT_WORDS[(i * 3 + j) % LIFT_WORDS.length], { height: GT.height, color: GT.color, intensity: 1.5 }) as T.Mesh; const mt = m.material as T.Material & { opacity: number }; mt.transparent = true; mt.opacity = 0; mt.depthWrite = false;
    m.visible = false; scene.add(m); lifts.push({ m, from: h().clone(), head: h, t: -(i / GT.per) * GT.stagger - j * .22 - Math.random() * .3, back }); } }); };
  const liftAt = new T.Vector3();
  const tickLifts = (dt: number) => { for (let i = lifts.length - 1; i >= 0; i--) { const L = lifts[i]; L.t += dt; if (L.t < 0) continue;
    const u = Math.min(1, L.t / GT.secs), e = u * u * (3 - 2 * u), mt = L.m.material as T.Material & { opacity: number }; shipEye();
    if (!L.back) liftAt.copy(L.from).setY(L.from.y + GT.rise * Math.min(1, u * 2.5)).lerp(eyeAt, Math.max(0, e - .25) / .75);
    else liftAt.copy(eyeAt).lerp(L.head(), e);
    L.m.visible = true; L.m.position.copy(liftAt); L.m.quaternion.copy(o.camera.quaternion); mt.opacity = Math.sin(Math.PI * u) * .85; L.m.scale.setScalar(L.back ? .6 + .4 * e : 1 - .45 * e);
    if (u >= 1) { L.m.removeFromParent(); lifts.splice(i, 1); } } };
  const tradeDo = (id: string) => {
    // (task WC1) he asks the square; it goes quiet person by person, and the shot turns to it until the voices have lifted
    if (id === 'ask') { hushSquare(true); caseShot = true; }
    if (id === 'drain' && caseT >= 0) { const l = life() as { hush?: HushCue | null } | undefined; if (l?.hush) l.hush.eased = true; later(2.6, () => { caseShot = false; }); }
    if (id === 'go') hushSquare(false);
    if (id === 'breaks') { sfx.zap(); shake = Math.max(shake, .22); sparkFx.burst(dome.localToWorld(domeTop.clone()), 26, 2, '#e9d6ff'); }
    else if (id === 'drain') { if (cityLevel) wardenCall(false); o.music?.cue?.('fray'); drainTo = 1; bells?.nudge(.5); sfx.rumble(.5);
      // (task SC1) his words go as pale glyphs lifting off people, not streams; and here (the one moment) the play's own
      // taking: what the player is making freezes and whitens, Zip's words go, Mira's page is left at his feet
      // (the word-play worker's function; window.__vlWardenTakesWords, called once if it is there)
      if (courtWarden) { liftGlyphs(false); { const w = window as unknown as { __vlWardenTakesWords?: () => void; __vlPlay?: { lose?: () => void } };
        if (w.__vlWardenTakesWords) w.__vlWardenTakesWords(); else w.__vlPlay?.lose?.(); } }
      else for (const h of voiceHeads()) voiceFx.stream(h, shipEye, TR.voices.per, TR.voices.secs, { spread: .12, curl: .7, stagger: 1.1 }); }
    else if (id === 'step') {
      // Along the dry side of the rail. A perpendicular to Zip could put her over open water.
      miraOut.copy(miraAt); miraOut.x -= TR.out; stepK = 0;
    }
    else if (id === 'lights') {
      faceZip = true;
      // A second pulse reaches Zip just behind Mira's. She has already chosen to go.
      if (cityLevel && mira) {
        const answer = () => {
          if (beat !== 'attack' || !faceZip) return;
          sparkFx.burst(palm.clone(), 7, .38, '#ffcf88');
          later(.23, () => { if (beat === 'attack') o.zipPulse?.(.62); });
        };
        later(.12, answer);
        later(.49, answer);
      }
    }
    else if (id === 'go') { traded = true; faceZip = false; zipFeels('afraid'); drainTo = 0; if (courtWarden) liftGlyphs(true); else for (const h of voiceHeads()) voiceFx.stream(shipEye, h, Math.ceil(TR.voices.per * .7), TR.voices.back, { spread: .3, curl: .6, stagger: .9 }); WP?.start(mira ?? null, voiceHeads().map(h => h().clone())); }
  };
  (window as unknown as { __vlAttack?: unknown }).__vlAttack = { get flare() { return +holdFlare.toFixed(2); }, get pushes() { return pushes; }, get pushMoved() { return +pushMoved.toFixed(2); }, get step() { return tradeStep < 0 ? null : STEPS[Math.min(tradeStep, STEPS.length) - 1]?.id ?? 'start'; }, get case() { return { t: +caseT.toFixed(2), shot: caseShot, square: (life() as { hushed?: unknown } | undefined)?.hushed ?? null, music: (window as unknown as { __vlScape?: { held?: number } }).__vlScape?.held ?? null }; }, get traded() { return traded; }, get drain() { return +drainK.toFixed(2); }, get byMira() { return miraCast; }, get dome() { return dome.visible; }, get heads() { return voiceHeads().length; } };
  const tickTrade = (dt: number) => {
    if (tradeStep < 0 || tradeStep >= STEPS.length) return;
    tradeWait -= dt; if (tradeWait > 0) return;
    // Painted speech may still be revealing the previous line after its nominal duration.
    // Let the actor finish before turning away or changing the shot.
    const previous = STEPS[tradeStep - 1]?.line;
    if (previous && g.barkOf(previous[0] === 'warden' ? 'Warden' : 'Mira')) return;
    const s = STEPS[tradeStep]; tradeDo(s.id);
    const said = s.line ? story.bark(s.line[0], s.line[1], s.sec, s.line[0] === 'warden' ? 'warden' : undefined) : 0;
    tradeStep++; const nx = STEPS[tradeStep];
    tradeLineEnd = t + (s.line ? Math.max(said, s.sec ?? 0) : 0);
    tradeWait = (nx?.wait ?? 0) + (s.line ? Math.max(said, s.sec ?? 0) : 0);
  };
  // (task P1-Y) the attack's acts (worlds/first-words-opening.ts ATTACK_ACTS)
  // the push's wave: a shell of the dome's light breaking outward (ATTACK_ACTS.push.wave)
  const PA = ATTACK_ACTS.push, waveMat = new T.MeshBasicMaterial({ color: PA.wave.color, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
  const wave = new T.Mesh(new T.SphereGeometry(1.05, 40, 16, 0, Math.PI * 2, 0, Math.PI * .56), waveMat); wave.visible = false; wave.renderOrder = 10; scene.add(wave); let waveT = -1;
  const flares = buildFlares(scene, 4);
  const pushBack = () => { if (!(shielded && !traded && tradeStep >= 0)) return; pushes++; holdFlare = 1; waveT = 0; pushT = 0; sfx.zap(); sfx.chime(); shake = Math.max(shake, .2); zipFeels('determined');
    pushFrom.copy(o.zip()); pushTo.copy(o.zip()).lerp(tmp.copy(miraAt).setY(o.zip().y), Math.min(.9, PA.lunge / Math.max(.01, o.zip().distanceTo(tmp)))); pushTo.copy(walkTo(pushFrom, pushTo));
    sparkFx.burst(dome.localToWorld(domeTop.clone()), 30, 2.4, HOLO.made); sparkFx.burst(tmp.copy(o.zip()).setY(o.zip().y + .7), 14, 1.4, HOLO.made);
    if (!STEPS[tradeStep]?.still) tradeWait = Math.min(tradeWait, Math.max(0, tradeLineEnd - t)); };
  /** (task P1-Y4, blind run 54: "Zip is just stuck here") a lunge goes no further than the last walkable point on its line: Reach for Mira
   *  carried him 1 m toward her, past the outlook rail onto ground he could not walk off */
  const walkTo = (from: T.Vector3, to: T.Vector3) => { const out = from.clone(), n = Math.ceil(from.distanceTo(to) / .05); for (let i = 1; i <= n; i++) { const x = from.x + (to.x - from.x) * i / n, z = from.z + (to.z - from.z) * i / n; if (!o.walkable(x, z)) break; out.set(x, from.y, z); } return out; };
  const reachMira = () => { if (reachT >= 0) return; if (cityLevel) cageUntil = t + 1.25; WP?.reach(); reachT = 0; reachFrom.copy(o.zip()); reachTo.copy(o.zip()).lerp(tmp.copy(mira?.position ?? miraAt).setY(o.zip().y), Math.min(.8, ATTACK_ACTS.reach.dash / Math.max(.01, o.zip().distanceTo(tmp)))); reachTo.copy(walkTo(reachFrom, reachTo)); sfx.whoosh(); sfx.chime(); zipFeels('afraid');
    const hand = new T.Vector3(), zc = new T.Vector3(); domeFx.stream(() => zc.copy(o.zip()).setY(o.zip().y + .8), () => hand.copy(mira?.position ?? miraAt).setY((mira?.position.y ?? miraAt.y) + .9), ATTACK_ACTS.reach.stream, .45, { spread: .05, curl: .25, stagger: .2 }); sparkFx.burst(tmp.copy(o.zip()).setY(o.zip().y + .8), 16, 1.6, HOLO.made); flares.flare(zc.clone(), HOLO.made, 1.4, .5); flares.flare(() => hand, HOLO.made, ATTACK_ACTS.reach.flare, .9); };
  const callNow = () => { if (beat !== 'attack' || cut < ATTACK_ACTS.call.at) return; cut = -1; endAttack(); if (shoutPending) shout(); };
  const domeMat = new T.MeshStandardMaterial({ color: '#c6f6ee', emissive: '#6ee0d4', emissiveIntensity: 1, roughness: .3, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false });
  const domeSkin = naniteSkin(domeMat, { cell: .09, seam: .65, spark: 1.4, rim: .7, key: 'zip-shield' });
  const dome = new T.Mesh(new T.SphereGeometry(1.05, 48, 24, 0, Math.PI * 2, 0, Math.PI * .56), domeMat); dome.visible = false; dome.renderOrder = 9; scene.add(dome);
  const domeFx = buildNaniteSwarm(scene, { max: 260 });
  const domeFrom = new T.Vector3(), domeTop = new T.Vector3(0, 1.05, 0);
  const domeAt = (lx: number, ly: number, lz: number) => { const p = new T.Vector3(lx, ly, lz); return () => dome.localToWorld(p.clone()); };
  // the attack's one action is a cast (14 Nov): his ring holds Mira's last word and what he caught; every outcome is the shield
  const shieldRing = new T.Group(); shieldRing.visible = false; scene.add(shieldRing);
  const fillShieldRing = () => {
    while (shieldRing.children.length) shieldRing.remove(shieldRing.children[0]);
    // only the shield: the word caught this morning, the one she shouts for (run 37: "a 'Cast with' button popped up
    // and I tapped it without really knowing why")
    const ws = [SHIELD_WORD];
    ws.forEach((w, i) => { const m = glyph(w, { height: .2, color: i ? HOLO.found : HOLO.made, intensity: 2.4, frame: true }); (m.material as T.Material).depthTest = false; m.renderOrder = 35; m.position.set((i - (ws.length - 1) / 2) * .62, 0, 0); shieldRing.add(m); });
  };
  // the cast: the word leaves his ring and flies over her, and the dome grows out of it (it must visibly come from the cast)
  const ringFrom = new T.Vector3();
  const shield = () => { if (shielded) return; shielded = true; dash = 0; dashFrom.copy(o.zip()); dashTo.copy(miraAt).lerp(dashFrom, .45); sfx.speak(3); sfx.whoosh(); action(null);
    if (shieldRing.visible) { sparkFx.burst(shieldRing.position, 22, 1.8, HOLO.made); ringFrom.copy(shieldRing.position); } };
  const startAttack = () => {
    zipFeels('afraid');
    chosen.clear(); cutHold = 0; shouted = false; grabbing = false; shieldWait = 0; shieldCried = false;
    shieldRelease = 0; traded = false; tradeStep = -1; stepK = -1; reachT = -1; holdFlare = 0; pushT = -1; waveT = -1; wave.visible = false; miraCast = false; faceZip = false; drainK = drainTo = 0; domeMat.opacity = .62;
    g.close(); g.hush(['sim', 'npc']); talking = false; enter('attack'); cut = 0; skip.hidden = false; dimTo = 1; action(null);
    o.host.classList.add('cutscene'); ship.visible = true; ship.position.copy(far);
    // every word in the air turns toward the horizon: the rivers of letters run to the Warden's engine, and the
    // morning's words still out over the garden go with them
    streamsTo = WAKE.streams.attack; morning.enable(false); sentenceReady = false; spire.surge();
  };
  // The wake (worlds/first-words-opening.ts WAKE): the title sits over the live morning; the tap that starts the game
  // opens Zip's eye (lids part on the view behind him), and he is the player's at once. No narration, no lab log.
  let opening = -1, cutHold = 0, shouted = false, titleView = false, streams = WAKE.streams.morning, streamsTo = WAKE.streams.morning;
  const SPIRE_MID = SPIRE.at.clone().add(new T.Vector3(0, SPIRE.height * .5, 0));
  // beats the attack film may hold at while a voiced line finishes (beam, the Warden's lines, the bolt, the end)
  // (task WC1: the city also holds after the bolt, so "Hush." is said before "You do not know either.")
  const CUT_GATES = cityLevel ? [4.45, 6.65, 7.35, ATTACK_CASE.either.at - .05, 11.35, 13.35] : [4.45, 6.65, 7.35, 11.35, 13.35];
  // A shot may lead the last quarter second of speech. A second line
  // from the same actor stops the first clip, so hold for its full length.
  const voiced = (sec: number, lead = .25) => { if (sec > 0) cutHold = Math.max(cutHold, t + sec - lead); };
  const lids = document.createElement('div'); lids.className = 'eye-lids'; lids.hidden = true; lids.innerHTML = '<i></i><i></i>'; o.host.appendChild(lids);
  const startOpening = () => {
    chosen.clear(); cutHold = 0; titleView = false; opening = 0; o.host.classList.add('cutscene', 'waking');   // (waking: the lids, no black bars: run 37)
    o.teleport(WAKE.zip.x, WAKE.zip.z, WAKE.zip.yaw); zipFeels('happy', 2.5);
    lids.hidden = false; lids.classList.remove('open'); void lids.offsetWidth; lids.classList.add('open');
    enter('meet');
  };
  const morningCallAt = FIRST_MAKE.after + 2.4;
  const endOpening = () => {
    if (opening < 0) return; opening = -1; lids.hidden = true; shot = null; o.host.classList.remove('cutscene', 'waking'); skip.hidden = true;
    wakeT = t; morning.enable(); morningGoal();
    if (cityLevel) labCue('arrival');   // (task WC1: the lab, as he wakes: "He's in.")
    // the rule first (FIRST_MAKE: the baker's "Bread!"), then Mira calls the morning's game, then his first thought on it
    later(FIRST_MAKE.after, firstMake);
    later(morningCallAt, () => {
      if (beat !== 'meet' || morningDone || delivered) return;
      if (letter) g.bark('Mira', 'Zip! My page! The wind’s got it!', 2.6);
      else if (!cityLevel) story.bark('morning', 'start', 2.8);
    });
    later(FIRST_MAKE.after + 6, () => {
      if (beat !== 'meet' || zipGot || delivered) return;
      if (letter) g.bark('Zip', 'I can grab it. Or make something to catch it…', 3);
      else story.thinkOnce('words-seen');
    });
    g.startControlHints();
  };
  // A fixed shot shouldn't open on a post or trunk filling the edge of the frame. Feel along
  // both frame edges; if something solid stands close to the lens, step sideways away from
  // it (near things slide out of frame), never through a wall.
  const fgDir = new T.Vector3(), fgEnd = new T.Vector3(), fgSide = new T.Vector3();
  const clearForeground = (pos: T.Vector3, look: T.Vector3, halfFov: number) => {
    if (!o.cameraClear) return;
    const ld = tmp2.copy(look).sub(pos).setY(0).normalize(), right = fgSide.crossVectors(ld, up).normalize();
    let shift = 0;
    for (const side of [1, -1]) {
      fgDir.copy(ld).applyAxisAngle(up, side * halfFov * .9); fgEnd.copy(pos).addScaledVector(fgDir, 3.6);
      const d = o.cameraClear(pos, fgEnd); if (d < 3.4) shift += side * (3.4 - d) * .75;
    }
    if (!shift) return;
    shift = T.MathUtils.clamp(shift, -1.3, 1.3);
    fgEnd.copy(pos).addScaledVector(right, shift);
    const room = o.cameraClear(pos, fgEnd) - .3; pos.addScaledVector(right, Math.sign(shift) * Math.max(0, Math.min(Math.abs(shift), room)));
  };
  // the last of the morning's words, the lantern: said at the skiff's hook (tap it, or E)
  // The errand's payoff, watched (blind run 34: "I never saw a lantern or a skiff, I just pressed the button"):
  // what Zip's engine says becomes real. His chest opens, the word "lantern" leaves it as light, arcs out
  // to the skiff's hook, and there it is a lantern, rising onto the hook with a chime. The camera
  // watches from past the skiff, looking back at Zip (he faces the hook, so his open chest is seen).
  // Then the first coil lights (the net film) and Mira answers, as before.
  // (run 46: a say's payoff lands at once: the word is out of his chest and on the hook in a quarter second, the lantern
  // flares there, and the shot holds on it; it was 2 s in the air)
  const LANTERN_SPOT = SAY_SPOTS.find(sp => sp.at === 'hook')!;
  const HANG = { leave: .06, fly: Math.max(.1, LANTERN_SPOT.fly - .06), hold: 1.5 };
  let hangT = -1, hangWord: T.Mesh | null = null, hangLit = false, hangDone = true;
  const hangFrom = new T.Vector3(), hangTo = new T.Vector3(), hangMid = new T.Vector3(), hangHook = new T.Vector3(), hangSide = new T.Vector3(), hangLook = new T.Vector3(), hangZip = new T.Vector3();
  let hangShot: ReturnType<typeof frame> | null = null;
  const hangLight = () => {   // the lantern is there (whatever happened to the flight)
    if (hangLit) return; hangLit = true;
    if (hangWord) { scene.remove(hangWord); hangWord.geometry.dispose(); (hangWord.material as T.Material).dispose(); hangWord = null; }
    skiff.showLantern(true); sfx.chime();   // (no "Lantern hung" toast: the player just watched it happen)
    sparkFx.burst(skiff.hook(hangHook).setY(hangHook.y - .15), 26, 1.8, HOLO.made);
    { const at = hangHook.clone(); made.compile(skiff.lanternObject, LANTERN_SPOT.word, () => made.payoff(LANTERN_SPOT.word, at, LANTERN_SPOT.payoff)); }   // the flare (SAY_SPOTS payoff), as it compiles (task W)
    payoffNow(LANTERN_SPOT.word, hangHook);
  };
  const hangEnd = () => {
    hangLight(); if (hangDone) return; hangDone = true;
    hangT = -1; hangShot = null; chosen.delete(102); g.holdThoughts(false); o.host.classList.remove('cutscene');
    // the follow camera back behind Zip, facing the skiff he just spoke to; the net film frames itself from there
    const z = o.zip(); o.teleport(z.x, z.z, Math.atan2(-(hangHook.x - z.x), -(hangHook.z - z.z)));
    // the calibration errand's payoff: his first coil lights (he used it a moment ago), the lab logs it
    // his thought rides the film (as the coil lights) so Mira can answer the moment it ends: run 33 sat through ~11 s
    // with no goal here ("right after I said 'lantern' the goal just disappeared and I waited around")
    // a short film (3.6 s: fade in, light up, hold a beat, out): at 5.6 s run 35 found it "stayed on screen too long with nothing happening"
    // then Mira's game, at once (the goal now; her line once the film has played)
    said.add('lantern'); morningDone = true; later(1.2, () => morning.calm()); startSentence(false);
    later(.35, () => voiceMoment.play(0, ZIP_AWAKE.start, () => { later(2.4, () => { if (sentenceReady && !miraEngine.active) story.bark('sentence', 'start', 2.8); }); }, false, 3.0));
  };
  const hangLantern = () => {
    if (hangT >= 0 || !hangDone) return;   // (once: a second tap while it flies would start it over)
    g.prompt('absorb', null); action(null); goal(null, null); sayLog.push({ word: LANTERN_SPOT.word, at: +t.toFixed(2), payoff: -1, onScreen: null });
    chestUntil = t + HANG.leave + .9; hangLit = false; hangDone = false; sfx.speak(3);
    try {
      if (o.reduced?.()) { hangLight(); hangEnd(); return; }
      // Zip turns to the hook and says it
      const z = o.zip(); skiff.hook(hangHook);
      o.teleport(z.x, z.z, Math.atan2(-(hangHook.x - z.x), -(hangHook.z - z.z)));
      hangZip.copy(o.zip());
      hangWord = glyph(FIRST_WORD, { height: .68, color: HOLO.made, intensity: 2.6, backing: false });
      const m = hangWord.material as T.Material; m.depthTest = false; hangWord.renderOrder = 30;   // seen through the balustrade and the hull
      hangWord.scale.setScalar(.001); scene.add(hangWord);
      hangT = 0; chosen.delete(102); g.holdThoughts(true); o.host.classList.add('cutscene');
    } catch (e) { console.warn('[story] the lantern flight failed; hanging it anyway', e); hangLight(); hangEnd(); }
  };
  const tickHang = (dt: number) => {
    if (hangT < 0) return;
    try {
      hangT += dt; const k0 = hangT;
      skiff.hook(hangHook); const z = hangZip;
      hangFrom.set(z.x, z.y + ZIP_FORM.chest, z.z);   // his chest
      hangTo.copy(hangHook).setY(hangHook.y - .18);   // where the lantern's body hangs
      hangMid.lerpVectors(hangFrom, hangTo, .5).setY(Math.max(hangFrom.y, hangTo.y) + 1.1);   // an arc over the balustrade
      if (hangWord) {
        if (k0 < HANG.leave) {   // out of his chest: it grows there
          const k = T.MathUtils.smoothstep(k0, 0, HANG.leave); hangWord.position.copy(hangFrom).addScaledVector(tmp.copy(o.camera.position).sub(hangFrom).setY(0).normalize(), .25 * k); hangWord.scale.setScalar(.001 + k * .8);
        } else {
          if (k0 - dt < HANG.leave) { sfx.whoosh(); sparkFx.burst(hangFrom, 12, 1.2, HOLO.made); }
          const u = T.MathUtils.smootherstep(Math.min(1, (k0 - HANG.leave) / HANG.fly), 0, 1), a = 1 - u;
          hangWord.position.set(0, 0, 0).addScaledVector(hangFrom, a * a).addScaledVector(hangMid, 2 * a * u).addScaledVector(hangTo, u * u);
          hangWord.scale.setScalar(.8 + .35 * Math.sin(u * Math.PI) - .3 * u * u);
        }
        hangWord.quaternion.copy(o.camera.quaternion);
      }
      if (!hangLit && k0 >= HANG.leave + HANG.fly) hangLight();
      // the shot: from past the hook and off the end of the hull it hangs from, looking back over the lantern
      // at Zip (the hull stays out of the line to him; a phone held upright gets a little more distance)
      const dx = hangHook.x - z.x, dz = hangHook.z - z.z, len = Math.hypot(dx, dz) || 1, portrait = o.aspect() < .8, back = portrait ? 2.9 : 2.5;
      hangSide.set(-dz / len, 0, dx / len); skiff.at(tmp2);
      const sd = Math.sign((hangHook.x - tmp2.x) * hangSide.x + (hangHook.z - tmp2.z) * hangSide.z) || 1;
      const offs: [number, number, number][] = ([[back, 1.3, .6], [back + .6, .9, 1.0], [back, -1.3, .6]] as const).map(([bk, s1, up1]) => [dx / len * bk + hangSide.x * sd * s1, hangHook.y + up1, dz / len * bk + hangSide.z * sd * s1]);
      // as the word nears the hook the camera eases in on it, so the lantern is the picture when it appears
      const push = T.MathUtils.smoothstep(k0, HANG.leave + HANG.fly * .45, HANG.leave + HANG.fly + .25);
      hangLook.lerpVectors(hangHook, hangFrom, .42 - .36 * push);   // ends almost on the lantern (at .18 it sat at the frame's edge on a phone)
      hangShot = frame(hangHook, offs, hangLook, 102, 4, 2, hangHook); hangShot.pos.lerp(hangHook, .3 * push); shot = null;   // (clear sight measured from the hook: the line to Zip crosses the balustrade, which is low enough to see over)
      if (k0 >= HANG.leave + HANG.fly + HANG.hold || k0 > 8) hangEnd();
    } catch (e) { console.warn('[story] the lantern flight failed; hanging it anyway', e); hangT = -1; hangEnd(); }
  };

  // things to use, for a tap on one to walk Zip there and use it (run 29: tapping a thing did nothing)
  g.addTapTargets(() => {
    if (g.cardOpen || cut >= 0 || opening >= 0) return [];
    if (beat === 'meet') { const sp = morning.enabled && !morningDone ? sayNext() : null; return sp ? [{ at: standAt(sp), r: sp.r }] : sentenceReady ? [{ at: PILOT_STONE, r: 2.8 }] : []; }
    if (beat === 'skiff') return [{ at: PILOT_STONE, r: ECHO ? ECHO_SKIFF_STATION.place.r : SKIFF_ST.place.r }];
    if (beat === 'to-loom') return [{ at: MOOR, r: 2.2 }];
    if ((beat === 'loom' || beat === 'loom-puzzle') && !loom.active && !loomRing.active) return [{ at: LOOM_AT, r: LOOM_STATION.place.r }];
    if (beat === 'to-chime') return [{ at: MOOR2, r: 2.2 }];
    if ((beat === 'chime' || beat === 'chime-puzzle') && !chime.active && !lockRing.active && !bardRing.active && !knot3.active) return [{ at: CHIME_AT, r: CHIME_STATION.place.r }];
    return [];
  });
  const speakSkiff = () => { action(null); enter('puzzle'); o.teleport(4.0, -11.5, Math.PI / 2); skiff.start(cityLevel ? () => boardCity() : fly); };
  // one context action for whatever is in reach
  let shown = '', shownFn: (() => void) | undefined;
  // `at`: the thing it acts on (target brackets in the world; tapping them works like the button)
  // `ruleAction`: the rules action it sends, if any (tagged on the prompt for tests: docs/TEST-CONTRACT.md)
  let rareOffer: () => { label: string; use: () => void; at: T.Vector3 } | null = () => null;
  const action = (label: string | null, fn?: () => void, at?: T.Vector3 | null, ruleAction?: string, snug?: { lift: () => number | null; short: string }) => { if (!label) { const r = rareOffer(); if (r) { label = r.label; fn = r.use; at = r.at; ruleAction = undefined; snug = undefined; } }   // (task J2: a rare word's say, when nothing else is on offer)
    if ((label ?? '') !== shown || fn !== shownFn) { shown = label ?? ''; shownFn = fn; g.setAction(label, fn, at, ruleAction, snug); } else if (at) g.setActionAt(at); };
  const titleShotV = { pos: new T.Vector3(), look: new T.Vector3(), cut: 96, rate: 40 };
  const bracket = new T.Vector3(), promptAt = new T.Vector3(); const over = (p: T.Vector3, y = 1.0) => bracket.copy(p).setY(p.y + y);

  // ── The Peal (kit/peal.ts, worlds/first-words-peal.ts): a rank for reading the engine. Right calls ring the town's
  // bells (and a peal of light-bells over Zip wherever he is); it never falls, gates nothing and is not evidence ──
  let revealed = false, revealWas: T.Vector3 | null = null; const revealLog: number[] = [];
  (window as unknown as { __vlReveal?: unknown }).__vlReveal = { get log() { return revealLog; }, spec: ARCH_REVEAL };
  const P = FIRST_WORDS_PEAL;
  const pealFx = buildPealBells(scene, { camera: o.camera, motes: dn >= 1 ? 48 : dn >= .8 ? 36 : 20 });
  // where it rings: over what the camera is watching (the skiff while it acts out a cast), else over Zip; sized for the
  // distance so a far peal reads like a near one
  const tmpPeal = new T.Vector3();
  const pealHead = () => engine.active ? tmpPeal.copy(skiff.at()).setY(skiff.at().y + 1.6) : tmpPeal.copy(o.zip()).setY(o.zip().y + ZIP_FORM.headTop * .71);
  const pealSize = () => T.MathUtils.clamp(o.camera.position.distanceTo(pealHead()) / 5, .8, 2.6);
  // the peal's scale: rising, one more bell per step (A major pentatonic from A4)
  const pealHz = (i: number) => 440 * 2 ** (([0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)) / 12);
  let breath = 0;   // the top: the sky brightens for a breath
  const realBells = (k: number, all: boolean) => {
    // the town's bell frame answers when it is near enough to hear; the chime tower when Zip is on Chime Isle
    if (bells && o.zip().distanceTo(BELL_FRAME) < (all ? 60 : 30) && !beat.startsWith('chime') && !beat.startsWith('loom')) bells.nudge(k, false);
    if (beat.startsWith('chime') || beat === 'to-chime') ringBells(k, all);
  };
  // the step-up (task H0, run 39: "Ding" rose and nobody saw it): the rank's word big in the middle of the view,
  // written in and pulsing, the step's bells swinging over it, a warm flash of the sky, and the rank kept on Zip's
  // scarf as lit bells. Clear of prompts and bubbles (it takes a free height); Zip speaks only once it has gone.
  const R = P.rise, flash = document.createElement('div'); flash.className = 'peal-flash'; flash.style.setProperty('--flash', R?.flash ?? '#ffcf7a'); o.host.appendChild(flash);
  let flashT = -1, firstRise = true;
  const UI = '.relay-console, .loom-console, .chime-console, .thought, .story-card, .speech, .engine-prompt, .engine-tray, .tap-prompt, .context-act, .goal-line, .toast, .satchel-bar, .holo-chip, .holo-cast, .world-label';
  // (task P1-W) what is drawn: the TAP prompt's box is 84 x 122 px to hold its label, but only its ring and its label are drawn
  // (at 844x390 its empty box kept every misfire callout from the middle column); other elements by their own box
  const drawnRect = (e: HTMLElement): DOMRect => { if (!e.classList.contains('tap-prompt')) return e.getBoundingClientRect(); const rs = [...e.children].map(c => c.getBoundingClientRect()).filter(r => r.width > 0);
    if (!rs.length) return e.getBoundingClientRect(); const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)); return new DOMRect(l, t, Math.max(...rs.map(r => r.right)) - l, Math.max(...rs.map(r => r.bottom)) - t); };
  const uiNamed = () => [...o.host.ownerDocument.querySelectorAll<HTMLElement>(UI)].filter(e => !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0').map(e => ({ name: (e.className || e.tagName).split(' ')[0] + (e.textContent ? ':' + e.textContent.trim().slice(0, 14) : ''), r: drawnRect(e) })).concat(wordRects()).filter(x => x.r.width > 0 && x.r.height > 0);
  // (task P1-W) a word that can be tapped is never under a callout: its drawn box (echo.ts targets)
  function wordRects() { return [...(echo.enabled ? echo.targets : []), ...(morning.enabled ? morning.targets : [])].filter(w => w.tappable).map(w => ({ name: 'word:' + w.word, r: new DOMRect(w.box[0], w.box[1], w.box[2] - w.box[0], w.box[3] - w.box[1]) })); }
  const uiRects = () => uiNamed().map(x => x.r);
  (window as unknown as { __vlRise?: unknown }).__vlRise = { get left() { return pealFx.rising; }, ui: uiRects, box: () => pealFx.riseBox() };
  const peal = createPeal(P, {
    step: (i, s, word, line, top) => {
      const size = pealSize();
      // the first time, he says what fed it (then each step's own line)
      const firstLine = firstRise && !!P.text.en.first, said = firstLine ? P.text.en.first : line; firstRise = false;
      // his line waits until no card is up, and the first one (what fed it) is kept until heard (blind run 41: two right calls
      // at the Gate rang the Peal while the Gate was talking, the line went stale in the queue and nobody linked the bells to the calls)
      const think = (n = 0) => { if (!said) return; if (g.cardOpen && n < 60) { later(.5, () => think(n + 1)); return; } g.thinkOnce('peal-' + s.id, said, 'zip', { react: true, anywhere: true, keep: firstLine }); };
      if (R) {
        // one event at a time: a Big Say writing across the sky has the stage first (it waits at most 4 s)
        let waited = 0;
        const go = () => {
          if ((skyFx.active || loud.calling) && waited < 4) { waited += .2; later(.2, go); return; }
          pealFx.rise(word, s.bells, { secs: R.secs * (top ? 1.5 : 1), avoid: uiRects, onRing: k => sfx.bellAt(pealHz(k), .55 + .06 * k) });
          later(.36, () => sfx.chime()); flashT = 0; o.zipCharms?.(s.bells, true); o.zipPulse?.(.8);
          later(pealFx.rising + .3, think);
        };
        go();
      } else {
        pealFx.peal(pealHead(), s.bells, k => sfx.bellAt(pealHz(k), .55 + .06 * k), .16, size);
        later(s.bells * .16 + .1, () => { pealFx.word(pealHead(), word, top, size); sfx.chime(); });
      }
      realBells(.35 + .12 * i, top);
      if (s.layer) o.music?.add(s.layer);
      if (top) o.music?.cue?.('peal-top');   // (P1-M: "First Word", the full ensemble, over the layers)
      if (!R) later(1.4, think);
      if (top) { breath = P.top.secs; later(.9, () => { realBells(1.4, true); for (let k = 0; k < 12; k++) sfx.bellAt(pealHz(k), .5, .12 * k); }); }
    },
    soft: () => pealFx.soft(pealHead(), () => sfx.bell(P.soft.bell, P.soft.volume), pealSize()),
  });
  stationActs.add(a => peal.observe(a));
  // loud progress (task J2, src/loud.ts): the Misfires journal and its callouts, in the peal's painted hand
  const loud = buildLoud({ guide: g, camera: o.camera, pealFx, stageBusy: () => skyFx.active, uiRects, uiNamed, zip: o.zip, key: GAME.storage.journal, flightStars: S.stars, flightReady: () => flight.active && !flight.practising,
    // (while his engine waits on the player, a callout would sit over the ring's words: it waits for the cast to play out)
    quiet: () => [engine, miraEngine, loomRing, knot, lockRing, bardRing, knot3].some(e => e.active && !e.witnessing) });
  // each machine's goals over it, up front (task J2: stars are goals the player sees and chooses, not first tries)
  const lift3 = (v: T.Vector3) => () => v;
  loud.station(echoSt, lift3(PILOT_STONE), () => engine.active);
  // (task R: the loom's call joins the ring's banner, and the tower's two machines join the great bell's; the consoles,
  // when a build plays them, are banners of their own)
  const atLoom = () => loom.active || loomRing.active, atTower = () => chime.active || lockRing.active || bardRing.active || knot3.active;
  if (loomSt.spec.stars.joins) { loud.station(loomSt); loud.station(loomRingSt, lift3(LOOM_AT), atLoom); } else loud.station(loomSt, lift3(LOOM_AT), atLoom);
  loud.station(knotSt, lift3(MOOR2), () => knot.active);
  if (CHIME_CONSOLE) loud.station(chimeSt, lift3(CHIME_AT), atTower); else { loud.station(lockSt); loud.station(bardSt); loud.station(knot3St, lift3(CHIME_AT), atTower); }
  for (const [st, at] of isle.stations) loud.station(st, () => isle.onIsland ? at : null, () => isle.busy || g.cardOpen);
  // the stray sparks' rare words (task J2, kit/rare-words.ts): said at their places, each makes something small happen
  const rimAt = (id: string) => { const f = FIRST_WORDS_FINDS.find(x => x.id === id)!; return new T.Vector3(f.at[0], f.y ?? .13, f.at[1]); };
  const kidsAt = (() => { const k = ECHO_SOURCES.find(x => x.id === 'kites')!; return new T.Vector3(k.at[0], .13, k.at[1]); })();
  const rarePlaces: Record<string, T.Vector3> = { 'bell-frame': BELL_FRAME, kites: kidsAt, 'garden-bed': new T.Vector3(...(SAY_SPOTS.find(x => x.word === 'bloom')!.at as [number, number, number])),
    gate: isle.gateAt, 'blossom-landing': isle.landing, loom: LOOM_AT, 'loom-landing': LOOM_LAND, 'loom-rim': rimAt('loom-west'), oriel: ORIEL_AT, crowd: CROWD_AT };
  const rareReact: Record<string, () => void> = { bells: () => bells?.nudge(1.4), loom: () => loomGlow.weave(LOOM_STATION.content.slots, true), cheer: () => crowd('cheer'), encore: () => { crowd('cheer'); ringBells(1.2, true); } };
  const rareLog: { word: string; t: number; made: boolean }[] = [];
  const rare = createRareWords(FIRST_WORDS_RARE, {
    owned: id => finds.has(id), place: at => rarePlaces[at] ?? null,
    say: (w, at) => {
      const z = o.zip(), from = new T.Vector3(z.x, z.y + ZIP_FORM.chest, z.z), to = at.clone().setY(at.y + (w.y ?? 0));
      o.teleport(z.x, z.z, Math.atan2(-(at.x - z.x), -(at.z - z.z))); chestUntil = t + 1.4; sfx.speak(3); o.zipPulse?.(.8);
      const e = { word: w.word, t: +t.toFixed(2), made: false }; rareLog.push(e);
      made.sayAt(w.word, from, { at: to, makes: w.makes, payoff: w.payoff, fly: .45 }, 'zip', () => { e.made = true; if (w.react) rareReact[w.react]?.(); zipFeels('happy', 2.5); later(1.2, () => g.thinkOnce('rare-' + w.word, w.line, 'zip', { react: true })); });
    },
  });
  loud.words = () => FIRST_WORDS_RARE.words.map(w => ({ word: w.word, found: finds.has(w.find), used: rare.said(w.word), where: finds.has(w.find) ? FIRST_WORDS_LOUD.text.sayAt.replace('{place}', w.place) : FIRST_WORDS_LOUD.text.unfound }));
  rareOffer = () => beat === 'fly' || isFrozen() || flight.active || isle.busy || made.flying ? null : rare.offer(o.zip());
  (window as unknown as { __vlRare?: unknown }).__vlRare = { get log() { return rareLog; }, places: Object.fromEntries(Object.entries(rarePlaces).map(([k, v]) => [k, v.toArray()])), words: FIRST_WORDS_RARE.words, get said() { return rare.saidList; } };
  save.keep('peal', () => peal.state); save.keep('flag', anomalyFlag.state);   // (task P1-L: the knots' anomaly flag goes with the save)
  // a saved rank comes back quietly with its checkpoint: its layers rejoin without a peal
  const pealResume = () => { peal.restore(save.kept('peal') as PealState | null); for (let i = 0; i <= peal.step; i++) { const l = P.steps[i].layer; if (l) o.music?.add(l); } o.zipCharms?.(peal.step >= 0 ? P.steps[peal.step].bells : 0); if (peal.step >= 0) firstRise = false; };
  pealResume(); anomalyFlag.restore(save.kept('flag'));
  (window as unknown as { __vlPeal?: unknown }).__vlPeal = { get thoughts() { return g.thoughtState; }, get points() { return peal.points; }, get step() { return peal.step; }, get log() { return peal.log; }, get state() { return peal.state; } };

  // (task SC2) the run's director, built once the town, Mira, the Gate's isle and the Warden are here
  if (runMode) run = buildFirstRun({ more: () => [...morningFolk].map(([id, p]) => ({ id, p })) /* (task CT1) */, scene, camera: o.camera, host: o.host, zip: o.zip, zipYaw: () => o.zipYaw?.() ?? 0, teleport: o.teleport, walkable: o.walkable,
    bark: (id, at, sec, tone) => story.bark(id, at, sec, tone), anchor: (n, at) => g.anchor(n, at), clearGoal: () => goal(null, null), quietAll: () => g.quiet(),
    life: () => life() as Record<string, unknown> | undefined, folk, mira: mira ?? null, warden: courtWarden,
    feel: (n, secs) => zipFeels(n as Parameters<typeof zipFeels>[0], secs), zipLook: o.zipLook, zipVoice: o.zipVoice, zipPulse: o.zipPulse, music: o.music, input: o.input, reduced: o.reduced, warm: o.warm, /* (task RD1) */
    isle: { landing: isle.landing, gateAt: isle.gateAt, cameraBlockers: isle.cameraBlockers }, enterIsland: o.enterIsland, leaveIsland: o.leaveIsland, setGround: o.setGround /* (task ST4) */ });
  return {
    /** (task SC2) the run's state for main.ts (the court under the Warden, the play held); null off the run */
    get runScene() { return run ? run.state : null; },
    get runPhase() { return run ? run.phase : null; },
    get placeName() { return placeName; },
    /** the story beat, and whether a cutscene (the cold open or the attack) is playing: for the soundscape */
    get beat() { return beat; },
    suspendVoice() { duel?.suspend(); },
    get cityRun() { return { delivered, letter: letter?.at.toArray(), duel: duel?.state }; },
    offerCreation(text: string, kind: string, at: T.Vector3) {
      if (!letter || delivered || beat !== 'meet' || wakeT < 0 || morningDone || made.flying) return;
      const route = deliveryRoute(text, kind);
      if (route && (route === 'music' || at.distanceTo(letter.at) < 5 || o.zip().distanceTo(letter.at) < 6)) deliver(route);
    },
    /** stray sparks found, of all (for the menu) */
    get finds() { return [finds.count, finds.total] as const; },
    /** the journal page for the menu (task J2): the misfires found */
    get journal() { return loud.journal; },
    get inCutscene() { return cut >= 0 || opening >= 0; },
    /** the set pieces a directed shot's lens must keep clear of (main.ts clearShotLens, task K5): the skiff court's puzzle
     *  (the skiff, its pilot stone: not camera solids) and the Warden's ship */
    shotSolids(): T.Object3D[] { shotSkiff ??= scene.getObjectByName('speech-puzzle') ?? null; return [shotSkiff, ship].filter((x): x is T.Object3D => !!x && x.visible); },
    /** the title sits over the live morning: hold its shot until the game starts (main.ts, while the title is up) */
    titleView(on = true) { titleView = on; },
    /** how strongly the rivers of letters run to the Warden's engine, at least (faint in the morning; all of them in the attack) */
    get streams() { return streams; },
    /** the time of day (sky-mood): how brightly the Warden's engine glows against it */
    mood(glow: number, haze: number, hazeColor: T.Color, sunDir?: T.Vector3, sunColor?: T.Color) { spire.mood(glow, haze, hazeColor, sunDir, sunColor); },
    debugTap: (w: string) => skiff.debugTap(w), debugFeed: () => skiff.debugFeed(),
    /** looks tests (task W): the made-things kit, and a say spot's word said from where Zip stands */
    get madeKit() { return made; }, debugSay: (w: string) => { const sp = SAY_SPOTS.find(s => s.word === w); if (sp) sayHere(sp); },
    /** for the frame-rate benchmark (bench=full): where the places to measure are, and the demo's ending on demand */
    bench: { get marks() { return { pilot: PILOT_STONE.clone(), landing: isle.landing.clone(), gate: isle.gateAt.clone(), loomLand: LOOM_LAND.clone(), loomAt: LOOM_AT.clone(), chimeLand: CHIME_LAND.clone(), chimeAt: CHIME_AT.clone(), spire: SPIRE_MID.clone() }; }, ending: () => startEnding(), get endingT() { return ending; } },
    get debug() { return { script: S.id, beat, cut, hang: +hangT.toFixed(2), hookAt: skiff.hook().toArray(), lantern: skiff.lanternShown, opening, morning: { carried: morning.carried, said: [...said], zip: zipGot, mira: miraGot, done: morningDone, offer: morning.offerAt(), wind: morning.windWords, wake: +wakeT.toFixed(2), t: +t.toFixed(2), splashed }, made: made.log, says: sayLog, markers: markers.map(({ sp, m }) => ({ word: sp.word, on: m.on, level: +m.level.toFixed(2), stand: sp.at === 'hook' ? [PILOT_STONE.x, PILOT_STONE.z] : sp.stand ?? [sp.at[0], sp.at[2]] })), waited: +waited.toFixed(1), waitedBy: Object.fromEntries(Object.entries(waitedBy).map(([k, v]) => [k, +v.toFixed(2)])), idle: +idleT.toFixed(1), shieldWait: +shieldWait.toFixed(2), face: +faceK.toFixed(2), sentence: { ready: sentenceReady, open: miraEngine.active, state: miraSt.state }, shout: shoutPending, mech: ECHO ? 'echo' : 'classic', catchMoment: catchPlayed, catchT: +catchT.toFixed(2), echo: echoSt.state, carried: echo.carried, wordsAt: echo.gathering, wordRow: echo.rowSpec, wordOffer: echo.offerAt(), engine: engine.active, loom: loomSt.state, chime: chimeSt.state, hops, spark: sparkHome.toArray(), stones: skiff.debugStones(), core: skiff.debugCore() }; },
    /** what the camera should keep clear sight of (foliage on the way steps aside); null = Zip */
    get focus(): T.Vector3 | null { return cut >= 0 ? focusPt.copy(miraAt).lerp(ship.position, .5) : engine.active || miraEngine.active ? focusPt.set(PILOT_STONE.x - .4, 2.6, PILOT_STONE.z) : null; },
    get morningPeople() { return morningFolk.values(); },
    // The automatic thought would flash twice in the gaps before the two opening lines.
    setLightPath(path: [number, number][] | null) { lightPath = path; },
    get guiding() { return beat === 'spark' && guiding && spark.visible; },
    get introducingWords() { return beat === 'meet' && wakeT >= 0 && !zipGot && t - wakeT < morningCallAt; },
    get frozen() { return isFrozen(); },
    /** (task RD1) he is on the wall of water */
    get wallRiding() { return !!run?.wallRiding; },
    get shot() {
      if (run) { const rs = run.shot ?? run.lean; if (rs) return rs; }   // (task PL4: the camera leans in while his ring is open)
      if (duel?.active) {
        // Keep both outside bells in frame when the player rotates the device.
        return duel.frame(o.aspect());
      }
      if (hangT >= 0 && hangShot) return hangShot;
      if (sayT >= 0 && sayShot) return sayShot;
      if (catchT >= 0 && catchShot) return catchShot;
      if (titleView) { titleShotV.pos.copy(WAKE.title.from); titleShotV.look.copy(WAKE.title.look); return titleShotV; }
      const s = endShot() ?? voiceMoment.shot ?? miraEngine.shot ?? engine.shot ?? loomRing.shot ?? lockRing.shot ?? bardRing.shot ?? knot.shot ?? knot3.shot ?? skiff.shot ?? flight.shot ?? isle.shot ?? loomShot() ?? chimeShot(); if (s) return s;
      if ((cut >= 0 || opening >= 0) && shot) return shot;
      if (cut < 0 && !talking) return null;
      // While Mira speaks, over Zip's shoulder onto her face (it moves with her words and feels them:
      // kit/face-rig.ts); Zip's lines go back to the two-shot.
      if (cut < 0 && g.speaker === 'Mira' && mira?.visible) {
        const zz = o.zip(), back = tmp.set(zz.x - miraAt.x, 0, zz.z - miraAt.z), sep = back.length(); back.normalize();
        const face = tmp3.copy(miraAt).setY(miraAt.y + 1.42), side = tmp2.set(-back.z, 0, back.x);
        let best = -1;
        for (const sd of [1, -1]) {
          const to = shotPos.copy(miraAt).addScaledVector(back, sep + 1.1).addScaledVector(side, sd * .8).setY(miraAt.y + 1.68);
          const want = to.distanceTo(face), clear = Math.min(want, (o.cameraClear?.(face, to) ?? want) - .3);
          if (clear > best) { best = clear; overSide = sd; }
        }
        shotPos.copy(miraAt).addScaledVector(back, sep + 1.1).addScaledVector(side, overSide * .8).setY(miraAt.y + 1.68);
        const want = shotPos.distanceTo(face); if (best < want) shotPos.sub(face).multiplyScalar(Math.max(.35, best / want)).add(face);
        shotLook.copy(face).addScaledVector(side, -overSide * .25).setY(face.y - .08);
        return { pos: shotPos, look: shotLook, shake, rate: 3 };
      }
      // Frame Zip and Mira together on any screen: aim between them and step back until
      // both fit (phones held upright need more distance). In the attack, frame the sky too.
      const zz = o.zip(), mid = tmp.set((zz.x + miraAt.x) / 2, 0, (zz.z + miraAt.z) / 2);
      const sep = Math.hypot(zz.x - miraAt.x, zz.z - miraAt.z), hf = Math.tan(26 * Math.PI / 180) * Math.max(.45, o.aspect());
      // (close enough that faces read: 4.9 m and a wide margin kept them tiny on a phone; their faces talk now, 1 Nov)
      const want = Math.max(cut < 0 ? 4 : 4.9, (sep + (cut < 0 ? 1 : 1.4)) / (2 * hf));
      const away = new T.Vector3(CAM.x - mid.x, 0, CAM.z - mid.z).normalize();   // the open-sky side the old shot used
      const from = tmp2.copy(mid).setY(1.7), to = tmp3.copy(mid).addScaledVector(away, want).setY(CAM.y);
      const d = Math.min(want, Math.max(cut < 0 ? 4 : 4.9, (o.cameraClear?.(from, to) ?? want) - .35));   // never behind a wall
      shotPos.copy(mid).addScaledVector(away, d).setY(CAM.y);
      shotLook.set(mid.x, cut < 0 ? 1.3 : 2.3, mid.z);
      clearForeground(shotPos, shotLook, Math.atan(hf));
      return { pos: shotPos, look: shotLook, shake };
    },
    /** where "restart" from the pause menu should put Zip right now:
     *  a point, 'stay' (mid-flight: nothing to restart), or null (town entrance) */
    /** the pause menu's Restart: leave any open puzzle console first */
    interrupt() { run?.leaveWall(); /* (task RD1, LW1-R6) before he is placed */ if (miraEngine.active) miraEngine.close(); if (loomRing.active) loomRing.close(); if (lockRing.active) lockRing.close(); if (bardRing.active) bardRing.close(); if (knot.active) knot.close(); if (knot3.active) knot3.close(); if (loom.active) { loom.close(); if (beat === 'loom-puzzle') beat = 'loom'; } if (chime.active) { chime.close(); if (beat === 'chime-puzzle') beat = 'chime'; } if (engine.active) engine.close(); },
    /** Continue on the first level: its own save, no film */ resumeLevel() { if (!run) return; beat = 'run'; run.start('back'); }, keepNow: () => !!run && run.keepNow(),   // (task SV1)
    safeSpot(): [number, number, number] | 'stay' | null {
      if (run && beat === 'run') return run.safeSpot();   // (task SV1)
      if (duel?.active || beat === 'fly') return 'stay';
      if (beat === 'isle' || beat === 'to-loom') return [isle.landing.x - 1.2, isle.landing.z - 1.4, 0];
      if (beat.startsWith('loom') || beat === 'to-chime') return [LOOM_LAND.x, LOOM_LAND.z - 1.2, 0];
      if (beat.startsWith('chime')) return [CHIME_LAND.x, CHIME_LAND.z - 1.2, 0];
      return null;
    },
    start(from?: Checkpoint) {
      const b = from ?? new URLSearchParams(location.search).get('beat');
      if (run && !b) { beat = 'run'; const rq = new URLSearchParams(location.search), go = () => run.start(rq.get('run'));
        // (task PL4 round 2, FL1) the opening film plays first; the run (its clock, its first line, the far Warden) begins at
        // the film's hand-over. `film=0` skips it, and so does a run started part-way (`run=`)
        const film = (window as unknown as { __vlFilm?: { play: () => void; onDone: (() => void) | null } }).__vlFilm;
        if (film && rq.get('film') !== '0' && !rq.get('run')) { film.onDone = go; film.play(); } else go();
        return; }
      if (b && ['to-loom', 'loom', 'to-chime', 'chime', 'chime-done'].includes(b)) flagRaised.add('relay-done');   // (P1-S: the flag as it stood there)
      if (!b) { finds.clear(); loud.newRun(); rare.newRun(); anomalyFlag.restore(null); peal.restore({ points: 0, counted: [], from: {} }); o.music?.clear(); o.zipCharms?.(0); firstRise = true; }   // a new run: the sparks are out there again, and the bells start quiet
      if (cityLevel && b) {
        const stored = save.kept('mooring') as { delivered?: Route; inSeal?: boolean; duel?: DuelSave } | null;
        if (stored?.delivered && Object.hasOwn(routeLines, stored.delivered)) delivered = stored.delivered;
        if (b === 'seal' || (b === 'skiff' && stored?.inSeal)) {
          if (mira) mira.visible = false;
          afterAttack(); skiff.showLantern(); o.teleport(PILOT_STONE.x, PILOT_STONE.z + 1.2, 0);
          boardCity(b === 'seal' ? undefined : stored?.duel); return;
        }
      }
      if (b === 'gate-open') { if (mira) mira.visible = false; placeName = story.beat('isle').place ?? null; beat = 'isle'; o.enterIsland(isle.cameraBlockers); isle.restoreOpen(); setTimeout(() => o.teleport(0, 45.2, 0), 50); return; }
      if (b === 'attack') { talking = true; setTimeout(() => { o.teleport(ZIP_MARK.x, ZIP_MARK.z, ZIP_FACE); skiff.showLantern(); startAttack(); }, 50); return; }
      if (b === 'spark') { if (mira) mira.visible = false; skiff.showLantern(); toSpark(); return; }
      if (b === 'skiff') { if (mira) mira.visible = false; toSkiff(); dimTo = .35; return; }
      if (b === 'land') { if (mira) mira.visible = false; placeName = story.beat('isle').place ?? null; beat = 'isle'; o.enterIsland(isle.cameraBlockers); setTimeout(() => { o.teleport(isle.landing.x - 1.2, isle.landing.z - 1.4, 0); isle.greet(() => { isle.arrive(); gateAsks(); }); }, 50); return; }
      if (b === 'to-loom') { if (mira) mira.visible = false; placeName = story.beat('isle').place ?? null; beat = 'isle'; o.enterIsland(isle.cameraBlockers); isle.restoreOpen(); setTimeout(() => { o.teleport(isle.landing.x - 1.2, isle.landing.z - 1.4, 0); toLoom(); }, 50); return; }
      // (the console's cut, then the call on Zip's ring: both replayed from data, the ring the way a player plays it straight)
      const loomRules = loomSt.engine.spec.actions.weave ? [...LOOM_FIT_ROUTE, 'verb.free', 'who.tavi', 'from.loom', 'weave'] : LOOM_FIT_ROUTE;
      const loomRestore = () => { loomSt.restore(loomRules); if (!loomSt.engine.spec.actions.weave) { const L2 = LOOM_RING_STATION.content.ladder; loomRingSt.restore(ladderRoute(L2, LOOM_RING_STATION.content.target.split(' '))); loomCarried.splice(0, loomCarried.length, ...L2.reach.flatMap(r => r.words)); } };
      // (past the mooring: the knot was undone the way a player does it)
      const knotRestore = () => { const K2 = KNOT_STATION.content.ladder; knotSt.restore(ladderRoute(K2, KNOT_STATION.content.target.split(' '))); knotCarried.splice(0, knotCarried.length, ...K2.reach.flatMap(r => r.words)); };
      if (b === 'loom-done') { if (mira) mira.visible = false; beat = 'loom'; world.show('next', true); world.show('route', true); skyShown = true; readyLoom(() => { landOnLoom(); loomRestore(); freeTavi(); enter2('loom-done'); }); return; }
      if (b === 'loom') { if (mira) mira.visible = false; beat = 'loom'; world.show('next', true); world.show('route', true); skyShown = true; readyLoom(() => { landOnLoom(); }); return; }
      // Stop 3: from Loom Isle's mooring (to-chime), or on Chime Isle (chime, chime-done)
      if (b === 'to-chime') { if (mira) mira.visible = false; beat = 'loom'; world.show('next', true); world.show('route', true); skyShown = true; readyLoom(() => { landOnLoom(); loomRestore(); taviFree = .99; taviP?.face?.rest('happy'); enter3('to-chime'); }); return; }
      // (task P1-W: resumed at Chime Isle, the Loom ring's and the knot's rules are made in idle slices first; restoring their
      // stations read them at once, 0.5-0.8 s on the main thread at load)
      if (b === 'chime' || b === 'chime-done') { if (mira) mira.visible = false; beat = 'chime'; world.show('next', true); world.show('route', true); skyShown = true; prepareLoomRules(() => { loomRestore(); knotRestore(); });
        readyChime(() => { landOnChime(); if (b === 'chime-done') { chimeSt.restore(['cast', 'cast', 'predict.same', 'dial.cold', 'cast.lock', 'dial.warm', 'cast.bard']);
          if (!CHIME_CONSOLE) { const Lk = CHIME_LOCK_STATION.content.ladder, Bd = CHIME_BARD_STATION.content.ladder;
            lockSt.restore(ladderRoute(Lk, CHIME_LOCK_STATION.content.target.split(' '), 'cold')); lockCarried.push(...Lk.reach.flatMap(r => r.words));
            bardSt.restore(ladderRoute(Bd, CHIME_BARD_STATION.content.target.split(' '), 'warm')); bardCarried.push(...Bd.reach.flatMap(r => r.words));
            const Kn = CHIME_KNOT_STATION.content.ladder; knot3St.restore(ladderRoute(Kn, CHIME_KNOT_STATION.content.target.split(' '), 'cold')); knot3Carried.push(...Kn.reach.flatMap(r => r.words)); } tower.doorTo = 1; enter3('chime-done'); later(1.5, callEnding); } }); return; }
      if (b === 'isle') { if (mira) mira.visible = false; skiff.showLantern(); setTimeout(fly, 50); return; }
      startOpening();
    },
    tick(dt: number) {
      if (duel?.active) { duel.tick(dt, !!o.reduced?.()); return; }
      // (task PL4 round 2) while a held lens is on people (the court's stops, his scene), the play's tags and marks stand down
      if (cityLevel) { const held = run?.shot ?? (run?.lean ? null : this.shot); (window as unknown as { __vlPlay?: { hush?: (on: boolean) => void } }).__vlPlay?.hush?.(!!held); }
      t += dt; WP?.idle(dt, beat); if (feltUntil && t > feltUntil) zipFeels(null); tickLab(dt); tickClues(); tickHolo(dt); peal.tick(dt); pealFx.tick(dt); loud.tick(dt); skyFx.tick(hitStop.real);
      // the earned reveal (kit/reveal.ts, worlds/first-words-opening.ts ARCH_REVEAL): the first time back through the
      // garden arch after the attack, the camera eases toward what it frames (input cancels), and one soft chime
      { const z = o.zip(); if (!revealed && ARCH_REVEAL.beats.includes(beat) && revealWas && crossed(ARCH_REVEAL, revealWas, z)) { revealed = true; revealLog.push(+t.toFixed(2)); if (!o.reduced?.()) o.ease?.(revealYaw(ARCH_REVEAL, z.x, z.z), ARCH_REVEAL.secs, ARCH_REVEAL.rate); later(.8, () => sfx.bell(5, .3)); } (revealWas ??= new T.Vector3()).copy(z); }
      o.zipShift?.('chest', t < chestUntil || (t >= wordFrom && t < wordUntil) || engine.active || loomRing.active || lockRing.active || bardRing.active || knot.active || knot3.active); o.zipShift?.('cage', t < cageUntil); o.zipShift?.('wings', flight.active); sparkFx.tick(dt); const z = o.zip();
      const goodbye = beat === 'attack' && faceZip && !!mira;
      if (mira?.visible) {
        mira.userData.shotSubject = beat === 'attack';
        mira.userData.speaking = !!g.barkOf('Mira');
        // the level's run (first-run.ts) sets her walk and her reach itself; set here too, both were wiped every frame and she slid to the rim in her standing clip
        if (!run) { mira.userData.stepping = beat === 'attack' && stepK >= 0 && stepK < 1; mira.userData.offering = goodbye; }
        mira.userData.departing = beat === 'attack' && !!WP?.active;
      }
      if (letter && !titleView && beat === 'meet' && wakeT >= 0 && !morningDone) {
        letter.tick(dt, z, o.camera, !!o.reduced?.());
        if (letter.ready && !morning.flying && !made.flying && !morning.carried.includes('bloom') &&
            Math.hypot(z.x - letter.at.x, z.z - letter.at.z) < 1.04) deliver('chase');
      } else letter?.hide();
      const waking = !letter && beat === 'meet' && wakeT >= 0 && !zipGot && t - wakeT >= FIRST_MAKE.after &&
        t - wakeT < FIRST_MAKE.after + 6.8 && !titleView;
      const bloom = waking ? morning.nearest(z, ['bloom']) : null;
      const still = !!o.reduced?.();
      if (goodbye) {
        if (hand) hand.getWorldPosition(palm); else palm.copy(mira.position).setY(mira.position.y + 1);
        palm.y += .16;
        if (delivered) letter?.foldAt(dt, palm, o.camera, still, delivered);
        swallow.fly('farewell', dt, still, z, palm, z);
      } else if (bloom) swallow.fly('morning', dt, still, z, miraAt, bloom);
      else if (beat === 'spark' && guiding && spark.visible && !g.cardOpen) swallow.fly('guide', dt, still, z, z, hopT >= 0 ? hopTo : sparkHome, lightPath);
      else if (beat === 'fly' && boatRef && t - escortStart < 3.8) swallow.escort(boatRef, t - escortStart, still);
      else swallow.hide();
      g.plainVoice = beat === 'run' ? 'Zip' : null;   // (task GT1, G02) in the new level his one voiced line comes with his voice given back: as recorded (its direction: "no machine left in it"). It had the old game's skiff value (.3): ring modulation, a 17-step crush, dropped syllables, hiss
      g.zipClarity = ending >= 0 ? ZIP_CLARITY.ending : beat === 'chime-done' ? ZIP_CLARITY.done : beat.startsWith('chime') ? ZIP_CLARITY.chime : beat === 'loom-done' || beat === 'to-chime' ? ZIP_CLARITY.loom : beat === 'meet' ? ZIP_CLARITY.meet : ZIP_CLARITY.skiff;   // his voice clears as engine pieces return (P1-S: and is whole at the end)
      const sky = beat === 'fly' || beat === 'isle' || beat.startsWith('loom') || beat === 'to-loom' || beat === 'to-chime' || beat.startsWith('chime');
      if (festival) {
        festival.booth.visible = !sky && !cityLevel;   // (task ST1) the first level puts the old canopy away (OA_PALETTE.hide); this brought it back every frame, cut off square under the tree
        if (!sky) festival.shade(dimK, still);
      }
      school?.tick(dt, still, beat === 'meet' || beat === 'skiff' || beat === 'fly', dimK, drainK);
      if (sky !== skyShown) { skyShown = sky; world.show('next', sky); world.show('route', sky); }
      if (beat.startsWith('loom') || beat === 'to-chime' || beat.startsWith('chime')) world.show('next2', true);
      if (sky) world.tick(z);
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); }
      if (ending >= 0) ending += dt; skiff.tick(dt); tickHang(dt); tickCatch(dt); flight.tick(dt); engine.tick(dt); loomRing.tick(dt); lockRing.tick(dt); bardRing.tick(dt); knot.tick(dt); knot3.tick(dt); if (knotDip > 0 && boatRef) { knotDip = Math.max(0, knotDip - dt * .45); boatRef.position.y = (LOOM_ISLE.elevation ?? 0) + .6 - Math.sin(knotDip * Math.PI) * .7; } voiceMoment.tick(dt); loomGlow.tick(dt); tickChime(dt); spire.view(innerHeight * Math.min(2, devicePixelRatio), (o.camera as T.PerspectiveCamera).fov); spire.tick(t, dt, o.camera); if (t - spireAt > 19) { spireAt = t; spire.surge(); }
      if (run) finds.root.visible = false; /* (task TS4, SN2-D5: the old game's stray sparks are not in the new level: no chime, no message, from nowhere) */ else finds.tick(dt, z, !(g.cardOpen || catchT >= 0 || cut >= 0 || opening >= 0 || engine.active || loomRing.active || lockRing.active || bardRing.active || knot.active || knot3.active || flight.active || voiceMoment.active || isle.busy || loom.active || chime.active || beat === 'fly')); bells?.tick(dt, beat === 'fly' ? null : o.zip(), t); signal?.tick(dt, o.camera); for (const sm of seams) sm.tick(dt); if (echo.enabled) echo.tick(dt); if (morning.enabled) morning.tick(dt); made.tick(dt); tickSay(dt); tickMarkers(dt); if (beat === 'meet' && opening < 0 && isFrozen() && !miraEngine.active) { waited += dt; const why = titleView ? 'title' : ending >= 0 ? 'ending' : engine.active ? 'engine' : sayT >= 0 ? 'say' : hangT >= 0 ? 'lantern' : voiceMoment.active ? 'coil' : skiff.active ? 'skiff' : cut >= 0 ? 'cut' : g.cardOpen ? 'card' : catchT >= 0 ? 'catch' : 'other'; waitedBy[why] = (waitedBy[why] ?? 0) + dt; }   /* (not in her game: he plays it) */ miraEngine.tick(dt); chime.tick(dt); tickFolk(dt); bellBot.tick(dt);
      streams += (streamsTo - streams) * Math.min(1, dt * (streamsTo > streams ? 1.2 : .4));
      if (run) { run.tick(dt); action(null); g.prompt('absorb', null); return; }   // (task SC2) the run directs itself: nothing of the old beats
      if (beat === 'fly') { shown = '#'; return; }
      // Zip's commentary: suspicious townsfolk, and a nudge when the player idles
      const free = !titleView && !talking && !miraEngine.active && hangT < 0 && !g.cardOpen && cut < 0 && opening < 0 && !skiff.active && !isle.busy && (beat === 'meet' || beat === 'spark' || beat === 'skiff' || beat === 'isle');
      // (R-story D, run 44: "the voice kept nagging me… while I was just looking around"): looking around is not idling,
      // and the nag waits a minute and a half
      o.camera.getWorldDirection(lookNow); const looked = lookNow.angleTo(lookWas) > .004; lookWas.copy(lookNow);
      idleT = free && z.distanceTo(lastZip) < .005 && !looked ? idleT + dt : 0; lastZip.copy(z);
      // (10 Dec, review D: the idle nag "Hello? Player?" is cut; idleT stays for the debug readout)
      // (the first minute keeps one meta joke, his reaction to the first thing he makes: "NPCs?" waits for the morning's end)
      if (!cityLevel /* (task ST1) none of his old jokes about simulations and NPCs in the first level */ && free && beat !== 'isle' && (beat !== 'meet' || morningDone)) for (const f of folk) {
        if (Math.hypot(f.position.x - z.x, f.position.z - z.z) > 2.8) continue;
        if (!firstNpc) { firstNpc = f; npcAt = t; story.thinkOnce('npc'); }
        break;
      }
      dimK += (dimTo - dimK) * Math.min(1, dt * 1.5); breath = Math.max(0, breath - dt);
      // the step-up's warm flash: the sky (the top of the view) warms and the light lifts, for under a second
      let fl = 0; if (flashT >= 0 && R) { flashT += dt; const a = flashT / R.flashSecs; fl = a >= 1 ? 0 : a < .15 ? a / .15 : (1 - (a - .15) / .85) ** 2; if (a >= 1) flashT = -1; flash.style.opacity = (fl * R.flashK).toFixed(3); }
      o.dim(dimK - P.top.brighten * Math.sin(Math.PI * Math.min(1, breath / P.top.secs)) - (R?.brighten ?? 0) * fl);
      if (spark.visible) { if (!still) spark.rotation.y += dt * 3; sparkHalo.scale.setScalar(still ? 1 : 1 + .25 * Math.sin(t * 5)); }
      // a column of light over the spark while it's loose, so it can be found from across the garden
      g.label('bell-garden', beat === 'spark' && !g.cardOpen && Math.hypot(z.x - SPARK_AT.x, z.z - SPARK_AT.z) < 22 && Math.hypot(z.x - SPARK_AT.x, z.z - SPARK_AT.z) > 3 ? story.label('bellGarden') : null, tmpLabel.set(SPARK_AT.x, 2.4, SPARK_AT.z));
      const chasing = beat === 'spark' && guiding && spark.visible;
      sparkPillar.mesh.visible = chasing && hopT < 0;
      if (sparkPillar.mesh.visible) sparkPillar.set(spark.position, tmp.copy(spark.position).setY(spark.position.y + 7), .045);
      if (chasing) sparkRing.set(hopT >= 0 ? hopTo : sparkHome); else if (sparkRing.visible) sparkRing.set(null);
      sparkRing.tick(dt, !!o.reduced?.());
      if (beat === 'spark' && shoutPending && !g.cardOpen) {
        crackRing.visible = true; crackRing.position.set(z.x, z.y + 2.05, z.z); crackRing.quaternion.copy(o.camera.quaternion);
      } else if (crackRing.visible && !shoutPending) crackRing.visible = false;
      if (chasing) {
        if (hopT >= 0) {
          hopT += dt / .75; const k = Math.min(1, hopT);
          spark.position.lerpVectors(hopFrom, hopTo, k).setY(T.MathUtils.lerp(hopFrom.y,.6,k) + Math.sin(k * Math.PI) * (still ? .18 : 1.6));
          if (k >= 1) { hopT = -1; sparkHome.copy(hopTo); rest = .35; }
        } else {
          rest = Math.max(0, rest - dt);
          const tired = hops >= SPARK_HOPS, d = Math.hypot(z.x - sparkHome.x, z.z - sparkHome.z);
          spark.position.set(sparkHome.x, .6 + (still ? 0 : Math.sin(t * (tired ? 1.2 : 3)) * (tired ? .05 : .15)), sparkHome.z);
          if (d < CATCH_R) catchSpark();
          else if (!tired && d < HOP_R && rest <= 0 && !g.cardOpen) hop(z);
        }
      }
      if (opening >= 0) { opening += dt; if (opening >= WAKE.eye) endOpening(); return; }
      if (cut >= 0) {
        // ── The attack, directed as a short film (3 Oct: "show a movie to players").
        // Shot list:  1 the town looks up  ·  2 the ship over Zip and Mira  ·  3 the beam takes Mira
        //  (slow motion: Shield her!)  ·  4 the bolt tears Zip's voice out  ·  5 the ship leaves over
        //  the town, toward the Blossom Isle  ·  6 Zip tries to shout; only static.
        const slow = !shielded && cut > 4.6 && cut < SHIELD_HOLD.at;
        // the grab: from the dome's crack (or once the chance to cast is gone) until she is taken
        if (!grabbing && !WP && cut > 4.5 && cut < ATTACK_GRAB.until && (shielded ? traded : cut >= ATTACK_GRAB.at)) grabbing = true;
        // a voiced line holds the film at the next beat until it has been said
        const c0 = cut; let next = cut + dt * (slow ? .35 : grabbing && cut < 6.9 ? ATTACK_GRAB.rate : 1);
        if (shielded && !traded) next = cut;   // the dome holds: so does everything, until she has traded herself (P1-S)
        else if (WP?.active) next = WP.film(dt) === 'resume' ? WARDEN_EXIT.resume : cut;   // (W1) his ring: the film waits for it, then goes on
        // the film waits for his one action (SHIELD_HOLD; runs 42-45 missed it 4 of 4): at the cast it holds, the beam
        // bearing down and Mira crying out, until he casts or the time runs out (real time: then the film goes on at 1x)
        else if (!shielded && c0 < 6.0 && next >= SHIELD_HOLD.at && shieldWait < SHIELD_HOLD.secs) { next = Math.max(c0, SHIELD_HOLD.at - 1e-4); shieldWait += dt; if (shieldWait >= SHIELD_HOLD.secs * .55 && !shieldCried) { shieldCried = true; story.bark('mira_cry', 'shield', 1.4); }
          // (P1-S) never cast: she casts it herself, the same dome from her side (no fail state, same scene)
          if (shieldWait >= SHIELD_HOLD.secs) { shielded = true; miraCast = true; action(null); story.bark('mira_cry', 'self', 1.4); sfx.speak(2); dash = .3; dashFrom.copy(o.zip()); dashTo.copy(o.zip()); if (shieldRing.visible) shieldRing.visible = false; } }
        if (t < cutHold) for (const gate of CUT_GATES) if (c0 < gate && next >= gate) { next = gate - 1e-4; break; }
        cut = next; const c = cut;
        const zH = zHead.copy(z).setY(z.y + 1.1);
        // the ship: down out of the clouds, hover, then up and away over the town
        if (c < 3.2) ship.position.lerpVectors(far, hover, T.MathUtils.smoothstep(c, 0, 3.2));
        else if (c > 8.3) { const k = T.MathUtils.smoothstep(c, 8.3, 12.4); if (k < .45) ship.position.lerpVectors(hover, away1, k / .45); else ship.position.lerpVectors(away1, away2, (k - .45) / .55); }
        else ship.position.copy(hover);
        ship.position.y += Math.sin(t * 1.7) * .06 + (WP?.lift ?? 0);   // (W1: the Eye draws back while his ring is open)
        const faceTo = c > 8.3 ? tmp3.copy(away2) : o.camera.position;
        ship.rotation.y = Math.atan2(faceTo.x - ship.position.x, faceTo.z - ship.position.z) * (c > 8.3 ? 1 : .85) + Math.sin(t * .8) * .1;
        if (courtWarden) { courtWarden.act(caseT >= 0 ? 1 : c > 2.6 ? .35 : 0, caseT >= 0 ? .7 : .4); courtWarden.tick(dt); tickLifts(dt); }
        ship.updateMatrixWorld(); tickFace(dt, !courtWarden && c >= 2.55 && c < 9.2 && !WP?.away); ship.rotation.z = courtWarden ? 0 : Math.sin(t * .8 + .6) * .07; eye.scale.setScalar(1 + .12 * Math.sin(t * 8) + (c > 2.6 && c < 3.4 ? .5 : 0));
        // the beam takes Mira; her hat falls
        beam.visible = !courtWarden && c > 4.5 && c < 6.9 && !faceZip && !(WP && traded); beamMat.opacity = beam.visible ? .35 + .15 * Math.sin(t * 14) : 0;
        if (beam.visible) { const from = (stepK >= 0 ? miraOut : miraAt).clone().setY(.3); tmp.copy(ship.position).sub(from); beam.position.copy(from).addScaledVector(tmp, .5); beam.scale.set(.8, tmp.length(), .8); beam.quaternion.setFromUnitVectors(up, tmp.normalize()); }
        if (mira && stepK >= 0 && stepK < 1) { stepK = Math.min(1, stepK + dt / TR.walk); mira.position.lerpVectors(miraAt, miraOut, T.MathUtils.smoothstep(stepK, 0, 1)); }
        if (mira && c > .6 && c < 4.8 && !WP?.active) { const tgt = faceZip ? z : stepK >= 0 && stepK < .86 ? miraOut : ship.position, want = Math.atan2(-(tgt.x - mira.position.x), -(tgt.z - mira.position.z)); let d = ((want - mira.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; mira.rotation.y += d * (1 - Math.exp(-dt * (faceZip || stepK >= 0 ? 8 : 2.5))); }
        if (mira && c > 4.8 && c < 6.9 && !WP) {
          const k = T.MathUtils.smoothstep(c, 4.8, 6.8); mira.position.lerpVectors(stepK >= 0 ? miraOut : miraAt, tmp.copy(hover).setY(hover.y - .9), k); mira.scale.setScalar(1 - k * .75);
          mira.rotation.y = Math.atan2(-(z.x - mira.position.x), -(z.z - mira.position.z)); mira.rotation.x = -.25 * k;   // reaching back toward Zip
        }
        if (mira && c0 < 6.9 && c >= 6.9) { mira.visible = false; mira.rotation.x = 0; }
        if (hat) {
          if (c0 < 5.1 && c >= 5.1) { hatFrom.copy(miraAt).setY(1.9); hatRest.copy(miraAt).add(tmp.set(.35, .015, .25)); hat.visible = true; }
          if (c > 5.1) { const k = Math.min(1, (c - 5.1) / 1.1); hat.position.lerpVectors(hatFrom, hatRest, k); hat.position.y = T.MathUtils.lerp(hatFrom.y, hatRest.y, k * k) + Math.sin(k * Math.PI) * .25; hat.rotation.set(.18 * k + Math.sin(c * 7) * (1 - k) * .5, 1.1 + c * (1 - k) * 2, -.12 * k); }
        }
        // the bolt: the Warden tears Zip's speech engine out; it streaks into the bell garden
        bolt.visible = c > 7.4 && c < 7.75;
        if (bolt.visible) { const from = zH.clone(); tmp.copy(ship.position).sub(from); bolt.position.copy(from).addScaledVector(tmp, .5); bolt.scale.set(1, tmp.length(), 1); bolt.quaternion.setFromUnitVectors(up, tmp.normalize()); }
        // the cast: his ring opens over him with her last word in it; casting it makes the dome
        if (c > 4.6 && c < 6.0 && !shielded) {
          if (!shieldRing.visible) { fillShieldRing(); shieldRing.visible = true; sparkFx.burst(zH, 12, 1.2, HOLO.made); }
          shieldRing.position.lerpVectors(zH, miraAt, .5).setY(zH.y + .75); shieldRing.quaternion.copy(o.camera.quaternion);
          action(S.labels.castShield, shield, tmp2.copy(zH).setY(zH.y + .95), 'cast');
        } else { if (shieldRing.visible && c >= 6.0 && !shielded) shieldRing.visible = false;
          // (task P1-Y) the acts the scene implies, on the same button (none needed): hold the shield while the trade plays, reach
          // for her as the Eye lifts her, call her name once it has gone (worlds/first-words-opening.ts ATTACK_ACTS)
          // (never while the Warden speaks: his line's bubble stands where the button would, and waited it out unseen)
          const wardenSays = !!g.barkOf('Warden');
          if (shielded && !traded && !faceZip && tradeStep >= 0 && domeT >= 0 && !wardenSays) action(PA.label, pushBack, tmp2.copy(zH).setY(zH.y + .95), 'push-shield');
          else if (traded && (WP ? WP.reachable() : grabbing && c < 6.9) && reachT < 0 && !wardenSays) action(ATTACK_ACTS.reach.label, reachMira, tmp2.copy(zH).setY(zH.y + .95), 'reach-mira');
          else if (c >= ATTACK_ACTS.call.at && !wardenSays) action(S.labels.callMira, callNow, tmp2.copy(zH).setY(zH.y + .95), 'call-mira');
          else action(null); }
        if (reachT >= 0 && reachT < ATTACK_ACTS.reach.secs) { reachT = Math.min(ATTACK_ACTS.reach.secs, reachT + dt); const k = T.MathUtils.smoothstep(reachT, 0, ATTACK_ACTS.reach.secs); tmp.lerpVectors(reachFrom, reachTo, k); o.teleport(tmp.x, tmp.z, ZIP_FACE); }
        if (holdFlare > 0) holdFlare = Math.max(0, holdFlare - dt * 1.6);
        flares.tick(dt);
        // (task P1-Y2) the push: Zip shoves in and back, the dome swells and settles, its wave breaks outward, the beam above flickers
        if (pushT >= 0) { pushT += dt; const u = Math.min(1, pushT / PA.secs), k = Math.sin(u * Math.PI); tmp.lerpVectors(pushFrom, pushTo, k); pushMoved = Math.max(pushMoved, tmp.distanceTo(pushFrom)); o.teleport(tmp.x, tmp.z, ZIP_FACE); if (u >= 1) pushT = -1; }
        dome.scale.setScalar(1 + PA.swell * Math.sin(Math.min(1, holdFlare) * Math.PI * .5) * holdFlare);
        if (waveT >= 0) { waveT += dt; const u = Math.min(1, waveT / PA.wave.secs); wave.visible = dome.visible; wave.position.copy(dome.position); wave.scale.setScalar(1 + (PA.wave.r / 1.05 - 1) * (1 - (1 - u) * (1 - u))); waveMat.opacity = .55 * (1 - u); if (beam.visible) beamMat.opacity = .9 * (1 - u) + .2; if (u >= 1) { waveT = -1; wave.visible = false; } }
        if (c0 < 4.6 && c >= 4.6 && !shielded) story.bark('mira_cry', 'shield', 1.4);
        if (dash >= 0) {
          dash += dt;
          if (shieldRing.visible && domeT < 0) { const k = Math.min(1, dash / .3); shieldRing.position.lerpVectors(ringFrom, tmp3.copy(miraAt).setY(miraAt.y + 1.15), k * k); shieldRing.scale.setScalar(1 + k * .8); shieldRing.quaternion.copy(o.camera.quaternion); }
          if (dash < .3) { tmp.lerpVectors(dashFrom, dashTo, dash / .3); o.teleport(tmp.x, tmp.z, ZIP_FACE); }
          else if (domeT < 0 && kb < 0) {
            // the dome: his nanites stream from him over her and build it from his side
            domeT = 0; dome.position.copy(miraAt); dome.visible = true; zipFeels('determined'); sfx.chime(); sfx.whoosh();
            // the word bursts into the dome at its crown
            if (shieldRing.visible) { sparkFx.burst(shieldRing.position, 30, 2.2, HOLO.made); shieldRing.visible = false; shieldRing.scale.setScalar(1); }
            domeFrom.copy(dashTo).sub(miraAt).setY(.4).normalize().multiplyScalar(1.05);
            const zc = miraCast ? () => tmp2.copy(miraAt).setY(miraAt.y + 1.2) : () => tmp2.copy(o.zip()).setY(o.zip().y + 1.1);
            for (const [lx, ly, lz] of [[domeFrom.x, .4, domeFrom.z], [0, 1.05, 0], [-domeFrom.z, .5, domeFrom.x], [domeFrom.z, .5, -domeFrom.x]]) domeFx.stream(zc, domeAt(lx, ly, lz), 40, .55, { spread: .06, curl: .35, stagger: .25 });
          }
        }
        if (domeT >= 0) {
          domeT += dt; const ss = (a: number, b: number) => T.MathUtils.smoothstep(domeT, a, b);
          domeSkin.grow(domeFrom, domeT < .6 ? ss(0, .6) * 2.3 : -1);
          domeSkin.tick(t, 1); domeMat.emissiveIntensity = 1 + .6 * Math.sin(t * 9) * (domeT > 1.1 ? 1 : .3) + 1.6 * holdFlare;
          if (domeT > .7 && domeT < 1.9 && !traded) shake = Math.max(shake, .03 + .05 * ss(1.1, 1.8));
          // (P1-S) the shield HOLDS: the beam breaks on it, and the trade plays out under it (ATTACK_TRADE)
          if (domeT >= .6 && tradeStep < 0 && !traded) { tradeStep = 0; tradeWait = STEPS[0].wait; }
          tickTrade(dt);
          // As the voices are returned, let the shield recede so we see her walk.
          if (traded && (WP || c > 8.3)) { shieldRelease += dt; const k = Math.min(1, shieldRelease / TR.fade); domeMat.opacity = .62 * (1 - k); if (k >= 1) { dome.visible = false; domeT = -1; domeMat.opacity = .62; } }
        }
        if (kb >= 0) {
          kb += dt; const k = T.MathUtils.smoothstep(kb, 0, .45);
          tmp.lerpVectors(dashTo, dashFrom.clone().addScaledVector(dashFrom.clone().sub(miraAt).setY(0).normalize(), .6), k); o.teleport(tmp.x, tmp.z, ZIP_FACE);
          if (kb > .45) { kb = -1; dash = -1; }
        }
        domeFx.tick(dt); voiceFx.view(innerHeight * Math.min(2, devicePixelRatio), (o.camera as T.PerspectiveCamera).fov); voiceFx.tick(dt);
        // the square's colour goes with its voices, and comes back with them
        { const D = TR.drain, rate = drainTo > drainK ? 1 / D.secs : 1 / D.back; drainK = drainTo > drainK ? Math.min(drainTo, drainK + dt * rate) : Math.max(drainTo, drainK - dt * rate);
          // (released once when the colour is back, not every frame: an hour pinned from the address, `&mood=dusk`, stays)
          if (drainK > .004) { o.moodForce?.('drained', T.MathUtils.smoothstep(drainK, 0, 1)); drainHeld = true; } else if (drainHeld) { o.moodForce?.(null); drainHeld = false; } }
        // sound and the town's reaction
        if (c0 < .4 && c >= .4) { sfx.rumble(.6); const l = life(); if (l) l.alarm = ship.position; o.music?.cue?.('warden-ship'); }
        if (c0 < 1.1 && c >= 1.1) story.bark('alarm', 'start', 2);
        if (c0 < 1.9 && c >= 1.9) { bells?.nudge(.9); skiff.gust(1); shake = Math.max(shake, .18); sfx.rumble(.8); }
        if (c0 < 2.6 && c >= 2.6) { sfx.hum(2); shake = Math.max(shake, .12); voiced(story.bark('warden', 'start', 2.4, 'warden')); }
        if (c0 < 4.5 && c >= 4.5) { sfx.whoosh(); sfx.rumble(.7); }
        if (c0 < 5.0 && c >= 5.0 && !traded) story.bark('mira_cry', 'start', 1.6);   // (P1-S: she chose to go: no scream)
        if (c0 < 6.7 && c >= 6.7) { voiced(story.bark('warden', 'take', 1.9, 'warden'), 0); voiceMoment.play(ZIP_AWAKE.start, 0, undefined, true); }   // the lit coil goes dark: the attack is a theft
        if (c0 < 7.4 && c >= 7.4) { sparkFrom.copy(zH); spark.visible = true; sfx.zap(); sfx.static(); sfx.rumble(1); shake = .55; bells?.nudge(1.3); skiff.gust(1.6); sparkFx.burst(zH, 26, 2.2, HOLO.made); }
        if (c > 7.4 && c < 9.4) { const k = (c - 7.4) / 2; spark.position.lerpVectors(sparkFrom, SPARK_AT, k); spark.position.y = T.MathUtils.lerp(1.2, .6, k) + Math.sin(k * Math.PI) * 4; }
        if (c0 < 9.4 && c >= 9.4) bells?.nudge(.8);   // the spark lands in the bell garden: every bell rings
        if (c0 < 7.37 && c >= 7.37) voiced(story.bark('warden', 'leave', 1.6, 'warden'));   // (P1-S: "Hush." is the bolt: said as it strikes)
        // (task WC1) then, to the one who has just lost his voice: he is right, and Zip cannot answer
        if (cityLevel && c0 < CASE.either.at && c >= CASE.either.at) voiced(story.bark('warden', 'either', CASE.either.sec, 'warden'));
        if (c0 < 8.5 && c >= 8.5) spire.surge();
        // His first thought after the theft is silent. Give their unfinished trip a beat.
        if (c >= 9.6 && t >= cutHold && story.thinkOnce('promise')) voiced(2.8);
        shake *= Math.exp(-dt * 2.6);
        // the shots
        const mid = tmp.set((z.x + miraAt.x) / 2, 0, (z.z + miraAt.z) / 2);
        const sky = tmp3;
        const ground = tmp2.set(mid.x, 1.3, mid.z);
        const ps = WP?.shot(c);   // (W1) the ring's shots while it plays
        if (ps) frame(ps.base, ps.offs, ps.look, ps.id, ps.rate, ps.minD);
        else if (c < 2.4) frame(mid, [[-4.5, 1.3, 5.5], [-3, 1.5, 4.2], [-6, 1.3, 2.2]], sky.lerpVectors(miraAt, ship.position, .5).setY(1.6 + (ship.position.y - 1.6) * .4), 1, 1.2, 4.5, ground);   // 1: wide, the town looks up
        else if (c < 4.5) frame(mid, [[-.6, .45, 3.9], [1.2, .5, 3.9], [-2.6, .5, 3.2]], sky.copy(ship.position).lerp(miraAt, .2), 2, 2.5, 3.6, ground);                                    // 2: low, under the ship
        else if (caseShot && !faceZip && courtWarden && caseT < CASE.shot.low.secs) frame(miraAt, CASE.shot.low.offs, sky.copy(ship.position).setY(ship.position.y + CASE.shot.low.up), 20, 1.2, 3.6, ground.copy(ship.position).setY(ship.position.y + 1.8));   // (task SC1) low, behind the crowd, looking up at him
        else if (caseShot && !faceZip) frame(miraAt, CASE.shot.offs, caseLook, 19, 1.4, 3.6, caseSubj.copy(caseLook));   // (task WC1) the square, as he asks it
        else if (faceZip && mira) {
          // Stay on the court side of the rail, close enough to read the turn and her open palm.
          const m = mira.position, between = sky.copy(m).lerp(z, .21).setY(m.y + 1.32);
          frame(m, [[-.72, 1.44, 2.28], [1.22, 1.45, 2.12]], between, 18, 5, 1.8);
        }
        else if (c < ATTACK_GRAB.until && grabbing) frame(miraAt, grabOffs, grabLook.copy(grabLook0).lerp(mira ? tmp3.copy(mira.position).setY(mira.position.y + .5) : grabLook0, ATTACK_GRAB.follow), 7, 3, 3.6, grabSubj);                                                       // 3b: the grab, from out over the sea, up the beam: Mira rises into the ship
        else if (c < 7.0) frame(mid, [[-2.6, 1.5, 2.8], [-4.2, 1.4, 1.2], [.5, 1.2, 4.6]], sky.copy(mira?.position ?? miraAt).setY((mira?.position.y ?? 0) + 1.1), 3, 3, 3.6, ground);       // 3: over Zip's shoulder, Mira cries for the shield
        else if (c < 8.3) frame(z, [[.7, 1.35, 2.7], [-1.4, 1.35, 2.4], [2.3, 1.3, -.4]], zH, 4, 5, 2.4);                                                                                  // 4: close on Zip
        else if (c < 11.2) frame(z, [[.6, 2.1, -6.2], [-1.4, 2.1, -5.8], [1.8, 1.8, -4.4], [1.6, .7, -1.7]], sky.lerpVectors(zH, SPIRE_MID, .05).lerp(ship.position, .15), 5, 1.6, 3, zH);   // 5: wide, behind Zip: the ship climbs away over the town and off toward the Warden's engine on the horizon (the look leans up after it: level, it left over the top of the frame; Lp/exittry.mjs)
        else frame(z, [[2.1, 1.25, -1.5], [2.4, 1.3, .4], [-.4, 1.3, 2.6]], zH, 6, 4, 2.3);                                                                                                // 6: Zip, alone (he tries to shout next, in the player's hands)
        if (shot) shot.shake = shake;
        // what a shot is about stays clear of speech (kit/overlay.ts keepClear; blind runs 40-41): Mira as she cries out and
        // is taken (the Warden's lingering line sat over her), the ship as it climbs away (his "Want her back?" hid it)
        // (her own cry stays over her head; the Warden's line steps off his ship: its tail still points at it)
        if (c >= 4.45 && c < ATTACK_GRAB.until) g.keepClear('attack-subject', keepMira, 'Mira'); else g.keepClear('attack-subject', c >= 8.3 && c < 11.2 ? keepShip : null);
        if (c >= 11.6 && t >= cutHold) { cut = -1; endAttack(); }
        return;
      }
      // Tavi: released from behind the cloth, then glad to see Zip (whatever beat Loom Isle is shown in)
      if (tavi.visible) {
        if (taviFree >= 0 && taviFree < 1) { taviFree = Math.min(1, taviFree + dt / 1.2); cloth.position.y = LOOM_AT.y + .95 - taviFree * 1.2; (cloth.material as T.MeshLambertMaterial).opacity = .92 * (1 - taviFree); tavi.position.z = LOOM_AT.z - .75 + taviFree * 1.9; if (taviFree >= 1) cloth.visible = false; }
        if (taviP) {
          const walking = taviFree >= 0 && taviFree < 1; taviP.setBase(walking ? 'Stroll' : g.cardOpen ? 'Talk' : 'Idle');
          if (taviFree >= 1 && Math.hypot(z.x - tavi.position.x, z.z - tavi.position.z) < 6) taviP.lookAt(tmp.copy(z).setY(z.y + 1.3)); else taviP.lookAt(null);
          taviP.update(dt, walking ? 1.6 : 0, false);
        } else taviHead.position.y = 1.2 + Math.sin(t * 2) * .02;
      }
      if (beat === 'isle') { o.camera.getWorldDirection(aimV); const fy = o.zipYaw?.(), a = isle.tick(dt, z, aimV, fy === undefined ? null : { dir: { x: -Math.sin(fy), z: -Math.cos(fy) }, eye: o.camera.position }); if (!g.cardOpen && a) action(a.label, a.use, undefined, a.action); else action(null); return; }
      if (beat === 'to-loom') { isle.tick(dt, z, null); if (!g.cardOpen && Math.hypot(z.x - MOOR.x, z.z - MOOR.z) < 2.2) action(stop2.label('board'), board, over(MOOR, 1.2)); else action(null); return; }
      if (beat === 'to-chime') {
        // (rung 4: the Warden's word is pinned on his ring; the skiff goes once the engine's words have pushed it out)
        const knotted = knotSt.state.phase !== 'awake';
        if (knot.active) action(null);
        else if (!g.cardOpen && Math.hypot(z.x - MOOR2.x, z.z - MOOR2.z) < 2.6) { if (knotted) action(KNOT_STATION.action, openKnot, over(MOOR2, 1.2)); else action(stop3.label('board3'), board3, over(MOOR2, 1.2)); } else action(null); return; }
      if (beat.startsWith('chime')) {
        if (ending >= 0) warmReady = true;   // (the warm sky opens once the demo's end has played)
        if (beat === 'chime' && !orielCalled && oriel && !g.cardOpen && Math.hypot(z.x - CHIME_AT.x, z.z - CHIME_AT.z) < 10) { orielCalled = true; stop3.bark('bard'); }
        if (lockRing.active || bardRing.active || knot3.active) action(null);
        else if ((beat === 'chime' || beat === 'chime-puzzle') && !g.cardOpen && !chime.active && Math.hypot(z.x - CHIME_AT.x, z.z - CHIME_AT.z) < CHIME_STATION.place.r) action(CHIME_CONSOLE ? CHIME_STATION.action : CHIME_LOCK_STATION.action, talkChime, over(CHIME_AT, 1.6));
        else if (beat === 'chime-done' && warmReady && ending < 0 && !flight.active && !g.cardOpen && Math.hypot(z.x - WARM_AT.x, z.z - WARM_AT.z) < 2.4) action(WARM_SKY.board, flyWarm, over(WARM_MOOR, 1.2));
        else action(null);
        return;
      }
      if (beat.startsWith('loom')) {
        if (beat === 'loom' && !taviCalled && !g.cardOpen && Math.hypot(z.x - LOOM_AT.x, z.z - LOOM_AT.z) < 9) { taviCalled = true; stop2.bark('tavi'); }
        // (once the loom has cut, what is left is Zip's own call: his engine, on the ring)
        const ringNext = loomSt.state.phase === 'done' && !!loomSt.engine.spec.objectives?.free && loomRingSt.state.phase !== 'awake' && !loomSt.engine.spec.actions.weave;
        const [label, use] = ringNext ? [LOOM_RING_STATION.action, openLoomRing] : [LOOM_STATION.action, talkLoom];
        if (loomRing.active) action(null);
        else if (beat === 'loom' && !g.cardOpen && !loom.active && Math.hypot(z.x - LOOM_AT.x, z.z - LOOM_AT.z) < LOOM_STATION.place.r) action(label, use, over(LOOM_AT, 1.2));
        else if (beat === 'loom-puzzle' && !g.cardOpen && !loom.active && Math.hypot(z.x - LOOM_AT.x, z.z - LOOM_AT.z) < LOOM_STATION.place.r) action(label, use);
        else action(null);
        return;
      }
      if (catchT >= 0) { action(null); g.prompt('absorb', null); return; }   // the catch is a film: nothing on offer in it
      if (skiff.active) { shown = '#'; return; }
      if (g.cardOpen) { action(null); return; }
      const near = (p: T.Vector3, r: number) => Math.hypot(z.x - p.x, z.z - p.z) < r;
      // the morning: a word he carries is said at its place (SAY_SPOTS), when he is there; else the words on the wind
      const sp = beat === 'meet' && morning.enabled && !morningDone && !made.flying && hangT < 0 ? sayNext() : null;
      if (!splashed && beat === 'meet' && morning.enabled && (said.size || delivered) && near(miraAt, PETAL_SPLASH.near) && morningFolk.has(PETAL_SPLASH.kid)) petalSplash();
      if (sp && near(standAt(sp, tmp3), sp.r)) { action(S.labels.sayWord.replace('{word}', sp.word), sayFns.get(sp.word), sp.at === 'hook' ? skiff.at(bracket) : over(sp.anchor ? tmp3.set(...sp.anchor) : spotAt(sp, tmp3), .6), 'say.' + sp.word); g.prompt('absorb', null); }
      else if (beat === 'meet' && sentenceReady && !miraEngine.active) {
        // her game is offered with her unfinished sentence over her ("Skiff, fly to…"), never under another line of hers
        // (run 46: the button came up under "…has never once blinked.", a sentence already finished)
        const nearStone = near(PILOT_STONE, 2.8), says = g.barkOf('Mira'), hers = !says || says.includes(miraOpenText);
        if (nearStone && !says) story.bark('sentence', 'open', 60);
        if (nearStone && hers) action(S.labels.finishIt, openMira, over(PILOT_STONE, .5), 'open.mira-sentence'); else action(null);
        if (!nearStone && says.endsWith(miraOpenText) && says.length <= miraOpenText.length + 6) g.quiet('Mira');   // (her held line goes when he walks off)
      }
      else if (beat === 'meet' && morning.enabled && !morningDone) {
        // the morning's words: a word in reach is the one thing on offer; the first in sight wears a "Tap" until one is caught
        const a = morning.action(z); if (a) action(a.label, a.use, a.at, a.action); else action(null);
        if ((gatherT -= dt) <= 0) { gatherT = .8; morningGoal(); }
        const w = !zipGot && !delivered && !morning.flying && !a ? morning.nearest(z, sayLeft()) : null;
        if (w && Math.hypot(w.x - z.x, w.z - z.z) < 14) { promptAt.copy(w).setY(w.y + 1.2); g.prompt('absorb', () => promptAt, 'Tap'); } else g.prompt('absorb', null);
      }
      else if (beat === 'skiff' && ECHO) {
        // words first (a word in reach wins, picked by aim among the words: kit/target.ts via echo),
        // then the engine at the pilot stone. Letting aim choose between a word and the engine
        // hid the plaque's word from a newcomer (AI play-test, 4 Oct): collect first, then speak.
        const a = echo.action(z);
        // ...but the engine never waits on an optional word (run 47: "Absorb “sink”" held the one button and the
        // engine's came only once it was taken): once the skiff's words are in hand, at the stone the engine has the
        // button and a word still in reach keeps a "Tap" on itself in the world (a tap on the word takes it)
        const engineNow = near(PILOT_STONE, ECHO_SKIFF_STATION.place.r) && !needed().length;
        if (engineNow) action(ECHO_SKIFF_STATION.action, openEngine, over(PILOT_STONE, .5));
        else if (a) action(a.label, a.use, a.at, a.action, a.snug);
        else if (near(PILOT_STONE, ECHO_SKIFF_STATION.place.r)) action(ECHO_SKIFF_STATION.action, openEngine, over(PILOT_STONE, .5));
        else action(null);
        if ((gatherT -= dt) <= 0) { gatherT = .8; gatherGoal(); }
        // the tutorial is the world: the first word in sight wears a pulsing "Tap" until Zip takes one
        // (and the button steps aside from the word and its "Tap": both on screen, neither hiding the other)
        g.avoidAct(engineNow && a ? () => [a.at, promptAt] : null);
        if (engineNow && a && !echo.flying) { const w = a.at; g.prompt('absorb', () => promptAt.copy(w).setY(w.y + .6), 'Tap'); }
        else if (!echo.carried.length && !echo.flying && !a) {   // (not on top of the one-button offer: one prompt at a time)
          const w = echo.nearest(z); const d = w ? Math.hypot(w.x - z.x, w.z - z.z) : 99;
          if (w && d < 13) { story.thinkOnce('words-seen'); promptAt.copy(w).setY(w.y + .6); g.prompt('absorb', () => promptAt, 'Tap'); } else g.prompt('absorb', null);
        } else g.prompt('absorb', null);
      }
      else if (beat === 'spark' && shoutPending) action(S.labels.callMira, shout, promptAt.set(z.x, z.y + 2.05, z.z), 'shout');
      else if (beat === 'skiff' && near(PILOT_STONE, SKIFF_ST.place.r)) action(SKIFF_ST.action, speakSkiff, over(PILOT_STONE, .5));
      // the engine is open and a word has come on the wind: it is the one thing on offer (the button, or tap the word)
      else if (beat === 'puzzle' && ECHO && engine.active) { const a = echo.action(z); if (a) action(a.label, a.use, a.at, a.action, a.snug); else action(null); }
      else action(null);
    },
  };
}
export type Story = ReturnType<typeof buildStory>;
