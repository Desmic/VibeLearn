# Task JB1: one joined trial build, timed

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first, then
`docs/briefs/WAVE3-20261223.md` (sections 3 to 5). Notes: `experiments/bellweather-arcade/TASK-JB1-NOTES.md`. Paths are
relative to `experiments/bellweather-arcade`; line numbers are those of the evening of 23 December, so find things by name.

## Why

Desmic, 23 Dec: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little
details we can add later", and the same evening, on what waits for outside players: "let's get back when we have playable
build which we can show to people" (both at the end of `docs/DECISIONS-20261210.md`). And on 20 Dec: "we spend too much
time on testing things. Rather than building it" (same page). So this package builds one thing, the joined copy, and measures
only what decides feel.

What the board found (`docs/reviews/AAA-BAR-20261223.md`; the critics' pages are in `docs/reviews/aaa-20261223/` and
`_scratch_review/sup/aaa/`):

- The ride, the joins, Mira, the town and the ways out each live in their own worker's copy. No build holds them all, so
  nobody can say whether they work together.
- No clean timing of the whole level exists. One 1920x1080 run of an early build of 23 December, with a picture and sound recorder on, showed about
  37 pictures a second in the morning and about 29 after the loss (240 to 300 s; `quality/av5/c/whole-1920/timeline.txt`). That says where to look, nothing more.
- None of the critics saw the game move or heard it. The one whole recording is of that early build (`b-794a8050caf1`, before Mira's
  morning, the town and the joins), taken in pieces: `quality/av5/c/`, heard by Astra (`TASK-AV5-NOTES.md`, part C). Of the joined level there is none.

## What the player gets, most felt first

1. **One level.** The player meets Mira, the town answers what they make, two things make a third, their own hand steers
   Zip's dragon, and after his voice returns the wall of water carries him. One sitting, no address switches.
2. **A picture that keeps up with the hand.** We learn where it drags, by how much and what costs it, so the mend goes
   to the worst place.
3. **Somebody hears it.** One uncut recording of the joined level with sound, so its rhythm can be judged by ear.

## What exists to build on

**The moves.** `tools/probes/lib/player.mjs`: `openGame` (High, `adaptive=0`, density 1, muted; `trace: false` leaves the
recorder out; `prep` runs before the page opens) and `takeLock`. `tools/wholerun.mjs` plays film to Gate from the starts `film`, `play`, `scene`
and `gate`, but always with the recorder on, and its parts are not exported. Take its route into your own script; the file is RD1's.

**Measuring.**
- `sup-him-time.mjs` (in `tools/probes/`): 300 frame intervals (median, p90, p99), then the GPU timer round
  `__arcade.draw()`, with draw calls and triangles.
- `sup-him-prof.mjs`: a 5 s processor profile, by file and function. It slows the page, so give it a pass of its own.
- `window.__vlFx` (`src/main.ts`, last lines; `effectSwitches`): `names`, and `set(name, on)` turns one effect off while
  the game runs: shadows, contact AO, paint strokes, shafts, glow, townsfolk, cloud sea and more. That is your "where the time goes" for the card.
- The game's `bench=` stands in the old game's views, not this level's.
- `tick` in `src/main.ts` caps a step at 50 ms: past that the game itself runs slow, so count those frames separately.

**Recording.** `sn2-tap.js` records the page's own sound on the audio thread, also when muted. `ha1-sound.mjs` shows how to put it in
through `prep`; `sn2-record.mjs` how to fetch a long one in pieces; `sn2-unpack.py` makes `sound.wav` (mono) and a table by second.
`VL_VIDEO=<folder>` writes a silent film. All of it costs frame time: never in the run that is timed.

**The wires.** `mi1-wire.py`, `ct1-wire.py`, `jn1-wire.py`, `rd1-wire.py`, each with its `-build.sh`. They put marked lines into a
copy, and stop when a text is not found. LW1 has none of its own. RD1 is writing the wall's
wiring tonight: `src/run/wall-way.ts`, `src/worlds/first-words-wall-way.ts` and `tools/probes/rd1-split-wire.py <copy>/src [wall] [rides]`, which is
made for the files AFTER the split and holds the steered mounts too (seen at 20:21, still moving). Read it in place of the proposal in `TASK-LW1-NOTES.md`.

