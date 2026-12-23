# TASK MW1: made by a word, one mark and real weight

Model: Claude Opus 5.6 (`claude-opus-5-6`). Started 23 December 2026, evening. Brief: `docs/briefs/task-MW1.md`. Where it stands now: the last section.

## Chosen by the supervisor, 23 December
- **The mark is the stroke** (idea B): the brush stroke his speech is painted on. Under a thing that stands as its own word it is an underline and never crosses a letter.
- **The arrival is idea C in motion:** it comes as light and turns into paint from one end to the other; the stroke is the last lick. **The loss is the same backwards**, the stroke last to go.
- Idea A (the seam) is out: it struck the word through. The sheet of the three: `quality/mw1/ideas.jpg`.

## What was made
- `src/kit/made-look.ts`: `dressMade`, `dressLetters` (the mark), `arrivalOf(size, weight, air)`, `makeMade` (one thing, coming, resting, leaving), `landingRings` (dust on the ground). No mesh and no draw call for the mark.
- `src/worlds/first-words-made-look.ts`: colours, widths, how it rests, where the stroke runs on shapes that need their own line, how each material lands.
- `tools/probes/mw1-compile.py`: three options for `src/kit/compile.ts`: `paint: false` (only the lattice, the surfaces are mine), `along` (which way it runs), `secs`. Without them the drawing is as it was.
- `tools/probes/mw1-split-wire.py <copy>/src [--check]`: the lines in other people's files, into a build copy only, before and after the split. `mw1-build.sh` builds the copy, `mw1-look.mjs` looks at it in the game, `mw1-mark.mjs <folder> [arrival,mark,leave,table,cost]` draws the sheets headless.
- `?mark=0` in a wired copy: as before this task.

## The arrival by size and weight (seconds; printed by `mw1-mark.mjs <folder> table`)
`size` is the greatest length in metres, `weight` is `t.props.weight`. Force = sqrt(weight) x (size / 5) ^ .6. So a dragon (light but long) has twice the force of a duck.

```
thing      size  weight  air  force  light  paint done  stroke     lands  drifts  length
feather    2.81  0.06    yes  0.17   0.20   0.52        0.46-0.73  1.76   1.28    0.73
kite       2.22  0.08    yes  0.17   0.20   0.52        0.46-0.73  1.59   1.11    0.73
star       1.22  0.30    yes  0.24   0.22   0.58        0.52-0.80  0.71   -       0.80
duck       0.80  0.45    no   0.22   0.22   0.57        0.51-0.79  0.72   -       0.79
dragon     4.31  0.25    yes  0.46   0.30   0.79        0.73-1.07  0.99   -       1.07
elephant   3.36  0.90    no   0.75   0.41   1.06        1.00-1.42  1.29   -       1.42
house      3.90  0.80    no   0.77   0.42   1.08        1.02-1.44  1.31   -       1.44
sheep      1.86  0.40    no   0.35   0.27   0.69        0.63-0.94  0.86   -       0.94
boat       4.15  0.60    no   0.69   0.39   1.01        0.95-1.35  1.23   -       1.35
cat        0.74  0.35    no   0.19   0.21   0.54        0.48-0.75  0.69   -       0.75
tower      4.10  0.90    no   0.84   0.44   1.15        1.09-1.53  1.39   -       1.53
bell       1.75  0.60    no   0.41   0.29   0.75        0.69-1.02  0.93   -       1.02
```
The longest possible is 1.72 s (full force); today's is 1.6 s for everything painted. `length` leaves a drift out: a feather is all there at .73 and is still coming down until 1.76.

