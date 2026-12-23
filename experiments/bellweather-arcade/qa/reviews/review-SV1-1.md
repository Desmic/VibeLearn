# Review of SV1, first part (the level's own save). 24 December 2026

Verdict: land, with notes. Nothing found can harm an existing save. No file of the game imports the new code, so the game plays as before.
Three things need mending in the second part, before the save is switched on.

## What I read
Notes, report, brief; the git diff of the two changed files; `src/kit/save.ts`, `src/kit/progress.ts`, `src/run/keeping.ts`, the probe and
`places.txt` in full; the parts of `first-run.ts`, `run/run-ctx.ts`, `city/play.ts`, `play-page.ts`, `play-resume.ts`, `trap-place.ts`,
`inward-place.ts`, `seal-place.ts`, `mira-welcome.ts` and the level's data that the new code reads. Nothing was run.

## Files (all safe to stage whole; under experiments/bellweather-arcade/)
- `src/save.ts`: 14 lines added, none removed, all SV1's.
- `src/worlds/first-words-progress.ts`: 30 lines added, none removed, all SV1's. The old game's list is untouched.
- `src/run/keeping.ts`, `tools/probes/sv1-places.mjs`, `quality/sv1/places.txt`, `TASK-SV1-NOTES.md`: new, wholly SV1's.
- Line endings: both changed files are CRLF throughout and the diff shows only the added lines. `keeping.ts` has LF endings (new file; harmless).
- No secret seen.

## The six questions
1. **Additions only:** yes, 44 insertions, 0 deletions. Every added block is marked; no other task's lines are there.
2. **Old saves:** safe. The place is kept under a new key; nothing here writes or clears the old story's place. The learning record and the
   answered decisions are shared by key, and none of the new code writes them. Missing or damaged facts are filled from the place, and an
   unknown place gives "nothing to continue". There is no merge: each write replaces the level's own save whole. There is one slot, so a new
   morning replaces a later place once something is made or 20 s have passed (stated in the notes). The version number is written, never read.
3. **What must stand:** the names used exist: run phases, the play's `all/lost/words`, page `ground/read`, shell `closed/open`, seal `won`,
   problems `dark/door/gap`, the pool's `active/opened/solved`. Several cannot be put back yet (shell, pool, seal, the scene's end, Mira's
   morning); the notes ask each owner. The run's handle has no `clock` today, so the morning's counts are saved as 0 until MI1 is wired.
4. **Storage:** reads and writes are caught, in the kit and in the new code. "Saved" is said only after reading back a save of that moment.
5. **Imports:** `keeping.ts` imports `save.ts`, `first-words-progress.ts`, `first-words-play.ts`, `first-words-inward.ts`. All exist, and
   the last two have no unlanded changes. It does not depend on an untracked file.
6. **The probe:** its checks are real. It loads the real source files, calls the real `keepLevel`, `placeOf`, `whatStands` and `comingBack`
   against a stand-in storage, and tests hiding, closing, damage, no storage and test starts. Limits: the level is a made-up object shaped to
   fit, so `readWindow` is never run; 20 of the 43 are the same two checks at ten places; what stands is mostly printed, not checked. Not
   tried: storage that reads but is full, a finished game continued, `aloud` across two reloads. `places.txt` does end "43 checks, 0 failed".

## Defects
Mend in the second part:
- **D1, `src/run/keeping.ts` 66, 78, 151, 157: Continue on a finished game forgets that it was finished.** `whatStands` turns `end` into
  `seal`, and the notes plan `keepLevel({ from: standing.place })`. The next write then puts `seal` over `end`. The data file says the save
  still says `end`, and the brief asks to keep that. (The separate "lab seen" mark does survive.)
- **D2, `src/run/keeping.ts` 151, 158: "his first word aloud has been said" is lost on the second reload.** `aloud` always starts false and
  is not taken from the save. Resume at the seal, let it write once, reload: he is treated as not having spoken.
- **D3, `src/run/keeping.ts` 158, 161: one bad fact from another part stops all saving.** A `part` whose value cannot be turned into text
  (it holds itself, say) throws outside its own guard, on every look. One console error, then nothing is saved.

Small:
- **D4, `src/run/keeping.ts` 84: `heardFrom` mixes ids from two lists.** `lily` is both a court source (word "leaf") and a pool source
  (word "lily"), so the reader cannot tell which line to read. Only matters while the engine's own lines are not kept.
