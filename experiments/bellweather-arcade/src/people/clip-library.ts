import type * as T from 'three';
import { loadBakedClips } from '../zip-rig';

// The shared clip library beyond the first file (task AN1; tools/bake-ual.js, tools/bonemaps/ual1.json). The game
// loads `zip-ual-clips.json` (locomotion and everyday) at the start; the acting clips (kneel and fix, crouch, sit down
// and up, the spell, a flinch, a push, a held torch) come from `ual-acting.json` the first time a body asks for one;
// `ual-other.json` (combat, pistol, swimming) is only for the clip stage. All are baked on the same 17-bone skeleton.

// (task AN2) Meshy's acting clips, baked from our own rigged Mira (tools/bonemaps/meshy-mixamo.json), in four files loaded
// only where they are used (useClipFiles): talking and greeting, sitting, feeling in the body; `meshyOther` for the stage.
export const CLIP_FILES = { core: '/characters/zip-ual-clips.json', acting: '/characters/ual-acting.json', other: '/characters/ual-other.json',
  talk: '/characters/meshy-talk.json', sit: '/characters/meshy-sit.json', feel: '/characters/meshy-feel.json', meshyOther: '/characters/meshy-other.json',
  meshyLife: '/characters/meshy-life.json',   // (supervisor, 20 Dec) ten more of everyday life, for the stage until placed
  // (task AN3) recorded performers (the CMU library, tools/bonemaps/cmu.json): the crowd's idles, waiting, laughing and
  // cheering; the talking pairs; the story's moments (a wave, planting, a lean); Zip's candidates and the rest for the stage
  cmuCrowd: '/characters/cmu-crowd.json', cmuTalk: '/characters/cmu-talk.json', cmuStory: '/characters/cmu-story.json', cmuOther: '/characters/cmu-other.json',
  // (task AN5) Mixamo's acting for the story (tools/bonemaps/mixamo-story.json: the court's fear when the Warden comes, Mira's
  // choice, everyday gestures) and Quaternius's second library's everyday clips (ual2.json: the gardener, the rail)
  mixamoStory: '/characters/mixamo-story.json', ual2Life: '/characters/ual2-life.json',
  // (task MV3) a body motion made from a written description (Meshy text-to-motion; tools/bonemaps/meshy-motion.json), only with `mine=meshy`
  meshyStory: '/characters/meshy-story.json',   // (task ZM1)
  // (task ZM1) Zip v5's own four (tools/bonemaps/zip-v5.json, authoring/characters/zip-v5/clips_v5.py): loaded with him, the default body since 23 Dec
  zipIdle: '/characters/zip-idle-clips.json',   // (task ZM1, for IM1) when nobody asks anything of him: IdleNod, IdleHands, IdleStatue, IdleSit, IdleSitLoop, IdleSitUp (authoring/characters/zip-v5/idle_clips.py)
  zipLeap: '/characters/zip-leap-clips.json',   // (task ZM1, for JG1) in the air: LeapUp, LeapGlide (and L, R), LeapFall, LeapLand, LeapLandRun (authoring/characters/zip-v5/leap_clips.py)
  zipRide: '/characters/zip-ride-clips.json',   // (task ZM1, LW1-R19) on a board: SurfRide, SurfToes, SurfHeels, SurfTuck, SurfJoy, each + L or R for the side ahead (authoring/characters/zip-v5/ride_clips.py)
  zipV5: '/characters/zip-v5-clips.json' } as const;   // (task ZM1)
export type ClipFile = keyof typeof CLIP_FILES;
/** which file each acting clip is in (so a body knows whether to wait for it) */
export const ACTING_CLIPS = ['CrouchIdle', 'CrouchWalk', 'KneelFix', 'HitChest', 'HitHead', 'Push', 'SitDown', 'SitUp', 'SpellEnter', 'SpellIdle', 'SpellCast', 'SpellExit', 'TorchIdle', 'Driving', 'Death'];

const loaded = new Map<string, Promise<T.AnimationClip[]>>();
/** one of the extra files, fetched once and shared */
export function clipFile(which: ClipFile): Promise<T.AnimationClip[]> {
  let p = loaded.get(which);
  if (!p) { p = loadBakedClips(CLIP_FILES[which]).catch(e => { console.warn('[clips] unavailable', which, e); return []; }); loaded.set(which, p); }
  return p;
}
/** the acting clips by name, once loaded (null until then; starts the load) */
let acting: Map<string, T.AnimationClip> | null = null, asked = false;
export function actingClip(name: string): T.AnimationClip | null | undefined {
  if (!acting) { if (!asked) { asked = true; clipFile('acting').then(list => { acting = new Map(list.map(c => [c.name, c])); }); } return null; }
  return acting.get(name);
}
/** start the acting file's load early (a scene that will act) */
export function preloadActing() { actingClip(''); }

/** any clip by name from the files loaded so far (core and acting are asked for on the first call; `other` only once
 *  something has loaded it with clipFile('other')); null until its file is in */
const byName = new Map<string, T.AnimationClip>(); let askedAll = false;
export function findClip(name: string): T.AnimationClip | null {
  if (!askedAll) { askedAll = true; for (const w of ['core', 'acting'] as const) clipFile(w).then(list => { for (const c of list) if (!byName.has(c.name)) byName.set(c.name, c); }); }
  return byName.get(name) ?? null;
}
/** (task AN2) load these files once and let findClip find their clips (a scene that will act on them asks early) */
export function useClipFiles(...which: ClipFile[]): Promise<void> {
  findClip('');
  return Promise.all(which.map(w => clipFile(w).then(list => { for (const c of list) if (!byName.has(c.name)) byName.set(c.name, c); }))).then(() => {});
}
/** (the stage) every file, all clips by name */
export async function allClips(): Promise<T.AnimationClip[]> {
  findClip('');
  const lists = await Promise.all((Object.keys(CLIP_FILES) as ClipFile[]).map(w => clipFile(w)));
  for (const list of lists) for (const c of list) if (!byName.has(c.name)) byName.set(c.name, c);
  return lists.flat();
}
