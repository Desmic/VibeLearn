# Task FX1: the whole level runs again (he is stuck at the bell frame)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-FX1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic reviews "only once we have a full experience in form of first level". A level that cannot be walked
  from the film to the lab is not that. An outside reviewer is about to watch and listen to the whole level in
  one pass; it must be able to get through.
- On 21 December one natural run went film to lab in 452.7 s (`tools/probes/sup-wholerun.mjs`, sheets in
  `quality/sup/run21/`). On 22 December the same script on the combined tree
  (`tools/probes/sup-wholerun22.mjs`, log `_scratch_review/mv3/l6.log`, stills `quality/sup/run22-844/`, build
  copy `_scratch_review/mv3/game-b5`, 844x390) does not.

## What the log shows

1. **The blocker.** After the loss he reads the page, says "kite", "long kite", walks to the gardener, walks to
   (1.7, -2.6) and says "bell". The dark way lights (`problems: dark+`) and he says "Hear that? The walls rang
   back. Now I know where they are." **From then on he never moves again**: every later walk ends `NOT THERE`
   with him at (1.8, 0.1, -2.5), and the camera in `s-33-dark.png` (448 s) and `s-37-crossing2.png` (513 s) is
   the same picture, 65 s apart. The script walks with the keys w/a/s/d relative to the camera. So either a
   held shot never ends and keeps his control, or something stands on him, or the keys no longer reach him
   after that line.
2. **Earlier in the same run** three waits time out before the Warden's scene (`TIMEOUT page loose` at 108.9 s,
   `TIMEOUT caught` at 135.2 s, `TIMEOUT scene` at 154.8 s, he at (-1.2, 0.1, 5.6), `run: play`), and the
   scene's stills come only later; the blocks appear at 403 s where the whole run of the 21st took 452 s. Find
   whether the play before the Warden now takes longer or stalls, and why.

Between the two runs these landed (`git log 12c360f..HEAD -- experiments/bellweather-arcade/src`): WH1, GL1,
SW1, CS2 (shots of the big moments, `yieldLens`, `settleTurn`), WT2 (water), SW2 (a line ends with its own
shot; where a dropped word is laid; speech keeps off it), MV3, and the supervisor's two-line change in
`src/story.ts` (Mira's cues). Start from what touches a held shot, speech ending and his control: `src/city/play.ts`,
`src/hud-world.ts`, `src/first-run.ts`, `src/kit/air-letters.ts`, `src/court-scene.ts`.

## What to do, in order

1. Reproduce the blocker cheaply: write a short probe that starts as late as the game's switches allow and
   reaches "bell" at the bell frame (read `tools/probes/sup-wholerun22.mjs` and `cs2-way.mjs`), at 844x390 and
   at 1920x1080. Say at which commit it first fails if that is quick to find (build copies of older commits
   with `git worktree` are not allowed: no git changes; read the diffs instead).
2. Find the cause and mend it at the cause. Do not paper over it with a timeout that hands control back.
3. Find and mend the early stall (item 2), or show with numbers that it is the script's own waiting.
4. Run `tools/probes/sup-wholerun22.mjs` whole, once at 844x390 and once at 1920x1080 (the two lines in
   `_scratch_review/mv3/l6.txt` show how; build your own copy with your own label and folder
   `quality/sup/run23-<size>`: copy the probe, do not edit run22's). Report the total time, every `TIMEOUT` and
   `NOT THERE` left, and page errors. Look at the stills you take.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/fx1/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-fx1`; never move a lock you did not take. Others share it:
  hold it only while a browser of yours is open, and close that browser before you finish.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
- `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content, in code or comments. Keep each file's line endings.
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- If the cause is in a design choice another task made on purpose (a line that must end with its own shot, for
  example), keep that behaviour and mend the fault inside it; if the two cannot both hold, stop and report.

## Report

What was wrong in one paragraph each, the files touched, the two whole runs' numbers, what you looked at, what
is weak, and what you did not see.
