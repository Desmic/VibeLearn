# Task P0-A: the measuring tools tell the truth (worktree /tmp/claude-0/wt-p0a, branch p0a)

Read `/tmp/claude-0/briefs/ENV4.md` first, then `docs/review-20261210/F.md` (code and tests), `E.md` (performance; its
first finding and its "bench views" notes) and `RTX-NOTES.md` (including the correction at the end).

## Why
The review found that we were not measuring where it hurts: the one-command check has been failing for weeks, the
benchmark stands only in town, a sizing bug inflates every benchmark, and a dropped callout looks the same as a broken
one. Desmic: "Expects a measured baseline before performance fixes".

## Build, in order (finish, verify and commit each before the next)
1. **The check gate.** `npm run -s check` must run every check and print one summary line per check plus a final count,
   instead of one `&&` chain that stops at the first failure. Then make the tool-listing check pass honestly: list each
   real tool in `tools/checks.json` with its scope; move one-off, task-named probe scripts (in `tools/` and loose in the
   game folder) into `tools/probes/` (or `tools/archive/` when they no longer run) and teach the listing check about that
   folder; `tools/concept.py` moves to `tools/assets/concept.py` (update `docs/` references). Do not delete anything.
   Report the check's result before and after, check by check. The 4 known fixture failures stay failing and are named
   as expected in the summary (they are deliberate fixture cases; say so in `tools/CHECKS.md`).
2. **The finishing chain's size.** Review E finding 1: `createPaintedPost` (`src/painted.ts`, about line 319) hands the
   composer a target already in device pixels and the composer multiplies by the pixel ratio again, so with `adaptive=0`
   (and `draw=lazy`, `capture=1`) the AO's beauty target is 2880 wide instead of 1920 until a resize. Confirmed on the
   RTX: `[__vlPost.ao.beautyRenderTarget.width, __vlPost.composer.renderTarget1.width]` reads `[2880, 1920]` and becomes
   `[1920, 1920]` after `dispatchEvent(new Event('resize'))`. Fix it at the source so the sizes are right from the first
   frame in every mode. Add a check (in kittest or a small node+harness probe listed in checks.json) that reads those
   two widths after load in the harness with `adaptive=0` and fails if they differ from the drawing buffer's width.
   Report render-target MB before -> after from `bench=census` on two views.
3. **Benchmark views on the isles.** Add views on Blossom Isle (the gate and a meadow view), Loom Isle and Chime Isle
   (dusk) to the sweep and quick sets (`src/worlds/first-words-bench.ts`), each waiting until its area has finished
   loading and dressing (review E: the meadow kit arrives after the first frame; wait on the real signal, not a timer).
   The bench must record, per view, that the area was fully loaded when it measured.
4. **Dropped callouts say why.** In `tools/flowcheck.mjs`, the rank and combo checks print `call: null` when a callout
   was dropped. Make the loud-progress layer expose its drops with the reason (`src/loud.ts`: no free place, superseded,
   stage busy) and print that in the check's detail. Do NOT change where callouts appear; task P0-C owns that.
5. **Tool drift.** `node tools/speedrun.mjs --reading --root <build>` stops at the skiff on this build (2 passed, 9
   failed) and `tools/flightprobe.mjs` cannot start the Loom and Chime flights. Find out why (the stops changed in task
   R on 29 Nov) and repair both so they run to the end; they are the sources for words-to-read and flight numbers.
6. **A timing protocol note** in `tools/CHECKS.md` and `docs/START-HERE.md` section 6: before any real-GPU timing, run
   `nvidia-smi` and record memory in use and load (on 10 Dec another job on the card produced a false 15 fps reading);
   one fresh browser per measurement (a second page in the same browser is throttled); wait for the area to finish
   loading; `adaptive=0` only after item 2 has landed.

## Constraints
- Files you own: `package.json` scripts, `tools/**`, `src/painted.ts` (item 2 only), `src/worlds/first-words-bench.ts`,
  the bench code in the kit, `src/loud.ts` (item 4: expose drops only), docs named above. Two other workers are editing
  `src/worlds/*story*`, `src/title.ts`, `src/guide.ts`, `style.css` and stop data: do not touch those.
- Your lock: `/tmp/claude-0/game.lock.1`.
- Final checks: tsc clean; the new `npm run -s check` summary; kittest 0; laddercheck 0; flow test at the default size
  with no new failures against the supervisor's baseline.
