# GP1: review for landing (24 December 2026)

**Verdict: land with notes.** The two game files are new, complete, and need nothing unlanded to compile. Nothing in the checkout calls them, so today's game does not change. The notes below concern the day the wire goes in.

Judged by reading only. No program was started.

## What I read and looked at

- `TASK-GP1-NOTES.md`, the brief, `report-1.txt`, `report-2.txt`, `tsc2.txt` ("tsc exit 0").
- Whole: `ground-paint.ts`, `first-words-ground.ts`, all of `tools/assets/groundview/`, all four `gp1-*` probes.
- Beside them: `court-place.ts` and its diff, `painted.ts`, `facade.ts` (the old floor), `paving.ts`, `ground-ripple.ts`, `film/cast.ts`, `quiet-isles.ts` (start), and the wire scripts of LT1, PT1 and TQ1.
- Notes of JB1 and WL1, for the joined build and the dashes.

`INDEX.txt` names GP1 in no changed known file. So there are no hunks to sort and none are mixed.

## The sheets

- `quality/gp1/gp1-ground-3.jpg`: dark violet slabs, a broken vermilion sweep, peach sun with sharp leaf edges, beside paintings 34 and 37. It bears out the notes: same colours and same darkness (36 on the sheet; the notes measure 35 for the painting, the task text says 34). The shade is more solid than the paintings' dapple, as the notes say. The page's things are stand-ins.
- `quality/gp1/gp1-sweep-colours.jpg`: the four sweep colours; vermilion reads most like the paintings and hardly parts from the stone in grey, as the notes say.
- `quality/gp1/gp1-ground-2.jpg`: an earlier state with many small sun pieces over the sweep, since given up.
- JB1's sheets of the joined build at 844x390 (`quality/jb1/walk-844-openingfilm-1.jpg`, `walk-844-rest-1.jpg`, `walk-844-rest-2.jpg`, `shots/fr1-844-1.jpg`): **the new ground is in the running game there** and holds together from the film to the gate, with the tree's shade on it. GP1's line "nothing here has been seen in the game" is therefore out of date. The wet places read there as dark blue ovals, close to holes: the weakest part.

## Files

| File | Land? | Why |
|---|---|---|
| `src/city/ground-paint.ts` | whole | new, GP1's; imports only three and its own data |
| `src/worlds/first-words-ground.ts` | whole | new, GP1's; data only. QI1's `quiet-isles.ts` line 6 imports it |
| `tools/assets/groundview/index.html`, `main.ts`, `vite.config.mjs` | whole | the test page; outside the type check. It builds only once PT1's and LT1's files are in |
| `tools/probes/gp1-page.mjs`, `gp1-page.sh`, `gp1-sheet.py` | whole | tools |
| `tools/probes/gp1-wire.py` | whole | tool; refuses anything but a build copy |
| `docs/briefs/task-GP1.md`, `TASK-GP1-NOTES.md` | whole | papers |
| `quality/gp1/gp1-ground-3.jpg`, `gp1-sweep-colours.jpg` | whole | the sheets the notes name |
| `quality/gp1/gp1-ground-2.jpg` | keep out | an earlier state, replaced by sheet 3 |

No line-ending trouble can show in a diff here: every file is new.

## The special points

**Line 22 of `ground-paint.ts`** is a comment: "a slanting piece in some of the cells: four sure sides, no two alike (much: 0 none, 1 nearly all)". It explains `gpiece` on the next line. It stands inside the text of a shader (a backtick string, lines 18 to 26), so a backtick in it would end the string early. It has none now. I have not seen the earlier wording.

**What must land with it.**
- The two source files: nothing.
- The wire (the day it is used): PT1's great tree must be in, because `falls: []` leaves the ground with no leaf shade of its own and it overwrites the court's old painted shade. TQ1's `crown` goes in the same landing, for the other things under the tree; the ground itself already ignores those two circles.
- "For the owner of painted.ts": LT1's one line `styleTex.clone = () => styleTex` answers it. It is not needed for the ground, which binds the live texture itself. It is needed so the rest of the court follows a change of light at the same time.
- TQ1's `cloud` goes after LT1's wire, or the ground wipes the cloud's shade.
- "For FG1": no line. The ground takes the sun's shadow map in the usual way (`receiveShadow`, line 241). True by reading.

