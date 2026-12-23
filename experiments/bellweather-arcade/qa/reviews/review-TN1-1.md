# TN1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing in the committed game calls the new files or loads the new models, so landing does not change the picture. The defects below matter when the wire script's lines go in.

Judged by reading and by looking at pictures. No program was started.

## What I read and looked at

- Notes, brief, `docs/TOWN-SHAPES.md`, `_scratch_review/tn1/report-2.txt`, `_scratch_review/tn1/g3-out.txt` (the table of the exported files).
- Whole: `src/city/town-shapes.ts`, `src/worlds/first-words-town-shapes.ts`, `tools/probes/tn1-*` (5 files), `authoring/props/town/*.py` (6 files).
- Beside them: `court-place.ts` and its diff, `canopy.ts` clearSight, `kit.ts` loadProp, `again.ts`, `painted.ts` lambertize, `way-dress.ts` buildArcade (its head), `play.ts` lines 150 to 181, HP1's and PB1's data, `hp1-wire.py`, HP1's and JB1's notes, lines of WL1's.
- Pictures: TN1's four sheets, and four of JB1's sheets of the joined build b-0d357857aa24 (`quality/jb1/walk-844-film-1`, `-film-2`, `-rest-1`, `-rest-2`).

## The questions asked

**Does the committed game load court-gate.glb today? No.** Both models are new (`??`). Only `first-words-town-shapes.ts` names them, only `town-shapes.ts` reads that, and nothing imports `town-shapes.ts`. The picture at landing stays the same. The build folder grows by about 0.6 MB that nobody downloads.

**Does it compile against the committed tree? Yes, by reading.** `loadProp`, `again`, `lambertize` and `clearSight` are in files with no unlanded changes. TN1 reports a clean type check, and JB1's joined build had 0 type errors.

**Changed known files: none.** No line of INDEX.txt carries TN1's mark, so there are no hunks to sort. The change to `court-place.ts` on disk is LT1's one line.

**The wire script.** Each text it looks for stands once in the files as they are now. No line reads a value before it is made: `low`, `darkBlock` and `arcade` exist where `buildTownGate` is called, and `stands` runs later. JB1's joined build has these lines in and starts.

**WL1's D5, the lantern behind the left pier.**
- WL1's guess is right by reading. The placing (`play.ts:159-161`, `hidden`) asks the beds and `cameraSolids`. Neither the old arcade nor TN1's gate puts anything in `cameraSolids`. The two big boxes at the gate are walking solids only (`facade.ts:325`).
- TN1 has no lines for this, and its notes do not mention it.
- **Do not push the piers into `cameraSolids`.** `retire()` (`court-place.ts:110-115`) runs again on arrivals and takes out every camera solid whose middle is in the box x -9.3 to 8.6, y .75 to 14, z -7 to -1.35. The piers' middles are in it. The lens would also collide with stone that is meant to thin out.
- A place that works: two boxes in `TOWN_GATE`, added in `hidden()` beside `OA_BEDS`. From the table at 1.8 m up, in game metres: west x -2.20 to -1.31, z -5.47 to -3.17; east x 3.22 to 4.34, z -5.45 to -3.35; from the floor to about 3 m. `play.ts` is held for the next batch, so this goes in there.

**HP1's stone against the gate's roofs: they do not touch, by the numbers.** TN1 compared its roof with a box round HP1's plan. HP1's built sheet (`HIGH_FORM.spine`) is only about .5 to 1.3 m high at x 6.5 to 7.5, where the roofs are at 4.65 m and more. At x 8.5 to 9.5 it is about 2.2 to 3.4 m, against 5.7 m and more. It reaches roof height only past x 10, where only the long point's tip is (x 10.1, y 8.93, z -5.2), about 2 m further north. In JB1's stills the dark stone passes in front of the roof's tip and I see no clash. The two outlines do cross in the first view; that is a matter of taste for whoever judges HP1.

**The same shapes per tier: yes.** One function builds both, cut half as fine. The table agrees within .08 m, mostly .02. The paint does not match: defect 1.

## Files to stage (all whole, all TN1's)

