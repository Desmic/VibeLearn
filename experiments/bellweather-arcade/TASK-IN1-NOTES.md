# TASK IN1 notes: his next word (first part)

Model: Opus 5.6 (`claude-opus-5-6`). Started 23 December 2026. Brief: `docs/briefs/task-IN1.md`, then `WAVE3-20261223.md`. First part only.

## Files

- `src/city/pool-life.ts`: the living pool, one entry `buildPoolLife()`. `src/worlds/first-words-pool.ts`: its data and two spoken lines.
- `tools/probes/in1-wire.py` joins it to the build copy only; `in1-build.sh` builds `_scratch_review/in1/game-a`.
- `tools/probes/in1-look.mjs` (look and logic runs), `in1-sheet.py`, `in1-solve.mjs`, `in1-lines.json` (the trial lines).

## How it is put together

- One idea: there is one fish in the pool. Nobody has caught it. It takes the words that miss, and comes to whoever stands still.
- Waiting (from standing still by the pool): 14 s the fish tries the float and the fisher wakes too late; 62 s the heron strikes, misses,
  the fish goes over its neck and the heron looks round at Zip; 88 s the fish comes to the rim beside him and stays until he moves.
  The one turn that involves him comes after a minute, as Desmic asked on the call. No words, no change to the engine or the ribbon.
- Too soon at the seal: the sleeper, eyes shut, points back to the pool and says so.
- The seated people use the town's own clips (`Doze`, `ChairSit`), not a hand-made pose; only the arms are aimed.

## Next

See the end of this file, "State".

## IN1-D1: the plain orange and brown boxes at the pool (asked for first, 23 Dec evening)

- **Cause, read in the code.** `buildThing()` in `src/dream/dream.ts` (about line 269): when a prop's model is not in yet it returns
  `buildParts([{ s: 'box', d: [.8, look.height, .8], ... c: '#c99a4e' }])` and nothing ever puts the model in its place.
  `buildInward()` asks for "boat" and "bird" (the heron) once, as the play is built, so on a slow start they stay boxes for the whole session.
  In `quality/cm2/r2-way-1920-b-658883c60b16.jpg` and `quality/pl1/after2-03-...jpg` the boxes stand at the boat's and the heron's places.
- **So PL1-D5 has two things in it:** boxes standing in the water are this; the long low cream-orange bands at the bridge ends are the city's bridge edges
  (`bridges()` in `src/city/city.ts`), not stand-ins.
- **Mend:** `pool-life.ts` asks neither thing of that maker. Heron, boat, rod, fish, tree and lodge fill an empty group when their file is in; until then nothing is drawn.
- **The same fault can still show elsewhere:** `src/city/play.ts` builds a "bird" carrier (about 1222) and the touched things (about 1240) once, through the same maker.
- **Test in a running game:** `in1-look.mjs ... boxes` holds the models back 12 s and lists what stands there, with the old maker (`pool=0`) and the new. Result under "State".

## For the owner of dream.ts (QM2)

`buildThing()`'s last `else` (the box). A box that is never replaced should not be the answer for a thing built once. Either return an empty, hidden box of the
same size and fill it from `loaderFor().loadAsync` when the file is in, or let the callers in `play.ts` (1151, 1222, 1240) wait for the prop. I have not written or tried it.

## For QI1: who has what on the two islands

**The files to take, exactly (released by the supervisor 23 Dec 23:52).** On top of today's checkout (after the split of 23:27):

| File | What to do with it |
|---|---|
| `src/city/pool-life.ts` | mine, whole and new; already in the checkout, imported by nothing there. Comes with the copy of `src` |
| `src/worlds/first-words-pool.ts` | mine, its data; the same |
| `src/city/inward-place.ts` | in the checkout WITHOUT my lines. `in1-wire.py` puts them into your copy (18 places since 24 Dec; take the script as it is now) |
| `src/kit/inward-help.ts` | mine, new (24 Dec): the help for one who is stuck. Comes with the copy of `src`; `inward-place.ts` needs it once wired |
| `src/worlds/first-words-inward.ts` | in the checkout WITHOUT my lines. `in1-wire.py` puts them into your copy (2 places: the lily with its place, and the reed) |
| `tools/probes/in1-wire.py` | run it first, then yours: `python tools/probes/in1-wire.py <your copy>/src --check`, then without `--check` |

