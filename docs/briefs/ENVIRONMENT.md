# Shared environment for build workers

Last checked: 14 December 2026. Given to every worker with its brief. The supervising session keeps this current.

**20 December 2026, read this first; it overrides the checks, locks and baselines below.** Work now happens on
Desmic's PC in `E:\Projects\VibeLearn`, not in a cloud copy. The old game is frozen at the tag
`old-game-20261220` and is not kept working: do not protect it behind switches and do not run the flow test, the
static check suite, benchmarks or before-and-after runs (`docs/WORKFLOWS.md` section 4). Your task is checked by:
it compiles, it builds, the game starts, and the scene you made has been watched on the RTX and matches your
brief's scene sheet (`docs/DIRECTING.md`). Two windows may look at once; one alone for anything timed (22 Dec; "The
game lock on the PC" below). Look at 844x390 and at 1920x1080, muted, and close your window when you finish.

- **Quality first (owner, 14 Dec 2026, 13:53):** "there is no phone risk as I said, we can just scale down of games, I explicitly said and now for 1000th time don't sacrifice quality for this, we can scale down for phones, please remove all this limits, make the best game possible".
  The High tier is built for his RTX with no cap on texture size, texture memory, triangles, draw calls or megabytes:
  report the numbers, never trade look for them. Medium and Low are scaled down from the finished High afterwards. A
  budget in an older brief is a number to report, not a limit on High.
- **Repo (cloud copy):** `/tmp/claude-0/repo` (git, branch `main`). The game is `experiments/bellweather-arcade`.
  Each worker has its own git worktree and branch (your launch message names them); inside it the game folder has
  `node_modules` symlinked. Edit only inside your worktree and your scratch folder (`/tmp/claude-0/<TASK>/`).
- **Read first:** `docs/START-HERE.md` (what the project is, test URLs, A/B switches), `docs/WORKFLOWS.md` (the
  gates and how work lands), then what your brief names.
- **Checks** (from the game folder): `node node_modules/typescript/bin/tsc --noEmit`; `bash tools/build.sh` (-> `out/`); `npm run -s check`
  (18 run, 18 passed); the flow test `node tools/flowcheck.mjs --input touch --root <frozen build> --out <dir>`
  with `--viewport 844x390 --reading` (landscape only since 14 Dec: always pass the viewport, the tool's default is an upright phone, which is out of scope). A feature behind a URL switch is also run with
  `VL_EXTRA='&<switch>'`. Baseline on main, 14 Dec (build b-0cf97ae9883f): at 844x390 425 passed, 1 failed with no switch; with `&hud=world` 424 passed, 2 failed. Those two
  failures were wrong tests, corrected with the owner's leave on 14 Dec (the outlook-rail test starts 1.5 m in; the Chime
  check waits up to 10 s for Oriel's line): the expected result is now no failures, not yet confirmed by a whole run.
  Any other failure is yours to
  explain.
- **Frozen builds:** copy `out` outside the repo before a long run and symlink `node_modules` beside the copy.
- **Running the game:** headless Chromium, software GL. Colour, glow and frame time here are not a real GPU's; say so.
- **Locks:** two cores. Every command that starts a browser or the game runs as `flock <your lock> <command>`
  (your launch message names `/tmp/claude-0/game.lock.1`, `.2` or `.3`), as a background command with a long
  timeout, each job well under two hours, polled with sleeps. Batch your runs. The machine restarts without
  warning: keep your notes file current so you can be resumed.
- **Spec fidelity:** implement what the brief specifies. Deviations, extra ideas and doubts go in a "Proposed
  changes" section of your report.
- **Tests:** never change what a check asserts to make it pass. If a check is wrong, leave it failing as written
  and say why in your report; the owner decides.
- **Rules:** measure before and after with the same script; look at every screenshot you take; keep each file's line
  endings (in Python, open text with `newline=''`); data over special cases; kit code (`src/kit/`) stays
  game-agnostic; a new tool is listed in `tools/checks.json`. Keep `TASK-<X>-NOTES.md` in the game folder of your
  worktree (done, next, measurements, commits); if it exists, a previous worker was interrupted: audit first, then
  continue. Commit each finished part on your branch. No push. No device, browser-extension, memory, project or
  artifact tools. No subagents of your own unless your launch message allows it. Never print any `.env` contents. If a constraint cannot be met, stop and report.
- **Report shape:** what is committed (branch, head, build id); numbers before -> after; evidence paths you looked
  at; checks touched and why; what changed per file; what is still weak; what is not verified; "Proposed changes".

## The game lock on the PC (22 December 2026)

Two kinds of hold: a look run shares the card with one other (`VL_LOOK=1 node tools/probes/<probe>.mjs ...`, or `node tools/lock.mjs look <who> -- <command>`); a timing run has the game alone (the default; `node tools/lock.mjs timing <who> -- <command>`). No number is ever reported from a look run. Details: `experiments/bellweather-arcade/tools/probes/README.md`, "Two kinds of hold". Do not take the lock by hand with `mkdir`.

A third lane (23 December 2026): checks of what the game *does* (a door holds, an answer is taken, a line plays) run on the laptop's Intel chip, with `VL_CHIP=intel` in place of `VL_LOOK=1`, or `node tools/lock.mjs logic <who> -- <command>`. It is 844x390 at the Low tier, one window at a time, and does not wait for look or timing runs. Look, motion, sound levels and speed are not judged from it, and it is not used while anything is timed, because it loads the processor. Details: the same README, "A logic run".

**Stopping processes (22 Dec 2026).** Stop only what you started, by a process id you have checked is yours. Never by a name or command-line pattern: on 22 Dec one worker's pattern for its own `t2.sh` also matched another worker's `t2.sh` and ended its queue.
