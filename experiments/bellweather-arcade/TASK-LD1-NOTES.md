# Task LD1 notes: the wait before the game and the stops inside it

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-LD1.md`. Scratch: `_scratch_review/ld1/` (its `game-*` folders hold a
node_modules JUNCTION: never remove them recursively). Evidence: `quality/ld1/`.

## Tools (tools/probes/)
- `ld1-build.sh <label> [base]`: out/ (names kept) and dist/ (vite, what a player gets). With a base: only this task's files over it.
- `ld1-load.mjs <build> <out> <size> <runs> [--links 1] [--profile 1] [--trace 1] [--site out] [--hand 1|film]`: cold loads over HTTP in a fresh Chrome.
  links: every program (source, who asked), every wait for one, every big upload; profile: the page; trace: the graphics process.
- `ld1-sky.mjs <build>`: the planet's picture old against new, byte for byte. `ld1-tidy.mjs`: what each repaint of the court changed.
- `tools/wholerun.mjs --who ld1 --from film --to scene --no-stills`: the film and two minutes of play; then `trace.mjs --long-frames`.

## NOW (22 Dec, 23:40): code finished, measured; for review
Pair: `game-b2` (HEAD of 20:03: src and index.html, main.ts's first render after the warm-up loop as in e42603d) and `game-a13` (b2 + only this task's
files, their final text). CM1's commit 430cf79 (city.ts, court-place.ts) came after and is in neither.

### The wait, three cold loads each, the card alone (s; quality/ld1/{before,after}-844q/t, -1920q/t)
| | 844 before | 844 after | 1920 before | 1920 after |
|---|---|---|---|---|
| first lit picture (the film's) | 25.8 24.6 23.8 | 16.8 17.2 18.4 | 24.4 24.4 23.9 | 16.7 16.4 16.4 |
| loading page gone | 17.6 20.0 19.4 | 13.0 13.3 14.4 | 19.8 19.7 19.4 | 12.7 12.8 12.7 |
Processor 21 % (844 before), 31 to 71 % (844 after: its third load is the slow one), 25 to 5 %, 7 to 34 %.

Without the picture recorder (`--blind 1`), 1920, one after another late in the evening, loading page gone: `game-b2` 20.2 22.0 19.3; `game-a14` (a13 with
the final stand-in.ts) 14.2 14.6 15.1; the working tree at 22:57 (`game-w1`: CM1's commit and others' unfinished files) 14.3 15.7 15.6. With the recorder on the
tree read 18.2 and 17.2: SB1's typing keeps the page animating, so three times the pictures were taken. Time it with `--blind 1` from now on.

### Frames over 100 ms, the whole film and two minutes of play (ms at film second)
- 844 before 356 at .05, 2327 at .1, 240 at .3, 409 at .3, 1305 at .7; after 315, 191, 261, 468 at .05 .25 .3 .8.
- 1920 before 473, 262, 362, 1790, 187 at .05 .25 .3 .7 1.0, 101 at 110; after 339, 222, 268, 608 at .05 .3 .3 .7, and 104 at 59.8 (the hand-over).
- Every one left but the last stands under the film's black. Runs: {before,after}-film-844q/t, -1920t.

### What page canvases in main memory cost, found by the film runs, and its cure
The page itself is drawn by the same 2D renderer. With no canvas on the card its programs were no longer built by chance during the wait, so a10 had
NEW long frames at 1.9, 3.5 and 59.9 s (268, 164, 212 ms). `src/kit/page-warm.ts` paints each kind once, unseen (at most 2 of 255 in a black corner), during the wait;
the list is `PAGE_LOOKS` in `src/painted.ts`. Chrome's trace names each program: after a13's wait none that takes time is built (`_scratch_review/ld1/labels.py`).
A new gradient or soft shadow on the page needs its line there, or it costs 100 to 300 ms once.

### Rows for the ledger
- **LD1-D1** (open) the hand-over: 104 ms at 1920 in one run, under 100 at 844 (before: under 62). The first draw of the word wheel's piece (`ShaderMaterial#133`,
  pieces-place), built long before, waits in getProgramInfoLog. Not a page program. Cure to try: draw it once unseen in the wait.
- **LD1-D2** (open) the film's first second: 1.2 to 1.5 s of stops under the black, most of it three fading-look programs of people (MeshLambertMaterial, film/cast.ts).
- **LD1-D3** (open) 109.8 s: the Warden's 2048 pictures sent at his first draw, 84 ms (82 to 101 before).

## Every number here
Timing runs: the game alone on the card (the default lock), a fresh Chrome each, card near idle first (the line `card before`).

