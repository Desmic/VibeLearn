# Task DX1: tools that say what the game did and why (a flight recorder, "why can't he move", one maintained player)

22 December 2026. Supervisor: Claude. Owner: Desmic, 22 Dec: "if you think in light of all this that we should
upgrade our diagnostic or debug tools then do it". Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-DX1-NOTES.md`; write the model you run as at its top.

## Why (what went wrong today, each a gap in the tools)

1. **A stale script called a working level broken.** `tools/probes/sup-wholerun22.mjs` (a copy of a copy:
   there are 207 files in `tools/probes/`, each task copying the last) predated the Warden's shell
   (`src/city/trap-place.ts`) and the page's new timing. It printed `NOT THERE` thirteen times and three
   `TIMEOUT`s. A worker (FX1, `TASK-FX1-NOTES.md`) needed an hour of reading to learn that he was standing at
   the shell's wall and the script was out of date.
2. **Nothing says why he cannot move.** A held shot, a wall, the shell, a pause, a stop for a hit, input given
   to a scene: all look the same from outside.
3. **The game keeps no record of what it did.** An outside reviewer (Astra, task AV4,
   `quality/av4/ODDITIES.md`) sees and hears oddities but must guess causes: a spoken take repeating every
   21 to 22 s, a bubble's words not matching the voice heard, a 2 s freeze in the film ("Capture may
   contribute"), a silent line between two voiced ones, a cartoon sound on a sad pose. For each the question is
   "what did the game start at that second, and who asked for it".
4. **Frozen stills passed as motion.** `capture=1` stops the game's loop; several tasks made "motion strips"
   that were one frame repeated, and nobody could tell from the pictures.
5. Desmic, 20 Dec: "we spend too much time on testing things. Rather than building it". These tools exist to
   make finding a cause take a minute. They are not a new check suite: nothing here gates a build.

## What to build, in order (finish and try each before the next)

1. **The flight recorder** (`src/kit/trace.ts`, game-agnostic). `trace(kind, what, data?)` is a no-op costing
   nothing measurable unless the page was opened with `?trace=1`; then it appends `{ t (game seconds), wall (ms),
   frame, kind, what, data }` to a ring (say 20,000 entries) reachable as `window.__vlTrace` with `dump()`,
   `since(t)`, `around(t, secs)` and `clear()`. Call it from the few choke points everything passes through,
   one line each, not from every feature:
   - a line shown in the world (speaker, text, where on screen) and a line ended (why: timed out, cut, replaced);
   - a voice clip asked for: played, or **silent because no clip exists** (the key that was looked up);
   - a sound asked for by name (and by whom when the call site knows), music and bed changes;
   - a shot or lens taken and released (who asked, how long held), control taken from and given back to the player;
   - the run's phase and step changes, the play's phase, a problem solved, a word made, dropped or lost;
   - a person's clip changed (who, from, to) only for people within the shot;
   - a long frame: any frame gap over 33 ms, with its length and whatever was traced inside that frame; and,
     where three.js makes it visible, a shader program compiled or a texture uploaded in that frame;
   - page errors and lost graphics.
   Kit code names no game content; game code passes the names in.
2. **"Why can't he move"** (`window.__vlDebug.held()` or the nearest existing home): one call that returns, in
   plain words and data, everything currently keeping the player's input from moving him or keeping the
   camera from him: a held shot (whose), a scene owning control, pause, a hit stop, the shell (and the distance
   to its wall), the nearest collider he is pushed against (its name), no ground ahead. Empty when he is free.
3. **One maintained player** (`tools/probes/lib/player.mjs`, and `tools/wholerun.mjs` that uses it): the moves
   every probe re-types today (walk by the stick to a point, say a line, wait until, touch, say a ghost, open
   the wheel and set a row, look at a thing, take a still stamped with game time), written once. Start from
   FX1's `tools/probes/fx1-wholerun23.mjs` once `TASK-FX1-NOTES.md` says it runs whole. Rules for it:
   - every wait that times out and every walk that fails prints `held()` and the last five seconds of trace,
     so the log says why;
   - it opens the page with `?trace=1` and writes `trace.json` and a readable `timeline.txt` beside its stills;
   - it never uses a switch or a remote call a player has not got without printing that it did (the pool's
     locks could be opened remotely with the pool shut: `TASK-AV2-NOTES.md` A5);
   - it refuses to label stills as motion when the game's loop is stopped: read the game's frame counter
     around each still and print `FROZEN` if it did not advance.
   Do not rewrite the 207 old probes. Leave them; say in `tools/probes/README.md` (new, short) that new probes
   import the library and that a task which changes the route or the timing of the level updates
   `tools/wholerun.mjs` in the same task.
4. **A reader** (`tools/trace.mjs`): `node tools/trace.mjs <trace.json> --around 234 --secs 6`, `--kind sound`,
   `--long-frames`, `--silent-lines`, `--repeats` (the same line or sound asked for again within N seconds),
   printing a plain table. Then use it on one whole run and answer from the trace, as a trial of the tool,
   these rows of Astra's list: **F06** (what is compiled or uploaded in the two 2 s freezes of the film),
   **F09** (the 944 ms stall at the hand-over), **B08** (who repeats the spoken take every 21 to 22 s), **B06**
   (which line was shown and which clip was played), **W02** (the key looked up for Zip's silent answer),
   **W08** (who asks for the rising sound at the loss). Write the answers in your notes; fix nothing in those
   features (other tasks will), except a one-line fix that is plainly a slip.
5. If there is time: `?trace=1&tracehud=1` draws the last six events in a corner for a person watching (a
   debug aid only, never on without the switch).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/dx1/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- **Others are in the source now.** FX1 holds `src/city/play.ts`, `src/hud-world.ts`, `src/first-run.ts`,
  `src/kit/air-letters.ts`, `src/court-scene.ts`, `src/story.ts` until its notes say done; MF1 is in
  `src/people/**`; Astra may be in the sound files (`src/sfx.ts`, `src/kit/soundscape.ts`,
  `src/film/film-sound.ts`, `src/worlds/first-words-sound.ts`). Build `trace.ts`, the reader and the library
  first. When you add a call to a shared file: re-read it immediately before the edit, add your one line,
  change nothing else, and list every such line in your notes. If a file is mid-change by another, come back
  to it later.
- With the switch off the game must be the same: no new per-frame work, no new allocations in the loop. Show
  it with the main thread's frame time at the court's first view, same build before and after, three runs each.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-dx1`; never move a lock you did not take. A long audit and
  two workers share it: keep your runs short and few, and wait your turn.
- Runs are muted, landscape, High, Chrome on the RTX, at 844x390 and 1920x1080.
- Kit code (`src/kit/`) names no game content, in code or comments. Keep each file's line endings.
- Checked by `npx tsc --noEmit` clean, a build, and the game watched; not by the flow test, `npm run check`, kit
  tests or benchmarks.

## Report

What exists now and how to use each in one line; the six answers from the trace; the before and after frame
time with the switch off; every line added to a shared file; what is weak; what you did not verify. Add a short
section "Finding a cause" to `experiments/bellweather-arcade/tools/CHECKS.md` (the three commands a worker or a
reviewer runs first).
