# Task WT1 notes: the court's water from the MIT stylised-water project, spray for the lake wall

Brief: `docs/briefs/task-WT1.md`. Worker notes (done, next, measurements) so a restart can resume.

## Tools
- Runner: `tools/probes/wt1-run.sh` (lock `_scratch_review/gamelock`, released as `gamelock-done-<time>-wt1`;
  `WT1_BUILD=1 WT1_LABEL=<l>` builds inside the lock and copies `out/` to `_scratch_review/wt1/builds/<l>`).
- Probe: `tools/probes/wt1-look.mjs` (views first, pool, channel, gate; stills at 1920x1080 and 844x390; GPU and
  main-thread time per draw at each view at 1920x1080 and at the first view at 844x390).

## Done
- (21 Dec) Read brief, environment, survey, MIT water source, game water (kit/water.ts, painted-promenade.ts,
  kit/half-garden.ts stream = the channel in the first view, data worlds/first-words-court-garden.ts).
- Committed memory before first run: 32.5 / 51.3 GB (18.9 GB headroom).

- Part 1 before: build b-3595486634ca, copy `_scratch_review/wt1/builds/before` (it already held kit/styled-water.js and the
  half-garden branch, but no data named a styled look, so the old stream and pool ran: the before is the old code path).
  Stills `_scratch_review/wt1/shots/before/` (first, pool, channel, gate at 1920x1080 and 844x390).
- The Gate view has no water of its own: the water in it is the lake wall and the lake (OA1's kit/lake-wall.ts and
  city/court-paint.ts buildLake). Part 3 therefore touches OA1's files: not done (report).
- Part 2 written: src/kit/styled-water.ts (MIT port + changes), data src/worlds/first-words-water.ts, half-garden stream
  branch (StreamSpec.styled, HalfGardenSpec.waterTier/oldWater, HalfGarden.waters), court-garden.ts (tier, water=old,
  waterFeelers: Zip and made things ripple the water), painted-promenade.ts pool (water=old keeps the old material).

- Licence: public/kits/LICENSES/threejs-grass-water-shaders.txt and a row in public/kits/LICENSES/README.md.
- a1 (build b-0058a29f3825): runs, no page errors. Pool good (mirror of the beds, pale shallows); channel too dark blue,
  blotchy shore foam, few highlights. Tuned: depth cap, finer narrower shore lap, painted sparkles (glint), teal palette.
- Part 4: three.quarks 0.18.0 unpacked under _scratch_review/wt1/quarks: its ESM imports `quarks.core` (a separate npm
  package, not on disk; downloading is not allowed) so it cannot be vendored whole. Spray built on the game's own mist
  instead: kit/water.ts buildMist got `falls: false` (a mist of its own), kit/wall-spray.ts puffs it along the wall's foot
  where the sheet crosses the lake; one hook in kit/lake-wall.ts (`runLakeWallAddOns(api)` + its import); registered from
  court-garden.ts with data WALL_SPRAY in worlds/first-words-water.ts; `spray=0` turns it off.
- Runners: tools/probes/wt1-batch.sh (several probes under one lock).

- a2 (build b-c63201ac6d9d): channel turquoise, stones' foam reads; from the first view the channel was pale and
  featureless at grazing angles (old one livelier). Spray reads as a band of round cloud-like puffs: made denser/finer.
  Run-to-run noise of whole-frame times is ±0.4 ms: added `--toggle 1` (water on/off in interleaved 8-frame blocks on the
  same page) to measure the water's own cost; old pool mesh named `promenade-pool` too so the same toggle measures it.
  Added flecks (froth carried downstream), turquoise sky band (horizon = the lake and wall's colour).

- a3 (build b-10334d0b7a71, the final code): channel lively from both the close view and the first view (froth flecks,
  sparkles, stones' foam); pool reads as painted water with the beds' mirror. Spray: a band of white billows at the
  wall's foot from the rail (still only; motion not watched in a recording). 0 page errors in every run.
- Cost (same page, water on/off interleaved, first view 1920x1080): new pool+channel+spray +0.27 ms GPU vs old
  pool+channel +0.11 ms GPU -> +0.16 ms GPU added; main thread within noise (toggle -0.14 / -0.17); the garden tick incl.
  water ticks and wading 0.009 ms. Whole-frame first 1920: before 12.04 GPU / 13.40 main, after (a3) 11.85 / 13.21.
  Within the budget (+0.6 GPU, +0.3 main).
- Part 3 not done: the Gate view has no water of its own; what is seen there is OA1's lake and lake wall (court-paint,
  lake-wall), which are OA1's files.

## Next
- Nothing open in this task. Possible: watch the spray and ripples moving in a recording; Gate/lake water when OA1 is free.

## Measurements

Probe wt1-look.mjs, RTX, High, DPR 1, GPU ms and main-thread ms (performance.now around __arcade.draw) per frame,
80 frames after 10 warm-up; mean / median.

| run | view | GPU mean | GPU median | main mean | main median | calls |
|---|---|---|---|---|---|---|
| before | first 1920x1080 | 12.04 | 11.97 | 13.40 | 13.4 | 488 |
| before | pool 1920x1080 | 9.78 | 9.54 | 11.77 | 12.2 | 270 |
| before | channel 1920x1080 | 7.51 | 7.51 | 10.55 | 10.4 | 292 |
| before | gate 1920x1080 | 12.85 | 12.67 | 15.04 | 14.8 | 591 |
| before | first 844x390 | 11.78 | 11.56 | 15.45 | 15.2 | 630 |
| a1 | first 1920x1080 | 11.94 | 11.87 | 13.83 | 13.5 | 485 |
| a1 | pool 1920x1080 | 8.97 | 8.61 | 12.61 | 12.2 | 269 |
| a1 | channel 1920x1080 | 8.52 | 8.22 | 10.70 | 10.4 | 289 |
| a1 | gate 1920x1080 | 13.28 | 13.07 | 15.67 | 15.2 | 588 |
| a1 | first 844x390 | 11.22 | 11.30 | 15.97 | 15.8 | 626 |
| a2 new+spray | first 1920x1080 | 11.98 | 12.01 | 13.36 | 13.5 | 486 |
| a2 old (water=old&spray=0) | first 1920x1080 | 11.71 | 11.59 | 13.57 | 13.6 | 485 |
| a2 new, spray=0 | first 1920x1080 | 11.50 | 11.50 | 12.29 | 12.4 | 484 |
| a2 new+spray | lake 1920x1080 | 7.08 | 6.69 | 5.76 | 5.7 | 134 |
| a2 old | lake 1920x1080 | 6.85 | 6.85 | 6.33 | 6.7 | 133 |
| a3 after | first 1920x1080 | 11.85 | 11.82 | 13.21 | 13.1 | 485 |
| a3 after | pool 1920x1080 | 8.75 | 8.45 | 11.40 | 10.6 | 269 |
| a3 after | channel 1920x1080 | 7.91 | 7.89 | 9.71 | 9.6 | 289 |
| a3 after | lake 1920x1080 | 7.35 | 6.58 | 5.91 | 6.0 | 133 |
| a3 after | first 844x390 | 10.86 | 10.80 | 14.47 | 14.6 | 626 |
| a3 toggle | first 1920: new water+spray on-off | +0.273 GPU | | -0.136 main | | |
| a3-old toggle | first 1920: old water on-off | +0.111 GPU | | -0.173 main | | |
