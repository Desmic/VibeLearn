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
- 12:33 Look runs `k10` (1920x1080, the whole steered ride) and `k11` (boat, moon). In the boat he stood in the bow behind the sail with foam over the floor: moved to the stern, hull 0.3 m higher; look run `k13` (13:26) shows it right.
- 12:43 Types: `npx tsc --noEmit` clean over the whole project, on the final source.
- 13:30 The Low tier was not looked at again: the Intel run `l6` waited over three hours for its slot and was stopped. Wiring, sound, frame rate and a thumb on a phone: not done, not judged.

## Evidence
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
- **LW1-D4** `AudioContext encountered an error from the audio device or the WebAudio renderer` in the logs of `l5`, `k3`, `k10` and `k11`. Probably the loaded PC; not proven.
- **LW1-D6** A green hill of the town stands in the wall's water near a -130 (seen in `k9`, picture not kept; the hill itself, from a distance: `film-stick-let-go-844x390.webm`). The ride turns back before it. For WL1.
- **LW1-D7** A lake sailing boat's great sail can pass right across the lens (same film). For the owner of the lake's life.

## For the owner of `src/first-run.ts`
The place it belongs: today `toGate()` is called when he walks on to the way past the seal (`z.z < F.end.onto`) or after the wait. The ride goes between.
1. imports: `import { buildWallRide, type WallRide } from './city/wall-ride';` and `import { WALL_RIDE_TRY } from './worlds/first-words-wall-ride';`
2. in the options: `input?: () => { x: number; y: number }; wall?: () => LakeWall | null; lakeThing?: () => { obj: T.Object3D; props: Record<string, number>; radius: number; height: number; word?: string } | null; zipBody?: () => RideZip; reduced?: () => boolean;`
3. beside `toGate`: `let wallRide: WallRide | null = null; const toWater = () => { const th = o.lakeThing?.(), w = o.wall?.(), b = o.zipBody?.(); if (!th || !w || !b || !o.input) return false; holdPlayer(); wallRide = buildWallRide({ scene: o.scene, camera: o.camera, wall: w, zip: b, input: o.input, reduced: o.reduced ?? (() => false), ashore: { at: new T.Vector3(...WALL_RIDE_TRY.ashore.at), yaw: 0 }, onDown: () => { wallRide?.dispose(); wallRide = null; toGate(); } }); return wallRide.begin(th, new T.Vector3(...WALL_RIDE_TRY.from), WALL_RIDE_TRY.yaw); };`
4. in the tick, where the walk on to the way ends: `sealOpenAt = -1; if (!toWater()) toGate();` (only the walk starts it, never the wait: a player who stands still goes to the Gate as now)
5. `wallRide?.tick(dt);` in the tick, and `if (wallRide?.active) return wallRide.shot;` first in the run's shot. While it runs the story is `frozen` and speech, goal line, say line and word lights are quiet.
Build it while the white of the seal's opening is up or while he walks to the edge, not on the step off it: its water, crest and wake compile then.

## For the owner of `src/story.ts`
In `buildFirstRun({ … })`: `input: o.input, reduced, wall: () => (window as any).__vlLakeWall ?? null, lakeThing: () => play()?.newestThing?.() ?? null, zipBody: () => o.zipBody`. The ride needs Zip's root itself (place and full turn), which `o.ride(p, yaw, lean)` cannot give: a wall needs all three turns. So from `src/main.ts`: `zipBody: { root: zipRig.root, lookAt: w => zipRig.lookAt(w), feel: n => zipRig.feel(n), act: (n, x) => zipV3?.act(n, x) }`, and `useClipFiles('acting')` before it (his crouch).

## For the owner of `src/city/play.ts`
`newestThing()`: the newest made thing as `{ obj: holder, props, radius, height, word }`, its body's mode set to `'owned'` until the ride ends. And a quiet for `air-letters`, `cell-motes` and the `fan-` lights while he rides (the workbench takes them off every layer).

## For the owner of the music (MU1)
`wallMusic(ride.height)`, 0 to 1, 0 when the ride is not on. The moment to meet is the touchdown (`on('touch')`): hold back on the way down, open there; `on('high')` is the first time the far shore is close overhead; `on('rest')` is the still water.

## The invitation (idea)
After the seal gives and his words are back, the wind takes the last thing he said out over the edge, and it waits there, bobbing over the drop, with the wall and the riders' wakes behind it. Nobody says anything. Stepping towards it is the yes. If he has said nothing, the way on is as now.

## For ZM1 / ZP1
There is no surfing clip: he uses `CrouchIdle`, turned across the thing. Wanted: a low sideways crouch (loop), a weight shift to each side, a tuck in the air, and a moment of joy to look back over a shoulder.

## Gap rows (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`)
"Breather" (three rows), "When all his words come back" / "All his powers come back", "Nothing invites her to use it", "The played middle is thin", and the last part of "The power won at the pool": **ready, not wired**. The invitation is an idea only.
