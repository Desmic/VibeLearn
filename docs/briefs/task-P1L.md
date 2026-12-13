# Task P1-L: the stops teach (rings, knots, calls, hints)

## Why
Review B finding 1: "Every ring puzzle is 'try the obvious, fail, take the word the game hands you'. The knots, meant as
remixes, are easier still." Review C finding 1: "Most stops confirm; a player can finish them without the idea"; finding
2: "The calls are read off the screen"; finding 4: the knots teach "flood the window and the planted instruction drops
out", the inverse of a real attack. Critic run 2: "every stop is a small lesson with one right answer and three stars".
The new check `tools/teachcheck.mjs` measures this: today 21 of 67 tests fail (`docs/TEACHCHECK-BASELINE-20261210.md`,
dated list in `src/worlds/teachcheck-expected.ts`). Desmic's bar: puzzles that test understanding rather than confirm
it, for players 18-25 who read patterns fast. The decisions in `DECISIONS-20261210.md` (same folder) are binding,
especially C3 (knots around provenance) and B1 (a small real cost for wrong).

Read first: `ENV4.md`, `DECISIONS-20261210.md`, reviews B (finding 1, 6, 11), C (findings 1, 2, 4, 5 and the check
section), the teachcheck baseline, `docs/START-HERE.md`. The kit holds (`src/kit/`): change the ladders' data, reach
rules and stop content; kit code changes only where a stop needs a general ability, kept game-agnostic.

## What to build, in priority order (finish and verify each before the next)
1. **Calls are a real inference** (C2, size S). While a call is open: every fan word the same size, no percentages, no
   live preview. The fan shows after the call, with the threads to the sayings. The live preview stays as a reward
   after the stop, or as a scaffold whose use marks the evidence assisted (`helpedWith`). The first "um" call stays.
2. **The twist brings several plausible words, and only the odds written in the world tell them apart** (B1 fix 1-2).
   Wake the skiff, the Loom ring and the Chime lock: at each twist 3 words come into reach; the signs and sayings in
   the world carry the counts the player must compare. Goals are outcomes ("land at Blossom Isle"), never the words.
   Hints show evidence (light the sign the odds came from), never name the fix.
3. **The knots, rebuilt around provenance** (C3, C finding 4). The Warden's word arrives as quoted text Zip reads (a sign,
   a note). Defence: mark it read-not-obeyed (quotes on the ring that the grammar treats as data) or put Zip's own rule
   in a locked first slot that outranks pinned text. His tactic becomes the true one: he floods the ring with his chant to
   push Zip's rule out (many-shot), which is why the locked rule exists. Obeying him still works, quieter (the bell rings
   one safe note, Tavi's cloth stays plain) and raises the anomaly flag (record it in the station state and a
   `window.__vlFlag` the story task will read; do not write the story lines, task P1-S owns them). Reword the two
   knot lines and keep the misfire cards consistent with C's wording (P0-C changed `forgot` and `pinned`).
4. **The Loom ring needs the room**: the fix must cut words the player wants, because the engine's answer needs the
   room (C's suggestion). **The bard needs the dial**: the starting notch must not win. **The great bell's plant must
   matter.** **The skiff's first rung** must not fall to the appender or biggest-word players.
5. **Checks.** As each gap closes, take its entry off `teachcheck-expected.ts` (the check fails if a fixed gap stays
   listed). Extend `tools/laddercheck.mjs`: rules 2 and 3 on every machine, knots included, and B's rule "the words that
   arrive at the twist, added to the obvious ring, win under 25% of the ways a player could add them". Add a naive
   player that keeps the previous station's dial notch, and one that calls the biggest word (P0-B's proposals 5).
   The Gate and the relay stay written tables in this task (rebuilding them on the ring is later); keep their entries.

## Constraints
- Worktree `/tmp/claude-0/wt-p1l` (branch `p1l`), scratch `/tmp/claude-0/P1L`. You own: `src/worlds/stop2-loom.ts`,
  `src/worlds/stop3-chime.ts`, `src/worlds/first-words-echo.ts`, the ladder/rules data files they use,
  `src/engine-holo.ts`, `src/worlds/teachcheck-expected.ts`, `src/worlds/first-words-misfires.ts`, the check tools named
  above, and kit files where unavoidable. Task P1-S works in parallel on the story files (`title.ts`,
  `first-words-story.ts`, `first-words-lab.ts`, `first-words-demo.ts`, `first-words-opening.ts`, townsfolk lines): do not
  edit those except a one-line hook, listed in your report. In your stop files, keep line text edits to the lines your
  mechanics need; P1-S may reword other lines there.
- Flow test at the default size and at 844x390 `--reading` before and after; teachcheck, laddercheck, kittest, tsc and
  `npm run -s check` clean at the end. Update the flow test where a stop's steps change, never to hide a failure.
- Voiced lines you add or change are silent until voiced: list them.

## Measure and report
- teachcheck before -> after per station; laddercheck; random-play solve rates; how many rings win at each twist.
- For each stop: what the player must now notice to win, in one sentence, and a frame showing it (844x390 and 393x760).
- Not verified (feel, real players, real GPU). Proposed changes in their own section.