## For each owner
**AS1 (models).** The mark is drawn in code, in the model's own paint; nothing is built into a model. What a model needs:
1. One plain run of surface along its longest side, seen from the side, about a seventh of its length high, with no ribs or planks crossing it (the boat's plain side is right).
2. Its small lights and eyes with `userData.keep` and an emissive colour, or additive: those are left out.
3. Its colours on before it is dressed (a recolour afterwards clones the paint and loses the mark).
4. If the default line (sloping up along the longest side, bowed) falls badly: one row in `MADE_MARK_PLACES`, in halves of its length from the middle: `at` height, `slope`, `bow`, `from`/`to`, `flick`, `wide`. Dragon, star, kite, duck, sheep and boat have one.

**SY1 (`play-making.ts`, `word-body.ts`).** `word-body.ts` needs nothing: a word's letters are taken as laid. The lines for `play-making.ts` are those the wire puts in; run it with `--check` on a copy to see the places by line number. Order in a making: `member` / `settleAt`, then `arrive(mm, t, word)`, which takes the place of `twin(b.body)` and `o.compile(b.body, word)`.

**SD1.** In `made()`, in the place of `sfx.made(materialOf(t.word, t.kind));`:
```ts
const a = t.members[0]?.made?.arrival; if (!isGraveWord(t.word)) madeSound(materialOf(t.word, t.kind), a && { lands: a.land, force: a.force, length: a.length });   // (task SD1, MW1)
```
`made()` runs in the same call as `arrive`, so its zero is the arrival's zero. No second thud: `arrive` sets the body down at once (`body.landed = true`, no speed), so the play's `onLand` (over 3 m/s) stays silent; the `sfx.thud()` that stood in `landed()` is gone since 24 December.

**The loss (QM1 / whoever holds `play-loss.ts`).** In `lose()`, for `later(.6 + Math.random() * 1.5, () => unmake(t, true));`:
```ts
later(.3 + Math.random() * 1.2, () => { const ms = t.members.filter(m => m.made); if (!ms.length) unmake(t, true); else ms.forEach((m, i) => m.made!.leave(1.2, i ? undefined : () => unmake(t, true))); });   // (task MW1)
```
The newest thing, which the loss freezes, is untouched: whether loved things keep their colour is Desmic's.

**JN1 (`play-rows.ts` after the split).** In the host's `compile`: `for (const t of things) for (const m of t.members) if (m.inner.children[0] === obj && arrive(m, t, w)) return;` before `o.compile(obj, w)`. One stroke for the whole joined thing. `b.creature` joins do not pass there yet: call `arrive(m, t, J.called)` for them.

**QM1 (`play.ts`).** One line in the tick before the frozen ones are drawn: `tickMade(dt);`, and the options in the type of `compile`. **QM2 (`dream.ts`):** `compile: (obj, word, how) => { const c = compileObject(obj, compileLook, { word, ...how }); …` (the rest of the line as it stands since MI1's change).

**CM2.** `t.members[0].made.arrival.length` (never over 1.72 s). The first-making shot turns at 3 s, so every arrival is over well before; a drift can run to 2.1 s.

**DU1.** How long an answer needs: `Math.max(a.length, a.land)`; judge it from there, or start the clock there.

**ZP1.** `arrival.force`: under .2 a flick of the hand and he watches it float (feather, kite); over .7 he leans in while the paint runs (`paint[0]` to `paint[1]`) and gives at the knees at `land`.

**CT1.** The moment and strength for people who lean away: `landed(m, a, …)`, `a.force` over .5, within `m.s.r * m.base + 3` metres.

**TQ1.** `compile.ts`: only the three options above. With `paint: false` it no longer swaps the surfaces' materials, so a marked thing costs its lattice lines and nothing else there. The mark's `discard` stays in the shader while the thing rests (the test is skipped, but early depth rejection may be lost): to be timed.

## Known limits
- The flick is drawn (the dry end curls and has a shade under it); no geometry leaves the surface.
- Petals do not move; only dust rings and light things beside it.
- Grave words: no mark, no light, no landing, no sound, no sparks. Their arrival stays the old growing one, which is SY1's or the supervisor's to still.

## Where it stands (23 December, 23:20)
- Drawn headless and looked at: `quality/mw1/arrival.jpg`, `mark.jpg`, `leave.jpg`. Copy (wired, unsplit play, JN1's joins in it) and checkout: `tsc` exit 0. `compile.ts`'s three options are in the checkout. Build `b-706383ed8eab` in `_scratch_review/mw1/game-a`.
- **Waiting:** `tools/probes/mw1-run.sh` holds one look ticket (63rd in line at 23:20). It runs 844x390, then 1920x1080 only if the first ended well and the page threw nothing. Log: `_scratch_review/mw1/run.log`, last words "MW1 RUNS ENDED". Pictures: `_scratch_review/mw1/look-844/{a,b,c}`, `look-1920/{a,b}`. Do not rebuild `game-a` before that line.
- **Then:** look at every strip and still (feather, duck, dragon, house, loss; kite, star, elephant, red kite, sheep, a grave word; part c is `?mark=0`), tune, copy the best to `quality/mw1/`, time twelve dragons with and without the mark in a timing hold.
- Lesson: never edit a shell script while it runs (bash reads it as it goes; it cost one type check).

## For JB1
**mw1-split-wire remade at 00:32 on 24 December, passes --check** on a fresh copy of the checkout's src (all 18 places):
`cp -r src <copy>/ ; PYTHONUTF8=1 python tools/probes/mw1-split-wire.py <copy>/src --check` (without `--check` it writes; the copy has to be under `_scratch_review`)
- 00:47: JB1's order from `tq1` to `mw1-split` goes in whole on today's src, and that copy's types are clean (`tsc` 0), as are the checkout's. The steps after mine (fg1, jg1, hn1, zm1, in1) were not tried. Log: `_scratch_review/mw1/check2.log`.
- **Take the checkout's src afresh.** `src/kit/made-look.ts` and `src/worlds/first-words-made-look.ts` there are the newest and export `Made`, `landingRings`, `makeMade`, `Arrival`, `MADE_LANDINGS`, `MADE_MARK`. The copies in `_scratch_review/jb1/chain` and `split-try` hold my step one, which has none of them.
- Sound: one `madeSound(material, { lands, force, length })` (SD1's line); no `sfx.made` and no `sfx.thud()` of mine any more. Its `stop()` is kept as `made.hush` and called when a thing is lost or held before it has landed.
- **In the chain use `mw1-split`, not `mw1-glue`.** What the glue changed (SY1's `as` in `makeCreature`, the bracket after the making sound, MI1's `drawing`) the script now does by itself, so the glue's own search will not find its text and will stop.
- After `jb1-mi1-ct1`, `jn1-split` and `sy1-glue`. If the first two are missing it still goes in and says "not there" for their lines.
- New, with MI1: `stopHalf` looked for `m.grow`, which my arrival clears, so nothing of his would have been stopped half made as the Warden comes. The script now asks `m.made.coming` there and calls `m.made.hold('#e6ebf2')`: part of it stands, pale and unpainted. Types only; not yet seen. MI1 should look at that picture.
- Words that only stand there (`t.natures` has `still`, letters) get no mark and no arrival, as grave words: the same test QM1 uses for the sound.
- To check again: `bash tools/probes/mw1-check.sh` (text and types, no build).

## 24 December, just after midnight: the split
- `mw1-split-wire.py` is now right for today's checkout. Before this it said "not there" for one line and went on: warming the first kite, dragon, star and house had moved to `src/city/play.ts` (it is QM1's). Without it the first making builds its marked paint on the spot. The place is now required, and `play.ts` gets its import.
- Order: `jn1-wire-split.py` first, then `mw1-split-wire.py` (else the joined thing's line has nowhere to go, and it says so).
- For `play.ts` that makes four of my places: the import, the type of `compile`, the first kinds, the tick.
- The twelve-dragon timing waits for the supervisor's word. JB1 applies the script in the joined build; at landing QM1 (play files) and QM2 (`dream.ts`).
- In the game stills say plainly at 844x390 on which things the stroke can still be seen and on which it is lost.

## From SD1, 24 December (task SD1): the sound of an arrival. Unheard, not rendered, not run
- Your line works as you wrote it. In `made()`, in the place of `sfx.made(...)`, with `import { madeSound } from './living-sounds';   // (task SD1, MW1)`:
  `const a = t.members[0]?.made?.arrival; if (!isGraveWord(t.word)) madeSound(materialOf(t.word, t.kind), a && { lands: a.land, force: a.force, length: a.length });   // (task SD1, MW1)`
- With it goes your marked `sfx.thud()` in `landed()` (`if (f > .5) sfx.thud();`): take it out, or a house lands twice. It is still in `mw1-split-wire.py` line 49, and line 63 still writes `sfx.made`.
- What it does: the gathering lasts until `lands`, and there the thing's own sound and its weight begin. What drifts (feather, kite: `lands` well after `length`) opens when its paint is done and only touches softly at `lands`.
  Bigger `force`: lower, longer, a little louder. The phone's buzz comes at `lands`, by force.
- It returns `stop()`: call it if a thing is taken away before it has landed. Without the second argument the sound is as before.
- `lands` is counted from the call on the sound's own clock. If a slow frame makes your picture late, the sound does not wait for it; a run has to show how far apart they come.

## Shots for the joined run (JB1; both sizes)
Address: the level as `tools/probes/lib/player.mjs` opens it, with `film=0&zip=v5`. The steps are written out in `tools/probes/mw1-look.mjs`; its `prep` and `strip` copy frames from the game's canvas inside the page, since a screenshot is too slow for an arrival.
1. Say `feather`, `duck`, `dragon`, `house`, `kite`, `star`, `elephant`: a strip of each arrival (0 to 2.2 s), a still after. While the house comes he walks: he must not be held.
2. Say `red kite`, `sheep` (joined), `boat` (AS1's), `coffin` (a grave word: no light, mark, sound or sparks). A still of each.
3. 10 s later, all at rest: one still from afar, one from 1.6 m beside the duck.
4. Say `star`, then the loss: a strip of 0 to 3 s, a still after.
5. The Warden coming within half a second of a new `dragon` (MI1's scene): it stands half made and pale, and its sound stops.
To judge at 844x390: on which things the stroke can still be seen, and on which it is lost.
