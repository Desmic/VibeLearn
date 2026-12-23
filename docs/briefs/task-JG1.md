# Task JG1: he leaves the ground by the player's hand, and comes down well (jump and glide)

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. After this page read `docs/briefs/WAVE3-20261223.md`
(where it and this page differ, it holds), then `docs/briefs/SWARM-20261223.md`, then `docs/START-HERE.md`. For the level and the feel, the parts
that touch him on foot: `docs/THE-WHOLE-GAME.md`, `docs/FIRST-LEVEL-BUILD.md`, `docs/FEEL-AND-OPENING-DESIGN-20261113.md`, `docs/DIRECTING.md`, `docs/IN-WORLD-INTERFACE.md`. Notes:
`experiments/bellweather-arcade/TASK-JG1-NOTES.md`. Paths are relative to `experiments/bellweather-arcade`; line numbers are of the
evening of 23 December and files are moving, so find things by name.

## Why

Desmic, on his call of 23 December, when he was asked whether on foot Zip only gets a real run or a jump and a glide too: "I think jump and
glide is a good mechanic." (`docs/DECISIONS-20261210.md`, "On foot: jump and glide".) That is all he said about it. How it is asked
for, how high, how far and what the glide is made of are yours to propose and his to judge by playing.

His other words that bear on it: "The gameplay should be fun, or else we fail."; "zip remembers more of it's abilities over time and it
unlocks in game for players to have fun" (12 Dec); "he can shape shift and change color" (21 Dec). The bar for feel is Zelda
BotW/TotK; the game is its own, so no other game's glider, look or name.

Today he only walks. Every edge is an invisible wall, in a city that floats.

## What the player gets, most felt first

A picture to build toward, not a list to tick; change what turns out better in the hand.

1. **A jump that feels good by itself.** He leaves the ground the instant she asks, hangs a breath at the top, goes where she
   leans, and lands with weight: knees, scarf, motes. She does it again for no reason.
2. **The glide.** She asks again, or keeps asking, and he opens into something the air can hold. The view opens with him. Letting
   go drops him.
3. **Asking for it needs no button on the screen**, on a phone, on keys or on a pad, and her thumb finds it by itself.
4. **Places worth leaving the ground for.** A top she can stand on, a drop that is a joy, something seen only from up there.
5. **The world shows it.** Somebody or something does it where she can see. The bible's Wind-player is seen "gliding off the edge
   for the fun of it" (`docs/WORLD-BIBLE.md`, section 4). No card tells her.
6. **A missed edge is no punishment.** The air, the cloud or his own motes bring him back to where he left the ground, soon.

## What exists to build on

**His feet, `src/main.ts`.** `move(dt)` (888) reads keys and stick, asks `walkable`, slides (`slideStep`, 850) and goes 3.15 m/s at a
full stick, slower with Shift or a gentle push. Its last statement writes his height afresh each frame,
`zip.position.y = standingY0 + groundLift`: a jump is a height added there. `groundLift` (296) is the ground he stands on. The play (`o.lift`,
`src/city/play.ts` 1674: the letter blocks) and `src/dream/dream.ts` (451 to 458: things to climb) raise it. The `contact` shadow has a
height of its own, so it can stay below him. These take him or move him, perhaps in mid-air: `ridePos`, `teleport`, `setGround`, `story.frozen`, the film
(`__vlFilm.playing`), the pause card's "Back to safe ground".
Two things in `move` will fight a jump: every step asks `walkable`, so over a drop he stops at the edge; and once he is over ground he cannot walk, the
next push drags him to the nearest walkable spot within 2.5 m (the P1-Y4 lines). Both need to stand aside while he is in the air.

**The ground, `src/facade.ts`.** `walkable` (126) is flat: boxes, circles, round `regions`, and the court's edges (x -9 to 9, z -12 to 10).
Nothing has a height, so a knee-high planter and a tower stop him alike, and past an edge there is no floor at all.
`contactAt` (139) says which way a solid pushes back. `setExtraFloor` (104) holds one function, and RD1 plans to use it for bridges. The balustrades' tops are
near 1 m. A rail's solid (z -12 to -11.72, x -3 to 9) stands across the gap's doorway today, so on foot he stops near z -11.4.