| File | Why |
|---|---|
| `src/city/town-shapes.ts`, `src/worlds/first-words-town-shapes.ts` | the gate's code and its numbers; nothing calls them yet |
| `public/props/town/court-gate.glb`, `court-gate-low.glb` | made by TN1's own script, no third-party part; no licence entry needed |
| `authoring/props/town/` (6 `.py`) | build the models, the stills and the sheets |
| `tools/probes/tn1-blend.sh`, `tn1-build.sh`, `tn1-look.mjs`, `tn1-run.mjs`, `tn1-wire.py` | tools only |
| `quality/tn1/` (4 `.jpg`) | the page shows `town-shapes.jpg`; without it the page has a broken picture |
| `docs/TOWN-SHAPES.md`, `docs/briefs/task-TN1.md`, `TASK-TN1-NOTES.md` | page, brief, notes |

Keep out: nothing of TN1's. `src/film/town-saying.ts` has "town" in its name but is FM1's.

## Defects

1. **Fix next round. `authoring/props/town/build_court_gate.py:149-150` with `town_lib.py:35` and `:63`.** The phone copy is painted differently. The sheet counter `_id` is not set back between the two models, and it moves the random patches. The second model gets other patches than the first. Seen in `court-gate.jpg`: the west wall is nearly plain cream on the full gate and covered in coral shards on the phone copy. A lower tier should be the same picture. Mend: `town_lib._id[0] = 0` at the start of `make`, then bake again.
2. **Fix next round, before wiring. `tools/probes/tn1-wire.py:31-37`.** The beam, its posts and their solids go for good, while the stone comes later or never. If `court-gate.glb` fails four times, the old arcade stays as planned, but the five bells hang from nothing in front of it. The same holds for the moments before the stone arrives. Mend: hide `kit-bell-frame` in `stands`, or accept it knowingly.
3. **Fix next round, before wiring. `src/worlds/first-words-town-shapes.ts:5`.** The gate gives no pier boxes to the placing (WL1-D5, above). State: he is past the gate at 844x390, a lantern is made bigger, and it can stand behind the left pier.
4. **Fix next round. `src/worlds/first-words-play.ts:76`, not TN1's file.** `PLAY_LIMITS.gate` is still 1.7 m to each side and 3.2 m high; the new gate's walls stand 3.4 m to each side. Something made from the court can stand before a wall of the gate. TN1 names this and leaves it to its owner.
5. **Nit. `TASK-TN1-NOTES.md:5` and `:48-57`.** Two things are out of date: "Nothing here has been seen in the game" (JB1's joined build shows it) and the warning about HP1's corner (only the boxes overlap).
6. **Nit. `tools/probes/tn1-build.sh:8`** runs `lt1-wire.py`, a new file of LT1's. Without it the script stops with exit 3. Nothing in the game depends on it.

Known and named by TN1: from 1.8 m up the walls stand up to .35 m out of their solids (.56 at 2.2 m); two old canopy posts at x -1.03 and 3.2, z -8.14 are solid with no stone.

## The sheets

- `court-gate.jpg`: Blender stills of the gate from all sides, the brown box before it, and the phone copy. Bears out the notes, the dark's box showing at its back and top included; the phone copy's other paint is not in the notes.
- `court-gate-phone.jpg`: five stills at phone shape. The gate reads clearly and the bells hang free. Bears out the notes.
- `court-gate-town.jpg`: the gate with the hall and two shells, beside Painting 34 and in flat black. The family likeness is plain; the gate is smoother and plainer than the hall, as TN1's report says.
- `town-shapes.jpg`: six shapes beside crops of the painting, with a row in black. Bears out the page, which says openly that gateway and lamp are its own reading.
- JB1's four sheets (844x390, joined build, small pictures): the gate stands in the game with its red roof, lit gap and hanging bells. The dark under it, PB1's redrawn one, shows no box edges in the stills I saw. The walls read dark violet in the opening light, far from the peach of the Blender stills.

## Who needs what

- TN1 needs nobody's unlanded text to compile.
- PB1's `src/worlds/first-words-way-out.ts` (`dark.gate`, `dark.roof`) is measured to this gate, so TN1's wire lines and PB1's dark belong in the same wiring.
- `authoring/props/way/way_lib.py`, which the build scripts import, has unlanded changes of another task. Its diff was not on disk, so I could not tell whether a rebuild from committed files alone gives the same models. The game does not depend on it.

## Not verified

- The type check and the build were not run by me.
- Nobody has shown the gate at 1920x1080 in the game, on Medium or Low, or timed it. I saw no still of the lens passing through the stone.
- The two `.glb` files were not opened; sizes and counts come from TN1's own table.
- Whether the bells swing cleanly under threads that stay still, and how the game looks when the model fails to load.
- WL1-D5 with the new gate: worked out from the text, not seen.
- No secret was found in what I read.

## Second reader

Judged by reading and by looking at TN1's four sheets and one of JB1's. No program was started.

1. **Holds.** The phone copy is painted differently (`build_court_gate.py:150`, `town_lib.py:35`, `:63`, `:76`). `skin` adds one to `_id` for every sheet and puts it into the third number of `Flow`, which the paint's random cells read. Nothing sets it back between the two `make` calls; only `random.seed(4)` is repeated. `court-gate.jpg` shows it: cream west wall on the full gate, coral patches on the phone copy.
2. **Holds.** The wire script takes the beam, posts and their solids out of the data for good (`tn1-wire.py:31-37`), while the stone comes later or never. The mend offered is not enough as written: see Missed 1.
3. **Holds, for the wiring.** `hidden()` asks only `OA_BEDS` and `cameraSolids`; the gate is in neither. `hidden()` itself is WL1's held text (added lines in play.ts's diff), so nothing in the committed game fails by this today. The warning about `retire()` is right: its box (x -9.3 to 8.6, y .75 to 14, z -7 to -1.35) holds both piers' middles. The mend needs one more condition: see Missed 2.
4. **Holds, for the wiring.** `first-words-play.ts:76` still says at (1.25, -2.1), r 1.7, h 3.2. The walls reach about 3.4 m to each side of x 1.1. TN1's caution is fair: a larger box also stops things being made under the roof.
5. **Holds (nit).** The notes' line 5 is out of date: JB1's `walk-844-film-1.jpg` shows the gate in the game. HP1's sheet is .45 m high at x 6.5 and 1.75 m at x 8.1 (`first-words-high-place.ts:78`), far under roofs at 4.65 m and more.
6. **Holds (nit).** `tn1-build.sh:8` runs `lt1-wire.py`, which is a new file (`??`) in status.txt.

