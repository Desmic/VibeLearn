# Task P0-B notes: a check that every stop teaches its rule

Brief: `/tmp/claude-0/briefs/task-P0B.md` (env `/tmp/claude-0/briefs/ENV4.md`). Worktree `/tmp/claude-0/wt-p0b`, branch `p0b`.
Scratch: `/tmp/claude-0/P0B`.

## Baseline (before any change, 10 Dec)
- build ok; kittest 0 failures; laddercheck 0 failures 0 warnings; check:fixture 0 failures.
- kitcheck: 1 failure on main (22 tools unlisted in checks.json: P0-A's job), not mine.

## Plan / decisions
1. `tools/teachcheck.mjs` + `tools/lib/teach.mjs` (engine). Kit side: pure functions `settingsOf` / `judgementKind` in
   `src/kit/station.ts` (used by the static "no default wins" test, and in part 2 by the station at runtime).
   Data: `src/worlds/teach-expected.ts` (schema `vibelearn.teachcheck.v1`): per game id, the idea -> switch map and
   the expected (dated) failures.
2. station.ts: `helpedWith()` (no argument: every decision), one-line hook where the ladder shows a hint
   (`src/engine-holo.ts`), forced/untouched judgements not logged (returned as `unjudged`), kittest cases.
3. Baseline doc `docs/TEACHCHECK-BASELINE-20261210.md` + expected lists.

## Done
- Part 1 (commit below): `tools/teachcheck.mjs`, `tools/lib/teach.mjs`, `settingsOf`/`verdictOf`/`judgementKind` in
  `src/kit/station.ts` (pure, not wired yet), checks.json entry `teachcheck` (scope system), data file
  `src/worlds/teachcheck-expected.ts` (ideas map; expected lists empty for now). First run: 67 tests on 9 stations,
  21 failing (`/tmp/claude-0/P0B/tc-run2.txt`); fixture 5 tests, 3 failing. ~36 s (random play 1,000 runs is half).
  Self-test (a station left on its answer) caught by first-option, random and default. Expected-list compare checked
  on a scratch fixture (`/tmp/claude-0/P0B/fx/game.mjs`): fixed, stale and undated entries each fail.
  kitcheck: only the pre-existing unlisted-tools failure; tsc clean; toolsyntax ok.

- Part 2: `createStation` now tracks the fields the player changed (`touched`, rebuilt on `restore`) and asks
  `judgementKind` at each judgement: a forced move, or a right answer on a setting never changed, is returned in
  `judged` with `evidence: false, why` (the game's reactions are unchanged) but not logged (no learning event, no first
  try, no right call). `helpedWith()` with no decision marks help toward all of the station's decisions. Hook (one line,
  outside my files): `src/engine-holo.ts` where a ladder hint shows: `if (hint) st.helpedWith();`. kittest +9 cases
  (209 -> 0 failures). Real rules (`/tmp/claude-0/P0B/perf-judge.mjs`): lock, knot, loom ring logged; bard's right cast
  at the starting warm dial not evidence (untouched); slowest judged act 9.5 ms (loom ring).
  Checks: tsc ok; kittest, laddercheck, pealcheck, storycheck, rulecheck, ngramcheck, blindcheck, check:fixture,
  toolsyntax, tapsafe all 0 failures (uttercheck's 1 warning is pre-existing, utter lab).

- Part 3: expected lists (first-words 21 entries, night-market 3, each dated 2026-12-10 with why) in
  `src/worlds/teachcheck-expected.ts`; baseline doc `docs/TEACHCHECK-BASELINE-20261210.md` (repo root docs).
  Checked by hand on the built data: dropping an entry gives "NEW GAP", listing a passing test gives "FIXED, take it
  off", a missing test "does not exist", an undated or unexplained entry fails (all exit 1).

## Final measurements (10 Dec)
- tsc clean; kittest 0 failures (207 passing, was 198); laddercheck 0/0; teachcheck game: 67 tests, 21 failing, all
  known, exit 0 (~36 s); fixture: 5 tests, 3 failing, all known, exit 0; check:fixture 0; storycheck 0; toolsyntax ok;
  kitcheck: only the pre-existing unlisted-tools failure (P0-A).
- Outputs: `/tmp/claude-0/P0B/tc-final.txt`, `tc-fixture-final.txt`, `kittest-final.txt`, `laddercheck-final.txt`.

## Commits (branch p0b)
- 1905b7f part 1 (teachcheck)
- 513c4b8 part 2 (honest evidence)
- part 3: this commit (expected lists + baseline doc)

## Next
Done; report to the supervisor (merge note: checks.json gets one entry, `teachcheck`, after `laddercheck`).
