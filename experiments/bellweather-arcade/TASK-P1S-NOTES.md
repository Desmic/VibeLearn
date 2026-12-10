# Task P1-S notes (worker, 10 Dec 2026)

Brief: /tmp/claude-0/briefs/task-P1S.md. Branch p1s, worktree /tmp/claude-0/wt-p1s, scratch /tmp/claude-0/P1S.
Locks: /tmp/claude-0/P1S/jobs/locked.sh and runflow.sh take whichever of game.lock.1/.2 is free.
Frames script: /tmp/claude-0/P1S/tools/frames.mjs (segments attack, nocast, cutins, clues, ending).

## Baseline (09a28b7, build frozen at /tmp/claude-0/P1S/base-out)
- flow default 393x760: 361 passed, 0 failed (/tmp/claude-0/P1S/ev/base-default)
- flow 844x390 --reading: 360 passed, 1 failed (first floating word, known) (/tmp/claude-0/P1S/ev/base-844)
- reading (844, reading.json summed by /tmp/claude-0/P1S/tools/reading.py): 611 blocking words, 120.0 s reading-only, 37 blocking screens
- tsc clean; storycheck 0/0; kittest 0; npm run -s check 18/18

## Done
1. Attack turned around (shield holds, Eye turns to the square, voices lift as warm threads, sky-mood 'drained',
   Mira: "He wants whoever writes them." / "I write them! Take me, and leave theirs." / "Follow my lights.",
   Mira casts herself if Zip never does, "Hush." is the red bolt, Zip: "That's not how the Mario one goes.").
   Frames: /tmp/claude-0/P1S/frames/a844. Drain measured: mean saturation 0.371 -> 0.340 (sky and light only).

2. Lab cut-ins: moon (after moon-self +6.5 s), gate (after the relay; flag climbs 1 -> 2; reactive first lines for the
   sink misfire / a clean flight), jar (Pim's voice; "Anomaly flag's at two." / "What happens at three?" / "Same as last
   time."), power (ending, over black), net (epilogue, the honest C1 line). Non-blocking inset (play goes on: stick walked
   Zip 4.2 m under one), skippable, driven by the game clock. Flag = 1 + LAB_STATUS.climbs reached + window.__vlFlag
   (P1-L). Frames: /tmp/claude-0/P1S/frames/c844.

3. Clues: berth post at the outlook (COURIER 15 / COURIER 14 · VACANT, read close up like a sign); eval cloth on Loom
   Isle by the path (v14 · eval 0931 · Q/A · ★★★★★ · PASS; Zip: "Five stars. The bridge is gone. Somebody was proud of
   that."); jar of light at the Chime vault door when it opens (Pim: "v14, say something else. Anything else." on a
   loop x3; Zip: "That voice isn't from here." / "He heard them too."; then cut-in jar). The jar is a primitive stand-in
   (no jar art exists). Status-line clue: the title's warden.v14 line (kept) and the ending cut-in's status.
   Frames: /tmp/claude-0/P1S/frames/k844, k393.

4. Ending: window figure has ear vanes (kit/silhouette.ts `ears` option: the left bent 35° at 60%; a round crown under
   them), "Hello, fifteen." from the window after the turn; "You read my words. You didn't follow them." when
   window.__vlFlag.read > 0; both explanations not written; lab cut-in "power" over black holds the beat's clock;
   title; "Do I tell them?" with the slim lab monitor showing the flag for 9 s; P0-C's last thought; epilogue cut-in
   "net" (Pim: "It counts what came next. Real models learn a net."). Flow test ending updated (new checks; loop 240).
   Frames: /tmp/claude-0/P1S/frames/e844.

5. Zip's voice: ZIP_VOICED (15 thoughts, story order) with a direction each (flat and clipped early, human at the
   end); ZIP_CLARITY by beat (meet .25, skiff .3, loom .5, chime .7, done .85, ending 1); guide.ts one-line hook plays a
   Zip thought's clip when one exists; tools/voice-lines.mjs lists the ending's Warden lines, the lab cut-ins, the jar
   and ZIP_VOICED. lines.json 140 -> 183 lines (43 new, 0 gone; 110 with clips). No TTS called.
   Also: "ship" -> "the Eye" in the Blossom mark reply and spire-first.

6. Townsfolk (bellweather-lines.ts): view/canopy/stroll1/stroll2/stroll3 rewritten so each sets up a payoff (the Old
   Bridge fraying, the courier before Zip, the testing tower, the bell bot's one tune, Mira writing the words); template
   lines cut ("Lovely day for a walk." x2, "Oh! Hello there, little courier.", "Busy day? Me too.", "Up early, Zip?",
   "The outlook's breezy today.", "A courier! Deliveries…", "Stay a while…"). TOWN_AFTER: the Eye, losing their names,
   Mira's trade. P1-L files, reworded only: stop2-loom.ts dialogues tavi.how and thanks.start; stop3-chime.ts
   thanks.start. Flow check 644 updated to Tavi's new line. The Gate untouched. lines.json 183 lines.

7. Fixes after the first full flow: cut-ins wait until Zip has no thought up or queued (a cut-in holds thoughts, and
   the held moon thought came back in the middle of the view: default-size flow failure); the slim flag monitor is
   landscape-only (portrait wrapped it).

## Measurements (final build, frozen at /tmp/claude-0/P1S/b6-out; the CSS fix after it is checked by frames g393)
- flow default 393x760: 361/0 -> 364 passed, 0 failed (3 new ending checks) (/tmp/claude-0/P1S/ev/fin-default)
- flow 844x390 --reading: 360/1 -> 363 passed, 1 failed (the same baseline failure: first floating word)
  (/tmp/claude-0/P1S/ev/fin-844)
- reading (844): blocking words 611 -> 617 (+5 Oriel's longer thanks card, +1 isle), reading-only 120.0 -> 121.7 s,
  blocking screens 37 -> 37. Not counted by the recorder: the lab cut-ins (108 words in all; only "power", 15 words,
  ~8.7 s, blocks, inside the ending's film).
- attack drain: mean frame saturation 0.371 -> 0.340 (sky and light only).
- lines.json 140 -> 183 lines (43 new, 0 removed), 110 with clips.
- tsc clean; storycheck 0/0; kittest 0; laddercheck 0; npm run -s check 18/18.
- frames: /tmp/claude-0/P1S/frames/f844 and f393 (21/21 each), g393 (ending after the CSS fix, 4/4).

## Next
- nothing in the brief; see the report's Proposed changes.
 4 ending, 5 Zip voice, 6 townsfolk; flow checks for the cut-ins.

## Commits
- 1de2e5f part 6 (townsfolk)
- d2a4fe2 part 5 (Zip's voice)
- 912320f part 4 (ending)
- a858f6e part 3 (clues)
- c3bde43 part 2 (cut-ins)
- e9948af part 1 (attack) + cut-in component
