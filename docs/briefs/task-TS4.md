# Task TS4: the shell and the seal never refuse a player without a sign

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-TS4-NOTES.md`.

## Why

The hardest thing for a player in this level is to be right and be told nothing. Desmic, 22 Dec: "some
dialogues are patronizing, think of art and think of poets, think of great movie, think of a great game"; the
same respect covers a puzzle: a player who is ahead of the game must be met, not ignored.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

- TS2-D4 (high): "bell" said at the thin place before the gardener lends the word only drops letters; a player
  who guesses the answer early is refused with no sign why.
- TS2-D1, TS2-D2, TS2-D3: the lens at the shell (looks at the paving and misses the opening; ends behind the
  arch's pillar or in a passer-by's hair; was outside the shell when it opened).
- TS2-D5, TS2-D6: the sign's floating words return beside the bell frame; the picture's pane covers a passer-by.
- D1222-06: the seal's third exchange can run on for minutes if the door is touched again and again.
- SN2-D5: hidden stray sparks may chime and show "Stray spark" from nowhere in the new run (`src/story.ts`
  near line 2140).
- D1222-55: a stray background swish after the last answer.

## Yours to change

`src/first-run.ts` (the parts after the Warden's scene: the shell, the bell, the words coming back),
`src/city/trap-place.ts`, `src/city/seal-place.ts`, `src/worlds/first-words-run.ts`, and the one place in
`src/story.ts`. If the whole level's route or timing changes, update `tools/wholerun.mjs` in the same task.
The Warden's scene itself (its staging and faces) is task MF2's.

