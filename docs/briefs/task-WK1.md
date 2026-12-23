# Task WK1: the words he knows

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-WK1-NOTES.md`. Game paths below are relative to
`experiments/bellweather-arcade`. (The plan and some briefs call this package WD1; that id belongs to an older task.)

## Why

Desmic, 12 December (`docs/DECISIONS-20261210.md`): the game "should feel magical like being dreamed out using words";
"imagine minecraft but with words, magical no limit, funny, fun, immersive". The first minutes hand the player every
word there is. `docs/PLAY-FIRST.md` (20 December, the shape Desmic answered with "So let's build it") puts it as "No word is
refused": what is not painted comes alive in its own letters and "behaves as the kind of thing it is".

What a reading of the code found (full text in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the quoted titles):

- "Most of what a newcomer says comes out as the same small lilac worm": friend, love, elephant, ocean and 59 more of 110
  words tried.
- "In a sentence only the last noun is heard": your half is joined names. "Ice cream" makes a light called cream.
- "Plurals make one": stars is one star.
- "His lines say 'A octopus' and 'A love'".
- "Anyone writing in another script or in emoji is told he said nothing": and café becomes caf, dragón becomes n.
- "The rude-word guard lets the obvious ones through as cute creatures with eyes, and blocks innocent phrases": killer
  whale, blood orange, "my pen is blue".

## What the player gets, most felt first

In the game as soon as you land: 1, 5, 6 and the joined names in 4. The remarks, the puzzled sorts, "an" and the several
are heard and seen once SY1 wires them; until then the table is where they are judged.

1. **Her words mean something to him.** She says elephant, ocean, friend, ghost, coffee, volcano, and each arrives as
   something that acts like itself: it follows, floats, shines, stands in the way, grows. Two different words
   feel like two different things. (Today a kind has one body and one colour, so sixty words that all follow would be sixty
   orange worms: spread them over the kinds and let their properties differ. A body plan and colour of a word's own can sit
   in your table for SY1; the ten plans are in `src/kit/letter-creature.ts`.)
2. **Being unknown is fun more than once.** A made-up word still puzzles him, but there are several sorts of puzzled
   creature with several ways to be puzzled, and the same made-up word is always the same creature.
3. **A remark that belongs to the word.** For the words people try first, a line only that word could have earned, or
   deliberate silence. A love, an ocean and a tax return should not get one joke.
4. **He hears what she actually wrote.** Ice cream and black hole stay whole, stars are several, an octopus is "an octopus".
5. **Her own language is a word too.** A word with accents, in Hindi or Cyrillic, or an emoji, is something he read.
6. **The guard is quiet and right.** Slurs and their thin disguises never become a pet on a stream; killer whale swims.

## What exists to build on

- `src/worlds/first-words-dream-words.ts`: `DIMS` (19), `VECTORS` (23; 478 words, each a line of hand-written features),
  `LEX` (126), `THINGS` (155), `BLOCK` (174), `LINES` (184), and in `DREAM_WORDS.dream` the `fillers` (244), `aliases`
  (245) and `blocklist` (252). `DREAM_LOOKS` starts at 261. `LINES` already holds 'made-cat', 'made-duck' and 'made-snowman'
  jokes that the level never reaches.
- `src/kit/word-space.ts`: `buildWordSpace`. `normal` (44) strips all but a-z and 0-9 and folds a plural into its singular,
  and nobody is told it was plural. A key in `words` is split at spaces, so "ice cream" cannot be one as written.
- `src/kit/word-kind.ts`: `buildWordKind`, with `kindOf` (38; nearest kind by direction, then endings, then `fallback` by a
  hash) and `propsOf` (45). A direction cannot say everything: there is no dimension for people or feelings. A word that
  simply names its own kind in the data would be a small addition here.
- `src/kit/utter.ts`: `freeWords` (230; the split on A-Z that loses other scripts), `isBlocked` (236), `spaceOf` (243),
  `readFree` (289).
- `src/worlds/first-words-play.ts` (read only): `PLAY_KINDS` (9; twelve kinds counting `catches`, and `fallback:
  ['confused']`), `PLAY_STOP` (81; hello, hi, who and others are dropped before anything is made, so a greeting makes nothing
  until SY1), `PLAY_KIND_PROPS`, `PLAY_BODIES` (66), `PLAY_LINES` 'creature-*' (134).
- `src/city/play.ts` (read only): `say` (124), `makeCreature` (282), `tickKinds` (1416). It already calls `freeWords`,
  `kindOf` and `propsOf`, so better answers from your files reach the player with no edit there. An unknown kind name gets
  the orange worm and no line, so today's words use the kinds that exist.
- Easy to trip on:
  - The string `freeWords` returns is at once the key `say` looks up (fillers, `PLAY_ACTS`, the lexicon), the letters of the
    creature and the {w} in his line. So "ice cream" with its space and "café" with its accent can come back as she wrote
    them, since `kindOf` and `propsOf` pass a word through `normal` themselves; `readFree`'s `space.has(w)` does not, and
    would mark them as nonsense on the line.
  - A joined name takes both words. Pairs the play reads as two ("long kite", "bright star", "paper boat", "rope bridge",
    a colour or size before a thing) stay two, or the puzzles after the loss and the modifiers stop working.
  - `src/dream/dream.ts` `marksFor` (96) counts words token by token against `readFree`; a joined name shifts the typing
    marks after it unless you allow for that. It also calls `isBlocked` on each token alone, so "killer" by itself must pass.
  - `letterCreature` drops spaces and shows 14 characters, one plate a code point, so Hindi vowel signs may come apart.
    Write down what you see; that file is SY1's later.
  - `src/city/duel.ts` calls `isBlocked` too: keep its signature. JN1's and CT1's scripts and VZ1's `tools/voice-lines.mjs` call
    `buildWordKind`, `kindOf`, `meets` and `spaceOf` as they are today, and AS1 imports the type `ThingSpec`: keep those names
    and what they take.
  - After the loss he has only met words (`PLAY_SOURCES`, `PIECE_WORDS`), and their directions decide the puzzles. Leave
    those few words' features as they are.
  - `ZIP_STARTER.makes` in `src/worlds/first-words-voice.ts` lists sixteen words whose remarks VZ1 may be voicing now. A clip
    belongs to its exact line, so a new kind for love, water, ghost or lion orphans one. Change them anyway where it is
    better, and list each changed line in your notes for VZ1.

## What starts now and what waits

**Now, all of it in files nobody else has:**

- Before growing anything, write down a newcomer's likely first hundred words (greetings, wishes, animals, people, feelings,
  food, places, a few joined names and plurals), build your copy from the untouched source and print the "before" table.
  Written first, it stays an honest measure.
- The word table, far larger; the ordinary words matter more than the count.
- Joined names, accents, other scripts, emoji, the guard, in the kit files. These work in the game at once.
- The remarks, the puzzled sorts, and what SY1 will call, exported and tested by your script.
- **AS1's models.** AS1 writes `src/worlds/first-words-made.ts` first thing, perhaps with empty tables. As soon as the file is
  there, spread its `MADE_LOOKS` over `DREAM_LOOKS` and its `MADE_THINGS` over `THINGS`, and give every word in `MADE_THINGS` that
  has no `LEX` entry one, in a loop over its keys. Then a model AS1 lists later reaches the player with no further edit of
  yours. You import that one file and never edit it. A word with a model arrives painted, without a 'creature-*' remark.

Stop and report there.

**Later, and not yours unless the supervisor says so:**

- **SY1** (after PL1, SB3 and SP1) wires the say side in the play: the remark for a word, "an" and no article for "music",
  several for a plural, the puzzled sorts' bodies and lines. Name in your notes each function it calls, with an example.
- **After PL1 and SB3**, one line in `send` in `src/dream/dream.ts`, before line 194: a blocked reading marked as quiet
  returns with no line and no sound. Give `readFree`'s result that mark now. Until the line is in, such a word gets the
  guard's ordinary "Not saying that one."; say so in your report.

## Files

- **Yours:** `src/worlds/first-words-dream-words.ts`, `src/kit/word-space.ts`, `src/kit/word-kind.ts`, `src/kit/utter.ts`.
- **New, yours:** `src/worlds/first-words-lexicon.ts` (the large word table, joined names, remarks, puzzled sorts),
  `src/worlds/first-words-guard.ts` (the guard's list), `tools/word-table.mjs`, `tools/probes/wk1-build.sh`,
  `tools/probes/wk1-say.mjs`, `quality/wk1/`, `TASK-WK1-NOTES.md`, and the build copy `_scratch_review/wk1/game-a`.
- **Read, do not edit:** `src/city/play.ts` (CM2, PL1, SB3, TS4, WL1, then SP1); `src/worlds/first-words-play.ts` (PL1, WL1);
  `src/dream/dream.ts` (PL1, SB3); `src/worlds/first-words-voice.ts` and `tools/voice-lines.mjs` (VZ1);
  `src/worlds/first-words-pieces.ts` (TS4); `src/kit/made-things.ts` and `src/worlds/first-words-made.ts` (AS1);
  `src/kit/letter-creature.ts` (SY1 later); `src/first-run.ts`, `src/main.ts` (several); `src/zip/` (ZM1).

Each remark carries its speaker and a direction, for the voice worker. Export them from `first-words-lexicon.ts` also as one flat
list, `VOICE_LINES: { speaker, text, direction }[]`; LW1, MI1, CT1 and JN1 use the same name and shape, so VZ1 can read all five
files in one way. Where Zip's face or body should answer a word (a ghost,
a love, a cake), write it in your notes.

## Decided already, and not yours to decide

Decided by the supervisor:

- The guard is a small list in the repo, with no outside service.
- A remark stays as written once you hand it over, because a voice worker will act it word by word.
- The say-side use is SY1's.

Which words, natures, jokes and puzzled sorts: yours. So is the guard's list: the present one came from a worker (task D1),
and its kill, gun, bomb, blood and corpse are what stop killer whale and blood orange. Say in the report what you took out.
`docs/RESPECT-THE-PLAYER.md` is a sensibility for the lines, not a test.

Desmic's: what Zip does when someone writes words of self-harm. Until he answers, such a word makes nothing and gets no joke.
Do not write any line for it, and note which words and phrases you count. Phrases matter: once "kill" alone passes, "kill
myself" would otherwise make a creature called myself.

## What to show

- **The table**, printed by `tools/word-table.mjs` from a build (`tools/uttercheck.mjs` shows how a tool loads one with
  `--root`) and saved as `quality/wk1/words-before.txt` and `words-after.txt`: each of the first hundred words, what it became,
  its remark, the count with a nature of their own (not the puzzled kind), and how many fall in each kind. Use the play's own
  `PLAY_KINDS` and `PLAY_STOP` from the build, so the table says what the game would do. Add a second list you did not
  tune for. Then the guard's rows: what is stopped, what passes, with the gap's own examples.
- In the report, your ten favourite words with what each does and says.
- `npx tsc --noEmit` clean, the build in your copy succeeding, and one logic run (`VL_CHIP=intel`) in which a dozen lines are
  typed in the opening minutes and the game's own answer is read back (`window.__vlPlay.kindOf`, `.things`).
- One look run on the RTX, muted, at 844x390 and 1920x1080, when a window is free: an elephant, an ice cream, a café and a
  word in Hindi or Cyrillic, to see whether the brush lettering or its fallback draws them well. JPEG in `quality/wk1/`.
  The build script can follow `tools/probes/cm2-build.sh` (one copy, built over itself); `tools/probes/ln1-play.mjs` shows a
  probe that says words. If you want to see a puzzled sort move, wire one in your build copy's source only, and say so.
- Say plainly what was not seen or heard: the remarks, plurals and puzzled sorts are not in the game until SY1; nothing is
  voiced; no newcomer has tried it.

If something in this brief cannot be done as written, stop and report instead of working around it.