**The wire.** No value is read before it is made: `ground` is made before the first `tidy()`, and `gpAt`/`gpV` before the first tick. JB1's joined build b-0d357857aa24 started with it.

**Tiers.** The same shader, colours and shapes on every tier. High, Medium and Low differ in map size (2048, 1536, 1024 on the long side) and Low has 60 % of the leaves. By arithmetic the maps are 36.6, about 20.6 and about 9.2 MB, plus about 5.6 MB for the boughs' picture on every tier. So the look is kept, but Low pays the full price per pixel on a surface that fills the bottom of the screen. No time was measured on any tier, and I found no picture of this ground on Medium or Low.

**The black dashes (HA1-R25).** The new ground has joints, but only painted ones: a soft violet line in one flat surface with mipmaps. There is no gap, no slab side and no second layer at them, so nothing dark can show through. `cover` also hides the tiles, and the wire hides the light path the dashes were traced to. I expect the dashes in the paving to go. That is not proof: WL1 says the cause is still unknown and took its slab-side guess out, while GP1's notes still give that guess as the cause. The dotted lines along the channel's kerb are another thing and stay.

## Defects

None blocks landing. The first three matter only once the wire is used.

1. **Fix next round.** `tools/probes/gp1-wire.py` line 20 with `src/film/cast.ts` line 349. In the film, the plates that rise as Zip lands wear a picture of the ground. The film finds the ground by the mark `userData.oaPave`. The new ground has no such mark, and `cover` hides the old tiles that do. What is left is the pale base under them (top at .12). State: wired build, film, .3 s before he lands. Result by reading: pale cream plates rise out of violet ground, and the sweep is missing from them. Mend: the wire marks `ground.mesh` with `oaPave` (nothing in `restyleAll` walks over it).
2. **Fix next round.** `src/city/ground-paint.ts` lines 225 and 235 to 237. The light given back in shade (`lift`, `sweepLift` .7), the picture in the wet places and the gold thread are fixed amounts that no light scales. State: LT1's `taken` scene, or dusk. Result: the sweep keeps most of its brightness and the puddles hold a morning's blue and crimson while the light falls. In `walk-844-rest-1.jpg` (stills 15 and 19) the sweep stays vivid vermilion while the people have gone grey. If that is wanted, say so in the data; if not, scale it by the mood.
3. **Fix next round.** `src/city/ground-paint.ts` line 243 and the wire. The two maps are painted in the first picture that shows the ground, and their two programs are built then. Nothing calls `ground.paint(renderer)` ahead, though report 1 names it as the way to move the hitch behind the loading card. State: first picture of a wired build. Result: one stop, length not measured.
4. **Nit.** `tools/probes/gp1-wire.py` lines 24 and 25. Zip's last place starts at (0, 0, 0), so his first speed reads as 9 m/s, and any jump of place does the same. Result: leaves within .75 m of him fly up though he stands still. His height is not asked either, so a leap over leaves stirs them.
5. **Nit.** `src/city/ground-paint.ts` lines 262 to 265. A stirred leaf has no bounds and always comes to rest at the paving's height. State: he runs past leaves that lie just outside the channel's .62 m clear strip. Result: a leaf can come to rest over the water or inside a bed.
6. **Nit.** `src/worlds/first-words-ground.ts` line 59. The puddles take the crown for a circle of 7 m round the trunk. PT1's longest bough reaches about 12 m east of it. State: the puddle at (2.5, 2.3). Result: it holds sky where leaves hang above.
7. **Nit.** `TASK-GP1-NOTES.md` lines 5 and 36: the two statements that are out of date (not seen in the game; the cause of the dashes).

## Owner's standing points

Nothing here speaks, adds a button, moves the story or takes input. No new spoken lines, no reworded lines, no third-party files, no secrets. No new facts about the world beyond the look of the paving.

## Not verified

