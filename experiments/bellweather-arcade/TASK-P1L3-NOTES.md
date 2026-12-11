# Task P1-L3 notes: Loom Isle teaches pieces; no pause at the tower lock; the Gate's empty note; evidence for near misses

Brief: `/tmp/claude-0/briefs/task-P1L3.md` (env `ENV4.md`, decisions `DECISIONS-20261210.md`). Worktree
`/tmp/claude-0/wt-p1l3`, branch `p1l3` (from main ce7b06b). Scratch: `/tmp/claude-0/P1L3` (scripts in `scripts/`,
evidence in `ev/`, baselines in `base/`).

## Baseline (main ce7b06b, 11 Dec, before any change)
- build ok; `npm run -s check` 18 run, 18 passed (`base/check.txt`).
- teachcheck: 74 tests on 9 stations, 4 failing, all known (`base/teachcheck.txt`): loom-fit teaches:pieces,
  teaches:room, naive:random (24.3%); loom-ring teaches:pieces.
- Flow runs on ce7b06b: the supervisor's, `/tmp/claude-0/ev/merge-l2/`.

## Plan (brief order)
1. Loom Isle teaches pieces (loom-fit and loom-ring derived from the spools; room in pieces; naive players fail).
2. No pause at the tower (the lock's rules made in idle slices from Chime Isle's load; fallback on first use).
3. The Gate's empty note (its own outcome, line, card or none).
4. Evidence for near misses (judgementKind).

## Done
- Part 1 (27f5428): kit/cuts.ts (a cut step derived from pieces and a room: a toggle per gap, `cut`, `hear.<word>`);
  loom-fit on it (8 slots, the oldest fall off the left, new decision `rail-hears`); loom-ring room 8 ("Loom free Tavi" +
  tail = 8 words but 11 pieces), "please" one piece; teach.mjs/teachcheck read cut steps; 4 expected entries off;
  kittest cases; flow test's Loom moves changed. Flow `--only loom` on build-a: 47 passed, 0 failed (ev/flow-a-loom).
  Follow-up (part 2 commit): the 8-slot rail fitted at 393 (inline compact slots, the fallen piece above the rail).
- Server restart 11 Dec ~03:10 killed the first Loom flow run; audited 09:45 (tsc ok, nothing uncommitted), re-ran.
- Part 2: kit/ladder.ts ladderRulesSteps/ladderTableSteps/ringSetExprSteps (generators; ladderRules = run to end;
  ringSetExpr passes rings down instead of refiltering: same output, ~2x faster); kit/game-rules.ts lazyRulesSliced,
  prepareRules (requestIdleCallback slices of <= 4 ms; fallback: read early, the rest at once), sliced validation and a
  trusted body the engine takes without re-checking/copying. Hooks in story.ts: prepareLoomRules() in readyLoom,
  prepareChimeRules() in readyChime (one line each + import names).
- Part 3: kit grammar `blank` (the engine said nothing because it read nothing to say); the Gate: gossip (tea stall) alone
  -> `blank` (was rises-and-hangs -> dizzy-door card); its own line "This note says no way at all, pal." (island.ts),
  no misfire card; Gate rules v4; line listed unvoiced in public/voice/lines.json.
- Part 4: judgementKind: not forced if a different verdict is within two of the player's own non-judging moves.

## Measurements
- teachcheck 74 tests / 4 failing (known) -> 75 / 0. Random play loom-fit 24.3% -> 0.0%; others unchanged.
- Tower probe (tools/probes/p1l3tower.mjs, median of 3, loaded 2-core swiftshader): before (ce7b06b) 393x760 tap->ring
  3465 ms, longest task at tap 2350 ms (lock rules made at the tap 2.1-3.5 s); 844x390 6921 / 5296 ms. After (build-d,
  idle slices once a frame): 393x760 1314 / 347 ms; 844x390 1320 / 327 ms; lock and bard rules 0 ms at the tap (made
  in slices). Build-c (slices only when idle, timeout 100 ms) starved at 844 under load: 2754 / 1941 ms -> cadence fix.
- Reading at Loom Isle (844 --reading): see ev/flow-f-844 or flow-g-844 (loom-puzzle beat; base 71 words, 18.6 s).
- teachcheck time grew (loom-fit capped explore ~19 s, loom-ring 144k states ~+27 s): 277 s under load vs 300 s limit.
- Final: check 18/18 on cc3b32d (ev/check-g.txt); flow default on build-f 389 passed 0 failed (ev/flow-f-default);
  844 --reading on build-f: first run killed by the 11:10 restart at 382 passed 0 failed (up to [views]); rerun flow-g-844.
- Evidence (scripts/evidence.mjs): relay jam send all four words and bard cold plain line: not logged -> logged.

## Commits
- 27f5428 part 1 · d1e8d8d parts 2-4 · cc3d06a slice cadence · ea24a3e merge ba424db · cc3b32d wide-screen rail fix
