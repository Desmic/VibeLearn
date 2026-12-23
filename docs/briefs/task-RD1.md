# Task RD1: ride it, climb it, cross it

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first, then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-RD1-NOTES.md`. Paths are relative to
`experiments/bellweather-arcade`; line numbers are those of 23 December, 17:00, so find things by name.

## Why

Desmic, 18 Dec: "the most important thing about the game is the fun. The gameplay should be fun, or else we fail."
(`docs/PLAY-FIRST.md`). 19 Dec, on the wall of water: "So that people can do fun activities like surfing, next level kind
of surfing on that." (`docs/DECISIONS-20261210.md`). His bar for feel is Zelda BotW/TotK.

Today a player makes a dragon, gets on, pushes the stick and nothing happens. The gaps
(`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`, search the words in quotes):

- "Every ride and crossing runs by itself": a nine-second carousel round the court.
- "He cannot climb, walk on or bump into what he makes": he walks through his own tower and wall.
- "then the crossing is played for the player": he is carried over his own bridge in 3.4 s, no hand on the stick.
- "What a thing is made of changes its look and never what it does": a paper bridge holds like stone.
- "Zip has no visible feeling while riding" (the riding part of it).
- "The level's breather, riding the lake wall, does not exist in the run": it is built now, and not wired in.

## What the player gets, most felt first

1. **The stick flies the dragon.** He gets on and it is the player's: it banks, climbs, skims the court, and each mount
   feels like what it is (a kite quick, a boat heavy, a cloud slow). The whole animal is in the picture with him on its
   back, sitting or crouched, holding on. Getting off is as easy as getting on.
2. **What he makes is there.** Steps and a tower can be gone up, and the court seen from the top; a wall stops him.
3. **His own bridge, on his own feet.** It lies down over the gap and waits. The player walks him over the drop. A paper
   one sags under him, shows why, and leaves him safe to try again.
4. **The wall of water, after his voice comes back.** The place invites a word; the word becomes what carries him; the
   player rides it up the wall. No rules, no way to lose. Then the Gate.

## What exists to build on

**The play's ride**, `src/city/play.ts`: `startRide` (877; `loop` is the fixed circle, a function of time only), `endRide`,
`tickRide` (899), `setDown` (it does not take him up again until he has walked away), and boarding by walking on to a
thing that carries (1652), which asks that it is within .6 m of the ground: a dragon hovering overhead is boarded only by the word. JN1's joins call
`startRide` with a path of their own, so its arguments stay as `task-SP1.md` promises them. `crossGap` (1373) lays a span and then calls `startRide`; `sag` (1350); `stones`, `tickHop` and
`frameCrossing` are the letter stones, whose side-on lens works. `blocks.standAt` with `o.lift` (1649) is the only standing height.

**A steered seat**, `src/kit/steered-seat.ts` (LW1's; call it). `steeredSeat(surface, feel, lens, still)` gives place, tilt,
speed and a lens over any surface; `feel.fly` is open air. Its ends are a rectangle, it knows no obstacles, and without a
`pace` it never goes under 3 m/s. `RIDE_FEELS` in `src/worlds/first-words-wall-ride.ts` shows five feels.

**Climbing and bodies that work, bypassed**, `src/dream/dream.ts`: solid boxes (309 to 311), standing on what can be climbed
(451 to 458), over its own `made` list. The file is QM2's: borrow the idea into yours.

**Bodies and models.** `src/kit/thing-world.ts` already exists (the plan speaks as if it were new): `thingWorld`, `Body` with
`radius`, `height`, `mode`; `'owned'` means somebody else moves it. `seatOf` in `src/kit/made-things.ts` gives the `Seat` point
of the dragon, dog and boat; the kite and the moon have none. In `src/facade.ts`, to call: `addSolidBox`, `removeSolidBox`;
`addWalkRegion` (discs that cannot be taken away again); and `setExtraFloor(test)`, a floor that is whatever your function says
this moment, so a bridge can hold and then give way. It holds one function, and only the old crossing sets it (main.ts 1139), not this level.

**The rail across the gap.** `src/facade.ts:271` keeps a solid along z -12 to -11.72 from x -3 to 9, straight across the doorway (x 2.5). Solids
win over any floor, so by the code his feet stop near z -11.4 and he cannot walk on to a bridge at all; today's ride lifts him over it. The list of
solids is private to that file. Open it at the doorway in your copy with the wire script; PB1 asks WL1 for the same opening in the checkout.

**What it is made of.** The reading of a sentence already carries `weak` and `material` (`FreeRead`, `src/kit/utter.ts`; paper and
candy are weak). `makePainted` drops them. There is no strength among the properties.

**The stick.** `move()` in `src/main.ts` (888) returns early while `ridePos` is set, before it reads or clears the keys, so
they stay readable. The function that reads stick and keys, `input`, is given to the story (main.ts 1121), not to the play. While `ridePos` is set
it also counts a drag across the picture as steering. The `ride` handed to the play (1147) takes a place and a yaw only; the skiff's
`rideSkiff` (1097) takes a lean as well. Without a lean Zip stays bolt upright while his dragon banks.

**The ride on the wall.** `buildWallRide` in `src/city/wall-ride.ts` (`begin`, `tick`, `shot`, `active`, `height`, `leave`); `?wallride=1`
shows it. It landed today; LW1's second round on it has not yet, so its lines still move. Letting go after steering is already meant to bring him to the lanterns in good time (`WALL_RIDE.lazy`).
"The wiring, for RD1" in `TASK-LW1-NOTES.md` is a corrected proposal, never compiled: read it, do not paste it.

**Music.** `wallMusic(height)` in `src/worlds/first-words-score.ts`: nothing calls it yet, and it is silent until the score itself is wired in
(`TASK-MU1-NOTES.md`, "For package RD1").

**His body on a ride.** `CrouchIdle` comes with `useClipFiles('acting')`. ZM1 has made surfing clips for the wall (SurfRide, SurfToes, SurfHeels,
SurfTuck, SurfJoy, in `public/characters/zip-ride-clips.json`), with the lines that would play them in `TASK-ZM1-NOTES.md` under "LW1-R19, the ride clips". Those lines go in LW1's `wall-ride.ts`.

Known from the reviews (rows in `qa/found-20261222.md`, Grep by id):

- AS1-D3: the circle takes the lens through the great tree's crown. `crowns()` in play.ts lists its leaf masses. Both he and
  the lens behind him need to clear them, or the crown fades.
- AS1-R8, and QM1's review: most of the dragon is under the bottom edge, and on a phone Zip is lost between the wings. Bring the
  lens back and up until the mount's box fits.
- AS1-R16: he stands on it like a figure on a shelf. One seated or crouched pose on the `Seat` point. `CrouchIdle` is what
  the wall ride uses; a proper pose on a mount is ZP1's to make, once ZM1 has landed. Use `CrouchIdle` until then.
- From JN1: `tickRide` moves and rescales whatever he crosses on, so a bridge leaves the gap with him, swollen. A bridge he walks stays put.
- From PL1: one run of the kite's ride broke off at the door after a single 13.4 s frame. Cause unknown; PL1 is looking.
- AS1-D4: a made house can be placed behind people. It is WL1's (`src/city/play-place.ts`) and has been sent there; know it when you pick things to climb.

## What starts now, and what waits

**Now, touching no file in other hands:**

- `src/kit/mount-ride.ts`: a steered mount over the seat, kept off obstacles it is handed, with a lens that fits the mount's box
  at both shapes of screen.
- `src/kit/thing-body.ts`: from a thing's box and properties, where he can stand and how high, what stops him, how a span
  carries his weight. `thing-world.ts` may take additions; the running play imports it, so keep what it does today.
- `src/worlds/first-words-rides.ts`: feels, lens, strengths, any new lines as `VOICE_LINES`.
- `src/city/ride-place.ts`: one entry function, `buildRidePlace(...)`, which the play will call.
- `tools/probes/rd1-build.sh` and `rd1-wire.py` (pattern: `jn1-build.sh`, `jn1-wire.py`): marked lines into your build copy
  only, `_scratch_review/rd1/game-a`. There you can ride, climb and cross for real.

Parts 1 to 3 can be finished in that copy. **Then stop and report**, with the exact lines you need in others' files.

**When the supervisor says the split (SP1) has landed:** `src/city/play-rides.ts` is yours, with everything from `crossGap` on. The
play's lens stays in the core: one marked line there. Handing `input` to the play needs a line in `src/main.ts` (SV1 has it
first, then HN1, then TQ1) and one in `src/dream/dream.ts` (QM2): give each holder the line; the lean goes with it. The opening in the rail
is WL1's. PB1 shows the drop and the edge (`src/city/gap-edge.ts`) and hands you the path of his hop over the stones. Keep SP1's announcements
in the file told (`rideBegan`, `rideEnded`, `crossed`): others listen. `tools/wholerun.mjs:61` says "bridge" and waits to be carried over; once he
walks it himself, that run has to walk too, or everybody's whole run stops at the gap. Carrying `weak` on to the made thing is asked of SY1 (`play-making.ts`).

**The wall's wiring, after the split and LW1's landing.** SP1's page gives `src/run/return.ts` to LW1; the supervisor gives the
wiring in it to you. LW1 keeps its ride files and answers questions. What the reviews found:

- LW1-R1: `holdPlayer()` hides the phone's stick and empties the keys, so he could not be steered. Hold the walk without it; the full hold belongs to `toGate()`.
- LW1-R4: if the play's own ride has him, set him down first, as `toGate()` does.
- LW1-R5: pass `low: quality().tier === 'low'`.
- LW1-R6: the menu's "Back to safe ground" calls the ride's `leave()` before he is placed.
- LW1-R9: he rides a word said after his voice is back (decided below).
- LW1-R10: build and compile in the white of the seal's opening; only `begin()` at the edge.
- LW1-R11: the types `LakeWall` and `RideZip` need importing, and the lines for main and the play land together.
- LW1-R13: afterwards the thing gets its own movement and `home` back. LW1 sets it to one side.
- LW1-D3: the play must let go of the thing fully. Cause unknown; the growing block in the tick writes scale and place whatever the mode, so look there first.
- LW1-D5: the loose page and the word lights are quiet while he rides (they are MI1's and IN1's: ask). The small drifting letters are meant and stay.
- Do not begin while the play's own lens is still on the new word (5.8 s).
- LW1-D8: past z -53.5 there was no floor in the morning with the seal shut (the first thing below is 20 m down), and `F.end.onto` is -55.2. Look at what is there
  once the seal is open before he is walked that far. LW1's landing place is now z -53.2.
- Call `wallMusic(ride.height)` each tick, and `wallMusic(0)` once when it ends, also when it is cut short.
- `LEVEL.change('mayLeave', ...)` can keep the Gate waiting. `tools/wholerun.mjs` then needs the new stretch of route.

## Files

**Yours now:** the new files above, `src/kit/thing-world.ts` (additions), `tools/probes/rd1-*`, `quality/rd1/`, `_scratch_review/rd1/`, your notes.
**Yours after the split:** `src/city/play-rides.ts`, the wiring in `src/run/return.ts`, `tools/wholerun.mjs` (the whole route: you are its one holder).
**Read, do not edit:** `src/city/play.ts`, `src/worlds/first-words-play.ts` (QM1, then SP1); `src/dream/dream.ts`, `src/first-run.ts`,
`src/worlds/first-words-run.ts` (QM2, then SP1); `src/main.ts` (UI1 and CM2 now, then as above); `src/story.ts` (SV1 has the run's lines in it after the split: give it yours);
`src/kit/steered-seat.ts`, `src/city/wall-ride*.ts`, `sky-surf.ts`, `src/worlds/first-words-wall-ride.ts` (LW1); `src/facade.ts`,
`src/city/play-place.ts` (WL1); `src/kit/made-things.ts`, `public/props/made/` (AS1); `src/zip/` (ZM1); `src/kit/close-in.ts`,
`lens-glide.ts`, `src/occluders.ts` (CM2); the score's files (MU1); `src/city/joins/` (JN1); `src/kit/utter.ts` (WK1).

Where Zip should react (getting on, the first bank, the top of a tower, a sagging bridge), write the moment and the feeling in your notes for ZP1.

## Decided already, and not yours to decide

The supervisor has decided, for the wall:

- The ride starts from a word said after his voice is back, and the moment invites one. If nothing is said for about 20 s it may
  fall back on the last thing he made, so nobody waits out a silence.
- Once the player has steered, letting the stick go brings him to the resting place within about 10 to 15 s. A player who never
  touches the stick keeps the long, lazy ride.
- The way to end it is shown in the world (the place he rests, the lanterns), never as a button.

Settled by Desmic on 23 December (WAVE3, section 2): Zip jumps and glides on foot, which JG1 builds, and the taste of the bare isle is in, which is GT2's. Build neither; leave the resting place free for an isle.

How a mount feels, how he climbs, how a bridge gives, what the lens does: yours. "no amount of rule should hinder our
creative freedom, this is very imp" (Desmic, 22 Dec).

## What to show

Without a window: a table printed by a script, over the eleven models in `src/worlds/first-words-made.ts`, the flower (built in code) and the things to climb: size,
seat, standing height, how much of the mount's box is in the picture at 844x390 and 1920x1080, and whether a steered path or its lens
enters a crown. Whether the stick turns him, a wall stops him, a bridge holds or sags: the logic lane (`VL_CHIP=intel`).

A silent film of the look run (`VL_VIDEO=<folder>`, kept in `_scratch_review/rd1/`) shows a turn better than stills do.
One full look run at each size, muted, on the RTX, as JPEG sheets in `quality/rd1/`: the dragon in a turn, low and high; the kite and
the boat; him on top of a tower; stopped by a wall; halfway over his own bridge; the paper one sagging. After the wiring: the invitation, the
leap, high on the wall, the rest, the Gate.

Say plainly what stills cannot tell: how steering feels under a thumb, true speed, the sound.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **The opening in the rail at the gap.** One opening at the doorway (x 1.2 to 3.8, the width of the door's block) in three
  places at once: the solid and the drawn balustrade in `src/facade.ts` (271, 272) and the rail in
  `src/worlds/first-words-court-kit.ts` (114). WL1 is asked to make it in its open round; if WL1 lands without it, WL2 makes
  it and has those lines of both files. PB1, RD1 and JG1 open it only in their own copies. Whoever makes it looks that he still
  stops at the edge when no bridge is there.
- **The pose on a mount.** After ZM1 has landed ZP1 makes it, under the name `MountSit`, for a mount's `Seat` point; RD1
  calls it from the ride with `window.__vlZipV3.act('MountSit', { hold: true })`. Until then RD1 uses `CrouchIdle`.
- **What a thing is made of.** In `play-making.ts` SY1 lets a made thing keep `weak` and `material` from its reading
  (`FreeRead`); RD1 reads `thing.weak` and `thing.material`. The two fields on the type `Thing` are one marked line in
  `src/city/play-ctx.ts`, which has no owner: SY1 writes it.
- **`src/kit/thing-world.ts` is RD1's.** If followers still bunch when Zip turns, although each has its own `Body.offset`,
  SY1 writes the change and RD1 puts it in.
- **The wall ride's lines in shared files.** RD1 writes them, SV1 puts them in during its turn: in `src/story.ts` (after the
  split) what the run hands to the ride; in `src/main.ts` the `input` and the lean for the play, `move()`, and the ride's
  `leave()` before `#restart` places him. They land together with RD1's wiring (LW1-R11). If SV1's turn at `src/main.ts` is
  over, they go to HN1, then TQ1.
- **One stick for every ride.** Mounts and the wall ride both take `input: () => ({ x, y })`, x right and y forward, -1 to
  1, from the one `input` in `src/main.ts`. HN1 joins the pad inside that function when it has the file, so RD1's mounts and
  LW1's wall are steered by a pad without a change of their own.
- **The whole run's route.** RD1 is the one holder of `tools/wholerun.mjs` after the split. PB1 (dark, door, gap) and IN1
  (pool, seal) write the line they need for it, and it lands with their change.
- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.
- **What he stands on.** RD1's `src/kit/thing-body.ts` says where a made thing can be stood on, how high, and what of it stops him; JG1
  reads that and writes no second one. While RD1's climber or a ride has him, the leap is off; an ask from the top of a
  thing is JG1's. `setExtraFloor` in `src/facade.ts` holds one function and it is RD1's: JG1 does not set it.

If something in this brief cannot be done as written, stop and report instead of working around it.
