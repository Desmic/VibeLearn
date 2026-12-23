# SV1: review for landing (24 December 2026)

**Verdict: land-with-notes.** Two new files need another task's lines first: `src/run/resume.ts` needs FM1's `src/kit/hold-to-pass.ts`, and `src/city/play-return.ts` needs TS4's `src/city/trap-place.ts`. Without them the type check fails. The rest stands by itself. Nothing in the game calls this code yet, so a player sees no change when it lands.

This was a review by reading only. I started no program, ran no check and opened no game.

## What I read

- The task's notes, brief, two reports and first review.
- Every SV1 source file, the wiring tool, both probes and `quality/sv1/places.txt`.
- The diffs of `save.ts` and `first-words-progress.ts`, whole.
- The files it calls: `kit/save.ts`, `kit/progress.ts`, `kit/hold-to-pass.ts`, `kit/ngram.ts`, `run-ctx.ts`, `first-run.ts`, the run's parts (`warden`, `return`, `morning`, `early`), the play's parts and `trap-place.ts`. I read `story.ts`, `main.ts`, `inward-place.ts` and `seal-place.ts` in part.
- Lines 1 to 272 of 355 of the `play.ts` diff.

## Files (paths from `experiments/bellweather-arcade/`)

Safe to stage whole:

| File | Why |
|---|---|
| `src/save.ts` | One hunk, +34 -0, all SV1's |
| `src/worlds/first-words-progress.ts` | One hunk, +30 -0, all SV1's |
| `src/run/keeping.ts` | New, SV1's. Needs only the two above |
| `src/run/resume.ts` | New, SV1's. **Only with or after FM1's `src/kit/hold-to-pass.ts`** |
| `src/city/play-return.ts` | New, SV1's. **Only with or after TS4's `src/city/trap-place.ts`** |
| `tools/probes/sv1-places.mjs`, `tools/probes/sv1-reload.mjs`, `tools/probes/sv1-wire.py` | New, SV1's tools |
| `quality/sv1/places.txt` | New, the probe's table |
| `TASK-SV1-NOTES.md` | New, the task's notes |

By mark: none. There is no mixed hunk. No diff shows a whole file rewritten by line endings. I saw no secret.

Keep out: `docs/briefs/task-SV1.md`. It is changed in the status list, but no diff of it was given, so I have not seen what changed.

## Names that exist only on other tasks' lines

