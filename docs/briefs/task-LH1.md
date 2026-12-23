# Task LH1: letters are hers, the smallest slice

**Not started (24 December 2026).** The idea behind this task (`docs/ideas/LETTERS-ARE-HERS-20261222.md`) was put to Desmic on
23 December and he has not answered yet. No worker takes this brief until he says yes; if he changes the idea, the brief changes first.

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/briefs/WAVE3-20261223.md` (written the same evening: his newest words, the machine, the report's shape and place), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-LH1-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade`. Line numbers are of the evening of 23 December, before the
split (SP1) moves them: find everything by its name.

**Not started until Desmic says yes.** The idea is the supervisor's (`docs/ideas/LETTERS-ARE-HERS-20261222.md`; read it whole).
Desmic asked on 23 December to talk it through ("also let's discuss your ideas for creativity") and has not yet said yes to it.
When he does, you start; everything here then stays behind `?letters=1` until he has played it.

## Why

A mind like Zip sees pieces of words, never letters. A person sees letters without trying. So a word that falls as blocks is
something he can only stand on, and she can put in another order. Desmic, by voice, 21 December: "So the player becomes a
supporting character in their own right. A human side to Zip's so that it can learn the ways of humanity"; and 12 December: "imagine
minecraft but with words, magical no limit, funny, fun" (both in `docs/DECISIONS-20261210.md`).

His newest direction, typed on 23 December: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay
first, little details we can add later". This slice is gameplay. What counts first is how a block feels in the hand, not how many
pairs there are.

The gaps it answers (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the words in quotes):

- A reason to arrange. "One word, 'bell', opens the shell"; "The wheel and the row can be missed completely"; "nothing pays off a
  clever row". Here the thing to arrange lies in front of her, and another order is another thing.
- Play in the hands. "Every ride and crossing runs by itself"; "He cannot climb, walk on or bump into what he makes, except letter
  blocks". Blocks are already the one made thing with a body; now her hand is on them too.
- Say anything. "Most of what a newcomer says comes out as the same small lilac worm" (partly mended by WK1). A word he lacks becomes
  something to play with.

## What the player gets, most felt first

1. **A block in the hand.** She presses a fallen letter and it comes up: it has weight, it stays under her thumb without lag, and she can see it
   past the thumb. The row closes where it was and opens where it would go. She lets go and it drops in with a small, sure
   sound. Letting go elsewhere, or a second thought, costs nothing. It feels this good with a thumb at 844x390 and with a mouse
   at 1920x1080.
2. **Another word was in there.** The row reads CANOE. A beat late Zip sounds it out, proud, as if he had done it, and it becomes
   the thing. The word is his from then on.
3. **His guess meets her hand.** As her row comes near a word, that word's ghost brightens over the blocks. Somebody who cannot see
   the answer can follow the ghost.
4. **Three pairs in the court:** OCEAN to CANOE, STONE to NOTES or TONES, LEMON to MELON. Each result is worth having made: look at
   what it is, not only at what it is called.
5. **He cannot do it.** Asked to, he shoves the whole row along. Funny to watch, and nobody explains it. What counts as asking is yours to
   propose; his walking into the row is one way.
6. **Later, if Desmic says so: SILENT.** The Warden's word stands where the shell is thin, six pale blocks. The same six read LISTEN; the
   shell thins and the town's sound comes through. The bell stays as a second way out. (The note's reason for leaving it unannounced: the pair is
   well known, and pointed at it becomes a poster.)

**How the three words come to lie there is open, and it decides whether anybody meets this.** Today only a word she says herself falls, and few
people will say OCEAN or LEMON in those minutes. The note has them "fallen or found": "A word left by someone else can stand as blocks too." A
row already lying where it belongs is one way. Propose yours and try it in your copy.

The level never needs any of this. A row she leaves alone is what it is today: stones to stand on and push.

## What exists to build on

