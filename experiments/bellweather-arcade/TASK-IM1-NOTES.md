# Task IM1: the idle morning. Notes

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-IM1.md`; the wave page wins over it.

**Order changed at about 18:55** (Desmic: "little details we can add later"; the supervisor's message): the writing in full now, then the
data and the code, type-checked once. No build copy and no game window until the supervisor says so.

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

## BP1-D8, answered (24 Dec). A player who does nothing: 168 s in which nobody speaks

`TASK-BP1-NOTES.md` has no heading "For IM1"; D8 itself (section 1b) is what I read. It is about 0 to 80 s, and 82 s until the Warden.

- **Taken, for the second half.** On MI1's clock an idle player is never called by the Warden, so the wait has no end of its own; the turns fill it. By the table (sums, not a run): the first turn 14 s after her last line hangs, and inside the first ten minutes under it the longest time from one spoken line to the next is about 72 s (the pause after `gate`). After `twelve` one is about 83 s, on purpose.
- **Not mine, the first 80 s.** The minute has to pass first (Desmic, 23 Dec). That stretch is MI1's (Mira sets out at about 0:45) and the town's own asking (CT1).
- **What stays:** after the last turn it is quiet for good. 21 of the 23 turns can be told without AS4's people, 18 if the lily is missing too.
- D8 is closed only when BP1's `--session idle` is run on a joined build that has MI1, CT1 and IM1. Its Warden at 250 s was the old clock.

## For others

- **WL2:** `src/city/ground-animal.ts` is here and fits (`visit`, `home`, `at`). By its own habit it also comes to a Zip who stands still (`trust`), so it may sit by him before `asleep`; to look at.
- **MF2** (`src/court-scene.ts`): `glassLily()` exported, for the row of flowers.
- **ZP1:** `hold('idle')` is called with `?.` while a turn uses his body.
- **ZM1:** `IdleLight`, `IdleShelf`, `IdleBreath`, `IdleNod`, `IdleDrop`; lengths and what is seen are at the end of `quality/im1/turns.md`.
- **VO1:** `VOICE_LINES` in the data file. Wait for the pick.
- **JG1:** a jump or a glide is stirring: the turn lets go. A jump on the spot must count too, though it does not move him over the ground.

## Type check

Clean on 24 Dec after midnight (tsc exit 0, today's whole `src` with my files, the two patched copies, and a file that holds their hooks and WL2's animal against what I ask for): `_scratch_review/im1/hooks/tsconfig.json`. The check of 23 Dec had stopped at `cell-skin.ts`. Types only: nothing has run.

## Shots for the joined run (none queued)

`zip=v5`, landscape, both sizes, from her last line hanging: `__vlIdle.start('boo')`, `('eleven')`, `('gate')`, `('loaf')`, `('asleep')`, `('twelve')`. Stills: `boo` as he jumps; `eleven` with the rider beside him; `gate` with both men; `loaf` on his head; `asleep` as his head goes down; `twelve` as the arms go up. Look for the points under "To look at first".
