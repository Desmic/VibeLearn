# Task IM1: the idle morning. Notes

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-IM1.md`; the wave page wins over it.

**Order changed at about 18:55** (Desmic: "little details we can add later"; the supervisor's message): the writing in full now, then the
data and the code, type-checked once. No build copy and no game window until the supervisor says so.

## Second round, 24 December: the review's rows (`qa/reviews/review-IM1-1.md`), after landing in 24140b5

Landed, still **not switched on**. Nothing has been seen, heard or run in the game; the mends below are checked by types and by the table only.

| Row | What | Sorted | What was done |
| --- | --- | --- | --- |
| R1 | the pick was not in the data | mended | `IDLE_PICK` in the data: twelve ids. The game, the ten-minute table and `VOICE_LINES` use only those. What is not picked cannot come, not by the probe's `start(id)` either |
| R2 | people looked for their way from the wrong place | mended | the start is copied before the spot is worked out, and `frame()` writes no shared vector any more |
| R3 | a jump on the spot and looking round did not count | mended in my file, one part on purpose otherwise | `__vlLeap.up` stirs and ends a turn. Looking round (a drag over 8 px, the wheel) starts a new minute, but does **not** end a turn that is on: he may be turning to see who has walked up |
| R4 | a tick before `play` ended it for good | mended | before `play` it waits; only after `play` has been does another phase stop it |
| R5 | `asleep`, `easy`, `loaf`, `breath` were in too | mended | with R1; `ten-minutes.txt` and `turns.md` made again |
| R6 | arrival asked before they are sent | mended | `kit/idle-turns.ts`: not in the tick that sends them |
| R7 | "BP1's notes have no heading For IM1" | mended | corrected below |
| WL2-R1 | the animal keeps sitting when sent home in the middle of a visit | not mine (WL2) | it touches `asleep` only, which is not in |

None disagreed with. **MI1:** `morning-clock.ts` still does not count a jump on the spot or looking round as stirring. My turns no longer depend on it; whatever else reads `facts.idle` does.

**In (12):** `stopped`, `eleven`, `boo`, `nine`, `gate`, `twelve`, `roses`, `up`, `after-you`, `left-at-him`, `arms`, `can`. The ids are my reading of "the ones that need nothing new" (no `waits`, no `needs`), the same as the second reader's; no page names them.

**Against Desmic's words (23 Dec).** Nothing of mine calls the Warden, takes Mira, types, or makes a thing that counts as the player's. Nothing begins under 60 s. By the table a player who touches nothing meets the first turn at 2:49, not at 1:00: Mira's own scene has the picture until 2:35.

**Funniest three:** `boo` (he is frightened on request), `gate` with its tail `roses`, `eleven` with its end `twelve`. **The three I would cut:** `breath` (it explains what Zip is), `helping` ("He's not doing anything." is the nearest to a wink at the player), `nap` (the first sleep). All three are out already. Of the twelve the weakest is `arms`.

**One joke changed.** `left-at-him` had "What if he moves?" / "…Then it's right.": said over a player who is standing still, that is a wink at him. Now "And coming back?" / "…Right at him." To watch for the same: `stopped` ("Oh. I've stopped.") and `eleven`'s "He moved first!". I kept both, because they are Zip's and the rider's own affair.

**The loaf** (`public/props/life/loaf.glb`) is in git since 9d600eb. `loaf` is not in, so nothing fetches it now; with `loaf` written into `IDLE_PICK` it is fetched.

## Done

- `src/worlds/first-words-idle-morning.ts`: 23 turns as data; the minute is `IDLE_TIMES.nothingFor` (60).
- `src/kit/idle-turns.ts` (new, not named in the brief): the time and the order of the turns, with no game content, so that the table and the game run the same code.
- `tools/im1-table.mjs`: makes `quality/im1/turns.md` (every turn on one page) and `quality/im1/ten-minutes.txt`.
- `src/city/idle-morning.ts`: `buildIdleMorning(o)` with `tick`, `stop`, `state`, `start(id)`, `playing`. Nothing builds it yet.

## Not done, waiting for the supervisor's word

`tools/probes/im1-build.sh`, `im1-wire.py`, `im1-logic.mjs`, `im1-look.mjs`; the logic run; the looks. Nothing has been seen or heard.

## Choices of mine

- **When.** A turn needs his minute of nothing and her last line hanging for 14 s. Before that line her own scene has the picture, so a player who touches nothing meets the first turn at about 2:49. After he has stirred, a new minute.
- **Once each.** A cut turn comes once more, unless it ended with a line of its own ("It WORKS!"). After the last it stays quiet.
- **Zip never steps.** `boo` plays `StartleJump` on the spot; whether that clip moves his body enough to reset `idle` (.4 m/s) has to be checked first. If it does, the turn would cut itself: then `HitChest` or a new clip.
- "I don't have to breathe" and "I went somewhere" (his first sleep) say something about what Zip is. For Desmic to accept or drop.
- Zip and the town never mention the player, and no line names typing, words or what to do.

## To look at first when there is a window

1. By a sum, the lens of her last line sees no ground nearer than about 4 m. The animal at his feet would be out of the picture: `asleep` is written so that his lowered head tells it. A lens that sinks a little during that turn would be better (MI1's).
2. The lens stands on the open side of him, so whoever is "beside" him stands on the far side. Whether that hides them behind him is not known.
3. The loaf on his head: his locks are spiky; the height is `ZIP_FORM.headTop - .03`, a guess.
4. The loaf appears in the baker's hands when she arrives, not while she walks (as the town gives things).
5. People walk by `findPath`; the channel and Mira's own place on the way are not checked.
6. Bubbles against Mira's line at 844x390.

## For the owners of `town-life.ts` (CT1) and `mira-welcome.ts` (MI1). Remade 24 Dec against today's files

The exact lines are applied to **copies** of the two files by `_scratch_review/im1/hooks.py` (lists `T` and `M`; it stops if a place is not found once):
`_scratch_review/im1/hooks/src/city/town-life-im1.ts` and `mira-welcome-im1.ts`. The checkout's two files are untouched.

- **Town:** `idle` on its api: `can, send, there, say, home, give, eyes, looks`. The walk is now the town's own `way` (and `trail` home), so it is shorter than what stood here before.
- **Mira:** `idle` on her api: `act(...)`, `end()`. Only while her last line hangs whole and she is not walking; it ends by itself when the line comes down.
- A lens that sinks a little while the animal is at his feet would help `asleep`; not needed.

## For the core. These go on top of MI1's and CT1's joined text (JB1), not on the checkout

The checkout's `src/run/morning.ts` has no clock, no `welcome` and no `town` yet, so there is no place for these lines today and I made no wire script. In the joined build:

- after `welcome` and `town` are built: `const idle = buildIdleMorning({ scene: o.scene, camera: o.camera, zip: o.zip, walkable: o.walkable, mira: o.mira, town: town?.idle ?? null, lend: welcome?.idle ?? null, animal });   // (task IM1)`
- after the clock's tick, before the town's: `idle.tick(dt);   // (task IM1)`
- in `come()` (`run/warden.ts`), before `town?.stop()`: `idle.stop();   // (task IM1)`
- in the town's tick: `ask: page !== 'loose' && !idle.playing`

