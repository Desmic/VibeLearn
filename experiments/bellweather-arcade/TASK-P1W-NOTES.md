# Task P1-W notes: words a thumb can pick, shots that give the view back, framing for a 1.05 m Zip, cards clear of faces

Brief: `/tmp/claude-0/briefs/task-P1W.md` (env ENV4). Worktree `/tmp/claude-0/wt-p1w` (branch p1w, off main f2aab5f), scratch
`/tmp/claude-0/P1W`. Base build b-d94ded0355c3 frozen at `/tmp/claude-0/P1W/base/out`.

## Measures (same scripts before and after)
- `tools/pathprobe.mjs` (blind run 48's path): now also Zip's frame share and head room per directed shot and in the follow
  view, and the unasked turns counted with a shot once and its return to the view before never (`unaskedShotOnce`).
- `/tmp/claude-0/P1W/tools/p1w.mjs` (scratch): --mode words (every tappable floating word: centre gap, box gap, tap
  targets overlapping), follow (share at the start zoom, clear ground), cards (Gate card vs face; lab cut-in vs console head).
- Runner: `/tmp/claude-0/P1W/measure.sh <label> <root>` (locks via run.sh); results in `/tmp/claude-0/P1W/m-<label>`.

## Done
- first pass of parts 2-6 in code (commit 'WIP'), checked only by tsc and the scratch probe on build b (/tmp/claude-0/P1W/m-b):
  words in a row across the view + box+12 px tap targets + dimming (echo.ts), flowcheck skiff taps on the word's box; shots give
  the view back (main.ts preShot); followZoom from ZIP_FORM; card avoids the speaker's face (guide.ts faces, overlay aboveFirst/top);
  lab cut-in waits for console headers (title.ts keepOff, story.ts labFree); opening-step boards (engine-holo -> sign-inset.matter);
  loom rules sliced on chime resume (game-rules done cb); chest boss lathe (zip-rig.ts).

## Priority 0 (supervisor, 11 Dec ~18:30): the Gate after blind run 49
- worlds/first-words-gate.ts (new): the Gate's lines after a miss by kind (one note, a way without a place, two ways, half a
  route, old news, planted, blank, vague), filled from its engine and notes (gateFacts: the pair that opens it, which gives the
  way, which the place); never the same line twice in a row; Zip's hint ladder (nudge, lit board + arrow, plain answer).
- island.ts: misses counted; hint after each miss (retry); the lit board's swap puts back a note that is not one of the two;
  "Talk to the Gate" only with two notes (a tap on the Gate still talks); "Take two notes to the Gate" at the Gate or when all
  read; a board counts as read after 1.2 s in reach with its text up (no standing still); wider shaft + breathing glow.
- tools/voice-lines.mjs adds the Gate's miss lines (unvoiced: true); lines.json appended only (a full regeneration would
  rewrite 19 stale entries: not done).
- tools/pathprobe.mjs --follow gate (a player who follows the game after the tester's path), Gate lines recorded.
- flowcheck isle: the counter check, the one-note check, the hint checks; the stale try now poster + tea-stall chalkboard.
- third hint marks context-selection assisted (helpedWith); stars unaffected (misfire star counts misfires, not hints).

## Priority 0 verified (11 Dec ~20:55, build e b-422d7dc9aea3 = this commit)
- flowcheck --only isle: 31 passed, 0 failed (v1/flow-isle-e); on d 31/0.
- p1w --mode gate49 (run 49's choices: keeper + ferry, "Lotus Terraces stairs", then a player following the arrow):
  base b-d94ded0355c3: not open in 40 actions (5 tries; misses: "...to where, exactly?", "Half a route", "No bridge", "planted");
  e: open in 31 actions from the satchel (4 tries), the hint ladder's lit board (Mira's page, then the keeper's notice) leads
  there. Same miss line twice in a row: 0 both.
- pathprobe replaying run 49's taps and walks (r49-base2, r49-d2): the replay leaves her path at the isle (her "Take the note"
  is walked to the marker and takes another board), and the follower's walks to the marker never reach a board: not a fair
  ladder measure; Gate lines in a row 0 on both; boards read 5 on both.
- fix found by gate49: from the second miss on the lit board is always a note of the agreeing pair the satchel lacks.

## Part 2 skiff taps verified (build f b-d84a7210bc86, 4c0e058)
- skiff10.sh: flowcheck --only skiff x10 at 393x760 and x10 at 844x390, two niced busy loops: 20 runs, 60 passed 0 failed
  each; 1-min load 2.98-4.66 (sk-f/summary.txt). On build e first: 393 failed (the target brackets round "rise" sat over the
  word, the test refused to tap there), 844 failed the fan's threads (the shot tilt hid the guesses): both fixed in 4c0e058.

## Flows on f (b-d84a7210bc86)
- default 393x760: 405 passed, 0 failed (m-f/flow-def).
- 844x390 --reading: 404 passed, 1 failed (m-f/flow-844): [misfires] "each new misfire is called out once": only 1 of 26
  callouts placed; the rest wait "no free place" (50+ s). Reproduced 3 of 3 with --only misfires on f; base passes 1 of 1; a
  build of f with main's echo.ts passes: the cause is in echo.ts (the row / the story's TAP prompt it brings, not the zoom:
  a build with the old landscape zoom still fails). Tried: the row beside Zip, at his head, at his chest, in the outer quarter
  of the view (g1-g5): still failing; reverted. Diagnostic: the check's detail now lists the queue and the UI boxes.