**The level's places as data.** `PLAY_PROBLEMS` and `PLAY_GAP_FAR` in `src/worlds/first-words-play.ts`: the dark, the door, the gap. The gap is about
5 m of air between the court's edge (z -12) and the landing (round z -19.5, 2.4 m), and that landing becomes ground only when the gap is solved
(`addWalkRegion`, `play.ts` 817 and 1400).
The story moves on from `crossed()`, which only a solved gap calls: a leap to the far side today would leave him there with the level waiting behind him. The one hop he has
is there too: `hop` and `tickHop` (803 and 835), stone to stone along a fixed path, through `o.ride`. `INWARD_WAY` in `src/worlds/first-words-inward.ts`: bridges 2.2 m wide, the pool (2.6 m, not walkable), the seal at
z -47.7, the way on. The shell: centre (.3, 2.6), radius 6.2 (`first-words-pieces.ts` 59; its solids are in `src/city/trap-place.ts` 224). The Gate's isle: `src/island.ts` 164.

**Reading the solids.** In the running game `__vlDebug.solidsNear(x, z, R)` returns every circle, filler, box and region; a large `R` gives them
all. `tools/probes/mi1-map.mjs` prints the court's ground; `cm1-ground.mjs` finds drawn heights by rays.

**His body.** `JumpStart`, `JumpLoop` and `JumpLand` are in `public/characters/zip-ual-clips.json`, loaded at the start; only RD1's
`src/city/ride-place.ts` plays one (`JumpStart`, getting on a mount). `window.__vlZipV3.act(name, opts)` plays a clip; an act gives way as soon as he moves faster than .6 m/s unless `opts.hold` is
set (`src/zip/zip-motion.ts` 124), so a running jump needs `hold`, and `act(null)` when he lands. Look at him with `zip=v5` in the address: it is the body Desmic chose on 23 December. `V5Landing` is the hero's landing from the film, long for every hop.
`src/stage-clips.ts` (`?stage=clips`) shows any clip on him. The bible's Zip section has the six things Desmic approved on 22 Dec: "Abilities are
forms", and the scarf "is the one thing that is not him". The scarf's cloth is `src/kit/cloth-strip.ts`. `docs/WORLD-BIBLE.md` section 6 has his craft forms, one a glider.

**The lens.** The follow camera's `pivot` (`main.ts` 669) is his position plus head height, so as written it would bob with every jump.

