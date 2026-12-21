# Task AG2 notes: the arranging game's second pass

Brief: `docs/briefs/task-AG2.md`. Worker: Opus, 21 Dec 2026, on the PC. No git changes.

## Setup
- 14:03 committed 28.8 of 54.6 GB (25.8 GB free): may run.
- Runner: `tools/probes/ag2-run.sh` (lock `_scratch_review/gamelock`, released to `gamelock-done-<time>-ag2`), builds copied to
  `_scratch_review/ag2/builds/<label>`. Probe: `tools/probes/ag2-probe.mjs` (same script before and after).
- Line endings: play.ts, first-run.ts, dream.ts, zip-expressions.ts, first-words-run.ts, pieces files are all LF (dream.ts too).

## Done
- b0 = a snapshot of the game as AG1 left it, built in its own copy `_scratch_review/ag2/game-b0` (node_modules there is a
  JUNCTION to the game's own: never remove that folder recursively). List `_scratch_review/ag2/list-b0.txt` (before probe both
  sizes, drum x3, face stills, timing), queued 14:25 behind Astra's lock.
- code written (not yet run): src/kit/piece-wheel.ts rewritten (screen-sized by the short side, band layout with even spacing,
  detent, hover, shapes per kind: tablet/frame/round with a running light, no chest glow while open, no additive halos);
  pieces-place.ts: drag turns round the middle, mouse hover, mic mark by layout; first-words-pieces.ts: kind shapes, seam -.8;
  trap-place.ts: skin shader (clear + veins + grazing edge), lens held inside (patches window.__vlCameraGrid.hit while shut).
  New probes: ag2-probe.mjs, ag2-drum.mjs, ag2-timing.mjs, ag2-flow.mjs; runner ag2-batch.sh.

- b0 ran 14:47-15:01. Findings:
  - DRUM: drawn only in capture=1 (lazy) views before the play's first tick: the wheel's thread beams (unit cylinders,
    holo '#fff0c0', additive) and hoop stood at their origin = the court's middle, root visible by default. Pieces' own.
    &pieces=0 keeps it (tick replaced by a no-op, so never hidden). Live view: no drum. Fix: wheel root, threads and
    pieces-place root hidden until their first tick (b2).
  - stalls: ringing capture cheap now (10-12 ms); the BIRD capture at 1920 cost 759 ms main thread, 11 new programs built in
    the capture (compileAsync prewarm missed them). At 844 the bird was never gathered (6 s look). b2 records the names
    (gather.built).
  - face (face-b0-1920 t36..43): at refuse/give his eyes are open and on Mira but the mouth reads as a small closed smile and
    the brows barely move; at fall eyes shut and the same smile. Cause: once his voice is taken zip-v3 forces press .6 and
    open 0. Numbers changed: dread browUp .8, pucker .35, head x .08; loss pucker .3 (b2, to be watched).
  - timing (timing-b0-844): makings every 12 s; page loose at wall 55.7 s after 5 makings (game freeT > 60), caught 64.7,
    a making begun 68.1, Warden came 87.6 wall (play clock about 90): the floor held. Stills in quality/ag2/timing-b0-844.
- builds in copies: tools/probes/ag2-build.sh <label> (b1 superseded, b2 = all code so far incl. face numbers).

- b2 (15:03-15:19): drum gone in the lazy first view (quality/ag2/b2-drum-cap/first.png vs drum-cap/first.png); Zip solid
  and his own colour with the wheel open (b2-1920/07); shell: thin veined skin, city seen through, lens held inside (flow
  cam fromCentre 1.6-5.3 m at four yaws, lensHeld true); after it opens: no shell, no seal, one page on the ground,
  read by stepping on it, dark/door/gap walked (b2-flow-844). Wheel at 844 ran off the foot.
- face: ag2-face.mjs logs the shapes worn: dread at 36-41 is fully on (wide 1, frown 1, browSad 1, browUp .5, press .6 from
  the taken voice); loss at 43 (blink .75, frown 1, browSad 1). Hand-set variants (press 0, open .3, ee, pucker, frown 0)
  drawn at the same held frame look almost the same: from this profile camera the v4 mouth corner turns up whatever
  the shapes say. Numbers changed back to the supervisor's (no effect seen). Needs a three-quarter shot or stronger
  frown/browSad shapes in the model; not done here.
- b3/b4: wheel ring lifted when his chest sits low (phone): centre = min(chest, mid of row band..foot); b4 showed the band's
  foot fade inverted (smoothstep edges), only the foot pieces drawn: fixed in b5.

- b5: wheel right at both sizes. Bird capture in the main probe 773 ms again; gather.built showed five shadow depth programs
  built inside the capture (the snap ran the shadow pass the game had flagged; the shadow centre follows him). b7: the
  capture keeps the game's shadows (no shadow pass inside it); rewarm when stale. b8: counting all objects for staleness
  re-warmed the whole scene after each capture (40-50 ms frames); ringing capture met BellFrameWood's program (436 ms).
  b9: staleness = visible lamps + never-drawn visible materials.
- FINAL b9 (16:15-16:25, RTX High, 144 Hz): 844 shut 6.9/7.1/max 7.1 task 4.56 ms; open 6.9/7.1/max 13.9 task 4.60; 1920
  shut 6.9/7.1/7.3 task 3.91; open 6.9/7.1/7.2 task 3.93. Captures 6.9-11.8 ms each, none built a program, longest frame
  near any capture 41.6 ms (bell's first, 1920). Bird (stall probe) 9.5 ms, longest near 34.7. Flow 844 whole: shell
  inside, opens, page read, three ways walked. tsc clean.
- Still open: the game's own shadow pass builds depth programs when he reaches a new part of the court (450-650 ms frames
  after each teleport in every build, b0 included; once 291 ms next to the bird capture in b7): main.ts should warm the
  shadow casters at load. Dread/loss faces (see above). The main probe's bird approach is flaky (stands in the tree).

## Next
- Report.

## Measurements
