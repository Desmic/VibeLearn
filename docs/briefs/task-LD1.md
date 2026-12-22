# Task LD1: the wait before the game and the stops inside it (load time, repaint timers)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-LD1-NOTES.md`; write the model you run as at its top.

## Why

- "We want to match the quality of a AAA game." A player waits about 30 s before the first lit picture, and
  the game stops for up to a second at moments nobody chose. FZ1 (`TASK-FZ1-NOTES.md`, read its measurements and
  its profiles under `quality/fz1/`) found the causes while mending the film and left them:
  - **FZ1-D1**: "The court's repaint (`setInterval(restyleAll, 30000)` and `setTimeout` 10 and 20 s,
    src/city/court-place.ts:216-219) changes materials that are on screen; their new programs stop the next frame
    0.4-1.1 s, wherever the timer falls in the film."
  - **FZ1-D2**: "`buildOrbitalSky` (src/sky-art.ts) holds the page 0.9-1.7 s for one 1024x512 picture made pixel by
    pixel at every load; the sines can be tabulated by row and column with the same result".
  - **FZ1-D3**: "Two PMREM environments (src/lighting.ts, src/city/gen-probe.ts) cost about 1.5 and 2.7 s of
    loading, waiting for their shaders".
- The recorder says what ran in a long frame: `&trace=1`, `node tools/trace.mjs <trace.json> --long-frames`
  (`tools/probes/README.md`, "Finding a cause" at the top of `tools/CHECKS.md`).

## What to do, in order. Finish and verify each before the next.

1. **Measure.** Three fresh loads at each size with the title off and the film on: time to the first lit
   picture, and a table of where the load's seconds go (which calls, which files, which shader builds), from
   the recorder and Chrome's own profile. Same script for every later number.
2. **D1, the repaint timers.** No material on screen changes program on a timer. Find why the court is
   repainted repeatedly (models arriving late?) and repaint each thing once when it arrives, with its
   program built off screen or before the picture is shown; the look after is the same as today's last
   repaint. Show the long frames gone over a whole film and two minutes of play.
3. **D2, the sky picture.** Same picture, pixel for pixel (compare the two canvases and say the largest
   difference), in a small fraction of the time.
4. **D3 and the rest of the table.** Take the largest remaining items one at a time while each is a clear
   win with the same look: work done twice, pictures decoded on the main thread that could be decoded off
   it, models loaded one after another that could load together, shader programs built when first seen that
   could be built during the wait (three.js has `compileAsync`), anything fetched that the first level never
   shows. Do not hide load behind a later stall: a thing moved out of the wait must not stop the game later.
5. **Report the wait** before and after at both sizes, three loads each, and every frame over 100 ms in a
   whole film plus two minutes of play, before and after.

## Whose files

Yours: `src/city/court-place.ts` (the repaint only), `src/sky-art.ts`, `src/lighting.ts`, `src/city/gen-probe.ts`,
loaders and asset code you find in the table. FZ1 is editing the boot lines of `src/main.ts`, `index.html`,
`src/style.css`, `src/opening-film.ts` and `src/film/*` and has not reported: do not edit those; if a win needs a
change there, write the exact change in your notes for the supervisor. Others: PS1 (`src/hud-world.ts`,
`src/city/inward-place.ts`, `seal-place.ts`), LN1 (`src/city/play.ts`, `src/dream/*`, `src/city/way-dress.ts`), MR1
(`src/court-scene.ts`, `src/people/*`), GT1 (the Gate's steps in `src/first-run.ts`), the outside reviewer
(`src/sfx.ts`, `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts`).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/ld1/` (probe pattern: copy `tools/probes/ht1-build.sh` to
  `ld1-build.sh`; new probes import `tools/probes/lib/player.mjs`, which takes the game lock itself: never
  wrap such a probe in a script that also takes it; read `tools/probes/README.md`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation, no model generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time, by the game lock (`E:/Projects/VibeLearn/_scratch_review/gamelock`, released by
  renaming to `gamelock-done-<time>-ld1`); never move a lock you did not take. Six workers and an outside
  reviewer share it today: keep each hold short, batch what you need into one run, read and write code while
  you wait, and always close your browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
  `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content. Keep each file's line endings. Mark every line you add to a
  file another task also edits with "(task LD1)".
- No voiced line is reworded. "No automatic quality step-downs." High never looks worse.
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/ld1/`; name the defect ids you mend
  (`experiments/bellweather-arcade/qa/README.md`); never move a `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

The wait before -> after (three loads, both sizes); the table of the load before and after; each long frame
removed, with its cause; the sky picture's largest difference; what you moved and where it runs now; what
is weak; what you did not see.