**Steering in air.** `src/kit/steered-seat.ts` (LW1's): on a sloping surface its seat wins speed by dropping and pays for climbing (`feel.fall`). With `feel.fly` the
stick only raises and lowers it. It carries a seat and knows no landing on foot; borrow an idea if it helps.

**Hands already taken.** Phone: the lower-left zone is the stick (`src/kit/joystick.ts`, with its own `onTap`); a drag looks; a tap walks him there,
takes a word or touches a person; his chest tapped opens the line, held .35 s catches a moment or opens the wheel. Keys: a held Space is his chest (`src/city/pieces-place.ts` 276 and 329), a short
Space does nothing while he walks (with the wheel open it adds or makes); Shift walks; E touches. HN1's first layout is in the checkout
(`src/worlds/first-words-hands.ts`, `src/hands.ts`; nothing in the game calls it yet): it keeps the pad's Y (button 3) for you, a held Tab talks, Q and R turn the view, Z, X, + and - bring it nearer and
farther, two fingers pinch, and a thumb held still on the picture may start him listening. The catch with Space: a jump that starts on the press also fires at the start of every hold for his chest, one that waits for the release is late, and
"hold to glide" is the same hold. Another key, or the chest's hold only when he stands still, are two ways out.

## What starts now, and what waits

**Now, in new files and your own build copy. First, before anything is wired:**

1. **The table.** Start it from the source (the boxes in `src/facade.ts`, the level's data). WAVE3 gives each worker one logic run, late; a short early one
   (`VL_CHIP=intel`) that writes the solids, regions and drawn heights to a file is asked of the supervisor for you. Without that word, take them in your
   late run and print the table again. `tools/leap-table.mjs`, plain node, reads that file (or the source, until it exists) and the level's data and prints, for whatever feel numbers you give it, every place of the first level: the court and its pool, beds and rails, the shell, the dark,
   the door, the gap, the landing, both bridges, the quiet isle and its pool, the seal, the way on, the Gate's isle, letters and made things. For
   each: what a jump does, what a glide does, which puzzle it would break, what it opens that has nothing in it, where he could fall
   out of the world, and your proposal. Two kinds of answer: the place holds him by its own means (the shell closes overhead,
   the dark is a dark roof, wind comes up the gap), or it is made worth reaching. A wall nobody can see is what the edges are today, and in the air it would be felt more. The three
   places on the way out keep their point as puzzles (the supervisor's word, below). RD1, PB1, HN1 and WL2 were asked to note what a jump does to theirs, and
   SV1, GT2 and IM1 have already written you a line: search `JG1` in their `TASK-<ID>-NOTES.md`. SV1's: a leap over the unsolved gap leaves him past it with nothing solved, and a save would set him back before it.
2. **Two or three ways of asking on a phone**, and the same on keys and a pad, each tried in your copy behind a switch in the address. One late logic run can
   show that each is heard and what it takes from the others; only a hand can say which is good. To argue with: a short
   flick up with the free thumb, held to glide; the walking thumb alone, where a run at an edge or a low thing becomes the leap; a second touch
   anywhere while he runs. For each, say what it takes from looking, tapping words, his chest and talking.
3. **What the glide is.** Two or three ideas, one still each: his own body re-forming; the scarf grown wide; both. These can be Blender stills of the v5 body (`public/characters/zip-v5*`,
   read only), so the supervisor can see them before any window is free. Say which you would keep.
4. **The feel as numbers.** Height, hang, control in the air, the glide's fall and speed, the grace after an edge and before a landing, the landing itself, and
   what the lens does. `leap.ts` runs in plain node, so shape the curves there first; then your copy, in the look run and by the launcher.

The files: `src/kit/leap.ts`, the motion with no game content, entry `buildLeap(...)`. Give it the ground under him, the stick and the ask; it gives back height, the
way he drifts, what is happening (rise, top, glide, fall, landed and how hard) and a call that sets him down whenever something else takes him.
`src/kit/leap-ask.ts`: the ways of asking. `src/worlds/first-words-leap.ts`: the numbers, and what each place does. `tools/probes/jg1-wire.py` and `jg1-build.sh`
(pattern: `mi1-wire.py`, `mi1-build.sh`) put marked lines into the copy only: `src/main.ts`, and
whatever else the trial needs there (the rail in `src/facade.ts` 271 and 272, a place's own answer). `tools/probes/jg1-play.cmd` serves the copy on a port of its own
(8062 is Desmic's, 8074 HN1's) and opens it in Chrome on the RTX with the address `play-local.cmd` uses, so a hand can judge the feel. Opening it yourself is a look like
any other: once, through the queue (`node tools/lock.mjs look jg1 -- <command>`), muted, then close its Chrome and its server.

All of this can be finished without touching a file in other hands. **Then stop and report**, with the exact lines each owner needs.

**Waits, each on the supervisor's word:**

- `src/main.ts`: SV1, then HN1, then TQ1, then you.
- Clips: ZM1, else ZP1. `src/zip/` is ZM1's until it lands, then ZP1's.
- The lens: CM2. Write what it should do at the rise, the glide and the landing, and the line.
- Touch and pad: HN1. What a place does: its owner. Sounds: SD1. All three under "Shared with other packages".
- Somebody seen gliding: write who, where and when as a proposal. WL2's swifts already have a `Glide`; a person would be CT1's. The supervisor
  gives it to one of them.

## Files

- **Yours:** the new files above, `tools/leap-table.mjs`, `tools/probes/jg1-*`, `quality/jg1/`, `TASK-JG1-NOTES.md`, `_scratch_review/jg1/` (build copy `game-a`). Later: your lines in `src/main.ts`.
- **Read, do not edit:** every other file named here. Holders: `main.ts` UI1 and CM2 today; `facade.ts`, `city.ts` WL1; `play.ts`, `first-words-play.ts` QM1, then SP1's split; `dream.ts` QM2;
  `trap-place.ts`, `first-words-pieces.ts`, `first-words-inward.ts` TS4; `pieces-place.ts` TS4 and PL1; `inward-place.ts` WL1 and SB3; `cloth-strip.ts` ZM1;
  `steered-seat.ts` LW1; `src/island.ts` GT2 later; `joystick.ts` has no named holder, so write the line you need.

## Decided already, and not yours to decide

- The supervisor: the first level's puzzles keep their point, and no card teaches this.
- Desmic, 12 December: "primary should be joystick type control for movements"; landscape only. START-HERE: no permanent button on the screen for something he does in the world.
- Desmic, 23 December: "Without clear input, how can they lose Mira?" A jump is play: it should not bring the Warden or move the story on.
- The running speed is ZP1's to propose. The rail's opening at the gap (x 1.2 to 3.8) is WL1's, else WL2's: open it only in your copy.
- **Desmic's, by playing:** which way of asking stays, what the glide is, and whether he has both from the first minute or they come back to him on the way.
  Propose, with your reason.

## What to show

- Without a window: the table as text; the jump and the glide as curves of height and distance over time, one JPEG; a page with the ways of asking and what each costs.
- The stills of the glide ideas, one JPEG sheet.
- One look run at each size (844x390 and 1920x1080, muted, on the RTX), at the end, as sheets in `quality/jg1/`: a jump in six stills; the glide you would keep (another idea too if it is in the copy); off a
  high place with the view opening; the landing; a missed edge and the way back. A silent film of the same run (`VL_VIDEO=<folder>`, kept in `_scratch_review/jg1/`) shows it better than stills.
- The launcher's path, and three lines on what to try with it.
- Say plainly what was not seen or felt: a real thumb on a real phone, a real pad, true speed, sound.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.
- **The opening in the rail at the gap.** One opening at the doorway (x 1.2 to 3.8, the width of the door's block) in three
  places at once: the solid and the drawn balustrade in `src/facade.ts` (271, 272) and the rail in
  `src/worlds/first-words-court-kit.ts` (114). WL1 is asked to make it in its open round; if WL1 lands without it, WL2 makes
  it and has those lines of both files. PB1, RD1 and JG1 open it only in their own copies. Whoever makes it looks that he still
  stops at the edge when no bridge is there.
- **How a jump is asked for.** HN1 keeps the pad's button 3 (Y, triangle) free for it, as `HAND_PAD_KEPT.jump` in
  `src/worlds/first-words-hands.ts`. JG1 makes the ways of asking in `src/kit/leap-ask.ts` and reads a pad through HN1's
  `src/kit/gamepad.ts`, never a second reader. JG1 writes the lines and the row for the table of hands; HN1 puts them into
  `src/hands.ts`. To settle between them: a second finger on the picture is HN1's pinch, a thumb held still on it may start him listening
  (`HAND_FEEL.thumbTalk`), and a held Space is his chest.
- **His body in the air.** Five clips, asked of ZM1 by name while its round is open, and ZP1's to make if ZM1 closes without
  them: `LeapUp`, `LeapGlide` (with a lean each way), `LeapFall`, `LeapLand`, `LeapLandRun`. JG1 gives their lengths and
  calls them; until they exist it uses `JumpStart`, `JumpLoop` and `JumpLand`. While he is off the ground JG1 calls
  `window.__vlZipNotices?.hold('leap')`, so that a reaction of ZP1's does not take the clip from him in the air.
- **Knowing that he is in the air.** JG1 puts `window.__vlLeap` on the page with `up` (true from leaving the ground to landing),
  `from` (the last ground he stood on) and `down()` (sets him down). Others read it with `?.`, so they work before it is in. SV1 saves
  `from` and not a place in the air; for IM1 `up` counts as the player stirring, a jump on the spot too.
- **The sounds of a jump.** JG1's `src/kit/leap.ts` takes an optional `onMoment(what, hard)` with `rise`, `glide`, `fall` and
  `land` (`hard` from 0 to 1). SD1 makes the sounds in `src/kit/small-sounds.ts` (its `land` is there already) and joins them in
  `src/city/living-sounds.ts` when both have landed. One landing makes one sound: SD1's own watch on his height gives way to `land`.
- **What he stands on.** RD1's `src/kit/thing-body.ts` says where a made thing can be stood on, how high, and what of it stops him; JG1
  reads that and writes no second one. While RD1's climber or a ride has him, the leap is off; an ask from the top of a
  thing is JG1's. `setExtraFloor` in `src/facade.ts` holds one function and it is RD1's: JG1 does not set it.
- **`src/main.ts` goes SV1, HN1, TQ1, JG1,** each on the supervisor's word. JG1 is the fourth turn: TQ1 says in its report when it is done
  with the file.

If something in this brief cannot be done as written, stop and report instead of working around it.
