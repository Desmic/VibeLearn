# Task SY1: talking to him works

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-SY1-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade`. Line numbers are of the evening of 23 December: go by the names.

## Why

Desmic, 12 Dec (`docs/DECISIONS-20261210.md`): the game "should feel magical like being dreamed out using words";
"imagine minecraft but with words, magical no limit, funny, fun, immersive, fun events, great characters". 20 Dec, on a voice call
(`docs/PLAY-FIRST.md`): "he can say anything into existence that would be shown through."

Today the second thing a player says often breaks that. What was read in the code or met in runs (each in
`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; ids are rows of `qa/found-20261222.md`):

- An animal, friend or person not painted follows him as one letter with eyes over a smear (WK1-D7, high).
- "Make it red" makes an apple; "more" does nothing. "Undo" adds another creature.
- "Hello" and "what do i do" get silence (WK1-D4, BP1-D7).
- "A cat on a boat" makes a boat; "a dog running" makes "running" (WK1-D3); "stars" makes one star.
- Every word of a kind has one body, one colour and one joke (WK1-R12); "A elephant", "A riya" (WK1-D1, R13). The jokes written for cat, duck and snowman are never heard.
- Rain, night, wind and music only add a bobbing word.

## What the player gets, most felt first

1. **What follows him can be read, and is somebody.** ELEPHANT trots behind him as a word, on the ground and not cut by it
   (WK1-R22). Two followers do not stand inside each other (R17). A word he eats or that shines reads in order, not
   as a scrambled ring (R19). A word that only stands there (a grave, an illness, a faith) is pale and still: no eyes, no bob, no pulse (D5).
2. **He answers.** Hello gets a hello. The player's own name gets a moment, also after "my name is" when it is on no list. An elephant and an otter get different remarks, a painted cat gets its joke, and his grammar is right.
3. **"It" is the thing just made.** "Make it red" turns the kite red where it stands; "more" gives more of it, still red;
   a thing can be taken back, by "undo" or by its name, and goes as something worth watching.
4. **A sentence is heard whole.** The cat and the boat are both there, and if it can be made good, the cat is on the
   boat. "Two red cats and a dog" is that. "Stars" is a handful.
5. **A few words reach the sky and pass by themselves:** rain, night with the lamps lit, wind, music. Short, beautiful,
   gone before they are in the way. One done wonderfully is worth more than four.
6. **Puzzled words are puzzled in different ways,** and two or three doings (dance, jump, sing) are Zip's own joke.

## What exists to build on

- **The reading, finished and uncalled** (WK1; `TASK-WK1-NOTES.md`, "What SY1 calls" and "For SY1"):
  `readWords` in `src/kit/utter.ts` (each word with `means`, `several`, `count`, and `from`/`to`, so a number or colour can go to
  its own noun). In `src/worlds/first-words-lexicon.ts`: `headOf`, `aboutWord` (how many, body, remark, puzzled sort), `bodyOf`, `called`,
  `replyTo`, `puzzledSort` (eight sorts; `PUZZLED[].way` says how each moves), `REMARKS`, `NAME_LINES`. Pass `aboutWord` the word's own nature
  (`kinds.kindOf(word).kind`), not what "floating" made of it. An empty line with `own` true is a silence kept on purpose.
- **The play** (`src/city/play.ts`): `say` (125) takes the last noun and hands a lone colour to the catalogue's guess;
  `modsOf` (112) pools all numbers and colours; `creatureFor` (308) takes the body from the kind alone; `makeCreature` (312), `makePainted`
  (speaks only for a guess), `made`, `act` (827), `unmake` (607), `tickKinds` (1492). "More", "go" and "up" are in `PLAY_ACTS`
  and also in the fillers, which are stripped first. `act('many')` makes its copies without the colour.
- **Colour on a standing thing:** `setColour` on a letter creature has no caller. A painted one can be built again
  through `o.buildThing` with the colour in its reading, inside the same holder; the colouring of models was mended today (QM2).
- **The letters** (`src/kit/letter-creature.ts`): `letterCreature` returns `root`, `body`, `letters`, `extent`, `tick`, `freeze`, `whiten`, `pieces`, `dispose`.
  The cause of WK1-D7: `tick` keeps the trail from `root.position`, which never changes, because the play moves the holder. The mend: keep
  `root.getWorldPosition`, bring it back into the body's space, and lay the letters sideways to the lens while the trail is
  short. The eyes are children of a letter; the beads are the instanced mesh in `body`; `freeze` already stops bob, pulse and blink.
