# Task LW1: the wall of water, ridden with everything back

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules). Notes: `experiments/bellweather-arcade/TASK-LW1-NOTES.md`. Paths below are from `experiments/bellweather-arcade`.

## Why

Desmic, 19 Dec, on the wall of water: "So that people can do fun activities like surfing, next level kind of surfing on
that" (`docs/DECISIONS-20261210.md`). And, 18 Dec: "The gameplay should be fun, or else we fail" (`docs/PLAY-FIRST.md`). The
level's page says: "The lake wall. No rules. Ride something she made up the wall of water." (`docs/FIRST-LEVEL-BUILD.md`).

What it answers, from `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` (search the words):

- "breather" (three rows): the film shows people surfing the wall and the player never touches it.
- "When all his words come back", "All his powers come back": the best toy returns and the level takes control seconds later.
- "nothing invites her to use it": his voice returns and the say line stays shut.
- "The played middle is thin": a player who knows the answers has about five minutes in hand.
- "The power won at the pool": its last part only; after the seal there is nowhere to use anything.

The first part of this task is played only behind a test switch, so in your report these rows are "ready, not wired" until the
later part puts the ride in the run.

## What the player gets, most felt first

1. **The ride.** The stick moves and he carves. The water tilts from flat to a wall under him, the town drops away, and the
   far shore hangs overhead in the sun. Climbing costs speed, dropping gives it back, a hard turn throws spray, and a crest
   lets go of him for a moment. Nobody counts, nothing is asked, and nothing can be lost. Letting go of the stick is a
   lovely, lazy ride too.
2. **On something he said.** The word he says at the water becomes what carries him. A kite, a boat and a moon should not
   feel quite the same, and an absurd one should be funny and still ride well.
3. **The way on to the water.** From a narrow walkway to all that space: it could be the picture people remember.
4. **Company.** Other riders, birds at the surface, the wake drawn behind him, the town small below.
5. **Coming to rest** when the player feels like it, somewhere quiet, and the Gate only after that.
6. **The invitation** (built with the later part; have an idea for it now). When his voice returns, the place itself makes
   the player want to speak.

Look at painting 35 (`authoring/concepts/out/35-water-wall-chatgpt-20261218.jpg`): the low lens, the diagonal, the lantern
ring, the breaking crest, the herons, the town's reflection. Its Zip is an old design. Desmic said of 35 to 37 that they
work. They are a direction, not a list.

## What exists to build on

- **`src/city/sky-surf.ts`**, free and yours. `buildSkySurf(parent, lane, length, reduced)` (line 188) is a surf section for
  the old skiff flight: a water sheet that takes the scene's light, a wake that remembers where he was, spray, seven flying
  fish (`buildShoal`), another rider crossing, and a jump on a hard cutback. Its shape is fixed: distances 8 to 122 m along a
  lane, a bank of its own (`wall`, `envelope`, `surface`), nine metres of steering. It is not the big wall. Its
  water, wake, spray and fish are what to borrow. `src/story.ts:1467` still calls it, so keep that export compiling.
