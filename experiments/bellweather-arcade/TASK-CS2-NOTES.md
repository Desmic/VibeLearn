# Task CS2 notes: the shots of the level's big moments

Brief: `docs/briefs/task-CS2.md`. Worker: Opus, 21 Dec 2026 (night), on the PC. No git changes.

## Setup
- Line endings: first-run.ts, worlds/first-words-run.ts, city/play.ts LF; kit/letter-blocks.ts CRLF (kept).
- Build copies: `bash tools/probes/cs2-build.sh <label>` -> `_scratch_review/cs2/game-<label>` (node_modules a JUNCTION: never
  remove such a folder recursively; remove nothing). Runner: `bash tools/probes/cs2-run.sh <list>` (lock
  `_scratch_review/gamelock`, released to `gamelock-done-<time>-cs2`), muted (voices=0 music=0 by pf2look), RTX, High, live.
- Probes: `tools/probes/cs2-way.mjs` (wo1-way + camera log at his first word, CS2_SAY=0 CS2_STILL=1 for the silent still
  player), `tools/probes/wo1-gate.mjs` (&run=gate), `tools/probes/cs2-make.mjs` (first making, "kite"), `tools/probes/gl1-blocks.mjs`.
  Evidence in `quality/cs2/<label>-<what>-<size>/`.

## Done
- read brief, ENVIRONMENT, DIRECTING, WO1/GL1/WH1 notes, sources. letter-blocks.ts is CRLF (kept).
- b0 = working tree at 23:24 (b-114dfe98e5f7), list `_scratch_review/cs2/list-b0` (23:26-). Sheets `quality/cs2/sheet-b0-*.jpg`.
  - make (844): a wide, Zip ~1/4 of the frame's height, the kite a speck at the top (camera 6 m off; the game's lens is 56 deg
    vertical at both sizes). 1920: the kite large, Zip mid-size: reads.
  - gate (&run=gate, 844 and 1920): the face lens stands between him and the Gate looking back (sea behind him, not the Gate);
    the joy pattern + full ring pulse wash his chest/face white-gold at both sizes.
  - blocks: 844 bridge-3.2 seen from the side (row end-on), lantern piled near the lens; 1920 LANTERN off the right edge.
  - way 844: his first word ("kite") by the seal's door: face lens 1.25 m toward `ahead()`: the door slab fills the left third.
- code b1 (b-ab4166d02ca1): first-run.ts near shot (chooseNear: 16 bearings x 2 sides, rays to face/chest and across the
  frame at his depth, made things off the line, turn cost; Gate: bearings off the gate line so it stands behind him; lens 30 /
  34 deg, eyes on the upper third, face on a side third), ring pulse .35 and joy only when the lens goes back; Gate answer
  always near; silent player: white at 26 s (was 9), ring stirs at 6, 12.5, 19 s. Data FIRST_RUN.aloud.near/silent/stir.
  play.ts: frameMaking wide-aspect branch (low lens, nearest range that fits him thigh-to-crown and the thing); dropLetters
  scores blocks in the camera's frame, tries further out and across the middle; blocks turn to the eye (kit letter-blocks
  `eye`, `turn`); fan ghost words drawn with lettersOfLight (item 6). tsc clean.

- b1 seen (sheets quality/cs2/sheet-b1-*.jpg): make 844 close at .8-2 s, then pulled back to 5 m as the kite rose (a passer's
  head at the frame's foot); 1920 unchanged. gate: the near shot NEVER ran (camera stayed the lens 1.25 m toward the gate; log
  fov 56 -> 34 but face info null): o.teleport inside chooseNear redraws the camera (cameraUpdate), which asks run.shot again
  while near.pending: recursion swallowed. blocks: 844 kite reads from the front; LANTERN fell onto KITE's blocks near the lens.
  1920: bridge row end-on in 3.2 still (the walker passes), kite/lantern faces turned to camera, lantern piled on kite.
  b1 way/still runs not reached (list cut to save the lock).
- b2 dbg (b-17b08a5c9782, gate 844 only) confirmed face null with fov 34: recursion.
- code b3 (b-a12df82ef177): chooseNear sets the shot and pending=false BEFORE teleporting him; frameMaking caps R at 4.4 and
  raises the frame's foot (thighs, waist, chest) before pulling back, else holds the thing's top and his head; dropLetters
  penalises landing on blocks already lying; face info logs eyeH/yaw. probe tools/probes/cs2-gate.mjs (logs fov/face each still).