`lily` (MF2's `glassLily`, private in `src/court-scene.ts` when last read) can be left out: its three turns are then skipped.

## BP1-D8, answered (24 Dec; under "For IM1" in `TASK-BP1-NOTES.md`). A player who does nothing: 168 s in which nobody speaks

Measured by BP1 on b-fa16dd742fbd: 0 to 80 s, then 168 s until the Warden at 250 s.

- **The second half is taken, on paper.** On MI1's clock an idle player is never called by the Warden, so the wait has no end of its own; the turns fill it. By the table (sums, the twelve only): the first turn 14 s after her last line hangs; then the longest time from one turn's line to the next is 83 s (after `twelve`, on purpose), and 75 s before it.
- **Not mine: the first 80 s.** The minute has to pass first. That stretch is MI1's (Mira sets out at about 0:45) and the town's own asking (CT1).
- **What stays:** after the twelfth turn it is quiet for good.
- **Open** until BP1's `--session idle` is run on a joined build that has MI1, CT1 and IM1.

## For others

- **WL2:** `src/city/ground-animal.ts` is here and fits (`visit`, `home`, `at`). By its own habit it also comes to a Zip who stands still (`trust`), so it may sit by him before `asleep`; to look at.
- **MF2** (`src/court-scene.ts`): `glassLily()` exported, for the row of flowers.
- **ZP1:** `hold('idle')` is called with `?.` while a turn uses his body.
- **ZM1:** `IdleLight`, `IdleShelf`, `IdleBreath`, `IdleNod`, `IdleDrop`; lengths and what is seen are at the end of `quality/im1/turns.md`.
- **VO1:** `VOICE_LINES` in the data file. Wait for the pick.
- **JG1:** a jump or a glide is stirring: the turn lets go. A jump on the spot must count too, though it does not move him over the ground.

## Type check

TSCRESULT

## Shots for the joined run (JB1): a player who stands still for three minutes in the morning

None queued by me. `zip=v5`, landscape, 844x390 and 1920x1080, sound recorded, from the film's hand-over; no key, no touch, no mouse on the page (a drag now counts). **Three minutes shows only the first turn. 5:10 shows three of them, and is what I ask for if the walk can be longer.** Times are sums: go by `__vlIdle.state.playing`, not by the clock.

| About | Take | Look for |
| --- | --- | --- |
| 0:30 | a still | nothing of mine: `state.log` is empty; the town goes on by itself |
| 1:05 | a still | still nothing of mine, though the minute is over: her scene has the picture |
| 2:35 to 2:49 | a still | her last line hangs whole and can be read; nobody walks in on it |
| 2:49 to 3:01 | film | `stopped`: his head goes down to his hands and feet; "Oh. I've stopped." and "…Nothing's fallen off." clear of Mira's line |
| 3:35 to 3:56 | film | `eleven`: the rider comes round things, not through them (R2); he can be seen beside Zip, not hidden behind him; both arms go off |
| 4:34 to 5:04 | film | `boo`: the child in front of him; his jump. If the turn stops at the jump, his own clip has reset the clock: `state.log` then says "let go" |
| at the end | `__vlIdle.state` and `__vlRun.phase` | phase still `play`, Mira there, no Warden, nothing made |

Then, on the same page, each from standing still: (a) drag the view round in the middle of a turn: it goes on; (b) jump on the spot in the middle of a turn: they let go; (c) `__vlIdle.start('gate')`, `('twelve')`, `('up')`: one still each, for how many people the picture holds. After `start(id)` the player's stirring does not cut the turn until `__vlIdle.stirs()`.
