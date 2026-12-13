# Task P1-V: one voice at a time

## Why
Review B finding 4: "Too much text on screen ... on a phone held sideways, three or four boxes of text cover the world
the game wants you to read (the signs *are* the data). The owner's rule is show, don't tell." Measured at 844x390: 2.2-3.3
items and 12-26 words on screen on average, 33-50% of samples with 4 or more items; Blossom Isle asks for 364 blocking
words on 22 screens. Review B finding 9: ranks and stars are mostly silent on a phone; the Chime banner reads "Rank S"
with 1 of 3 stars; the previous stop's rank line plays mid-flight. Critic run 3: "too much text at once". The first build
of this task (V, 29 Nov) was lost when the cloud machine was replaced; this is the rebuild. Desmic's bars: immersion,
"progress is loud", show don't tell, and phones are not allowed to cost the best.

Read first: `ENV4.md`, `DECISIONS-20261210.md`, review B findings 4 and 9, review D finding 7 (show-don't-tell lines),
`docs/START-HERE.md`, and what landed today: P0-C (callout room on landscape phones, `src/loud.ts`, `guide.makeRoom`),
P0-A (callout fates, `window.__vlLoud`), P1-S (lab cut-ins and their queue in `src/story.ts`, `buildLabCutin` in
`src/title.ts`). Build on them, do not undo them.

## What to build, in priority order (finish and verify each before the next)
1. **One voice at a time.** A single speech arbiter for everything that talks or labels: speech bubbles, barks, Zip's
   thoughts, lab cut-ins, rank and combo callouts, toasts, the goal line. One speaking item at once, a priority order
   (story speech > lab cut-in > callout > thought > bark > toast), a queue that holds while a flight, a ring, a card or a
   film is up, and items that expire if they are stale by the time they could show. Keep the existing APIs as the
   entry points so story data does not change.
2. **Goals out of the world.** The goal stars bubble standing over machines goes: goals live in the pause menu and the
   journal, with a one-time callout when a stop's goals first appear. The goal line keeps one short outcome sentence.
3. **Signs speak once.** A sign's text does not also echo as a bubble beside it; Zip's reading of a sign is the sign
   lighting, not a second box.
4. **Ranks and stars on phones.** The rank banner shows the stop's stars, not the last machine's; rank lines queue to the
   landing, never mid-flight; on a landscape phone each rank callout shows (the flow test's rank checks must pass
   without relying on the 14 s window: fix the window in flowcheck to wait for the callout's fate, P0-A's
   `__vlLoud.why`).
5. **Cut the explaining lines** listed in review D finding 7 and review B finding 4 ("Same as my engine, really ...",
   "Called where it would go ..."), unless a line is the only place a fact is taught; list each cut with the reason.
6. **The first floating word** sits clear of Zip's head (the one flow-test failure at 844x390, older than today).

## Constraints
- Worktree `/tmp/claude-0/wt-p1v` (branch `p1v`), scratch `/tmp/claude-0/P1V`. You own `src/guide.ts`, `src/loud.ts`,
  `src/overlay*.ts`, `src/style.css`, `src/echo.ts`, and `src/story.ts` where the arbiter needs wiring. Task P1-L works in
  parallel on the stops (`stop2-loom.ts`, `stop3-chime.ts`, `first-words-echo.ts`, `engine-holo.ts`, misfires, teachcheck
  data): stay out of those apart from listed one-line hooks.
- Measure with the flow test's reading report (`--reading`, `atOnce`) at 844x390 and 393x760 before and after: items on
  screen (mean, most), words on screen, samples with 4 or more items, blocking words and screens, reading-only seconds.
  The flow test at both sizes must end with no new failures; update checks where the design changes, never to hide a
  failure. `npm run -s check` 18/18, teachcheck at its baseline.
- Look at frames of each beat at both sizes before and after, side by side.

## Report
Per file; commits; the reading numbers before -> after per beat; frames; not verified (feel, real phones); Proposed
changes in their own section.