- **`src/kit/lake-wall.ts`**, read only: the real wall. At run time it is `window.__vlLakeWall`, with `at(u, v, lift)`,
  `upAt(v)`, `frameAt(...)`, `farPatch(material)` and `opts`. Its data is `OA_WALL` (`src/worlds/first-words-city.ts:597`).
  - The foot is at x 66, y -60; the bend's radius is 215 m. The water ends at the shore, about v .5: some 320 m of water up the
    curve, from flat to nearly upright, reaching about y 140. The lake (`OA_LAKE`) lies at y -56 from x 9 to 108. The way
    past the seal is near x 2.5, z -54, y 0: a drop of more than fifty metres to the lake.
  - The bend comes up through the lake's surface only at about x 107 (v .064). Before that he is on the flat lake, which is a
    separate sheet (`buildLake` in `src/city/court-paint.ts`). Mist and thrown drops stand where the two meet (`WALL_SPRAY`).
  - The face is already painted as water falling toward the foot (`src/kit/falling-sheet.ts`, look `WALL_FALL` in
    `src/worlds/first-words-water.ts`, WL1's), so water of your own has to agree with that flow. Four small sails with long
    wakes already ride it between v .04 and .49, wherever the wall's own clock puts them.
  - It was made to be seen from far off: its strokes are metres wide and its mesh is 96 by 72 over 4.2 km. Close up it will
    probably need water of its own round the rider, laid on the same curve and melting into the big sheet.
- **`src/kit/lane-flight.ts`**, read only: how steering, speed, lens and lean were done for the skiff (its `tick` and `shot`).
  It moves along a lane; you want freedom over a surface.
- **`src/main.ts`**, read only: `rideSkiff(p, yaw, lean)` (line 1059) seats him; `followSeat` (1054) puts him there at the
  start of each frame with yaw and lean only. The story ticks after that and the camera after the story, so a ride ticked
  with the story can set his full tilt (`zip.quaternion`) itself, with no change in `main.ts`. A shot is
  `{ pos, look, cut, rate, raw, shake, roll }`; `raw: true` leaves your lens alone.
- **`src/city/play.ts`**, read only: `say(text)` (124) makes a thing and `wrap` (163) puts it in a group under the play's root.
  `startRide` (801) and `tickRide` (823) are today's ride: a nine-second loop that reads no stick.
- **Sound:** `sfx.surf(turn)` and `audio()` in `src/sfx.ts` (call, do not edit). `lakeWallAddOns` in `src/kit/wall-spray.ts` shows
  how a game hangs things on the wall.

## What starts now, and what waits

**Now, without touching a file in other hands:**

- **The steered seat, a kit file.** Give it a stick, a surface (a point, its up, and where it ends) and a feel, and it gives
  back place, tilt, speed and a lens. Sounds and effects are the caller's. RD1 will put the dragon on it, so it names no
  game content and should cope with open air as well as water.
- **The ride, as a place file and its data.** One entry function, something like
  `buildWallRide({ scene, camera, wall, zip, ride, input, reduced, feel?, look?, sound? })` returning
  `begin(thing, from)`, `tick(dt)`, `shot`, `active` and `leave()`, with a callback once he is down. Where he lands is data.
- **A way to try it.** `main.ts` is in other hands, but `sky-surf.ts` is yours and is loaded with the game, so one marked line
  there can read `?wallride=1` and import a new file, as `src/court-scene.ts:172` does for `stage=clips`. With `film=0` the
  morning starts with every word his. The try file can work from the page's own handles:
  - `window.__vlStory`: wrap `tick` (not calling the old one keeps the Warden's clock still) and override its `shot` and
    `frozen` getters while he rides, so the lens is yours and the walk leaves him alone. None of these handles exist yet when
    `sky-surf.ts` loads, so the try file waits for them and for the player to have control.
  - `window.__vlDebug.zipRig.root` is Zip. `window.__vlPlay.say('a red kite')` makes the thing; its body is then the newest in
    `__vlPlay.world.bodies` (`obj` is its group, with `radius` and `height`; "three kites" adds three). `__vlPlay.things` gives
    only a summary, not the objects.
  - The play ticks after the story and moves every body itself, so a ride that only sets `obj`'s place is undone each frame.
    Set the body's `mode` to `'owned'` and it is left to you (`src/kit/thing-world.ts:57`); this also stops the play's own ride
    from picking him up when the thing is one that carries.
  - While `frozen` is true the say line will not open, so speak first or call `say`.
  - The game's own stick is not reachable from there: listen for keys and a drag in the try file.

  A probe on `tools/probes/lib/player.mjs` opens it with `query: { film: 0, wallride: 1 }`. This was read in the
  code, not run. The try file is a workbench; nothing in the ride should depend on it.

**This package needs look runs early**, because whether a ride is fun and whether the water holds up close cannot be judged from
code. The queue serves whoever asked first, so ask as soon as something moves, and take the film and several stills in one run.
The seat, the data and the shape of the ride need no window. Get an ugly ride moving first, look, then make it beautiful.
`VL_VIDEO=<folder>` records a silent film of a look run: motion says more than stills here. Does the stick steer, does it end, does the thing
carry him: those can run on the logic lane.

**Stop and report there.** Later, when the supervisor says so:

- After TS4 (and the supervisor's word that `src/story.ts` is free): the run needs the seat, the stick and the
  reduced-motion setting handed to it where `src/story.ts:1946` builds it.
- After SP1: the way and the voice's return. The seal opens, his voice comes back, the wall invites him, the ride, the landing,
  then `toGate()` instead of its timer; the play hands over the thing he made; `tools/wholerun.mjs` learns the new route. Write
  the exact lines you want in your notes.
- After WL1: anything you wish `src/kit/lake-wall.ts` or the lake did differently. Write it down.

## Files

- **Yours:** `src/city/sky-surf.ts`. New: `src/kit/steered-seat.ts`, `src/city/wall-ride.ts`, `src/city/wall-ride-try.ts`,
  `src/worlds/first-words-wall-ride.ts` (numbers, colours, any new lines with speaker and direction for VZ1, as
  `VOICE_LINES: { speaker, text, direction }[]`, the name and shape WK1, MI1, CT1 and JN1 also use),
  `tools/probes/lw1-build.sh` (start from `wl1-build.sh`, which builds over one copy, `game-a`),
  `tools/probes/lw1-look.mjs`, `quality/lw1/`, `TASK-LW1-NOTES.md`.
- **Read only:** `src/kit/lake-wall.ts`, `src/kit/falling-sheet.ts`, `src/kit/styled-water.ts`, `src/worlds/first-words-water.ts`,
  `src/city/court-place.ts`, `src/city/court-paint.ts` (WL1);
  `src/worlds/first-words-city.ts`; `src/city/play.ts` and `src/first-run.ts` (several, then SP1); `src/main.ts` (several);
  `src/story.ts` and `src/worlds/first-words-run.ts` (TS4 and others); `src/sfx.ts` and `src/worlds/first-words-sound.ts` (FS1);
  `src/zip/` (ZM1).
- The lift in the music is MU1's: it makes `wallMusic(k)` (0 to 1, how high he is) in `src/worlds/first-words-score.ts`. Do not
  import it yet: give what `buildWallRide` returns a `height` from 0 to 1, and say in your notes what moment the music should
  meet. The line `wallMusic(ride.height)` (0 when the ride ends) is yours, in the later wiring.
- How Zip should hold himself on a ride, and where his face should answer, goes in your notes for ZM1 and ZP1.

## Decided already, and not yours to decide

Decided by the supervisor: the ride goes ahead; no rules and no way to lose; the stick steers; something he said is what he
rides. How it feels, looks and is filmed is yours, and so is anything better you find on the way.

Desmic's: whether Zip's bare isle is in level one. Leave a natural place to come to rest that could later be its shore, and
decide nothing about it.

## What to show

- A short silent film of one whole ride, from the word to the landing, and one with the stick let go.
- One sheet at 844x390 and one at 1920x1080: stepping off, low on the water, high on the wall with the shore overhead, a hard
  turn, in the air, coming to rest. Beside them, painting 35 and a line on where it falls short.
- Three different things ridden, one of them absurd.
- Say plainly what you could not judge: sound (nobody has heard it), true speed and frame rate (a look run cannot give them),
  a thumb on a real phone.

If something in this brief cannot be done as written, stop and report instead of working around it.