**Where they meet: a start.** Tried as text only on the checkout at about 20:00 (nothing built or typed). Each wire goes in alone, and every
pair goes in either order except MI1 with CT1. Known so far:

- **MI1 and CT1, `src/first-run.ts`:** `const come` (276) and the test that sends the Warden (697, 698). After MI1, three of CT1's
  texts are gone. CT1's `town?.stop()` belongs inside MI1's new `come`; MI1's clock replaces the old test, so CT1's `__ct1`
  switches there fall away; CT1's `town.tick` stays. MI1's `morning(dt)` passes `askAt`, `answerAt`, `turnAt` and `want` as null: they come from
  `town.facts`, and `MORNING_BEFORE_TOWN` then goes
  (so Mira may leave as late as 1:50, `MORNING.mira.latest`, where MI1's copy alone has 1:15). When Mira's last line hangs, `town.drop()`.
- **JN1 after MI1.** Both orders go in without complaint, but JN1 turns every `meets(t.props, ` into `meets(asks(t), `, and MI1's
  `bringPage` adds one. With JN1 first, that one is silently missed.
- **Meaning, not text; read these in the code:** JN1's oak lays itself over the gap while RD1 changes `crossGap` and
  `startRide`; JN1's `keepWhite` beside MI1's `stopHalf`; the town taking a thing he is riding; what Mira makes (`hers`) as told to the town.
- **The rail at the gap** (`src/facade.ts`, `src/worlds/first-words-court-kit.ts`): RD1, PB1 and WL2 each open it in their wires; WL1 is asked for the real one.

## What starts now, and what waits

**Now, touching no file in other hands:**

1. `tools/probes/jb1-build.sh` (pattern: `mi1-build.sh`): today's checkout, unwired, into your copy. Name the build id, and say that a checkout holds
   others' unlanded lines.
2. `tools/probes/feel-frames.mjs`: the route without recorder or stills. At each place: frame times (median, p90, p99, worst,
   how many over 33 and over 50 ms), GPU ms, draws, and the delay from key press to his first movement. Then, at the worst
   places, the switches one by one and the profile. Let it take extra address settings and a single place, so that TQ1 and FG1 can use it for their cases.
   Try the route on the logic lane; its numbers mean nothing.
3. **The timing**, with the game alone: `node tools/lock.mjs timing jb1 -- <command>`. First, at 1920x1080, start `scene` (`run=warden`) and time the
   court after the loss. Then the whole level at 1920x1080, then at 844x390. `tools/probes/README.md` ("Two kinds of hold") and the
   timing protocol in `tools/CHECKS.md` say how a number becomes trustworthy: `nvidia-smi` beside it, a fresh browser for each run,
   the area loaded. (Along the route the places share one browser; time a place that looks bad again by itself, in a fresh one. Frame times snap to the screen's refresh
   steps, so read them beside the GPU timer. At each place take the frame times first: the timer's extra draws, the switches and the profile disturb them.) The processor is nearly full tonight, and the lock's log marks such a run `NOT QUIET`. So have the tool
   ready, tell the supervisor, and time in the quiet window you are given. A timing hold stops every look run: the short run first, the long ones back to back.
4. **The list of meetings**, `docs/reviews/JOIN-LIST-20261223.md`: every place where two of MI1, CT1, JN1, RD1 and LW1 change the same lines or
   the same behaviour. For each: file and function, what each wants, the joined text or who gives way, and which new file it falls in after
   the split (the table in `docs/briefs/task-SP1.md`; `_scratch_review/sp1/map.json`). Write it so the supervisor can land them in that order: MI1, CT1, JN1, RD1, LW1.
   Several wires still move this evening: note the time of each one you read.

**Then stop and report.** If the quiet window has not come, hand back PARTIAL with the command that finishes it.

**When the supervisor says the split (SP1) has landed:**

5. **The joined copy**, `tools/probes/jb1-wire.py`, in the same `game-a`. The texts now stand in SP1's part files, many names
   with `$.` before them, so the old wires will stop: use an owner's re-pointed wire where there is one. Join in the order above, building
   and starting after each, so that a break has one suspect. One steered dragon is enough from RD1. For RD1 and the wall
   use `rd1-split-wire.py` as it stands on that day; if its wall part is not ready, finish the other four and say so.
   `?rides=0` and `?joins=0` turn RD1 and JN1 off when you hunt a cause.
6. **The route changes in it.** Mira leaves the rail between 0:45 and 1:50 (wait on what `__vlMira.state` says, not on the clock); the Warden comes only on the player's own letters or making under
   her last line (`__vlMira.state.last === 'whole'`). A bridge is walked, not ridden. FT1's new walk may be in by then: steer by place, never by seconds, and say which walk was timed. Your route follows; send RD1 the lines `wholerun.mjs` will need.
7. **The same timing again**, same script, same places, beside today's numbers. Other packages will have landed in between, so a difference
   is not the joins' alone: say what else changed, and where a place got worse, time it with `?rides=0` and `?joins=0` too.
8. **One whole recording**, 1920x1080, film to the last picture, sound and film of the same run, with the game alone if the supervisor can give it (a
   shared card can slow it). Mark the moments in the table so a listener can name a second, and give the
   offset between the film's clock and the sound's. The tap keeps about 23 MB of sound a minute inside the page, so try one long stretch before the whole.

## Files

- **Yours, all new:** `tools/probes/jb1-*`, `tools/probes/feel-frames.mjs`, `quality/jb1/`, `TASK-JB1-NOTES.md`,
  `docs/reviews/JOIN-LIST-20261223.md`, `_scratch_review/jb1/` (build copy `game-a`; big films stay in this folder).
- **Read, never edit: every game file, and every other worker's wire and notes.** `src/first-run.ts` and `src/city/play.ts` are SP1's to split; `src/main.ts` goes FT1,
  JG1, HN1, FG1, TQ1, SV1; `tools/wholerun.mjs` is RD1's; `tools/probes/lib/player.mjs` is the supervisor's; MI1, CT1, JN1, RD1 and LW1 hold their own.
  A fault in one goes to its owner, by name, in your report.

## Decided already, and not yours to decide

- The timing here is asked for by the supervisor, although this wave runs no benchmarks. It covers this level and these places only.
- High is not made worse to gain speed. You say what costs; TQ1, and the owner of the thing, mend it.
- Desmic, 23 Dec, on the Warden and an idle player: "Without clear input, how can they lose Mira?" The joined morning keeps MI1's way.
- **No fresh player.** That waits for the supervisor's word. The play-test tools' open rows R14, R3 and R6 are BP1's.
- Nothing is published or sent anywhere; the supervisor chooses the listener.
- Desmic's alone: whether it is fun, and whether the joined copy is the build to show people.

## What to show

- One table, today and later joined, at both sizes: each place, its numbers, the lock's log line on the processor. Under it, for the
  three worst places, what costs the time, largest first, in plain words.
- The join list.
- From the joined copy, one JPEG sheet at each size in `quality/jb1/`: Mira's line, the town answering a thing, a joined pair, the dragon in a turn, his
  bridge walked, the wall of water, the Gate.
- The recording: `sound.wav`, its table, the film's path, and the times of the ten moments most worth hearing.
- Say plainly what was not seen or heard: you hear nothing yourself; new lines have no voice yet; a script that knows the answers is
  not a player; keys are not a thumb; no phone was timed.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **One quiet window.** Timed runs stop everybody's looks, so JB1, FG1 and TQ1 share the window the supervisor names: JB1 first, then FG1's three cases, then TQ1's. JB1 makes `tools/probes/feel-frames.mjs`, which takes extra address settings and a
  single place. FG1 uses it if it is there, and otherwise its own `fg1-` probe.

If something in this brief cannot be done as written, stop and report instead of working around it.