- None of these is one of the four files that were split. The pool is now called from `src/city/play-guesses.ts` (`buildInward({ ... makers })`); I change nothing there.
- Take the sources from the checkout, not from `_scratch_review/in1/game-a/src`: that copy is from before the split.
- Your brief (its line 95) leaves the rim, pads, reeds and tree with me. That stands. The list below is only what I give up gladly if your bank wants the place; tell the supervisor which, and I add the line that hides it.

- **Take over from me:** the rim stones (`setting.rim`, data `POOL.rim`), the far reeds (`setting.reeds`, `POOL.reeds`), the loose pads (`setting.pads`, `POOL.pads`) and the tree with
  its petals (`setting.tree`, `setting.petals`, `POOL.tree`). They are a first dressing so the pool is not bare; when the bank lands, the blocks in `pool-life.ts` under "the place itself" go.
- **Leave with me:** the lily that speaks and its own pads (`makeLily`), the reed that speaks, heron, boat, fisher, sleeper, lodge, fish and every ring on the water.
- **Please keep:** the water's height (ground + .02), open water inside r 1.95 m for the fish, and the fish readable against the water's colour.

## For SD1

`onSound(who, what, at)`: heron `strike`, `look`; also fish `nibble`, `leap`, `splash` (new names).

## For ZP1 (looks and gestures)

The fish at the rim: he crouches to it. The heron looks at him after its miss: he looks behind him, as if it meant someone else. The sleeper points: he looks back at the water.

## For JG1 (jump and glide)

The pool is not walkable; a jump across it would pass over the fish and the rod, which is harmless. A glide from the pool's isle could reach the seal's isle past the bridge: the too-soon answer
goes by distance to the seal, so it still comes. Nothing here is a gap puzzle.

## The guesses (TRIAL until a person has played it; supervisor's choice; he judges it by playing) - supervisor's decision, 24 Dec 00:00

- **Two real guesses at every lock are the default; one guess is behind `?guesses=1`** (data `POOL_ONE_GUESS`), so both can be played side by side.
- **Only two lines change now, not four** (`tools/probes/in1-lines.json`): the lily and the reed. The boat and the fisher keep their old words and clips; every lock still has two guesses, and "dawn" still passes "night".
- **Nobody is left stuck** (`src/kit/inward-help.ts`, data `POOL_HELP`): Zip looks at whoever would help (it stirs), or at the lock once the word can come; he starts the word under his breath ("da…");
  and he says the pair over until his own engine finds it likeliest, so the ring itself shows it. No card, the word is never written out. For that lock the word counts as his while he helps.
- **When it comes: after 3 misses, or after 10 lines heard at the same lock.** The second is my addition: somebody who only listens never misses, and was never helped by the first alone.
- He looks and is curious (`__vlZipLook`, `feel('curious')`). A real lean of the body is not made; it needs a clip from whoever has his body.
- Stuck, of 400 runs in 120 moves (`tools/probes/in1-stuck.mjs`, no window; `_scratch_review/in1/stuck.txt`):

| Lines | Player | No help | 3 misses | 3 misses or 10 lines |
|---|---|---|---|---|
| today's, one guess | random poker | 347 | 11 | 0 |
| today's, one guess | only listens, says no wrong word | 190 | 190 | 0 |
| two guesses (the default now) | random poker | 394 | 0 | 0 |
| two guesses (the default now) | only listens, says no wrong word | 292 | 292 | 0 |

- (The 340 and 395 I gave before are from another script and other dice, with four lines changed; that version gives 395 here too.) The shortest way hears at most 3 lines at a lock and says no wrong word, so it never brings the help. How often a thinking PERSON gets it is not known.

## For the voice pass

