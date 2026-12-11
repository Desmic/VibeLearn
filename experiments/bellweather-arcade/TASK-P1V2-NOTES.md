# Task P1-V2 notes (worker, 11 Dec 2026): signs legible when they matter; greetings queue; answers jump the queue

Brief: the supervisor's message of 11 Dec (follow-up to P1-V; ENV4 rules). Branch p1v2 off main 2599e06, worktree
/tmp/claude-0/wt-p1v2, scratch /tmp/claude-0/P1V2. Locks: /tmp/claude-0/P1V2/jobs/runflow.sh, locked.sh.
Out of bounds: P1-L2's files (stop files, island.ts, relay.ts, engine-holo.ts, ladder data), P1-K's (town dressing,
tools/assets). Line endings: guide.ts, style.css, painted-life.ts, peal-bells.ts, loud.ts, flowcheck.mjs, reading.mjs CRLF;
kit/sayings.ts, story.ts LF; new src/sign-inset.ts LF.

## Measures (same scripts before and after)
- tools/flowcheck.mjs `signsSeen` (new): at each twist, per sign: its writing's line height on screen (the face projected,
  em = 42/1024 of the board's width), on screen or not, lit, the best a camera glance could do from where the camera
  stands (`glance`), and the inset's line font size; prints SIGNS lines; asserts >= 12 px at the four twists (skiff
  festival; loom ring stuck + patterns; knot signpost; lock hours); reports the bard (songbook, chorus) and the great bell
  (hours).
- /tmp/claude-0/P1V2/tools/signread.mjs: every written sign of the town, Loom Isle and Chime Isle read on foot (Zip
  posed in front, facing it), the same measure; SIGNREAD lines.
- Baseline build: main 2599e06 (b-7077b1832aca), frozen /tmp/claude-0/P1V2/base/out.

## Priority 0 (supervisor, 11 Dec): the [obeyed] flake at 844x390 on 2599e06
- Cause: `__arcade.pose` (main.ts) did not cancel a walk in progress; the harness's wake-up tap (top centre, after each
  load) lands on walkable ground when the camera is pitched down far enough at that moment, the game walks Zip there,
  and after the segment posed him at the mooring he walked on (frame: running, Mira's lantern reply), so "Open your
  engine" never came. Timing (camera at load), not the arbiter or the rank hold.
- Evidence: repeated segment on 2599e06 at 844: 3/3 pass (rare); probe tools/walkrace.mjs (forced: ground tap just
  before the pose, 3 game s): main fe7ae1d drift 4.2 m, no engine (2/2); fixed build 0 m, engine (2/2); natural 4/4.
- Fix: pose clears walkTarget, walkPath, walkMark (commit 325e8c7); the segment prints its state at the pose and fails
  with it if the engine is not offered.
- main merged into p1v2 (fast-forward to 577b9f6, P1-K's court kit); sayings `dress` kept (the inset takes a dressed
  set's look).

## Decisions
- Inset over glance: the board's writing is 42 px on a 1024 px canvas over 1.2-1.3 m (a line ~5 cm); seen square on from
  the play camera's 3-4 m it stays small (glance column, to be measured); in the ring the camera is on the ring.
- Twist signs from data only (no ladder edits): a reach step with `after`; its written places whose lines carry one of
  its new words and a goal word, else its hint's `show`, else the places naming the goal (kit-free: src/sign-inset.ts
  `twistSigns`). Node check (tools/twisttest.mjs): skiff blossom -> festival; loom tavi-calls -> stuck, patterns; knot
  signpost -> signpost; lock evening-song -> hours.
- In the ring the inset steps aside while a guess's threads are drawn (their notes at the signs say the same).

## Done
1. Signs (5f29c1f): kit/sayings.ts face/lit (dressed look kept), src/sign-inset.ts, guide.ts wiring, style.css, main.ts
   (signs read on foot on the isles too), flowcheck signsSeen + twist checks, reading recorder counts `.sign-inset`.
   Twist signs also light (the sign itself still lights); ring placement avoids the engine's guesses (__vlEngine.fan).
2. Greetings (591b42f): painted-life.ts, 3 lines.
3. Answers and the outline star (e90da46): guide.ts answers; kit/peal-bells.ts `outline`; loud.ts / first-words-loud.ts.
4. Supervisor's finding (two voices under the Gate's card): a speaker's card holds a rising callout and requeues it
   (once, unless it had shown 60%); a held line comes back only after the floor has been free 0.4 s (no flicker between
   two lines of a dialogue). Card probe: tools/cardbark.mjs.
- Merges: 365e5c5 (rank rule, LF files) and ce7b06b (P1-L2, CRLF restored): main's line endings kept; my changes
  re-applied on them; rank rule untouched.

## Runs
- Baseline (2599e06): flow 844 382/5 and 393 382/5 with the new checks (the 5 are the P1-V2 checks: four twists, goals star).
- C (b-847228c20b78): 844 387/0, 393 387/0. D (b-9f3f03dbfb17, on 365e5c5): 844 387/0, 393 387/0; race 4/4.
- F (final, on ce7b06b): /tmp/claude-0/P1V2/ev/f-844, f-default, cardbark-f, shot-f-393, race-f-844, read-f-*.

- F/G runs (b-f62d178dbde9, b-1a9278506702): 844 392/0 (f3, after the skiff test fix), 393 392/0 (F); one 844 run hit a
  test race on the skiff's "rise" tap ("sink" in front): fixed in the test (edce263, 1e4a3b0). Card probe 2/2 (no line
  under a card, in either order or between two cards; back after). P1-L2 shot probe 5/5, Mira's line gone under the Gate.
  Race probe on G 4/4. Sign reads: 10 of 11 signs read at 13 px on foot; the Loom signpost is never read by the probe's
  stance (2.3 / 4 px), but it shows close up at its twist (13 px).
- ba424db merged; guide.speakingAt() replaces overlay.debug() for the court lamps (main.ts).
- Server restarts twice killed runs; final: /tmp/claude-0/P1V2/ev/h-844, h-default.

## Next
- report.

## Commits
- 325e8c7 priority 0 ([obeyed] flake: pose cancels a walk)
- 2bb8d4d merge 365e5c5; 541399b merge ce7b06b
- 5f29c1f part 1 signs; 591b42f part 2 greetings; e90da46 part 3 answers and outline star
- 2b2590a part 4 card hold; edce263, 1e4a3b0 flow test rise tap; 6df809f merge ba424db + speakingAt
