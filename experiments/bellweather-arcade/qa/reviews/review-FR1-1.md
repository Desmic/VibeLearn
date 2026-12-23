# FR1: review for landing (24 December 2026)

**Verdict: land with notes.** The files can land as they are: nothing in the checkout calls them. The wire script lands as a tool only. The new shore should not replace the old one until the points below are answered.

By reading only. Nothing was started.

## What I read and looked at
- Notes, brief, `report-1.txt`, both source files whole, all five `fr1-*` probes.
- `lake-wall.ts`, `falling-sheet.ts`, `wall-ride.ts`, `wall-ride-try.ts`, `court-place.ts` (to line 400), and the diffs of `court-place.ts` and `court-paint.ts`.
- FR1's look run inside the joined build b-0d357857aa24: `_scratch_review/jb1/looks/844x390/fr1/run.txt`, its three sheets in `quality/jb1/shots/`, and nine of its stills at full size. FR1's notes do not know of this run yet.

## Files
No changed known file carries an FR1 mark, so there are no hunks to split.

| file | reason |
|---|---|
| `src/city/far-shore.ts` | new, wholly FR1's; called by nothing |
| `src/worlds/first-words-far-shore.ts` | new, wholly FR1's; data only |
| `tools/probes/fr1-build.sh`, `fr1-look.mjs`, `fr1-sheet.py`, `fr1-still.mjs`, `fr1-wire.py` | new, FR1's tools |
| `docs/briefs/task-FR1.md` | the brief |
| `TASK-FR1-NOTES.md`, `quality/fr1/*.jpg` (2) | notes and evidence; their git state is not in the status lists I was given |

**Does it compile against the committed tree?** Yes, by reading. `far-shore.ts` imports three, the type `LakeWall` (`kit/lake-wall.ts`, no unlanded change) and types from its own data file. The worker's `tsc2.log` says exit 0, and the joined build type-checked with it in.

**The wire script.** Its import, call and four names are all in the committed text. No value is read before it is made: the push on `lakeWallAddOns` runs at import, before any wall is built, and `wall`, `root` and `o` exist at the call. It started in the joined build. `court-place.ts` also holds one unlanded LT1 line; the two do not touch.

## Does it do what the notes claim?
Mostly. In the joined build on the RTX at 844x390, High:
- All eight shore programs linked. 8 draws, 82,714 triangles, as the notes say.
- The land patch took: the tiles are gone in every still that shows the land.
- Far land thins into the sky, with no cut edge. The water keeps its one teal.
- **LW1-D1 (grey lumps):** the old small trees are not built any more, so that fault goes when FR1 is wired. In the checkout it stays, because the old shore is still what is drawn. There `court-paint.ts` has also lost WL1's committed mend for it (3 lines removed, no mark). That is not FR1's work, but do not stage it by accident.

## The sheets
- `quality/fr1/step-1-beside-painting-34.jpg`: the first, crowded shore beside painting 34. It is drawn in node and laid over old court stills. It bears out step one, now replaced.
- `quality/fr1/step-2-draft.jpg`: the thinner line with separate villages, same method. It bears out the notes. The ride pictures show large bare facets with two cypresses.
- `quality/jb1/shots/fr1-844-1.jpg`: court, light, clouds and walk in the joined build. From the court the great tree and the hall's sails hide most of the shore; it shows best looking south and close up (`shoretop`).
- `quality/jb1/shots/fr1-844-2.jpg` and `-3.jpg`: the ride. The shore stands overhead with trees and roofs, and nobody is on the kite.

## Defects
1. **Fix next round. `src/city/far-shore.ts:275` (also 233, 283, 287, 289, 292): each tier gets a different town.** One random stream places everything. Whether a thing is kept depends on `tier.things`, and a kept thing draws more numbers than a dropped one. On Low the land step changes too. After the first difference every later house, tree and bush stands elsewhere. Input: `quality=low` or `medium`. The halls and village middles stay; the houses do not. The owner's rule is the same picture drawn cheaper. Mend: decide every place with the High numbers, then drop some by a number of their own.
2. **Fix next round. `src/city/far-shore.ts:236-250` with `src/worlds/first-words-far-shore.ts:20`: close under the crest the quay is large plain facets.** Input: the ride at a 129, b 231 or a 281, b 231. Stills `ride-high-2` and `ride-high2-1` show pale and lilac folded planes many times the kite's size, and dark serrated undersides. The brief asked for a waterfront that holds up there. This is better than the grey lumps but not at the bar.
3. **Fix next round. `tools/probes/fr1-wire.py:24`: the new shore still waits for the old models.** The call replaces a line that stands after `await minis`. Input: one `-mini.glb` fails to load. The old land has already been dissolved at import, `buildFarShore` is never reached, and the wall ends in bare sky. The notes say the shore needs no model. Mend: build it before that wait.
4. **Fix next round. `tools/probes/fr1-look.mjs:37`: the "drained" still is not drained.** The probe sets the wall's `uLight` to .15, but `tickWall` in `court-place.ts` writes it again each frame. `drained-courtwide.jpg` is as bright as the ordinary still. So the shore in drained light has not been seen. Dusk has: `dusk-courtwide.jpg` dims with the wall.
5. **Nit. `tools/probes/fr1-look.mjs:41`: the walk's last point cannot be reached (FR1-D2, below).**
6. **Nit. `TASK-FR1-NOTES.md`: out of date.** It says the shader has never run on a card. The joined run answers that.

## FR1-D1: the red kite with nobody on it
Not the shore's fault. The log gives Zip's place on the ride: x and z follow the kite, but his height stays at 0 while the lens is at -32 low on the water and at 91 to 100 high on the wall. So he is tens of metres below or above the kite, not hidden.

