# Task FL2 notes: the opening film re-shot in the rebuilt place

Brief: `docs/briefs/task-FL2.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20-21 Dec 2026.
Build, don't test: tsc, build, watch on the RTX at 844x390, High, muted, one window (lock `_scratch_review/gamelock`).
OA1 (place) and AN4 (people) active in the same tree: their files are not touched.

## Read
Brief; ENVIRONMENT 20 Dec block; OPENING-STORYBOARD; FL1 notes (all); OA1 notes (the wall now rises EAST of the court,
level-owned `window.__vlLakeWall`, lake sheet at y -56, rail at x 8.95); ZC5 (v4 lids are bones LidL/LidR, close .7879 rad
in zip-v4.json; expressions neutral, delight, wonder, joke, effort, loss, resolve; no closed-eyes expression); PM3, AN3
(film crowd clips); my files opening-film.ts, film/track.ts, set-pieces.ts, film-sound.ts, first-words-film.ts; also
film/cast.ts and gathering.ts (AN4's now). main.ts order: zipRig.update -> ... cameraUpdate -> tickMood (the film's frame
rides __vlMood.tick) -> render.

## Tools (mine)
- `tools/probes/fl2-run.sh <probe> ...`: build (unless FL2_NOBUILD=1) + run under the game lock, released as `-fl2`.
- `tools/probes/fl2-film.mjs`: the film live at true speed; frame times per board and per second (no screenshots while timing);
  `--cast 1` keeps one screencast frame per film second (CDP screencast, no stall); `--at` seeks stills (capture mode).

## Supervisor, mid-task
AN4 finished (f0508ad): `src/film/cast.ts` and `src/film/gathering.ts` are mine now. Fix: the same face three times in the
widest frames (34.5, 45, 51 s). OA1's lake material may fail to compile ('vViewPosition'): not mine; re-shoot after their fix.

## Look first (before: quality/fl2/before-shots, live, a screenshot each film second; 844x390 High RTX, muted)
- Board 2 (9-19): lens 600 m north of the city, under the cloud, looking south: the wall a diagonal strip on the left, the lake
  a hard-edged flat blue wedge across the clouds, the city small in the middle, a ringed planet. Not the paintings: no wall
  bending overhead, no court, no tree, nothing small for scale.
- Board 3 (19-34): she walks to the south rim with the wall behind (good backdrop); white fog blobs at the left; the bridge
  runs out south over the cloud toward the old city's purple towers (the old style); the court from above, busy, cluttered.
- Board 4 (34-44): the cheer is seen (34-38, mixed clips); the tower is a white glowing mass beside him (bloom); the close-up
  lens is behind him: the back of his white head, his face turned to the tower away from the lens.
- Board 5 (44-60): court wide crowded top-down; faces shot OK; the up shot a blown-out ball; built in a band (no face read);
  the tie: Zip mid-stride, looking sideways, the child's back to the lens, no hands at his neck; then the lens backs out.
- Hand-over (60-61.8): behind Zip, tree top-left, wall right; the word line, stick and pause pop in at once.
- Screencast frames (CDP) went stale in the background window: not usable; screenshots stall the page (0.5-1.7 s), so look
  runs and timing runs are separate.

## Frame time, before (same probe later)
- Live, no screenshots (quality/fl2/before-time, rAF gaps): 6.9 ms median every board (the 144 Hz screen) — rAF gaps do not
  see the game's own frames (the touch frame cap); probe changed to time the game's steps (sky tick to sky tick).
- Long frames, live: board 1 at 2.1 s 639 ms (setup under the black), 9.8 s 97 ms (board 2, the mist), nothing in board 5
  (max 13.9 ms) without the recorder or screenshots.
- GPU per drawn frame at seeked moments (before-gpu, capture mode, 24 draws each, median/p90 ms): 12 s 20.3/440 (first draws),
  15 s 13.6, 18 s 13.0, 22 s 16.7/23.3, 26 s 5.2, 30 s 11.1, 36 s 10.1, 40 s 9.5, 43 s 8.3, 46 s 17.9/22.0, 50 s 10.3,
  53 s 16.1/17.6, 57 s 8.5, 59 s 13.1. Heaviest: 46 (court wide over the crowd) and 22 (south rim with the wall and fog).

## Done (round 1, in my files)
- Board 2: new lens: up through the cloud south of the court looking north, the lake and wall on the right, over the south rim.
- Board 3: she steps off the east rim (south of the rail) out over the lake toward the wall; the lens comes in front of her
  face for the word (fov 31), then back and out; a cut back to the court for the carriers (court3).
- Board 4: re-blocked: tower (3.1 m, clear glass, gold hearts, little self-light) at his front-left; the lens south-west of him
  so he looks three-quarters toward it; the crowd on the tower's far side walks off west behind him.
- Board 5: eyes shot (55.6-59.6) anchored to his eyes: lids held shut from the build (his LidL/LidR bones, close from
  zip-v4.json), open at 57.0 over .9 s, wonder 57.15, the breath 57.7; tie 59.6-62.6 side-on, he stops acting, looks down at
  her, smiles at her laugh (61.35), looks up and out (62.0); streams: ~60 threads of evenly spaced points, larger in flight;
  the town dims deeper (.38) and warms as he forms.
- Hand-over at 62.6 over 2.4 s; the play's interface fades in over 1.6 s; the film no longer double-ticks the level's wall.
- No face twice: cast.faces() at each cut leaves out crowd members whose model is already in the frame facing the lens.

## Timing changes (for the listening review; film-sound.ts unchanged, its cues follow the data)
- Hand-over 59.0 -> 62.6 (blend 1.8 -> 2.4 s): the film is 3.6 s longer (to 65.0).
- Board 5: eyes close-up 55.6-59.6 (new); child walk 55.2-57.0 -> 57.9-59.6; tie 57.0-58.2 -> 59.8-61.2 (the child's laugh
  sound at the tie's end: 58.2 -> 61.2); wonder 58.4 -> 57.15; the breath (made) 56.2 -> 57.7; hands look removed.
- Board 3: a cut at 28.6 (court3); the far bread carrier 19-27 -> 21.5-29.5. Board 2 and 4 times unchanged.

## Next

## Measurements

## Rounds (quality/fl2/r1..r4-shots: a screenshot each film second, live, 844x390 High RTX, muted)
- r1: board 2 flew through the south rock under the court (city-underside-b at z 48); the tie lens cut his head off; board 4's
  tower still a mass in the close-ups; the build a white disc. r2: board 2 west of that rock; tie lens anchored in front-side
  of him (scarf, smile, her hands up at him: s0060-62); tower .6 scale. r3: board 4 close-ups as a reverse from beside the
  tower: his face carries it (s0041, s0043); a walker crossed the lens at 42 s (moved the round's near two and the exit).
- The word "across" at 20-22 s did not read against the bright cloud behind her: warmer colour, higher arc (r4 to check).
- The gathering: ball opacity .62 and spent sooner; point colour 1.4 -> 1.05, core 2.2 -> .95; point size capped at 7 % of
  the screen height (r4 to check the build and the up shot).

## Frame time (same probe, mood-tick gaps, live, no screenshots)
- r3 844x390: median 6.9 ms every board (the 144 Hz screen), p95 8.4-10.0, max: board 1 449 ms at 1.8 s (setup, under black),
  board 2 84 ms at 9.74 s (the iris opening), boards 3-5 14-19 ms. No board 5 hitch without screenshots or a recorder:
  the earlier 1.4-1.7 s board-5 stalls are page.screenshot stalls (they appear only in the --shots runs).
- r3 1920x1080: median 6.9 ms every board, p95 8.4-9.5 ms, max 22 ms; no frame over 60 ms.
- The seek-mode GPU numbers (13-20 ms) are synchronous draws in capture mode, not live cost; live the game holds the screen rate.
- Warm-up added at film 3.5 s (renderer.compile from the rise's first lens) for the 84 ms at 9.74 s (r4 to check).
- Tap-to-skip at 30 s: handed 1.3 s later, the same play view (r3-skip/after.png); no frame over 66 ms.

## r4-r6 (last)
- r4: board 4 close-ups clean (s0041-43: his face, no walker, no tower); board 5 build still glares (the pour from above).
- r4 found my own slip: a comment had swallowed `word.add(wordGlyph)` (fixed). r6 (seek 21.0): the word's warm glow now shows
  over the parapet, but the letters do not read: OPEN.
- 1920x1080 stills (r4-1080/sheet1.jpg) look right; tap-to-skip lands in the play view (r3-skip/after.png).

## Next
- The word "across": letters legible at 20.5-21.5 (glyph vs glow; maybe a darker backing or lens nearer the arc).
- The build (52-56 s) and the up shot (50 s): the pour still blooms white over him.
- The play camera's first view has the tree left but the sails, not the wall, on the right (main.ts/story, not mine).

## Second pass (coordinator, after e4e510a): r7-r9
- Forming: the points' and ball's own gain falls while held (to .25) and landing; ball .3, band .45; body reads feet up (r8 52.5-55.4).
- Word: held toward the lens and to its side, large, the glow fainter, turned to this frame's lens (cast.aim); reads at
  844x390 (r9/t21_2.png, soft); at 1920x1080 it runs off the right edge (r9-1080/t21_2.png): OPEN.
- Dawn: afternoon mood at full until 13 s, plain morning by 20 s (r8 t0011 warm, t0015 day).
- Eyes: he turns west for 55.6-59.6 s, the lens west of him: the wall of water behind; tie lens front-left: wall and arch behind.
- Board 3 court: one eye-height shot 28.6-34 from the south-east rim, out to her on the bridge (r9 t0030).
- Hand-over yaw: pose test r8-yaw: yaw -0.35 (Zip turned with it) puts the tree top-left, the wall right, the path ahead.
- 9.74 s: 100-107 ms with and without warm-ups; both warm-ups removed (the off-screen one stalled 20 s at 4.5 s).

## Third pass (after 1968f8f): r10, r11
- Word: plain warm letters (the glyph's canvas, MeshBasicMaterial, no scan lines, thin glow .16), placed and sized from the
  frame in cast.aim (40 % of the frame's width, above her face, between her and the lens). Lens out over the lake east-south-
  east of her: the court's garden and the great tree behind. Posters r11/t21_1.png, r11-1080/t21_1.png.
- Tie lens panned left, fov 31-30: no old isle at the right edge (r10/t0062.png).
- Up shot: swirl radius .18-.43 -> .3-.85, core colour .95 -> .7, held gain floor .12 (r10/t0050.png).
- Lids: drive now slerps from the rig's own lid pose toward shut (no pop at the end of opening). At 58.5 s the lids are not
  touched by the film (opening ends 57.9 s): the r9 smear was the model, and r10/t58_5.png reads clean on ZC5's current face.
  ZC5's `closed` expression is not in its notes yet.
- 9.74 s (r10-info, r11-info, r10-prof): one 95-99 ms step; in it no new program, texture or geometry, the same visible meshes
  (515) and draw calls, no city-shadow or sky-probe rebuild; JS self time small (the profile is all native "(program)").
  Ruled out: shader compile, texture upload, geometry upload, visibility change, city shadow, sky probe. Not found; stopped.

## Fourth pass (21 Dec): the eyes through ZC5's `closed`
- cast.ts board 5: the lid-bone slerp (and its zip-v4.json read) is gone. Each frame from the film's time: from the build's
  start (C.birth.start + build, 51.0) to E.open (57.0) the rig is held at express('closed', .3) if it is not already;
  at 57.0, if still closed, express('wonder', E.opening = .9). Not a one-off cue, so a seek or a late frame lands right.
- Timing change: the separate wonder cue at B.feel 57.15 (.6 s) is folded into the opening (wonder from 57.0 over the
  rig's .9 s blend); a second express would have restarted the blend. Lids and wonder now move together. B.feel unused.
- fl2-film.mjs `--lead S`: seek S s early and play to the mark in .05 s steps, so the rig's blends are as in play (a bare
  seek catches an expression at its first frame: r12/second-try-nolead shows open eyes at 56.5 for that reason only).
- r12 (1920x1080, --lead 1.5, RTX, High): 56.5 shut, 57.2 half open, 57.5 open with wonder, 58.5 open; no pop, 0 page
  errors. The shut lids read pale (ZC5's repaint pending).
