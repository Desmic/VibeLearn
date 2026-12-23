# FT1, first landing: review (24 December 2026)

**Verdict: land, with notes.** By reading only; nothing was compiled or run by me.

## Read
Both source files, the notes, the brief, every `tools/probes/ft1-*` file, both sheets, FT1's report and logs in `_scratch_review/ft1/`,
`src/zip/zip-motion.ts` 88 to 230, `tools/kitcheck.mjs`, and every place in `src/` that names the stride.

## The five questions
1. **Compiles on its own terms: yes, by reading.** `stride.ts` imports nothing. `first-words-stride.ts` has one type-only import, `StrideNumbers`, which exists; all 21 fields are given,
   none is extra. No reference to the worker's copy. FT1's own type check was clean before one last number changed in `carry` (`N.run * 1.5`); the later check names no FT1 file
   (its 24 errors are all in `src/city/town-life.ts`).
2. **Kit rule: kept.** No name from this game in `stride.ts`, in code or comments, and no import.
3. **Speeds.** Walk 1.5 and run 4.8 are there. The data holds **no stride length and no cadence**, so there is nothing in it to contradict the speeds. They stand only in the trial change to his body
   (`ft1-motion.patch.txt`, `GAIT`, metres a full cycle of two steps, hips at .932 m; the notes give no leg length):

   | pace | m a cycle | cycles a second | steps a minute | one step |
   |---|---|---|---|---|
   | walk 1.5 | 1.25 | 1.20 | 144 | .63 m, short and brisk |
   | jog 3.2 | 2.70 | 1.19 | 142 | 1.35 m, long and slow |
   | run 4.8 | 3.20 | 1.50 | 180 | 1.60 m, natural |

   Consistent with the speeds. Without that body change he has no `Sprint`: 4.8 on the jog's stride is about 213 steps a minute, too quick.
   The other comments in the data agree with the sums (stop .48 m, turn .69 m round, jog at .68 of the stick, walk at .30, 126 degrees).
