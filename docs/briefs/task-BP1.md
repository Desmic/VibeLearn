# Task BP1: Ready for a fresh player

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-BP1-NOTES.md`. Paths below are from
`experiments/bellweather-arcade/` unless they start with `docs/`.

## Why

Desmic: "the most important thing about the game is the fun. The gameplay should be fun, or else we fail."
(`docs/PLAY-FIRST.md`, 18 Dec). On 20 Dec: "we spend too much time on testing things. Rather than building it", so
blind play waits until the new first level is whole (`docs/WORKFLOWS.md` section 4). On 5 Oct he asked that a tester is not
told what to test (`tools/AI-PLAYTEST.md`, "How it runs"). This task gets the tools ready, so that nothing has to be
built on the day the level is whole.

It answers one gap: "No blind player has played this level, and the recorded whole runs contain no wrong answer"
(`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`, section "newcomer-understands-and-unsticks"). The last blind run (58, 14 Dec)
was of the old game. The whole-level script knows every answer and makes its pool and seal moves by call, not by touch.
(The gap list's own check found one earlier recorded run that lost the seal three times on purpose, `TASK-PL4-NOTES.md` 14:19; it was
before the shell and the wheel, and its pool and seal moves were calls too.)
Several other gaps in that section say, mostly from reading code, where a player is met with silence. Your probe can
show which a player would really meet. They belong to other tasks: record what you see, do not mend it.

## What the player gets

Nothing directly. The people building the level get to see what they cannot see now. Most useful first; each part is
worth having alone.

1. **A lost player, seen.** Someone says the wrong word, stands still for two minutes, walks off the other way, or taps
   everything. For each place in the level we can read what the game did, how soon, and where it did nothing at all.
2. **A fresh player who can really play this level.** They start where Desmic starts, at the title, and have what a person
   has: they can type a line, press and hold, and read what is painted in the world. Today they can do none of these.
3. **An honest account afterwards.** The questions fit this level and give nothing away. The numbers say where the time
   went, what the player said, and what each word became.

## What exists to build on

**The player for probes.** `tools/probes/lib/player.mjs`: `openGame` and `takeLock`, with `say`, `goTo`, `steer`, `face`,
`lookAt`, `until`, `why`, `still`, `state`. `LEVEL` (line 20) holds the level's address. `VL_CHIP=intel` puts it on the
logic lane. Moves that reach into the game print `REMOTE`: `touchWord`, `sayGhost`, the picks in `setRow`, and `say` when Enter
did not open the line. For real input instead:
- At the pool and seal, E touches the nearest thing and keys 1 to 4 say the offered words by rank
  (`src/city/inward-place.ts`, `onKey`). `onDown` just above it shows what a tap hits; `inward.laid()` gives the boxes of what is
  written there.
- On the wheel, holding Space opens it, Q and R turn it, and Enter or Space takes the front piece; once the row has a piece, the
  same key makes the row (`src/city/pieces-place.ts`, `onKey`). A second piece needs a tap on the wheel (`tap`, just above).
- The words fanned round him are tapped in `src/city/play.ts` (`onDown`; `__vlPlay.fan` lists them).

**What the game did.** With `trace=1`, `src/trace-wire.ts` records lines shown, words said and made, letters fallen, sounds and
input (not the walking keys), in game seconds. `tools/trace.mjs` reads it. It does not record light or a person turning, so "nothing recorded" is not
"nothing happened": put a still beside it. `tools/probes/ts1-naive.mjs` and `ts3-early.mjs` are earlier players who do not know
the answer.

**The route.** `tools/wholerun.mjs` shows how each place is reached. Read it; it runs when imported. The address can start at
`run=warden` or `run=gate`; anything between has to be played to, and each start from `run=warden` first plays the Warden's scene (about a
minute). In the morning (`film=0`, no `run`) the Warden comes by himself between 90 and 270 seconds in, so an idle player there is met by his scene.

**The play server.** `tools/playserver.mjs` works: brief, play, interview, leak guard, report, `--resume`. What is still the old game:
- It opens the manifest's `testEntry` (`src/game.ts` line 27), which has no `level=city`, `hud=world` or `dream=1`. `--start` can add
  them. The address Desmic plays is in `play-local.cmd`, and it begins at the title.
- `tools/lib/hands.mjs` has tap, tapAt, look, move, wait and a single key press. It cannot type or hold.
- By touch the say line opens without a keyboard (`src/dream/dream.ts`, `openLine`, `noKeys`), so a phone player has the
  offered words and the microphone. `tester.md` describes only a phone.
- `observe()` already collects the painted lines (`painted`). The text tester is not given them, and `met()` leaves them out, so the
  leak guard would refuse a question that uses a word the player read in the world.
- `metrics()` counts progress by the old goal line, and `src/first-run.ts` never sets one. `__vlRun.phase` and
  `__vlPlay.problems` say where a player is now.
- The interviewer's intent comes from `buildIntent` in `tools/intent.mjs`, which reads `src/game.ts`: the three old stops, and a journey "isle to isle
  by skiff" (line 49). `src/game.ts` is not yours; this level's intent lives in your new file.
- `playtest/batch-questions.md`, the default, asks what "the engine" does. `pass-questions.md` is neutral and
  suits this level.
- `tools/harness.mjs` opens a software renderer, or the RTX with `VL_GPU=1`. It has no Intel lane and takes no lock.
  `node tools/lock.mjs logic <who> -- <command>` holds the lane and sets `VL_CHIP=intel`, which the harness does not read yet;
  `openGame` in `player.mjs` shows the Chrome flags, the Low tier, the check of the card and the warm-up. The harness's keyboard player gets
  1024x640 unless told `--viewport 844x390`. Its `longPress` already holds a point, by finger or mouse.

## What starts now, and what waits

**Now, all of it free:**

1. **The wrong-answer probe**, a new `tools/probes/bp1-wrong.mjs`. Think of it as a few people, not a list of inputs:
   perhaps one who guesses, one who waits, one who wanders and one who touches everything. Take them to the morning, the
   shell, the page and signs, the dark way, the door, the gap, the pool, the seal, and the quiet after his voice returns. A
   right move is fine for getting to a place; once there, play wrong with real keys and taps. If a `REMOTE` move is the only
   way, say so in the table. Print one table: place, what the player did, what the game did first, after how many game
   seconds, and the longest silence. The logic lane has one window for everyone, so several short runs are kinder
   than one long one. TS4 is still changing the shell and the seal and others the rest, so build once when the tree type-checks, use
   that one build for the whole table, and say so beside the shell and seal rows.
2. **The play server on this level**: the address, typing and holding, a brief for a player at a keyboard, the painted words, the
   lane, and progress read from the level. Keep the old behaviour behind its present switches, because
   `tools/jump.mjs` shares the hands. For the first measure in `docs/PLAY-FIRST.md`, log each thing the player says and
   whether it became a thing, a creature of letters, or loose letters. The clock is held while a tester thinks
   (`__arcade.hold`), but the page's own timers run on: see whether the film and voices survive that, and say what you chose.
3. **The interview for this level**: what the level means to say, in a new file under `tools/playtest/`, for the
   interviewer only, taken from `docs/THE-STORY.md` and `docs/FIRST-LEVEL-BUILD.md`. Mark your own wording as draft. The server
   chooses an intent by `--intent` (`intent()` in `tools/playserver.mjs`); the leak guard takes its list of design words from the same
   text, so this level's intent has to reach both. Make the default questions fit.

Then drive the server yourself with a few dozen actions on the logic lane, from the title into the play. You
know the game, so this shows only that the tool works. The server keeps the lane for as long as it is open: write the actions down
first, post them from a small script, end with `{"type":"end"}` and look at the stills afterwards.

**Stop and report there.**

**Later, only on the supervisor's word:** the blind run, after LW1 (the ride), MI1 (Mira), SY1 (talking to him) and PB1
(the way out) have landed. They and TS4 change the route and the answers, so keep the
probe's places and wrong moves in one small table at its top, quick to bring up to date.

## Files

**Yours:** `tools/playserver.mjs`; `tools/playtest/`; `tools/lib/hands.mjs`, `tools/intent.mjs`, `tools/blindcheck.mjs` and
`tools/harness.mjs` (small additions; many old tools import them); one dated section in `tools/AI-PLAYTEST.md` on how to run
this level. New: `tools/probes/bp1-wrong.mjs`, `tools/probes/bp1-build.sh` (from `ts4-build.sh`),
`quality/bp1/`, your notes, and the build copy `_scratch_review/bp1/game-a`.

**Read, do not edit:** `tools/wholerun.mjs` (each task that changes the route keeps it), `tools/probes/lib/player.mjs` (every
worker is running on it; put new moves in your probe and say which belong there), `tools/lib/leak.mjs`, `tools/trace.mjs`,
`tools/lock.mjs`, `play-local.cmd`.

**Not yours:** everything under `src/`. Ten workers are in it: TS4 has the shell and seal, PL1 and others `src/city/play.ts`, UI1 the
title and pause card. If the probe needs something the game does not expose, write down the one line and leave it for after SP1,
which splits the big files. `tools/voice-lines.mjs` and `tools/voice-open.mjs` are VZ1's. This task needs no wiring in the game.

## Decided already, and not yours to decide

- No blind run now, and no agent playing as a tester. Bringing that forward is Desmic's.
- Desmic's rule of 5 Oct, as `tools/AI-PLAYTEST.md` records it: "don't tell a tester what to test." So no persona or question names
  the lesson, the intended answer or a feature (`docs/START-HERE.md` section 7). A brief can say that a laptop has a
  keyboard, not that this game wants typing. `node tools/blindcheck.mjs --root <build>/out` reads a fixed list of files, so add your new
  texts to it, and look only at what it says about those. It is a word filter: read them yourself too.
- Skydive's play of the whole level is kept for when it is whole (Desmic, 21 Dec). Leave `tester-skydive.md` as it is, and
  report anything in it that is out of date.
- What Zip does with words of self-harm is an open question for Desmic. Leave those words out of the probe.
- The probe is for seeing, not a pass mark. A silence may be right, as the quiet after the loss may be. Report it and let the
  supervisor and the place's owner judge.

## What to show

- The probe's table in your notes, with the three longest silences first, and the build id. For those three, a small JPEG
  sheet in `quality/bp1/`: the moment of the wrong move, then what followed.
- A sheet of about eight steps from your own drive of the server, with the trace beside it: the title, a typed line and what it became, a
  hold, a painted line that the tester was given.
- The new brief as a tester receives it, the questions, and the level's intent, by path.
- No RTX look run is needed. These stills are Low tier at 844x390 on the Intel chip, so they show what happened and say nothing about
  look, motion, sound or speed. 1920x1080 is refused on that lane: say plainly that it was not seen, and that no fresh player has played.
- Each silence that looks like a fault gets an id (`BP1-D1`...) in your report, with the place, build and file.

If something in this brief cannot be done as written, stop and report instead of working around it.