- Fixed in the next pass (build m): see below.

## The 844x390 misfire-callout failure: cause and fix (supervisor's pass, 11 Dec night)
Instrumented the placer (kit/peal-bells.ts lastTry; loud.ts refusals: every place a refused callout could take and what
refused it, by name and box; story.ts uiNamed); flowcheck writes misfire-placer.json. --only misfires at 844x390 --reading,
first refused callout (misfire:moon at 3.8-4.0 s, callout 387 x 169 px, box 273-571 x 73-203):

| place (col, band) | centre | base (instrumented, b-db8d46e5761a): refused by | f (instrumented, b-ef4594307d57): refused by |
|---|---|---|---|
| 0, .18 | 422,160 | Catch "rise" button 258-414 x 70-118 | Catch "rise" button 372-528 x 70-118 |
| 0, .34 | 422,129 | the same | the same |
| 0, 0 | 422,195 | the same | the same |
| 0, .5 | 422,98 | screen edge | screen edge |
| 0, -.18 | 422,230 | the button | the button |
| 0, -.36 | 422,265 | Zip 488-586 x 197-325 | Zip 491-590 x 197-326 |
| -.6 and .6, all six bands | 169 / 675 | screen edge | screen edge |

At 390 px high a 387 px callout fits only the middle column (both side columns run off the screen), and the one button
pinned over the word on offer sat in it. Base refused moon once, then the fan carried the words (and the button) away:
33 callouts. On f the row keeps the word on offer in reach in front of Zip, so its button stays in the middle column: 0-1
callouts in 160 s. So none of (a)/(b)/(c) exactly: it is (b) through the word's one button (the word boxes are not blockers
at all; the TAP prompt's 84 x 122 box was the second blocker once the row moved: (c), 558-642 x 70-192, drawn ring 36 px).
Fix: held sideways the row stands flush with the screen edge away from Zip (the callout's column with its margins took
228-616 px); the TAP prompt blocks by its drawn ring and label; a tappable word's drawn box is now kept clear of callouts too;
the TAP prompt's ring and label are part of its word's tap target (echo.ts). --only misfires on j (row flush): 33 callouts,
pass; the one refusal left (hang, 6 s) by the prompt's drawn ring 616-650, placed later.

### The pass after the table (builds j to m)
- j (row flush with the far edge, TAP prompt by its drawn ring and label): 33 callouts, pass. Then tappable words were added
  as blockers (the brief: a callout never covers a word that can be tapped) and the box was found to be wrong: a word's box
  was a world-axis box round its turned plane, up to a third wider than drawn (sink 94 px drawn ~70), and the row spaced words
  by an estimate that ignored a word growing far from Zip: at the far edge "rise" and "sink" overlapped and sink ran off
  screen (rowdbg). Fixed: the box is the plane's four corners, the row spaces by the drawn widths.
- l: with tappable words blocking, the full callout (387 x 169 px) found no place 3 of 3 (the Skiff plaque word in the
  middle column, rise at 619-697 inside the column's margins). Fix: misfire callouts got a smaller form (data:
  misfireCompact .42, its name kept), tried when the full one finds no place; it fits a side column. And at 844 the skiff
  check "sink keeps a Tap" failed 5 of 5: words at the far edge were out of the 2.8 m reach, so no button and no prompt;
  fix: a word that came to Zip (landed) is at hand wherever its row put it.
