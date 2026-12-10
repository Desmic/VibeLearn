# Task P1-V notes (worker, 10 Dec 2026): one voice at a time

Brief: /tmp/claude-0/briefs/task-P1V.md. Branch p1v, worktree /tmp/claude-0/wt-p1v, scratch /tmp/claude-0/P1V.
Locks: /tmp/claude-0/P1V/jobs/runflow.sh takes whichever of game.lock.1/.2 is free.
Reading summary: python3 /tmp/claude-0/P1V/tools/reading.py <before reading.json> [<after reading.json>].
Line endings: story.ts is LF; guide.ts, loud.ts, echo.ts, style.css, title.ts, flowcheck.mjs, island.ts and the worlds data
files are CRLF (edited with /tmp/claude-0/P1S/tools/crlf.py `sub`, which keeps them).

## Baseline (HEAD d513541, build b-937f290c7525 frozen at /tmp/claude-0/P1V/base/out)
- flow 844x390 --reading: 363 passed, 1 failed (the first floating word) (/tmp/claude-0/P1V/ev/base-844)
- flow 393x760 --reading: /tmp/claude-0/P1V/ev/base-default: 359 passed, 9 failed. It ran with this task's edited flow
  test, so the 9 are exactly the new P1-V checks failing on the old build (signs echo, no goals callout, no stop tally);
  every older check passed. Its reading.json is the before for the default size (the recorder is unchanged).

## Done (uncommitted until verified)
1. Arbiter in guide.ts: ranks speech 6 > cutin 5 > callout 4 > thought 3 > bark 2 > toast 1; goal line yields to all
   (`voice-busy` class). Barks one on screen (a line cut into is held and comes back if >= 1.5 s left, else ends; held
   lines expire after 6 s); `ambient` barks queue under any higher voice; toasts wait <= 3 s and go when another voice
   starts. Scene tags (world / flight / ring / film): an item asked in the world waits out the others. loud.ts registers
   the callout; story.ts registers the cut-in and the scene (film: title, attack, opening, ending, catch, hang; flight).
   Callouts wait for story speech, a cut-in, and (asked in the world) a flight or film; the rank line follows its callout.
2. Goals out of the world: loud.ts calls out a machine's goals once as Zip first comes near (`goals:<station>`), a
   flight's at its start; no label over machines or over Zip. They stay in the journal (pause menu).
3. Signs speak once: guide.label('saying') lights the sign's gold edge (kit/sayings glow) instead of a box.
4. Rank banner shows the stop's stars (guide.bannerTally from loud's title hook); rank checks in flowcheck wait for the
   callout's fate (up to secs.wait + 10 s) and fail if it showed mid-flight; Loom's rank is checked after the Chime landing.
5. Cuts: gate, gate-engine, echo-first thoughts; engine-why first line; voice-is-engine gloss; satchel second sentence;
   island "Called where it would go…". Kept / proposed: see report.
6. First floating word: a wind word in Zip's reach swings to his side along the camera's side axis (>= 1.1 m).
- Static: tsc clean; npm run -s check 18/18; teachcheck 21 known (baseline).

## Iterations
- A (b-6cc27bc9f6c9) 844: 363/5. First word still over Zip; outlook and Chime ranks held >130 s under the dialogue card that
  follows the stop's last banner; ending: the slim flag monitor counted as a cut-in and held "Do I tell them?".
- B: cut-in source = lab.active; what follows a stop's last banner waits (<= secs.rankHold 12 s) for its rank and Zip's
  rank line (loud.ts bannerHold). 844: 367/1 (first word only).
- word probe (/tmp/claude-0/P1V/tools/wordprobe.mjs): the word was already 1.3 m left of Zip in the world, but deeper in
  the scene than him with the lens off to his right, so it lined up with his head on screen. C/D: the push is measured on
  screen (share of the view's width from the line through Zip). Probe: dx -69..-97 px at 844, -76..-106 at 393.
- D (b-2926154de3a2) 844: 368/0. default: 366/2 (Mira's mouth check 0.1, timing; the relay goal read before the rank hold
  let it change: test now steps game time).
- sign probe (/tmp/claude-0/P1V/tools/signprobe.mjs): every sign lights when read, but its words are not legible from the
  play camera (oblique, small; two of four off screen in portrait). Reported as weak + proposed camera glance.
- E: a held line stops its speaker's mouth and restarts it on return. title+meet alone: D and E both pass (0.51).
- F (b-17a976db0ff7): flight goals callout 2.6 s and dropped if it cannot start within 1.5 s (it sat over the first fork's
  gate labels in D). Full runs: /tmp/claude-0/P1V/ev/f-844, f-default.

- F: 368/0 at both sizes, but the goals line was illegible upright (one canvas line, crushed to the width cap).
- G: one callout a goal at scale 1.25: legible upright (393: 368/0), but at 844 it found no place and held every callout
  behind it for 120 s (359/9).
- H (b-2df86ecaf103, = the commits): goals sized by screen shape (upright 1.25, wide .6), a machine's dropped after
  7.5 s without a place. flow 844x390 --reading 368 passed, 0 failed (/tmp/claude-0/P1V/ev/h-844); 393x760 --reading
  368 passed, 0 failed (/tmp/claude-0/P1V/ev/h-default). npm run -s check 18/18; teachcheck 21 known (baseline).

## Reading (flow test --reading, all beats; before -> after H)
- 844x390: items on screen mean 1.82 -> 1.15, words 14.3 -> 8.8, most 6 -> 4, samples with 4+ 10% -> 0%;
  blocking words 616 -> 616, screens 37 -> 37, reading-only 121.4 -> 121.4 s; flight items 1.60 -> 0.36.
- 393x760: items 2.06 -> 1.14, words 17.4 -> 8.8, most 6 -> 4, 4+ 14% -> 1%; blocking 617 -> 616, screens 37 -> 37,
  reading-only 121.7 -> 121.4 s; flight items 3.31 -> 0.54. One beat up: to-loom 2.00 -> 2.50 items (393).
- Frames side by side: /tmp/claude-0/P1V/pairs/h844, h393 (20 beats each); sign probe /tmp/claude-0/P1V/ev/sign-844,
  sign-393; word probe word-d844, word-d393.

## Next
- nothing in the brief; see the report's Proposed changes (sign legibility first).

## Commits
- 37c8a1a parts 1-4 (arbiter, goals, signs, ranks; flow test)
- 32cd016 part 5 (cuts)
- 25f8419 part 6 (first floating word)
