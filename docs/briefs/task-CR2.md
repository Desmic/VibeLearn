# Task CR2: a fresh read of today's code for faults (read only)

22 December 2026. Supervisor: Claude. Owner: Desmic.
Write `docs/reviews/CODE-REVIEW-CR2-20261222.md`; write the model you run as at its top. Change no other file.

## Why

Five workers' changes landed today, reviewed by stills and a type-check only; several shared files and were
split by hand. Nobody has read the code for faults. The game is `experiments/bellweather-arcade` (three.js +
TypeScript); read `docs/START-HERE.md` sections 1, 3 and 4 first.

## What to read

`git show` (read-only git is allowed: `log`, `show`, `diff`, `blame`) for these commits, oldest first:
`dfad764` (TS1, the shell answers him), `b8025c6` (SW3, dropped words), `be14860` (DX1, the recorder and
`held()`), `a04530b` (PS1, the pool and the seal), `d8fe79e` (HT1, the hand-over, bells). Each has notes
(`experiments/bellweather-arcade/TASK-<X>-NOTES.md`) saying what it meant to do. Read the changed code in the
files as they stand now, with enough of the surroundings to follow a call.

## What to look for

Faults a player or a later worker would meet, each traced through the code until you are sure or can say
what would settle it:
- state that can stick: a flag, timer, listener, hold on the camera or on his control that one path sets
  and another path (a loss, a skip, `film=0`, a second visit, the shell closing early, the page hidden)
  never clears; listeners added again on every call;
- things made every frame or every call and never freed (geometries, materials, textures, canvases, DOM
  nodes), and anything that grows with play time;
- wrong arithmetic or units, off-by-one in word and letter indexes, a comparison the wrong way round,
  `undefined` reaching a calculation, a division by a length that can be zero;
- two tasks' lines in one file that undo or fight each other (`src/city/play.ts`, `src/first-run.ts`,
  `src/main.ts`, `src/worlds/first-words-run.ts`, `src/kit/gather-pieces.ts`);
- the recorder and `held()` costing anything when `trace` is off, or changing what the game does when on;
- kit code (`src/kit/`) that names game content, and game rules written as special cases in code that should
  be data in `src/worlds/`.

Not wanted: style, naming, formatting, missing tests, praise, guesses. A fault you cannot trace to lines is
listed separately as a question.

## Rules

Read only: no edits outside your report, no git command that changes anything, no game runs, no builds, no
subagents, no outside services. `npx tsc --noEmit` may be run.

## Report (the file, and the same in brief as your final message)

A table, worst first: id (CR2-01...), file and line, what goes wrong and when (the player's or worker's
steps that reach it), how sure (traced / likely / question), the smallest mend. Then what you read and what
you did not.
