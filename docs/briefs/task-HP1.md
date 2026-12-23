Task HP1: one high place worth the trip. 23 December 2026. Opus worker. Read docs/briefs/SWARM-20261223.md first (then WAVE3-20261223.md beside it; where that page and this brief differ, this brief is newer). Notes: `experiments/bellweather-arcade/TASK-HP1-NOTES.md`.

**WHY**

Desmic, 23 December (`docs/DECISIONS-20261210.md`): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later"; and on the call that day, "I think jump and glide is a good mechanic." On 18 December (`docs/PLAY-FIRST.md`): "The gameplay should be fun, or else we fail." The bar for feel is Zelda BotW/TotK: you see a place, you want to be there, you get there your own way.

- World 2 on the supervisor's board of 23 December (`docs/reviews/AAA-BAR-20261223.md`): a city floats in the sky, and the player gets one small square and one straight road. Nothing seen from the court can be reached.
- Feel 3 on the same board: a jump is planned, a place worth jumping from is not.

After the Gate he plays on in this city: "I think free play would be good." (Desmic, 23 December; GT2 builds it.) A place like this is worth more then, so let it stand through the whole level.

This package is not in the older plan. It makes one place, not three; more can come once this one is fun.

**WHAT THE PLAYER GETS**

Most felt first. Each is worth having alone.

1. **A place that calls.** In the first minute, from where he is handed the stick, the player sees somewhere above the court and wants to be there. Something small moves or catches the light up there. Nobody mentions it, nothing marks it.
2. **A view back.** Standing up there, the court he has been running about in lies below him, small and whole, with its people, whatever he has made, the wall of water opposite and the city going down into the sky. It should be the best picture in the level so far, and the player finds it by himself.
3. **Someone or something alive there** that was busy before he came. It is the reason the trip was worth it, and it is not a prize, a counter or a lesson.
4. **His own way up.** At least two that feel different: by his legs (ledge to ledge, jump and glide), by something he says into being (a tower to climb, steps, a house set in the right spot and a jump from its roof), by a mount that sets him down there. A way nobody planned should work if it looks as if it would.
5. **The way down.** He steps off and glides over the court to any corner of it.

**WHAT EXISTS TO BUILD ON**

Paths are under `experiments/bellweather-arcade/`. Line numbers are today's and move.

- *The court's measures.* `src/facade.ts`: the court is x -9 to 9, z -12 to 10, floor y .13. `walkable` (126) knows no heights; `addSolidBox` (30) and `solidsNear` (101) are what stops him; `setExtraFloor` (104) holds one function, RD1's. The court's one standing height today is the letter blocks', `o.lift` in `src/city/play.ts` (1674), which reaches the camera as `groundLift` in `src/main.ts` (296, 807).
- *The first view.* `FIRST_RUN.start` in `src/worlds/first-words-run.ts`: he stands at x -1.2, z 5.6, yaw -.35, with the great tree's crown at the top left and the wall of water in the right third. The camera is 52 degrees tall (`src/main.ts` 135).
- *What stands there.* `OA_PLACE` in `src/worlds/first-words-city.ts` (725), sizes from `public/props/place/place.json`. The great red tree is at x -7.0, z -4.1, its top near y 9. The nest wall is just outside the west rail at x -10.3, z -6.4, its top near y 4.5, about 2 m thick, facing the court. The nearest great hall is about 70 m off. `OA_TREE_BELLS` (792) are the tree's bells, at y 6.4 to 7.4. `OA_CITY_OUT` (35) keeps the east side clear for the water.
- *The crown.* `leafCards` in `src/city/court-paint.ts` (182) builds it from round masses in the instanced mesh `oa-canopy-body`; `crowns()` in `src/city/play.ts` (189) already reads them as balls. The leaves already give way round the lens (`clearSight`, line 215).
- *Climbing and standing (RD1, being built).* `src/kit/thing-body.ts`: `thingShape` and `thingBody` turn any object's own shape into heights to stand on and faces to climb, `climber` takes him up a face, over the edge and down. It is game-agnostic, so a ledge of yours can be a body like a made tower. `src/worlds/first-words-rides.ts`: `CLIMB_LOOK` (climbs 1.75 m/s, steps up .46 m), `MOUNT_SKY` (a flying mount goes to about y 14 or 15 and may already pass over the great tree), `MOUNT_LAND` (it sets him down only in the court).
- *Jump and glide (JG1, not started in code).* `docs/briefs/task-JG1.md` promises `src/kit/leap.ts`, `src/worlds/first-words-leap.ts`, `window.__vlLeap` and `tools/leap-table.mjs`. None exist yet.
- *Made things.* `MADE_LOOKS` in `src/worlds/first-words-made.ts` has the heights: tree and house 2.7 m, dragon 1.75. The tower and steps are built in code; measure them. `placeInView` in `src/city/play-place.ts` (49) finds the spot for a new thing round him on the court; a tower beside your place depends on what it chooses.
- *Life to borrow.* `public/props/life/swift.glb` (`Fly`, `Glide`, `Perch`) and `heron.glb`. Swifts look wrong nearer than about 4 m. WL2 is building the court's swifts (`src/city/swifts.ts`, `SWIFTS` in `src/worlds/first-words-creatures.ts`): they cling to the nest wall at y 2.4 to 3 and under the stone passage's top edge, fly a closed way that rises to y 11.5 behind the great tree, and scatter when he runs beneath them. Draw that way on your sheet: it may cross your place, or be part of why one looks up. `docs/WORLD-BIBLE.md` section 4 has two people who belong up high: the Wind-player, who glides "off the edge for the fun of it", and the Bell-singer, who climbs a ribbon ladder to sing into a bell, after one note for a century. Both already stand in the court as townspeople (`PURSUIT_FOLK` 3 and 38 in `src/worlds/first-words-pursuits.ts`, the Wind-player with a kite over the rail), but by that data neither climbs or glides. The people are CT1's.
- *Tools to copy.* `tools/probes/rd1-build.sh` and `rd1-wire.py` (one build copy, lines wired into the copy only), `mi1-map.mjs` (where one can stand), `cm1-ground.mjs` (drawn heights by rays), `wl2-look.mjs` (the first view with and without a thing), `wl2-sheet.py` (stills on one JPEG, with Pillow), `room.sh`.
- *Shadows.* The world's shadow map is drawn once and kept (`src/city/swifts.ts`, top), so what moves up there leaves no moving shadow.

