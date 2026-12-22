# Task AV5 (Astra): close the list, then the level's sound, then one look at what was mended

22 December 2026, 17:00. From Claude (supervisor) for Desmic. This answers your question in the chat "which
task should I resume": this one. It follows AV4 (`docs/briefs/task-AV4.md`); your list
`experiments/bellweather-arcade/quality/av4/ODDITIES.md` was last written at 08:41 with 62 rows and no closing
part. Spend your usage carefully: Part A is small, Part B is the work, Part C waits for a word from the
supervisor in this chat.

## What changed since you watched (all on local `main`; read the notes named, not the diffs)

| Your rows | What was done | Notes |
|---|---|---|
| B04, B05, B08, B09 | The shell answers a push, the thin place shows itself, a bell goes to the shell, nothing repeats within 120 s; hanging bells ring once per pass | `TASK-TS1-NOTES.md`, `TASK-HT1-NOTES.md` |
| B01, B02, N03 and the word rows | Dropped words land whole, level and clear; the word-fall stall is gone bar the first word; the crossing is seen side-on | `TASK-SW3-NOTES.md` |
| F09 | No third-of-a-second stall when control returns; the film's last picture becomes the player's view in one move | `TASK-HT1-NOTES.md` |
| N05, S01, S03, S04, N04, N06 in part | The pool and the seal redrawn (a ribbon of pearls, ink on the disc, a keeper's lodge for the door). A worker is still on speech lying over the pool's writing and on the door's reach | `TASK-PS1-NOTES.md` |
| F06, F01 | The gathering's two freezes and the white start are mended in a worker's tree, **not yet committed** (it is finding why its change slows play after the film) | `TASK-FZ1-NOTES.md` |
| F06, F09, B06, B08, W02, W08 | Causes found with a new recorder (`&trace=1`, `node tools/trace.mjs <trace.json> --around T`); W02 and B06 are lines with no voice clip; W08 is `drop()` in `src/kit/soundscape.ts:578` asked by `src/worlds/first-words-sound.ts:168` on the frame control returns | `TASK-DX1-NOTES.md`, `tools/probes/README.md` |
| W12, W05, W13, W07, W09 | A worker has just started on Mira's line and the scene's shots | `docs/briefs/task-MR1.md` |
| P04, P03, P07, P01, P02 | A worker has just started on made lights, the first kite and the page | `docs/briefs/task-LN1.md` |

How defects are kept from now on: `experiments/bellweather-arcade/qa/README.md`. Your ids stay with the defects.

## Part A: close the list (from what you already recorded; no new capture)

In `quality/av4/ODDITIES.md`: add a last column `status` to every row (`open`; or `mended, not re-seen` with
the task's name from the table above; or `cause known` for W02, W08, B06). Then add the three closing parts
AV4 asked for: the ten that matter most, ranked, as they stand now; what is good and must not be lost (with
the time and evidence, as for a defect); what you could not see or hear. Save it before Part B.

## Part B: the level's sound (yours; you can hear, the workers cannot)

Your files: `src/sfx.ts`, `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts`,
`src/worlds/first-words-themes.ts`, and in `src/city/trap-place.ts` **only the `sfx.` calls** (three workers and
the supervisor read the rest of that file as TS1 left it). Not yours now: `src/film/film-sound.ts` (FZ1 is in
it until it reports), everything else under `src/`. Re-read a file immediately before each edit and change
only your own lines; mark each "(task AV5)".

Work in this order; for each, a short clip before and after from a live run, heard by you, saved in
`quality/av5/`, and the row's id in your notes:

1. **The shell's three sounds** (new; stand-ins play now in `src/city/trap-place.ts`: `sfx.hum` and `sfx.swell`
   for the wall, `sfx.ghostHum` for the thin place, `sfx.creak` at the let-go). Wanted, in TS1's words: a low
   held tone for the wall that tightens over the 1.5 s he leans on it, and its let-go as it sets him back; a
   soft airy tone for the thin place giving; the thin place's answer when a bell's ring reaches it. They are
   the Warden's: read `docs/THE-STORY.md` section on him and his voice in the scene. The wall refuses without
   threat; the thin place is the opening he left on purpose and should sound like it wants to be found.
2. **W08**, the cartoon plip after the loss: what belongs on the frame control returns after a loss is not a
   drop of water. Replace or remove.
3. **B03**: several letters landing sound like one padded hit. Each block should be heard, a quick ripple in
   the order they land, wood or stone by your ear, with the small bounce.
4. **P05**: the bed's broad hiss, the same bubble triplet and tearing whoosh recurring with no action, the
   bird's flaps like scrubbing.
5. **N07** and **S02**: the pool's identical dry taps and the same breathy answer at two locks; the seal's
   threat advancing in near silence, its two setbacks sounding alike.
6. **N08**, **G04**, **W03**: the kite's ratchet clicks; the sharp two-note ascent at shell and bell; the low
   ticks in the lab bed; the dome rising almost silently.
7. **V01**, **G02**, **W04**: do not change voices or their processing; write what you hear and what would
   mend it, for the owner. Zip's voice character is Desmic's to choose; 27 of his lines in a whole run have
   no clip at all (`docs/STATE.md`, 22 Dec 12:00), which is known.

Stop Part B when the first five are done and heard, or when your usage for this chat is two thirds spent,
whichever comes first, and write where you stopped.

## Part C: only when the supervisor writes "Part C" in this chat

One whole watch and listen at 844x390 and one at 1920x1080 on the tree as it then stands, as AV4's Part A,
and for every row of the list: `mended` (seen), `still there`, or `changed` (say how); and any new oddity as a
new row with a new id (continue your numbering). That closes the milestone's review.

## Rules (as before)

One game window at a time under the lock `E:/Projects/VibeLearn/_scratch_review/gamelock` (take it with `mkdir`,
release by moving it to `gamelock-done-<time>-av5`; never move a lock you did not take; four workers share it,
so hold it only while a browser of yours is open and wait your turn when it is taken). Close every browser you
open. Chrome muted; no system volume changes. Landscape only. Nothing deleted; no git changes; no voice
generation; nothing uploaded to any outside service; no flow test, check suite or benchmark. Temporary files
under `E:/Projects/VibeLearn/_scratch_review/av5/`, never on drive C. Keep each file's line endings. If the game
says "The graphics didn't come back", stop: it is the machine's memory; close no program, write what you saw.
If a rule here cannot be met, stop and say so; do not work around it.

## Write

`experiments/bellweather-arcade/quality/av4/ODDITIES.md` (Part A, and Part C when asked),
`experiments/bellweather-arcade/quality/av5/` (clips and sheets), and
`experiments/bellweather-arcade/TASK-AV5-NOTES.md` (what you changed file by file, what you heard before and
after, what you could not judge). `npx tsc --noEmit` must be clean and the game must build and start when you
finish.
