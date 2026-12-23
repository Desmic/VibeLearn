# Task MW1: made by a word, one mark and real weight

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read docs/briefs/SWARM-20261223.md first, then `WAVE3-20261223.md`
beside it (where that page and this brief differ, this brief is newer). Notes: `TASK-MW1-NOTES.md`. Paths are relative to `experiments/bellweather-arcade`; line numbers
are of the evening of 23 December, so go by the names.

## Why

Desmic, 23 December (`docs/DECISIONS-20261210.md`): "also we need to lock in for AAA level graphics, world, feel, art design and
gameplay first, little details we can add later". 12 December (`docs/START-HERE.md`, section 3): the game "should feel magical like being
dreamed out using words". Making is the main thing the player does.

Two gaps on the board of 23 December (`docs/reviews/AAA-BAR-20261223.md`; the full pages are `critic-art.md`, `refute-art.md`,
`critic-feel.md` and `refute-feel.md` in `_scratch_review/sup/aaa/`, at the repo's root):

- **Art design 3, what he makes has no look of its own.** A painted kite, a usual fantasy dragon, a gold star like a sticker, an orange letter
  with cartoon eyes: you could not tell that one maker made them all.
- **Feel 5 in the critic's page, making has no weight.** A feather and a house arrive with the same timing and the same sparks.

## What the player gets, most felt first

1. **A thing arrives as what it is.** A feather is there almost before the word is over, and drifts. A dragon gathers, then its weight is in the
   air. A house takes its time, and the ground knows when it is down. With the sound off you could tell which was which.
2. **You know his work anywhere.** Across the court, on a phone, among the town's own birds and kites, one thing says a word made this. It is
   as true of a dragon as of a duck or a word on legs, and beautiful enough to look for.
3. **A letter animal is made too, not just switched on.** Today only painted things are drawn into being by light; letters simply
   grow. Most words are letters, so most makings gain from this.
4. **The place answers.** Dust or petals move at a landing, light things near it stir, somebody close leans away from the big one.
   The ground and the light things can be tried in your copy now; the people wait for CT1.

## What exists to build on

**The drawing by light, `src/kit/compile.ts`.** `compileObject` (109) draws a thing by one value from 0 to 1: a lattice of light climbs it, its
surfaces fill in behind a bright edge, the word's letters run along it, its own paint comes through. `compileWrap` wraps one material.
`onStage` reports the four `COMPILE_STAGES`. It is a good base: give it length and force, not a replacement.

- Its length is fixed: 1.6 s on every tier, `ERA_COMPILE` in `src/worlds/first-words-era.ts:19`. `src/dream/dream.ts:491` hands that same look to everything the play makes.
- At the end it gives every mesh its own material back, so a lasting mark has to live in the thing itself.
- `src/kit/made-things.ts:193` lets a thing set its own seconds through `userData.compile`; the play's path does not read it. If `compileObject` read a thing's own wishes from
  `userData`, `dream.ts` might need no change. Use a key of your own for that: `userData.compile` is already set on some things (`made-things.ts:110`), and reading it would change today's timing.
- On letters its lattice has little to draw (each is a flat plate). A stroke of light writing the letter may suit them better.

**The arrival in the play, `src/city/play.ts` (read only).**

- `member` (303) grows everything in .55 s; the tick (1662) uses one curve for all. `made` (596) plays one sound by material and throws the same 22 sparks.
- `makePainted` (343) calls `o.buildThing`, then `twin`, then `o.compile`. `makeCreature` (315) never calls `o.compile`.
- `t.props.weight`, 0 to 1, comes from `kinds.propsOf`: how a word behaves in the wind, not how heavy the thing looks. Worked out by hand from the tables, a house is about .8, a duck .45, a kite
  under .1 and **a dragon about .25, lighter than the duck**, because whatever flies is made light. So weight alone would let a dragon arrive like a bird: let its real size count, and print both numbers in your table.
- Size is in `m.s` (`r`, `lo`, `hi`), before the member's own scale (`m.base`); "tiny" and "bigger" change what the player sees.
- "Feather" has no painted look of its own in the play today, so there it comes as letters (`first-words-joins.ts` has a feather for a joined thing).
- `onLand` (101) thuds only above 3 m/s and weight .6. A single painted thing drops .3 m, which gives about 2.4 m/s. So by the code a new house never thuds.
- The fall and the wind by weight are in `src/kit/thing-world.ts`.

**A mark that exists and does not read.** AS1's models carry Zip's own small lights (`motes` in `authoring/props/made/made_kit.py`), which the
check could not see at play distance. The look sheet (`docs/skills/bellweather-look.md:73`) asks every made thing for a teal "said seam", 3 mm wide. Five metres
from the lens that is about a quarter of a pixel at 844x390. The town's edges, bells and new door have seams of light too, so a plain teal line may say "Bellweather" and not "his".

**The five things.**

- Kite, dragon, star: `public/props/made/*.glb`, listed in `MADE_LOOKS` (`src/worlds/first-words-made.ts`), painted in vertex colours.
- Duck: code-made, `duck` in `DREAM_LOOKS` (`src/worlds/first-words-dream-words.ts:349`), built by `buildParts` in `made-things.ts`.
- Letter animal: `letterCreature` (`src/kit/letter-creature.ts`), and SY1's `wordBody` (`src/kit/word-body.ts`), which gives back the same shape. Try the mark on SY1's: it is what players will meet.

**To borrow:** `buildGroundRipple` in `src/kit/ground-ripple.ts` (HA1's paving ripple); `hitStop` in `src/kit/hitstop.ts`, unused by the play; `sparks` in `src/kit/holo.ts`.

**Worth knowing before you choose how the mark is drawn:**

- `recolour` leaves a material or mesh with `userData.keep` in its own colour; that is how a mark built into a model could survive "red kite".
- `recolour` in `dream.ts` (253) and `whitenObj` in `play.ts` (1139) clone materials, and a clone loses a shader hook. Put the mark on after the colouring, and look at a red
  kite and at a thing turned white by the loss. Whether the mark goes out then is a picture worth directing.
- `twin` readies a thing's shaders before they are needed (QM1-R1: the first making once froze for a second). A mark put on before `twin` is readied with it.
- `measure` sizes a thing for its place in the picture, so extra geometry can move it.
- The dragon is 66 draws and "twelve dragons" is a thing people say: a mark inside the material costs less than one more mesh a part.

## What starts now and what waits

**Now, in this order:**

1. **The mark, on a small page of its own.** Show two or three ideas on all five things, small as at play distance and close, by day and against the turquoise water, then choose
   and say why. The board's first idea is a seam of light; you may find a better one. The page needs no game window: `tools/probes/ls1-mouths.mjs` serves and photographs a page
   headless, `sy1-said.mjs` bundles game modules.
2. **The arrival, on the same page.** One function takes size and weight and gives the length, the force and the beats; the five things and a house and a feather use it. Print it as a table.
3. **Both in your build copy.** `mw1-wire.py` puts exact marked lines into the copy only (pattern: `as1-build.sh`, `as1-wire.py`).

`src/kit/made-look.ts` holds the mark and the arrival, with small named entries, for example `dressMade(obj, ...)` and `arrivalOf(size, weight)`. `src/kit/compile.ts` has no unlanded marks and is yours for this part: add to it as
options whose absence gives exactly today's drawing, so the checkout's game stays as it is. `dream.ts` and `made-things.ts` import it, so a half-made edit stops everybody's type check: work on it in your copy
and put it into the checkout in one finished piece.

Then stop and report (`WAVE3-20261223.md`, section 5: the whole report in `_scratch_review/mw1/report-1.txt`).

**Waits:**

- **The line in the play's core:** the split (SP1), then QM1. Aim for one line. `member`, `makePainted`, `makeCreature` and `made` move to `src/city/play-making.ts`, whose first owner is SY1; write the exact
  lines with their places, and the supervisor says who puts them in.
- Any line in `dream.ts`: QM2.
- The mark in the models, if it is better there than in code: AS1.
- The lens holding still until the thing has arrived: CM2. Give it the arrival's length; its first-making shot turns at 3 s and ends at 5.8 s (`MAKING` in `play.ts`).
- The people who lean away: CT1. Zip's own effort for a house and for a feather: note it for ZP1.
- TQ1 has asked for `compile.ts` later (twelve dragons traced in one frame, AS1-R4). Note what you changed.

## Files

- **Yours, new:** `src/kit/made-look.ts`; `src/worlds/first-words-made-look.ts` (colours, lengths and forces as data; the kit names no game content); `tools/probes/mw1-*`; `quality/mw1/`; `TASK-MW1-NOTES.md`; `_scratch_review/mw1/` at the
  repo's root (one build copy, `game-a`).
- **Yours, existing:** `src/kit/compile.ts`, as above.
- **Read and call, others' to edit:** `play.ts`, `first-words-play.ts` (QM1, then SP1); `dream.ts` (QM2); `made-things.ts`, `first-words-made.ts`, `authoring/props/made/`, `public/props/made/` (AS1); `letter-creature.ts`,
  `first-words-dream-words.ts` (WK1); `word-body.ts` (SY1); `small-sounds.ts`, `living-sounds.ts` (SD1); `sfx.ts` (FS1); `ground-ripple.ts` (HA1); `thing-world.ts` (RD1); the lens files (CM2); `src/zip/` (ZM1). `first-words-era.ts`, `hitstop.ts` and `holo.ts` are shared: write down any line you need there.

## Decided already, and not yours to decide

- The supervisor: one mark for models, code-made things and letter animals alike; these five things first; arrival follows size and weight.
- Desmic, 23 December: "Boat: rework". The new boat is AS1's, and the first new shape to wear your mark. AS1 has been asked to do the boat before everything else, so its shape may be
  there before your mark is chosen; then the mark goes on afterwards. AS1 may also rebuild other models while you work: note which files your sheet was made from.
- Yours: what the mark is, how strong, how it moves, and every timing. A suggestion: he can walk and speak again while a big thing is still arriving, so weight never becomes waiting.
- Desmic's: whether loved things keep their colour after the loss (he left it for later). Build nothing that settles it.

## Shared with other packages

- **AS1, made things worth making.** AS1's brief suggests that what Zip makes "could have a look of its own that is his". MW1 chooses that mark. AS1 then builds to it, the boat first. Give AS1 one page: the mark, where it sits on a shape, what a model needs for it.
- **SY1, "what follows him can be read, and is somebody".** SY1's readable bodies wear the same mark; it must leave the word easy to read. A word that only stands there (a grave, an illness, a faith) is "pale and still" in SY1's brief, so the mark there should be
  quiet or absent.
- **SD1, the sound of a thing being made.** SD1's `madeSound(material)` in `src/city/living-sounds.ts` takes the place of `sfx.made`: it gathers first (about .2 s), then arrives, larger and lower with size. It works size out from `props.tall` and `props.weight`, so a dragon's low weight reaches the sound as well. Picture and sound need
  the same number and the same instant of arrival: write down the line that would let SD1 take both from `arrivalOf`. They are wired together.

## What to show

- One sheet of the two or three marks on the five things, and one of the chosen mark at play distance at both sizes, beside AS1's `quality/as1/before-after-844.jpg`.
- A strip for each of feather, duck, dragon and house, on one time scale, today's arrival above yours; and the printed table.
- One full look run at 844x390 and one at 1920x1080, muted, on the RTX, from your copy, with `zip=v5`: the five things standing together, each arriving, a house, a red kite, the loss. What the game does can be checked first on the logic lane (`VL_CHIP=intel`).
- `npx tsc --noEmit` clean, and the copy built.
- Say plainly what was not seen or heard: true speed, the sound with the picture, the cost of many at once, a real phone, and that the player's own build has none of it until the wiring lands.

### With this batch

Each point stands in the same words in the briefs it names.

- **When a made thing has arrived.** MW1 makes `arrivalOf(size, weight)` in `src/kit/made-look.ts`, which gives how long a thing takes to arrive: a big one will take longer than today's. DU1's round judges a thing by its card from the moment it is made,
  and takes how long it needs to arrive as a number from outside, so that a heavy answer is not beaten by its own arrival.

If something in this brief cannot be done as written, stop and report instead of working around it.
