# Task FX1 notes: the whole level runs again

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-FX1.md`. Scratch: `_scratch_review/fx1/` (build copy `game/`, id b-0df6f3013cf7, same src as mv3's game-b5).

## Found by reading (22 Dec, 07:00)
- "Stuck at the bell": the Warden's shell (`src/city/trap-place.ts`, AG1, 21 Dec 10:40, closed by `src/first-run.ts` step `after`). Radius 6.2 m round (0.3, 2.6); he
  stood at its wall. run21 was played 21 Dec 02:07 to 02:14, before the shell existed; run22 is run21's script and never opens it.
- The three timeouts: 4cdc07d (21 Dec 08:02) put the page at 60 s of play and the Warden at 90 s (`PLAY_PAGE.loose`, `FIRST_RUN.come`). run22 waited 20 s for the page, said "bird"
  before it was loose, made nothing after, so nothing caught it and the Warden came at `come.latest` (270 s). Its scene stills were taken in the play (`t` is -1).

## A real fault found on the way (07:40)
- AV4's own 1920 run (Astra, using fx1-wholerun23.mjs, `_scratch_review/av4/av4a-1920-whole.log`): "bird" said the moment the page came loose was never sent for it (TIMEOUT caught
  after 15 s); a second bird caught it in 3 s. `checkPage` refuses until the page has been in the air 3.8 s and a made thing was asked only once, when made. Mended in
  `src/city/play.ts` tickPage: at 3.8 s everything made since it came loose is asked, newest first.
- The same run never got the bells' picture (the probe did not turn the view onto them), so it stayed shut in. The probe now turns the view by a drag.
- Build under test: `_scratch_review/fx1/game2` b-2d26457da9e3 = HEAD plus my play.ts (MF1's unfinished people files left out).

## fx1-bell.mjs (07:55 to 08:02; logs `_scratch_review/fx1/c1.log`, stills `quality/fx1/bell-844`, `bell-1920`)
- "bell" said at the arch, shell closed. North 0.05 m at both sizes; east 3.4, west 1.8, south 4.2 / 4.8 m. He is not frozen: the shell's wall is north of him.
- 1920: "bell" said at the thin place opened the shell ('sound') in 0.5 s; then north moved 5.2 m.
- 844: a hold beside his ringing bell keeps that moment instead of opening the wheel (as designed); the probe then pressed Enter, which opened the say line, and typed "wawa". Probe fixed.

## Whole run 844x390 (08:23, `_scratch_review/fx1/c2.log`, stills `quality/sup/run23-844/`)
- 544.2 s, first word to lab, no page errors, with the shell opened. TIMEOUT: none in the level's waits. One "seal TIMEOUT": the probe waits 15 s, one slowed beat of the third exchange lasts 14 s (4.2 s / .3).
- NOT THERE: one, (2.5, -11.3), 0.9 m short: the gap's edge.
- Page loose at 57.7 s of play, bird said at once, caught 6 s later (before the mend: never).

## Whole run 1920x1080 (08:39, `c3.log`, stills `quality/sup/run23-1920/`)
- 583.0 s, first word to lab, no page errors. NOT THERE: the gap's edge (0.9 m, as at 844), then (2.5, -54) and (2.5, -56), and TIMEOUT gate: the white had already
  taken him to the Gate isle (he at z 45) while the probe still walked north and only then waited for the phase `gate`, which had become `end`. Probe order, not the game; the probe now stops walking when the white comes (changed after the runs, not run again). So no still of the Gate or the lab at 1920.

## Next
- Nothing open in FX1. For the supervisor: the dark way can be solved through the closed shell, and nothing answers him when he walks at its wall (AV4 B04, B09).
