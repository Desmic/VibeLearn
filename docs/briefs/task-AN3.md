# Task AN3: recorded human motion (the CMU library) baked onto our people and placed

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`experiments/bellweather-arcade/TASK-AN1-NOTES.md` and `TASK-AN2-NOTES.md` (the baker `tools/bake-ual.js`, the bone
maps in `tools/bonemaps/`, the 17-bone clip skeleton, the motion layers, the clip stage `?stage=clips`),
`TASK-PM3-NOTES.md` (the crowd, its casting, the clips it plays and the clips it still wants),
`docs/research/FREE-ACTING-FOOTAGE-20261220.md` (which trial was picked for which moment and why),
`docs/PHONE-SESSION-SHOT-LIST.md` (the moments, B1 to B16) and `docs/DIRECTING.md`.

## Why

Desmic, 20 Dec: "if you are struggling with animations ... you can use free animations"; and, with the itch.io pack
behind a bot check: "can you use sites like Mixamo as an alternative". Mixamo needs his sign-in, so the supervisor
fetched 62 trials of the CMU motion-capture database instead: real recorded performers, free for commercial use.
Our library clips so far are game loops; these are people actually waving, shrugging, laughing, waiting, talking
with their hands, sitting with a chin in a hand, getting up off the floor. That is the acting the crowd and the
story's general moments lack.

On disk, git-ignored, read-only: `assets/third-party/cmu-mocap/bvh/<trial>.bvh` (BVH, 120 frames a second, 31 joints,
a T-pose as frame 1, no fingers, no face) and `README.txt` there with every trial's length and description.

## What to build, in order; finish and watch each part before the next

1. **The bone map and the baker.** `tools/bonemaps/cmu.json` for this skeleton onto `target-17.json`; whatever the
   baker needs to take a long trial and cut named pieces out of it (start and end in seconds, per piece, as data in
   the map's outputs), resampled to 30 a second, the T-pose frame dropped, hips height scaled to each of our bodies
   as AN2 did for Meshy's clips. Units and facing differ from the other libraries: get one walk right on the stage
   first (feet on the ground, facing forward, no sliding beyond the capture's own).
2. **Look at every trial once and cut it.** Most trials are 10 to 40 s with one or several usable actions and dead
   time. For each trial: the pieces worth keeping (name, start, end, loops or one-shot, standing or seated or moving),
   or "not for us" with the reason. A table in your notes. Aim for 40 to 60 clean named pieces. Recorded motion has
   small jitters and the performer's own proportions: say where a piece needs a smoothing pass or a hand fixed, and
   do the cheap ones.
3. **Put the best to work** (people: `buildRealPerson`, `people-acting.ts`, `town-people.ts`, `court-scene.ts`,
   `painted-life.ts`, `film/cast.ts`; the wanted list in PM3's notes):
   - the crowd: waiting, laughing, a cheer or clap, standing idles (arms folded, chin in hand, hands behind the
     back), so that no two neighbours stand in the same pose; the talking pairs use the two-person conversation
     trials (18_08 with 19_08; walking, 18_09 with 19_09) so the two answer each other;
   - someone leaning on the court's rail looking out (22_18 or 23_18 if they suit); someone on a stool or the bench
     with a chin in a hand;
   - Mira's greeting wave (B3), ready to be called by the run (the call itself is the supervisor's, in
     `first-words-run.ts`: name the function and leave it);
   - the old man kneeling at his lilies (B2) if a planting trial suits;
   - the film's crowd in boards 3 to 5: looking up, laughing at the child's first word, the cheer and the turning
     away already talking (B14).
   Zip himself is being rebuilt by another worker: bake his candidates (shrug, bow, startle, looking around, run to
   stop, getting up) and show them on the stage on the present Zip, but do not wire them into `src/zip/**`.
4. **Seen.** On the RTX at 844x390, High, muted: the clip stage with every kept piece on one adult and the child (a
   contact sheet and one recording at true speed); the morning court and the film's boards 3 to 5 recorded with the
   new motion in; frame time once in the morning beside PM3's (GPU 8.4 ms). Download added by the new clip files
   (keep it under about 1.5 MB; load them where used, as the other clip files are).

## Rules

- Yours: `tools/bake-ual.js`, `tools/bonemaps/**`, `public/characters/cmu-*.json` (new), `src/people/**`,
  `src/painted-life.ts`, `src/court-scene.ts`, `src/worlds/first-words-court-acting.ts`, `src/film/cast.ts`,
  `src/film/gathering.ts`, `src/stage-clips.ts`, `src/kit/motion-layers.ts`, `tools/asset-budgets.json` (your
  entries), `public/kits/LICENSES/` (a `cmu-mocap.txt` and a row in its README, with the credit line the
  `assets/third-party/cmu-mocap/README.txt` gives), `tools/probes/an3-*`, `TASK-AN3-NOTES.md`, `quality/an3/`.
- **Two other workers are active** in this working copy: ZC5 (`src/zip/**`, `src/zip-rig.ts`, `src/kit/face-rig.ts`,
  `authoring/characters/zip-v4/**`) and OA1 (`src/city/**`, `src/worlds/first-words-city.ts`,
  `first-words-court-kit.ts`, `first-words-court-garden.ts`, `src/kit/lake-wall.ts`, sky and look data,
  `authoring/place/**`, `public/props/place/**`). Do not edit their files. OA1 is rebuilding the court's buildings
  and opening it to the water: people's marks stay, but what stands behind them is changing, so do not rely on a
  wall or a rail being where it was; say in your notes which placements need a rail or a seat. In shared files
  (`src/main.ts`, `src/stage-clips.ts`, `tools/asset-budgets.json`) make small whole edits and re-read the file just
  before each edit. Never leave the tree in a state that does not compile. If `npx tsc --noEmit` shows errors in
  files that are not yours, wait a few minutes and try again.
- Not yours: `src/story.ts`, `src/worlds/first-words-run.ts`, anything under `assets/third-party/` (read only).
- Nothing is downloaded, installed or generated. Blender 5.2 from the command line only, if you need it.
- The film rule holds. No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`,
  start, watch. The game window lock is shared by three workers: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`
  (wait and retry if it exists; never move a lock you did not take; hold it only while a browser or a build of yours
  runs, a few minutes at most), release by `mv` to `_scratch_review/gamelock-done-<time>-an3`. Close every browser
  you opened.
- No git changes. No subagents. Never delete files on this PC. Keep line endings.
- Look at every still and recording: motion is judged moving, at true speed. If a constraint cannot be met, stop and
  report; do not work around it.

## Report

At most 30 lines: the map and what the baker gained; how many pieces kept of how many trials, and the ones that are
the best acting; what plays where in the game now; what Zip's candidates look like; frame time and download; what
still reads as a game loop or a puppet, and which moments still need filming.
