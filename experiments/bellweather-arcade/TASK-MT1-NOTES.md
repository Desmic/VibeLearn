# Task MT1 notes: the main thread's share of a frame in the remade court

Brief: `docs/briefs/task-MT1.md`. Worker: Claude (Opus), 21 Dec 2026, on Desmic's PC. No git changes (the supervisor commits).

## Tools (mine)
- `tools/probes/mt1-run.sh`: one probe inside the game window lock (`_scratch_review/gamelock`, released to
  `gamelock-done-<time>-mt1`), logs `nvidia-smi` first; `MT1_BUILD=1` builds inside the lock.
- `tools/probes/mt1-probe.mjs` (script for pf2look, live): `MT1_WHEN=first|warden|gate`, `MT1_DO=time,calls,prof`.
  time: 600 frame intervals (median/p90/p99), renderer.render calls a frame, draws, GPU timer (60 draws of __arcade.draw).
  calls: every renderer.render of one frame (caller, scene, objects, camera layers, target, draws, ms).
  prof: 5 s CPU profile (busy ms a frame; the profiler slows the page).
- `tools/probes/mt1-refl.mjs`: the old promenade pool's mirror on vs off at fixed spots (pixel counts).
- `tools/probes/mt1-warden-still.mjs`: capture-mode stills of the Warden's arrival / the Gate (clock stepped by simulate).
- Batches: `_scratch_review/mt1/batch.sh <label> <extra> when:do ...`, `_scratch_review/mt1/stills.sh <label> [extra]`.
  Stills in `quality/mt1/<label>/{court,dark,clear,gate,warden}`.

