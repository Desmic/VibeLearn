# Task PM3: the child as a real person, the crowd cast so it does not repeat, ten more clips

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`experiments/bellweather-arcade/TASK-PM2-NOTES.md` in full (the script, the casting, the tints, the update rates),
`TASK-AN2-NOTES.md` (the baker for Meshy's clips, where clips play, what was asked for next), `docs/DIRECTING.md`.

## Why

PM2 made the crowd real people; its own list of what still gives the crowd away is this task: "the toy children stand
next to the real people", "the same five faces repeat across 15 people", "three white-haired old men (tuner, kiter, the
elder) end up in one shot". A green-tinted baker still reads as neon in `quality/pm2/morning-sheet.jpg`.

New on disk, git-ignored, read-only, under `assets/third-party/meshy/20261220/`:

- `town-child-*/` and `rig-town-child-*/`: the child of the scarf from our three-view sheet (20,000 triangles, rigged by
  Meshy at 1.15 m). Picture: `experiments/bellweather-arcade/quality/meshy/child-meshy-20261220.jpg`.
- `anim-mira-d-*/output.animation_glb_url.glb`: ten more clips on Mira's rig, in this order: Chair Sit Idle Female,
  Sitting Answering Questions, Sitting Clap, Walk to Sit, Look Back and Sit, Talk with Left Hand Raised, Short Breathe
  and Look Around, Arise, Wake Up and Look Up, Thoughtful Walk.

## What to build, in order; finish and watch each part before the next

1. **The child** through `build_meshy_person.py` (a sixth entry in its data): game model, face as far as it allows
   (this face is the one seen closest of the six: the child ties the scarf on Zip in the film and stands by him in the
   court; give it the best mouth and lids the mesh allows and say what it can do). Put it wherever a child stands: the
   three court children, the child in the film's board 5 and at the friends' stop. Children must differ: height (about
   0.85 to 1.05 of the model), cloth tint, pace. The child with the scarf keeps the sheet's own colours.
2. **Casting so the crowd does not repeat.** Rules as data in `town-people.ts`: never two of the same model within
   about 4 m of each other or side by side in a framed shot unless tint and height both differ clearly; at most one
   white-haired old man in any composed shot besides the old man of the glass flowers (recast the others); tints kept
   inside painting 34's palette, none that reads as neon (fix the green). Then look at every composed shot of the
   morning and the film's board 4 and say, shot by shot, who stands where.
3. **The ten clips** baked with AN2's map and watched on the stage (clean, usable with a fix, not for us). Use what is
   clean: seated people who answer and clap on the benches and rims, someone who walks up and sits, a thoughtful walker
   among the strollers, and for Zip in the film's board 5 try Arise or Wake Up and Look Up at his making, against what
   AN2 put there; keep whichever reads better at true speed and say which.
4. **Seen.** Record the morning walk and the film's boards 4 and 5 at true speed on the RTX, 844x390, High, muted.
   Frame time once in the morning and in board 4 with PM2's probe (`tools/probes/pm2-time.mjs`), beside PM2's numbers.

## Rules

- Yours: `authoring/characters/people/**`, `public/characters/child.glb|json` and clip files, `src/people/**`,
  `src/painted-life.ts`, `src/court-scene.ts`, `src/worlds/first-words-court-acting.ts`, `src/film/cast.ts`,
  `src/film/gathering.ts`, `src/stage-clips.ts`, `src/townsfolk-rig.ts`, `tools/bake-ual.js`, `tools/bonemaps/**`,
  `tools/asset-budgets.json`, `public/kits/LICENSES/meshy.txt`, probes `tools/probes/pm3-*`, `TASK-PM3-NOTES.md`,
  pictures and recordings in `quality/pm3/`. Change only what this task needs in `src/main.ts`, `src/first-run.ts`,
  `src/opening-film.ts` and `src/worlds/first-words-film.ts`.
- Not yours: `src/story.ts`, `src/city/**`, `src/zip/**`, `src/warden-figure.ts`, `src/kit/**`, `tools/meshy.mjs`,
  anything under `assets/third-party/` (read only; keep Meshy's embedded identifier as PM2 did).
- Blender 5.2 from the command line only. Nothing is downloaded, installed or generated; no calls to Meshy. Say which
  further people or clips you want; the supervisor orders them.
- No lanterns. The film rule holds. No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean,
  `bash tools/build.sh`, start, watch. The game window lock as before (`_scratch_review/gamelock`, release by `mv` to
  `gamelock-done-<time>-pm3`). Close every browser you opened.
- No git changes. No subagents. Never delete files on this PC. Keep line endings.

## Report

At most 30 lines: the child (triangles, size, what the face does, where it stands); the casting rules and each composed
shot's cast; the ten clips' verdicts and where they play; frame time beside PM2's; what still gives the crowd away;
which further people to generate.
