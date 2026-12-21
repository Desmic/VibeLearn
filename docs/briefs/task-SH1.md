# Task SH1: no long frame when Zip reaches a new part of the court

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-SH1-NOTES.md`.

## Why

- Desmic: "We want to match the quality of a AAA game." "Measure before and after." A top game does not hitch
  as you walk.
- Worker AG2 (21 Dec, `TASK-AG2-NOTES.md`, "Shadow stall"): the game's own shadow pass builds depth programs when
  Zip reaches a new part of the court, which shows as 450-650 ms frames after every teleport in every build, and
  once as a 291 ms frame during ordinary play beside the bird. AG2 took the same cost out of its own captures by
  warming with `compileAsync`; the game's pass in `src/main.ts` is untouched.
- The first view's main thread is also heavy (about 13 ms a frame at 1920x1080 on the RTX, WT1's numbers), and
  MT1's notes (`TASK-MT1-NOTES.md`) list what it found and left.

## What to build, in order

1. **Measure first**, with one script of your own (fresh Chrome on the RTX, High, muted, 844x390 and 1920x1080):
   walk Zip by held keys (not teleports) from where play starts, round the court to the making place, the tree,
   the lily pool, the arcade and the Gate's side, logging every frame over 25 ms with where he was and, if you
   can tell, what was built in it (program count before and after, `renderer.info.programs`). Then the same by
   teleport. This is the "before".
2. **Warm what the walk builds**: every program the shadow pass and the main pass will need for things already
   in the scene (depth and distance materials for casters, skinned and instanced variants, the late pass) is
   built before play starts, spread so that loading shows no single frame over 50 ms after the first picture
   (`compileAsync`, or a warm draw off screen in slices). If programs are built because lights or defines
   change as he walks, find that and stop the change at its cause.
3. **Measure again** with the same script. Aim: no frame over 25 ms in the walk at either size, and load to
   first play not more than 1 s longer than before.
4. If time remains: the cheapest of MT1's left-over steps for the first view's main-thread time, measured the
   same way.

## Constraints

- High is the showcase: nothing may look different. No automatic quality step-downs.
- Your file is `src/main.ts` and new kit files of your own. OA1 is editing the court files
  (`src/city/way-dress.ts`, `court-place.ts`, `court-paint.ts`, `src/kit/lake-wall.ts`,
  `src/worlds/first-words-city.ts`); ZF1 has the Zip files, `src/first-run.ts` and `src/worlds/first-words-run.ts`;
  Astra has uncommitted edits in `src/opening-film.ts`, `src/hud-world.ts`, `src/guide.ts`, `src/city/play.ts`
  and the sound files. Keep out of all of them; if the cause lies in one, report it with the line.
- Keep each file's line endings. No git changes, no subagents, nothing downloaded, no `npm install`.
- Temp files and build copies under `_scratch_review/sh1/` on drive E. Before moving or removing any folder,
  look for links inside it (a build copy's `node_modules` is a link to the game's own). Remove nothing.
- One game window at a time by `_scratch_review/gamelock` (others share it): wait if held, release yours by
  renaming to `gamelock-done-<time>-sh1`, never move a lock you did not take. Before any timing run read
  `nvidia-smi` and committed memory (stop if under 8 GB is free); one fresh browser per measurement. Close every
  browser you open and close no program you did not start.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and the walk watched and measured
  on the RTX. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

The long frames before and after (count, size, where), what was being built in them, load time before and
after, what you changed, what still hitches and why, what you never measured, every file you touched.
