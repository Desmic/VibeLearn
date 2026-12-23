# Probes

One-off scripts that play or look at the game for one task. Most are records of finished tasks: they were copied from each
other and many no longer match the level. Don't copy one, and don't trust an old one's `NOT THERE` or `TIMEOUT` until
`__vlDebug.held()` has said why.

- A new probe imports the maintained player: `import { openGame, takeLock } from './lib/player.mjs'` (the moves, the
  stills, the recording, and the reason printed when a wait or a walk fails).
- The whole level is `tools/wholerun.mjs`. **A task that changes the route or the timing of the level updates that file in
  the same task.**
- `tools/trace.mjs` reads the `trace.json` a run leaves. Where to start: "Finding a cause" in `tools/CHECKS.md`.

## Two kinds of hold on the game (22 December 2026), and a third lane (23 December)

Desmic, 22 Dec: "why can't we use two or 3 game instance for dev work or debug, sure framerate would take a hit but
things may move faster, and use only one game instance for things that require it by nature". That day seven workers
queued behind one lock, and a dead holder stopped all of them for ten minutes.

- **A look run** shares the card with up to two others (three slots since the evening of 23 December; three windows held 5,527 of the card's 6,144 MiB on 22 Dec, so the third opens only while the card has room and the window before it has had 75 s to load, `VL_LOOK_STAGGER`): stills, strips, walks, a scene played to see whether it
  works, sound capture. Start it with `VL_LOOK=1` in front of any probe built on `lib/player.mjs`
  (`VL_LOOK=1 node tools/probes/x.mjs ...`), or wrap any other command: `node tools/lock.mjs look <who> -- <command>`.
  It holds `_scratch_review/gamelock-look-<n>`. **Never report a frame time, a stall, a count of long frames or a
  load time from a look run**: its log says so on the line where the slot is taken. It waits while the video card
  holds more than 3,000 MiB of its 6,144 (`VL_LOOK_VRAM`; slots: `VL_LOOK_SLOTS`), and while a timing run holds or waits for the lock.
- **A timing run** has the game alone, as before, and is the default: anything whose numbers are reported
  (frames over 33 ms, ms a frame, seconds to the first picture, GPU time). It holds `_scratch_review/gamelock`,
  waits for the look runs to finish, and no look run starts while it waits or runs. It then waits up to four
  minutes for the processor to be under 45 % busy (other workers' builds), and its log says how busy the
  processor was at the start and at the end: a run marked `NOT QUIET` is run again or reported as doubtful.
  After a timing run the next one waits 20 s so look runs get a turn.
- **Look runs take their turn in the order they asked (23 December).** A waiting look run writes a ticket in
  `_scratch_review/gamelock-queue/` and only the oldest ticket may take a free slot (that morning twenty probes raced for two
  slots and some waited over an hour while later ones got in). Nothing to do in a probe: `takeLock` does it. A ticket whose run
  was killed is passed over after 45 s. Measured that morning: about 18 look runs finish in an hour, 3 to 4 minutes each, so
  put several stills into one run and do checks of what the game does on the logic lane. Logic runs take their turn the same
  way since the evening of 23 December (tickets in `_scratch_review/gamelock-logic-queue/`): until then a run that asked later
  could take the one slot from one that had waited an hour. A run started before that change holds no ticket and races as before.
- **A logic run** (23 December) plays the level on the laptop's other graphics chip, the Intel one, at the Low tier and
  844x390, for checks of what the game *does*: does the door hold, is the right answer taken, does the line play, does
  Escape lock the page, where the page's own words and controls sit. Start it with `VL_CHIP=intel` in front of any
  probe built on `lib/player.mjs` (instead of `VL_LOOK=1`), or `node tools/lock.mjs logic <who> -- <command>`. It
  holds `_scratch_review/gamelock-logic-1`, uses none of the RTX's memory, and neither waits for look and timing runs
  nor makes them wait. One window only: measured on 23 Dec (`tools/probes/sup-chip-try.mjs`), one window settles at
  about 35 frames a second with the game's clock at true speed after a warm-up of about 30 s (the player waits for
  it and says `warmed up`); a second window starves at 5, with or without Chrome's background throttling. The first
  time anything new is drawn the clock falls behind for a moment, so wait on what the game says (`g.until`), not on
  a count of seconds, and allow twice the time. **Never judge look, motion, sound levels or speed from a logic run,
  never show its stills as evidence of how the game looks, and stop using it before anything is timed** (it loads
  the processor). 1920x1080 is refused.
- **A hold names its owner** (a file `pid` inside it, since 22 Dec 20:35). A run that is killed never gives its hold
  back; a waiting run now moves aside a hold whose process no longer exists (`...-stale-pid<N>-gone`). A hold
  without that file is an old or hand-made one: only the supervisor moves it.
- **`VL_VIDEO=<folder>`** in front of a look run writes a silent `.webm` of the whole run there, for showing.
  `node tools/lock.mjs timing <who> -- <command>` does the same for other commands.
- A command started by `tools/lock.mjs` does not take the lock a second time (a hold inside a hold waited for
  ever on 22 Dec). Taking the lock by hand with `mkdir` is the old way: it does not wait for look runs and
  nothing gives it back if the holder dies. Use `tools/lock.mjs`.
- A hold whose owner is gone (no test Chrome open, the card idle, no process behind it) is freed by the
  supervisor only, by renaming it `gamelock-done-<time>-stale-<who>`.
- If the game says "The graphics didn't come back", the card or the machine ran out of memory: stop, say so,
  and run that step as a timing run.

## What a full machine taught (23 and 24 December 2026)

Measured on the evening of 23 December with about fifty workers in the one checkout: all 16 processor threads busy, any
program taking 15 to 90 s to start, git taking minutes, the look line moving one place in half an hour. Part of the cause
was outside the project (Citrix Workspace's App Protection waking a thread in nearly every process; four stuck Dropbox
updater copies). The habits below hold on any full machine.

- **Two look windows while memory is short.** With three windows open the PC ran out of memory about 23:00 on 23 Dec
  (several runs said "The graphics didn't come back"). The third slot is held shut by a small keeper
  (`_scratch_review/gamelock-look-3/plug.txt`) and opens by itself for a timing run.
- **One ticket per worker in a line at a time.** A worker that queues five runs holds the line for everybody: put the
  stills that answer one question into one run, and do checks of what the game does on the logic lane.
- **A joined build's whole walk and a landing's one start check may go first**: `VL_LOOK_FIRST=1` or `VL_LOGIC_FIRST=1`
  in front of the probe. Nothing else may.
- **Type checks and Blender jobs take turns by themselves** (`tools/lib/heavy-gate.mjs`: two type checks on four threads
  each, the compiler's launcher calls it; any other heavy command: `node tools/lib/heavy-gate.mjs <lane> -- <command>`).
- **Reviewers read prepared diffs and start no program.** One `git status` and one `git diff` are taken for a whole
  batch and split into a file per path; a review that starts fifty `git` commands stops the machine.
- **The probes' address is plain http by default** (`http://gpu.test`). Chrome gives a page no `setSinkId` there, so the
  sound's usual path, the one a player on localhost or https gets, never runs in a probe (ledger FS1-D6, found by MU1).
  `VL_ORIGIN=http://gpu.localhost` in front of a probe serves the game from a secure address; the log then has an
  `origin` line. Prove anything about sound starting, stopping or coming back on that address. The default changes
  once a whole walk of the level has run on it.
- **A clean type check does not prove that the game starts.** On 24 Dec a joined build type-checked clean and stopped
  at its start ("Cannot access 'g' before initialization", ledger JB1-D1). A landing's staged tree is type-checked by
  itself and then built and opened once: `tools/landing/idx-tsc.sh`, then `tools/landing/idx-start.sh`.
- **Keys.** Since 24 Dec Space is the leap and F holds Zip's chest (ledger JB1-D8). `setRow` in `lib/player.mjs` presses
  the right one for the build it is given.
- **In this PC's Git Bash `grep -P` does nothing** (it fails without a word): scripts compare with `tr`, `[ = ]` or `grep -E`.
