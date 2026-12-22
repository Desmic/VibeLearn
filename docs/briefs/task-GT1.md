# Task GT1: the Gate's arrival and the ending are directed

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-GT1-NOTES.md`; write the model you run as at its top.

## Why

- The ending is what a player carries out of the level. Read `docs/THE-STORY.md`, `docs/DIRECTING.md` ("It's like
  a really good movie": camera, acting, sound and light) and the Gate's and the lab's lines in `src/worlds/`
  before touching anything. The Gate asks "What are you after?"; Zip answers "I'll let you know"; the two
  researchers close it.
- An outside reviewer watched it (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`; stills `pGate.jpg`,
  `pGateShot.jpg`, `pLab.jpg` in `quality/av4/`):
  - **G01**: "Gate arrives abruptly at full brightness. For about 15 seconds almost nothing moves in the wide
    except small distant motion. Arch close to centre, Zip tiny, eyes drawn to wall and flat layers of
    identical roof fins."
  - **G03**: "Wide dims to black, no sustained white here. Monitor text tiny. Last two lab lines unvoiced and
    white paper crosses the first. About twelve seconds of apparent black at end including the probe's extra
    wait."
  - On the way there, **N01**: "Pink strip over child's face height then canopy fills the lens twice on the
    walk to the bell. Camera snaps down toward feet during an active bubble." and **N02**: "Purple slab visible
    until bell responds. At 332.81 the bell itself occludes the frame and we sit behind the arch."
- The Gate isle was made a place on 21 December (`TASK-OA1-NOTES.md`, eighth pass; `src/city/way-dress.ts`).

## What to do, in order. Finish and verify each before the next.

1. **See it.** From the seal opening to the last frame, at both sizes, stills every 0.5 s (start late with
   `?pf3=seal` or the run's own switches; `TASK-PS1-NOTES.md` says how the seal is won by a probe). Write what
   each shot shows and how long it holds.
2. **G01, the arrival.** The crossing to the Gate and the arrival are a sequence, not a cut to a bright wide:
   the light comes up, the lens travels with him, the Gate is seen growing as he nears, and when it
   speaks the shot is about the two of them (his face readable when he answers). Nothing holds 15 s with
   nothing moving. Use the shot tools the run already has (`src/kit/lens-glide.ts`, the leans in
   `src/worlds/first-words-run.ts`, `src/kit/framing.ts`).
3. **G03, the last picture.** From his answer to the last frame: what the story page says it should be,
   with no stretch of plain black longer than a breath, nothing crossing a line of text, and an end that
   ends (a held last picture, then the level's close) and does not trail off. The lab's own drawing
   (`src/film/*`) belongs to another worker today: change how the run calls it and its timing data; if the
   monitor's text size or the paper must change, write exactly what in your notes.
4. **N01, N02**, if time: on the walk to the bell the canopy and the bell do not fill the lens, and the lens
   does not snap down during a spoken line.

## Whose files

Yours: the Gate's and ending's steps in `src/first-run.ts` (mark every line "(task GT1)"; MR1 has the Warden's
scene there, LN1 the first making, PS1 the seal's shot), their data in `src/worlds/first-words-run.ts` (mark
lines), the Gate isle's part of `src/city/way-dress.ts` (LN1 may touch other parts: re-read before each edit).
Not yours: `src/film/*`, `src/opening-film.ts`, `index.html`, `src/style.css`, the boot lines of `src/main.ts` (FZ1);
`src/hud-world.ts`, `src/city/inward-place.ts`, `seal-place.ts` (PS1); `src/city/play.ts`, `src/dream/*` (LN1);
`src/court-scene.ts`, `src/people/*` (MR1); `src/city/court-place.ts`, `src/sky-art.ts`, `src/lighting.ts` (LD1);
`src/sfx.ts`, `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts` (the outside reviewer: for a sound the
ending needs, write what and when in your notes).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/gt1/` (probe pattern: copy `tools/probes/ht1-build.sh` to
  `gt1-build.sh`; new probes import `tools/probes/lib/player.mjs`, which takes the game lock itself: never
  wrap such a probe in a script that also takes it; read `tools/probes/README.md`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation, no model generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time, by the game lock (`E:/Projects/VibeLearn/_scratch_review/gamelock`, released by
  renaming to `gamelock-done-<time>-gt1`); never move a lock you did not take. Six workers and an outside
  reviewer share it today: keep each hold short, batch what you need into one run, read and write code while
  you wait, and always close your browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
  `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content. Keep each file's line endings. Mark every line you add to a
  file another task also edits with "(task GT1)".
- No voiced line is reworded. "No automatic quality step-downs." High never looks worse.
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/gt1/`; name the defect ids you mend
  (`experiments/bellweather-arcade/qa/README.md`); never move a `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

For each row: what a viewer saw before and sees now (name the stills, both sizes), each shot with its
length, what you changed and where, what is weak, what you did not see. You cannot hear it or judge motion at
true speed: say so.
