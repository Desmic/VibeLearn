# Task F (Vision 2.0, 27 Nov): Mira's marks are real, and the demo ends on a beat

Brief: /tmp/claude-0/briefs/task-F.md (+ ENV2.md). Worktree /tmp/claude-0/wt-ending, branch `ending`.
(The notes of the earlier, finished Task F of 14 Nov are kept at the bottom.)

## State
- Baseline (05c6a45): tsc clean; build ok; npm check exactly the 4 known ✗; kittest 0 failures.
- Old build kept at /tmp/claude-0/F2-out-before (for before-measurements). Script: fending.mjs (--mode ending | marks).
- Part 1 (lanterns) code: kit/left-lantern.ts (lantern + light flight), worlds/first-words-marks.ts (data), story.ts
  marks block (before "The demo's end"), tickMarks called from tickChime; voice-lines.mjs + voice directions.

- Part 2 (ending beat) and part 3 (Tavi/Oriel point to the lantern; stars banner and gifts unchanged; chime-done goal
  null, the last lantern calls with goal "Mira's lantern is glowing"; resume at chime-done calls it too) in code.
- flowcheck: markCheck per isle (lies there, not heard at 2.6 m, heard at 1.3 m with her bubble, Zip's reply), chime end
  rewritten (calls, marker on the lantern, waits for Zip, starts with skip, parts in order, control back by itself,
  Zip walks, goal "To be continued", replay via bench + skip frees at once). Test player (games/first-words.mjs) walks to
  the lantern and waits for control back. CHECKS.md updated.

## Next
- DONE. Supervisor: voice the lines below on the PC; judge the ending's look on the RTX (light flight, window shot).

## Measurements
- BEFORE ending (old build, fending.mjs --mode ending, 844x390 low, bench.ending()): the camera rises behind Zip at the landing
  toward the tower (thoughts from the arrival still showing), the card "End of the demo" at 8.5 s (two buttons, sparks
  summary); the player stays frozen until a button is pressed (still frozen at 23.5 s; no way out but the card).
  Sheet: /tmp/claude-0/F2-end-before-sheet.png (looked at).

- AFTER lanterns (fending.mjs --mode marks, 844x390 low; F2-marks-a2/a3): all three heard at 1.3 m from the landing side,
  Mira's bubble over the lantern with her line; not heard from 2.6 m (flowcheck). First run (a1) "never heard" was the
  script posing Zip off the isle before landing, not the game. a3 sheet /tmp/claude-0/F2-marks-a3-sheet.png (looked at):
  the view eases round so the lantern shows beside Zip (it was hidden behind him in a2).
- AFTER ending (fending.mjs --mode ending --natural; F2-end-a1, a2): starts when Zip reaches the calling lantern; light
  leaves at 1.4 s; cut to the window 6.9 s; Mira's line 7.5 s; turn 11.6–12.7 s; back 13.6 s; title 14.1 s (seen 14.5);
  Zip's line 15.2 s; control back at 20.0 s by itself; Zip then walks 4.07 m in 1.5 s. BEFORE: card at 8.5 s and the
  player held until a button press (still frozen at 23.5 s).
  Sheets /tmp/claude-0/F2-end-a1-sheetA/B.png, F2-end-a2-sheet.png (looked at). Fixed after looking: a crowd member's
  hat in shot A (camera pulled back less), Zip falling out of the frame (tilt less), the light leaving the top of the
  frame (lower arc: fprobe.mjs), small window figure (closer shot), eyes too small to read the turn (bigger, glowing).

- FINAL (build fc3 = commit before this note): full flowcheck --input touch (393x760): 231 passed, 0 failed (F2-flow3).
  Segment run isle,loom,chime (fc2): 84/0. Ending length 19.8–20.0 s of game time from reaching the lantern to control
  back (BEFORE: card at 8.5 s, then held until a button). Skip: control back at once.
  tsc ok; build.sh ok; vite build ok; npm check: exactly the 4 known ✗; kittest 0 failures; merges cleanly with main
  (adb3f6c, after perf).
  Final sheets (looked at): /tmp/claude-0/F2-end-a4-sheet.png (844x390), /tmp/claude-0/F2-marks-a4-sheet.png (844x390),
  /tmp/claude-0/F2-flow2-sheet.png (393x760 portrait; the title wrapped there over Zip's line: fixed, upper third, nowrap).

## New spoken lines (for voicing on the PC)
Voiced (Mira; tools/voice-lines.mjs collects them; directions in first-words-voice.ts):
- marks:blossom  "Zip! I said “lantern” and dropped it through their hatch. Follow my lights!"
- marks:loom     "Lantern two! They hate it when I talk. So I talk constantly."
- marks:chime    "Last hatch before the tower, Zip. It hums with stolen voices."
- ending         "Zip… keep talking. They can't stand it."  (faint, far away)
Changed (voiced from the story scripts):
- Tavi thanks.start  "Free! Your friend's lantern fell past my loom. This was tied to it."
- Oriel thanks.start "A new verse! Her lantern sang as it fell. This fell with it."
Zip's thoughts (silent text, like all his thoughts; list them if they are to be voiced):
- "She said a lantern into being. On a villain's ship. Show-off."
- "Annoying the Warden on purpose. That's my best friend."
- "Stolen voices. Mine was one of them. Now it's personal."
- ending: "Keep talking? Easy. That's my whole personality."
Removed: the old ending thoughts "That light. That's where she is." / "Hold on, Mira. Four more isles." and the card.


---
# Earlier Task F (14 Nov, done)

# Task F notes

## State
- 14 Nov: started. Baseline tsc clean.

## Next
- F1 before-measurements (tools/wayprobe.mjs).

## Measurements
- Copy of the old build kept at /tmp/claude-0/out-before (use --root for before-measurements).
- tools/wayprobe.mjs written (T turn test, A arrow, S spin, W walk, N notes count); listed in tools/checks.json.
- BEFORE court T (old build): 0 of 18 taps centred; off-aim 0.5 s median 64 deg, max 114; 1.5 s median 64, max 98. The tap barely turns.
  Arrow A: errors 50,0,24,19,12,35 deg vs thumb direction.
- Code done (not yet measured): main.ts point turn (0.75 s ease onto the goal itself, pointYaw +-0.16 rad max), guide.ts
  thumb-compass arrow + gem through walls + markerAt; island.ts count "(n of 4 left)", gem on nearest unread, read toast.
- F2 code done (unverified in game): morning words lantern/the/shield (+bread caught by Mira at ~7 s), size 1.5, reach 3.6,
  offered word hovers; Mira ladder reach steps (toss after wrong-way), toss animation + bark, moon lookFor in engine shot,
  shield ring = "shield" only, Mira "Zip! Shield!", word flies into dome crown; gardener lily line replaced; festival
  camera spots fan; bubbles opaque; eye .9 s, lids .75 s, Mira first bark at .2 s. laddercheck new proofs pass.
  flowcheck + games helper updated for the toss.
- rules exported (mira-sentence changed: toss reach step); export-rules writes LF: converted ALL rules/*.json back to CRLF
  (chime.warmth identical to the old copy after). Parity 7 specs agree. laddercheck 0 failures.
- F3 code: kit/orient.ts (tryLandscape, once, isPortraitTouch), title.ts hint + lock on first tap, css .title-turn;
  harness --viewport WxH (h.orientation), playserver report headers log orientation.
- Bells (Bell0-4) now clearSight dither like the frame.
- openshots-f.mjs: opening frames + word px (ROOT=... for old build).
- BEFORE skiff T: 21/21 centred; 0.5 s median 28 max 47; 1.5 s median 4 max 6. A errors 73,40,9,3,3,1,18.
- BEFORE boards T: 0/16 centred; 0.5 s median 33 max 38; 1.5 s median 33 max 37 (tap does nothing: goal near -> waypoint <0.5 m -> return).
  A errors 51,11,1,3,36,89. N: goal text never counts ("Read the notes. Take up to two." x5; marker never moved: notes not read on the walk).
  W boards-0: 1 frame Zip hidden by isle greybox.
- BEFORE court S (no bell spots): 72 views, inside 2 (canopy), hidden 3.
- main.ts: final lens guard (no surface between Zip's head and lens; camGuard counter in snapshot).
- ROOT CAUSE of "Turn toward the goal barely did anything": a tap on the one-button offer (.context-act) stops pointerup
  from bubbling, so main.ts's window pointerup never cleared `dragging` (set in the capture phase for touch on the button):
  the arrow's turn is cancelled while dragging. Fixed: stopDrag listeners in the capture phase. (skiff court, where the
  probe tapped no action first, turned fine before.)
- AFTER (wp1, new build): court T 18/18 centred (0.5 s median 21 max 31; 1.5 s median 5 max 6); A errors all 0.
  skiff T 21/21 (0.5 s median 27 max 45; 1.5 s median 1 max 1); A 0,0,0,0,27,0,0. boards T 17/17 (0.5 s median 13 max 20;
  1.5 s median 5 max 6); A 0,0,7,0,0,0; N counts 4→3→2→1 left, marker moves note to note. W walks: 0 inside, 0 hidden.
  court S (with bell spots): 144 views inside 9 / hidden 10 / Zip dithered 3, but the 2 frames looked at are fine views:
  "inside" = canopy cards within 1.1 m that canopy.ts shrinks away in its shader -> probe now ignores canopy; re-run court
  before+after with the same spots to compare (TODO).
- F4b done in code: engine-holo breakLoop shows a red broken link, the word bounces off, line 1.1 s later.
- Portrait frames shots-p1 (looked at): title hint shows; words 30-40 px tall; moon in frame as skiff rears (good); toss:
  "Not the moon! Here." + Blossom in tray (blossom chip 0 before cast, 1 after); "shield" ring + "Zip! Shield!".
  BUGS found and fixed: BellBrass shader redefinition (clearSight per material once); dome never started (my if/else
  insert broke the chain); "Bloom!" filmed from behind & dithered (festDir from rig root world dir, spots >= 2.8 m);
  wake letterbox -> .waking (no bars).
- Word height on a portrait phone: BEFORE 20-22 px (old build, words-rise and +3 s), AFTER 30-40 px.
- Landscape 844x390 frames (shots-l1, old CSS): title menu over the town; tray two rows over the scene; Mira's toss bark
  hidden behind the engine prompt; "Bloom!" still from behind (she faces the drop at the parapet) -> speakers turn to Zip.
  Fixed with a landscape media block (title left column, one-row tray, prompt at top, mira bark top-left at 64px).
- Dome now forms (l-29 dome frame, over Mira).
- 932x430 frames (shots-l2) with the landscape CSS: title column left, town clear; one-row tray; Mira's toss bark top-left
  clear of the prompt; "Bloom!" now from the front but the neighbour stood in the way -> spots filtered to avoid other people.
- Bubbles: vl-bark pop (scale only, no opacity) + opaque backgrounds; probe frame (932x430) shows a fully opaque bubble.
- Flowcheck next (title,meet,spark,skiff,flight), then court spin S before/after with same spots, then portrait re-shoot.
- flowcheck --only title,meet,spark,skiff,flight: 64 passed, 0 failed (flow1.log).
- court S BEFORE (same spots, canopy ignored): 144 views, inside 0, hidden 6 (5 by bells/ropes, 1 planter), Zip dithered 3. Ropes added to the see-through bells.
- court S AFTER (same spots): 144 views, inside 0, hidden 1 (planter at (-4.5,2.5) 330°: frame looked at, Zip's head shows
  over the leaves), Zip faded 3 (same 3 as before: Zip backed against a pier at (-2,-1), lens 0.35-0.7 m, Zip faded out by
  design, view is clean, frame looked at). Bells/ropes no longer hide Zip (5 -> 0).
- Portrait re-shoot shots-p2/p3: dome forms over Mira; no bars at 3.1 s; "Bloom!" from the front (gardener's face, word at her feet).
- FINAL: tsc ok, build.sh ok, vite ok, npm check exit 0, laddercheck 0/0, parity 7 agree, rules unchanged (CRLF), flowcheck 64/0 (flow2.log).
- DONE: report sent. F4a (ignored Brilliant/Continue taps) not done: no run-36 play log here to reproduce.