| Speaker id | Line | |
|---|---|---|
| `inward-lily` | At night, a bee, a frog, a frog, a… | silent: new words. Old, only with `?guesses=1`: "Lily holds a frog, a…" |
| `inward-reed` | Boat rocks. Reeds lean to the boat. | silent: new words. Old, only with `?guesses=1`: "Reeds lean to the boat." |
| `inward-boat` | The tide takes the boat home. | old wording kept |
| `inward-fisher` | I fish at dawn. | old wording kept |
| `Zip` | fr… / ho… / da… | new, silent: the start of a word under his breath |
| `inward-sleeper` | the two lines of `TOO_SOON` | new, silent |

## Borders set on 23 Dec evening (from the supervisor)

- DU1 (`docs/briefs/task-DU1.md`): a contest round in its own `src/city/seal-contest.ts`, off unless `?contest=1`. It writes its lines for `seal-place.ts`; IN1 puts them in after TS4's round. The duel stays as it is.
- QI1 (`docs/briefs/task-QI1.md`): bank, floor, water look, paving, the seal's surface; not the three counting bands (`lights`). IN1 puts its lines into the seal's and the pool's files. One line that hides my rim: `if (life) life.setting.rim.visible = false;` after `life` is made in `inward-place.ts`.
- MW1: nothing here.

## Shots for the joined run (JB1)

The 1920x1080 look run is not queued as a ticket of its own (rule of midnight). Address: the first level's own, with `film=0&pf3=inward`, High; sizes 844x390 and 1920x1080.
Steps and lens places are in `tools/probes/in1-look.mjs`, parts `place,wait,miss,soon,over`: wide, low, heron, fisher, hand, boat, lily, above, tree; the nibble, the strike, the fish beside him; a word that misses;
the seal too soon, the sleeper, the lodge; the ring with two guesses. Press Escape before walking by keys: his say line opens by itself.

## State (24 Dec, just after midnight): PARTIAL, two runs queued

- **Clean build:** `_scratch_review/in1/game-a/out` is b-24838f8a3a55 (tsc 0 errors, nothing patched by hand; from before the split). Not rebuilt because of the split; do not rebuild while a run waits.
- **The queued runs show the pool WITHOUT the decision of 24 Dec:** their build has the four trial lines, no help and no `?guesses=1`.
- **Wire script after the split:** needs no new names; `--check` on today's `src`: 18 of 18 and 2 of 2 places. Two guesses, the switch and the help are in my copy's `src` only; the type check is in `_scratch_review/in1/game-a/tsc4.log`. Not built.
- **Not seen in a running game:** Zip helping. The next build needs a logic part for it: miss three times, hear ten lines, with and without `?guesses=1`.
- **IN1-D1, cause proved in the running game** (build b-451096ec32c2, `pool=0`): boat `BoxGeometry 0.8x1.9x0.8 #c99a4e`, heron `0.8x0.65x0.8`, unchanged 25 s after the way opened. The 12 s delay was made by my probe, to stand for a slow load;
  the fault is that the old maker asks once and never replaces the box, so any model that is late at that moment stays a box.
  Picture: `_scratch_review/in1/look-844/boxes-old/s-01-boxes-old-t40.8-f1604.png`. The mend is not shown yet.
- **The first two runs (22:22 logic, 22:25 look) say nothing about the waiting:** the probe's walking letters went into his open say line. Mended (Escape first). They did show that all six models load.
- **Queued since 23:13 on the clean build,** all under `_scratch_review/in1/`: look 844x390 (`look-844b.txt`, ends with "lock given back") and logic (`logic2.txt`, ends with "logic slot given back").
- **Logic run ended (24 Dec, build b-24838f8a3a55, `logic2.txt`), proved in the running game in real time:** standing still at the pool, the nibble came at 14 s, the strike at 62 s, the visit at 88 s, and the fish stayed beside him until he moved;
  no word was heard and no lock opened by it. Too soon at the seal: somebody answered. NOT tested: a word that misses (no word was offered to the probe). The look run is still queued.
- **Next, when they end:** look at the pictures as sheets (`in1-sheet.py`, into `quality/in1/`), mend, rebuild on today's checkout, finish `_scratch_review/in1/report-1.txt`.