- **Followers:** `Body.offset` in `src/kit/thing-world.ts` is where round him each one walks to; set it on the body of the member that `member(...)` returns (`mm.body.offset`,
  as `makeCreature` does for the second and later of several), with no change to that file. Two things to know: it does not turn with him (it is in the world's axes), and a follower stops
  1.3 m short of its point, so two points close together still end in one heap.
- **Older lines and a take-back, bypassed:** `made-cat`, `made-duck`, `made-snowman` and their like in `src/worlds/first-words-dream-words.ts` (dog and dragon have theirs in `REMARKS`); `unsay` in `src/dream/dream.ts`, with `FreeRead.unsay`.
- **The sky:** `window.__vlMood.force(name, k)` holds a mood by degrees (you raise and lower `k` yourself) and `force(null)` lets go; `dusk` lights the lamps and is
  the nearest there is to night (`src/worlds/first-words-moods.ts`). There is no rain yet: it would be yours to make. The play's `world.blow()` is a gust; hand it to `buildWordWeather` as a function. `window.__vlScape` is the soundscape; a tune is MU1's to give, so ask for it in your notes.
- **Twelve words have real models** (AS1), with moving parts. The flower was mended by AS1: confirm it in a still.

Worth knowing as you build:

- QM1 is mending these; do not mend them twice: "many" and "ride" offered beside an older dragon when a thing that only stands was
  made last; "bigger" putting a gravestone behind his back; "full moon" losing its painted moon.
- After the loss he has only the words he has met, and the open problems read what is made. Answers and the sky belong to the time
  he has his voice; look at what a lone "long" or a colour does after the loss before you change it there.
- Zip's remark comes first and the town's reply after it. While Mira has the floor his remark is dropped, not saved
  (`docs/briefs/MORNING-CLOCK-20261223.md`). A new making counts for that clock, and so do the acts (bigger, many, smaller, ride). An answer
  is no making, but that page takes his first accepted line, whatever it is, as his first deed, so a "hello" counts there. Write in your notes, for MI1, how a recolour and a taking back should count. Saying "Mira" near her is MI1's: she turns her head.
- Let go of the sky when the Warden's scene begins (`window.__vlRun.phase` is `'scene'`; after the split, `LEVEL.on('step', ...)`), so that his scene has its own light.
- A thing carries `natures`, the kind of each word it was made from; the town keeps quiet beside a `still` one. Today only the head word's is there. You read the whole line, so you can give it all
  of them ("coffin cake"): `TASK-WK1-NOTES.md`, "What the thing carries".
- WK1-R16, if you like: "It is mostly in the way." and "It likes me. …Still likes me." come round again among the new lines.

## What starts now and what waits

**Now, in new files, seen in your own build copy.** Copy the pattern of `tools/probes/jn1-build.sh` and `mi1-wire.py`: exact marked
edits applied to the copy only, nothing of them in the checkout. QM1's batches, and then the split, will move the lines your script looks for: it stops and says which; put it right in the script.

- `src/kit/word-body.ts`, `wordBody(...)`: a body chosen per word, giving back what `LetterCreature` gives, so `creatureFor` changes by one line. It may wrap `letterCreature` and lay the letters itself. This is part 1; do it first, together with `bodyOf` and `aboutWord`.
- `src/city/said.ts`, `readSaid(...)`: one line of talk and the last thing made in; out, what should happen (an answer; a change to it; a taking back; one or more things, each with its own number, colour and remark; a turn of the sky). No scene in it, so a script can print it for a hundred lines.
- `src/city/word-weather.ts`, `buildWordWeather(...)`: the short turns of the sky.
- `src/worlds/first-words-said.ts`: your words, times and new lines, with `VOICE_LINES` (speaker, text, direction). The lexicon lists its own already; do not list those again.

All six parts can be built and seen this way today. Then stop and report, with the lines for `play-making.ts` ready.

**Waits:**

- **`src/city/play-making.ts` and `src/worlds/first-words-play-making.ts`:** until the supervisor says the split (SP1) has landed and QM1 has
  finished its drafted batches there. Then you are their first owner and wire parts 1 to 6. The names you may count on
  (`$.say`, `$.creatureFor`, `$.makeCreature`, `$.makePainted`, `$.unmake`, `$.act`, `$.lastMade`) and the announcements (`LEVEL.tell`, `LEVEL.ask`)
  are in `docs/briefs/task-SP1.md`. JN1's `makeRow` calls your making functions: their arguments stay.
- **WK1's landing, for anything inside `letter-creature.ts` or the word tables.** Two wishes to hand over in your notes. Long words: nearly every wall, bridge or
  catching word of five or more letters is wider than about 4 m (up to 12.6 m); break them into more rows. The castle: it is a
  stack 5.3 m tall and counts as `climbs` only because the body came from the kind; once the body is per word it can be `blocks` again.
- **ZM1, then ZP1, for Zip's body.** Note where he should react and to what (WK1's and JN1's notes have lists; CT1's is `TOWN_ZIP` in `src/worlds/first-words-town.ts`). Part 6's doings work as lines until then.

