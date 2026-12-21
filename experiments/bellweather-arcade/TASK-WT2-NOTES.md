# Task WT2 notes: the lake and the wall of water

Brief: `docs/briefs/task-WT2.md`. Worker notes (done, next, measurements) so a restart can resume.

## Tools
- Build copy: `bash tools/probes/wt2-build.sh <label>` -> `_scratch_review/wt2/game-<label>/out` (node_modules a junction).
- Runner: `bash tools/probes/wt2-run.sh <list>` (lock `_scratch_review/gamelock`, released as `gamelock-done-<time>-wt2`).
- Probe: `tools/probes/wt2-look.mjs` (spots first, n, gate, lake, face, pool; stills at 1920x1080 and 844x390; GPU and
  main-thread time per draw; `--toggle 1` the water's own cost at the first view; `--strip lake,face` runs of stills 0.15 s
  apart, run with VL_DRAW=always). Strips laid out by `tools/probes/wt2-strip.py`.

## Done
- (22 Dec) Read brief, environment, WT1 notes, painting 34 (its wall: deep teal to turquoise, long vertical streaks, warm
  reflections of the town, a white wake), court-paint buildLake, kit/lake-wall.ts (the wall's sheet shader), styled-water,
  wall-spray. The wall is kit/lake-wall.ts's sheet (OA1's file; not in my list): changed from my own kit file through the
  wall's add-on hook (kit/wall-spray.ts lakeWallAddOns), no edit to lake-wall.ts.

- Before build b0 (`_scratch_review/wt2/game-b0`, b-740b32f6ed70). Queued before run (list-before.txt; lock held by CS2 at
  first).
- First pass of code written (tsc clean), build a1 (b-4f9e003f9ddd), queued after the before run:
  - kit/falling-sheet.ts (new): patches the lake wall's sheet shader in place (two string anchors; warns and does nothing if
    they are gone): accelerating streaks (s = sqrt(run + d0)), lip, light through, breaking, churn. Registered as a lake-wall
    add-on in court-paint.ts (module top; `?lake=old` skips it). Data WALL_FALL.
  - kit/styled-water.ts: noiseLUT exported; WaterMask.paintField; look.swell (SWELL define); option far (FAR_PLANE define).
  - court-paint.ts buildStyledLake (LAKE_WATER, LAKE_SHAPE); buildLake keeps the old one behind `?lake=old`.
  - kit/water.ts: waterLight.uTime shared; the mist's uDrift (0 by default: the game's own mist unchanged).
  - kit/wall-spray.ts: drift + droplets (ballistic points, one draw, flight in the vertex shader). Data WALL_SPRAY.
  - court-garden.ts (WT1's registration line, not CS2's): droplets scaled by tier like the drops (one line).
  - POOL_WATER calmed (scale .55, rippleBoost 2.6, drops .12, deep teal '#17607e').

- Before run done (shots `_scratch_review/wt2/shots/before`, `before-live` strips). a1 seen: the wall reads as falling
  curtains with a bright lip; breaking foam too strong (white tongues); the lake grey-silver sparkle (too much glint/flecks,
  pale sky band); mist still a cloud band, droplets not seen. a2 (b-6e92a3035ea5) tuned: speed 4 m/s gather 5, breaking
  .45 from .68, churn 9 m, lake sky band teal, glint .4, flecks .08; mist thinner and lower, droplets bigger.

- a2 seen at 1920 only (shots `_scratch_review/wt2/shots/a2`: first, lake, lakedown, face, pool; strips lake, face, crops
  strip-*-crop.png): wall reads as painted falling curtains with a bright lip (first view and face good); droplets read as
  spray sparkle at the foot; mist band acceptable. Still wrong: white breaking "tongues" near the foot point upward (read as
  flames); flow motion hard to read in the upper face (streaks too long for the speed); lake steel-blue with a white glitter
  over it (flecks/glint), a dark see-through rectangle near the shore in lakedown (shallow alpha < 1).
- a3 written and BUILT, NOT YET RUN (`_scratch_review/wt2/game-a3`, b-62a1eab5b0f5; tsc clean): falling-sheet streak =
  n1/n2 only, n3 is short travelling beads (length 5 m, across 2.4 m) gating the white cores, breaking from fine n3 (no
  tongues); speed 5 m/s gather 4 (≈36 m/s at the foot); lake deep '#0e7f96', opacity [1,1], flecks 0, glint .15,
  specular [60,.35], reflection .18.
