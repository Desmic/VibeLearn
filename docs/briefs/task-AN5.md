# Task AN5: the people act the story (22 Mixamo clips and the second animation library, baked and placed)

21 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md`, `docs/THE-STORY.md` (the Warden's arrival, Mira's choice), then
`experiments/bellweather-arcade/TASK-AN3-NOTES.md` and `TASK-AN4-NOTES.md` (the people, the bake, the clip files, what
is still wanted).

## Why

Desmic, 20 Dec: "if you are struggling with animations ... you can use free animations"; "use sites like Mixamo as
an alternative". On 21 Dec he approved fetching a set of Mixamo clips for the acting the story scenes are missing,
and the free second Quaternius library. The court's people live a morning now (AN4), but when the Warden arrives
nobody is frightened in a way that reads, and Mira's choice has no kneel, no reach, no grief. The story "is told
like a film, by camera, acting, sound and light" (`docs/DIRECTING.md`): this task is the acting.

## What is new for you (all raw files outside git; never add them)

- `assets/third-party/mixamo/story-acting-20261221/` (repo root): 22 FBX files, 30 frames a second, without skin,
  except `Terrified.fbx`, which carries Mixamo's stock character as the reference skeleton. The list, with each
  clip's description, is in `experiments/bellweather-arcade/public/kits/LICENSES/mixamo-story-acting-20261221.txt`.
- `assets/third-party/quaternius/ual2-20261221/unpacked/Universal Animation Library 2[Standard]/Unreal-Godot/
  UAL2_Standard.glb` (43 clips, CC0; note in `public/kits/LICENSES/quaternius-universal-animation-library-2-standard.txt`):
  `Farm_Harvest`, `Farm_PlantSeed`, `Farm_Watering`, `Idle_Rail_Loop`, `Idle_Rail_Call`, `Idle_FoldArms_Loop`,
  `Walk_Carry_Loop`, `LayToIdle`, `Consume`, `OverhandThrow`, `Yes`, `Idle_No_Loop` are the ones worth a look.
- The bake that exists: `tools/bake-ual.js` with `tools/bonemaps/` (`mixamo.json`, `cmu.json`, `target-17.json`),
  which made `public/characters/cmu-*.json`, `ual-*.json` and `meshy-*.json`; the clip files are named in
  `src/people/clip-library.ts`. Blender is installed if an FBX needs converting first.

## What to build, in order; finish and watch each part before the next

1. **Bake.** The 22 Mixamo clips into one new clip file (`public/characters/mixamo-story.json`, loaded only when
   the story needs it, the way `cmu-story` is), and the UAL2 clips worth having into another (`ual2-life.json`).
   Look at every clip on two different people on the clip stage (`?stage=clips`) before going on: feet on the
   ground, hands not through the body or the skirt, no sliding, the head where the clip means it. Say which clips
   you dropped and why. Trim the 20 s `Terrified` to the two or three seconds that read best, plus a loop to hold.
2. **The Warden's arrival.** Each person in the court reacts in their own way and not all on the same frame
   (stagger the starts by up to a second, nearest first): one is `Terrified`, one backs away (`Walk Backwards`, a
   few steps only, never off an edge or through a thing), one turns sharply to look (`Reacting`), one keeps
   glancing round (`Nervously Look Around`), the child runs to a grown-up, a seated person gets up
   (`Sit To Stand`) and stares. They hold a frightened idle while he is there and do not go back to their morning
   until the scene lets them. Whoever the camera favours in that scene (read the film and scene code for its
   lenses) gets the best clip.
3. **Mira's choice.** Use what the scene's staging allows: `Reaching Out` toward Zip or toward what is taken,
   `Kneeling Down` then `Kneeling Idle`, `Crying` or `Sad Idle` for the hold, `Standing Up From Kneeling` when it
   turns. Her skirt on deep bends was a known fault (AN notes): if the kneel breaks it, use the reach and the sad
   idle and say so. No new lines, no change to what happens in the story or when; acting only.
4. **Everyday.** Small things the morning lacked: a wave between two people who pass, a point and a look where it
   points (`Pointing Forward` with `Looking With Hand Shading Eyes` for someone looking up at the wall of water or
   the bells), a shrug and a head shake inside the talking pairs, `Stand To Sit` and `Sit To Stand` in place of the
   slow floor get-up AN4 complained of, the gardener watering and planting (UAL2), someone leaning at the rail and
   calling across (`Idle_Rail_Loop`, `Idle_Rail_Call`).

## Constraints

- Two others are working in this same folder right now. Astra (task AV2) is changing the sound: `src/film/film-sound.ts`,
  `src/kit/soundscape.ts`, `src/sfx.ts`, `src/worlds/first-words-sound.ts`, `first-words-themes.ts`, the film's cut
  times in `src/worlds/first-words-film.ts`, and the sound-calling lines in `src/first-run.ts`, `src/city/play.ts`,
  `src/court-scene.ts`, `src/city/inward-place.ts`, `src/city/seal-place.ts`. Worker MT1 is changing `src/main.ts`,
  `src/kit/finish.ts`, `late-pass.ts`, `quality.ts` and the city's drawing code. Stay out of the files that are
  wholly theirs. Where you must touch a file they share (`src/court-scene.ts`, `src/first-run.ts`, `src/city/play.ts`),
  read it again immediately before each edit, change only your own few lines, and never rewrite or reformat the
  file. Your own ground: `src/people/*`, the people's data in `src/worlds/`, `tools/bake-ual.js`, `tools/bonemaps/`,
  `public/characters/*.json`.
- The story's inner side is never a mechanic, meter, reward or goal. Nobody modelled on a real person.
- No git changes, no deleting (move aside), no subagents, no downloads, no calls to Meshy, no voice generation.
  Keep each file's line endings. Temp files under `_scratch_review/an5/` on drive E (drive C is nearly full).
- One game window at a time: take `_scratch_review/gamelock` (mkdir) before any run, release it by moving it to
  `gamelock-done-<time>-an5`; never move a lock you did not take; wait if it is held. Runs are muted, on the RTX,
  High. **Look at both sizes: 844x390 and 1920x1080** (Desmic, 21 Dec: "why are we only testing in smaller ratios
  then any pc's full ratios?"; he reviews on a 1920x1080 laptop).
- The frame budget matters (MT1 is cutting the main thread's cost): say what the new clip files add in bytes and
  whether the people's cost per frame changed, with the same script before and after.
- Checked by: `npx tsc --noEmit` clean, `bash tools/build.sh` succeeds, the game starts, and you have watched each
  scene. Not run: flow test, check suite, benchmark. If a constraint cannot be met, stop and report; do not work
  round it.

## Report

`experiments/bellweather-arcade/TASK-AN5-NOTES.md` (done, next, measurements, what is weak, what you did not
verify), stills and short recordings in `quality/an5/` (a sheet per scene at both sizes). Final message: what the
player now sees in each of the four parts, the clips dropped, the files changed, and what still does not read.