**The blocks: `src/kit/letter-blocks.ts`** (`letterBlocks`). This is what falls when he lacks a word. `src/kit/letter-creature.ts` (WK1's) is
the other thing: the living creature of the free morning, where no word falls. Use the blocks.

- Reuse as they are: the lettered cube and its glow; `drop(chars, at, colour, dir, life, size)`, which returns the word's `Block[]`; `pitch`,
  the distance between two letters; `press`, the squash under a foot; `warm`; `crumble`. A `Block` has its letter `ch`, its word `row`, its
  place in it `slot`, and `age`, `life`, `to`, `k` (its size).
- On a page without the game: the letters want the font (`public/fonts/caveat-brush-latin-400.woff2`), and each block's halo is drawn on `LATE_LAYER`
  (`src/kit/late-pass.ts:16`), so the page's camera has to have that layer on.
- What works against a hand: a block with `to` eases there at `dt * 5`, too slow for a thumb. A word lives 20 s and shrinks to .42 after
  5 s if nobody stands near (`PLAY_STONES.life` and `.settle`, `src/worlds/first-words-play.ts:254`). The next word that falls can crumble it.
  Nothing makes a shrunk block large again; that is yours to do (`k` and the mesh's scale). Resting blocks turn to the lens. A walker pushes blocks one by
  one, never as a row. Two words he lacks in one line fall as one row, their letters joined.
- You can drive blocks from outside without editing the file: set `to`, and write the position yourself after `blocks.tick`. Push `life` on
  while she is busy with a row. A block with `to` hangs where it is: it is not pushed, does not fall, and makes no landing sound (`src/kit/landing.ts` hears
  only a fall), so the sound of setting down is your own call. He can still stand on it, a carried one too (`standAt`).
- Two others move blocks from outside in the same way: the Warden's shell takes up the row that fell last and ends it (`takeUp` in `play.ts`, TS4's), and JN1's
  hole where a star was draws in every block near it (`src/city/joins/swallow.ts`). When either takes a block she is holding, let go of it cleanly.
- New, and yours: lifting, carrying, the gap that opens and closes, setting down, reading, the ghost's nearness.

**The play: `src/city/play.ts`** (QM1's, then the split's core). `say` (126) sends words he lacks to `dropLetters` (759); `land` (768) lays
them left to right for the player's view at that moment. She may stand on the other side by the time she touches them, so read the
row as she sees it. `stones` (804) uses the letters at the gap; leave those. His line "Letters again. Good for standing on, not much else."
is `'loose-2'` in `src/worlds/first-words-play.ts:164`, voiced (`src/worlds/first-words-voice.ts:169`), said once from `say`. It is the first half of the joke; keep it.

**When letters fall:** only between the loss and the seal (`phase` is `'lost'` or `'words'`). In `'lost'`, `meet` (1176) turns the phase, and the
first word he gets back is meant to be Mira's: a row read before that would take its place. Waiting for `'words'` is the simple way.

**Making it real:** `meet(word, from)`, then `say(word)`. Without the first, `say` drops the new word as letters again.

- **A plural is met as its singular.** `say` reads through `freeWords` (`src/kit/utter.ts:267`), which gives `note` for "notes" (`src/kit/word-space.ts:74`; TONES
  likewise if the space knows `tone`). `meet('notes')` then `say('notes')` would drop letters again. Meet the word `freeWords` returns; her row still
  reads NOTES, and one note comes, not several.
- `say` counts as a sentence of his: each word it uses moves the words he has only borrowed one step nearer to being forgotten (`spendAll`).
- Lines the guard stops are caught in `dream.ts`, before `say`. A row read straight into `say` does not pass there: one more reason to read
  only the words in your table.
- After the split `$.meet`, `$.say`, `$.phase` and `$.later` are promised, `LEVEL.on('playTick' | 'met' | 'lost' | 'regained')` can take the place of most
  wiring. The blocks are not on SP1's list of promised names. Ask for them under "Lines for the core" as `$.blocks`: the play's own `letterBlocks` object, put on
  `PlayCtx` in `src/city/play-ctx.ts` by QM1. DU1 needs the same one. (`window.__vlPlay.blocks` is only a printed copy.)

**What the words are today** (read in the tables, not run): only `stone` has a picture. `canoe`, `melon` and `lemon` have a nature but no picture, so they
come as creatures of letters. What is eaten goes to his hand and is gone in three bites within eight seconds (`tickKinds`), so MELON is eaten by him unless you
want it otherwise. `note` is there as a sheet of paper, not a sound (`src/worlds/first-words-dream-words.ts:105`); I did not find `tones`. Try simple
looks for the results in your copy (pattern: `stone`, line 340 of that file) and hand them to WK1 (the words) and AS1 (the shapes). If NOTES
or TONES rings, it also answers the shell, the dark and the door, which take `rings: .5`. That may be a fine find; say so in your report under PB1, TS4 and AF1.

**Whose finger it is.** The look drag starts on the canvas (`src/main.ts:1427`), so a `pointerdown` stopped in the capture phase on `window` never
starts it, nor the thumb stick. `pieces-place.ts` does this (its `onDown`, `onMove`, `onUp`, and it lets go on blur). Listeners on `window` itself still all
hear a press unless you use `stopImmediatePropagation`, and then the order they were added counts: the pool, the words round him (`onDown` in `play.ts`), the wheel, the
chest, HN1's `src/hands.ts` (a still thumb talks, two fingers pinch), and JG1's `src/kit/leap-ask.ts` (new, not in the game yet). JG1 is trying a short flick up with the free thumb, or a
second finger set down still, as the way to jump, and wants to hear the finger before anybody else: a block lifted quickly is the same movement. A press that is not on a block must reach them all
untouched; for one that is, write in your report what the others need to know (one small "she has a block" answer they can ask, say) and the supervisor settles it with HN1 and JG1.

**Sound and light:** `sfx.block(v)` (`src/sfx.ts:231`) is a letter landing; `glyph` (`src/kit/holo.ts:84`) with `inked` (`src/city/quiet-signs.ts:20`) is how
the play letters a floating word (`flyWord`), a start for the ghost.

## What starts now and what waits

"Now" means from Desmic's yes. No file in other hands is touched.

1. **The kit and its page.** `src/kit/letter-row.ts` (a row of blocks: lift, carry, open, close, set down, read) and `src/kit/block-hand.ts`
   (finger or mouse to block). They name no game content: words, sounds and what a reading does come in as data and calls. With them a small page of
   its own, without the level: a floor, a light, one row, the real blocks, touch and mouse. Bundle it with `rolldown` as
   `tools/probes/sy1-said.mjs` does (that one is for node; yours is for the browser); serve it and photograph it headless as `tools/probes/ls1-mouths.mjs` does. Add a launcher like
   `tools/probes/hn1-play.cmd`, on a free port of its own (8062 is Desmic's, 8074 HN1's, 8079 PH1's; JG1 and FT1 are choosing theirs), so that a person can pick up a block. Spend most of your time here.
2. **The three pairs in your own copy.** `src/city/letter-place.ts`, entry `buildLetterPlace(...)`, which does nothing without `?letters=1`; its
   words, times and lines in `src/worlds/first-words-letters.ts` (new lines as `VOICE_LINES`, `{ speaker, text, direction }`). `lh1-wire.py` and `lh1-build.sh` put the few lines into
   the copy only (pattern: `pb1-wire.py`, and `pb1-build.sh` without its `jn1-wire.py` and `pb1-wire.py` steps).

The first part can be judged without the level: the launcher puts a block under the supervisor's own mouse, and the strips show the move.

**Then stop and report** (`_scratch_review/lh1/report-1.txt`).

**Waits:**

- The same lines in the checkout: the split (SP1), then QM1, who puts lines into the play's core. Write them exactly, under "Lines for the core".
- A finger that the look, the walk, the pinch and talking do not also take, if stopping the press is not enough: HN1 (`src/hands.ts`,
  and `src/main.ts` in its turn), JG1 (`src/kit/leap-ask.ts`), CM2 for the lens. Whether the lens should hold still while she arranges is CM2's too.
- The ghost's final look: SB3. Zip watching his hands do it, sounding the row out, and shoving it: ZP1. Note what he should do, and when.
- SILENT: Desmic's word, then TS4 (the shell, `src/city/trap-place.ts`; AF1 has it next) and PB1 (the help in the closed shell). Build nothing for it now. Your kit should only be able to
  take a row that somebody else has set down.

## Files

- **Yours, all new:** `src/kit/letter-row.ts`, `src/kit/block-hand.ts`, `src/city/letter-place.ts`, `src/worlds/first-words-letters.ts`,
  `tools/probes/lh1-*`, `quality/lh1/`, `TASK-LH1-NOTES.md`, `_scratch_review/lh1/` (one build copy, `game-a`).
- **Read and call:** everything named above. `src/kit/letter-blocks.ts` is shared with the play and nobody's today: if it needs a line,
  change it in your copy and give the supervisor the line.
- **Others':** `play.ts`, `first-words-play.ts` (QM1, then SP1); `letter-creature.ts`, `first-words-dream-words.ts`, `first-words-lexicon.ts` (WK1); `made-things.ts` (AS1);
  `trap-place.ts` (TS4, then AF1); the split's parts (SY1 `play-making.ts`, PB1 `play-problems.ts`, RD1 `play-rides.ts`): you call them; `way-out.ts` (PB1); `pieces-place.ts` (TS4, PL1), `src/city/joins/` (JN1); `main.ts` (one package at a time, on the supervisor's word) and the lens files (CM2); `hands.ts` (HN1); `leap-ask.ts` (JG1); `play-ctx.ts` (SP1, then QM1);
  `quiet-signs.ts`, `air-letters.ts` (SB3); `sfx.ts` (FS1); the voice files (VZ1); `src/zip/` (ZM1, then ZP1).

## Decided already, and not yours to decide

- The supervisor: the switch; these three pairs; she moves blocks and Zip does not; the level never needs it.
- The supervisor's suggestion for this slice: only the words in your table become things. If any word could be read, letters typed out of order
  ("lebl") would give her the bell, or any other word, for nothing. Say in your report what you think it should become.
- "It is not meant to be a mechanic" (Desmic, 20 December, of the story's inner side; `docs/DIRECTING.md`). Only the play pairs do
  anything. The note's story pairs are pictures for the film and are not built here.
- English only: a known limit; build nothing for it.
- Lines with words of self-harm keep today's behaviour: nothing is made, Zip stays silent.
- Desmic's: whether this goes into the game at all, and whether SILENT is what the Warden leaves.
- Yours: the weight, the snap, the sound, how high a block rides, what a row that spells nothing does, how the canoe arrives.

## What to show

- From the page, without a game window: one sheet at 844x390 and one at 1920x1080, each a strip of one move (at rest, lifted, the gap opening, set down, read), with the
  finger or pointer drawn in; a printed table of the finger's place against the held block's in each drawn frame; the launcher's path.
- From the game, one full look run at each size, muted: each pair from fallen to made, the ghost far and near, a row left alone, and a look
  drag beside the row. Whether the look, the stick and the wheel still get their own presses can be checked on the logic lane (`VL_CHIP=intel`).
- Say plainly what nobody has felt, heard or timed: a real thumb on a real phone, the sound, true speed, and whether a new player finds that
  blocks can be lifted.

If something in this brief cannot be done as written, stop and report instead of working around it.
