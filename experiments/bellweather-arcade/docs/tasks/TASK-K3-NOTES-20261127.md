# Task K3 notes (the camera never collapses onto props), worktree /tmp/claude-0/wt-cam3, branch cam3
Brief: /tmp/claude-0/briefs/task-K3.md (ENV2.md first). Scratch: /tmp/claude-0/K3/.
## Status
- [x] 1 measure (tools/framing.mjs: lens distance, close-in-the-open seconds, Zip seen/share; gate + gatepath + wall segments) + before numbers
- [x] 2 low props looked over
- [x] 3 arches and overhead beams (committed with 2: one mechanism)
- [x] 4 real walls still work (no code change needed; verified by the wall segment)
- [x] final checks (tsc, check 4 ✗, kittest, full flowcheck)
## Log
- baseline build snapshot /tmp/claude-0/K3/out-before (HEAD a68bdbb, unchanged src)
- probe: framing.mjs samples now carry lens (camera to his head, 1.5 m up), seen (5 points of him in frame and unhidden; 0 when he is ghosted), share (his box's share of the screen), walled (a tall surface 2 m behind him at 3 of 4 heights: the camera may come in there). Summary: close2Secs/closeRunSecs/close1Secs/minLensOpen (open only), lostSecs, seenMean, shareMedian, wallClose2Secs. New segments: gate (the RTX keys walk: W 6 s, W+D 3 s, W+A 3 s, W 3 s; stick the same on touch), gatepath (fixed lines under the bell frame, past the poster, round both court planters). Keyboard input steers WASD.
- explore (old build, 1280x720 keyboard, High, /tmp/claude-0/K3/explore.log + explore-sheet.png): the "town gate" on the RTX walk is the crafted portal (conservatory entrance, z~0): lens 6.07 -> 1.96 m (grid hit 0.37 m) passing under it, then the old CAM_OVER rise; in the court (x 4.5, z -10.4) the lens sits 2.3 m over the planter for ~2 s (grid hits 2.2-2.4 m: the planter tree's limbs/trunk). Software timing is not the RTX's (it showed 0.35-1.1 m), same places.
- design (v1, v2): kit/camera-class.ts (rules by height/size), camera-grid.ts classes each piece's cells from its own column runs: low (top <= 2.0 m, and the piece low as a whole or the run under the knee 1.2 m) -> looked over; over (>= 2.1 m clear under it) -> duck; else solid. Floor rows (<= 0.4 m) always solid. Pieces with a sight-dither material (posts, trunks, bell frame) hold no camera except their overhead runs (v2). Raycast solids: drawn pieces the grid rasterised -> grid's; invisible proxies in the town by box (low/over/slender <= 0.7 m wide -> not solid). main.ts: duck (lens drops so the line passes under the first overhead thing; at once, back at 2.5/s), rise (lens out of a low thing), a guard that also passes under overhead, and low pieces above the knee (signs, boards) get a clearSight dither copy of their material. ?lookover=0 = before. Builds: /tmp/claude-0/K3/out-v1, out-v2.
- BEFORE 844x390 touch High (out-before, /tmp/claude-0/K3/fr-b-844, sheets sheet-gate/gatepath/court/planters/wall.png):
  gate: close2 1.25 s, close<1.2 m 1.0 s, longest run 0.75 s, min lens 0.30, lost 1.0 s, seen 0.92
  gatepath: close2 1.5 s, close1 0, min (open) 1.28, lost 0.25 s, seen 0.94
  court: close2 1.5 s, close1 1.25 s, min 0.30, lost 1.25 s, seen 0.73
  planters: close2 1.5 s, close1 1.25 s, min 0.30, lost 1.25 s, seen 0.93
  wall spots (backing 3.5 s): end lens 2.61/0.30/5.86/3.87/5.12/0.30, max step per 0.1 s 0.65/0.28/1.17/1.15/0.91/..; lens behind (game) 0 everywhere, raw behind 0/0/4/2/0/..
  sheet-gate: #18 lens 0.64 against a bell-frame pillar (pavement only), #30-32 lens 0.30-0.59 at the court planter's tree (sky / hat, Zip gone) = the RTX frames.
- session restart killed queued runs (diag/find, fr-a-1280-v3, planters/wall of fr-a-844-v3). Audit: tsc clean; uncommitted = parts 2-3 code (camera-class.ts, camera-grid.ts, main.ts, kittest).
- v3 (out-v3: + directed shots/story cameraClear and __vlDebug.clear keep everything solid via firstCameraHit(...,all) and the grid's all-surfaces copy) AFTER 844 (fr-a-844-v3): gate close2 1.25->0.25 s, close1 1.0->0, min 0.30->1.96, lost 1.0->0; court close2 1.5->0, min 0.30->4.93, lost 1.25->0; BUT gatepath close1 0->0.75 s, min 1.28->0.47 (at the festival poster, x 3.96 z -5.93: camDist 0.45 = a centre-ray hit ~0.6 m behind him) and gate npcMax 0.38->0.77 (a townsperson by the lens in the court, now that the lens no longer collapses onto the tree).
- diagnosing: __vlDebug.camRay() hook (debug only) + framing --ray 1; jobR = find meshes at the z~0 solid on the gate walk and at x 3-4.2 z -5.6..-3.2, then gate,gatepath 844 with rays (out-v3b).
- FOUND (find.mjs on v3b): the "solid" at z~0 x -1..0.6 up to ~3 m on the gate walk is the cloud sea's mesh (ShaderMaterial, a quad its shader places): at High (sea on) the camera grid rasterised it as a phantom wall at the town's origin; old build too (the 0.37 m hit at z -0.57). v4: the classed grid skips ShaderMaterial geometry (the old grid, ?lookover=0, keeps it so the A/B is the camera as before).
- gatepath 0.47 m (v3) at x 3.96 z -5.93: the crafted portal's east jamb (Ceramic_shell, x 3..4.6, z -5.2..-2.6, a ~1.2 m pillar) 0.7 m behind him: a real solid, the camera comes in (before, the route passed it at 1.16 m). The probe's geometric "walled" misses this curved shell, so it counts as "open".
- gate npcMax 0.77 (v3): a townsperson between lens and Zip on the south rail; K2's people rule brings the lens to its 2.2 m floor, behind them. Before, the lens sat at 0.4 m with Zip unseen (seen 0); now Zip seen 0.8-1. Probe adds npcVis (cover of people as drawn, fade < 0.5 = none). Left for K2/supervisor.
- jobA queued: v4 after runs 844 + 1280, ?lookover=0 and ?frame=0&slide=0 gate runs, npm check, full flowcheck (out-v4).
- jobA (2 h background limit, mostly queue) was stopped during the 844 run after gate; split into j1..j4 with flock -w (j3/j4 got no lock in 95 min -> j5).
- AFTER v4 (out-v4, commit 5403621), 844x390 touch High (fr-a-844-v4 gate, fr-a-844-v4b rest):
  gate close2 1.25->0, close1 1.0->0, min 0.30->2.68, lost 1.0->0, seen 0.92->1.0, npcMax 0.38->0.16
  gatepath close2 1.5->2.0, close1 0->0.75, min(open) 1.28->0.30, lost 0.25->0.75: every close frame within ~1 m of a real solid (portal east jamb, wing wall/planter gap, atelier corner, passage by the west jamb); the probe's straight-back "walled" misses side walls and the curved portal shell. No prop/arch/sign frames.
  court close2 1.5->0, close1 1.25->0, min 0.30->4.93, lost 1.25->0, seen 0.73->0.92
  planters close2 1.5->0.25, close1 1.25->0, min 0.30->1.75, lost 1.25->0, seen 0.93->1.0
  wall spots: lens behind (game) 0 and raw 0 at all 6 (before raw 4 and 2 at two spots); at walls right behind him the lens comes in to 0.30 as before; max step per 0.1 s 0.65/0.28/0.69/0.36/0.92/0.09 (before 0.65/0.28/1.17/1.15/0.91/..)
- AFTER v4 1280x720 keyboard High (fr-a-1280-v4): gate close2 0.75->0, close1 0.25->0, min 0.68->2.61, lost 0.25->0; court close2 4.25->0, close1 4.0->0, min 0.30->5.86, lost 4.0->0, seen 0.55->0.93; gatepath close2 3.75->1.5, close1 2.0->0.5, lost 2.0->2.25 (the keyboard walker ping-ponged 46 s at the court planter's west edge, a waypoint on the walk edge with 8-way keys; all close/lost frames are by the portal jamb or along the atelier wall, mostly walled).
- static: tsc clean; npm check 4 baseline ✗ only; kittest 0 failures (13 new camera-class tests).
- full flowcheck --input touch on out-v4: 232 passed, 0 failed, 0 warnings (/tmp/claude-0/K3/flow/report.md).
- A/B on v4 (844 gate): ?lookover=0 -> close2 4.25 s, min 0.30, lost 1.5 s (the old camera, collapse back); ?frame=0&slide=0 -> no collapse (min 3.41), Zip centred (third 0%), no page errors.
- 1280 wall spots: same as 844 (lens behind 0, raw 0 at all 6).
## Status: parts 1-4 done, checks done; report sent. Open for the supervisor: motion on the RTX (duck/rise feel), people by the lens now that it stays back (gate 844 v3 run npcMax 0.77; v4 runs 0.16-0.19), the probe's walled test misses side walls/curved shells.