Likely cause, inferred and not proven: JG1's leap, in the joined copy only. `cameraUpdate` in its `src/main.ts:527` calls `leapPlace.keep()`, which writes the leap's own height back "whatever wrote it since the walk" (`leap-place.ts:115`). `move()` lets go of the leap only when `story.wallRiding` is true (line 905). RD1's real way sets that; LW1's workbench (`?wallride=1`), which this probe uses, does not. If so, a player on RD1's way would not meet it. Check: read `__vlLeap.up` and Zip's height during one workbench ride, or run once with `leap=0`. Owners: JG1 and LW1.

## FR1-D2: he stands in the door for five stills
The probe's own doing. It sends him to (2.5, -26.4), by the pool, in a game where nothing is solved yet. The log says he is at (2.5, -11.7), the ground ends 14.7 m short, and "a gap too narrow for him, sealed as solid, is north of him". The gap is still shut, so he pushes at it until `goTo` gives up (`walk-09` to `walk-13`). Mend: end the walk at z -7.5, or start with the gap solved.

## Not verified
- Low and Medium in the game; 1920x1080 in the game; the old shore's counts.
- Whether far roofs flicker (the notes warn of it): stills cannot show it. No frame rate was measured.
- The shore in drained light, and under LT1's final light.
- Which cloud the white puffs were. In the joined build the great tree covers that place, and the three "without" stills look alike.
- What writes Zip's height in FR1-D1.

## Other points
- No secret, no third-party asset, no sound file, no spoken line, no text on screen.
- New facts about the world: four villages on the far shore, each round one hall with three stacked red sails; threads of falling water; long empty stretches between.

## Second reader

By reading only; nothing was started. I read both source files, all five probes, the notes, the brief, `lake-wall.ts`, `falling-sheet.ts`, `court-place.ts`, the near water in `wall-ride.ts`, `wall-ride-try.ts`, `leap-place.ts`, the joined run's `run.txt`, four sheets and six full stills.

1. **Holds.** `far-shore.ts:275` (also 233, 283, 287, 289, 292), another town per tier. One stream `r()` serves everything; `r() < ... * thin(x)` depends on `tier.things`, and a kept house draws several more numbers than a dropped one. On Medium the land stays the same and the houses, trees and bushes move. On Low the land's folds move too (its step is 1.6 times as long, line 232). Halls and falls stay.
2. **Holds.** `far-shore.ts:236`, bare facets under the crest. Seen in `ride-high-2`, `ride-high2-1` and `ride-crest3-0`: plain cream and lilac planes larger than the kite. `step-2-draft.jpg` showed it already.
3. **Holds.** `fr1-wire.py:24`, the shore waits for the old small models. The replaced line stands after `await minis` (`court-place.ts:363`), while the land patch runs as the wall is built. `again()` asks four times, so a lasting failure is rare. But a failed `place.json` does the same, and on every slow start the wall has neither old land nor new shore until all the pieces are in.
4. **Holds.** `fr1-look.mjs:37`, the drained still is not drained. `scene.onBeforeRender` calls `tickWall` before each draw, and that writes `uLight` from the mood. The two stills are equally bright.
5. **Holds (nit).** `fr1-look.mjs:41`, FR1-D2. The log says he is 14.7 m short at (2.5, -11.7), with a gap sealed as solid north of him and nothing solved.
6. **Holds (nit).** `TASK-FR1-NOTES.md:28`, out of date. Lines 15 and 18 also still say "up to five terraces" and "three halls"; the data has four and four.

**FR1-D1 (nobody on the kite).** The first reader's cause is likely, not proven. `leapPlace.keep()` puts the leap's height back in `cameraUpdate` while the leap is up or on a top. RD1's split wire returns from `move()` when `story.wallRiding`; the workbench this probe uses never sets that. Not the shore's fault.

## Staging risks
- `far-shore.ts` and `first-words-far-shore.ts` import only three, a type from the committed `kit/lake-wall.ts`, and each other. No dependency on an unlanded task.
- The probes use `takeLock`, `openGame` (with `prep`) and `goTo` from `lib/player.mjs`. All are in its committed text; its three unlanded lines are not needed.
- `court-paint.ts`: do not stage. Its diff only removes WL1's committed mend for the grey trees (LW1-D1).
- `court-place.ts`: one LT1 line, nothing of FR1's.
- `fr1-wire.py`: no value read before it is made. It refuses any folder outside `_scratch_review`.
- No secret found. The git state and line endings of the new files could not be checked by reading.

## Missed
None holds the landing: nothing calls these files yet. All are for the round that wires them, and all are by reading, not seen.
- `src/city/far-shore.ts:39` with `src/city/wall-ride.ts:176`: the ride's near water copies the sheet's finished shader and sets its alpha to 1. So FR1's thinning is lost inside that patch. The patch reaches about 147 m round him, and the waterline is near b 281. At b 231 it can draw solid land up to about 90 m above the waterline, where the sheet itself has thinned to sky. Terraces hide it in most places. Look at a -66 to -20 (x 20 to 66), beside the bare stretch at x 85. No still covers it.
- `src/city/far-shore.ts:39`: the thinned land is invisible but still writes depth (`OA_WALL.depthWrite`, no discard). Horizon clouds are drawn later, at a farther depth (`kit/horizon-clouds.ts:71`), so they are cut out behind land nobody sees. WL1's top edge did this in a narrow band; now it is nearly all the land. Look along the far ends of the shore, where it stands low in the sky.
- `TASK-FR1-NOTES.md:15` and `:18`: the old counts named under defect 6.

**Final verdict: land with notes.** Land the new files as they are. Do not wire the shore in before defects 1 and 3 are mended and the two points above have been looked at.
