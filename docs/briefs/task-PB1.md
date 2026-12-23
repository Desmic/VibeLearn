# Task PB1: the way out stays a puzzle

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-PB1-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade`. Line numbers are of the afternoon of 23 December: find everything by its name.

## Why

After the Warden, three places stand between Zip and Mira's trail: the dark way, the door, the gap. Desmic: "easy to play but
hard to master" and "The gameplay should be fun, or else we fail." (18 Dec); "What I want is kind of a puzzle that makes
everything fun" (21 Dec, of the arranging game); and of the Warden: "he doesn't trap someone in a puzzle which cannot be solved.
He purposefully gives an opening in that puzzle so that it can be solved" (21 Dec; all in `docs/DECISIONS-20261210.md`).

What is missing today (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the words in quotes):

- "One word, 'bell', opens the shell, the dark and the door in a row": what worked once keeps working, so nobody looks at the next place.
- "I found nothing in the level that notices she is stuck": somebody who waits or wanders sees the same place at two minutes as at ten seconds.
- "Solving the dark, the door or the gap is answered with only one line and one sound."
- "The gardener's clue ... is said once", and "Borrowing a heard word has almost no play in it": one person lends, two words.
- "words rise into view after the loss but cannot be taken until Mira's page is read."

From the reviews (`qa/found-20261222.md`, search by id): **BP1-D2**, a wrong word at the dark is lost inside it and Zip says
nothing; **BP1-D4**, the old game's stone stands in the gap's doorway and no picture there shows that the ground ends;
**BP1-R17**, a pier takes a fifth of that picture; **PL1-D2**, the hop onto the stepping stones may pass through the door post.

## What the player gets, most felt first

1. **A wrong idea is worth having.** At the dark, "lamp" or "kite" comes to rest where it can be seen, and something answers. One
   idea: the dark hands it back, rolled out at his feet, a little offended. A wrong thing at the door or the gap is as good to
   watch as a right one. A player goes on trying because failing is funny and says something about the place.
2. **The ground ends, and you feel it.** Stopping in the open doorway, you see the drop, the far side, and that it is too far.
3. **Each place wants a fresh idea.** A bell may still do something at the dark and at the door, but having worked once it is not
   the whole way through again. Several answers each, as now. How is yours: the bell shows the dark's walls for a breath and
   the dark closes again; the door has heard that tune. The Warden "purposefully gives an opening": look at which words a player can
   have by then (by `PLAY_SOURCES`: `star`, `bright`, `bird` before the dark; `many` and `tiny` only near the door), so there is a way on.
4. **Solving is felt.** The place, the light, the lens and somebody nearby answer, each place in its own way.
5. **The world gives a little more to someone who is stuck.** `docs/PLAY-FIRST.md`: "Nobody is stuck for more than about twenty
   seconds". `docs/RESPECT-THE-PLAYER.md` gives an order: time first; then light, a sound, the wind, a creature, the lens
   giving room; last a line, felt and never an instruction. An aim, not a timer to hit: a silence may be right, and
   nothing is solved for the player.
6. **People are worth listening to.** The gardener can be asked again and says it another way. One or two others, busy with their
   own lives, let fall a word that can be borrowed.
7. **A pair is tempting, never asked for** (JN1's places, accepted): one more star, or the star's bud, where the gardener says
   "dark"; an old star-shaped dent in the door at the height of his head.

## What exists to build on

In `src/city/play.ts` (after the split, the part file in brackets):

- `checkProblems` (1308) asks each new thing: a right one goes to `solve`; a heavy one gets the data's `refuse` line; any other hops
  (`signs.tries`), and `flare` shows a mark from the third failure on. `missing` (1343) finds what it lacked. `solve` (1353): one
  line, one sound. `tickProblems` (1387) says each place's line once. `darkVeil` (1273) is the smoke, `doorMesh` (1291) the door,
  `sag` (1350) a span too short. `tickSources` (1240) lends each source once (`S.done`) and returns until the page is read; `personNear`
  finds who stands there; `hear`, `meet`, `flyWord` bring a word to him. A borrowed word lasts four said words. [`play-problems.ts`, yours]
- `spot` (157) picks where a thing stands. When everything ahead is blocked, as before the dark, its last line returns a point
  straight ahead anyway. That is probably BP1-D2 for things (read, not run). [`play-making.ts`, SY1's]
- `dropLetters` (742) and the weighing of where letters land. [the core]
- `stones` (787) starts its path at `o.zip()` and goes straight to the first stone; `frameCrossing` (809) is the good side-on lens
  over the drop, used only for the stones; `crossGap` (1373) starts its ride at `o.zip()` too, so look whether a carried or spanning
  crossing also cuts the post. [`play-rides.ts`, RD1's]
- `restyleDoor` (`src/city/way-dress.ts:308`, WL2's later) dresses `doorMesh` in oak and stone and gives it its latch: a dent has to show on
  that face. WL2 will hide this group, read its leaf's angle and drive the new door from it.

Data: `PLAY_PROBLEMS`, `PLAY_SOURCES`, `PLAY_MISS_MARK`, `PLAY_LINES` in `src/worlds/first-words-play.ts`.

- `EARLY` (`src/worlds/first-words-run.ts:12`) with `listen`, `tickEarly`, `tickOwed` in `src/first-run.ts` (569 on): a right word he
  does not have yet is heard, and somebody lends it. TS4 has already made the page come to a player who stands by a lender in the
  closed shell. Look at why "lamp" at the dark got nothing: by the data the star's bud should have answered. (One thing to look at: `tickEarly`
  gives up without a sign when he already has every word the lender could give.)
- `src/speech-puzzle.ts`: `PILOT_STONE` (24) is a position the old story and the benchmark still read; the stone, its eye and its solid are
  lines 51 to 53 (`tick` still scales the eye, line 278). A solid circle cannot be taken away once added (`src/facade.ts:30`), so in the
  first level it should not be added. `src/story.ts:185` builds this for every level and passes nothing that tells them apart; `runMode`
  (`story.ts:174`) is how the story knows the first level (`level=city`, without `play=old`, `run=0` or `beat=`). Read the address the
  same way inside `speech-puzzle.ts`, so `story.ts` needs no line. The old skiff hangs over the gap (`SKIFF_AT`): see whether it shows.
- The court's rail runs along z -11.86 straight across the doorway (`src/worlds/first-words-court-kit.ts:114`, `src/facade.ts:271`), by
  reading. It may be the real reason the edge does not read, and it stops his feet at about z -11.4.
- JN1's joined things already answer here: star then dark drinks the dark; a star on a string breaks through the door and crosses
  the gap (`TASK-JN1-NOTES.md`, "For PB1"; `src/worlds/first-words-joins.ts`). Its notes name tempting places for the dark and the door, none
  for the gap; the thrown star, the paper crane and the oak are what could tempt there.
- What happens today at every wrong move: the table in `TASK-BP1-NOTES.md`, `quality/bp1/silences.jpg`, and its probe
  `tools/probes/bp1-wrong.mjs` (sessions `way` and `gap`), which you can run again on your build.

## What starts now and what waits

**Now, in the checkout:** `src/speech-puzzle.ts` (the stone and its solid gone from the first level; `PILOT_STONE` stays), which a player meets
at once, and your new files, which reach the player after the split and are judged until then from stills of your build copy:

- `src/city/way-out.ts`, entry `buildWayOut(...)`: what the world does at a wrong word, a wait, a wander, and a solution, at the three places.
- `src/city/gap-edge.ts`, entry `buildGapEdge(...)`: the end of the ground, its light, wind and sound, and the lens that shows the drop.
- `src/worlds/first-words-way-out.ts`: their data, the fresh-idea answers, the new people's lines as `VOICE_LINES`. (`first-words-way.ts`
  exists already and is something else.)

Give each entry a small list of what it needs, so that it can hang on SP1's announcements later (`stopped`, `tried`, `solved`, `said`,
`heard`, `playTick`; `docs/briefs/task-SP1.md`, "Announcements"). To see it at work, wire it into your own copy only, with
`tools/probes/pb1-wire.py` and `pb1-build.sh` (pattern: `mi1-wire.py`, `mi1-build.sh`). All seven parts can be tried there.
Make PL1-D2 happen there too, from the side of the open door; if it does, the path goes by the middle of the doorway.
**Then stop and report.**

**Waits:**

- SP1's first landing, on the supervisor's word: `src/city/play-problems.ts` and `src/worlds/first-words-play-problems.ts`.
- SP1's second landing: `src/run/early.ts` and `src/worlds/first-words-run-early.ts` (a line lent again; what answers a guess tried in the
  closed shell). AF1 settles which of those guesses are kept and who lends (TS4-R6), and writes the exact `EARLY.asks` rows for you.
- SB3's landing: `src/city/quiet-signs.ts`, if you need more than calling it.
- Lines you hand over, exact, in your notes: the hop's path to RD1; where a thing stands before a blocked place to SY1; the
  letters' place and any lens call in the core of `play.ts` to the supervisor; the opening in the rail
  as under "Shared with other packages".

## Files

- **Yours now:** `src/speech-puzzle.ts`, the three new files above, `tools/probes/pb1-*`, `quality/pb1/`, `TASK-PB1-NOTES.md`, the build copy
  `_scratch_review/pb1/game-a`. **Yours later:** the files under "Waits" that are named as SP1's or SB3's.
- **Read, and leave to their owners:** `src/city/play.ts` and `first-words-play.ts` (QM1, then SP1); `src/first-run.ts`, `first-words-run.ts`,
  `src/painted-life.ts` (QM2, CT1); `src/story.ts` (ask the supervisor); `src/city/trap-place.ts` and `first-words-pieces.ts` (TS4, then AF1); `src/city/joins/`, `join-place.ts`,
  `first-words-joins.ts` (JN1); `src/city/town-life.ts` and the town's lines (CT1: tell it which of its people lend a word, and where they stand); `src/main.ts` and the camera files (CM2); `src/facade.ts`,
  `court-place.ts` (WL1); `src/city/way-dress.ts` (WL2); `src/zip/` (ZM1, then ZP1); `src/city/inward-place.ts`, `seal-place.ts` (the pool and
  seal: IN1).
- `tools/wholerun.mjs` says "bell" at the dark, "bird" at the door, "bridge" at the gap. If a fresh idea makes one of those too
  little, write the new line for RD1, who has that file after the split.

## Decided already, and not yours to decide

- QM1 changes the gap's line from 1.6 m to 2.5 m in `tickProblems`; the rest of BP1-D4 is yours.
- The pier is probably CM2's (CM2-D2, sent to it; not proven to be the same one). You show the drop; do not mend the pier.
- You have the help in the closed shell (`early.ts`) for somebody who tries something; AF1 has the shell itself, and a wrong made thing
  inside it. The pool's two silent minutes are IN1's, the idle morning IM1's.
- **Open, with Desmic (BP1-D5):** whether two minutes of quiet are meant for somebody who only waits in the closed shell. Build nothing for
  that; part 5 is about the dark, the door and the gap.
- WL2 will put AS2's new door here (`public/props/way/way-door.glb`, two leaves, a latch a bird can lift). Keep the dent and
  whatever the door does easy to move onto it.
- Zip's own reactions are ZP1's. Note where he should react, and to what.
- New lines need no voice yet. Rewording a line that has a clip silences it.
- A line with words of self-harm: leave today's behaviour as it is (nothing is made, Zip stays silent). Its answer is with Desmic.
- What the places want, and how they answer, is yours: say what you chose and why.

## What to show

- Without a window: a table of each place against bell, kite, star, a heavy thing, a word he lacks, two JN1 pairs, waiting and wandering:
  what happens now, what happened before. The logic lane (`VL_CHIP=intel`) can fill it.
- One full look run at each size, 844x390 and 1920x1080, muted, as sheets in `quality/pb1/`: a wrong word at the dark, coming to rest and
  answered; the doorway with the drop in the picture; each place solved, as a strip of four or five stills; the
  world's help at about 10, 25 and 60 seconds; the hop from the side of the door.
- Say plainly what nobody saw or heard: motion, sound, true speed, and whether a new player understands.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **The opening in the rail at the gap.** One opening at the doorway (x 1.2 to 3.8, the width of the door's block) in three
  places at once: the solid and the drawn balustrade in `src/facade.ts` (271, 272) and the rail in
  `src/worlds/first-words-court-kit.ts` (114). WL1 is asked to make it in its open round; if WL1 lands without it, WL2 makes
  it and has those lines of both files. PB1, RD1 and JG1 open it only in their own copies. Whoever makes it looks that he still
  stops at the edge when no bridge is there.
- **The door.** WL2 makes `src/city/way-door.ts`, entry `buildWayDoor(...)`, which hands back `root`, `leafL`, `leafR` and
  `latch`. In `play-problems.ts` PB1 keeps the old group's name `warden-door` and its `userData.leaf`, because WL2 drives
  the new door from that leaf's angle. PB1 makes the star-shaped dent as a small object of its own, so that it can hang on a
  leaf of the new door. WL2 writes the line for the two side solids and the place of the latch's tip; PB1 puts both into
  `play-problems.ts`.
- **Where a wrong thing stands before a blocked place (BP1-D2).** PB1 works it out and writes the line; SY1 puts it into
  `spot` in `play-making.ts`.
- **A loose page lifting on the way.** PB1 tells it from `play-problems.ts` as `LEVEL.tell('pageLifts', { at })`, with the
  name added to `LevelTells` in `src/level.ts` (no owner; one marked line, PB1's). AF1's `page-kept.ts` listens.
- **The whole run's route.** RD1 is the one holder of `tools/wholerun.mjs` after the split. PB1 (dark, door, gap) and IN1
  (pool, seal) write the line they need for it, and it lands with their change.
- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.

If something in this brief cannot be done as written, stop and report instead of working around it.