- (22 Dec ~02:50) Stopped on the supervisor's word (app restart). No browser open, no lock held by WT2 (mine released as
  gamelock-done-20261222023843-wt2; the `gamelock` present now is another worker's).

## Parts status
1. Wall falling: done in code, seen at 1920 (a1, a2); a3 tune unseen. 844x390 after not seen yet.
2. Lake on styled water: done in code, look still off (a2); a3 tune unseen. 844 not seen.
3. Spray: done in code (drift mist + droplets), seen at 1920 a2; arcs not verified frame by frame.
4. Pool calmed: seen a1 at 1920 (calmer, teal, mirror of beds still violet-ish; maybe mirror .5 -> .4).
5. Medium/Low: code paths exist (falling-sheet drops FALL_FINE below High; styled-water tiers; spray droplets x .75/.5 by
   tier in court-garden.ts); never shown.

## Files touched
src/kit/falling-sheet.ts (new), src/kit/styled-water.ts (noiseLUT exported, paintField, swell, far), src/kit/water.ts
(waterLight.uTime, mist uDrift; CRLF kept), src/kit/wall-spray.ts (drift, droplets), src/city/court-paint.ts (wall add-on
registration + `?lake=old`, buildStyledLake), src/worlds/first-words-water.ts (POOL_WATER calmed, LAKE_WATER, LAKE_SHAPE,
WALL_FALL, WALL_SPRAY), src/court-garden.ts (one line: droplets scaled by tier; WT1's line, not CS2's file),
tools/probes/wt2-build.sh, wt2-run.sh, wt2-look.mjs, wt2-strip.py. No edit to lake-wall.ts or CS2's files.

## Next
- Run a3 (one lock take, list file like list-a2.txt): VL_DRAW=always stills first,lake,lakedown,face,pool + strips lake,face
  at 1920; look; tune once more if needed.
- Then the final batch on the final build: (a) lazy timing + `--toggle 1` at both sizes, spots first,n,gate,lake,face,pool;
  (b) b0 `--toggle 1 --spots first --sizes 1920x1080` again in the same take (paired before); (c) live strips
  first,n,gate,lake,face at both sizes; (d) VL_QUALITY=medium and low, spots first,face, 1920 only. Lay strips with
  wt2-strip.py (crop e.g. .4,.25,.6,.55 for the face). Check `?lake=old`, `?spray=0`, `?water=old` load without errors.

## Measurements
Probe wt2-look.mjs, RTX, High, DPR 1, ms per draw (80 frames after 10). Toggle = water objects drawn vs hidden in
interleaved blocks at the first view 1920 (names pool, lake, sheet, spray, stream; droplets added from a2 on).

| run | view | GPU mean | GPU median | main mean | calls |
|---|---|---|---|---|---|
| before b0 | first 1920 (still loading: noisy) | 31.95 | 19.48 | 50.9 | 485 |
| before b0 | n 1920 | 9.57 | 9.51 | 13.50 | 426 |
| before b0 | gate 1920 | 13.56 | 13.13 | 17.65 | 586 |
| before b0 | lake 1920 | 7.76 | 7.34 | 8.18 | 133 |
| before b0 | face 1920 | 7.75 | 7.06 | 7.86 | 132 |
| before b0 | pool 1920 | 9.63 | 9.13 | 13.15 | 269 |
| before b0 | first 844 | 12.84 | 12.85 | 18.06 | 624 |
| before b0 | toggle first 1920 | +0.317 GPU | | +0.336 main | |
| a1 | first 1920 (noisy) | 28.86 | 15.26 | 54.1 | 486 |
| a1 | n 1920 | 9.62 | 9.63 | 14.07 | 427 |
| a1 | gate 1920 | 14.01 | 13.50 | 17.17 | 587 |
| a1 | lake 1920 | 7.84 | 6.94 | 8.54 | 134 |
| a1 | face 1920 | 8.38 | 7.77 | 8.44 | 133 |
| a1 | pool 1920 | 10.19 | 9.94 | 14.05 | 270 |
| a1 | first 844 | 12.00 | 12.16 | 17.86 | 626 |
| a1 | toggle first 1920 (droplets not in the list) | +0.118 GPU | | -0.396 main | |
(The first-view whole-frame number is unusable in both runs: the probe's first timing starts while the place still loads;
use the toggle and the other spots. a1 numbers are not the final code.)

