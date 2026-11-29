# Task K5 notes (the camera stops fighting you; aim follows where you face), worktree /tmp/claude-0/wt-cam5, branch cam5
Brief: /tmp/claude-0/briefs/task-K5.md (ENV2.md first). Scratch: /tmp/claude-0/K5/.
## Status
- [ ] 1 measure (tools/framing.mjs) + before numbers (town, gate, court, isle; touch + keyboard)
- [ ] 2 no auto-swing while steering
- [ ] 3 story shots never clip
- [ ] 4 turn toward the goal; taps don't spin or walk to edges
- [ ] 5 aim follows where Zip faces
- [ ] final checks (tsc, check 4 x, kittest, full flowcheck)
## Log
- start 29 Nov 07:20. Lock held by a critic playserver run (07:11). Fresh start (no notes before).
- critic2 shots: /tmp/claude-0/K5/critic2-attack.png (#31: lens under the court awning, top third beige, attack shot 6), critic2-arch.png (#35 after "Turn toward the goal": Zip faces the lens; #37 portal jamb fills half; #39 room .48 rad + whisker .17 rad turned the view into a corner, Zip off screen).
- causes read in code: view turns by itself from glance (new goal), reveal ease (arch), whiskers, room slip absorbed while walking, tap-walk yaw follow, steer assist after the arrow, and the K2 shoulder (it ROTATES the look ~21 deg landscape, side flips with sideways walking). Move bearing = camera POSITION bearing (facadeMoveYaw), not the view.
- rise/sink: the drift words fan round Zip relative to the CAMERA (echo.ts want = fwd/side of camera), and the pick is by camera look from Zip (+ sticky 0.6 s): standing anywhere gives the same angles; the shoulder's look rotation puts the same one centred.
- part 1 committed 30b2bb9 (probe: swing/flips/mismatch/turnBy in every walk segment; new segments attack, arch, goalturn, taps, aim). Before build /tmp/claude-0/K5/out-before = HEAD 1c5c132 (bearing hook only). j1 (before 844 touch: attack,arch,aim,taps,goalturn then town,gate,court,isle) queued 07:18 behind the critic playserver (07:11).
- code written meanwhile (uncommitted, not yet measured): part 2 steady camera (main.ts; kit/steady-follow.ts: lazy follow once per push, shoulderOffset), part 3 clearShotLens (main.ts; story.shotSolids), part 4 tapGround + Zip faces the goal on the arrow (main.ts), part 5 pickFacing (kit/target.ts; echo.ts, island.ts, story.ts zipYaw). Switches: ?steady=0 (parts 2+4), ?shotclear=0 (3), ?aim5=0 (5). kittest 0 failures (13 new). out-p2 = part 2 only (early).
- (session restarted ~07:45; j1 killed before it ran. Audit 09:44: tsc clean, worktree intact.)
- jA (09:44-10:17) 844 touch High, before vs c1 (all parts):
  aim (rise/sink, 12 trials): offered sink 12/12, want ok 6/12 -> c1 9/12 (fails: two 10 deg ambiguous facings, one Skiff in front). Score now facing + half the view angle (c2).
  taps (isle boards): at board 0/4, at edge 3/4, turn max 68.6 mean 28.4 deg -> at board 4/4, edge 0/4, turn mean 15.1 (max 56.8 = the isle greet line after the first tap, not the walk); sea tap: before nothing, c1 walks 1.6 m to the rim rail it met (a thing standing up).
  goalturn (arrow shown 5 of 8): arrow cases goalOff 5/7/12/21/21 deg, zipBack 5/7/78/21/21 -> goalOff 0 and zipBack 0 in all 5.
  attack film: 0 clip frames both (critic's slab not reproduced from beat=attack's own spot) -> attack6 segment added (Zip at the critic's spot in the last shot).
  arch: reveal fires both; swing max 28.3 -> 10.2 deg/s; c1 had 1 near frame (0.43 m, the arch's east jamb beside the shoulder-offset lens) -> shoulder now keeps 0.9 m room round the lens (c2).
- jB queued 10:25: attack6 before/c2, c2 arch+aim, then town,gate,court,isle before and c2.
- commits: 6403bd9 (parts 2-4), 242cee9 (part 5), probe attack6, then the guard fix (c6 build).
- jB/jC results (before -> after; 844 touch on c2/c4, 1280 keyboard on c4): see final report. ab-off (steady=0&shotclear=0&aim5=0 on c4) reproduces before: gate swing 8.14 (before 8.54), metres 27.8 (=), attack6 1 clip frame (=), aim sink 12/12 (=).
- c4 found: a one-frame lens pop to 0.3 m (keyboard town, 4.18,-3.31): the guard pulled in when the shoulder step's line met a pole -> guard first drops the shoulder step (c6). c4 attack6: the lens pulled in to Zip's shoulder by the line guard counting the skiff -> guard uses the still town only (c5/c6).
- jC hit the 2 h background limit during the frame=0&slide=0&lookover=0&folkfade=0 smoke run (killed mid-gate) -> jE requeued on c6. The c4 flowcheck was stopped by me (superseded by c6).
- jD (13:16): c6 844 attack,attack6,town,arch; c6 1280 town; full flowcheck on c6.
- (session restart ~13:30 killed jD/jE; audit 14:15: one uncommitted notes change, committed; git merge main: up to date.)
- c6 844 town (jD partial): swing mean 2.97, p95 9.3, max 27.4, flips 0, lost 3.0 s, minLensOpen 1.37 (c4's pop fixed: no lens pops).
- c7: shot line guard walls only. c7 attack6: the (1.2,-9.6) frame back at the pilot stone (0.28 m, near .23): the stone is not a camera solid -> shotSolids = the whole speech-puzzle group (c8, commit).
- flow7 on c7: 241 passed / 13 failed: all from the build copy lacking node_modules ("Cannot find package 'three'", and the segments that load modules) -> out-c8 has the node_modules symlink (brief's rule I missed). jG (c8: attack, attack6, full flowcheck, frame/slide/lookover/folkfade=0 gate smoke, keyboard town) queued 15:05 behind 5 other workers' jobs.
- jG on c8 (final build, HEAD after the shotSolids commit): attack 0 clip frames; attack6 0 clip (the stone frame 0.28 -> 0.55 m, lens lifted 0.27 m); full flowcheck --input touch 361 passed / 0 failed / 0 warnings (/tmp/claude-0/K5/flow8); frame=0&slide=0&lookover=0&folkfade=0 gate: runs, no page errors, Zip centred; keyboard 1280 town: swing mean 1.04, p95 5.3, max 12.2, flips 0, no lens pops, minLensOpen 0.71, BUT stuck 33 s / gave up 11 legs: the probe's 8-way key walker ping-pongs against a wall at (4.25,-3.31) (before: 0 s, the auto-swing used to knock it free). Flagged.
## Status: parts 1-5 done and measured; final checks done (tsc, check 4 x, kittest 0, flowcheck 361/0). Report sent.
