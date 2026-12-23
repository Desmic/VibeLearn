# Task WL2: the place, second pass (first part)

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-WL2.md`. Started 23 December 2026, about 19:00.
Scratch: `_scratch_review/wl2/`. Build copy: `_scratch_review/wl2/game-a` (its `public` and `node_modules` are junctions: never remove it recursively).

## Files
- `src/worlds/first-words-creatures.ts` (data), `src/city/way-door.ts`, `src/city/swifts.ts`, `src/city/ground-animal.ts`.
- `tools/probes/wl2-build.sh`, `wl2-wire.py` (into the copy only), `wl2-dry.mjs` (creatures without a window), `wl2-look.mjs` (RTX looks, Intel logic), `wl2-sheet.py`.
- No shared file of the checkout was changed.

## How each works
- **Door.** `buildWayDoor` hides the play's own `warden-door` group and reads its leaf's angle: a tremble shakes the new door, a turn opens it. The play drops its block the moment it is answered; the middle is held here until the leaves are 70 % open; the stone at both sides stays solid. Charms spring, the seam's light goes out as the latch lifts. It stands open in the morning and the loss shuts it (`WAY_DOOR.morning`).
- **Swifts.** Skinned birds cling on the stone passage and the nest wall, drop off, fly a closed way through and round the court, come home. A run beneath scatters them. A second flock (one draw) is always up. All leave when the Warden comes; one comes home after the voice is back, then the rest. They steer off the lens and stay above heads.
- **Animal.** Five spots, a way over ground Zip could walk, startled by a run, comes to him when he stands still. `visit(at)` / `home()` for IM1. Hides while the Warden is here.
- None cast into the shadow map (drawn once and kept); soft spots instead. Must be ticked from both `tick` and `settleTick` (the play is not ticked in the Warden's scene).

## What the real wiring needs
`root`, `o.camera`, `o.zip`, `o.walkable`, `g`, `o.solid`, `o.tier`, `door`, `problems`, `phase`, `params`: all in `buildPlay` today; `LIVE.play` in `src/level.ts` after the split. The exact lines are in `tools/probes/wl2-wire.py`.

## State and measurements
- 23 Dec, about 20:00, from the supervisor: order is door, swifts, old boards off the court's gate. Part 5 (light through the day) goes to LT1. I have no landed or unlanded line in `src/worlds/first-words-moods.ts` or `src/kit/sky-mood.ts`. What I learned, for LT1: those moods already hold `afternoon` and `dusk`; `sky-mood.ts` has `force(name, k)`, `force(null)` gives it back, and SY1's short sky turns use it, so a slow light must sit under `force`; the shadow map is drawn once and kept, so a sun that moves needs it drawn again; the way's door and its passage face away from the morning sun, so what stands there needs fill.
- 20:16: build clean, no type errors. Dry run (`wl2-dry.mjs`, stand-in models, no window, about five minutes of game): no bird through the passage's stone, lowest over the court 2.2 m, nearest to the lens 3.4 m, all gone 10 s after the Warden comes, back after; the animal reaches its spots, `visit` and `home` work.
- Queued: logic run (Intel) `_scratch_review/wl2/logic.txt`; look run 1920x1080 `_scratch_review/wl2/look1920.txt`.

## The wiring of the boards (row: old boards off the court's gate)
They are built at `src/main.ts:1029` from `ECHO_SAYINGS` (the old game's sayings), unless `sayings=0`. In the first level nothing asks for them: `guide.ts`, `engine-holo.ts` and `play.ts` (`signFaces`) all take an empty `sayingsInWorld`. Line for the owner of `src/main.ts` (TS, for the integrator): add `&&paintedParams.get('level')!=='city'` to the condition before `?buildSayings(`.   // (task WL2)

## For AF1 / `src/run/warden.ts`
Old traffic comes back with `traffic(true)` (first-run.ts:248 today). My things need no line there: they read `__vlRun.phase` and the play's `phase` through `quiet`. My names (`way-door`, `court-swifts`, `court-animal`, `wl2-*`) are not in `OA_PALETTE.hide` or traffic's names and must stay out of them.

## For JG1 (jump and glide): edges of the court
- Low things a jump clears: flower bed rims, .61 and .66 m over the ground (at 5.55,5.15 and 5.35,-2.52).
- Rails: far side z -11.86, x -3 to 8.72 (open at the gap, x 1.2 to 3.8, in my copy); beyond it is open air over the water and, at the gap, the bridge's place. East rail x 8.72: open air over the lake.
- Stone passage (x -1.32 to 4.92, south face z -2.8): top 4.03 m, a roof he could stand on; it looks over the way and the Gate's water. Not climbable by a jump alone.
- Nest wall (face about x -9.2, z -1 to -11): top about 4.5 m; beyond it the town side, not dressed to be seen from above.
- The door of the way: a jump over it is not possible at jump height; a glide from the passage's roof lands behind it and would skip the door's problem. JG1 or PB1 should hold the way's air until the door is answered.
- 21:16: look run at 1920x1080 done (build b-377f476954ff). Seen: the **door** belongs (folded stone, gold lip, red to teal leaves against the red roofs and the water); shut, latch up, opening and open all read; the seam's light and the bird on the latch read. The **swifts** did not work: in flight specks, clinging they looked like grey paper. The **animal** was sand on sand. One cause for both: their colour is on the vertices, their map is near-white strokes, and my fill added the map's white over the colour. Mended in `matt()` (own light times vertex colour), birds 1.45 and far flock 2.6 times, far way nearer, wall spots lower. Not yet seen.
- Also mended: the far flock stayed away far too long after the Warden (its count ran on while he was there); the animal forgets it sat by Zip when it hides.

## Faults
- WL2-D1: a plain grey lamp post stands about 2 m before the door and cuts it from the passage's middle. Not mine; for whoever owns the way's lamps (TN1 has the lamp shape).
- WL2-D2: signposts and a round white arch behind the open door crowd its opening.
- WL2-D3: when he stands still by the stream the animal may sit down in the water.
- WL2-D4: the door's leaves, open, stick out behind the stone past the rail; from beyond they look long.

## For LT1
- No line of mine, landed or not, is in `src/worlds/first-words-moods.ts` or `src/kit/sky-mood.ts`. I looked at no mood in the game; only the morning was seen.
- `afternoon` and `dusk` exist as moods. `sky-mood.ts` has `force(name, k)` and `force(null)`; SY1's short sky turns use it, so a slow light sits under it. The shadow map is drawn once and kept: a sun that moves needs it drawn again.
- Morning: the passage's south face and the door's front are in shade; both read, the door with a small light of its own (`WAY_DOOR.fill`, stone .2, leaves .34). With 0 it is still readable, so LT1 may lower it.

## For TN1 (the new gate)
- The five bells and their frame hang in the opening; `MF2`'s Warden scene hides the frame by name (`saying-bell-frame`) in one shot. The old board hangs on that same frame and comes from `sayings`; bells stay when it goes (seen with `sayings=0`).
- Through the opening one sees the door of the way, at x 2.5, z -10.95, 3.1 m wide, 2.8 m tall. Keep the opening's middle near x 1.8 and its clear height near 3.5 m, so the door stands whole in it.
- Five swifts cling to the south face (z -2.8, x -.98 to 4.72, y 3.3 to 3.62). A new gate needs five flat places facing +z, each about .5 m wide and .6 m tall, 3 to 4 m up, clear of vines; give me x, y, z and I change `SWIFTS.perches` (`src/worlds/first-words-creatures.ts`).

## For PT1 (the great tree)
- Four swifts cling to the nest wall behind the tree: x about -9.2, z -2.3, -3.3, -8.1, -9.3, y 2.2 to 2.7. The crown and hanging leaves should not come below about y 3.2 in front of them.
- Birds fly a closed way round the tree: (-15, 11.5, -10), (-17, 9.5, 2), (-12.5, 6.5, 8.5), then in over the court at (-6.5, 4.6, 7.2), with about 2 m to each side. The crown should stay out of that, or tell me its new outline and I move the way.

## For HP1
The swifts' ways and places are the numbers above, in `SWIFTS` in `src/worlds/first-words-creatures.ts`.

## Lines in `src/city/court-place.ts`
None needed from me.
- 22:52: logic run done (`_scratch_review/wl2/run/i/logic/logic.json`). Shut: he cannot get through the door, its stone or round it. Answered: the middle stays solid until the leaves are clear, then he walks through; the stone stays solid. At the open rail he stops at z -11.66, no fall. Birds: lowest 2.3 m, nearest to the lens 2.7 m. Animal: all five spots, `visit` and `home` work.
- 24 Dec, 00:20: the 844x390 look (build b-d556073362aa, before the split, with the colour mend) is queued: `_scratch_review/wl2/look844.txt`, ends with a line `exit <n>`; stills in `_scratch_review/wl2/run/844/`.

## The joined build (JB1): after SY1, AF1, GT2, ZP1, IM1
- `python tools/probes/wl2-wire.py --check <copy>/src`, then without `--check`. New files it needs: the four under "Files". It touches `src/city/play.ts` (imports, one block before `const api`, two ticks), `src/city/play-resume.ts` (one start), `src/main.ts` (the old boards).
- My rail lines are gone: the rail is PB1's.
- `?pf3=door` is PB1's. Mine is now `?stand=shut-door`: after the loss, the dark solved, he stands before the shut door. `?wl2=0` leaves the door, birds and animal out. `?sayings=1` brings the old boards back.
- **With PB1, open:** PB1 hangs a dent and two strips of light on the old leaf (`userData.leaf` of `warden-door`). `way-door.ts` hides that whole group, so they would not be seen. PB1 should hang them on the new door's `leafL` / `leafR` (`__wl2.wayDoor`, or `buildWayDoor`'s return), or drop the two strips: the new door has its own seam of light.
- **IM1:** the animal has `at()` (where it is) and `sitting` (true once it has sat down); wait for `sitting` after `visit(at)`.
- **LT1, `wallLight` in `tickWall`:** not mine. I have no line in `src/city/court-place.ts`; it is WL1's.

## Shots for the joined run (both sizes, 844x390 and 1920x1080, High, `zip=v5`, muted)
The steps are in `tools/probes/wl2-look.mjs` (runs `door`, `court`, `warden`). The stills that decide:
1. `stand=shut-door`: `pose(2.2,-6.4)` shut, seen through the passage; `pose(2.5,-7.9)` shut; say `bird`, then stills at latch up, half open, open; `frame([2.2,2.2,-15.4],[2.5,1.4,-10])` from beyond.
2. No extra switch: `pose(-1.2,5.6)` with the birds clinging (`__wl2.swifts.home()`, wait for 7 `cling`), then `__wl2.swifts.out()` and nine stills .7 s apart; the same place with `wl2=0`.
3. `pose(1.2,4.4)`, walk to (1.25,-1.6): the birds burst off.
4. `pose(1.6,1.9,-.75)` once the animal sits on the bed's lip (`state.high > 0`); he stands still at (-.2,4.2) until `state.by`.
5. `run=warden`: scene, the empty court after it, the first bird home after `regain()`.

## For JB1
- Take `tools/probes/wl2-wire.py` as it is in the checkout from 24 Dec 00:15 (the old one, for the unsplit file, is the one that stopped at "tick").
- Check, writes nothing: `python tools/probes/wl2-wire.py --check <copy>/src`
- Put in: `python tools/probes/wl2-wire.py <copy>/src` (after SY1, AF1, GT2, ZP1, IM1; the copy must lie under `_scratch_review`). It ends with "written", or names every text it did not find and writes nothing.
- It anchors on `$.tickProblems(dt);` alone, so lines behind it (PB1's) do not matter.