## Conditions
RTX 3060 Laptop, ANGLE D3D11, Chrome, 844x390, High, live (`VL_DRAW=always`, `--live 1`), muted, adaptive=0, one fresh
browser each. nvidia-smi before each run: 281 MiB, 0 %; Blender 5.2 is open on the card (another worker's), idle.

## Step 0: before (build b-a4b623e06e36, 21 Dec 04:51; src as of HEAD 3eb35fa plus the working tree)
Live, 844x390, High, one fresh browser each (frame interval over 600 frames; GPU timer = 60 draws of __arcade.draw):
| place | frame median / p90 / p99 ms | GPU median (p25-p90) | render calls/frame | draws (last frame) |
|---|---|---|---|---|
| first view | 20.8 / 27.8 / 34.8 (twice) | 19.05, 16.54 | 23.3 | 497 |
| Warden | 7.0 / 13.9 / 20.9 ; 7.0 / 20.8 / 27.8 | 6.48, 6.87 | 13.1-14.7 | 448 |
| Gate | 7.0 / 13.9 / 20.9 ; 7.0 / 13.9 / 14.0 | 6.61, 8.08 | 14-14.8 | 445 |
Note: at the first view the GPU timer reads about the frame time: the timer includes the card waiting for the main thread's
commands, so it is not a pure GPU cost when the CPU is the limit.

renderer.render calls in one court frame (first view, 2913 objects, 1586 visible):
- the old promenade's lily pool mirror (painted-promenade beforeRender, every other frame when the pool is in view within 35 m):
  the whole scene, layers 0+5, into 512x512: 345 draws, ~11.9 ms main thread (instrumented).
- N8AO beauty (the colour pass): whole scene, layer 0, 376 draws, ~10.4 ms.
- LatePass (layer 5, see-through things): whole scene walked, 97 draws, ~2.2 ms.
- ~20 full-screen quads (AO, bloom mips, grade, output): 1 draw each, ~0 ms.
- No shadow map renders (shadowMap.autoUpdate false). Warden: N8AO 226 draws, late 48, mirror 255.
Each of the three world passes walked all 2913 objects and rebuilt every matrix.
The mirror can be seen: mirror on vs off differs at first view (1329 px), e/s/water/high views, not at `lean`
(`tools/probes/mt1-refl.mjs`, `_scratch_review/mt1/runs/refl-before`). So it stays; it is narrowed (part 3) instead.

Lost runs: out/ is shared and another worker (av2) rebuilt it at 05:12 with my half-done src; the runs after that point were
thrown away. Since then every measurement runs on a frozen copy (`_scratch_review/mt1/builds/<label>`, `--root`), and
"before" is the same build with the switches off (`&walk=0&mirrorwin=0`), checked equal to the pristine build (first view
off: 20.9 / 27.9 / 34.8).

## Done
- Probes above.
- Part 1: `src/kit/world-walk.ts` (walkWorld / drawFrame): one walk of the world a frame, redoing only what moved (a generic
  dirty check instead of naming static subtrees: it also does part 2's job, and cannot freeze something that moves), wired in
  `src/main.ts` render() (`walk=0`: three's own walk in every pass, as before).
- Part 3 (the mirror): `src/kit/mirror-window.ts` + `src/painted-promenade.ts`: the mirror texture is drawn only in the
  rectangle the water reads (its corners projected by the water's own lookup matrix, plus the ripples' .0125 uv and two
  texels), with the mirrored camera's frustum narrowed to it by a view offset so the culling drops what cannot show
  (`mirrorwin=0`: whole texture as before). First view: mirror 345 -> 123 draws, 11.9 -> 3.8 ms; colour pass 10.4 -> 7.4 ms.
- Build p1 (b-6396c3af73e0): first walk version redid all 2913 objects every frame (matrixWorldNeedsUpdate is left set by
  getWorldPosition, so the scene always looked dirty); fixed in p2 (flag ignored, local matrix compared as well).

- p2 (b-9f589bc46157) still redid all 2913: the scene itself has a custom onBeforeRender (city.ts, court-place.ts hooks), and
  the walk treated any custom onBeforeRender as "writes its own world matrix". p3: only drawn things (mesh, points, line,
  sprite) count, and only they are redone (their children follow only a real change).
- Known difference from three's per-pass walks: the scene's onBeforeRender hooks (court-place tickWall/lake life/gate isle,
  city lamps) run inside renderer.render after the walk; before, a later pass of the same frame walked again and saw what
  they moved; now every pass of a frame draws the matrices of the one walk (a hook's move shows from the next frame).
- p1 single pairs (off -> on): 844 first 20.9/27.9/34.8 GPU 19.8 -> 13.9/20.9/27.6 GPU 10.2; 844 Warden 7.0/20.8/27.7 GPU 6.6
  -> 7.0/20.8/20.9 GPU 5.7; 844 Gate on 7.0/13.8/14.0 GPU 6.3; 1920 first 20.9/27.8/34.7 GPU 9.5 -> 20.8/27.7/27.9 GPU 8.8.
  p2 first pair 844: off 20.9/34.6/34.8 GPU 19.0, on 20.8/27.7/27.9 GPU 7.9 (the laptop's state varies a lot run to run).
- Lock: other workers (an5, av2, Astra) loop runs back to back; mt1-run now polls every 0.2 s (it lost every race at 10 s/3 s).

- p3 (b-5f49b1974177): walk redoes 733/2913 at the first view, 767/2873 at the Warden, 406 at the Gate.
  Profiles (844, 5 s, busy ms a frame; profiler inflates): first view off 23.73 -> on 18.76 (updateMatrixWorld 2.93 gone,
  world-walk 1.63 instead; projectObject 1.25/1.31; "(program)" 3.46 -> 2.18); Warden off 9.96 -> on 10.21 (no gain: walk
  1.0 vs updateMatrixWorld 1.56 + multiplyMatrices .35). p4: walk keeps its memo on the object (no WeakMap) and compares
  the local matrix only when updateMatrix ran since (matrixWorldNeedsUpdate set).
- p3 timings (off -> on): 844 first 20.9/27.9/34.8 GPU 10.0 -> 20.7/20.9/27.8 GPU 7.3; 844 Warden 7.0/13.9/27.8 GPU 6.7 ->
  7.0/14.0/20.9 GPU 5.1; 844 Gate 7.0/14.0/20.9 GPU 7.7 -> 7.0/13.9/20.8 GPU 5.6; 1920 first 27.7/34.7/41.7 GPU 10.5 ->
  20.8/20.9/27.8 GPU 12.1; 1920 Warden 14.0/27.7/27.9 GPU 5.7 -> 13.9/20.9/27.8 GPU 9.2; 1920 Gate 13.9/20.9/20.9 GPU 4.8
  -> 13.9/20.9/20.9 GPU 3.9. Second: 844 first on 20.8/27.8/27.9, off 27.7/34.7/34.8; 844 Warden on 7.0/20.8/27.7.
- p3 calls at first view: colour pass 375 draws ~7.5 ms, late pass 97 draws ~3 ms, mirror (every other frame) 122 draws ~4 ms
  (instrumented). Late pass: its 97 draws are see-through things (made things, motes, holograms); a short list would save only
  its walk, and three's group render order and light order would have to be rebuilt by hand: not done.
- Part 4 census (main pass, first view, 2 frames): biggest groups are made things (dream-made inward-lily 43 draws a frame, 43
  materials, animated: `inward-place.ts` madeOf), an anonymous group 26 (15 materials), reeds 12, court-scene 10, made bed 10,
  promenade 9, oa-bell 9 (2 materials) ...; none is a static same-material group of ten or more: part 4 not done.
- p3 stills (capture mode, off vs on): court first/lean/water: 0-24 px over 24 (holo cone at Zip's head; looked at the crops:
  same); dark 92-297 px, door-b ~0.4 %, clear 1.3-2.2 % (thin edges and the floor's lower strip shifted: run-to-run noise or
  the one-frame hook lag; noise floor run off vs off2 pending in p4), Gate 0.3 %; Warden 18-22 %: the cutscene was at a
  different shot (the story's scene clock is not the same between runs in capture mode), so it is not a pixel comparison.

## Final (p4, build b-c8e0cdd036e9, frozen at `_scratch_review/mt1/builds/p4`): off = `&walk=0&mirrorwin=0`, on = default
One build, alternated off/on (round 2 on/off), each a fresh browser, RTX, High, live, muted. Frame interval median / p90 / p99
ms over 600 frames; GPU timer median (60 draws of __arcade.draw). The screen runs at 144 Hz, so intervals snap to 6.9 / 13.9 /
20.8 / 27.8 ms.

| place, size | off (before) | on (after) |
|---|---|---|
| first view 844x390 | 20.9/27.9/34.8 GPU 9.0 ; 20.8/27.8/34.7 GPU 18.7 | 20.8/27.7/27.9 GPU 12.4 ; 20.3/20.9/27.8 GPU 7.9 |
| first view 1920x1080 | 20.8/27.8/34.6 GPU 18.8 ; 20.9/27.9/34.9 GPU 21.0 | 20.7/20.9/27.8 GPU 11.2 ; 20.8/20.9/21.3 GPU 12.2 |
| Warden 844x390 | 13.8/20.9/27.8 GPU 6.7 ; 7.0/14.0/27.7 GPU 6.9 | 7.0/13.9/20.9 GPU 6.1 ; 7.0/20.8/76.3 GPU 5.9 |
| Warden 1920x1080 | 14.0/27.7/27.8 GPU 14.0 ; 13.9/20.9/27.8 GPU 14.9 | 13.9/20.8/20.9 GPU 8.6 ; 13.9/20.8/20.9 GPU 8.8 |
| Gate 844x390 | 7.0/13.9/20.9 GPU 7.0 ; 13.8/14.0/20.9 GPU 8.5 | 13.8/20.8/21.0 GPU 6.8 ; 13.8/14.0/27.7 GPU 6.6 (earlier p4 pair: 7.0/13.9/14.0, 6.9/7.0/14.0) |
| Gate 1920x1080 | 13.9/20.8/20.9 GPU 8.0 ; 13.9/20.8/20.9 GPU 8.0 | 13.9/20.8/20.9 GPU 7.4 ; 13.9/20.8/20.9 GPU 7.2 |
Gate rows are the g4 runs (`_scratch_review/mt1/g4-*.log`). The first p4 Gate "off" runs at both sizes and "on" at 1920 were void: by the time they measured, the run had gone on
from the Gate to its ending (39 objects visible); the probe now waits for phase 'gate' + 3 s and logs what is visible.

Profiles (5 s, the profiler slows the page; busy ms a frame / fps under the profiler):
| | 844 off | 844 on | 1920 off | 1920 on |
|---|---|---|---|---|
| first view | 24.14 / 47 | 18.36 / 62 | 27.48 / 42 | 20.64 / 55 |
| Warden | 8.82 / 108 | 8.32 / 117 | 17.64 / 72 | 15.20 / 78 |
first view 844 off: (program) 3.59, updateMatrixWorld 2.49, projectObject 1.40 ...; on: (program) 2.78, projectObject 1.32,
walk 1.11, setProgram .82. Warden 844 off: (program) 1.56, updateMatrixWorld 1.26, projectObject .45, multiplyMatrices .30;
on: (program) 1.95, walk .75, projectObject .55. At 1920 the main thread is busy the whole frame (idle .02-.05 ms a frame).

Render calls a frame: unchanged (~24 first view, 13-15 Warden at 844, 25 at 1920; most are one-draw full-screen quads).
World walks a frame: 2.5 -> 1 (first view: mirror every other frame + colour + late), 2 -> 1 at the Warden and Gate.
Objects whose matrices are rebuilt in the walk: ~750-1030 of 2913 at the first view, ~720-790 of 2873 at the Warden,
~410-490 at the Gate (people, Zip, made things, anything moving); before, all of them in every walk.
Draws (first view, calls listing): before mirror 345 (every other frame) + colour 376 + late 97 = ~645 a frame; after mirror
122 + 376 + 97 = ~534 a frame. 1920 Warden after: mirror 154, colour 215, late 44.

Which limits: at 844x390 the main thread (GPU timer 6-12 ms against 20.8 ms frames at the first view; the timer includes the
card waiting for commands, so even that is an upper bound). At 1920x1080 the main thread is still busy the whole frame and the
GPU timer is 8.6-12 ms (on) against 13.9-20.8 ms frames: the main thread is the limit at both sizes, but at 1920 the card's
share is larger and part of the main thread's "(native)"/"(program)" time is likely waiting on it.

Stills (capture mode, 844x390 and 1920x1080, `quality/mt1/`): before = `p3-off` (same code path as p4 off), after = `p4-on`,
noise floor = `p4-off2` (the before path run again). After vs before: court first/lean/water 0-24 px over 24 (holo cone at
Zip's head), Warden 2-167 px, dark/door-b/clear/gate 0.03-2 % (people, Zip's idle, the far arch); before vs before-again:
court 0.3-0.5 %, dark 1.8-2.1 %, door-b 0.8-1.3 %, clear 0.05-1.9 %: every after-vs-before difference is within the run-to-run
difference of the unchanged path. Diff images in `quality/mt1/diff-p4`, `diff-off2`, `diff-p3`. Looked at: court first (both
sizes), water, dark, the dark+door-b and Gate triples, Warden (both runs), the 1920 first-view crops.

## What each part bought
- Part 1+2 (one walk a frame, rebuilding only what moved): updateMatrixWorld + multiplyMatrices (2.5-2.9 ms a frame at the
  first view under the profiler, 1.56+.30 at the Warden) -> the walk 1.1 / .75 ms. A generic dirty check instead of freezing
  named subtrees (nothing that moves can be frozen by mistake).
- Part 3 (the mirror drawn only where the water reads it): mirror 345 -> 122 draws, ~11.9 -> ~4 ms instrumented, on the
  frames it runs (every other frame, pool within 35 m and in view). Together: first view busy 24.1 -> 18.4 ms (844),
  27.5 -> 20.6 (1920); p90 27.8 -> 20.9 and p99 34.8 -> 27.8 at both sizes; median unchanged at 20.8 (three refreshes).
- At the Warden and the Gate: within the noise (the walk saving is about half a millisecond there).
- Part 4: not done (no static same-material group of ten draws or more; the big groups are made things and people).

## Next (not done)
- The first view still takes 14-20 ms of main thread: per-draw cost of ~530 draws a frame ("(program)", setProgram,
  renderBufferDirect, uniforms) and three projectObject walks of 2,900 objects. Candidates: run the late pass from a short list
  (needs three's group order and light order rebuilt by hand); draw the mirror at a third of the frames or stop at a smaller
  distance (a look decision: Desmic's); merge or instance the made things' per-object materials (inward lilies: 43 materials).
- The scene's onBeforeRender hooks (court-place, city) run once per render call (3 times a frame); they could run once. at 844x390 and 1920x1080 (all three places), profiles, stills at both sizes, then decide on the late pass and merges.
