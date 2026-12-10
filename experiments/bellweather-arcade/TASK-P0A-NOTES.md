# Task P0-A notes: the measuring tools tell the truth (worktree /tmp/claude-0/wt-p0a, branch p0a)

Brief: /tmp/claude-0/briefs/task-P0A.md. Scratch: /tmp/claude-0/P0A. Lock: /tmp/claude-0/game.lock.1.
Files are CRLF in this repo: edit as LF with /tmp/claude-0/P0A/tolf.sh, then back with tocrlf.sh (or python with newline='').

## Item 1: the check gate (done)
Before (npm run check, 15 `&&`-chained commands, build b-344c9d063cb9): stopped at kitcheck (tool listing, 22 unlisted files);
10 checks after it never ran under it (kittest ... assetcheck). Each by hand: all rc 0 except kitcheck rc 1
(/tmp/claude-0/P0A/before/summary.txt).
After: `npm run -s check` = tools/check-all.mjs, 17 run, 17 passed, 0 FAILED, 4 expected ✗ (/tmp/claude-0/P0A/after-check1.txt).

## Item 2: the finishing chain's size (done)
Cause (confirmed in node_modules/three/examples/jsm/postprocessing/EffectComposer.js): given a render target, the composer
reads its size as the CSS size (`_width = target.width`) and `addPass` multiplies by the renderer's pixel ratio again.
Fix at the source, `createPaintedPost` (src/painted.ts): right after `new EffectComposer(renderer, target)`,
`composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(size.x, size.y)`. Right from the first frame, every tier
that has a post (High, Medium, and any other that builds one), every mode.
Checks added: kittest (node, in `npm run check`): builds the post with a fake renderer at ratio 1, 1.5, 2 and compares the AO
beauty target and both composer targets to the drawing buffer (fails before: 2880/1920/1920 and 5120/2560/2560);
`tools/postsize.mjs` (browser, listed in checks.json): loads High and Medium at adaptive=0, DPR 1.5, reads `__vlPost`
widths against the canvas, then fires a resize and requires nothing moved.
Before -> after (software GL, 844x390 at DPR 1.5, quality=high, adaptive=0, `bench=full&benchviews=blossom-gate,chime-isle`,
the rtMB of each row; /tmp/claude-0/P0A/item2/bench-{before,after}/result.json):
- blossom-gate: render targets 264.6 MB -> 199.0 MB; chime-isle: 266.6 -> 201.0 MB.
- largest target: 1899x877.5 MSAA4 95.4 MB -> 1266x585 MSAA4 42.4 MB; the AO beauty's scene pass 1899x877.5 -> 1266x585.
- postsize probe, High: before AO beauty 884.25 wide against canvas 589 (FAIL), composer 589.5 (ok); after all 589.5 (PASS);
  Medium after PASS. (/tmp/claude-0/P0A/item2/postsize-*/)
Also: tools/benchrun.mjs read `dist/` (the build makes `out/`): now `ROOT=out`, plus `DPR` env (it ran at DPR 1, where the
bug cannot show).

## Item 3 - isle views in the benchmark (verified)
`src/kit/bench.ts`: `BenchView.ready?()`; the three measures (`measureView`, `costView`, `soakView`) wait on it
(`awaitReady`: polled each frame up to `readyMaxSec`, default 120, then until the shader program count is stable); a row
records `loaded` (true/false, null for views with no area) and `loadedMs`; `fmtRow` prints `area ready after N s` or
`NOT LOADED (...)`; the recommend rows ignore a not-loaded row; sweep rows from different page loads are merged (`addSweepRow`).
`src/worlds/first-words-bench.ts`: `BenchSpot.needs` = object names that must exist and be visible
(`island-dressing:blossom-isle` etc., the real "dressed" objects the story adds). New spots: `blossom-gate` and `blossom-meadow`
(new; Blossom isle, landing mark + 2 m / -1.6 m, toward [-6,48.5]), `loom-isle`, `chime-isle`, all in the quick set and the
sweep. Hook outside my files: `src/main.ts` `viewOf` passes `ready` (one line).
Run (software GL, High, DPR 1, `bench=1`, `/tmp/claude-0/P0A/job3/bench-quick/`): ten rows, the four isle rows `loaded: true`,
`area ready after` 3.5 / 9.6 / 4.3 / 4.2 s (gate / meadow / loom / chime); town rows `loaded: null`. Draws/tris in the view:
blossom-gate 292 dr 584k, meadow 372 dr 683k, loom 471 dr 791k, chime 562 dr 950k against the town's 114-188 dr 337-440k. The
sweep prints all eight views per ratio. I looked at all four screenshots: dressed grass, trees, banners, the dusk sky on Chime.
Not measured: real-GPU fps (software GL). kittest covers `addSweepRow` and the row text.

## Item 6 - timing protocol
Written in `tools/CHECKS.md` (new "Timing protocol" under the benchmark) and `docs/START-HERE.md` section 6 (bullet).

