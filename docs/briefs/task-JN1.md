# Task JN1: two things together make a new thing

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-JN1-NOTES.md`. Game paths below are relative to
`experiments/bellweather-arcade`. Other ids here (WK1, AS1, PB1, SP1, IN1, HN1) are packages of
`docs/reviews/WHOLE-LEVEL-PLAN-20261223.md`. That page calls this package "AR1" and WK1 "WD1"; both ids were taken
already (AR1 is the animation research of 20 December), so they are JN1 and WK1 everywhere.

## Why

Desmic, by voice, 21 December (`docs/DECISIONS-20261210.md`; worked out in `docs/THE-WHOLE-GAME.md` 2.9 to 2.11):

- "you have two words cheer and full. You combine those, become cheerful, and you have that effect."
- A few minutes later: "using it exclusively for making someone cheerful or having an effect on other NPCs is not what
  I want. What I want is kind of a puzzle that makes everything fun ... you will use a set of emojis, a set of words, to
  produce a certain effect, that let's say open a door let's say hit something produce missile that destroys something".
- "we will have a wheel sort of. And power wheel sort of thing. Which would be visually attractive, and you can select
  your abilities and words and all that in that."

What a reading of the code found (nothing was watched; titles in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`, search them):

- "Two things put together never look like a new thing": star then kite looks like a kite, and so does bell then kite.
- "The wheel and the row can be missed completely", "never introduced", "Nothing in the world shows a player that his
  chest can be held": it opens only on a hold nobody shows.
- "The arranging wheel is never needed after the shell, and nothing pays off a clever row."
- "With the keyboard alone, the wheel can only ever make a single piece."
- "On the wheel a borrowed word looks the same as his own and never runs out."
- "The Warden's act shows as Zip losing his words": that he keeps what is in front of him is never seen.
- "Two of the five kinds of piece ... and the wheel holds no powers": the powers half is yours; signs and sketches are not.

## What the player gets, most felt first

1. **Odd pairs worth trying.** She sets two pieces in his row and something appears that is neither: a look of its own, a
   thing it does in the world, sometimes a joke. Turn the two round and it is another thing. She wants to try the next pair.
2. **A row she thinks of herself.** In one or two places on the way out, what lies about makes a pair the most tempting
   thing in sight, and it pays off better than the single word would.
3. **What he still has.** The Warden takes his speech, and in that moment she sees that the pictures and moments he
   gathered are still alight in him.
4. **His chest can be held.** Shown once, without a word, when there is first something to hold it for.
5. **The wheel in full.** Worked by keys as well as by touch; a borrowed word plainly somebody else's, and gone when it is
   used up; a place on it for his powers, ride and Ghosts.

## What exists to build on

Several of these files are being edited today, so find things by name; line numbers are from this morning.

- `src/city/play.ts`: `readRow` (1471), `makeRow` (1478), `rowGhost` (1491). The last thing in the row is the head and is
  built exactly as it would be alone. Earlier things only lend numbers (each property of .5 or more, at .85, never
  weight) and a longer name. The ghost is the head alone too. `checkProblems` and `checkPage` then judge the result.
  Words such as many, big, long and bright are not lenders: `isMod` (120) and `modsOf` (111) make them change the head's
  number, size or light, and that already shows. Such pairs work today; a join for one is your choice, not a repair.
