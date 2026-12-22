# Code review CR2, 22 December 2026

Model: Claude Opus 5.6 (claude-opus-5-6)

Commits: `dfad764` (TS1), `b8025c6` (SW3), `be14860` (DX1), `a04530b` (PS1), `d8fe79e` (HT1). Read only: nothing was run except
`npx tsc --noEmit` on the working tree (it passes). Paths are under `experiments/bellweather-arcade/`. Line numbers are those of
`d8fe79e`; `src/city/play.ts`, `src/city/trap-place.ts` and `src/first-run.ts` are unchanged since.

"Traced" means followed through the code from cause to effect. None of it was watched in the running game.

## Faults, worst first

| id | file and line | what goes wrong, and when | how sure | smallest mend |
|---|---|---|---|---|
| CR2-01 | `src/city/play.ts:391` with `:455-457` and `:491` | **A streamer, lamp or bloom hanging in front of the lens no longer draws in when a word falls, and can hang across the letters.** After the loss, say a word he lacks with such a thing nearer the lens than he is. `gather()` leaves the thing out of the weighing and adds it to `folded`, trusting `tickFold` to shrink it. SW3 made placing take several frames, and `newest` is set only in `land()`. So `tickFold`, later in the same tick, finds no fresh word, sets the scale to 1 and deletes the thing from `folded`. Nothing adds it back when the word lands. It still works only when another word fell less than 5 s before. The depth picture may steer some words clear. | traced | Return the found things from `gather()` with the ask; add them to `folded` in `land()` where `newest` is set. |
| CR2-02 | `src/city/play.ts:959`, `:979-984` | **A right answer made inside the shell is lost when the shell opens.** Meet a word in the court (phase `words`), then make a light, a burning thing or three fliers within reach of the dark, shell still closed. `checkProblems` returns at once, and it runs only when a thing is made or acted on. After the shell opens only rings are asked again (`strikeOpen`), and only from letter-creature bells (`m.creature && t.kind === 'rings'`, `:1248`). The lamp stands beside the dark and nothing happens until another is made. Three fliers can open the shell and then not count for the dark. | traced | When the trap opens, call `checkProblems(t)` once for each thing not gone (phase `words`). |
| CR2-03 | `src/city/play.ts:431` → `:360` → `:469`; `src/main.ts:1358` (now 1360) | **A whole test snapshot is built every frame after the loss, only to read the view's yaw.** `tickPlacing` calls `tickOwnView` each frame outside phase `all`; its `heading()` calls `__arcade.snapshot()`, which runs `nearestRoute` (121 curve points, each a new vector) and builds a large object. It lasts the rest of the level. Cost not measured. | traced (the work); its ms not measured | Give `__arcade` a small `viewYaw()` and read that. |
| CR2-04 | `src/city/play.ts:336` | **The first making's shot can still end in a hard cut.** Make a second thing within 4.2 s of the first, standing still. `made()` sets `detail = null` without starting the back glide that `frameMaking` starts on its other endings. If no glide is running then (about 1.0-2.3 s or 3.1-4.2 s in), the lens jumps to the player's view. HT1 lengthened this window from 3.4 s to 4.2 s. | traced | Before `detail = null`: `if (detail?.thing) glide.start(MAKING.back, MAKING.over);` |
| CR2-05 | `src/city/trap-place.ts:188` | **A heavy thing brought to the thin place a second time gets no answer for two minutes.** `P.again` went from 12 s to 120 s and gates the thud as well as the line. | traced | Put 12 s back here: `bark` (`play.ts:84`) already keeps the same line from repeating within `PIECE_TRAP.again` while he is shut in. |
| CR2-06 | `src/city/play.ts:231` | **Tests only: stills and probes driven by `simulate()` show the wrong lens.** `simulate(n)` runs n steps and then the after-camera hook once. The glide and the crowd are capped at .1 s for that call, while the shot's clock moves the whole time. After `simulate(40)` a one-second glide has gone a tenth of its way. Live play is right. | traced | In `simulate`, run the hook after each step, or step it one frame at a time around a making. |
| CR2-07 | `src/hud-world.ts:222` | **Without `hud=world` the glide is never undone.** `lensBack()` is called only from `hudWorld.tick`, and `hudWorld` exists only with `hud=world`. Without it the game's camera eases from the glided pose, so the move drags. `play-local.cmd` always sets `hud=world`, so Desmic's link is unaffected. The file has changed since, in another worker's edit. | traced | Call `lensBack` from `step()` in `main.ts`, before `cameraUpdate`. |
| CR2-08 | commit `a04530b`, `src/first-run.ts:472-476`, `:503` | **For bisecting only: this commit does not build.** `const openV…` stands inside the `api` object literal, and the seal's lean line sits after `return leanV`. `d8fe79e` mended both. | traced by reading; that commit was not compiled | None. Skip `a04530b` when bisecting. |

