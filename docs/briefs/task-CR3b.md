# Task CR3b: a code read of what landed on 22 and 23 December

23 December 2026. Supervisor: Claude. Owner: Desmic. You read; you change no game file.

## Why

Twelve tasks landed in two days, each watched only in its own scene, most as look runs, none read by a
second pair of eyes. The last code read (CR2, `docs/reviews/CODE-REVIEW-CR2-20261222.md`, at commit
`d8fe79e`) found faults nobody had seen on screen. Do the same for what came after it.

## What to read

`git diff d8fe79e..HEAD` and the files as they stand, for Zip and what is drawn on the picture: `src/zip/`, `src/kit/cell-skin.ts`, `cell-motes.ts`, `cloth-strip.ts`, `living-patterns.ts`, `src/worlds/zip-*.ts`, `src/hud-world.ts`, `src/guide.ts`, `src/occluders.ts`, `src/canopy.ts`, the camera and `tickSayings` in `src/main.ts`, `src/people/`.
Other workers are editing some of these files today: read the committed text (`git show HEAD:<path>`) so you
review what landed, not a half-made edit.

Read CR2's file first for its form and so you do not repeat it, and
`experiments/bellweather-arcade/qa/found-20261222.md` so you know what is already listed. Then hunt for real
faults a player would meet or that will bite the next worker: a state that can be entered and never left; a
timer or listener never cleared; a thing counted twice; a path that only works at one screen size, on one
tier, or when things load in one order; work done every frame that should be done once; a mend that undid an
earlier mend; a switch (`?x=0`) that no longer turns its thing off; sound nodes never released. For each,
trace it far enough to be sure, and say how sure you are.

## Hand back

One file, `docs/reviews/CODE-REVIEW-CR3b-20261223.md`, in CR2's form: each fault with an id
(`CR3b-01`...), the file and line, what a player would see, how sure you are (certain, likely, to check),
and the smallest mend. Most serious first. End with what you read and what you did not. Nothing was watched:
say so at the top. No git command that changes anything, no builds, no game window, no subagents.
Final report to the supervisor: the five most serious, one line each, and the file's path.