## Files

- **Yours now:** the four new files above; `tools/probes/sy1-build.sh`, `sy1-wire.py`, `sy1-said.mjs` (the table), `sy1-look.mjs`; `TASK-SY1-NOTES.md`; `quality/sy1/`; the copy `_scratch_review/sy1/game-a`.
- **Yours on the supervisor's word, not before (SP1 makes them; they do not exist yet):** `src/city/play-making.ts`, `src/worlds/first-words-play-making.ts`.
- **Read and call, do not edit:** `src/city/play.ts`, `src/worlds/first-words-play.ts` (QM1); `src/dream/dream.ts`, `src/first-run.ts` (QM2); `src/kit/letter-creature.ts`,
  `utter.ts`, `word-space.ts`, `word-kind.ts` and the lexicon, guard and dream-words tables (WK1); `src/kit/made-things.ts`, `src/worlds/first-words-made.ts` (AS1);
  `src/kit/thing-world.ts` (RD1 next); the joins (JN1); the town (CT1); Mira and the clock (MI1); `src/kit/soundscape.ts` (TS4); the score (MU1);
  `src/zip/` (ZM1); the voice files (VZ1); `src/main.ts`.

## Decided already, and not yours to decide

- Zip's voice is voice A (the supervisor, 23 Dec). You write lines; the voice worker acts them.
- Following, carrying and ringing as powers stay for later worlds (the plan). A doing here is a joke of his.
- **Lines of self-harm are Desmic's.** He has decided that Zip answers with the sky; the wording and the place of the help link are not chosen ("put those to me before they ship").
  Build and word none of it. Such a line makes nothing and Zip is silent, as today: `send` in `dream.ts` stops it before the play hears it.
  None of your answers, names or skies may catch one.

## What to show

- The printed table: about a hundred lines as a newcomer would type them, today's result beside yours.
- One sheet each at 844x390 and 1920x1080, from one full look run a size: elephant walking and standing, two followers together, a food word, a word that only stands, a name, the kite before and after "make it red", "more", the cat and the boat, a flower, each turn of the sky at its height and after it has gone.
- What the game does (hello, undo, more, the sky letting go) on the logic lane, `VL_CHIP=intel`.
- Say plainly what was not seen or heard: true speed, sound, any line acted, and that the player's own build does not have it until the wiring lands.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **What a thing is made of.** In `play-making.ts` SY1 lets a made thing keep `weak` and `material` from its reading
  (`FreeRead`); RD1 reads `thing.weak` and `thing.material`. The two fields on the type `Thing` are one marked line in
  `src/city/play-ctx.ts`, which has no owner: SY1 writes it.
- **`src/kit/thing-world.ts` is RD1's.** If followers still bunch when Zip turns, although each has its own `Body.offset`,
  SY1 writes the change and RD1 puts it in.
- **One redraw of the shadows (AS1-R5).** SV1 makes `window.__vlShadowRedraw()` in `src/main.ts`; SY1 calls it with `?.`
  from `play-making.ts` when a standing thing is made, changed or taken back.
- **Where a wrong thing stands before a blocked place (BP1-D2).** PB1 works it out and writes the line; SY1 puts it into
  `spot` in `play-making.ts`.
- **Many copies of one thing (AS1-R4).** If TQ1's timing asks for it, TQ1 writes the change to the loop in `makePainted`;
  SY1 puts it into `play-making.ts`.
- **The light of the day and the turns of the sky.** `window.__vlMood.force` has one slot and the last caller wins. SY1's
  short turns of the sky use it and let go with `force(null)`. WL2's slow light through the day goes under it, in the mood
  the place itself gives (`src/worlds/first-words-moods.ts`, `src/kit/sky-mood.ts`, both WL2's after WL1 has landed), so a
  night that passes gives back the hour it was.

If something in this brief cannot be done as written, stop and report instead of working around it.