## Item 4 - dropped callouts say why (verified)
`src/loud.ts` keeps a fate per callout (`timer` -> `queued` -> `shown` | `dropped`), the game seconds it waited split by cause
(stage busy / another callout rising / a choice up / no free place), why a drop happened, and how a shown one ended
(`covered` or `superseded`). Exposed on `window.__vlLoud`: `why(tag)` (one line), `fates`, `queue`, and `dropped` entries now
`{t, tag, reason, waited, blockers, waits}`. Behaviour (when, where) is untouched. `tools/flowcheck.mjs`: the rank and both
combo checks print `{call:null, why, dropped, queue, ...}` instead of a bare `call: null`.
844x390 --reading run (/tmp/claude-0/P0A/job3/flow-844): 356 passed, 5 failed (baseline 355/6; the skiff-outlook combo passed
this time, timing). The three rank checks that still fail now say:
- skiff: `queued since t=96.6; waited: stage busy 0 s, another callout rising 0 s, a choice up 0 s, no free place 14.8 s` (still in the queue: the check looks after 14 s, a callout may wait 120 game s).
- loom: `queued since t=421, behind 1 other: combo:two-calls; ... no free place 0 s`.
- chime: `dropped at t=686.49: no free place (1 box in the way); ... waited 0 s`.
Finding (not changed, it is P0-C's to decide): the chime rank was dropped 0 s after it was queued. In `tickCalls`, `retryT -= dt`
runs every tick when nothing is showing, with no floor, so after a long quiet spell `retryT` is hugely negative and the first
failed try adds `.25 - Math.min(0, retryT)` to `waitT`, which is then over `L.secs.wait` (120) at once. A callout that
meets a box on its first try after a quiet spell is dropped at once instead of waiting up to 120 s. Suggested fix: clamp
(`retryT = Math.max(retryT - dt, -.25)` or add only `dt` since the last try).
Default size (job3/flow-default): 361 passed, 0 failed.

## Item 5 - tool drift (verified)
Before (supervisor's reading, 10 Dec): `speedrun.mjs --reading --root <build>` stopped at the skiff, 2 passed, 9 failed;
`flightprobe.mjs` could not start the Loom and Chime flights. (My first run with only the skiff repair: 3 passed, 9 failed,
log in /tmp/claude-0/P0A/job4/speedrun.log; I did not re-run the old flightprobe, I read the code.)
Causes and repairs:
1. Skiff: the world opens the skiff's engine only once every goal word is in hand ("Find the skiff's words (1 of 2)",
   `ECHO_NEEDED` includes `rise`), the rules' shortest run takes only `Skiff`. `tools/lib/solve.mjs` `safeMoves` (moves that
   keep the goal reachable and are not wrong); `tools/speedrun.mjs` step 3b takes a harmless in-world move of a kind the
   shortest run uses (never an undo such as "Put it back": my first version looped take/put at the Gate) and records a finding.
2. `tools/games/first-words.mjs` (the Bellweather route): the goal after Tavi is "Tavi is free. Mira's marks lead on." (task U),
   no longer "Chime Isle", and it has no marker; cards after a banner open later than one `answer` pass waits, and a card hides
   the goal: new `readOn` loops until the goal line is back; Stop 3 waits up to 70 game s for the banner (it takes ~40 after the
   great bell, was 20).
3. `tools/flightprobe.mjs`: boarding Loom no longer opens an "Onward" card (the board action starts the flight); Chime's mooring
   offers the Warden's knot first (`skiff-knot`, task R rung 4): the probe restores that station with its rules' perfect run.
Runs (software GL, touch, `--reading`, frozen build out-b2): flightprobe `--flights loom,chime --ways hands-off,steered`:
7 passed, 0 failed (5 of 5 rings, landed in 16 s each, rider inside the frame, /tmp/claude-0/P0A/job4/flight/);
speedrun `--reading --verbose`: 43 passed, 0 failed, 3 warnings, 959 game seconds Start to the end, all seven checkpoints
walked (/tmp/claude-0/P0A/job8/speedrun/; the run before the last text edit: 42/1, /tmp/claude-0/P0A/job7/).
Warnings (design notes the tool prints): wake-skiff takes "sink" and "rise" because the goal asks for them; blossom-gate's
second note was found by looking round, not where the goal pointed.

## Final checks (build b-4add3d273e3f, tree at ee955b8 + this note)
tsc clean; `npm run -s check`: 17 run, 17 passed, 0 FAILED, 4 expected; kittest 0 failures; laddercheck 0 failures.
Flow, default size (/tmp/claude-0/P0A/job9/flow-default): 361 passed, 0 failed (baseline 361/0).
Flow, 844x390 --reading (job9/flow-844): 354 passed, 7 failed; the earlier run on the near-final build had 356/5, baseline 355/6.
The count moves with timing: the rank/combo failures are callouts still queued behind others when the check looks (14 s),
now printed with the queue; one real drop (chime rank, the immediate-drop finding under item 4).