- The same file, for the script: what a made thing's properties are is worked out inside `makeCreature` (282; words with no
  shape) and `makePainted` (301; `carries` or `spans` set to 1 by the thing's archetype, `lights` by a glow word), with the facts
  count, long, tiny and big. They live inside the play and cannot be imported, so the script repeats those few lines; say
  in it where they came from.
- `src/city/pieces-place.ts`: `list` (what is on the wheel), `wheel.onRow` (the ghost and its words), `makeRow`,
  `tickMovers` (a moment makes a thing run, lift, ring or clap, and that already shows; `running` is a fact it sets while
  the thing runs), `fireHold`, `tap`, `onKey`. `gainedOnce` is set and never used.
- `src/kit/piece-wheel.ts`: `pieceWheel` (`add`, `removeAt`, `turn`, `front`, `row`; three pieces at most by default) and
  `lettersOfLight`. `src/kit/gather-pieces.ts`: pictures by looking, moments by holding.
- `src/worlds/first-words-pieces.ts`: `PIECE_PICTURES` (bell, kite, tree, flower, bird, fountain), `PIECE_MOMENTS`
  (running, raised, clapping, ringing), `PIECE_WORDS` (the morning's: kite, bell, bird, many, big, long, cloud, star),
  `PIECE_TRAP.answers` (the shell's), `PIECE_LINES`. Pictures and moments gathered in the morning stay on the wheel after the loss;
  the morning's words do not.
- `src/worlds/first-words-play.ts`: `PLAY_SOURCES` (where words are met after the loss: long, star, dark, bell, leaf,
  bright, bird, many, tiny), `PLAY_PROBLEMS` (the dark, the door, the gap, and what each answers to), `PLAY_KINDS`,
  `PLAY_PROPS`, `PLAY_KIND_PROPS`, `PLAY_ARCHETYPE_KIND`, `PLAY_MOVES_KIND`.
- `src/kit/word-kind.ts`: `buildWordKind` and `meets`, plain code with no screen. `spaceOf` is in `src/kit/utter.ts`.
- `src/worlds/first-words-dream-words.ts`: `DREAM_WORDS` (what he can make) and `DREAM_LOOKS`. A look is a list of parts, a
  maker or a prop; `buildParts` in `src/kit/made-things.ts` builds the parts.
- `tools/uttercheck.mjs` shows how a script reads the built data (`--root <build>/out`, then `src/worlds/*.js`).

## What starts now and what waits

**Now, with no game window and no file in other hands:**

- **The table of joins**, a new data file, `src/worlds/first-words-joins.ts`. For each pair, in order: what it makes, how
  it looks, what it does, and Zip's line if silence is not better. Start with pairs from pieces she can really hold (the
  lists above), then a few he could only meet later or elsewhere, "cheer" and "full" among them, saying where such a
  piece would be found (neither is a word he knows today). `THE-WHOLE-GAME.md` 2.9 has seeds: bird then house, house then bird, rain then sun, moon and light. A
  small table of wonderful pairs is worth more than a full grid. For what a pair does, say whether the play can already do it
  (properties, a moment's motion, bigger, many, ride) or needs new code, and which: something thrown that breaks what is in
  the way is Desmic's own example, and I found nothing in the play that does it yet.
- **What happens to every other pair.** The table will not hold them all, and an unlisted pair should not look like its
  last piece alone. One suggestion: a few general ways of joining (one carries the other, one is made of the other, one
  moves as the other does), chosen by what the pieces are. Yours to do better.
- **A small reader**, `src/kit/joins.ts`, naming no game content: `readJoin(table, pieces)` gives back what a row makes, or
  the general way of joining. The script uses it now and the play later, so both read one answer. A row can hold three pieces,
  and a piece can be a word, a picture or a moment: say what a third piece does, and whether the kind matters.
- **The printed table**, by `tools/probes/jn1-joins.mjs`: for each pair, what the player sees, what it does in the world,
  whether it differs from its last piece alone, which of the four places (shell, dark, door, gap) it answers (worked out with
  the game's own `meets` and data) and the other way round. Then, for each place, the pairs its own nearby pieces would
  tempt, and the one or two places you would choose. WK1 is enlarging the word table meanwhile, so print it again before you
  report.
- **A sheet of the best pairs, if you can.** The table says what a pair is meant to be; a picture shows whether it looks like a
  new thing. One way without a game window: a look made of parts is only boxes, cylinders, balls, cones and rings (`PartSpec`
  in `made-things.ts`), so a short background Blender script (with `-t 4`) can draw your ten best, each beside its reverse, from the same
  data. Rough is fine. Skip it if it eats the time the table needs, and say so.
- **Shapes.** Mark each look as made from what exists or as needing a model. List the models in your notes under "Models for AS1": a name, its size in
  metres, one sentence of picture, and which part moves or glows. AS1 would make each as `public/props/made/<name>.glb`, so your
  table can already name its look `{ prop: 'made/<name>', height }` beside the stand-in; your later wiring loads it, since only
  models in `DREAM_LOOKS` load by themselves. Give a stand-in from existing parts where one can carry
  the idea: AS1 starts with a dragon and a dog and has no generator now, so your models may come late or not at all.

Stop there and report. The supervisor looks at the table before anything is wired.

**Later, each part when its files are free:**

- Keys that add a piece, take one out and make the row, and the look of a borrowed word and of the powers: after PL1 and
  TS4 land (`pieces-place.ts`, `piece-wheel.ts`, `first-words-pieces.ts`). Give add, take out, turn and make plain names:
  HN1 will call them from a game pad.
- Joins in the running play: after PL1, TS4, SB3 and SP1. The wiring starts in `readRow`, which asks
  `readJoin`; `makeRow` and `rowGhost` then build its look instead of the head's, and anything you marked as new code is
  written in a file of its own that they call. With it go a borrowed word used up on the wheel
  (`makeRow` never calls `spendAll`), powers on the wheel, and what stays alight at the loss (`lose`).
- The wordless showing of the hold: after SB3 and UI1 (the thumb's ghost, `drawGhost`, is in `src/hud-world.ts`). Desmic's
  taste is to show, not tell; a thumb that presses and stays is one way.
- The places that tempt a row: after SP1, agreed with PB1, whose problems they are.
- Real models: when AS1 has made them.

## Files

- **Yours now, all new:** `src/worlds/first-words-joins.ts`, `src/kit/joins.ts`, `tools/probes/jn1-joins.mjs`,
  `tools/probes/jn1-build.sh` (copy `pl1-build.sh`), `tools/probes/jn1-sheet.py` (if you draw the sheet), `quality/jn1/`, `TASK-JN1-NOTES.md`, and the build copy
  `_scratch_review/jn1/game-a`.
- **Yours later, on the supervisor's word:** `src/city/pieces-place.ts` (PL1, TS4 now), `src/kit/piece-wheel.ts` and
  `src/worlds/first-words-pieces.ts` (TS4 now), `src/kit/gather-pieces.ts` (nobody has it; it goes with the other three),
  and the rows part of the play that SP1 splits out.
- **Read, do not edit:** everything under "What exists". `src/city/play.ts` is CM2, PL1, SB3, TS4 and WL1's, then SP1's;
  `src/first-run.ts` and `src/main.ts` have several owners; `src/hud-world.ts` is SB3 and UI1's; `src/zip/` is ZM1's;
  `src/kit/made-things.ts` and the model list are AS1's; `first-words-dream-words.ts`, `word-kind.ts` and `utter.ts` are
  WK1's (if a joined word such as "birdhouse" should also work when said, write it in your notes for WK1).

New lines go in your table with speaker and direction; VZ1 has them acted later. Export them also as one flat list,
`VOICE_LINES: { speaker, text, direction }[]`; WK1, LW1, MI1 and CT1 use the same name and shape. Where Zip's face or body should answer
a join, write in your notes to what and how.

## Decided already, and not yours to decide

The supervisor's decisions: the table comes first and is looked at before anything is wired; no place has to demand a row, but one or two should make a row the most
tempting thing to try. Rows act on the world first (Desmic's correction above); a row made as a gift for a person is
welcome among them. The mix of pairs, their looks, jokes and effects are yours, and so is adding to the table later. IN1 has how the guesses behave, so Ghosts only
needs its place on the wheel from you. Nothing here is waiting on Desmic.

## What to show

- The printed table, saved as `quality/jn1/joins.txt`, the sheet if drawn (`quality/jn1/joins.jpg`), and in the report your ten best pairs, each in one sentence a player
  would say to a friend.
- The list of models for AS1, in your notes.
- `npx tsc --noEmit` clean, and the build in your copy succeeding with the new files in it.
- Say plainly that nothing was seen in the game or heard.
- For the later part: stills at 844x390 and 1920x1080 from few, full runs, with a pair, its reverse and its ghost side by
  side; the moment of the loss; the wheel with a borrowed word and the powers. Keys and used-up words go on the logic lane.

If something in this brief cannot be done as written, stop and report instead of working around it.