## Resumed (22 Dec 2026, 02:58)
- Resumed by a worker running as Opus 5.6 (claude-opus-5-6). Audit: see below.
- 03:00: tsc clean; files and build a3 all present. a3 run queued (list-a3.txt, run-a3.log), waiting for CS2's lock.
- Probe wt2-look.mjs: now waits until nothing new has loaded for 10 s before any still or timing ("WT2 settled"); toggle at
  every size asked for. styled-water.ts: a water with receiveShadow=false now takes no shadow (the dark patch on the lake near
  the shore in a2 was the court's shadow cut off by the shadow map's edge). Not yet built (goes into a4).
- 03:32: a3 skipped (never run). a4 built (b-98b45fee7892): breaking as short flakes at a steady foot speed, lake takes no
  shadow, pool mirror .38. The queued run now takes a4 (log run-a3.log, shots/a4).
- 03:52 a4 seen (shots/a4; the place now fully loaded, 47 s to settle). First view, face good. Foot flakes read as hard
  shards; lake pale steel-blue (the scene's fog whitens it; the wall takes none).
- FOUND: every strip taken before this (before-live, a1-live, a2, a4) is one frozen frame repeated: `capture=1` stops the
  game's loop (0.0 pixel difference in all). No motion had been seen; "flow hard to read" in a2 was a frozen strip.
  Probe has `--live 1` now and prints the wall's clock. The BEFORE strips must be taken again.
- a5: finer softer flakes (two scales), lake: fog share .35, brush patches, larger ripples, less glint.
- a5 (b-90b30be26f15) SEEN live at both sizes (shots/a5): marks travel down the wall in the strips; foot reads as breaking
  water; lake the wall's own teal with brush patches. Good.
- a6: foam where the sheets land in the lake (LAKE_SHAPE.landing), a little more glint, pool deep '#12748c' mirror .28. Run
  list-a6.txt (strips both sizes, medium, low, three switches) -> shots/a6*. Then the timing take (list-time.txt).
- 04:0x a6 (b-a7df9e5ac508) seen on High at 1920: good, taken as final unless the tiers fail. Timing take queued (list-time.txt, run-time.log): b0,a6,a6,b0 + live before strips.
- 04:08 a6 all seen (shots/a6*, tiers.png, switches.png): High, Medium, Low same look; three switches load with no page errors;
  marks fall in the live strips at both sizes. Only the timing take is left (run-time.log).

### Paired timing, one take (22 Dec 04:37-04:47, settled place, RTX, High, order b0 a6 a6 b0; run-time.log)
Water drawn minus hidden at the first view, ms (each run, 80 frames a side):
| size | card before b0 | card after a6 | main before | main after |
|---|---|---|---|---|
| 1920x1080 | .144 .203 | .289 .317 | -.048 -.131 | +.449 +.085 |
| 844x390 | .441 .269 | .470 .697 | +.343 -.402 | +.560 +.558 |
Main thread not settled by this: second take with 640 frames a side and error bars (list-time2.txt, run-time2.log).

### Second take, 640 frames a side, mean ± standard error (22 Dec 04:56-05:09; order b0 a6 a6 b0; run-time2.log)
| size | card before | card after | main before | main after |
|---|---|---|---|---|
| 1920x1080 | .196±.031 .210±.036 | .246±.034 .264±.035 | .037±.077 .181±.083 | .250±.086 .311±.137 |
| 844x390 | .682±.060 .762±.068 | .733±.059 .720±.064 | .280±.091 .214±.103 | .217±.127 .143±.160 |
Pooled change: card +.05±.03 ms (1920), 0±.06 (844); main +.17±.10 (1920, not separable from zero at two errors), -.07±.12 (844).
Whole frame, first view 1920, card (first take): before 11.50, 12.20; after 12.01, 11.92. One more draw call (droplets).

## FINAL (22 Dec 05:10): build a6 (b-a7df9e5ac508) = the working tree. DONE, nothing running, lock released.
- Seen: High at both sizes (stills, live strips), Medium and Low at 1920x1080, three switches: no page errors.
- Evidence: _scratch_review/wt2/shots/before-after.png, tiers.png, switches.png, a6/, a6/strip-*, before-moving/.
- The first "before-live" strips and the a1, a2, a4 strips are frozen frames: do not use them for motion.
- Weak: the pool's middle is still a little grey-blue from the bed's mirror; the sun's glint on the lake is faint; mist band's
  top edge soft and cloud-like in places; the rainbow is fainter than before; channel (WT1) bluer than the lake;
  `?lake=old` keeps the new spray.
- Not seen: true-speed motion by eye, a phone, Medium/Low at 844x390, Medium/Low cost, dusk or other light, single droplets
  followed through their arcs, the lake's far ends fading into the cloud sea close up.