**WHAT STARTS NOW AND WHAT WAITS**

*Now, first: the place on paper and in data.* Write `src/worlds/first-words-high-place.ts` (where it is, its ledges and heights, the ways up, what lives there) and a script, `tools/high-place-plan.mjs`, that takes the court's real measures from the sources above; `tools/probes/hp1-sheet.py` can turn its output into the JPEG. No game window is needed. It draws:

- a top view: court, tree, nest wall, gate, people, the place, each way up and the reach of the glide down;
- a side view: heights, each step's rise and gap, made things to scale beside them, the sight line from the first view, and the line back down over the court;
- the first view's frame at 844x390 and 1920x1080, with the place's outline in it and its size in pixels. (The follow lens's exact spot is worked out in `cameraUpdate` in `src/main.ts`. An estimate will do for the first sheet if it says so; `window.__arcade.pose(...)` returns the lens's place, so one short logic run, `VL_CHIP=intel`, gives the true one.)

JG1's jump height, reach and glide slope go in as named inputs, drawn as a range. A running leap also carries his running speed: that is FT1's `STRIDE_SPEEDS` in `src/worlds/first-words-stride.ts` (new; until it is there, use today's 3.15 m/s and about 5). When JG1 has numbers, one change redraws the sheet. The drawing should show where a way up stops working.

Compare two or three spots on the same sheet and say which you would choose. Three to weigh, or find a better one:

- *Beside and over the great tree's crown*, with the nest wall's top as a half-way ledge. That corner is in the first view already, the court lies before it and the water stands opposite. The crown may hide part of the court from up there: draw that sight line. PT1 will rebuild the tree, so let the place stand by itself and not on the tree's branches.
- *The gate's roof.* It is mid-picture, but low (about y 4.25 today), and TN1 is remaking the gate; its brief asks it to give you the new roof's height and shape.
- *A small isle of its own*, hung close enough to reach. It is the most dreamlike and the hardest to reach on foot.

Three things to look at on the drawing. Does the place take anything from the first view of the water? When the Warden comes, a player outside the scene's `box` in `FIRST_RUN` is put on his mark, so say what someone standing up there would see. And a glide toward the gap may undo the crossing's puzzle, so give JG1 that line.

When the sheet is ready, put its path at the top of your notes, tell the supervisor if you can, and go on without waiting for an answer.

*Now, second: the place itself*, in `src/city/high-place.ts` (one entry, `buildHighPlace(...)`, that takes the scene's root and a few plain callbacks and gives back a `tick` and its ledges), on the spot you argue for: its form, its ledges as shapes `thingBody` can read, its small sign of life, and a stand-in for whoever lives there. It shows in your build copy through `tools/probes/hp1-wire.py`; no file in other hands changes. Keep form and place apart in the data, so another choice of spot costs little. TN1's page of shapes will be `docs/TOWN-SHAPES.md` with `quality/tn1/town-shapes.jpg`; until it exists, plain well-proportioned forms are enough. For the view back, `window.__arcade.frame([x, y, z], [x, y, z])` puts the lens anywhere, looking at the second point, and `frame(null)` gives it back. `pose` only stands him on the court's floor; to have him in the picture up there, raise `groundLift` by a marked line in your copy.

*Stop there and report.* The supervisor settles the spot from the sheet and the stills before anything further is built.

*Later, each when its task lands:*

- true heights and gaps, the jump up and the glide down: JG1;
- standing on it, climbing it, a tower beside it, a mount setting him down there: RD1 (its `setExtraFloor` and `MOUNT_LAND`);
- the final shapes: TN1's page; the crown beside it: PT1's tree (it hands back its leaf masses as places and radii);
- its place in the real court: WL1's present round has to land, then WL2 holds those files;
- a person's body and their day: CT1; light: LT1; the lens on arriving: CM2; hearing from the play: SP1's `src/level.ts`.

**FILES**

*Yours, all new:* `src/city/high-place.ts`, `src/worlds/first-words-high-place.ts`, `tools/high-place-plan.mjs`, `tools/probes/hp1-build.sh`, `hp1-wire.py`, `hp1-look.mjs` and `hp1-sheet.py`, `quality/hp1/`, `TASK-HP1-NOTES.md`; if you model it in Blender, `authoring/props/high-place/` and `public/props/high-place/`; and `_scratch_review/hp1/` at the repo's root (one build copy, `game-a`). You own no existing file.

*Read anything.* *In other hands:* `facade.ts`, `city.ts`, `court-place.ts`, `court-paint.ts`, `play-place.ts`, `first-words-city.ts` (WL1, then WL2); `play.ts`, `first-run.ts` and their data (SP1's split); `main.ts` (FT1's turn, then JG1's); `thing-body.ts`, `mount-ride.ts`, `ride-place.ts`, `first-words-rides.ts` (RD1); the leap files (JG1); `swifts.ts`, `first-words-creatures.ts` (WL2); `town-life.ts`, `first-words-town.ts`, `first-words-pursuits.ts` (CT1); Zip's body (ZP1). Write the exact line you need from any of them in your report, with its holder's id.

**DECIDED ALREADY**

- The supervisor: one place, above the court, seen from the first minute, with something alive there and a view back.
- Jump and glide are in (Desmic, above). The Warden comes only on the player's own making ("Without clear input, how can they lose Mira?", Desmic, 23 December), so getting up there should not bring him or move the story on.
- The supervisor: shapes follow TN1.

**NOT YOURS TO DECIDE**

- Which spot: the supervisor's, from your drawings.
- Who lives there, if it is a person: propose; the supervisor settles it with CT1.
- Whether jump and glide are his from the first minute or come later on the way: Desmic's, by playing (JG1 carries the question). Say what each answer does to this place.
- Whether the trip is worth it: Desmic's, by playing.

If a line for Zip or anyone comes to you, word it in your data file as `VOICE_LINES`; do not have it voiced. RD1 already has one for a tower's top: "Nobody told me about up here." The place may be better with nobody speaking.

**WHAT TO SHOW**

- The plan sheet (top, side, first view at both sizes) as one JPEG in `quality/hp1/`, readable without you, with the measures' sources named.
- A clean `npx tsc --noEmit` and a build of your copy.
- The place's form can be judged first as Blender stills, if you model it. From one look run per size (844x390 and 1920x1080, landscape, muted, on the RTX): the first view with the place in it, the same view without it, the place from below, the view back, and a short strip of the thing that moves. If the look queue is long, send the sheet first and the stills after.
- In `_scratch_review/hp1/report-1.txt`: your choice and why, the needs of JG1 and RD1 in numbers, the lines for other holders, and plainly what was not seen or heard. At the end of this part nobody will have climbed there, glided from it or heard it, and no fresh player will have noticed it. Say so.

**SHARED WITH OTHER PACKAGES**

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.

If something in this brief cannot be done as written, stop and report instead of working around it.
