# Task AN1 notes: the motion library widened, and the engine layers that make it read as alive

Brief: `docs/briefs/task-AN1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.

## Read
- Brief; ENVIRONMENT 20 Dec block; ANIMATION-FRONTIER-RESEARCH (all); DIRECTING; bake-ual.js, zip-rig.ts (JOINTS,
  useClips, loadBakedClips), zip-v3.ts, zip-motion.ts, people/**, townsfolk-rig.ts, court-scene.ts; PM1, ZC4, WD1 notes.

## Part 1: one baker (done)
- `tools/bake-ual.js` is now general and runs in Node (no page, no browser): `node tools/bake-ual.js <map>`.
  A map (`tools/bonemaps/*.json`) names the source (GLB; FBX and BVH by three's loaders), the target (a joints file:
  `target-17.json`, the shared clip skeleton = the code-built Zip's JOINTS; or a GLB whose bones keep their rest
  turns: the Warden), the bone map, direction children, upright bones, and the outputs (which clips into which file).
- Regression: the new baker re-bakes the 15 clips of `zip-ual-clips.json` **identically** (max difference 0 over
  51,408 values), so that file is left untouched (374,204 B).
- Maps: `ual1.json` (all 43 UAL1 clips -> three files), `ual1-warden.json` (upper body onto `warden.glb`: Spine1-3,
  Neck, Head, Shoulder/UpperArm/ForeArm/Hand; no hips track, hem left to his springs), `mixamo.json` (ready for Mixamo;
  proved on the only Mixamo-rigged FBX on disk, a one-frame T pose: arms baked out as UAL's T pose, same hand-to-trunk
  0.713. Caveat: its hips came out 0.18 low: check the hips' scale on the first real Mixamo clip).
- Files and sizes: before, one file of 15 clips, 374,204 B. After: `zip-ual-clips.json` 374,204 B (15, unchanged;
  locomotion and everyday), `ual-acting.json` 378,792 B (15: CrouchIdle, CrouchWalk, KneelFix, HitChest, HitHead, Push,
  SitDown, SitUp, SpellEnter, SpellIdle, SpellCast, SpellExit, TorchIdle, Driving, Death), `ual-other.json` 249,327 B
  (13, not loaded by the level: TPose, Pistol x6, Punch x2, Sword x2, Swim x2), `warden-clips.json` 175,267 B (10).
  All 43 together would be 1,002 KB, so they are split: the level loads at most core + acting (753 KB).
- The baker prints two numbers per clip (ankle below its rest height; nearest hand to the trunk line). Only Swim
  (expected) and KneelFix/Death (the body goes to the floor) drop the ankle past 5 cm; no hand comes within 0.2 m.
- `tools/probes/an1-src.mjs <file>` lists a source's bones and clips.

## Part 1 follow-up (done)
- `zip-rig.ts loadBakedClips` reads `frames`, works without a hips track, and names the hips track from `meta.hipsBone`.
- LICENSES README: the UAL row names the four clip files.

## Layers built (part 3, written before part 2's watching so the stage plays through the real paths)
- `src/kit/motion-layers.ts` (game-agnostic): `createDeadBlend` (Holden-style: the old pose carried on by its decaying
  spin, then eased to the new one; applied after the mixer and pose-hold keep), `createLifeLayer` (additive clips made
  by `makeClipAdditive`: breath, a weight shift as a smoothed square wave with counter-turns, and a stance made
  additive against rest), `reachTwoBone`, `createFootLock` (feet held where they are down, re-planted with a small
  step when they drift past 16 cm; let go at once on a jump of more than 3x that), `createGaze` (eyes jump first with a
  saccade, head follows with latency, chest a little past 0.35 rad; own glances; blink over 0.5 rad).
- `src/people/clip-library.ts`: the clip files loaded once, `findClip(name)` (core + acting), `allClips()` (all three).
- `src/people/body-motion.ts`: one base clip or one act (dead-blended), LoopOnce with hold / then, lazy actions from
  the library, life layer, foot lock, gaze. Used by `real-people.ts` (Mira, the old man) and `townsfolk-rig.ts`
  (each townsperson's breath, shift and stance drawn from `TOWNSFOLK_LIFE` by seed).
- Zip: `zip-motion.ts` got the dead blend (gestures and acts), the life layer, the foot lock when standing, and the
  gaze (eyes drive his idle glances; the head follows). `zip-v3.ts`: `ZIP_V3_LIFE` (a rest with soft elbows, forearms
  forward and turned in, hands easy in front of the hips), `ZIP_V3_GAZE`, `ZIP_V3_REACT` (flinch = HitChest on
  `voice(true)`, start = HitHead at 75 % on the first `express('delight')`), `v3.act(name, opts)`, `v3.react(name)`.
- People and townsfolk expose `play(name, opts)` and `acting`; real people map motions to clips by
  `PEOPLE_CLIP_MOTIONS` (empty until watched).

## Part 2: the stage (done, watched on the RTX 3060, High, 844x390, muted)
- `src/stage-clips.ts`, started from `court-scene.ts` when the URL has `stage=clips` (no main.ts change). Mira, Zip, the
  old man in a row at the court's south side; `window.__vlStage.play(name)`, `.pose(name, u)`, `.stand()`,
  `.react(flinch|start|dome)`; `stageView=rad` swings the lens, `stageWho=warden` stands the Warden alone.
- Probes: `tools/probes/an1-stage.mjs` (4 moments per clip, GPU + rAF time, `--video`), `an1-sheet.py` (contact
  sheets), `an1-frames.py` (frames out of a recording with OpenCV, which is on disk).
- Pictures: `quality/an1/stage/sheet-01..08.jpg` (front, all 43), `quality/an1/side/sheet-01..02.jpg` (3/4 view, 12),
  `quality/an1/warden/sheet-01..02.jpg` (10). Every sheet looked at.
- Fixed while watching: an act played on a clip the body already stands on (Idle, Jog, Talk) reweighted or stopped the
  standing action, so Zip stood in rest pose for Idle/Jog/Dance; now every act plays on its own copy of the clip
  (zip-motion.ts, people/body-motion.ts). From the front Zip's arms looked to lag the people's; the 3/4 view shows his
  spell and reach arms go forward fully (foreshortening), so the A-pose turn was left alone.
- Verdict per clip (Zip / Mira / old man): clean on all three: Idle, Talk, Interact, Walk, Stroll, Jog, Sprint,
  JumpStart/Loop/Land, PickUp, CrouchIdle, CrouchWalk, KneelFix, HitChest, Push, SitDown, SitIdle, SitTalk, SitUp,
  SpellEnter/Idle/Cast/Exit, TorchIdle, Driving, Dance, TPose, Pistol x6, Punch x2, Sword x2 (39). Faint: HitHead
  (head only, barely reads). Broken on the clothed people: Roll (Mira's skirt panels and the robe fly apart), KneelFix
  and SitDown at full depth push Mira's skirt panels out flat like boards (her cloth bones follow the thighs). Under the
  floor: Death (lies through the paving a little), SwimFwd/SwimIdle (expected; hips at swim height).
- Warden (upper body, his raw model): clean 7 of 10: Talk, Interact, SpellEnter, SpellIdle, SpellCast, SpellExit,
  PickUp. Off: Idle (one hand sticks out palm-up from the hip), HitChest (same hand), Push (the spine folds forward,
  shoulders wide: broken). His left arm stays inside the robe in every clip, so only one hand ever acts.

## Part 4: used where the level acts (done)
- The old man (court, `first-words-court-acting.ts` `clips` + `clipPose`, driven in `court-scene.ts`): KneelFix at
  0.62 pace (down, the work, up as he straightens at 8.4 s), his authored turns laid at 0.4 over it. Seen in the
  morning recording (`quality/an1/video/morning-glass-sheet.jpg`): he stands, kneels at the lilies, works.
- Mira's dome (`PEOPLE_CLIP_MOTIONS.dome`): SpellEnter -> SpellIdle loop, the dome's palms laid at 0.5. Seen on the
  stage recording (arm up, held); not yet seen in the run itself.
- Zip: flinch = HitChest at 0.55 pace on `voice(true)` (the drain), start = HitHead at 75 % on the first
  `express('delight')`; idle glances by the gaze (eyes first); a rest with soft elbows and hands in front of the hips.
  Reactions fire on the stage; the run's drain was not reached in my recordings (scene b of sc1shot is the old flow).
- Idles differ: each person's own breath, weight shift, stance (townsfolk by seed: `TOWNSFOLK_LIFE`) and clip pace
  (0.86-1.14).
- Sitting: tried on friendB (moved onto the ribbon bench, SitDown -> SitIdle -> SitUp every third turn); it broke SN1's
  composed close shot (friendB in front of friendA) and the sit gating missed its turn, so it is reverted. Sitting is
  ready in data (`clips` with `every`/`on`) but placed nowhere yet.

## Part 5: seen
- Recordings: `quality/an1/video/an1-stage-844x390.webm` (stage, true speed: reactions, dome, 11 clips),
  `quality/an1/video/sc1-a-844x390.webm` (the morning). Stills: `quality/an1/morning/*.png`, sheets above.
- Frame time (nvidia-smi before: 293 MiB, 0 %): stage, three people standing, GPU median 12.1-16.0 ms (p90 21-23),
  rAF with simulate+render median 7 ms. Morning (sc1shot a): wide 12.5-13.6 ms GPU median, close 8.0-10.4 ms. No
  before-numbers on the same script were taken, so no claim of change.

## Next
- Mira's cloth: limit the skirt bones' follow of the thighs in deep bends (people/rigs/mira.ts) before KneelFix/Sit on her.
- Place a sitter where the staging allows (a seat with nobody composed in front of it).
- The Warden's left arm and his Idle/Push (map's clavicle/upperarm reference, or leave those clips out).

## Changes for files that are not mine
- `src/warden-figure.ts`: nothing uses `public/characters/warden-clips.json` yet. To use it: load with
  `loadBakedClips('/characters/warden-clips.json')` (zip-rig.ts), make a mixer on the loaded `gltf.scene`, play
  Talk/SpellEnter/SpellIdle/SpellCast; avoid Idle, HitChest and Push (see above).
- `src/main.ts`: no change needed (Zip and people find any library clip by name through `people/clip-library.ts`).
