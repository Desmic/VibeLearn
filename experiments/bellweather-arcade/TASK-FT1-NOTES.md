# Task FT1: his feet (start, stop, turn, run). Notes

**The page to try by hand: `experiments/bellweather-arcade/tools/probes/ft1-page.html`.** Double-click it (or drag it into a browser window). One file, no server, no network.
- Drag anywhere with the mouse or a finger: that is the stick (the game's own reach, dead zone and following base). Or arrow keys / WASD; Shift walks.
- `T` goes round "New walk", "Today's walk", "Both at once" (grey: today, blue: new). `R` puts him back in the middle. "Numbers" opens the sliders; the line under them lists what you changed, to copy to me.
- One paving square is a metre. Two posts on the left, a wall on the right, and the edges stop him.
- After a change to `src/kit/stride.ts` or `src/worlds/first-words-stride.ts`: `node tools/probes/ft1-page.mjs` writes it again.

**The speeds: `STRIDE_SPEEDS` in `src/worlds/first-words-stride.ts`: walk 1.5, run 4.8 m/s** (before: 1.42 with Shift, 3.15). Read the name, not the number. A key alone gives the jog, `STRIDE.jog` 3.2, for .3 s,
then opens into the run over .8 s. `stride.velocity` gives his velocity to a leap, `stride.carry(vx, vz, x, z)` takes it back on landing. A pad or any other hand feeds `{ x, z, amount }`.

Model: Opus 5.6 (claude-opus-5-6). Started 23 December 2026, evening. Brief: `docs/briefs/task-FT1.md`; handed back in two steps. Port for the trial copy (step two): 8086, not yet used or checked as free.

## For JG1
- The run is **4.8 m/s** (unchanged since JG1 set the glide to 5 m/s, never slower than the run he opens it from). If it changes it is written here first.
- Into the air: `stride.velocity` (x, z, m/s). On landing: `stride.carry(vx, vz, x, z)`; a landing faster than the run is kept and eased down (11 m/s2), not cut. While he is in the air do not call `step`.

## For SD1
- The same lines stand at the end of `TASK-SD1-NOTES.md`: `STRIDE_SPEEDS` (walk 1.5, run 4.8), carried above `STRIDE_SPEEDS.run + 1.2`, a step's weight by `STRIDE_SPEEDS.run`, `BODY.run` 3.4, and the one call
  straight after `clock += dt;` in `runSound`, which stands in `src/worlds/first-words-sound.ts` (not in `living-sounds.ts`). SD1's rule makes no step above the run plus 1.2, so 6.0 m/s: at 4.8 he is under it.

## Done (step one, no game window)
- `src/kit/stride.ts` (`createStride`), `src/worlds/first-words-stride.ts` (`STRIDE`, `STRIDE_SPEEDS`). Neither imports anything at run time: they can land on their own.
- `tools/probes/ft1-lib.mjs` (today's walk, the moves, the patch reader), `ft1-plot.mjs`, `ft1-page.mjs` + `ft1-page.html`, `ft1-body.mjs` (`measure`, `takes`), `ft1-motion.patch.txt` (a trial change to his body, laid over in memory only).

## Done (step two: the turn at `src/main.ts`, through JB1's joined build; no window, no build of my own)
- **`tools/probes/ft1-wire.py`**, one file changed: `main.ts`. `<src> --check` writes nothing; `<copy>/src` writes in a build copy; `<src> --to <file>` writes the wired file elsewhere.
- **Order:** after MI1, RD1, HN1 and best after JG1. With JG1's leap in the file it also hands his speed over (the leap's `walk:3.15` becomes the run; `carry` in every frame the leap has him, so he lands running).
  If JG1 goes in after FT1: `ft1-wire.py <copy>/src --leap` afterwards, or he comes to rest at each landing.
- **What must land with the two stride files: nothing.** The wire needs both of them to be there first. **With or before the wire:** the gaits of his body ("For ZM1") and SD1's steps.
- In `move()`: keys open from the jog into the run, Shift walks, the stick's reach is the pace, a tap runs him there and he comes to rest on the spot, a board on the way (`arriveSpots`) slows him from the run.
  A card, a scene, the film and a ride leave him no speed. The thing he walks into hears a push only while something is pushed. `?stride=0`: today's walk, by today's own lines.
- **`tools/probes/ft1-move.mjs <wired main.ts>`** runs the wired `move()` by itself against stand-ins (flat ground, one wall). Results under "Checks of step two".

## Checks of step two (24 December, just after midnight; `_scratch_review/ft1/wired/`)
- `--check`: every place found in today's `src` and in JB1's joined tree `_scratch_review/jb1/chain/src` (MI1, RD1, FG1, HN1, ZM1's glue and JG1 in it), there with the leap's two lines.
- `ft1-move.mjs` on today's file (`move-today.txt`), all as meant: run 4.8, Shift 1.5, a stop from the run in .48 m, a tap 5 m off reached in 1.3 s and 2 cm off the mark, round two corners, a tap behind him, a board on the way (stands before it .5 s),
  at 60, 30 and 20 frames a second; the wall, a card, a ride's end, ground he cannot stand on, thrown round, at 60. `stride=0` gives 3.15, 1.42 and a dead stop.
  Stand-ins: the older slide by probing, not the city's `slideAlong`; no leap, no trap, no camera, no steering help.
- The same on the file wired from JB1's joined tree (`move-joined.txt`), the leap itself left out: all as meant.
- Type checks of both wired files, read against their own trees: clean (`tsc-today.log`, `tsc-joined.log`, both empty, exit 0). They cover `main.ts` and what it imports. With the mended `stride.ts` and both ways of the body patch: clean again (`tsc-patch.log`).

### After the first review of the landing (24 December)
- `through` stayed low after a wall: his next start was held at 1.2 m/s for its first frame (at 20 fps 1.2, a fresh start 1.8; at 60 fps it did not show). Now it is over once he stands.
- Let go while his body was coming round, then pushed again: his way jumped by up to .73 rad in a frame. Now he comes to rest first (at most .05 s from 1.6 m/s); the most is .29, his own turn.
- Both stand in `ft1-move.mjs`: it fails on the file before (`_scratch_review/ft1/stride-before.ts`) and passes now. `ft1-page.html` is written again with the mended walk.
- `quality/ft1/body.jpg` is drawn again: its header and rows say that "new" holds the trial body.

## For ZM1: what must change in his body, before my walk or with it (24 December)
**Take the blocks of `tools/probes/ft1-motion.patch.txt` that are NOT headed "stop" (the gaits), into `src/zip/zip-motion.ts`. Leave the "stop" blocks out.** `ft1-wire.py` touches `main.ts` only: nothing of this comes with it.
What the gait blocks do, each with its reason:
1. `GAIT`, `HIP`, `DOWN`, `isDown`, `ground`, `RUN` (new, over `CLIP_BONES`) and `let gait`: how far each clip carries v5, and when its foot is down.
2. `smooth`: 14 instead of 8 while he gathers speed: his legs are there when he starts. (`dv`, `slide`, `restAt`, `off` come along unused; they are the stop's.)
3. The weights: `Sprint` opens above the jog between 3.4 and 4.6 m/s. `Sprint` must be among the clips he is given.
4. The three `timeScale` lines become one clock by the ground really covered, slower while a foot is down.
5. **The opened stride (`M.stride`, .22) is off where there is a `Sprint`. This is the mend of FT1-D1.**
6. Smaller: `M.pivot` shorter while he goes, `M.fwd` 1.6 times at a start, half the run's lean for the sprint.

Measured 24 December (`_scratch_review/ft1/takes4.log`): bones only, v5's low model, 60 fps, no walls. Slip is what a foot within 3 cm of the ground moves along it, cm a landing, mean (most).

| | today | new walk, body as it is | **new walk, gaits only** | new walk, whole patch |
|---|---|---|---|---|
| middle of the stick; rim | never touches, 4.6 and 4.7 cm up | never touches, 4.5 up | 11.6 (23); 10.5 (11) | 11.6 (23); 9.3 (15) |
| a stroll | 76 (87) | 44 (58) | 19.5 (22) | 19.5 (22) |
| let go at the rim | 22.5 (38) | 32 (55) | 15.3 (28) | 15.9 (45) |
| let go in the middle (.7) | 23.7 (36) | 18.3 (44) | **30.4 (51)** | 51.5 (93) |
| let go at a stroll | 57 (119) | 38 (85) | 25 (41), stop not acted | 36.5 (58), stop acted |
| thrown round | never touches | 60 (102) | 34.5 (134) | 21 (47) |

- Still open with the gaits only: letting go in the middle slips more than today, and a sole goes 5.5 cm under the ground there (6 when thrown round; today 2.2). The planted stop (`held`, `legs`, `front`) was made for a stop in one frame; mine takes .22 s and
  .48 m, so the foot is put down while he still slides. The mend is to put it down for the place he will stand in; the "stop" blocks try that and are not good enough. Lock it by `ft1-body.mjs takes`.
- Without the gaits he runs at 4.8 m/s on the jog clip, played 1.5 times as fast as today, feet off the ground.
- Nobody has seen any of it moving. Both ways of it (gaits only, whole) type-check clean over today's `zip-motion.ts`, ZM1's own lines in it (`_scratch_review/ft1/wired/tsc-patch.log`).

## Shots for the joined run (both sizes: 844x390 with touch, 1920x1080 with keys)
Address: the first level's own with `film=0&music=0&voices=0&quality=high` (body v5, the default since 23 December 23:53). Wait until the court is dressed; he stands at about (-1.2, 5.6). The player's own camera, except where a side lens is asked for.
Best as film, 30 pictures a second: whether it is smooth cannot be judged from stills. The stills below are the least.
1. **Walk:** Shift and W held 2 s. Three stills .2 s apart in the last second; the middle one also from the side (lens 3 m to his right, .5 m up, looking at his hips).
2. **Jog:** W, stills at .1, .2 and .3 s after the press. At 844x390: the stick half way for 1.5 s, three stills .15 s apart, the middle one from the side too.
3. **Run:** W held 1.5 s; three stills .1 s apart, the middle one from the side. Does a sole touch the ground (FT1-D1)? Does the camera keep him where he was in the picture (it trails him by about .48 m, .32 before)?
4. **Stop:** let W go at the run; stills at .05, .1, .2, .35 s. At 844x390 also from half stick (the patch's bad case). Does he slide on planted feet?
5. **Turn:** at the run, D as well for 1 s, then W and D away and S at once; stills at .1, .2, .3, .45 s after S. He plants, goes on about .4 m, comes round, never runs backwards.
6. **A wall:** run into the rail and hold 1 s, then slide along it at a slant. One still each. **A tap** on the ground 5 m off: one still as he comes to rest; is he on the mark?
7. **The leap** out of the run (Space), landing with W still held: stills at the landing and .1 s after. No pause on landing.
8. The same as 3 and 4 with `stride=0`, one still each, to set beside.
Numbers wanted beside them, read each frame: his position and `rotation.y` (`_vlDebug`/the build's own hook) through 3, 4 and 5; the frame time is JB1's.

## Next
- Read the joined run's pictures and numbers; then the sliders of the page. From rest pushed sideways he drifts .2 m the way he faced (`turnSlow`).
- For JG1: standing on top of a thing his own walk there is the old one (whole pace at once, now 4.8). `src/worlds/first-words-high-place.ts` `HIGH_GUESS.walk` still says 3.15.

## What the body measurement found (table: `_scratch_review/ft1/body-table.txt`; report: `_scratch_review/ft1/report-1.txt`)
- **FT1-D1. Today, when v5 jogs, his feet do not touch the ground.** The sole's lowest point in a whole jog cycle stands 8.5 cm over it; the cause is the opened stride (`stride: .22` in `ZIP_V3_MOVE`),
  without it the same clip touches at .6 cm. (Moving at 3.15 m/s, unforced: 4.6 cm, `_scratch_review/ft1/takes3.log`.) In `zip-motion.ts` as it stands, body v5, low model, bones only (`_scratch_review/ft1/measure.log`, 23 Dec). Nobody has looked at it in the game.
- The jog clip's foot goes back under him 5.2 m a cycle while it is down, the `Sprint` clip's 5.64, the walk's 1.25; the clips last .93, .67 and 1.33 s. At today's pace the feet skate. The patch slows the
  clock while a foot is down and makes it up in the air. Whether that looks smooth can only be judged moving, in step two.

## From SD1, 24 December (task SD1): his steps follow your speeds. Unheard and not run
- Your three changes are in: `src/city/living-sounds.ts` reads `STRIDE_SPEEDS` (full weight at `run`, carried above `run + 1.2`), and `BODY.run` is 3.4. Nothing for you to call but the one line in `runSound`,
  `src/worlds/first-words-sound.ts`, straight after `clock += dt;` and before the early returns:
  `tickLivingSounds(dt, s, materialOf); /* (task SD1, FT1) */`   with   `import { tickLivingSounds, madeSound } from '../city/living-sounds';   // (task SD1)`
- They belong together: on today's walk (3.15 at the most) every run would now sound half as heavy and never count as a run. Land them with your walk.
- The step rule has not run on your new body, at 4.8 m/s or on a slope. A stride there must keep one foot's landings over .16 s apart and the two feet's over .07 s.