- **FM1**: `src/run/resume.ts:6` imports `holdToPass` and `HoldToPass` from `../kit/hold-to-pass`. That file is untracked and marked FM1.
- **TS4**: `src/city/play-return.ts:30` calls `$.trap.close(() => 1)`. The committed text is `close()`. `close(lead?, from?)` is an added TS4 line in `src/city/trap-place.ts` (diff lines 156 to 160).
- The other entries it wants (MI1, AF1, IN1, LW1, TS4's `restore`) are optional calls reached through casts. The code compiles without them.
- I found no name from B7.

## D1 to D8, in the present text

| | State | The line |
|---|---|---|
| D1 | Mended | `resume.ts:57` `from: back?.finished ? 'end' : back?.place ?? null`. `keeping.ts:161` refuses a lower place |
| D2 | Mended | `keeping.ts:155` `aloud = !!o.aloud`, `:162` `if (aloud) k.aloud = true`. `resume.ts:57` `aloud: back?.aloud` |
| D3 | Mended | `keeping.ts:162`: each part has its own `try { const v = JSON.stringify(get()) ...`, told once |
| D4 | Mended | `keeping.ts:87` `heardFrom: { court: given, pool: ..., seal: ... }`. `play-return.ts:39-41` reads each list by itself |
| D5 | In part | `keeping.ts:167` `if (fromLater(V)) setAside();`. The copy is kept; nothing reads it back |
| D6 | Mended | `keeping.ts:77` `q.words.every(q.kind === 'voice' ? holds : w => has.has(w))` |
| D7 | In part | `keeping.ts:87` `q.word ? has.has(q.word) : poolDone` |
| D8 | Mended | `keeping.ts:3-4` names `play-return.ts` and `resume.ts` |

**What a player meets from D5.** Only somebody given an older build after a newer one. If the older build does not know the place, there is no Continue row, and his place is only in a copy that nothing opens.

**What a player meets from D7.** Very little. Halfway through the pool, with a save that has no kept lines, he touches one speaker again. Once the wiring is in, the lines are kept and this does not arise.

## The special points

**The old game's save and the learning record.** SV1's code writes neither. It writes only the first level's own keys: the save, the list of scenes seen, the copy set aside, and a note for the same browser tab. The level's save object is made over the shared learning keys, but SV1 calls none of the functions that write them. The wiring also stops Start from clearing the old story's save on this level.

**One mistaken tap.**
- "Back to safe ground" moves him within the stretch he is in. It lowers no save. In a scene or on a ride it does nothing. It asks nothing, and needs to ask nothing.
- Passing a seen scene needs a hold of 1.4 s that does not drift. A tap only shows the ring. The ring is a brush stroke over the picture, not a card, and has no words.
- Start is the one real risk (S1 below).

**The 51 checks.** They are real for `save.ts`, `keeping.ts` and the data: they load the real sources over a made-up level and storage. Twenty of them are two checks repeated at ten places. `readWindow`, `resume.ts` and `play-return.ts` are never run. The D1 and D2 checks repeat `resume.ts`'s expression instead of calling it. "51 checks, 0 failed" is the worker's run, not mine. `sv1-reload.mjs` has never been run.

**What `sv1-wire.py` would change.** In a build copy only; it refuses a path outside `_scratch_review`. Files: `src/city/play-ctx.ts`, `play-making.ts`, `play-rows.ts`, `play.ts`; `src/run/run-ctx.ts`; `src/first-run.ts`, `src/story.ts`, `src/title-first.ts`, `src/main.ts`; `index.html`. It lands as a tool only.

**Standing points.** No new spoken line and no reworded voiced line. No permanent button. The data is in `src/worlds`. New words for the owner to see, not spoken: the Continue names "The morning", "The quiet court", "Past the bells", "The edge", "By the water", "Past the water", "The way on", and the notice "Back to safe ground."

## Defects

None blocks landing, because nothing calls the code yet. S1 to S3 should be settled before or with the wiring.

- **S1, fix next round.** `src/run/keeping.ts:164` with `tools/probes/sv1-wire.py:96`. One slot, and no asking. A player with a finished or late save touches Start by mistake. After one thing made, or 20 s of play, a new morning is written over it.
- **S2, fix next round.** `src/run/resume.ts:45` and `:53`. Until MI1's `hersMakes` exists, `putBackThings` puts nothing back. A second later the save is let go, and the guard at `keeping.ts:164` does not hold because `at` is already 'morning'. So Continue on a morning with six things writes an empty morning over them. The notes say the morning starts again, not that the saved things are lost.
- **S3, fix next round.** `src/city/play-return.ts:31`. Without TS4's `restore('open')` the shell reads `off`. Come back just past the bells: `keeping.ts:123` finds no place, so nothing is written and "Back to safe ground" does nothing until the dark is solved. The notes name this.
- **S4, nit.** `src/run/keeping.ts:161` with `src/run/resume.ts:91`. Continue a finished game: the save says 'end', the level reads 'seal', so `keepNow()` answers false though the save is sound. A change of quality then opens the title instead of going straight back in.
- **S5, nit.** `tools/probes/sv1-places.mjs`. The D1 and D2 checks copy the expression of `resume.ts:57`. If that line were broken, both would still pass.

I looked for one more and dropped it: the words his engine has read are not counted twice at Continue. The play's engine starts empty and reads only what he touches.

## Not verified

- Nothing was compiled, built or run, by me. No picture or sound was seen.
- Continue has never been watched in the running game, by anybody, with the entries of the other tasks in.
- Whether putting six things back plays six making sounds or the first-making shot.
- That `sv1-wire.py` still matches the files once the other tasks land; it looks for exact text.
- Lines 273 to 355 of the `play.ts` diff, and the change to `docs/briefs/task-SV1.md`.

## Second reader

Task SV1, read only. Nothing was compiled, built or run. Paths are relative to `experiments/bellweather-arcade` unless they start with `docs/`.

- **S1** `src/run/keeping.ts:164` with `tools/probes/sv1-wire.py:96`: HOLDS. The guard for an untouched morning works only while nothing is made and the play is under 20 s old. There is one save slot and the wired Start asks nothing. One mistaken tap on Start and one made thing (or 20 s) replaces the far save.
- **S2** `src/run/resume.ts:45` and `:53`: HOLDS. `putBackThings` returns false without `hersMakes` (`src/city/play-return.ts:62`). The place is already "morning", so the guard at `keeping.ts:164` is off, and the empty morning is written at the first look after `ready()`. It is wider than stated: by SV1's notes, MI1's welcome does not ask `takeMorning` yet, so Mira's stage and counts are written over too.
- **S3** `src/city/play-return.ts:31`: HOLDS. Without the trap's `restore`, its state stays "off". `placeOf` then gives null (`keeping.ts:123`), so nothing is written until the dark is solved.
- **S4** `src/run/keeping.ts:161` with `src/run/resume.ts:91`: HOLDS. A lower place than the saved one makes the write return false, so the caller takes it for a failed save. The same false comes whenever nothing is due to be written, for example during the Warden's scene.
- **S5** `tools/probes/sv1-places.mjs:61-63`: HOLDS. The expression is copied into the script. `readWindow`, `resume.ts` and `play-return.ts` are never run by the 51 checks, so those checks show the rules in `keeping.ts` and the data only.

D1 to D8: from the code, D1, D2, D3, D4, D6 and D8 are mended; D5 and D7 in part. D7 matters only for saves that hold no kept lines.

Old save and learning record: safe by reading. The level writes only its own key. SV1 calls nothing that writes the learning record.

## Staging risks

- `src/run/resume.ts`: line 6 imports `src/kit/hold-to-pass.ts` (FM1, untracked). Commit it with FM1 or after it.
- `src/city/play-return.ts`: line 30 calls `trap.close(() => 1)`, which needs TS4's `src/city/trap-place.ts`. That file imports the untracked `src/kit/blank.ts`, so it must come too.
- `src/run/keeping.ts`: needs SV1's `src/save.ts` and `src/worlds/first-words-progress.ts` in the same commit.
- `src/save.ts`, `src/worlds/first-words-progress.ts`: one hunk each, all SV1's, no line-ending rewrite. No risk found.
- `docs/briefs/task-SV1.md`: the diff folder holds no diff for it, so its change was not seen. Leave it out, or look at its diff first.
- `tools/probes/sv1-places.mjs`, `quality/sv1/places.txt`, `TASK-SV1-NOTES.md`: report 2 says older forms were staged for B7. Stage the present text.
- `tools/probes/sv1-wire.py`: a tool only. It would change ten files (city/play-ctx, play-making, play-rows, play; run/run-ctx; first-run, story, title-first, main; index.html), and it refuses a path outside `_scratch_review`. Do not run it as part of this landing.

## Missed

None of these holds the landing, because nothing calls the new code until the wiring lands.

- `src/run/resume.ts:66`: `safeSpot` does not count the seal's duel as a scene. "Back to safe ground" in mid-duel puts him at the pool (about z -38.4) while the duel goes on, since `src/city/seal-place.ts:194` has no distance test.
- `src/save.ts:15` with `src/run/keeping.ts:164` and `:167`: `fromLater` looks only at `level.v`. If a later build adds a place without raising `V`, an older build does not know that save, writes over it with an untouched morning and sets no copy aside. Raise `V` with every new place.
- `src/save.ts:17`: one set-aside slot. A second save from a later build replaces the first copy.
- `src/run/resume.ts:74`: on a second play any newly pressed key, a movement key too, passes the Warden's scene. The scene is missed; no save is lost.
- `src/run/keeping.ts:157`: the film is marked as seen once play starts, also when it was skipped, though `src/save.ts:19` says "seen to their end".
- `src/run/resume.ts:49`: Continue on a finished game leads by itself to the Gate and the lab again after about 9 s. A choice to confirm, not a fault.

Not verified: types and build; any real reload; whether putting things back plays their making sounds or the first-making shot; how "Back to safe ground" is announced on screen. I did not compare every line of the `play-making.ts` diff, or read `report-1.txt`.

**Final verdict: land-with-notes.** All five defects hold and must be mended or answered before `sv1-wire.py`'s lines go into the game. Land with or after FM1 and TS4.
