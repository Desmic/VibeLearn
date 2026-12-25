# Task TG1: the title glitches through to the world

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-TG1.md`. 25 to 26 December 2026.

## Done
- `src/last-look.ts` (new): the picture (960 px at most, JPEG), read straight after a drawn frame. Asked for when the save is written (a new place at the next frame, else at most every 20 s) and once more as he leaves. The hand signs (`hand-mark`, `sign-F`) are left out: in play it waits until they are gone, on leaving it draws one frame without them. Key `bellweather.first-level.look.v1`.
- `src/save.ts`: the key, `levelSaved.told`, a cleared save takes the picture with it. `src/main.ts`: one import, one call after a frame, one wiring line. `src/title.ts`, `src/style.css`: the world in the tears.
- Nothing kept: one frame of the live city behind the title from the film's first sight of the court (the last key of its shot `rise`), in memory only.
- `__vlTitle.glitch(strong, holdMs)` fires one; `__vlTitle.world` says 'kept' or 'opening'.
- `tools/probes/tg1-build.sh`, `tg1-look.mjs`, `tg1-sheet.py`.

## Seen (RTX, build b-98e57a8fd48e, 844x390 and 1920x1080, sheets in quality/tg1/)
Nothing saved; the morning left; the quiet court left (`run=warden&keep=1`); the picture gone after "Start a new training run" (changed since: see the mends).

## Not seen
The glitch moving, by a person; the sound by ear; a phone; Medium and Low; reduced motion; storage refusing the picture; the cost of taking it on a quiet machine; a place past the quiet court.

## Next
Nothing open. If wanted: the cost, in a timing run.

## Mends after the review (26 December, build b-473cab960c2c, 1920x1080, `quality/tg1/1920-mends.jpg`, `tools/probes/tg1-mend.mjs`)
- P1: `touch-mark` is among the signs left out (four of them found in the scene; one standing in a picture was not tried).
- T1: no world on the black once the monitor goes out (`.leaving .title-world`).
- T2: the console line lies over the world in the glass.
- T3: the picture lives as long as its save; Start no longer clears it. Start, left in the film, back: Continue and the glitch both have the old place.
- Cost, INDICATIVE ONLY (a look run, shared card): 11 to 18 ms of script on the one frame, nearly all of it in the browser's `toBlob`; the write 0.3 to 0.6 ms, about 1.2 s later.