4. **FT1-D1: not made worse by this landing.** Nothing runs these files. Once wired, the lift does not grow with speed (the jog's weight is full from 3 m/s), but it would show in the jog and all through the
   run. So the body's mend should land with the wiring or before it.
5. **Probes and sheets:** below.

## A correction to the task text
"Nothing imports the two files yet" holds for landed code only. Three unlanded files import `STRIDE_SPEEDS`: `src/city/leap-place.ts` (JG1), `src/city/living-sounds.ts` (SD1), `src/city/zip-notices.ts` (ZP1).
I found nothing in `src/` importing those three. FT1 must land before or with them.
`living-sounds.ts` weighs a step against 4.8, so if it is wired before the walk, today's 3.15 pace gives about half-weight steps. Land the two wirings together.

## Land whole (all new, all FT1's; paths from `experiments/bellweather-arcade/` unless given)
- `src/kit/stride.ts`, `src/worlds/first-words-stride.ts`: the landing itself.
- `TASK-FT1-NOTES.md`; `docs/briefs/task-FT1.md` (its brief, also untracked).
- `tools/probes/ft1-lib.mjs`: the other three scripts need it.
- `tools/probes/ft1-plot.mjs`, `quality/ft1/plot.jpg`: the curves and their picture.
- `tools/probes/ft1-page.mjs`, `tools/probes/ft1-page.html`: the page to try by hand; its built-in code and numbers match the two source files now.
- `tools/probes/ft1-body.mjs`, `tools/probes/ft1-motion.patch.txt`, `quality/ft1/body.jpg`: the body measurement, the text it reads, its sheet.

## Keep out
- `tools/probes/ft1-wire.py`, `tools/probes/ft1-move.mjs`: step two, still being written; not in FT1's report. They land with the wiring.
- `_scratch_review/ft1/`: scratch.
- `TASK-SD1-NOTES.md`: FT1 added a section at its end, but the file is SD1's.

## Defects
None blocks this landing.
- **Fix next round.** `tools/probes/ft1-motion.patch.txt` (the trial body change): letting go in the middle of the stick, a planted foot slips 52 cm a landing on average, 93 at most (today 24 and 36). FT1 wrote it down. Not in the game.
- **Nit.** `src/kit/stride.ts` 58, 88, 104: how much a wall held him is forgotten only by `still()`, not by an ordinary stop. Press a wall, let go, wait, push away: the first few frames are held to 1.2 m/s.
- **Nit.** `quality/ft1/body.jpg`: the rows marked "new" show the trial body change, which does not land. The sheet does not say so.
- **Nit.** `TASK-FT1-NOTES.md` 20: says SD1 makes no step above 5.5 m/s; the file now says the run plus 1.2, so 6.0. Line 27 lists the wire script as still to come; it exists.

## Line endings and secrets
All the files to land are untracked, so there is no line-ending change to an existing file. The two source files and the notes have plain LF endings; I did not get an answer for the probes. No key, token or address seen.

## Not verified
- No compile, kit check or build by me. FT1's last clean type check came before the last change in `carry`.
- The probes were read, not run; the plot and slip numbers are FT1's.
- Nobody has felt this walk, and no body has been seen moving on it in the game.
- FT1 is still at work in this checkout: look again if a listed file changes before it is staged.

---

## Second reader (24 Dec 2026, Claude Opus 5.6, read-only; asked to refute the first review)

Final verdict: **land, with notes.**

Checked:

- `ft1-motion.patch.txt`, the foot slip: holds. FT1's own tables (`_scratch_review/ft1/takes3.log` line 9, `body-table.txt` line 7) give today 23.7 cm mean and 36.3 most, against 51.5 and 92.9 with the trial body. It is a text file read only by a probe, so nothing in the game changes. Not re-measured.
- `src/kit/stride.ts`, `through` surviving an ordinary stop: holds. Only `still()`, `carry()` and `took()` write it. The stop branch (lines 69-70) leaves it alone, and line 88 then caps the next push at `press` (1.2 m/s). In the hand page and the plot `took(1)` runs every frame while he stands, so it recovers there; in the drafted wiring (`ft1-wire.py` lines 53 and 55) `took()` is called only when `go.dist > 1e-6`, so the low value would last through any wait. After that it recovers with a 40 ms time constant: a few frames. Best mended before the wiring.
- `quality/ft1/body.jpg`: holds. The rows are labelled only "today" and "new", and the header does not mention the body patch; `ft1-body.mjs` line 57 lays the patch over `zip-motion.ts` for every mode except "today".
- `TASK-FT1-NOTES.md` line 20 (5.5 m/s): holds. `living-sounds.ts` line 83 uses `STRIDE_SPEEDS.run + 1.2`, which is 6.0; line 19 of the same notes already gives the right rule.
- `TASK-FT1-NOTES.md` line 27 (`ft1-wire.py` "still to come"): does NOT hold any more. The notes were edited after the first review; line 27 now describes `ft1-wire.py` as existing.

Staging:

- `TASK-FT1-NOTES.md` now describes `ft1-wire.py` and `ft1-move.mjs` as done, and both are kept out of this landing, so the committed notes name two files that are not in the tree yet.
- `src/worlds/first-words-stride.ts` imports only the type `StrideNumbers` from `../kit/stride`: the two land together. The unlanded `leap-place.ts`, `living-sounds.ts` and `zip-notices.ts` import `STRIDE_SPEEDS` from it and must not land before it.
- `tools/probes/ft1-body.mjs`, `ft1-plot.mjs`, `ft1-page.mjs` import `./ft1-lib.mjs` (in this landing) and `../lib/offline-chrome.mjs` (tracked). `ft1-body.mjs` reads `src/zip/zip-motion.ts` and `zip-v5.ts` as they stand, and both hold unlanded changes in the checkout: the recorded numbers come from the working checkout, not from the committed tree.
- No whole-file line-ending change found; the probes are LF.

Missed by the first review:

- `src/kit/stride.ts` lines 65, 73 and 82 (mend before the wiring; read, not run): if the push is let go in the middle of being thrown right round, after his body has begun to turn (speed under `roundTurn`, 1.6 m/s), the state becomes "stop" while `dir` keeps the old way and `face` has turned. A new push before he stands still sets `dir = face` at once and keeps the speed, so his travel can jump to a new direction in one step at up to 1.6 m/s.
- `TASK-FT1-NOTES.md` line 33 says the results of `ft1-move.mjs` are under "Checks of step two", and the page has no such section. The notes are not evidence that the wired `move()` passed.
- `tools/probes/ft1-motion.patch.txt` lines 1-2 say `ft1-wire.py` reads this patch. The present wire changes `main.ts` only and never opens it, so the body mend does not come with the wire. FT1-D1 (feet off the ground in the jog) stays open after the wiring unless the body change lands separately.

## Supervisor (24 Dec 2026)

Looked at `plot.jpg` (today against new, six cases, "By calculation ... Nobody has felt this.") and `body.jpg`. Landed in batch B7 with these notes. `ft1-wire.py` and `ft1-move.mjs` stay out until the wiring is reviewed; the notes' mention of them is accepted. All findings went to FT1 the same night. FT1 mended the kit within minutes (`src/kit/stride.ts` of 00:43 on 24 Dec: what a wall held of him is over once he stands; let go while coming round and pushed again, he comes to rest first and then goes), and its probes and the patch text changed in the same minute. The files that landed are those mended ones: the kit was read by the supervisor, not by the two reviewers above, the probes were not read again, and nothing of it has run.
