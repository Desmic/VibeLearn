# Task LW1: the wall of water, ridden (23 Dec 2026)

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-LW1.md`. Build copy `_scratch_review/lw1/game-a` (`tools/probes/lw1-build.sh`), probe `tools/probes/lw1-look.mjs`.

## Design
- Surface coordinates: a = metres along the wall (+z), b = metres up the water from where the bend leaves the lake (lake b < 0, shore near b 281).
- `src/kit/steered-seat.ts` moves a seat over any surface (or keeps a height over it, for a flyer) and gives place, tilt, speed, a lens.
- `src/city/wall-ride.ts` is the ride; `src/worlds/first-words-wall-ride.ts` its data; `src/city/wall-ride-try.ts` the workbench (`?wallride=1`).
- Near water: a patch round the rider on the wall's own curve, its shader made from the wall's own at run time, so its rim is the wall's colour.

## Log
- 07:12-07:30 Wrote `wall-ride.ts` (surface, near water, wake, thrown water, the thing under him, the ride), `wall-ride-company.ts` (three riders, herons, lantern ring), `wall-ride-crest.ts` (the breaking crest: part of the surface, so it can be ridden), the try file, and the marked lines in `sky-surf.ts`. In `sky-surf.ts` the fish's shape was moved out of `buildShoal` into `fishGeometry` unchanged, so the wall's fish are the same fish.
- 07:32 Off-line sums of the seat alone (`_scratch_review/lw1/sim.mjs`): he was off the water 20 to 39% of the time; heavier fall and a firmer crest brought it to 5 to 24%, the longest about 1 to 1.7 s. Speeds 6 to 39 m/s; a heavy thing climbs slowest and drops fastest, a towed one climbs best.
- 07:37 Logic run `_scratch_review/lw1/l1` (Intel, red kite), the whole ride: the stick turns him both ways, the thing carries him (0.12 m from the seat), he comes to rest at the lanterns, is set down at (2.5, 0.13, -56), and the lens is given back (up 0,1,0, fov 56).
- 07:55 First stills (Intel, for places only; then on the RTX, `k1`): the shape works at once. Mended from them: the wall's own sheet showed through every trough (the swell is now never below it); he was 9% of the picture's height (lens 7.4 m to 4.9 m behind, 58 to 52 degrees); drops at the lens were big discs; the lens fell behind on the way down; he lay flat in a hard turn; the lens went through him at rest.
- 08:20 A word the game has no body for (a teapot) is made of its own letters. It is not laid flat: he stands on top of the word, and it faces the lens.
- 09:43 Look run `k3` (RTX, 844x390). Mended from it: the near water went blank white on the great crest (its white caps were judged by the crest's height too); the play moved the made thing out from under him after the ride had placed it (the workbench now puts it back before each picture); lanterns looked like buckets; the "say anything" line stayed on.
- 10:15 Look run `k2` (RTX, 1920x1080), kite, moon, boat: all of that is gone in the pictures. Found in it: **the thrown water had never been drawn in any run**: its little cards were wound the wrong way round and faced away. Mended. Also: the wake lay over the back of the board (it now starts behind it), the lens lost him behind the crest (the further he is over or under it, the more it looks at him), the way out swung through the houses when the lens began in front of him (it cuts now).
- 10:26 `tools/probes/lw1-patch.mjs`: puts only this task's files into the build copy (a second; a whole build took up to 15 minutes today). It does not check types.
- 11:06 Look run `k5` (844x390): the thrown water shows at last. It was too coarse, the wake had sunk under the water, and a word's letters were half under it. Mended.
- 11:12 Look runs `k7` (1920x1080: kite, moon, boat) and `k6` (844x390, the stick let go, word to landing). In `k6` the great crest threw him over two seconds into the sky: a launch is now held to half a second's rise. Off-line sums after it: the longest time off the water 1.4 s.
- 11:51 Look run `k8` (844x390, kite and teapot). The first second of the ride swung round him through the houses. Measured (shot asked for against lens drawn): the ride's shot was right, but `play.ts` has a lens of its own for 5.8 s after a word is made and the workbench began the ride 1.3 s after it. The workbench now waits 6.2 s. In the game the word is long since made, so this is a fault of the workbench only; **but the wiring must not begin the ride while that lens is still on**. Mine: each ride began its cut numbers again, so a second ride could not cut.
- 11:57 In the boat he stood on an oar, outside the hull. A thing that carries is now stood in along its middle line.
- 12:09 In `k9` he rode through a green hill of the town that stands in the water near a -130: the ride now turns back before it (`ends`). `k12` (844x390, the stick let go) shows the whole lazy ride clean, 12:51.
- 12:33 Look runs `k10` (1920x1080, the whole steered ride) and `k11` (boat, moon). In the boat he stood in the bow behind the sail with foam over the floor: moved to the stern, hull 0.3 m higher; look run `k13` (13:26). (Wrong as first written here: in `k13` only his hair and scarf showed and a boot hung through the hull; see round 2, R17.)
- 12:43 Types: `npx tsc --noEmit` clean over the whole project, on the final source.
- 13:30 The Low tier was not looked at again: the Intel run `l6` waited over three hours for its slot and was stopped. Wiring, sound, frame rate and a thumb on a phone: not done, not judged.

## Round 2 (23 Dec, from 16:18), after the review
Worked from "TO THE WORKER (LW1)" in `_scratch_review/sup/followup-LW1.txt`. Build b-4e835f968100 (the whole tree at 16:24) with this task's files patched in.
- **R2** the thread of a winged thing wrote over the place the lens comes from; it has its own scratch now.
- **R7** once the player has steered (half a second of a real push), letting go takes him to the lanterns: off-line sums 12 to 15.5 s from anywhere but the far top (16.7 at worst), and among the lanterns 3 s before that; **measured on the RTX after the last trim: 14.9 s (`m3`, kite).** Before it: 16.1 s (`m2`), and 14.9 s and 17.4 s (boat) on the Intel (`n2`). Small touches do not put it off. A player who never touches the stick keeps the long ride. The sign for it is in the world: two rows of lamps on the water lead in from the foot of the wall, a few lanterns rise over the place, and their glow never shrinks below a few pixels.
- **R3** out of the rest the lens goes round him in 1.3 s from where it stood.
- **R17** he stands on a stern seat (a plank is laid there) near the height of the rim. The first try took the sail's edge for the rim and he stood in the air over the hull (seen in `m1`); the rim is now what both sides of the hull have (`m2`).
- **The lift back**: the view aims at him within a second and goes round him to the landing; before, he left the top of the picture and the view swept past him (`m1`). **R18** on a word he stands at the height of the letters under him. The letters were not drawn closer: `kit/letter-creature.ts` sets their places every frame.
- **R19, R23** the crouch is held almost still on a board, he tilts with it, the board is larger, his place is the middle of the sail itself (its tail had counted), and at rest it lies level. His stance is ZM1's five surfing clips since 20:39 (build lw1-2039): low and side on, his weight to his toes or heels in a turn, tucked in the air; at the rest he comes up, looks round and stands easy. Seen on the kite in `m3` at 844x390.
- **21:31, from `m3`** (build lw1-2131, not seen yet): (a) where he flew off the great crest its falling lip filled the whole picture for one still; it now parts in strands before the lens. (b) another rider crossed so close to the lens that they filled its left third; the riders are now kept 11 m from the lens.
- **R20** fewer, finer drops, torn along their length, whiter; and a thin torn sheet off the rail in a hard turn.
- **R12** the arch stands 19 m past the place of rest, on the town's side: he rests before it.
- **R8, D6** the ride's near end is a -66; held toward it he reaches -66 and no further. The lazy ride has its own turning places (`lazy.along`).
- **R22** strokes thinner than a pixel melt to their mean. **R21** the crest's lip reaches out and hangs in strands, with more white and more thrown ahead. **R25** the riders' wakes are torn foam, wider, gone in 3 s.
- **R13** he steps off, and the thing goes 2.6 m to his left (one with wings: 4.4 m off and 2.2 m up).
- **R24 traced:** the slab is `far-net-veil` in the group `far-net`: the old game's tower of light on the horizon, built by `src/story.ts` line 195 (`buildFarNet` in `src/kit/far-net.ts`, data `SPIRE` in `src/worlds/first-words-spire.ts`, foot at (-128, -190, 600), 470 m high). Found by casting rays through the picture. Hidden while he rides, back afterwards.
- **D7** the sail is one of the three big lake boats (`oa-boat-*`, `buildLakeLife` in `src/city/court-paint.ts`, sails 22 m high). Hidden from the touchdown to the lift back.
- **New, LW1-D8** there was **no floor under the old landing place**: at (2.5, -56) the first thing below is 20 m down; the walk's stone ends near z -53.5 (rays cast in `n1`, the morning, seal shut). The landing is now (2.5, -53.2). Whether something is laid there once the seal opens was not seen: RD1 should look before he is walked to `F.end.onto` (-55.2).

## Evidence
**Look first at `r2-board-1920x1080.jpg`** (the whole ride on one 1920x1080 sheet, `m2`; from before the surfing clips), then `r2-surfing-844x390.jpg` (`m3`, build lw1-2039: how he stands now).
Also from `m3`, 844x390: `r2-lift-back-and-landing-844x390.jpg` (kite, then dragon), `r2-moon-and-company-844x390.jpg` (its last picture is the fault mended at 21:31: the lip filling the lens).
**Round 2**, all on the RTX, High, muted, build and run on each sheet: `r2-ridden-1920x1080.jpg` (boat, teapot, moon), `r2-lift-back-and-landing-1920x1080.jpg`, `r2-dragon-edge-to-touch-1920x1080.jpg`, `r2-company-and-crest-1920x1080.jpg` (fish, riders, off the crest), `r2-near-end-1920x1080.jpg` (`m2`); `r2-boat-teapot-844x390.jpg` (boat before its seat was mended), `r2-kite-turn-and-rest-844x390.jpg`, `r2-push-out-of-rest-844x390.jpg` (`m1`); `fault-LW1-D1-still-there-1920x1080.jpg`.
From the wall on this build: **D1 still there** (flat grey-mauve lumps in the shore's front row, seen high up and off the crest); **D2 gone** (the far land ends in a soft painted edge). New, small: a dark green speck off the crest (`r2-company-and-crest`, fifth picture); see "Still open".
Round 1:
`quality/lw1/`: `ride-1920x1080.jpg` (k10), `ride-844x390.jpg` (k8, k9), `beside-painting-35.jpg` and `still-crest-and-shore-1920x1080.jpg` (k10), `three-things-ridden.jpg` (kite k10, moon k11, boat k13, teapot k8), three fault pictures. The two silent films are 63 MB, so not in the repo: `_scratch_review/lw1/films/`.
Short of painting 35: the crest does not curl into a hollow barrel; the greens are less deep; the spray is coarser; no warm town lights in the water; the lantern ring is seldom in the picture.

## Files
New: `src/kit/steered-seat.ts`, `src/city/wall-ride.ts`, `src/city/wall-ride-company.ts` and `src/city/wall-ride-crest.ts` (two more than the brief named: riders, herons, lanterns; the breaking crest), `src/city/wall-ride-try.ts`, `src/worlds/first-words-wall-ride.ts`, `tools/probes/lw1-build.sh`, `tools/probes/lw1-patch.mjs`, `tools/probes/lw1-look.mjs`, `quality/lw1/`.
Changed: `src/city/sky-surf.ts` only.

## Faults seen, not in these files
- **LW1-D1** High on the wall, the shore's front row is large plain grey-mauve lumps with no paint on them, right beside him. Build b-9fdbf1fb2dd0, `quality/lw1/fault-LW1-D1-shore-lumps.jpg`. For the wall's owner (WL1).
- **LW1-D2** The far land ends in a straight cut edge against the sky when seen from the wall. `quality/lw1/fault-LW1-D2-cut-land.jpg`, right.
- **LW1-D3** The play goes on moving a made thing while he rides it, even with its mode `'owned'` (the workbench works round it). For `src/city/play.ts`: it must let go fully when the ride takes the thing.
- **LW1-D5** The court's open problem goes on behind the ride: the loose page flies past and the word lights ("bigger", "many") can blink on for a moment. `quality/lw1/fault-LW1-D5-word-light.jpg`. For `src/city/play.ts` (the quiet asked for below).
- **LW1-D4** `AudioContext encountered an error from the audio device or the WebAudio renderer` in the logs of `l5`, `k3`, `k4` and `k10` (corrected 23 Dec 16:40: `k11`'s log does not have it). Probably the loaded PC; not proven.
- **LW1-D8** No floor past z -53.5 on the way on, in the morning with the seal shut (see round 2).
- **LW1-D6** A green hill of the town stands in the wall's water near a -130 (seen in `k9`, picture not kept; the hill itself, from a distance: `film-stick-let-go-844x390.webm`). The ride turns back before it. For WL1.
- **LW1-D7** A lake sailing boat's great sail can pass right across the lens (same film). For the owner of the lake's life.

## Still open (23 Dec, 23:25)
- **`m4` is done** (sheet `quality/lw1/r2-surfing-1920x1080.jpg`). The stance holds at full size on the kite and on a word; the boat's seat holds, he stands inside the hull. HOME 15.4 s of the ride (17.7 s by the clock, the PC was loaded): a little over the 10 to 15 s wanted, against 14.9 s in `m3`. No rider came near the lens; he did not go off the crest in it, so the lip's mend is still unseen. Left: in a hard turn on a word part of the letters is under the water and his back foot stands on none (the letters stand apart, and `kit/letter-creature.ts` sets their places). The first still of the teapot is the workbench's own start, not the ride.
- **`m5` is done** (844x390; sheet `quality/lw1/r2-boat-844x390.jpg`): he stands inside the boat all the way. Nothing of this task waits in the queue; `game-a` (lw1-2316) may be built over. It is older than the changes of 24 Dec (the crest's lens, the boat's `Stand`).
- **HOME, measured on the RTX, s of the ride: kite 14.9, 15.4, 15.7; boat 16.2.** A little over the 10 to 15 s wanted. Tried in sums, 30 starts each: a shorter brake at the lanterns, and four faster ways home. None helps (mean 13.9 to 14.4 s against 13.9 now): at more speed he runs wide and loses it in the turn. To be surely under 15 s the lanterns' place must be larger, or stand higher up the wall (`calm` in the data). Not done: it changes the still place.
- **The speck** (closed for this task, 24 Dec) is a clump of round dark green bushes, small, in front of the shore. Nothing this task draws has such bushes. `m5`'s rays did not meet it, so its owner has no name yet; the bushes on the rims of the town's small floating isles look alike.
- **The crest, still open:** the lip parting before the lens was not seen (he did not go through it in `m4` or `m5`). New: climbing the crest's steep back he leaves the top of the picture for a moment (head out in `m3`, only the feet left in `m5`, `0-red-kite-40-speck-2.jpg`). Mended in the source and in sums on 24 Dec ("For CM2"); not yet seen on the running game.
- Types: `tsc11` (after the surfing clips) was clean but for RD1's `src/run/wall-way.ts`, then lying in the checkout before the split. `tsc12`, after the edits of 21:31: clean, the whole project.
- `tsc14`, 24 Dec, after the crest's lens and the boat's `Stand`: clean, the whole checkout after the split.
- `n3` (Intel) says nothing about homing: the PC was so loaded that 40 s of clock gave 5.8 s of ride.
- **Answers of 23:52 (supervisor), worked in 24 Dec, about 00:10 to 01:00:** HOME stands as it is and is judged in play; the lanterns stay. The green speck is not this task's: closed here. The crest: see "For CM2". Letters under water: see "For the owner of `letter-creature.ts`".
- **AS1's third boat, prepared, not seen:** `fitThing` in `wall-ride.ts` now stands him on an empty named `Stand` when the thing has one, and lays no plank. AS1's boat of 22:41 (`_scratch_review/as1/boat.glb`, read) has it as a child of `Hull`, (-.95, .45, 0) in the boat's own frame, facing +x. Expected from the numbers: scale about 1.0, so 4.2 m long under him. The old boat has no `Stand` and rides as before. Nothing here names `Sail`. The parts `Hull`, `WingL`, `WingR` are moved by AS1's `stirMade`, not by the ride. The model is not in `public/` yet.
- Not seen: sound, frame rate, a thumb on a phone, the Low tier by eye, and any of the wiring.

## For RD1: the landing place and the calls, in short (23 Dec, 20:00)
All values are in `WALL_RIDE_TRY` (`src/worlds/first-words-wall-ride.ts`); read them from there, do not copy them.
- **He leaves from** (3.6, .13, -54), facing -PI/2. **He lands at (2.5, .13, -53.2), facing 0.** The thing he rode is set at (-.1, its own height, -53.2); a winged one at (-1.9, 2.3, -53.2). Past z -53.5 there was no floor when measured (LW1-D8).
- **Calls, in order:**
  1. `buildWallRide({ scene, camera, wall, zip, input, reduced, low, ashore: { at, yaw, aside }, on, onDown })`, once, in the white of the seal's opening.
  2. `ride.begin(thing, at, yaw)`: false if it is already on. The thing must have been let go by the play first.
  3. Each frame `ride.tick(dt)` before the camera; while `ride.active`, use `ride.shot` as the shot. The ride also sets the camera's `up` and `fov`, and gives both back itself.
  4. `onDown()` comes once, after he and the thing are set down and `ride.active` is false: go on with the story there.
  5. `ride.leave()` when the player goes back to safe ground or the level ends in the middle: it gives back the lens but does **not** move him, so place him after it.
  6. `ride.dispose()` with the scene.
- **To read:** `ride.phase`, `ride.height` (0 to 1, for the music), `ride.steered` (has the player steered yet), and `on(word)`: leap, touch, land, carve, high, rest.
- **Length:** 6.5 s back to the walk after 6 s of rest. A player who steers decides the rest; one who never does gets the long ride.
- The steps in detail, and what to change in which file, are in the next part.
- Your two items for me (the surfing clips, his stiffness on the way back) are done, 20:39.

## The wire script, for JB1 (23 Dec, 22:00)
`python tools/probes/lw1-wire-split.py <copy>/src [--check]`, for the files after the split. Order: **`rd1-split-wire.py <copy>/src wall` first, then mine.**
RD1's script is the ride's wiring; mine holds only what RD1's leaves out:
1. this task's six files as they stand (round 2);
2. in `src/people/clip-library.ts` the line that names `zipRide` (ZM1's). **SP1's split tree does not have it, and RD1's `src/run/wall-way.ts` asks for that file by name, so without the line the joined copy fails its types;**
3. in `src/city/play.ts` three small places: while `__vlRun.wall.riding` is true the court's word tags and marks stand down and Mira's page does not come loose (LW1-D5).

Where my lines meet RD1's in `src/run/wall-way.ts`:
| RD1's line | Mine |
|---|---|
| `buildWallRide({ ... on: note, onDown: landed })` in `wallBuild` | `buildWallRide` in `city/wall-ride.ts`; its options have not changed since round 1 |
| `useClipFiles('acting', 'zipRide')` in `wallBuild` | the clips he surfs with, and point 2 above |
| `ride.begin(thing, z, W.yaw)`, `ride.tick(dt)`, `ride.shot`, `ride.active`, `ride.height`, `ride.leave()` | unchanged |
| `W.ashore`, `W.edge`, read from `WALL_RIDE_TRY` | the landing is now (2.5, .13, -53.2); it follows by itself |
| `wall.riding` in the run's debug object | what the quiet in `play.ts` reads; without RD1's lines it never comes on |

Tried on two copies of SP1's `day-27a6779/committed-new` (`_scratch_review/lw1/wire-a`, `wire-b`): every place is found in both orders, a second go changes nothing, the checkout is refused (`wire.log`, `wire2.log`). RD1's script wants a full path; mine takes either.
Both orders give the same files. **The joined copy's types** (`tsc-wire2.log`): nothing wrong in my lines, RD1's or the split files. What is left comes from the music's new files, which are in the checkout but not in SP1's tree: RD1's `wall-way.ts` asks for `src/worlds/first-words-score.ts`, and that asks for `src/kit/score.ts`. **A joined copy needs both** (and RD1's `src/worlds/first-words-wall-way.ts`); I had put in only the first, so its three errors are about the second. (`tsc-wire.log` is worthless: my own settings were wrong.) The joined copy has not been built or started. No text of the two scripts overlaps. RD1's two items for me are done: the surfing clips are in, and he no longer stands stiffly at the rest or on the way back.

**24 Dec, against today's split checkout** (copy of `src` taken about 00:10, `_scratch_review/lw1/wire-c`, no build): `rd1-split-wire.py <copy>/src wall` wires every place, then `lw1-wire-split.py <copy>/src --check` finds all of mine: `play.ts` 758 and 768, `clip-library.ts` names the surfing clips already (nothing to add there now), RD1's wall is in the copy. Nothing had moved; the script is unchanged. The music's files and `first-words-wall-way.ts` are in the checkout, so the gaps above are closed. Types of the joined copy: not checked again.

## Shots for the joined run (JB1)
`<build>` is the joined build's folder. The ride's own workbench is the address `film=0&wallride=1&ride=wait` (the probe sets it); it needs none of the story. One command a size:
```text
VL_LOOK=1 node tools/probes/lw1-look.mjs <build>/out <out>/844x390 844x390 "red kite:crest,red kite:home,boat:short,teapot:short"
VL_LOOK=1 node tools/probes/lw1-look.mjs <build>/out <out>/1920x1080 1920x1080 "red kite:crest,red kite:home,boat:short,teapot:short"
```
If time is short, `red kite:crest` and `boat:short` first. In order of worth:
1. **The climb and the crest** (`red kite:crest`, new): over the great crest twice, a still about every fifth of a second from 45 m before it to the landing (`0-red-kite-41-crest-<time>-<n>[-off].jpg`). The log's `crest` lines give head, feet and lip in the picture (-1 to 1). Wanted: head never above .97, feet never below -.97; the lip over him as he comes to the foot; no still filled by the lip; no jolt of the lens at the top.
2. **The surf** (`red kite:home`, stills `03-lake`, `34-home`): the stance, the board under his feet, his weight in a turn.
3. **The boat** (`boat:short`, stills `03-lake`, `05-carve`, `06-back`, `07-run`): he stands ON the stern deck, seen from head to boot, not inside the hull; the wings do not hide him or the way ahead; no plank. The log's `fit` line must say foot (-.95, .45, 0), scale near 1. **Only worth taking once AS1's third boat is in the build.**
4. **The landing home** (`red kite:home`, stills `14-rest`, `15-ashore`, `16-down`, and the log's `HOME` and `DOWN` lines): he is set down at (2.5, .13, -53.2), the kite 2.6 m to his left, both in the picture, the lens never through him.
5. **A word ridden** (`teapot:short`, stills `05-carve`, `06-back`): the letters under the water, for the ledger.

And once in the story, with RD1's wiring: `VL_LOOK=1 node tools/probes/rd1-wall.mjs --root <build>/out --out <folder> --size 844x390 --steer 1` (address `film=0&run=wall`), then 1920x1080. Stills wanted: `over-the-edge`, `touch`, `steered`, `rest`, `down`, `gate`. Do the court's word tags stay quiet while he rides, and is there a floor where he walks on after `down` (LW1-D8)?

## For CM2: the lens over the great crest (24 Dec)
**What the picture should hold:** him, whole, from the foot of the crest to the landing; and the lip above him as he comes to it and climbs. Past the top the lip is behind the lens and cannot be in the picture: then the open wall ahead and him in it.
**Why he left it:** on the steep face the water lifts him 12 m in a third of a second (up to 37 m/s), and the lens's aim followed at a fixed ease, so it lagged metres under him.
**The lines** (`src/kit/steered-seat.ts`, `aim`; mine, in the checkout, marked): after the aim is eased, the lens turns just enough that his feet and his head (`tall` 1.9 m along the water's own up) stay inside `keep` .82 of the picture's half height; and it looks up at water that stands more than 3 m over him ahead, by `rise` 1.4 of that height. All three numbers are in `RIDE_LENS` (`src/worlds/first-words-wall-ride.ts`). Without them the lens is as it was. It never cuts and never moves the lens's place.
**Sums, no browser** (`_scratch_review/lw1/lens-crest*.mjs`: 36 crossings, a board, a word, a boat; both sizes):
| | Before | Now, the source itself |
|---|---|---|
| his head outside the picture, share of the frames from 45 m before to the landing | 8.0% | 0% |
| highest his head went (1 is the top edge) | 1.86 | .82 |
| lowest his feet went (-1 is the bottom edge) | -1.10 | -.82 |
| the lip in the picture while he comes to it and climbs | 46% | 74% |
| the lens's fastest turn | 204 deg/s | 173 deg/s |

The same at both sizes, for the picture's height rules. The lip is missed for the rest because right under the face it stands steeper over him than the picture is tall.
**For you to judge against your rules:** the turn over the crest is faster than your 85 deg/s limit for the talks' lens. It was before, too. The ride's shot is given as a shot of its own; if your limit is ever laid over it, he leaves the picture again.
**Not seen on the running game:** the joined run's first shot shows it.

## For the owner of `letter-creature.ts` (for the ledger)
**LW1-D9** In a hard turn half of a ridden word is under water, and his back foot stands on no letter. Build lw1-2131, RTX, 1920x1080, `quality/lw1/r2-surfing-1920x1080.jpg` pictures 6 and 7 (`_scratch_review/lw1/m4/1-teapot-05-carve-1..3`, `06-back-1..4`).
- Speed 17.7 m/s, stick full right (turn 1, slide 1), at 202 along and 93 up the wall; and 13.6 m/s, full left, at 239 and 97. Three or four of "teapot"'s six letters show; the lower ones are gone.
- Depth, reckoned and not measured: the word is 6.07 long, ridden at scale .7, so its ends are 2.1 m from his feet. He leans up to 46 degrees in such a turn, and his feet are .88 m over the water: the last letter's middle is then about .4 to .6 m under it.
- What would mend it there: a way to say how far apart the letters stand (`.7` in the plan `boat`, `.66` in `worm`, `size * .9` in `wall`) or to draw them together under a rider. `layout` sets every letter's place each frame, so the ride cannot.
- Another way, in my files and not done, since it was not asked: let a word lean less than he does (`lean` .8 in `RIDE_FEELS.odd`; at about .35 the ends stay out of the water).

## For FR1: how the ride sees the far shore
The shore is the upper half of the wall's own circle: radius 215 m round (x 66, y 155), the same all along z. Its near edge (the waterline) is at x 280, y 140; its far edge hangs over the lake at x 96, y 368, nearly upside down.
| Where he is | His place (x, y) | Waterline: angle above his water, distance | Far edge: angle, distance |
|---|---|---|---|
| foot of the wall, b 0 | 107, -56 | 38 deg, 262 m | 81 deg, 424 m |
| b 60 | 163, -36 | 30 deg, 214 m | 73 deg, 411 m |
| b 120 | 213, -2 | 22 deg, 159 m | 65 deg, 389 m |
| b 200 | 260, 62 | 11 deg, 82 m | 54 deg, 348 m |
| b 260, under the crest | 278, 119 | 3 deg, 21 m | 46 deg, 308 m |
- The angles are from the water under him, looking up the wall; the lens leans with that water, so this is what the picture shows. It stands about 5 m behind him, 52 to 58 degrees tall.
- **Closest:** over the crest he passes the front row at 10 to 25 m, the lens looking up the shore from below and along it. That is where LW1-D1's plain lumps show. The front 60 m need real roofs, trees and paint from underneath; behind that, shapes and light are enough.
- **Longest:** most of the ride is at b 60 to 200, looking along the wall (toward plus or minus z): the shore is a slanting band across the top third, seen edge-on, over 100 m to beyond 1000 m. Its end against the sky is in the picture then, so both ends must finish softly (they do now).
- **From the walk and the lift back** (2.5, 0, -53): waterline 27 deg up at 310 m, far edge 76 deg up.
- He rides between a -66 and a 420 (world z -186 to 300).
- Pictures: `quality/lw1/r2-board-1920x1080.jpg` (4, 6, 7), `fault-LW1-D1-still-there-1920x1080.jpg`.

**Where the lens points, and for how long** (brought up to date 23 Dec, 22:00, after run `m3`; times are the ride's own clock)
| Part | How long | Where the lens looks | The shore in the picture |
|---|---|---|---|
| Stepping off, and the fall | about 4 s | straight at the wall, then down at the water | first a pale band along the top edge, then out of the picture |
| Riding away from the town (+z) | as long as he steers that way | along the wall; the far end of the shore meets the open sky, the big clouds and the ringed moon | the upper right third: a slanting edge that runs to a point near the middle of the picture. **The eye goes to that point** |
| Riding toward the town (-z) | the same | along the wall; the town's isles and the green hill at the end | the upper left third |
| High, and off the crest | 1 to 3 s at a time | up along the front row, 10 to 25 m from it | up to half the picture: the closest look |
| Home to the lanterns, once he lets go | 14.9 s in `m3` | down off the wall, toward the town | leaves the picture in the first 5 s |
| The rest | 6 s | at the town, the wall behind the lens | none |
| The lift back | 6.5 s | goes round him to the walk | from the third second on, the upper right corner, 250 to 300 m off, for about 3 s |

**What must not stand on the horizon line:**
- Anything upright at the +z end of the wall. The old game's tower of light did (`far-net`, foot at (-128, -190, 600)): from here it was a tilted purple slab. The ride hides it while it lasts and gives it back; I leave it so. What stands there afterwards is yours.
- Any straight cut, any vertical edge: the lens leans with the water, so whatever is upright in the town leans up to a right angle here and reads as a mistake. Round, soft or broken shapes survive the lean.
- Anything that ends at a z between -186 and 300: he rides past it and sees its back and its end.

**What I would like to see there:** the shore thinning into blue air before it reaches the point, so the point is light and not land; in the front 60 m, undersides that are painted (eaves, roots, trees seen from below), because the ride sees them from under and behind; and a few warm windows, which the near water could then answer.
**For your code:** the ride makes its near water from the wall's finished shader, so a new varying there stops it compiling (your brief has this right). To stand him high at once: `__vlRide.ride.seat.set(a, b, way, speed)`, b up to 262. Pictures of tonight: `quality/lw1/r2-surfing-844x390.jpg`, `r2-lift-back-and-landing-844x390.jpg`, `r2-moon-and-company-844x390.jpg`.

## The wiring, for RD1 (a proposal, corrected 23 Dec in round 2; none of it has been compiled or run)
It goes between the seal and the Gate, after the split. The old text of this part broke the ride and is replaced (LW1-R1, R4, R5, R6, R9, R10, R11, R13).

**1. When it starts (R9 and the supervisor's decision).** The ride starts from a word said after his voice is back, and the moment invites one.
- He walks on to the way past the seal (`z.z < F.end.onto`). If a thing has been made since `regainSpeech`, that thing takes him.
- If not, the say line opens there (`play()?.openLine()`) and the thing the next word makes takes him.
- If nothing is said for about 20 s, the last thing he made takes him, so nobody waits out a silence. If he never made anything, `toGate()` as now.
- Never begin while the play's own lens stands at a word being made (5.8 s): the first picture is then carried through the houses.
- The wait that goes to the Gate today (`F.end.wait`) stays for a player who does not walk on to the way.

**2. `src/first-run.ts`**
```ts
import type { LakeWall } from './kit/lake-wall';                                          // R11
import { buildWallRide, type WallRide, type RideZip, type RideThing } from './city/wall-ride';   // R11
import { WALL_RIDE_TRY } from './worlds/first-words-wall-ride';
import { quality } from './quality';                                                      // R5
// options
input?: () => { x: number; y: number }; wall?: () => LakeWall | null; zipBody?: () => RideZip | null; reduced?: () => boolean;
// beside toGate
let wallRide: WallRide | null = null, ridden: RideThing | null = null;
const buildWater = () => {   // R10: in the white of the seal's opening (p.onSealOpen), never on the step off the edge
  const w = o.wall?.(), b = o.zipBody?.(); if (wallRide || !w || !b || !o.input) return;
  wallRide = buildWallRide({ scene: o.scene, camera: o.camera, wall: w, zip: b, input: o.input, reduced: o.reduced ?? (() => false),
    low: quality().tier === 'low',                                                        // R5
    ashore: { at: new T.Vector3(...WALL_RIDE_TRY.ashore.at), yaw: WALL_RIDE_TRY.ashore.yaw, aside: WALL_RIDE_TRY.ashore.aside },
    onDown: () => { if (ridden) play()?.giveBack?.(ridden); ridden = null; toGate(); } });   // R13
};
const toWater = (thing: RideThing | null) => {
  if (!wallRide || !thing) return toGate();
  if (play()?.endRide?.(() => toWater(thing))) return;                                    // R4: the play's own ride sets him down first, as toGate() does
  ridden = play()?.takeThing?.(thing) ?? thing; const E = WALL_RIDE_TRY;
  if (!wallRide.begin(ridden, new T.Vector3(...E.from), E.yaw)) toGate();
};
```
- The build only makes the objects. Its shaders compile when first drawn, so have `buildWater` also call `renderer.compileAsync(o.scene, o.camera)` with the ride's group shown for that call.
- The tick: `wallRide?.tick(dt)`. The shot: `if (wallRide?.active) return wallRide.shot;` first of all.
- **Do not call `holdPlayer()` (R1).** It adds the class `cutscene`, which takes the thumb stick off the phone (`style.css`), and it makes the story `frozen`, for which `move()` in `src/main.ts` empties the keys each frame, so the ride would read a stick at zero. Instead: close the say line (`sayCanvas(false)` and the dream line's `close(false)`), add no class, leave `gateHeld` alone, and expose `get wallRiding() { return !!wallRide?.active; }`. The full hold is taken by `toGate()` after he is down.

**3. `src/main.ts`**
- `move(dt)`: at the top, beside the `ridePos` line: `if (story?.wallRiding) { contact.visible = false; moveAmount = 0; return; }`. It returns before the line that clears the keys, so they and the stick are kept for the ride, and nothing walks him.
- The menu's "Back to safe ground" (`restart`), **before** he is placed (R6): `story?.leaveWallRide?.();`, which calls `wallRide.leave()` and gives the thing back. Without it the next tick puts him on the water again.
- Zip's body, which the ride needs whole, because a wall takes all three turns: `zipBody: { root: zipRig.root, lookAt: w => zipRig.lookAt(w), feel: n => zipRig.feel(n), act: (n, x) => zipV3?.act(n, x) }`, and `useClipFiles('acting')` before the first ride (his crouch).

**4. `src/story.ts`**: in `buildFirstRun({ ... })`: `input: o.input, reduced, wall: () => (window as any).__vlLakeWall ?? null, zipBody: () => o.zipBody`; pass on `wallRiding` and `leaveWallRide`.

**5. `src/city/play.ts`**
- `newestThing()` (and when it was made): `{ obj: holder, props, radius, height, word }`.
- `takeThing(thing)`: let go of it fully, so that no tick writes its place, turn or size (LW1-D3; the mode `'owned'` is not enough).
- `giveBack(thing)`: its mode as `tickRide` gives it back at the end of its own ride, and `body.home` set to where the ride has put it (R13). The ride itself has by then set it 2.6 m to his left, at the size it had.
- A quiet for `air-letters`, `cell-motes` and the `fan-` lights while he rides (LW1-D5). The small drifting letters of the dream's air stay.

## For the owner of the music (MU1)
`wallMusic(ride.height)`, 0 to 1, 0 when the ride is not on. The moment to meet is the touchdown (`on('touch')`): hold back on the way down, open there; `on('high')` is the first time the far shore is close overhead; `on('rest')` is the still water.

## The invitation (idea)
After the seal gives and his words are back, the wind takes the last thing he said out over the edge, and it waits there, bobbing over the drop, with the wall and the riders' wakes behind it. Nobody says anything. Stepping towards it is the yes. If he has said nothing, the way on is as now.

## The stance on the wave: what a clip needs (23 Dec, 20:50)
**No credits are needed for it.** ZM1 made the clips by hand (`public/characters/zip-ride-clips.json`: SurfRide, SurfToes, SurfHeels, SurfTuck, SurfJoy, each for the left and right side ahead) and they are in `wall-ride.ts` since tonight: on a board or a word he surfs, tucks in the air, and at the rest flings an arm up once and looks back, then stands easy.
If one is ever bought or recorded instead, it should be:
| Clip | Length | Feet | How low | Arms | Loops |
|---|---|---|---|---|---|
| The stance | 3 to 4 s | apart, about 1.3 shoulders, across the board, both flat and never sliding | hips at about 60% of standing height, knees bent, back nearly upright | front arm out low ahead, back arm out behind at hip height, hands loose | yes, with a slow breath in the knees |
| Weight to his toes; to his heels | 1 to 2 s each | the same places | a little lower | toes: chest over, arms forward; heels: sat back, arms wide | yes |
| In the air | 1 s | the same places | knees well up | back hand reaching for the board's edge | yes |
| Joy at the still place | 2.4 s | the same places | rises from the stance to standing | one arm flung high, a look back over the shoulder | once, ends standing easy |
In place (no travel), side on, chest to the open water; both sides needed, or a clip that can be mirrored.

## Gap rows (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`)
"Breather" (three rows), "When all his words come back" / "All his powers come back", "Nothing invites her to use it", "The played middle is thin", and the last part of "The power won at the pool": **ready, not wired**. The invitation is an idea only.
