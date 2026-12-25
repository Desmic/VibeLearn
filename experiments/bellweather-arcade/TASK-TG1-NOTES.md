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

## W1226-JB1-09 (26 December, build b-8d3cc42b19bb, `quality/tg1/first-strong-844.jpg` and `-1920.jpg`, `tools/probes/tg1-first.mjs`)
- The eyes wait for a picture that is on its way (`due`), 10 s at most. The first picture of the city is taken after its second frame and used as drawn (no JPEG); taken again after 60 frames. A picture kept with a save is untouched.
- Weak tears go on without the world while it waits.
- Seen: a weak glitch still running when the strong one starts ends its tears early: TG1-D1, below.

## TG1-D1 (26 December, build b-367cca19ee5e, 844x390, `tools/probes/tg1-overlap.mjs`, logs in `_scratch_review/tg1/ov-after/`)
- Mended in `src/title.ts`: a new glitch cancels the old one's end timer (`ending`).
- Forced overlap, a weak tear 60 ms or so before a strong one. Before (b-8d3cc42b19bb), six of six: strong tears 132 to 282 ms, not 520. The hold of the eyes was 1.5 s already; the first report's "cut to half a second" was wrong.
- After, six tries: four ran whole (tears 530 to 558 ms, hold 1519 to 1582 ms). The other two were cut by the title's own next weak tear: TG1-D2.

## Open rows
- TG1-D3: Start's own two strong glitches do not wait for a picture, so a new player who presses in the first second after the city is ready may see no world in them. Left as it is (coordinator, 26 December).

## TG1-D2 (26 December, build b-77b31fe1cb13, `quality/tg1/overlap-hold-844.png`, log in `_scratch_review/tg1/ov-d2/`)
- Mended in `src/title.ts`: a weak glitch does nothing while the eyes are up (`.watched`), so one that starts during the strong tears or the hold no longer wipes them.
- Forced at 844x390, a weak one before, one during the tears and one during the hold: six of six whole (tears 529 to 645 ms, hold 1513 to 1598 ms).
