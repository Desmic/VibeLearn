# Task WL2: the place, second pass

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-WL2-NOTES.md`. Paths are relative to
`experiments/bellweather-arcade`; line numbers are from the afternoon of 23 December, so find things by name.

## Why

Desmic, 18 Dec (`docs/WORLD-BIBLE.md`, section 3): "Everything in that world has to show the abundance of material and
technology and intelligence we have in the world. Also beauty." And `docs/DIRECTING.md`, point 6: "The day's light is the arc
of the level."

The gaps this answers (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the words in quotes):

- "The way's doors and buildings are medieval": the player stops longest at an oak door with brass straps.
- "No living creature is near the player": birds are heard and never seen.
- "The old game's teaching boards still hang": panels of sentences for a skiff puzzle this level does not have.
- "The sky over the court is emptied" all morning, and the old toy traffic comes back just after the loss.
- "The day never moves": one morning light from the first word to the Gate.
- "The town's own matter never answers when its people talk".
- "The people on the big halls beside the court are plain upright capsules". The same pegs stand on the far bridges and on the lake wall's boats.

The door and the boards were seen in stills of a played build (each entry names its sheets); the others come mostly from reading code. Look at those
sheets first, and check the rest in the look run you make anyway.

## What the player gets

Most felt first; each is worth having alone.

1. **A door from the year 4000.** Folded stone with a gold lip, two pleated leaves meeting along a seam of light, and a latch a bird
   can lift. It shakes under a heavy thing. Solved, the latch lifts, the charms swing, the seam fades and the leaves curl back.
2. **Swifts.** They cling to the nest wall, pour out over the court, and scatter when Zip runs up. When the Warden comes they are
   gone, and the player notices the quiet. Whether and how they return is yours.
3. **One small golden animal** in the court with its own business: it sits, hops, startles, and settles again if he is still.
4. **No boards over the way**, and something of the town's own if the arch looks bare without them.
5. **Light that moves** from morning, through the loss, to the return. The same point of DIRECTING goes on: "Under the Warden colour leaves; it does not
   turn dark and spiked."
6. **Walking figures on the halls** in place of pegs.
7. **A craft or a kite in the morning sky** that belongs to painting 34.
8. **A town that answers talk:** leaves, mist, water or the air lights stir where somebody is speaking. The words the player can
   collect are lights too, so the two should not be mistaken for each other.

## What exists to build on

**The door.** `public/props/way/way-door.glb`; `TASK-AS2-NOTES.md`, "The door of the way", gives every pivot and angle.
- Today's door is `doorMesh` in `src/city/play.ts:1291`: a group named `warden-door`, its one leaf in `userData.leaf`, built
  by `setupProblems` when the words are lost. Its middle is x 2.5, z -10.95, and the player comes from +z. `restyleDoor`
  (`src/city/way-dress.ts:308`), called from `court-place.ts`, dresses it in oak.
- Hide the old door by the group's own `visible`, not part by part (`restyleDoor` adds parts to it up to half a second later). Its leaf still turns while
  hidden: read that angle (`rotation.y` = `doorOpen` * 1.7, plus a small shake) and drive yours. So the look needs no change in `play.ts`; only the solids below need the play's `o.solid`. `window.__vlPlay.problems` gives `{ id, solved, how }`. Opening takes about 1.4 s; for `latch` and
  `slip` the latch is heard at 1.15 s, so yours may start late and take longer.
- The game blocks x 1.2 to 3.8 and drops the whole block when the door is solved, but the stone is 3.12 m wide. Add two side solids, about -1.56 to
  -.74 and .74 to 1.56 from the middle (AS2-R11), and keep the walkable gap to about 1.0 m, allowing for Zip's own width (AS2-R24).
  In the play a solid is `o.solid.add(minX, maxX, minZ, maxZ)` and `o.solid.remove(handle)`. If your leaves open slowly, hold the middle until they are clear.
- Load it with `loadProp('way-door', '/props/way/')`. It is 3 MB and the door is built at the moment of the loss, so load it well before.
- `Charms` turns by minus the latch's angle, with a little lag (AS2-R19). The gold catch shows in the open doorway: turn the right leaf a few
  degrees further if its head stays behind the stone, otherwise leave it (AS2-R28). From beyond, an open leaf's upper half stands
  outside the stone: first see whether the lens ever looks back at it (AS2-R20). If the door looks bare in place, say so (AS2-R30).

**The creatures.** `public/props/life/swift.glb` (`Fly`, `Glide`, `Perch`), `swift-far.glb` (shapes `WingsUp`, `WingsDown`),
`ground-animal.glb` (`Idle`, `Hop` at 1.6 m/s, `Startle`). `TASK-AS3-NOTES.md`, "For WL2", says how to drive each.
- `loadProp(name, '/props/life/')` in `src/kit/kit.ts` returns only the scene, without clips, and its plain clone does not give a skinned model
  its own skeleton. For the swift and the animal use `loaderFor()` from the same file and three's `SkeletonUtils.clone`.
- The nest wall is the `nestwall` piece of `OA_PLACE` (`src/worlds/first-words-city.ts:730`: at -10.3, -.5, -6.4, 12 m wide, facing the court). It has no
  hollows: let the birds come from behind the greenery or the top edge, or add hollows. Vary roll by about 25 degrees, spacing and the start
  of `Perch`; turn some side-on so the white throat shows (AS3-R11). Perches a body length (.35 m) below the ledge (AS3-R12).
- The far flock vanished on a phone at 25 to 60 m: fly it at about 10 to 25 m or scale it up, and judge it moving at 844x390 (AS3-R13).
  The swift is .77 m across, the far copy .70, so scale that by about 1.1 (AS3-R23).
- Until AS3's next export, keep swifts beyond about 4 m (AS3-D1) and take no close shot of the animal's face (AS3-R25).
- The old birds' loop from hollow to court and home is in `src/kit/half-garden.ts:338`, unused since `nestWall` was commented out in
  `first-words-court-garden.ts`: borrow the idea. `window.__vlRun.phase` says `scene` when the Warden has come.

- The game draws its shadow map once and redraws it only when Zip has gone 8 m or the sun turns (`src/main.ts:962`), so a moving leaf, bird or animal that casts
  into it leaves its shadow behind. Leave them out of it and give the animal a soft spot under its feet, as Zip has.

**The rest.**
- Boards: `ECHO_SAYINGS.places` in `src/worlds/first-words-echo.ts:47`, built at `src/main.ts:1029`. The address switch `sayings=0`
  leaves them out, so you can see the arch without them today. Hiding them is not enough: the play still counts a built sign as in the way (`signFaces` in
  `play.ts`). Either empty `places` or do not build them on this level (one line in `main.ts`, handed over). The `lines` are also what the old game's engine reads: leave those. The Warden's scene also names `saying-bell-frame` (`src/first-run.ts:272`).
- Light: `src/worlds/first-words-moods.ts` has `morning`, `afternoon` and `dusk`, and its anchors hold the whole first level at morning.
  `window.__vlMood.force(name, k)` blends toward a named mood; `mood=afternoon` in the address shows one now. The shadow map is redrawn as the sun
  turns, at most every half second, so move the sun gently.
- Halls: `buildGalleryPeople` and `tickWalkers` in `src/city/court-place.ts:387`, colours in `OA_GALLERY_PEOPLE`; the bridges' capsules are `city-people`
  in `src/city/city.ts:757`; the boats' people are in `buildLakeLife`, `src/city/court-paint.ts`. Use `far-walker.glb` with light tints: the tint colours face and hands too, so mask them before any nearer use (AS3-D3).
- Sky: `OA_PALETTE.hide` hides the old craft and kite lines; `traffic(true)` in `src/first-run.ts:247` shows them again after the scene.
  Both work by name (`trafficNames`, line 257), so a new craft or kite needs a name neither list matches, and its own way of leaving when the Warden comes. The old lift
  envelopes hang below the court, not overhead.
- Talk: `window.__vlGuide.speakingAt()` already gives the world points of whoever is speaking. Only the court kit's lamps used it, and those are
  now hidden; `airLights` (`src/city/way-dress.ts:86`) stands in their place and hears nothing.

## What starts now and what waits

**Now, touching nobody's file:** parts 1, 2 and 3 as new files, each with one entry function that takes the little it needs (scene, camera, where
Zip is, where one can walk, solids), and their places and timings as data. Wire them into your own build copy with `tools/probes/wl2-wire.py`,
applied by `wl2-build.sh`; `jn1-wire.py` and `jn1-build.sh` are the pattern. In `play.ts` they are `root` (in place of the scene) and `o.camera`, `o.zip`,
`o.walkable`, `o.solid`; `court-place.ts` is given only the scene, so say in your notes what the real wiring will need. After the split `LIVE.play` (`src/level.ts`) is the first place to look for it. Look at the boards and
the light with the address switches and write down what you would do. Then stop and report.

**Waits:**
- Everything in WL1's files (wiring 1 to 3 into the game, and parts 4 to 8): until the supervisor says WL1's third round has landed. `src/court-garden.ts`
  also waits for CM2. Read `TASK-WL1-NOTES.md` then for what WL1 left open.
- The newest door: AS2's third round. The newest swift, animal and far walker: AS3's third round. File names stay, so build with today's and look again.
- Reacting by announcement (`LEVEL.on('solved' ...)`, `'step'`, `'lost'`, `'voiceBack'`; `docs/briefs/task-SP1.md`): the split, SP1. Part 5 needs these moments most.
- The old traffic returning after the scene: after the split it is AF1's `src/run/warden.ts`. Hand over the exact line.

## Files

**Yours, new:** `src/city/way-door.ts`, `src/city/swifts.ts`, `src/city/ground-animal.ts`, `src/worlds/first-words-creatures.ts`,
`tools/probes/wl2-*`, `quality/wl2/`, `TASK-WL2-NOTES.md`, `_scratch_review/wl2/`.

**Yours after the word:** `src/city/court-place.ts`, `way-dress.ts`, `city.ts`, `court-paint.ts`, `src/court-garden.ts`, `src/kit/half-garden.ts`, and in
`src/worlds/`: `first-words-court-garden.ts`, `first-words-city.ts`, `first-words-moods.ts`, `first-words-echo.ts`; also `src/kit/sky-mood.ts`.

**Read only:** `src/city/play.ts` (QM1, then SP1), `src/first-run.ts` (QM2, then SP1), `src/main.ts` (UI1 and CM2, later SV1; hand over any line you need),
`src/city/inward-place.ts` (WL1, then IN1), `src/painted-life.ts` and `src/city/town-life.ts` (CT1), `src/zip/` (ZM1), `src/kit/soundscape.ts` (TS4),
`public/props/way/` (AS2), `public/props/life/` (AS3), `public/props/made/` (AS1).

**For others, in your notes:** for PB1, where the latch's turned-up tip is, so the bird touches it (`solve` in `play.ts` sends it to
2.9 m up, behind the door); for SD1, the moments a swift or the animal could sound; for ZP1, where Zip should react.

## Decided already, and not yours to decide

- The supervisor: WL2 places the door of the way. The seal's lodge and the door beside it are IN1's, so leave the `inward` half of `restyleDoor` working.
- The plan: the door keeps a latch a bird can lift, and its three answers (sing, latch, slip) and the heavy thing's refusal still read.
- Open, not yours to settle: with every file under `/city/` missing, the game goes on and says nothing (PH1-D5). UI1 has been asked whether its "could not load"
  screen can cover it and has not answered.
- Nothing here is Desmic's alone to decide. How it all looks, moves and is timed is yours.

## What to show

- One full look run per size, 844x390 and 1920x1080, as sheets: the door shut, shaken, latch lifted, half open, open and from beyond; the wall with its
  birds; the flock out; the scatter; the court empty of birds under the Warden; the animal at rest and startled.
- How to get there: `title=0&run=warden` starts as the Warden comes, for the birds. `pf2=lost` loses the words after two seconds without him, but the dark way still blocks
  the path to the door. `pf3=gap` stands Zip in the open doorway (z -10.6). No address starts before the shut door: let `wl2-wire.py` add one to your copy, from
  the `pf3=gap` line, with the dark solved, the door not, and Zip at about z -8, between the two. He has met "kite" there, which flies. `tools/probes/cs2-way.mjs` plays the whole way.
- On the Intel lane: Zip cannot walk through the shut door or its stone, and can walk through when it is open.
- For the later parts: the same views before and after, and one wide still beside painting 34 (`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`).
- Say plainly what was not seen or heard: motion at true speed, frame rate, sound.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **The opening in the rail at the gap.** One opening at the doorway (x 1.2 to 3.8, the width of the door's block) in three
  places at once: the solid and the drawn balustrade in `src/facade.ts` (271, 272) and the rail in
  `src/worlds/first-words-court-kit.ts` (114). WL1 is asked to make it in its open round; if WL1 lands without it, WL2 makes
  it and has those lines of both files. PB1, RD1 and JG1 open it only in their own copies. Whoever makes it looks that he still
  stops at the edge when no bridge is there.
- **The door.** WL2 makes `src/city/way-door.ts`, entry `buildWayDoor(...)`, which hands back `root`, `leafL`, `leafR` and
  `latch`. In `play-problems.ts` PB1 keeps the old group's name `warden-door` and its `userData.leaf`, because WL2 drives
  the new door from that leaf's angle. PB1 makes the star-shaped dent as a small object of its own, so that it can hang on a
  leaf of the new door. WL2 writes the line for the two side solids and the place of the latch's tip; PB1 puts both into
  `play-problems.ts`.
- **The creatures' sounds.** SD1 makes `creatureSound(who, what, at)` in `src/city/living-sounds.ts`: heron `strike`,
  `look`; swift `pass`, `land`, `scatter`; animal `hop`, `startle`. IN1's `pool-life.ts` (heron) and WL2's `swifts.ts` and
  `ground-animal.ts` each take an optional `onSound(who, what, at)` and call it at those moments, so nobody waits; the two
  are joined when both have landed.
- **The light of the day and the turns of the sky.** `window.__vlMood.force` has one slot and the last caller wins. SY1's
  short turns of the sky use it and let go with `force(null)`. WL2's slow light through the day goes under it, in the mood
  the place itself gives (`src/worlds/first-words-moods.ts`, `src/kit/sky-mood.ts`, both WL2's after WL1 has landed), so a
  night that passes gives back the hour it was.
- **One animal in the court.** WL2 makes `src/city/ground-animal.ts`, entry `buildGroundAnimal(...)`, which hands back
  `visit(at)` (it goes there and stays) and `home()`. IM1 uses a stand-in of its own in its copy now, and calls those two
  when WL2's animal is in the game, so that there are never two.
- **The great tree's leaves and the boats on Low.** TQ1 writes the exact lines; WL2 puts them into `src/city/court-place.ts`
  and the city's data when those are its own.
- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.

If something in this brief cannot be done as written, stop and report instead of working around it.