## Questions (not shown to be faults)

1. **Materials disposed during warm-up** (`src/kit/gather-pieces.ts`, the warm job): does three's `compileAsync` always settle if a
   material is disposed between its polls? The 3 s fallback would release the wait, so the worst seen in the code is a late start.
2. **Teleport during a glide** (`src/kit/lens-glide.ts`): the next `back()` restores the lens pose from before the teleport, for
   one step. Does any set-back happen while a glide runs?
3. **The seal's number keys** (`src/city/inward-place.ts`, `onKey`): keys 1-4 read `ghosts`, which is still filled after `settle()`
   although the ring shows none. A key pressed between exchanges says a word that is not on offer. Is that meant? The file is
   being changed by another worker.
4. **Layout and timing numbers in city code**: `MAKING` and the crowd's pace (`play.ts`), `PRE` (`inward-place.ts`) and `INK`
   (`seal-place.ts`) are constants in code. They look like layout, not game rules. Should they be in `src/worlds/`?

## Already in hand

The lodge door's `reach: 4.2` never took effect in the committed `inward-place.ts` (`near()` starts from 2.6 m, a tap from 3.2 m).
State lists the door's reach as open, and the uncommitted edit adds `tapReach` and `keyReach`.

## Looked at and found sound

- The recorder with trace off: constant guards only, and `held()` works only when called. With trace on, its sound wrapper loses no `this` (`src/sfx.ts` uses none).
- Bells: the standing breeze is far below the re-arm limit, so a bell cannot fall silent for good.
- Letter blocks: opacity, scale and place are reset on reuse, and crumbling during the tick is safe.
- The seal: a lost duel can be started again, and its opening words refill what he can say.
- The lodge has no solid, but it stands outside the walkable ground.
- The trap's push, look and lens hold are let go when it opens.
- No game content was seen named in the kit files read.

## Read

- The `src/` and `index.html` diffs of all five commits, and the five task notes. A few very long DX1 lines were cut at 2,600 characters.
- Around them, in part: `play.ts`, `first-run.ts`, `opening-film.ts`, `main.ts` (loop, step, simulate, shot camera, snapshot), `painted-life.ts`, `say-line.ts`, `air-letters.ts`, `piece-wheel.ts`.
- Nearly whole (very long lines cut): `trap-place.ts`, `seal-place.ts`, `lens-glide.ts`, `letter-blocks.ts`, `seal-duel.ts`, `trace-wire.ts`; `inward-place.ts` from `buildInward` on.

## Not read

- The `tools/` files in these commits (probes, `trace.mjs`).
- The rest of `story.ts`, `main.ts`, `guide.ts`, `dream.ts` and `hud-world.ts` beyond the changed lines and their callers.
- Other workers' uncommitted edits, except the diffs of `inward-place.ts` and part of `inward-ring.ts`, looked at only to see what had moved.
- Nothing was built, played, timed or watched.