## Before: where a cold load goes (b0: the working tree before this task; 844x390, recorder on; quality/ld1/before-links, -prof, -gpu)
| what | seconds | where |
|---|---|---|
| the sun's reflection picture: three's PMREM programs built while the page waits, twice (the city's sky probe too) | 1.4 + 2.4 | `lighting.ts`, `gen-probe.ts` |
| the planet's picture | 0.7 to 1.4 | `sky-art.ts` |
| the first picture (one long stop) | 6.3 to 7.2 | of it: textures decoded and sent 3.0; shadow-pass programs built one by one 0.7; the passes' programs one by one 1.2; a second vertex program for everything skinned 1.0 (13 x about 100 ms); the brass of the door 0.45 |
| programs (311 before the first picture, 15 at a time) | about 10 | the compile in `main.ts`, asked again as things arrive |
| the sound's own set-up | 1.0 | `sfx.ts` (the outside reviewer's file; not touched) |
| the film's own warm-up, after the loading screen | 2.0 to 2.6 | `film/cast.ts` (FZ1's): 3 programs of people's fading look, which they get only at the first frame |

## The repaint timers: why (quality/ld1/tidy-log/tidy.json: the court compared before and after each repaint)
At 0.3, 1.5, 4, 10, 20 s and every 30 s. Everything they changed had arrived since the one before (the court kit and the city at
12 s, the Gate isle's trees and lawn at 16 s), except 29 materials the game swapped while loading. From 20 s on they changed ONE thing:
they hid the festival canopy, which the story shows again the next frame (`story.ts`, festival.booth.visible): one frame of a canopy
missing every 30 s. So a repaint on arrival gives the same end.

## Done (code)
- D2 `src/sky-art.ts`: the sines tabulated by row and column. 2,097,152 bytes compared, 0 differ. 1405 -> 110 ms in node.
- D3 `src/kit/prefilter.ts` (new), `src/lighting.ts`, `src/city/gen-probe.ts`, one argument in `src/city/city.ts`: environments given to the
  materials at once, drawn when their two programs are linked and at the latest before the next draw; the generator is kept.
- `src/kit/post-warm.ts` (new), one line in `src/painted.ts`: the post passes' programs built beside the city's.

- D1 `src/city/court-place.ts`, `src/kit/program-gate.ts` (`onArrivals`): the repaint runs once when something its rules are about arrives,
  before the gate asks for that thing's programs, and once as the first picture is drawn. No timer.
- `src/kit/shadow-warm.ts`: begun while the first picture waits; and built against the scene without its fog: three keeps programs apart by
  fog, the shadow pass has none, so every warmed depth program was built twice and the first shadow pass still built its own.
- `src/kit/bone-floats.ts` (new; one import in `src/painted.ts`): bone numbers as floats. With whole numbers ANGLE on D3D11 throws away the
  vertex program built beside the page and builds another at the first draw: 50 to 180 ms for every program that draws a person,
  anywhere in the game (24 of them in before-gpu's trace, every one with `uint4 _uskinIndex`).
- `src/kit/picture.ts` (new), one call in `src/city/city.ts`: the city's pictures decoded on the browser's workers.
- `src/kit/load-ahead.ts` (new), two lines in `src/painted.ts`: textures sent during the wait, a slice at a time, when the card is free.
- `src/city/paint.ts`, `src/surfaces.ts`: two pictures drawn twice with the same seed, now once.
- `src/kit/soft-canvas.ts` (new; first import of `src/world.ts`): page canvases in main memory unless one asks for the card. Chrome's 2D renderer builds a program for
  every new kind of drawing on a card canvas, 130 to 400 ms each, on the thread all WebGL goes through (6 to 8 s and 9 to 10.5 s of a7's load).
- `src/kit/page-warm.ts` (new; `src/painted.ts`): see above.
- FZ1-D5 `src/kit/stand-in.ts` (new) for `Object.create` in `program-gate.ts` and `shadow-warm.ts`: a Proxy that only reads was tried and
  taken back. Three runs each (ht1-hand frames, 844): script a drawn frame 8.8 to 9.5 ms (Proxy) against 9.0 to 11.7 in the film, 10.9 to 13.9 against 11.3 to
  13.8 in play: a small lean its way, inside the runs' own spread. The picture was not compared for this pair alone.

## Asked of FZ1's lines (main.ts, the re-ask loop before 'vl:linked'): IN, made by FZ1 (line 1458 on 22 Dec)
`sweepFaders(performance.now());` after `await new Promise(r=>setTimeout(r,0));`: people get their fading look (another program) only at the first
frame, so the programs asked for them before it were thrown away and three were built one by one in the film.

## The look (quality/ld1)
`same-b2-a10.jpg`: ten fixed views; what differs is moving things, leaf and lettering edges (another 2D renderer's edges) and a woman in red by the lake bed, drawn after,
only her shadow before. `film-b2-a14.jpg`: the film's shots, not at equal times. `tree-film-844-sheet.jpg`: the working tree to the end of the scene. No stills compared at 1920.

## Next
Nothing of this task runs. Open: the rows above; `gather-pieces.ts:97` still makes an `Object.create` scene (one object).