- m (b-a13746fa55c8, /tmp/claude-0/P1W/m/out): --only misfires 3/3 at 844x390 --reading and 3/3 at 393x760, 33 callouts,
  0 refusals; skiff segment 5/5 at each size (60/0 each, load 3.2-4.2); words (drawn corners, tappable only, same probe on
  base): 393 base worst 1-8 px, under 56 up to 99% -> nearest 74-128 px, 0%; 844 base up to 96% under 56 -> nearest
  86-118 px, 0%; morning garden 41-59% -> 0% (nearest 72-79 px); targets touching at most 1%.

- m full: flow default 405/0 (v8/flow-def); flow 844x390 --reading 405/0 (v8/flow-844); npm run -s check 18/18, teachcheck
  75 tests 0 failing. Frozen: b-a13746fa55c8 at /tmp/claude-0/P1W/m/out.

## Next
- (20:11, after the 19:05 restart) audited: tsc ok, tool fixes committed 8a02ba1; nothing running, locks free. Build d =
  b-2b43157a570d (/tmp/claude-0/P1W/d/out, = 22126ef src). Verifying: v1 (isle flow, r49 base/d), then skiff x10, measures, flows, check.
- PRIORITY 0 from the supervisor (11 Dec ~18:30): the Gate's feedback, hint ladder, finding boards, pathprobe on run 49. Then
  verify parts 2-6 (skiff x10 at load 3, flows, check), shots framing (part 4 shots not done).
- base measures: m-base (words, follow, path); m-base2 (cards, chest, resume, path with headIn) queued.

## Measurements
(before = base b-d94ded0355c3; after = f b-d84a7210bc86; scratch probe /tmp/claude-0/P1W/tools/p1w.mjs; m-base, m-base3, m-f)
- camera turns of 30+ deg by itself on run 48's path (pathprobe): 844x390 12 (shot 8, back to a new view 1, back to the view
  before 2, glance 1) -> 12 (shot 9, new view 1 = the opening, view before 2); 393x760 12 (shot 9, new 1, before 2) -> 12 (shot 8,
  new 1, before 3). A shot counted once and its return never: 844 5 -> 4, 393 4 -> 3. Counting each cut and no return: 844 10 ->
  10 (target 7 not met: the cuts are the directed films and Mira's dialogue, kept).
- Zip in directed shots (844, pathprobe framing): unchanged (the tilt helper was dropped): his head under the frame in the
  engine's shot 31% of its frames, in say-shot 112 99%, attack cut 5 99%, the isle's arrival 77%; follow view head in 100%.
- check (f): 18/18, teachcheck 75 tests 0 failing.
- follow share at the start zoom (clear ground): 393x760 0.213 (zoom 4.08) -> 0.276 (2.75); 844x390 0.283 (3.4) -> 0.287 (3.36).
- Gate card over the Gate's face: 844x390 100% -> 0%; 393x760 0% -> 0% in the probe's view (the card bottom 4 px over the face
  box's top before, 14 px after); isle flow frame 393 shows the card above the face.
- lab cut-in over an open console's header: the probe's loom console (header at y 140-172 at 844) is not under the cut-in on
  either build (0 -> 0): the P1-L3 overlap (8-slot console at y 102) not reproduced; the cut-in now waits while a console is open.
- Loom rules on resume at Chime Isle: loom.ring made at once 502 ms -> 0 ms (sliced 770 ms in 119 idle slices); longest task
  after Continue 619 -> 234 ms.
- board markers from 13-19.5 m (from the landing, 844x390): shaft 1.9-2.9 px -> 3.4-5.2 px; glow 0 -> 26-39 px; all on screen,
  lines clear.
- skiff words (rise/sink, 6 views x 100 samples): 393x760 worst gap 1-8 px, under 56 px 93-99% of samples in two views ->
  worst 63 px, 0% under 56; 844x390 under 56 px up to 96% (yaw .7) -> at most 6% (transients while the row eases), worst 20 px
  at yaw -0.7 (4%). Counting only tappable (not dimmed) words (words2): every view at both sizes 0% under 56 px, nearest
  57-128 px; morning garden (bell, sun, bloom on the wind) 41-59% under 56 px, worst 3-15 px -> 0%, nearest 71-80 px; tap
  targets (box + 12 px) touching in at most 7% of samples (box gaps 19-24 px at worst).
- chest boss: close frames m-base3/chest vs m-f/chest (crops /tmp/claude-0/P1W/crop-*): the drum's dark crescent edge gone, a
  low rounded seat.


## Commits
