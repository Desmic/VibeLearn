# Task SP1: split the two big files, and change nothing a player meets

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-SP1-NOTES.md`.

**Start changing the four files only on the supervisor's word**, when PL1, TS4, SB3, CM2, MF2, FS1 and WL1 have landed
and been committed. While you run nobody else edits them. "Before the word" below can be done at once. Paths are relative
to `experiments/bellweather-arcade`. Line numbers are those of the morning of 23 December (`play.ts` grew by five lines
while this page was being written): find everything by its name.

## Why

`src/city/play.ts` (about 1,600 lines) is one function, `buildPlay`. `src/first-run.ts` (about 740) is one function,
`buildFirstRun`. Ten packages of the next wave (`docs/reviews/WHOLE-LEVEL-PLAN-20261223.md`, section 2) need to change
different parts of them: SY1, IN1, PB1, RD1, AR1, MI1, AF1, LW1, GT2 and SV1. CT1 and ZP1 need to hear what happens in
them. Today they would queue for days. When you are done each has a file of its own and they work on the same day. The
player notices nothing.

Three designs were drawn and judged. This page is the one to build: whole declarations moved word for word by a script,
one typed context, every part that has an owner moved, and every part that has none left where it is.

## The shape

### The files, and who is waiting for each

| File | What it holds (today's names) | First owner |
|---|---|---|
| `src/city/play.ts` | The core: common state, the queue, `bark`, `town`, `world`, the words he has (`met`, `borrowed`, `engine`), the `api` literal, the order of the tick. Also the craft no package owns: where a made thing stands in the picture (`tickView` to `tickLow`), the first making's shots (`detail`, `glide`, `frameMaking`, `frameShots`, `clearOf`, `clearLens`, `barsLens`), the fallen letters (`tickOwnView` to `freshWord`, except `stones`) | nobody |
| `src/city/play-ctx.ts` | Types only: `PlayCtx`, `PlayCore`, `Phase`, `Member`, `Thing`, `Source`, `Problem`, `PlaySlots` | nobody |
| `src/city/play-making.ts` | `modsOf`, `isMod`, `isThing`, `say`, `spot`, `wrap`, `addThing`, `wingsOf`, `member`, `creatureFor`, `makeCreature`, `makePainted`, `made`, `tellZip`, `unmake`, `act`, `tickKinds`; `lastMade`, `ids`, `inRow`, `lostLine`, `saidTwo`, `startled`, `puzzled` | SY1 |
| `src/city/play-guesses.ts` | The pool and seal as built today (`inwardPlace`, `seal`, `crossed`), `ribbon`, `pushRibbon`, `allEngine`, `contentOf`, `fanItems`, `tickFan`, `onDown` and its listener; `lastSentence`, `swapAt`, `ghostsOn`, `fanHold`, `fanGlyphs`, `fanBeads`, `pv` | IN1 |
| `src/city/play-problems.ts` | Sources and words met (`setupSources`, `carrier`, `meet`, `hear`, `flyWord`, `spendAll`, `tickLostWord`, `personNear`, `tickWordsOn`, `tickSources`), problems (`setupProblems`, `darkVeil`, `doorMesh`, `checkProblems`, `shining`, `missing`, `solve`, `tickProblems`), the bells' strikes, the flares and `topOf`, Mira's pages along the way | PB1 |
| `src/city/play-rides.ts` | `startRide`, `endRide`, `tickRide`, `stones`, `tickHop`, `frameCrossing`, `crossGap`, `ensureLanding`, `reached`, `sag`, `moves`, `tickMoves`, `modeOf`; `riding`, `rideShut`, `hop`, `crossing`, `back`, `prevRide`, `landing`, `standY` | RD1 |
| `src/city/play-rows.ts` | `readRow`, `makeRow`, `rowGhost`, the building of `pieces` and its gather hold, `?pieces=0` | AR1 |
| `src/city/play-page.ts` | Mira's page in the wind: `letter`, `loosePage`, `checkPage`, `goes`, `letGo`, `openSky`, `dressPage`, `tickPage`, `caught`, `CATCH` and their state | MI1 |
| `src/city/play-loss.ts` | `lose`, `settle`, `settleSpot`, `tickSettle`, `whitenObj`, `pageMesh`, `frozen`, `groundPage`, `lostAt`, the page at his feet being read; and, as a second builder, the trap with the `shutIn` line | AF1 |
| `src/city/play-resume.ts` | F8 and the jumps into the middle (`?pf2`, `?pf3`; `?ag1` stays a line in the core after the trap) | SV1 |
| `src/first-run.ts` | The core: clock, timers, `phase`, `state`, quiet, veil, lens, `express`, `sayCanvas`, the lean over his ring, the `api`, `dbg`, the order of the tick. Also the near lens on his face (`faceShot` to `nearNow`), which no package owns | nobody |
| `src/run/run-ctx.ts` | Types only: `RunCtx`, `RunCore`, `FirstRunOpts` (re-exported by `first-run.ts`), `Shot`, `V3` | nobody |
| `src/run/morning.ts` | `placeFar`, `playT`, `caught`, `thingsAt`, `start(from)` with the hand-over from the film, and when the Warden comes | MI1 |
| `src/run/warden.ts` | His scene: stage, dome, lifted words, her light, `placeShot`, Mira directed, `STEPS`, `doStep`, `upShot`, traffic and lamps, `come`, **and the scene's own clock out of the tick** | AF1 |
| `src/run/return.ts` | `sealOpenAt`, `openShot`, `openNow`, `regainSpeech`, `aloud`, `ahead`, and the line that decides when he leaves for the Gate | RD1 (the wiring of the wall ride; LW1 builds the ride) |
| `src/run/early.ts` | `listen`, `tickEarly`, `tickOwed`, `lenders` and their state; the push of `EARLY.again` into `PLAY_SOURCES` | PB1 |
| `src/run/gate.ts` | `labBox`, `toGate`, `gateNow`, `ask`, `lastPicture`, `clearIsle`, the stroll | GT2 |
| `src/run/resume.ts` | What `?run=warden` and `?run=gate` do at the end of `start` | SV1 |
| `src/kit/moments.ts`, `src/level.ts` | The announcements (below) | nobody |

Data, cut by owner and joined again behind the same export names, so no importer changes:

- From `src/worlds/first-words-play.ts`: `first-words-play-making.ts` (bodies, acts, stop words, numbers, faces, flaps,
  act look, the town's words, the lines from `creature-flies` to `gust`), `first-words-play-problems.ts` (sources, town
  text, problems, gap, miss marks, way pages, the lines from `loose` to `end`), `first-words-play-page.ts` (`PLAY_PAGE`
  and its three lines), `first-words-play-guesses.ts` (`PLAY_ALL_TEXT`, `PLAY_STAPLES`). Kinds, limits, stones and the
  line `lost` stay. If WD1 has moved the kinds by then, leave them where they are.
- From `src/worlds/first-words-run.ts`: `first-words-run-morning.ts` (`start`, `far`, `come`), `-warden.ts` (`stage`,
  `follow`, `glyphs`, `shots`, `steps`, `clear`, `crowd`, `after`), `-return.ts` (`opened`, `aloud`, and `wait` and
  `onto` of `end`), `-gate.ts` (the rest of `end`, `gate`), `-early.ts` (`EARLY`). `lean` stays.
- `PLAY_SOURCES` must stay **one array object**: `first-run.ts` pushes into it, sorts its words and changes its reach while
  the game runs. Re-export it; never spread it.

### How the shared state is carried: one flat `$`

Each part is `export function buildMaking($: PlayCtx): PlayMaking` (and `buildGuesses`, `buildProblems`, `buildRides`,
`buildRows`, `buildPage`, `buildLoss`, `buildShell`, `buildResume`; in the run `buildMorning`, `buildWarden`, `buildReturn`,
`buildEarly`, `buildGate`, `buildRunResume`, each taking `$: RunCtx`). Inside its own file a name stays bare. A name that lives in another file is
`$.name`, **whatever file that is**: `$.riding`, `$.bark`, `$.phase`. Names are unique within each closure already, so
one flat object works, and moving a function to another file later changes nobody else's code.

- The name is `$`. `K`, `S`, `P`, `G`, `W` and `D` are locals in these files; `$` is not, and neither file contains `$.`.
- Each part's interface is written by hand in the part's own file (`PlayMaking`, `PlayRides`...). `PlayCtx` is
  `PlayCore` extended by all of them. Nothing is inferred with `ReturnType` of a builder that takes `$`, or the types go in a
  circle. `$.api` has the small hand-written type `PlaySlots`: the seven `on...` slots the parts call.
- The core makes `$` and fills it with a small `expose($, part)`, which copies property **descriptors** (so getters stay
  getters) and throws if a name is already there.
- The core exposes every name by a **getter**; many are declared further down and would be read before they exist. A `let` is
  always a getter.
- A setter exists only where another file writes the name today, and every other member is `readonly` in the interface.
  TypeScript does not complain when a getter without a setter is returned as a writable member, and the write then
  throws in the game, so `readonly` is what makes the type-check catch it. After the ticks are cut, the ones written from
  outside should be close to this. Play: `phase`, `sayGen`, `shutIn`, `detail`, `madeCount`, `madeAt`, `newest`, `lastSentence`, `inRow`,
  `riding`, `chaser`, `pageState`, `solvedCount`, `doorOpen`, `ghostsOn`, `fanHold`. Run: `phase`, `t`, `typed`, `cut`,
  `drainTo`, `quietTo`, `quietRate`, `faceUntil`, `quietSkip`, `voiceAt`, `openAt`. Trust the count on the day.
- Never `const { riding } = $`, never spread a part: that freezes a variable for good, and it type-checks.
- The scratch vectors (`nv`, `nu`, `tmp3`, `pv`; `tmp`, `tmp2`, `toW`, `side`) stay the same objects. One function fills
  them and another reads them. `bounds`, `things`, `problems`, `met` and `sources` are changed in place: the same objects too.

**Build order in the core is today's source order.** It sets the order of the pointer listeners (pool, then the fan,
then the wheel, all in the capture phase) and the draw order of see-through things. Making, rides, problems and loss build
nothing in the scene when they are created, so they come first; then page, guesses, resume, rows, then `buildShell` where the
trap stands today. `buildLoss` must come before `buildResume`: `later(2, lose)` takes the function's value at once. In the
run: warden, the veil (core), gate, return, early, morning, resume.

`window.__vlPlay` stays one plain object made by the one `api` literal in `play.ts`, with the same keys, the same getters
and the same writable members. `first-run.ts` replaces its `say` and fills its slots, the recorder wraps `say`, `lose`
and `regain`, and many probes read it. The same holds for `window.__vlRun`. `dream.ts`, `story.ts` and `main.ts` do not change.

### The ticks, the only code cut by hand

Each `tick` stays in its core as a list of calls **in exactly today's order**. Where a block becomes a function, hand it
`z` and `dt`; do not ask `o.zip()` again. Condition and order stay as they are, to the line.

- Play: `$.tickHeldShut()` (problems); inside the loop over things, for each member in turn, `$.tickMember(t, m, dt)`
  (making: growing, squashing, the creature's own tick) then `$.tickStrikes(t, m, dt)` (problems); `$.tickFrozen()` (loss);
  `$.tickFeet(dt, z)` (rides: the blocks and standing on one); `$.tickBoarding(z)` (rides); `$.tickFlying(dt, z)`
  (problems); `$.tickLoosen()` (page). The rest are calls already or stay in the core (`lastZ`, `freeT`, `hushed`).
- One cut inside a function: the first block of `tickSources`, where the page at his feet is read, becomes
  `$.tickGroundPage()` in `play-loss.ts`, called from the same place. AF1 needs it; PB1 does not.
- Run: `$.tickMorning(dt)`, `$.tickScene(dt)` (all of the `phase === 'scene'` block), `$.tickStage(dt)` (the followers and
  the dome), `$.tickLab(dt)`, `$.tickLeave()` (return), `$.tickGate(dt)` (the stroll, the four clocks, `ask`). Drain, quiet and
  veil stay in the core. `come()` can turn the phase in `tickMorning`, and the scene's block runs in that same tick: keep it so.
- `start(from)` moves to `morning.ts`. The bodies of its hooks for the seal's opening and the first word aloud become
  `$.sealOpened()` and `$.saidAloud()` in `return.ts`; its last two `if (from ...)` lines become `$.resumeAt(from)`.
  `p.say` is wrapped at the same moment as now.

### Announcements, so that ZP1, CT1 and the others need no file of yours

`src/kit/moments.ts` (about 40 lines, no game content): `moments<Tells, Asks>()` gives `on(name, fn)` and `tell(name, data)`;
and `change(name, fn)` and `ask(name, value, data)`, which hands the value through whoever has registered, in order, and gives it back
unchanged when nobody has. A listener that throws is reported once by name with `console.error`, and the level goes on.

`src/level.ts` holds the one `LEVEL = moments<LevelTells, LevelAsks>()`, and `LIVE: { play: PlayCtx | null; run: RunCtx | null }`,
set at the end of each builder. Any file may import them; nobody has to register in a shared list. After SP1 **nobody
listens**.

- Told by the play: `said {text}` (`say` and `makeRow`), `made {thing, row}`, `acted {thing, act}`, `lost`, `regained`,
  `met {word}`, `heard {words, who}`, `pageLoose`, `pageCaught {how, word}`, `pageRead`, `stopped {place}`,
  `tried {place, thing, why}`, `solved {place, how, thing}` (`solve`, and `stones` with no thing), `crossed`,
  `rideBegan {thing}`, `rideEnded {why}` (its end, the scene, the loss), `playTick {dt}` (last in the tick).
- Told by the run: `started {from}`, `step {id}`, `sceneOver`, `sealOpen`, `voiceBack`, `firstAloud`, `leaving`,
  `gate`, `gateAsks`, `gateAnswered`, `labOver`.
- Asked: `take` (false; in `say`, just after `said`: true means somebody else has this sentence), `pageMayLoose` (true),
  `wardenMayCome` (true), `mayLeave` (true, for the Gate).
- `made` is told only when the thing is whole. `made()` runs before a row has lent its thing what it is, so: in `made()`
  after `if (inRow) return`, and in `makeRow`, when there is a head, just before its acts.
- `pageMayLoose`, `wardenMayCome` and `mayLeave` are asked last, when today's own conditions already hold.

## The names that are promised

Other briefs are being written against these. If one cannot be kept, stop and say so.

- The files, builders and tick names above; `$`, `PlayCtx`, `RunCtx`; `LEVEL.on`, `.tell`, `.change`, `.ask`; `LIVE`; the
  names of the moments.
- In the play, with today's arguments: `$.say(text)`, `$.modsOf(words)`, `$.isMod(w)`, `$.isThing(w)`, `$.spot(radius)`,
  `$.creatureFor(word, kind, colour, seed)`, `$.makeCreature(word, mods)`, `$.makePainted(read, word, mods)`, `$.unmake(thing, toLetters)`,
  `$.act(name)`, `$.lastMade`, `$.checkProblems(thing)`, `$.checkPage(thing)`, `$.solve(problem, how, thing, line)`, `$.flare(at, mark)`,
  `$.meet(word, from)`, `$.hear(words, line, from)`, `$.flyWord(word, from, colour, slow)`, `$.startRide(thing, path, secs, then)`,
  `$.endRide(then)`, `$.riding`, `$.crossGap(thing, how)`, `$.crossed()`, `$.makeRow(row)`, `$.readRow(row)`, `$.loosePage()`,
  `$.lose()`, `$.settle(away)`, `$.trap`, `$.pieces`, `$.inwardPlace`, `$.seal`, `$.bark(line, secs)`, `$.town(lines, at)`, `$.later(secs, fn)`, `$.things`,
  `$.phase`, `$.clock`, `$.met`, `$.borrowed`, `$.engine`.
- In the run: `$.start(from)`, `$.come()`, `$.doStep(id)`, `$.placeShot(id)`, `$.sealOpened()`, `$.regainSpeech()`,
  `$.aloud(toward, then, bg)`, `$.toGate()`, `$.ask()`, `$.lastPicture()`, `$.nearShot(toward, secs, bg)`,
  `$.express(name, secs)`, `$.setLens(deg)`, `$.setVeil(to, secs, colour)`, `$.holdPlayer()`, `$.strollTo(x, z, speed, free)`,
  `$.later(secs, fn)`, `$.state`, `$.phase`, `$.t`, `$.play()`. (The gate's own helpers are exposed even if nobody outside uses them yet.)

## The order of work

**Work in a copy, not in the checkout.** A half-split file would break the type-check of every other worker. On the word,
copy the game to `_scratch_review/sp1/before` and `_scratch_review/sp1/after` (pattern: `tools/probes/zn1-build.sh`;
`node_modules` and `public` as junctions, never removed by recursion). This task needs two copies, an exception to
the one-copy rule. Edit, type-check and build in `after`. Both have the same everything else, so other workers' edits
cannot enter the comparison. Files go into the checkout only at a landing.

Before the word (touches none of the four files):

1. Write the mover, `tools/split-closure.mjs`. It takes a table "name, part", moves whole top-level declarations with the
   comments that belong to them, puts `$.` before every name that resolves to another part, turns `{ root }` into
   `{ root: $.root }`, and lists what it could not place. It must know scope: `g`, `fx`, `D`, `back`, `view`, `newest`,
   `folk`, `wrap` in the play and `t`, `H`, `P`, `D`, `G`, `S`, `cam`, `near`, `ask`, `asked`, `typed` in the run are also names of
   locals. The repo's TypeScript is 7 and has no JavaScript API; the one inside VS Code has a type checker and reads
   both files (`E:/Apps/Microsoft VS Code/_/resources/app/extensions/node_modules/typescript/lib/typescript.js`). It can also print each
   name's type, which gives you the first draft of the interfaces. If it is gone, `parseAst` from `rolldown/parseAst` reads them too, but you resolve scope yourself.
   A counter that already does the resolving, with this page's table in it, is
   `C:/Users/shash/AppData/Local/Temp/claude/s/216376768082/scratchpad/sp1brief/count.cjs`; copy it to `_scratch_review/sp1/`
   first, that folder may be cleared. This morning it counted 148 names crossing parts in the play (30 of them `let`s) and 97 in the
   run (40), before the ticks are cut.
2. Try it on a scratch copy of today's files until that copy type-checks. Lines whose names go to different parts are
   split by hand: `phase ... lastMade, ids`, `darkMat, door, landing` and `standY, heldShut` in the play; `wAt ... wHands`, the line with
   `playT`, the scratch vectors with `zipMark`, and `gateT, asked, sealOpenAt` in the run.
   Statements that declare nothing (listeners, `seal.ready =`, the `?pf3` lines, `if (W) {...}`, `o.anchor`, the push into `PLAY_SOURCES`)
   need a place in the table too.
3. Write the checks of the proof, and try the whole route on the Intel lane with any finished build. So far only the
   scene to the seal has been played there (341 s, `quality/ts4/logic-whole`); film to Gate has not.

On the word (a type-check ends each step, in `after`):

4. Copy; build `before`; start its two baseline runs and go on working while they play.
5. The two data files.
6. The play: `play-ctx.ts` and the parts, by the mover, in two or three goes. The old tick still whole.
7. The play's tick and the block in `tickSources`, by hand. Read the old and the new side by side, line by line.
8. `moments.ts`, `level.ts`, the play's `tell` and `ask` lines.
9. **Landing 1, the play and both data files.** Line check, build, object check, the corners, and `wholerun` from play to scene and from
   scene to seal. Then compare the checkout's four files with your snapshot. If all four are the same, byte for byte, copy
   your files in, type-check there and report, so the supervisor can commit and let in the play's packages. If one
   differs, somebody has edited it: run the mover again on the new file. Never merge by hand.
10. The run, the same way: parts, tick, `start`, `tell` and `ask`. **Landing 2** brings only the run's files, `level.ts` if it grew, and the full proof.
    By then others may be editing the play's new files: do not copy those again.
11. The header comment of each new file (what it holds, its first owner), the two cores' headers, the map below.

Time: about two and a half hours from the word, landing 1 after a little over one. This is an estimate, not a measurement; nearly
all of it is waiting for type-checks, builds and the one Intel window, so queue runs early and do the steps before the word well.

## The proof

Taken on `before` ahead of the first change, and on `after`, on the same lane. The strongest first.

1. **The lines.** A script joins the old file's lines and the new files' lines, drops imports, interfaces and builder wrappers,
   strips `$.`, turns `{ root: root }` back into `{ root }`, evens out indentation and line endings, and compares the two as sorted lists.
   What is left over must be only: the two ticks, `start`, the block of `tickSources`, the split declaration lines, the `api` and
   `dbg` literals, `expose`, and the `tell` and `ask` lines. Put that remainder in the notes, old beside new; the supervisor reads it. The same
   script refuses a destructured `$` and a spread part, and checks that every non-core write to `$.` is on the setters' list.
2. **Types and data.** `npx tsc --noEmit` clean. Every export of the two data modules, from both builds, equal as
   JSON with sorted keys, and the keys of `PLAY_LINES` in the same order. `court-place.ts`, the play and the run hold the same `PLAY_SOURCES` object.
3. **The same objects.** A probe on `tools/probes/lib/player.mjs` lists, in both builds, the children of the group `play` and of the
   scene in order (name, type, renderOrder), at the start and after the loss; and the keys of `__vlPlay` and `__vlRun`, with which are getters and which can be
   written. Equal (children that wander in by chance, such as passers-by, aside).
4. **The same level.** `VL_CHIP=intel node tools/wholerun.mjs --root <copy>/out --out quality/sp1/<name> --from film --to gate --no-stills --who sp1`,
   twice on `before`, twice on `after`. All end in `WHOLE`. Compare the `trace.json` files by the kinds `run`, `play`, `word`, `shot`, `control`: what, who, text, from, to. Leave out
   `by` (it names files and functions), times, frames and `heldFor`. In the two whole runs on disk (`quality/av5/c/whole-844`,
   `quality/sup/whole-844-20261223`) these five kinds hold exactly the same events, and `run`, `shot` and `control` in the same order.
   So **any difference in those five is a fault until explained**. `play` and `word` may swap neighbours. `line` and `voice` vary a little by themselves
   (the town speaks at random): there, what neither old run did needs a reason.
   If the Intel chip cannot play the film or the Gate even on `before`, say so, play the rest there, and take one look slot on the RTX for each build for those parts.
5. **The corners a whole run misses**, one short probe, the same on both builds: `run=warden`, `run=gate`, `pf2=lost`, `pf3=gap`, `pf3=inward`,
   `pf3=seal`, `ag1=trap`; "twelve red lanterns", "bigger", "many", "smaller", "apple" until it is eaten, a nonsense word; a boat ridden, and one he walks onto; a
   row with a lender and an act; a word fallen in the shell; a wrong thing at the door; "bridge" at the gap without having it (the stones); a ride still going when the seal opens; the silence after the seal until the white.
   After each, read `things`, `problems`, `met`, `borrowed`, `page`, `riding` and `__vlRun`. No page errors.
6. **One look run on the RTX** of `after`: the first making and its shot, the stones, the Warden's scene, the seal opening and the Gate, beside the stills of the last landed build.

What this cannot show: that two plays are frame for frame alike (there is chance in the play, and the letters' places and the near lens are worked
out in real milliseconds), sound levels, or true speed. For look and motion the proof is the moved lines plus one look. Say so in the report; claim no more.

## What must not change

- Nothing a player meets: no word, time, place, colour, order or sound. No rewording, no renaming, no tidying, no "while I am
  here". A fault you find goes into the notes as `SP1-D1`..., is not mended, and is moved as it is.
- Lines that only move keep every mark they carry (`(task PL1)` and the rest). A `$.` put in front of a name needs no mark. New glue is marked `(task SP1)`: builders, `expose`, getters, the tick's calls, `tell` and `ask`.
- Each file keeps its line endings. Three of the four have LF on disk now and `first-words-play.ts` has CRLF with one LF: look on the day. New files take those of the file they came from.
- `src/kit/moments.ts` names nothing of the game. Do not touch `tools/wholerun.mjs`, the place files or the callers.

## Hand back

In `TASK-SP1-NOTES.md`, and in the report in short:

- **The map**, for the dozen briefs that will be written from it: every old function and shared variable, its old line in the commit you started from, its new file and line. Print it from the mover's table.
- For each part: what it takes from `$`, what others take from it, and which of its names others write.
- The moments: each name, its data, the function that tells it.
- The remainder of the line check, the results of the proof with the paths of the runs, and what was not proved.
- What you found and left alone. The new lines for `docs/START-HERE.md` section 4 (the supervisor puts them in).

Where packages still meet after the split; do not try to solve these, but tell the supervisor if you see another:
`makeRow` calls SY1's making functions (their arguments stay). SY1 owns when the places and the page are asked about a new thing. RD1 owns everything
from `crossGap` on. LW1 decides when `toGate()` is called, GT2 what follows. MI1 and AF1 both work on the page: in the wind it is MI1's, on the ground AF1's. PB1 owns help in the closed shell
(`early.ts`), AF1 the shell itself. SV1 comes last. The two cores and the two context files have no owner: one marked line at a time.

## Since this page was written (the supervisor, 23 December, about 10:00)

- **Do the steps "Before the word" now. The word has not been given.** PL1, TS4 and WL1 have reported and are being
  reviewed; SB3, CM2 and the follow-ups of MF2 and FS1 are still at work. Hand back when steps 1 to 3 are done, with the
  mover, the table, the checks and what the trial on today's files showed; you will be resumed on the word.
- **Two names changed.** AR1 in the table is now **JN1** (two things together make a new thing: its new files are under
  `src/city/joins/` and `src/kit/joins.ts`; the split's `play-rows.ts` is its part). WD1 is **WK1** (the words he knows:
  `src/worlds/first-words-lexicon.ts`; leave the kinds wherever they are on the day).
- **The four files are still being changed today.** Uncommitted in the checkout now: PL1's lines in `play.ts`,
  `pieces-place.ts` and `first-run.ts` (the page's catch in three beats: `caught`, `CATCH`), TS4's (`takeUp` in `play.ts`,
  the seal and the shell in `first-run.ts`), WL1's few lines. SB3 and CM2 will add more. So the trial of step 2 is on
  today's files as they stand, and the table is run again on the day: the mover must stop loudly at any top-level
  declaration or bare statement it has no row for, and print it.
- **The morning's clock** (`docs/briefs/MORNING-CLOCK-20261223.md`) is MI1's, in a new file `src/run/morning-clock.ts`.
  You do not wire it. Until the split MI1, CT1 and JN1 keep their few wiring lines inside their own build copies by a
  script (pattern: `tools/probes/mi1-wire.py`), so the four files you copy on the word will not hold those lines and you
  carry nothing of theirs. After each landing they put their lines into the new parts.
- **Room those lines will need** (build none of it; only say in the notes if a name would be hard to reach through `$`
  from the part named): `play-page.ts` gains "bring the page" and a `caught()` that needs no catcher; `play-loss.ts` a
  `settle()` that can leave a growing thing white; `play-rows.ts` tells when a row was made (`rowAt`); `play-making.ts`
  marks the things Mira makes; `morning.ts` decides when Mira leaves the rail and when the Warden comes by asking the
  clock; CT1's town hears makings, acts and asks through `LEVEL.on` and never imports a part.
- **The machine is full** (about twenty workers; a type check can take minutes; drive C has under 3 GB free). Put
  `bash tools/probes/room.sh 4` in front of every type check and build, write nothing on drive C, and copy the counter
  out of the scratchpad first. The checkout's own type check is sometimes red for a few minutes from another worker's
  half-made edit (09:32 today: `src/city/joins/read-row.ts`); that is not yours to mend: check your scratch copy.

If something cannot be done as written, stop and report; do not work around it. If landing 1 is good and the run is not, landing 1
still stands by itself.