## Staging risks

- No known file is in the list, so there is no diff to sort and no line-ending change.
- `src/city/town-shapes.ts` imports `loadProp`, `again`, `lambertize`, `clearSight` and `TOWN_GATE`. The first four are in files with no unlanded change; the last is in TN1's own data file. Land the two together. No other task is needed.
- Nothing imports `town-shapes.ts`, so the committed game does not load either model.
- `docs/TOWN-SHAPES.md` shows `quality/tn1/town-shapes.jpg`: stage both.
- `authoring/props/town/town_lib.py` imports `way_lib.py`, which has another task's unlanded change (` M` in status-public.txt). A rebuild from committed files alone may differ. The game does not depend on it.

## Missed

None of these holds the landing. The first two belong with defects 2 and 3 when the gate is wired in.

1. `tools/probes/tn1-wire.py:26`: hiding `kit-bell-frame` in `stands` is not enough. That group is made only after the kit and the bells' model have loaded (`src/court-kit.ts:114-116`). If the stone comes first, there is nothing to hide yet and the beam appears later inside the new gate. The vines on the posts are put in the court's root, not in that group (`src/city/court-place.ts:217`), so they would stay in the air. The posts' solids (`src/story.ts:326`) would stay too. The mend must cover all three, whichever loads first.
2. `src/city/play.ts:160-161`: pier boxes put in beside `OA_BEDS` get no test for the lens being inside them; only `cameraSolids` get `!b.containsPoint(from)`. The lens may pass through this stone by design. With the lens in a pier box every place counts as hidden. The pier boxes need the same test.
3. `TASK-TN1-NOTES.md:37` (and the brief) give `PLAY_LIMITS.gate` as line 86; it is line 76. A nit.

## Final verdict

Land with notes.