- b3 seen: gate near shot still never seen: the probe's log has an 8 s stall as he answers (chooseNear ~7.9 s: rays crossed
  skinned figures' triangles, his own body included) and the nested camera call inside o.teleport saw the old faceUntil and
  ended the shot. make 844: a high-kite fallback from 4.4 m left him small. blocks: LANTERN still piled/half out.
- b4 (b-d694c0aa8b18): item 6 SEEN at 844 (quality/cs2/b4-make-844/fan.png: ride / many / flies / bigger as brushed letters of
  light, no plate). item 4 SEEN: white 22.5 s after the 'opened' step (b0: 5.2 s), wonder at the stirs; but the frame is a
  static wide where his face cannot read. b4 way crashed: play.things is a summary (members a count) -> fixed (`at`).
- code since: skinned meshes skipped, instanced as spheres, plain meshes over 40k tris as small boxes; faceUntil reset before
  the teleport; make: fit only within 3.6 m of him, fallback 2.9 m off him looking up a third of the way to the thing; blocks
  weights (seen 1.2/block + 2 if whole, overlap -.6, frame margin .8/.88); item 4 drift: from stir[0]-.5 s a no-cut slow glide
  (rate .22) to 2.2 m off him on his facing side, game lens, a step leaves it (FIRST_RUN.aloud.drift).
- b5 build is stale (bug); b6 skipped; list-b5 runs build b7 (b-c8d998e9a18a): gate x2, make 844, blocks x2, way x2, still 844,
  make 1920. Log run-b5.log.

