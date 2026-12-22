# Task PL1: the play holds: no way through a shut door, nothing judged twice

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-PL1-NOTES.md`.

## Why

A code read of the last two days' work (`docs/reviews/CODE-REVIEW-CR3a-20261223.md`; nothing in it was
watched) found faults in the play that no worker saw on screen. The worst let a player through the shut
door without solving anything: the Warden's trap, which is the level's lesson, can be skipped by typing a
sentence. Each of these is a place where the game stops being fair or stops answering the player.

## What was found

Read the review's rows CR3a-01 to CR3a-12 and its four questions. For each: first make it happen in the
running game (a look run, a still), because the review only read the code; then mend the cause, not the
symptom; then show it no longer happens. If a row cannot be made to happen, say so and say why.

- CR3a-01, CR3a-02: letters as stepping stones, or a thing judged at the gap behind, carry him through the
  shut door. The door must hold against everything except what the game means to open it.
- CR3a-03: a ride after the seal flies him 50 m back to the court and the Gate scene can play without him.
- CR3a-04, and the doubled failure counts in 01 and 02: a row from the wheel is judged twice; a right row can
  be seen to fail before it works.
- CR3a-05: after the seal, a making with the wheel does not count as his first words.
- CR3a-06: the supervisor's decision: a light left standing beside the dark counts when he comes back to
  it (a right answer already standing there is still right); a bell does not ring itself. Mend the comment
  to say what the code does.
- CR3a-07 to CR3a-12, and CR3b-04 (`src/zip/zip-senses.ts:72` with `src/city/play.ts:169`: at the 28-thing
  limit Zip stops answering his own makings; mend it on the play's side if you can, by what the play tells
  him, and say what task ZM1 must change on his side if not).

## Yours to change

`src/city/play.ts`, `src/city/pieces-place.ts`, `src/dream/` where a mend belongs there. Others are in
neighbouring files today: TS4 has `src/first-run.ts` after the Warden's scene, `src/city/trap-place.ts` and
`seal-place.ts` (CR3a-03 needs `toGate()` to end a ride: make that one small marked edit in
`src/first-run.ts` yourself); SB3 has the words drawn on the picture; ZM1 has `src/zip/`. Re-read a shared
file just before each edit of it. If the whole level's route changes, update `tools/wholerun.mjs`.
