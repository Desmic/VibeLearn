# Task P0-B: a check that every stop teaches its rule (worktree /tmp/claude-0/wt-p0b, branch p0b)

Read `/tmp/claude-0/briefs/ENV4.md` first, then `docs/review-20261210/C.md` in full (learning progression): its findings
1, 2 and 5, and its section "A cheap automatic check that a stop teaches its rule". The reviewer's prototype scripts and
their outputs are in `/tmp/claude-0/review/C/` (`ablate.mjs`, `ablate2.mjs`, `naive.mjs`, `bard.mjs`, each with a
`.txt`); read them, they are your starting point (copy what you need; that folder is scratch and may vanish).
Also read `docs/review-20261210/B.md` finding 1 (the ring puzzles follow one script).

## Why
Desmic wants "puzzles that test understanding rather than confirm it". The review proved with scripted players that
most stops can be passed without the idea they teach. Before any stop is rebuilt we need an automatic, game-agnostic
check that says so, so a rebuilt stop can be shown to be fixed and the game-making system can run it on any game.
The closest open project, Game-Anything, has the same idea: remove a deciding rule and the outcome must change.

## Build, in order (finish, verify and commit each before the next)
1. **`tools/teachcheck.mjs`** (node only, no browser; listed in `tools/checks.json`, scope "system"; its engine in
   `tools/lib/` or the kit so it names no game content; what to test comes from the game's own data: each station's
   `teaches` tags, ladders and rules). For every station it runs three families of test and prints one line per test:
   - **Rule-off ablation.** For each idea the station claims to teach, switch that idea off (the reviewer's prototype
     shows how per idea: uniform odds instead of the counts, no window limit, temperature fixed, the pinned word
     ignored, and so on) and require that the station's scripted solution now fails or its outcome changes. A station
     whose solution still passes is "not teaching <idea>".
   - **Naive players must not pass.** At least: an appender (adds each newest word), a biggest-glyph picker (always
     casts the fan's top word), a first-option picker, and a random player (report its pass rate over 1,000 seeded
     runs). A station any of the first three solves, or the random one solves more than 5% of the time, is flagged.
   - **No default wins.** A decision may be logged as right only if at that moment at least two loadable choices
     existed and the default or untouched setting was not the winning one.
2. **Honest evidence** (review C finding 5): `helpedWith` is defined at `src/kit/station.ts:91` and called nowhere.
   Wire it: an answer given after a hint that names the fix is recorded as helped, forced or default moves are not
   logged as decisions, and add kittest cases. This changes records, not gameplay.
3. **Baseline report.** Run teachcheck on the current game and on the `fixtures/night-market` game. Write
   `docs/TEACHCHECK-BASELINE-20261210.md`: per station, which tests fail today and why, in plain words (this is the work
   list for rebuilding the stops). The check must not break the gate while the stops are unrebuilt: today's failures go
   in an `expected` list in the game's data with a date and the reason, the check passes when exactly those fail, and
   it fails when a NEW gap appears or when an expected one stops failing without being removed from the list.

## Constraints
- Files you own: `tools/teachcheck.mjs`, `tools/lib/teach*.mjs`, `tools/checks.json` (your entry only; task P0-A is
  also editing this file and `package.json`: keep your edit to one added entry and report it for the merge),
  `src/kit/station.ts` and its tests, the new doc, and one `expected` data file under `src/worlds/`.
- Do NOT change any puzzle, ladder, stop data or text: this task measures; rebuilding stops is later work.
- No game runs needed; if you find you need one, your lock is `/tmp/claude-0/game.lock.2`.
- Final checks: tsc clean; kittest 0; laddercheck 0; teachcheck passes with the expected list on both games.