- b7 (b-c8d998e9a18a) seen: GATE near shot works at both sizes (three-quarter, face clear, ring soft, Gate behind; 0.7 s
  hitch while chosen; the first ~1 s shows him still turning from profile: zip-motion's body lag). MAKE 844: lens 2.7-3.4 m,
  him and the kite both read to ~2.7 s. 1920 make unchanged. BLOCKS 1920: bridge row faces the lens, LANTERN laid whole across
  the frame (he stands before its middle); 844 still poor (bridge end-on at 3.2, lantern piled by the lens). WAY 844: near
  shot three-quarter, eyes on the third, but the seal's door at the right third and a 12 s stall choosing it. WAY 1920: the
  'opened' step did not come before the probe spoke (as b0): no near shot. STILL 844: white at 24.8 s after 'opened'; the drift
  chose a lens behind the door's posts (all bearings in front of him blocked).
- code b8 (b-310fac7bd1d9): instanced meshes walked only when their bounds reach him; rays cached per bearing, early out when
  the face is hidden; NEAR_TRIS 20000; six rays at the frame's edges a step beyond him. b9 (b-5720ca00a880): drift not taken
  when its clearest bearing has more than 2 blocked rays (side 1.5 rad). list-b8: gate x2 (b8), way 844, still 844, way 1920 (b9).

- STOPPED 02:43 on the coordinator's word (app restart). Runner list-b8 killed during b9-way-844 (no result); its Chrome and
  node closed; lock released as gamelock-done-20261222024243-cs2. tsc clean. b8-gate-844/1920 ran (stills in
  quality/cs2/b8-gate-*/, NOT looked at); log: near shot chosen in 482 ms (walk 4 ms: the rays are the cost; b7 was 693 ms).

## State by item (as of the stop)
1. speech back (way): near shot built (first-run.ts nearShot/chooseNear/nearNow). Seen at 844 in b7 (three-quarter, eyes on
   the third; door still in the right third, 12 s stall). b8/b9 fixes (edge rays, cheaper rays) NOT seen. 1920: never seen
   (the probe's 'opened' step comes too late at 1920 in every run).
2. Gate answer: DONE, seen at both sizes in b7 (sheet-b7-gate-844.jpg, sheet-b7-gate-1920.jpg).
3. first making: 844 seen in b7 (sheet-b7-make-844.jpg; lens 2.7-3.4 m); 1920 unchanged path, seen b7 (sheet-b7-make-1920.jpg).
4. silent player: white at ~25 s after 'opened' (b4, b7), stirs seen in the log; drift shot seen bad in b7 (behind the door's
   posts); b9 refuses a blocked drift: NOT seen.
5. blocks: 1920 seen good in b7 (sheet-b7-blocks-1920.jpg); 844 still poor (sheet-b7-blocks-844.jpg). Half done.
6. ghost words of light: DONE, seen at both sizes (b4-make-844/fan.png, b4-make-1920/fan.png). No before still of the plate.
Files edited: src/first-run.ts, src/worlds/first-words-run.ts, src/city/play.ts, src/kit/letter-blocks.ts (CRLF). New:
tools/probes/cs2-build.sh, cs2-run.sh, cs2-way.mjs, cs2-make.mjs, cs2-gate.mjs, cs2-sheet.py.

## Next
- run list `_scratch_review/cs2/list-b8` minus the two gate lines (b9 way 844, still 844, way 1920) with cs2-run.sh; look at
  b8-gate stills and the b9 ones; then 844 blocks if time; then the report.

## Resumed
- 22 Dec 02:58, model Claude Opus 5.6 (claude-opus-5-6). Audit: tsc clean; the four source files and tools/probes/cs2-* present; build copies game-b8 and game-b9 present.
- b8 gate stills SEEN (sheet-b8-gate-844/1920.jpg): three-quarter, face clear, Gate behind; the first still of the shot is his profile (body still
  turning). Choosing cost 482 ms in one frame.
- b9 way 844 SEEN (sheet-b9-said-844.jpg): stall 3371 ms (b7 12 s); face three-quarter, but a door 2 m behind him fills the frame's right half and
  the kite he said crosses the lens. First runner list-r1 (b9 way, still 844).
- code (b13, b-c1e8abdc724a), NOT yet seen: first-run.ts the look round for the near shot is a job of a few ms a frame, taken ahead (lookRound,
  gather, tickNear, commitNear, nearNow; world triangles gathered once); marks for things large behind him (near.back) and an unlit face
  (near.light); play.clearOf hides a made thing that comes nearer the lens than he is. Item 5: dropLetters lays the row for the player's own view
  yaw, court-scene.yieldLens holds the coming-in 5 s, blocks settle to .42 after 5 s or when another word falls (PLAY_STONES.settle).
  cs2-way.mjs: locks and exchanges retried until done, GAP lines (longest frame gap with no still taken), CS2_STOP=1, CS2_AT, CS2_PAUSE.
  Runs: _scratch_review/cs2/list-r2, log run-r2.log.
- b9 still 844 SEEN (sheet-b9-still-844.jpg): BAD: no clear drift, then the old face lens stood at his back for 17 s; 1.26 s freeze choosing.
  b13 gate 844: chosen in 18.5 ms over 6 slices, worst 4 ms (b8 482 ms). b13 blocks 844 SEEN (sheet-b13-blocks-844.jpg): BRIDGE, KITE, LANTERN
  read from the front, old words small; the first drop's shot left Zip cut off in the corner.
- code (b15, b-349bfa61d35c), not yet seen: the quiet shot (item 4) is now a cut to his face from the clearest side and a slow push in, taken
  once he has stood 2.5 s; speaking in it pushes on in with no second cut; the drop's shot holds him waist up with the row beyond;
  zip-motion/zip-v3 settleTurn (the body is at its heading on the cut's first frame). List r3: b15 blocks x2, still 844, north 844 (speaks further
  on: CS2_AT). List r2 still running b13 way 844, way 1920.
- b13 way 844 SEEN (sheet-b13-said-844.jpg): GOOD: his face three-quarter, lit, framed by the open doorway, the kite whole beside him; the cut 66 ms
  after he speaks, longest frame gap 22 ms (b7 12 s, b9 3.4 s); the look round 51 ms over 15 slices. The white came 1 s after the lens went back
  -> FIRST_RUN.aloud.linger 4 s (b16). List r3 now b16.
- b17 (b-7990a062496b): item 3 at wide aspect: after 1.6 s a cut in to his face (play.ts frameMaking). List r3 = b17 make 844, blocks x2, still 844, north 844, quietsay 1920 (stands 9 s in the quiet shot, then speaks).
- b13 way 1920 SEEN for the first time (sheet-b13-said-1920.jpg): GOOD: three-quarter in the open doorway, eyes on the lens side's third, delight
  reads; cut 73 ms after he speaks, longest frame gap 18 ms. The probe's locks are now retried. White cut in on the shot's end: linger (b16) mends.
- b17 make 844 SEEN (sheet-b17-make-844.jpg): the cut in to his face at 1.6 s reads (head ~80 px of 390, b7 ~25-30); the kite had risen out of the
  frame's top by .6 s (PL4's +2.2 m) -> b18 (b-d688d7a27f0e) holds the first flier at 2.2 m while the shot lasts, then lets it rise. b17 blocks 844 SEEN
  (sheet-b17-blocks-844.jpg): BRIDGE/KITE/LANTERN whole and facing, old words small, Zip whole in the drop's shot. Weak: SW1's caption lies over
  letters; the pink streamer of the "long" sign crosses LANTERN. List r4 = b18 make 844, gate 1920.
- b17 blocks 1920 SEEN (sheet-b17-blocks-1920.jpg): good, all words whole and facing; he stands before LANTERN's T.
- b17 still 844 SEEN (sheet-b17-still-844.jpg): GOOD: ~3 s after his voice is back a cut to his face by the open door, the lens closing 2.7 -> 2.0 m
  till the white (23.4 s after the probe's 'opened', ~31 s after the seal is won); wonder at each stir; longest frame gap 39 ms (b9 1256 ms).
- b17 north 844 SEEN (sheet-b17-north-844.jpg): GOOD: he walked on ~7 m and spoke there: his face lit against the wave, three-quarter from the
  first still (settleTurn), the wide with the kite holds after it (linger). Frame gap 21 ms.
- b17 quietsay 1920 SEEN (sheet-b17-quietsay-1920.jpg): GOOD: the quiet shot in the doorway; he speaks in it and the lens goes on in (no second cut),
  frame gap 16 ms; the kite is in the wide after. b18 make 844 SEEN (sheet-b18-make-844.jpg): GOOD: kite whole beside him, then his face.
  b18 gate 1920 SEEN (sheet-b18-gate-1920.jpg): GOOD: three-quarter from the first still.

## Final report (22 Dec, 03:55; build b18 = b-d688d7a27f0e = the working tree; tsc clean)
Evidence: quality/cs2/. All on the RTX in Chrome, High, muted.
1. Speech back: DONE. sheet-b13-said-844, sheet-b13-said-1920, sheet-b17-north-844 (spoken 7 m on), sheet-b17-quietsay-1920. Longest frame gap as he
   speaks: 12 s (b7), 3.4 s (b9) -> 16-22 ms; cut 65-75 ms after he speaks. White after his word: 1 s -> 4 s at least after the shot (aloud.linger).
2. Gate: DONE. sheet-b13-gate-844, sheet-b18-gate-1920. Choosing 482 ms in one frame -> 18.5 ms over 5-6 frames, worst 4.5 ms.
3. First making: 844 the pair, then a cut to his face at 1.6 s: sheet-b18-make-844. 1920 as it was: sheet-b7-make-1920.
4. Silent player: DONE. sheet-b17-still-844, sheet-b17-quietsay-1920 (first 9 s). Freeze 1256 ms -> at most 39 ms.
5. Blocks: DONE. sheet-b17-blocks-844, sheet-b17-blocks-1920.
6. Ghost words of light: DONE earlier (b4 fan.png).
Files: src/first-run.ts, src/worlds/first-words-run.ts, src/worlds/first-words-play.ts, src/city/play.ts, src/kit/letter-blocks.ts (CRLF),
src/court-scene.ts (yieldLens), src/zip/zip-motion.ts and zip-v3.ts (settleTurn); tools/probes/cs2-*.
Weak: the line's caption (SW1's) lies over KITE's T and most of LANTERN at 844; the pink streamer of the "long" sign crosses the lens near LANTERN; he
stands before LANTERN's T at 1920; what he made is hidden while it is nearer the near lens than he is.
Not seen: true-speed motion, sound, the silent wait to the white at 1920, the Gate at 844 after settleTurn, the make at 1920 since b7.
