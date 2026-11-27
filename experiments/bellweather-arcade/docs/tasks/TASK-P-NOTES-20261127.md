# Task P notes (perf: bench sees more, N8AO, MSAA, culling, frame cap/res)
Brief: /tmp/claude-0/briefs/task-P.md (+ ENV2.md, audit R-perf.md #0,#1,#2,#4,#6 part)
Line endings: CRLF in painted.ts, bench.ts, townsfolk-rig.ts, world.ts, quality.ts, N8AOPass.js, settings.ts; LF in main.ts, kittest.mjs.

## Status
- [ ] 0 baseline measured (perfprobe, bench=full high+medium, check, kittest)
- [ ] 1 bench: cost switches, census, RT MB, bench=load, bench=soak
- [ ] 2 N8AO transparencyAware off + transparent layer pass
- [ ] 3 no MSAA after first pass
- [ ] 4 culling folk/leaves, mixer throttle
- [ ] 5 frame cap + resolution slider
- [ ] final checks + flow

## Log
- Supervisor msg (RTX 3060 High, DPR1.5 at 1280x720 css): arch-reveal GPU 19.76 ms (AO off saves 10.6), word-road 19.28 (AO off 9.3). Part 2 is the priority. ALSO: report N8AO's own settings cost (halfRes, aoSamples, denoise samples/radius) in draws/passes; propose look-keeping settings for an RTX A/B.
- Baseline probes running: /tmp/claude-0/P/before-{high,medium} (ROOT=/tmp/claude-0/P/out-before, 480x270, benchsec=1)
- BASELINE high full (P/before-high, 480x270, old build b-471d73bb0f3b): 3 scene renders/frame in every view (beauty MSAA + 2 N8AO transparency); draws hero 158, looking-back 178, bell 143, court 141, skiff 222, arch 433, road 464, gate 307, loom 492, chime 613, dusk 118; RT 160.1 MB (23 targets) at 480x270. Took 40 min.
- Finding: bench "contact AO" (skipAO) keeps beauty + transparency passes; so the RTX's 10 ms is the AO shader (64 samples full res) + denoise, NOT the transparency passes. New switches split them.
- Step 1 code written: bench.ts (census/drawCensus, trackTargets/memoryEstimate, runLoadReport, soak mode, benchviews filter for 1/full), main marks vl:*, switches AO transparency passes/leaf cards/world strokes/pool reflection + N8AO knobs (AO full resolution, AO 64 samples, AO denoise 8 taps, AO 2 denoise passes), painted setWorldStrokes (style texel 4), promenade reflections setter, leaves named leaf-cards. kittest +8 pass.
- Step 2 code written: src/kit/late-pass.ts (LATE_LAYER 5, sortLate, LatePass depth-copy + late layer), painted.ts uses it (late=0 URL restores N8AO auto), rayAll on all raycasters + reflector cam. URL A/B: late=0, aohalf=1, aosamples, aodenoise, aoradius, aoiter.
- Build snapshot P/out-s12 (step1+2; late=0 == step 1). batch1.sh queued: shots before/s2/s1, sub runs (5 views) s1/s2, cost-s1 (hero, late=0), load-s1, soak-s1.
- Commit plan: split main.ts by step-2 snippets (rayAll, sortLateNow, late/aoTune opts) when committing step 1.
- BASELINE medium full (P/before-medium): 2 scene renders (cloud-sea march target + screen); draws hero 116, lb 127, bell 95, court 96, skiff 159, arch 303, road 335, gate 228, loom 386, chime 497, dusk 73; RT 35.2 MB.
- Shots before (P/shots-before) vs s2 (late pass) diff: means 0.04-0.55, differences = DOM brackets timing, dither post, faint far greybox; looked at hero/arch/spark-pool/skiff crops: same look. Draws: hero 158->138, lb 178->163, arch 427->336, spark-pool 417->379, skiff 222->181, loom 476->390.
- Inventory: visible transparents are all depthWrite-off except 2-3 'Mesh [dw]' (stay in beauty); none cast shadows. Glass (Atelier_Clear_Glass) goes late.
- Face morphs far: NOT done (7 morph targets, three skips zero influences per vertex; GPU saving negligible, would visibly drop expressions) -> report.
- Steps 3,4,5 code written in tree (snapshots P/tree-s3.tar, s4, s5); frame-cap kittests pass. Step-1-only tree derived in P/split/s1 (typechecks) for the step 1 commit.
- RESTART (container restart killed runs). Audit: tsc OK. COMMITTED P1 (fcf4ba8) and P2 (amended, step-2 tree == P/split/s12) built from snapshots via update-index; both commits typecheck. Working tree = steps 3-5 uncommitted (snapshots P/tree-s3/s4/s5.tar).
- shots-s1 (late=0) == before (draws equal, mean diff <=0.07): step 1 leaves the look alone.
- Build P/out-s5 (steps 1-5, + __vlRes probe). batch3.sh queued: shots-s5, EDGE pan before/s5, psettings, fc-skiff-late (s12), cost-s5 (hero late=0), load-s5, soak-s5. Then: final full high+medium on s5, flowcheck full, npm check.
- Committed P3 (bc31c57), P4 (9e4faea), P5 (87a5ca2) from snapshots; verified: msaa on/off same build diff ~0 except animated isle/DOM (P/diff-msaa); edge pan before/after: folk present at edges, diffs = animation phase (capture mode draws rarely, so throttle runs); settings 844x390 usable, choices kept after reload; cost run shows all new switches; load report works.
- Supervisor AO request: candidates at High DPR1.5 (853x480 css): cur(64 full), s32, s16, half, half32, half16 -> all look the same (corner crops P/P/aosheet/*). Chosen: 16 samples + half res when ratio >= 1.5 (tier data aoSamples/aoHalfFrom). Committed P6 (35186a8).
- Merged main (0cd6927): conflicts resolved (style texel 6 for strokes since main uses 4,5; post call keeps LOOK bloom; adopt has sortLateNow+smoothFades). npm check = 4 x baseline. batch6: flowcheck full, ao-final config shot, after-high/after-medium full.
- FINAL (merged tree, P/out-final): flowcheck full 206/2 (2 menu checks counted the new resolution slider) -> flowcheck fixed, --only menu 10/0 incl. new Graphics check; way 6/6. npm check 4 x baseline. after-high/after-medium full runs in P/after-*; RT at 1920x1080 est 567 -> 345 MB, canvas 87 -> 23.7 MB. AO default confirmed at DPR1.5: halfRes true, 16 samples. Supervisor RTX: arch 19.76 -> 12.95 ms, road 19.28 -> 12.26. DONE.