- Any type check of these files against the committed tree alone (GP1's own check covered the whole working copy; by reading the imports are satisfied).
- Motion: shimmer, puddles sliding, leaves stirring.
- Medium and Low; milliseconds on any tier; the length of the first hitch.
- The new ground in the running game at 1920x1080, and close to the lens at full size (JB1's sheets are small 844x390 stills).
- The dashes at 844x390 with the new ground, at full size.
- Defect 1 on a still of the landing itself.
- That `cover` hides every old layer on every start (`gpCovered` was never printed in what I read).
- Repainting after a lost graphics context.

## Second reader

By reading only; no program was started. Read whole: the two source files, the test page, all four `gp1-*` probes, the notes, the brief. Beside them: `court-place.ts`, `painted.ts`, `film/cast.ts`, `kit/ground-ripple.ts`, the floor in `facade.ts`. Looked at `gp1-ground-3.jpg` and JB1's `walk-844-rest-1.jpg` and `walk-844-rest-2.jpg`.

1. **Holds.** The film's plates miss the new ground. `cast.ts` 349 gathers only visible meshes marked `oaPave`, and `ground-ripple.ts` `picture` draws nothing else. Only `restyleAll` sets the mark, on the old court group and the promenade; the new ground is under `court-place`. `cover` hides the tiles (.118 to .130) and leaves the pale floor (.07 to .12). Not seen on a still of the landing.
2. **Holds, worded a little strongly.** `ground-paint.ts` 225, 235 and 237 add light that the sun and fill do not touch. The picture's exposure still scales it, so a mood that lowers exposure does dim it. In `walk-844-rest-1.jpg`, stills 15, 16 and 19, the sweep is still vivid while people are grey.
3. **Holds.** `ground-paint.ts` 243 paints in `onBeforeRender`; the wire never calls `paint`. Length not known.
4. **Holds.** `gp1-wire.py` 24 and 25: `gpAt` starts at the origin, the speed is a jump over `dt`, and height is not used.
5. **Holds.** `ground-paint.ts` 262 to 265: `inWater` is asked only when leaves are first laid, never as they fly or land.
6. **Holds.** The tree is at (-7, -4.1) and its long bough ends 11.8 m east and 6.6 m south, at about (4.8, 2.5). The puddles' crown is a circle of 7 m, so it ends near x 0.
7. **Holds.** Notes line 36 gives the slab sides as the cause; WL1's notes line 71 say that guess was wrong and taken out. Line 5 is out of date since JB1's build.

## Staging risks

- No known file carries GP1's mark (`INDEX.txt`), so there are no mixed hunks. No line-ending change can show: every file is new.
- `ground-paint.ts` imports only `three` and a type from `first-words-ground.ts`; that file imports nothing. `installPaintedShading`'s names (`vlLit`, `vlStyle`, `vlStrokeTex`) are in `painted.ts`, which is unchanged. Both compile alone.
- `tools/assets/groundview/main.ts` lines 6, 13 and 14 import new files of LT1 and PT1. `tsconfig.json` includes only `src`, so the type check is safe; the page does not build until they land.
- QI1's `src/city/quiet-isles.ts` line 6 imports `COURT_GROUND`: QI1 must not land before `first-words-ground.ts`.
- `gp1-wire.py`: each anchor I looked for in today's `court-place.ts` and `main.ts` is there once. No value is read before it is made (`ground` before the first `tidy()`, `gpAt` and `gpV` before any tick, `zip` at `main.ts` 294 before line 905).

## Missed

None of these holds the landing.

- `src/city/ground-paint.ts` 201 to 206 with `first-words-ground.ts` 60 (nit, cost): with `falls: []` the painted leaf shade always comes out as "no shade", yet every pixel on every tier still runs the loop of six and reads two textures for it. Leaving that block out when there are no falls costs no look and helps Low most.
- `src/city/ground-paint.ts` 251 (nit, wired build): the fallen leaves use an ordinary material, so `COURT_LIGHT`'s two old circles still darken them while the ground under them ignores those circles. TQ1's `crown` ends it: one more reason to land it with the wire.
- `src/city/ground-paint.ts` 93 (note on HA1-R25): the new joints are thin, dark and broken on purpose. They cannot show a layer beneath, so the old fault should go, but a probe that only counts dark pixels at 844x390 may still find lines. Compare by eye.
- Line 22 is a comment inside the shader text, with no backtick: harmless.

**Final verdict: land with notes. All seven defects stand; none blocks, because nothing in the checkout calls these files.**
