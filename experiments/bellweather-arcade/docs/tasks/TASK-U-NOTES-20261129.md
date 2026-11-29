# Task U: less reading, fewer taps (branch `ux`) — DONE 29 Nov

## Done (commits on `ux`)
- 78fec83 part 1: the probe. `tools/lib/reading.mjs` (game-agnostic page recorder) + `node tools/speedrun.mjs --reading`
  → `reading.json` per beat: words on blocking surfaces, confirm taps, optional skips, choices, world actions, puzzle
  moves, modelled reading-only seconds (210 wpm), passing words. Grouping script: /tmp/claude-0/U/scripts/table.mjs.
- 364b84f + e50ec93 part 2: the skiff's engine never waits on an optional word (story.ts skiff branch; guide.avoidAct so
  the button steps aside from the word's own "Tap"). Flowcheck skiff: rise + Skiff first, "sink" left on the wind.
- 4a4ebae part 3: the Loom reads less (console words in LOOM_STATION.content.says; pulse, live counts, demo, fallen
  pieces; Tavi/Oriel lines as barks; read-only steps go on by themselves via src/kit/go-on.ts; build step fits 844x390;
  hop "Onward" cards → Zip thoughts).
- 35052a8 part 4: guide.say lone-choice lines carry on by themselves (tap skips; `stay` keeps a button); chime/relay
  read-only steps go on; satchel card → thought; harness h.card accepts a line already gone (guide.passed); test hooks
  guide.barked / guide.starred / echo.gathering positions.
- e50ec93 also: speedrun route presses the title only if it shows (the speedrun stopped at the title on HEAD 101f664 too).
- Line endings kept (chime.ts CRLF restored after an accidental LF write).

## Verified
- tsc clean; check suite run tool by tool (`npm run check` itself was refused by the sandbox classifier): 4 ✗ baseline
  (2 rulecheck + 2 fixture), storycheck 0 errors, kittest 0 failures, kitcheck 0 failures (build before e50ec93).
- Flowcheck at 844x390, `--only skiff,isle,relay,loom,chime` (job 2, build before e50ec93): 120 passed / 4 failed.
  - Part 2 core check PASSES: at the stone with rise+Skiff, the button is "Open your engine" while "sink" is in reach
    with its own Tap. The follow-up "a tap on the word takes it" failed because the button covered the word (the tap
    opened the engine) → fixed by e50ec93 (avoidAct); NOT re-run yet.
  - All Loom checks pass (9 pieces, 6 slots, cuts, spools, demo, fallen chant/ed/loom, 7-piece Unhex spill, swap,
    stars, decisions), all Chime checks pass incl. go-on steps, isle/relay stars pass.
  - The two "hop forks … wider the likelier" failures also fail on the BEFORE build at 844x390 (fc3-before.log): old,
    not from this task.
- Screenshots looked at (844x390): /tmp/claude-0/U/fc1/11–17-loom-*.png, fc2/16-loom-loom-build.png (fits now),
  fc2/18-loom-loom-stars.png, fc2/01-skiff-engine-and-word.png (button over the word: the bug fixed in e50ec93).

## Resumed (job 4, build e50ec93, /tmp/claude-0/U/after3-out)
- Flowcheck 844x390 `--only skiff,loom` (fc3): 75 passed / 1 failed. Part 2 fully verified: engine offered with "sink" in
  reach, the button clear of the word, a tap on the word takes it and the engine stays on offer. The one failure is the
  hop-fork check, which fails the same way on the before build: cause found below.
- Full flowcheck, portrait touch (fc3-full): 268 passed / 7 failed. All 7 are the fan checks (flight, loom hop, chime
  hop, warm) and come from "Cannot find package 'three'" in the copied build: the copies had no node_modules link (ENV2
  says to add one). Linked now in before-out and after3-out; the full flowcheck must be re-run.
- Contact sheets (looked at): /tmp/claude-0/U/sheet-skiff-844.png, /tmp/claude-0/U/sheet-loom-844.png.
- The reading speedrun still stops in the first minute on BOTH builds (a 30 s locator wait, Zip at the first word):
  not the title. Diagnostic queued: /tmp/claude-0/U/job5.sh (VL_STACK=1 prints the stack; harness change, env-gated).

## Not done / next
- Before/after reading numbers: the speedrun failed at the title on both builds (fixed in e50ec93, before-cwd copy
  patched the same way); job 3 (/tmp/claude-0/U/job3.sh) was killed at the pause before the speedruns ran. Re-queue
  job3.sh minus its first step (fc3-before is done). No numbers yet.
- Contact sheets of the final build (skiff + Loom at 844x390): job3 step 4. Then the full portrait flowcheck (step 5).
- Hand estimate of Loom console words (before ≈ 257 words in the beat incl. Tavi cards; after ≈ 89, of which stars and
  the two thanks lines are 44) — to be replaced by the probe's numbers.

## Lines changed (for voicing)
- No new voiced lines. Tavi's and Oriel's lines keep their text (now barks). Silent changes: Zip thoughts
  "Mira's marks lead across the sky lanes. Onward!" (was narration card "The skiff follows Mira's marks across the sky
  lanes."), "Mira's marks lead on. Toward bells that aren't ringing." (was "Mira's marks lead on, toward the sound of
  bells that aren't ringing."), satchel line now a thought (same words). Loom console text shortened (LOOM content).

## Final measurements (job 6, 29 Nov): the full flowcheck, phone portrait, touch, `--reading`, same recorder on both builds
Before = HEAD 101f664 with its own test player (/tmp/claude-0/U/before-cwd); after = 15c8997. Flowcheck: before 268 passed /
0 failed; after 287 passed / 0 failed. Table: node /tmp/claude-0/U/scripts/table.mjs reading-before.json reading-after.json
(files in /tmp/claude-0/U/).

| beat | words to read (blocking) | confirm taps | reading-only s | writing on screen at once (mean / most) |
|---|---|---|---|---|
| opening | 0 → 0 | 0 → 0 | 0 → 0 | 1.46 → 1.45 / 5 → 5 |
| skiff | 25 → 25 | 0 → 0 | 5.7 → 5.7 | 1.75 → 1.68 / 4 → 4 |
| flight | 46 → 46 | 0 → 0 | 13.1 → 13.1 | 2.4 → 2.35 / 3 → 3 |
| isle (Blossom) | 377 → 367 | 8 → 1 | 55.4 → 52.6 | 1.71 → 1.75 / 5 → 5 |
| Loom | 261 → 93 | 8 → 0 | 54.6 → 22.0 | 1.89 → 1.71 / 4 → 3 |
| Chime | 381 → 345 | 12 → 1 | 62.3 → 52.0 | 1.40 → 1.54 / 3 → 3 |
| total | 1090 → 876 | 28 → 2 | 191.1 → 145.4 | |
The two confirm taps left are kept on purpose: "Pull the Warden's sign out" (sends a rules action) and the warmth dial's
"Got it" (ends free play with the dial). Taps on lines that now go by themselves are counted apart as optional skips
(7 → 24; the test player taps them, a player needn't). Words said in passing (barks, thoughts, toasts) 1134 → 1228.
"On screen at once" is sampled in real time during the test, so it is a rough comparison, not a player's view.
