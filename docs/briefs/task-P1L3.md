# Task P1-L3: Loom Isle teaches pieces; no pause at the tower lock; the last Gate and evidence gaps

## Why
Learning is the point of the game (review C: learning 6 of 10; Desmic: "why grind? just play"). P1-L and P1-L2 rebuilt the
stops so each one teaches its idea, and teachcheck proves it: 74 tests, 4 failing, all known (main ce7b06b). The four left
are all at Loom Isle, the stop about tokens (`src/worlds/teachcheck-expected.ts`):
- loom-fit `teaches:pieces`: the cut-marking is judged by a written table, not derived from the spools, so switching the
  split rule off changes nothing.
- loom-fit `teaches:room`: since the call moved to Zip's ring, room is not in the console's rules at all.
- loom-fit `naive:random`: four ways to mark the cuts, one right: a random tap is right about 1 time in 4 (24%).
- loom-ring `teaches:pieces`: with every word one piece, "Loom free Tavi now" still wins and the first try still works.
P1-L2's report (notes `experiments/bellweather-arcade/TASK-P1L2-NOTES.md`) also found:
- The lock's rules ("The bell rings at", more than 200,000 states) are made when Zip first opens his engine at the tower:
  a 1.2-1.4 s main-thread pause there (headless swiftshader).
- The "dizzy-door" misfire card fires for the tea-stall note alone, where the Gate says its "vague" line; the Gate needs a
  distinct outcome for a note that says nothing.
- The kit's evidence rule (`src/kit/station.ts` `judgementKind`) counts a cast two edits from a right one as forced, so
  some real first tries (the relay's first jam send with all four words, a cold cast on the bard's plain line) are not
  logged as learning evidence.

Read first: `ENV4.md`, `DECISIONS-20261210.md`, `task-P1L.md` (the first stops brief: its rules for what "teaches" means
still hold), `TASK-P1L-NOTES.md`, `TASK-P1L2-NOTES.md`, `tools/teachcheck.mjs`, `tools/lib/teach.mjs`,
`src/worlds/teachcheck-expected.ts`, `src/worlds/stop2-loom.ts`, `src/kit/ladder.ts`, `src/kit/station.ts`, `docs/WORLD-BIBLE.md`
section 5 (Loom Isle: the loom's shears cut the words into pieces).

## What to build, in order (finish and verify each before the next)
1. **Loom Isle teaches pieces.** Rebuild loom-fit and loom-ring so the right marks and the winning ring are derived from
   the spools' real pieces (a tokenizer the stop shows: common words one piece, rare words several), the room counts
   pieces, not words, and the naive players fail: random play under 5%, first-option, appender and caller players stuck,
   and switching off pieces or room breaks every winning line. Remove the four entries from the expected list only when
   teachcheck shows them fixed. Keep the stop's story beats, Tavi's lines and the flow test's Loom path working (change
   the flow test's moves where the puzzle changed, and say which).
2. **No pause at the tower.** Make the lock's rules before the player needs them without blocking a frame: in idle slices
   from the moment Chime Isle's area loads, or in a Web Worker if the rules can be made there; keep a fallback that makes
   them on first use. Measure the longest main-thread task and the time from the first tap on the engine to the ring
   showing, before and after, at 393x760 and 844x390.
3. **The Gate's empty note.** A note that says nothing (the tea-stall note alone) gets its own outcome, its own Gate line
   (short), and its own misfire card or none; "dizzy-door" fires only where the Gate is truly dizzy.
4. **Evidence for near misses.** Widen `judgementKind` so a cast that is a real first try is logged even when a right one
   is two edits away; keep forced and untouched-default answers out of the evidence (the 10 Dec rule). Show the effect on
   the relay's jam send and the bard's cold cast, and that no forced answer is now logged.

## Constraints
- Worktree `/tmp/claude-0/wt-p1l3` (branch `p1l3`, off main ce7b06b), scratch `/tmp/claude-0/P1L3`. You own the stop files
  (`src/worlds/stop2-loom.ts`, `stop3-chime.ts`, `first-words-rules.ts`, `first-words-stations.ts`, `blossom-isle.ts`,
  `src/island.ts`, `src/relay.ts`, `src/engine-holo.ts`), the rules kit (`src/kit/ladder.ts`, `game-rules.ts`,
  `station.ts`), `src/worlds/first-words-misfires.ts`, the teach tools and the expected list.
- Stay out of: speech, guide, loud, toasts, sayings and signs (worker P1-V2); the court kit (P1-K2); Zip's body (P1-Z).
  One-line hooks are fine; list them.
- Never two game instances per lock (`flock -n /tmp/claude-0/game.lock.1` or `.2`; other workers use them too).
- `npm run -s check` 18/18; the flow test at the default size and at 844x390 `--reading` ends with no new failures
  (the supervisor's runs on ce7b06b are in `/tmp/claude-0/ev/merge-l2/`); laddercheck, pealcheck, storycheck 0.
- Any new or changed line someone says goes into the voice lines list (`authoring/voice/` or `public/voice/lines.json`,
  however the game keeps them) marked unvoiced; do not run `tools/voice.mjs`.
- If a constraint cannot be met, stop and report; do not work around it.

## Report
Per file; commits; teachcheck before -> after (tests, failing, known); random-play rates per station before -> after; the
tower's longest task and tap-to-ring time before -> after; reading words and seconds at Loom Isle at 844x390 before ->
after; flow and check results; frames you looked at; not verified; weak spots; Proposed changes in their own section.