- **D5, `src/run/keeping.ts` 16, 160: the version is never read.** A save from a later build with a place this build does not know counts as
  no save, so the first look of a new morning replaces it.

## Not verified
- The probe's result (not run by me) and the type check (the worker's word).
- Any browser, reload, phone or real full storage.
- That each return point is clear of people and obstacles, or walkable once the way is put back.

---

## Second reader (24 Dec 2026, Claude Opus 5.6, read-only; asked to refute the first review)

Final verdict: **land, with notes.** Nothing calls this code yet.

All five defects hold:

- D1, `keeping.ts:66`: `whatStands` turns "end" into place "seal". The unlanded `src/run/resume.ts:56` calls `keepLevel({ from: back?.place })`, so at = "seal". After `ready()` the first look reads "seal", the rank is not lower, the signature is empty, and `levelSave.set('seal')` replaces "end". `Standing.finished` is computed but `resume.ts` never uses it.
- D2, `keeping.ts:151`: `aloud` starts false and only `saidAloud()` sets it. `resume.ts:49` sets `spoke = true` when the save has it, and `resume.ts:88` then never calls `saidAloud()`. With the second part as it now stands the fact is always lost at the first write after Continue.
- D3, `keeping.ts:161`: only `get()` is inside the part's own try. `JSON.stringify` is under the outer try, which logs once and returns false on every look. No part does this today: a robustness fault.
- D4, `keeping.ts:84`: `PLAY_SOURCES` has lily (word "leaf") and `INWARD.sources` has lily (word "lily"). `play-return.ts:39-41` checks one Set of ids against both lists, so meeting either lily makes his engine read both. Not limited to old saves: `city/play.ts`'s api has no `heard` today, so every save takes this path until QM1's lines land.
- D5, `keeping.ts:16`: no code reads `K.v`. An unknown place makes `levelSave.load()` return null, so the guard at line 160 does not protect it and the first look of a new morning replaces it. A nit.

Staging: `src/save.ts` is one hunk of additions (CRLF kept) and imports `first-words-progress.ts`; `src/run/keeping.ts` (new, LF) needs both in the same commit. Its other imports are tracked; `first-words-play-problems.ts` holds one unlanded QM1 line (lily's reach, 1.6 to 2.1), which does not affect types and stays out. `src/run/resume.ts` and `src/city/play-return.ts` are the second part and stay out (`resume.ts` imports the untracked `src/kit/hold-to-pass.ts`); nothing in this landing imports them. `TASK-SV1-NOTES.md` is out of date: it says `resume.ts` does not exist and gives the putting-back to `play-resume.ts`.

Missed by the first review:

- `src/run/keeping.ts:85` (also :84), fix next round: `given` marks a place of words as used up when its words are only lent. `holds` counts borrowed words, so once the gardener has lent him "bell", the chime (a touch source that gives "bell" for good) is in `given` too, though he never touched it. `quality/sv1/places.txt` shows this at OUT. The unlanded `src/city/play-return.ts:43` then sets `S.done = true`, and `play-problems.ts:187` skips done sources: after Continue the lent word fades and the chime can no longer give it. Test sign and touch sources with `has`, and only voices with `holds`.
- `src/run/keeping.ts:84`: a pool or seal source without a `word` (fisher, sleeper) is never in `heardFrom`, so without kept lines his engine forgets the fisher's "I fish at dawn.", which the third lock needs. He can hear it again, so this is small.
- `src/run/keeping.ts:3`: the header says putting back is `src/city/play-resume.ts`. It is now `src/city/play-return.ts`; `play-resume.ts` holds the test starts. `TASK-SV1-NOTES.md:71` and `:77` have the same stale statement.

## Supervisor (24 Dec 2026)

Not landed in batch B7. The eight findings went to SV1 the same night as SV1-D1 to SV1-D8 (the three above are D6, D7 and D8). SV1 wrote mends into the same files within minutes (00:44 on 24 Dec; `src/save.ts` grew from 14 added lines to 34), so the text reviewed here no longer stands in the checkout. Its six files were taken out of the batch and land with the second part after a fresh read. This review stays as the record of the first read; its line numbers are those of the text that was reviewed.
