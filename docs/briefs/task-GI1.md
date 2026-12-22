# Task GI1: the world's signs and marks trust the player

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-GI1-NOTES.md`; write the model you run as at its top.

## Why

Desmic, 22 Dec: "we need to work on some dialogues and **game items** that treat players with respect, explaining
them in story or visuals/ sounds is good, but some dialogues are patronizing, think of art and think of poets,
think of great movie, think of a great game". The lines were done today (RP1, `e1a8388`). The things are yours.

Read `docs/RESPECT-THE-PLAYER.md`, then the table "Things, signs and marks" in
`experiments/bellweather-arcade/TASK-RP1-NOTES.md` (rows RP1-01 to RP1-30: what each tells, what else already
tells it, what is lost without it, a proposal). Most of those rows come from reading code, not from play.

## Above everything else in this brief

Desmic, 22 Dec: "no amount of rule should hinder our creative freedom, this is very imp". RP1's proposals and
the page's list are ways of noticing, not tests. Look at each thing in the running game and judge it as a
maker of a great game would: does the world already say this; would a player miss it; is it beautiful here.
Keep what is alive, change what talks down, and replace a proposal with a better idea of your own whenever
you have one. Explaining through the story, a picture or a sound is good; a label that repeats what the
player is looking at is the thing to lose. The only fixed things are facts: the story as Desmic told it, the
puzzle texts the word engine reads, other workers' files, and that loud progress, the joystick and the say
line stay.

## What to build. See each in the game before the next.

Start with the rows a player meets most, in whatever order your own look at the game suggests:

- **RP1-29** the bell sign's three sentences lettered a second time, large, in the air above the sign (in the
  supervisor's recording it stands over the dark arch from 4:50 to 5:26:
  `experiments/bellweather-arcade/quality/rec/whole-1920-20261222/sheets/video-04.jpg`).
- **RP1-09** the miss marks that flare over a thing for 3.6 s to say why it failed.
- **RP1-10** his line at the dark, the door and the gap coming again every 14 s (`again: 14` in
  `src/worlds/first-words-hud.ts`).
- **RP1-14** the glowing word over each thing in the court, with a copy drifting off every 3.6 s.
- **RP1-13, RP1-12** "Mine now." and the chime for every word met; sparks on every catch and touch.
- **RP1-30** a passer-by's line painted against Zip's own just after he opens something.
- **RP1-20** rings of light at a word source's feet by the pool.
- **RP1-18** the captured flash each time a piece is gathered.

For each one you change: a still before and after at 844x390 and 1920x1080 (look runs, muted, the RTX), and
one sentence on what the player now has instead. If you look at a thing and find it is good as it is, say so
and leave it: that is a result.

Not yours (their owners are working there today; note what you see and pass it on in your report):
RP1-16 and RP1-19 (the shell and the wheel: TS2), RP1-07 and RP1-04 (the page and the fan of words in play:
LN1), RP1-02, RP1-05 and RP1-26 (the ring, the walking hint, the lab's names: SB1), RP1-23 (the camera: CM1),
RP1-27 (the pause menu).

## Whose files

Yours: wherever these things are drawn and timed, outside the files below; mark every line you change in a
shared file "(task GI1)". Held by others today, so keep out or keep to one small marked line and say so:
`src/city/play.ts`, `src/dream/*`, `src/city/play-place.ts` (LN1); `src/city/trap-place.ts`,
`src/city/pieces-place.ts`, `src/kit/gather-pieces.ts`, `src/worlds/first-words-pieces.ts` (TS2);
`src/hud-world.ts`, `src/film/lab-first.ts`, `src/title-first.ts`, `src/kit/air-letters.ts` (SB1); the follow
camera in `src/main.ts`, `src/kit/lens-glide.ts`, `src/city/way-dress.ts` (CM1); boot, loaders and warm-up
(LD1). If a row cannot be done without one of those files, stop on that row, write what the change would be,
and go to the next.

## Hard rules (the environment brief has the rest)

- No git changes, no voice generation, no subagents, no outside services, nothing downloaded, no `npm install`.
- Move, never delete. Keep each file's line endings.
- Build your own copy with a `tools/probes/gi1-build.sh` in the pattern of the other tasks' build scripts; look
  runs only (`VL_LOOK=1`), never a number from them; stop only processes you started, by their id.
- Checked by: `npx tsc --noEmit` clean, the build succeeds, the game starts, you watched each change on the RTX
  at both sizes. Not run: the flow test, `npm run check`, benchmarks.
- A defect you find and do not fix gets an id `GI1-Dn`, the build, the time, the size and a still in your notes.

## Report

What a player now meets instead of each thing you changed, with the still paths; what you left and why; what
you could not see (touch, sound, true speed); rows passed on to other owners.
