# TASK ST4: the ride and the end

Model: Opus 5.6 (claude-opus-5-6). Brief: docs/briefs/task-ST4.md. Started 25 Dec 2026, about 14:00. This page as of 14:19.

## Done in the source (seen or not: under each round below; type check clean)
- Feel (kit/steered-seat.ts, worlds/first-words-wall-ride.ts): a drop pays: in simulation 48 m/s, was 34, and it carries into the next climb. New optional feel numbers gain, keep, fling. Old: top 42, fall 4.6, scrub .3; now top 50, fall 5.4, scrub .16, cruise 21, gain 10.5, keep .16, fling .95. The heavy feel: top 46, now 54.
- Letting go coasts (12 s) from his own height and way before the way home begins; a thumb lifted under half a second no longer ends the ride.
- The folding wave (my proposal): the great crest comes to one who turns down or up the wall in front of it, folds over him, and lets him out faster. Simulated: a hand that aims for it gets it on every pass, five times in 87 s, 2.5 to 3.3 s each; one that only carves, four times.
- Water toward painting 35: long torn strokes for the ovals, deeper troughs, thin foam along the flow, bitten white wake, spray as clumps of beads for the zigzags. Old numbers stand beside the new in the comments.
- Lantern hoop gone; the lanterns hang where they hung.
- The way home is steered: swing, dive, float, skim (WALL_RIDE.glide; ashore 10 s, was 6.5).
- After the set-down no clock calls the Gate (wall-way.ts landed()). Until the patch below is in, first-run.ts's own clock still does, after F.end.wait.

## Kept ready for files held by the join (_scratch_review/st4/patch.py, laid over my build copy only)
- first-run.ts: Enter opens his line during the wide picture of the open court (quiet, yieldQuiet).
- first-run.ts: no timer. The Gate comes when he walks on (z < F.end.onto), or when he says something with the wall already behind him (after his word: aloudUntil, then linger 4 s, the same beats as before). While the wall still waits, a word sends his thing out to the ride and never calls the Gate. The first word aloud has its own clock and does not hang on the old timer; only the length of the quiet drift shot used its 26 s, and that shot still ends by itself.
- first-run.ts: a probe's handle in the run=wall test start (not for the checkout).

## Settled by the supervisor, 25 Dec 14:32 (last 25 December entry of docs/DECISIONS-20261210.md)
- The ending waits for the player's feet or word. Zip and the light may draw him on.
- After the name: GT2's credits (TASK-GT2-NOTES.md, lines 1 to 3), then free play. A fourth line about Gemini voices only if such clips are really heard in the finished level. Clips exist (67 rows in public/voice/lines.json); whether any is heard is still to be checked by playing, at part 5.
- The taste of the bare isle comes straight after the seven parts.

## Found
- The test start run=wall can drop him: he stood at y -1.6 at (0.6, -44.6) and was then in the court at z 5.6 (build b-0341553ef578, 14:26). Cause: the pool's ground no longer reaches that spot; he sinks to -2.2 and the pool lifts him back to the court. (2.5, -47) holds. Test start only: step 5's stills of a whole play show him standing at the seal.
- The "blue noon" on the way home, by reading and the step-3 sheet: the light plan does not turn; the lens looked straight up into the evening's zenith (#27489c). The climb is flatter now and the zenith is #5a4c9e. Seen 14:43 at 1920x1080: violet all the way home.
- The waiting thing stands before the brown hall because the lens looks from him toward it along that line.

## Next
Hand ride at 1920x1080 and 844x390 (keys, touch) against the baseline; the waiting thing against water; the Gate's painting; the olive hill and the far shore; the name and the city after it (waits for join step 7 and the supervisor); MU1's line.

## Asked for
- ST1: the far shore's lines in court-place.ts (tools/probes/fr1-wire.py says every place still fits).
- Whoever holds first-run.ts: the run=wall start should set him at (2.5, -50.6), not (.6, -44.6).

## Measurements
None. Nothing timed.

## For Desmic
The folding wave is new and was nobody's request.

## Round 1, seen 14:41 to 14:45, 1920x1080, keys, build b-08ce4b808252 (a probe's hand, not a person's)
The first run (old feel, 14:26) never reached the water: the test start's fall. So there is no baseline ride by hand; the old feel is known only from simulation and from step 3's stills.
- Good: the folding wave is a hall of green water with him in it, and it throws him out over the shore. No ovals, no zigzags. The way home keeps its evening and flies up through the town. After the set-down he stands, and no clock took him (watched about 10 s).
- Faults, mended in the next build, not yet seen: mist cut off in a straight line at the water; the lens drowned in the crest he had just left; a heron across the whole lens; "leap" several times in .3 s under the wave; the olive hill (garden-ridges, the old garden's haze hills) put away for the ride; the thing waits beside him, east, where rays found open water.
- Stills: quality/st4/1920x1080-*.jpg.

## Round 2 and 3, 14:47 to 15:02, 1920x1080, keys (probe's hand), builds b-5fc467a56f6e and b-59087f13d2b8
- Round 2: he never boarded. Mine: the thing hung 3.6 m out and he had to be within 4.3 m. Now 2.9 m out, 5.2 m.
- Round 3, the whole way seen: the word, the kite over the water, one push, the leap, the wave, the shore's terraces (far shore wired in my copy only), rest, the glide home, set down with his view on the wall he rode. The olive hill is gone, the sky stays evening.
- The lens no longer cuts to the waiting thing: it eases there, and main.ts then gives the view back looking the same way.
- Mended after round 3, not yet seen: the kite was edge-on and small (it shows its broad side now, the lens stands further aside); the wake was grey strips near the lens (it tears instead of fading).
- The Gate, 15:02, 1920x1080, b-59087f13d2b8: the arrangement stands. The "bushes with pale balls" are oa-court-lip and oa-court-lip-blooms, the blossoms off the court's rim. They and garden-arch are put away while the Gate has the picture (gate.ts `quiet`, `giveBack`), not yet seen. His answer lay over the Gate's mouth: lens moved, not yet seen. The run ended before the last picture (needs --secs 130).

## What the ride asks of a hand, and what it gives back (from the runs' logs and stills and the simulation; no person has steered it)
It asks for one decision at a time: climb and lose speed, or turn down and be paid for it, 21 to 47 m/s, and what was won is kept for the next climb.
It gives back the wave: whoever aims for the folding crest rides three seconds in a green hall and is thrown out over the shore.
Let go, and it coasts and carries him on; nothing is lost and nothing ends.

## 15:10 to 15:40
- Step 7 of the join is in. Landed in the checkout 15:28: first-run.ts (the Gate comes by his feet or his word, never by a clock) and court-place.ts (FR1's far shore, by its own wire).
- Seen, b-b2749828fe9d, 1920x1080, keys, 15:32: the water after painting 35 (cut facets, greener darks, the shore's crimson and gold in single cuts, short strokes of sun), the wake torn white, the kite broad against the water. Fault found: the view he got back stood inside the Lodge (pool-life.ts); lens moved to his other side. Not seen yet.
- The Gate, b-3ffebfff5bde, 1920x1080, 15:23: the row of balls gone, his answer clear of the face, the name. Fault found: he went through BACKWARD, facing the lens. Mended, not seen.
- New, not seen: the seal opens onto the water (first-words-run-return.ts `opened`: right -.6, aim 4.2; was 1.5, .2).
- Part 5 is written as `_scratch_review/st4/part5.py` (credits, white, the court in evening light, the wall again); type checks; waits for the supervisor's word. Build with PART5=1. Not seen.

**New pictures, for Desmic's review (no new words):** at the Gate's question one of the pages Mira marks her way with comes in off the water, turns before Zip (in ink, the two of them hand in hand), goes on under the arch; he looks after it, then answers. `MIRA_PAGE` in first-words-gate-face.ts takes it and the last page out.

| Water, old | new |
|---|---|
| deep #04405a, body #077c8a, light #22b7b4 | #033c48, #067483, #1fb3ac |
| light through a crest .5 | .72 |
| net of light fades 50 to 110 m | 26 to 62 m |
| facets .42 x 2.1 and 1.15 x 6.4 | .15 x 2.2 and .36 x 6.6, plus straight-edged slabs .105 x .62 within 78 m |
| top 42, fall 4.6, scrub .3 | top 50, fall 5.4, scrub .16 |

## 15:52 to 16:02, while the look queue moves
- Bare isle, a taste: written, wired in my copy only (`_scratch_review/st4/isle.py`, after part5.py; build with PART5=1 ISLE=1), type checks, NOT seen. New files in src, used by nothing yet: worlds/first-words-bare-isle.ts, city/bare-isle.ts. Two worn pale stones, 17 and 25 m from the middle of the lantern ring, only once the city is his. He rides up to one and steps off; his words work there; walking to what he rode takes him off again.
- The lake is 56 m under the court, so the made things need two grounds. **Asked for, two files that are not mine:** city/play.ts (the world's `ground` answers by place, one other set of bounds, the placing's bounds) and kit/thing-world.ts (an optional `boundsAt`). Both are in isle.py.
- Not looked into: what a save does with things said on the stone.

## 16:02 to 16:42
- Seen 16:08 to 16:16, b-128661d6f566, 1920x1080, keys: set down he stood 16 s and nothing took him; he walked on and the Gate came; the way home to the court in evening light; "blue boat" waited over the water and carried him a second time. The view no longer goes into the Lodge. A shader error in that run came from the isle's foam (an include not at the start of its line): changed, not run since.
- Supervisor, 16:24: order is (1) the credits seen, part 5 landed; (2) `opened` and the music under the wave; (3) the isle, small, with the second ground as data in kit/thing-world.ts and the fewest lines in play.ts (I put them in myself).
- Dim see-through walls with pale arches stand round the court in the `run=wall` start. Not traced; JB1 looks in the whole walk.
- Build for the next looks: b-e8af9a0f3cd4 (checkout 16:38 plus part 5, no isle).

## 16:48 to 17:12
- Seen, b-e8af9a0f3cd4, 1920x1080, 16:57 to 17:01: the credits, one at a time, white, the court. Part 5 landed in the checkout 17:04 (main.ts, story.ts, run/run-ctx.ts, run/gate.ts, run/wall-way.ts, worlds/first-words-run-gate.ts). gate.ts needs wall-way.ts (`wallAgain`).
- JB1's whole walk found three things in this stretch; changed, not seen: (1) the kite's lens is chosen among ten places by straight lines (kit/clear-lens.ts); (2) the lip parts altogether when seen from its back, as far as he is; (3) his voice returns .5 s after the seal gives (was 1.2), and an Enter pressed up to 8 s before is kept.
- About 6 of the 10 s in which Enter did nothing are the Warden's last words and the seal giving. A thumb pressed early is not kept. By the code a touch player sees in those seconds what everybody sees, his words on the disc and the disc going; whether the say control shows then is not checked. HN1's waiting sign belongs there.
- In probes `run=wall` stood him at (2.5, -50.6) by my own patch until 17:08; that hid the bench and the Lodge. Now he stands at (.6, -44.6) as in play.

## 17:12 to 18:03 (the jury's rows, qa/reviews/walk-jury-20261225-ST4.md)
- Seen at 844x390, b-fc0fe9f64704, 17:40, touch: the take-off (V7-01), lens chosen once in 16.8 ms; near water brushed (V6-27, V7-02); the kite whole at the rest (V7-08). Still wrong there: the waiting kite red before the red ship. Three lens places from the north side now come first, not seen.
- Changed, not seen: the landing turned to the water (V7-14, V7-16), other riders further off (V7-10), his answer on his face from the Gate's side (V7-27, V7-28), the path one tone (V7-36), the lab's desk and words (V7-39, V7-42).
- Asked for, city/court-paint.ts (FM1 works in it): one line in buildStyledLake, the lake's side toward the court. In my copy only, by patch.py.
- The bare isle's wiring (isle.py) still fits the checkout and type checks in a copy, 18:02.

## 18:03 to 18:35
- 1920x1080 whole ride, b-c0c722ae1d71: `opened`, take-off, near water, rest seen good; music under the wave .47 going under, .95 inside (its own log, not by ear). Fault of mine: landing turned -.4, a push ahead held him on the rim and the Gate never came; turned back to 0, not re-run yet.
- Changed since, not seen: where the kite waits (z not past -47.2, 2 m up); the thrown sheet off, more drops (V7-03, V7-06); far riders and their wakes (kit/lake-wall.ts, V5-41); boats' shapes in new city/far-boats.ts, used only through patch.py (court-paint.ts is FM1's now).
- A-05 (code review): after 'Back to safe ground' while it waits, the thing goes out again (wall-way.ts wallLeave). Probe step `--menu`.
- V7-06 and V7-21, the sea's straight cut: not found; probe step `--who` puts one water after another away.

## 19:00 to 19:40
- Gate 844x390, b-215c86d64c0d: `says` picture, name, key in the credits, home, a word there: seen good. V7-22 is a far tuft of the Gate's tree (hidden in `face` and `says`).
- Whole ride 1920x1080, b-218730ed787e: kite before the water; A-05 by the pause menu: waits again; take-off, ride, landing; walking on brings the Gate; court after the credits lit and full; a second word waits over the edge again. Lens choice 204 ms here (card shared, first time that code runs): now packed and warmed, not measured again.
- Lake boats' two lines are in court-paint.ts (supervisor's leave, 19:18). Foam rim on the lake's court side dropped: no effect.
- The sea's straight cut (V7-06, V7-21): the lake wall's sheet begins at x 66 and writes depth, so the clouds stop along that line. Its near side now runs out in tongues of foam (kit/lake-wall.ts), b-de285b881893, not seen yet.
- Black frame after the loss (SB3's find): answered from the code; face model has no zero or non-finite normals; `?gateface=0` tests it; proposed: load without putting in, take it out again after the credits. Not edited.

## 19:40 to 20:15
- Mend for the face (gate-face.ts load/rest, gate.ts:105), 1920x1080, b-c7ad5f65465c: in the white the face is in already; the first lit frame has it, no pop; name, credits, lab, home; `state` in at the Gate, waiting at home; the court lit after the credits with the lens toward the Gate. (The black court itself was the smoke at the way out: ST2.)
- The lab's desk seen good there. V7-12 is the old game's closed ring gate (first-words-court-garden.ts): taken out, no player use of it left in the new level.
- V7-22 is not the Gate's tree; that change taken back.
- Waiting: touch ride 844x390 on b-c7ad5f65465c (round10), then the final list.

## 20:15 to 20:57
- FAULT of mine found by the touch ride (844x390, b-c7ad5f65465c): the tongues of foam cut away the ride's own near water too (it is made from the same shader), so he rode over cloud. Mended: `uEbb` in kit/lake-wall.ts is 1 for the wave, 0 in city/wall-ride.ts. Seen whole again at 844x390 in b-83f4708a4cb8.
- The same run: the red kite towed him instead of being his board. A kite sways in its frame, so the box round it was thin one moment and not the next. Now one broad thin piece that makes most of the thing says it is flat (city/wall-ride.ts fitThing; living things still tow). A board at 844x390 in b-83f4708a4cb8.
- 844x390, b-83f4708a4cb8: kite waits before the water; A-05 by the menu; ride, rest, under the town, landing, he walks on and the Gate comes. Lens choice 25 ms (shared card).
- Names, off the RTX (tools/probes/st4-names.mjs, st4-kite.mjs): the glass way at the landing is the bridge past the seal (inward-place.ts); the glowing page there is a way mark (play-problems.ts).
- Asked for: (1) the far end of the bridge past the seal fades out over its last third instead of stopping (city/inward-place.ts, V7-16). (2) more samples in the engine's soft shadow on High (whole level; the woven dots, V7-37); needs a timing. (3) the way pages another sheet than hers (V7-17, V5-14).

## 20:57 to 22:05
- Landed: b90a50a (my whole list). 1920x1080 and 844x390 rides on b-83f4708a4cb8 good; Gate to free play at 844x390 good.
- Two faults seen in that ride and mended after: he swung through the town's rock near the end of the glide home (the rays of st4-home.mjs: rock 14 to 16 m left of the line at its last fifth, his swing 17 m; the line now takes him back by .78 of the way), and the lens stood in the great wave's face for a moment (steered-seat.ts asks the water to both sides too). Whole ride 1920x1080 b-f8bb3abd242c: neither shows. st4-glide.mjs, keys held left, right, down, left+down: never through rock.
- V7-22: hiding the Gate's tree pads and leaves did nothing; taken back.
- Next: the bare isle, b-926a5aadbab6 (my copy only).

## 22:05 to 23:25
- The olive lump (V7-22) and the brown cone island (V7-09) are the old game's small far islands (painted-landmarks.ts). Named `far-isle*` there and hidden by CITY_ROCK_RETIRE (supervisor's yes, 23:07).
- W1225-JB1-01: the Gate's face stays after the credits, asleep, turned to the court; it also goes in before the ride at a moment the lens is turned away. Seen from the rail at both sizes, b-6943126ff185 (my copy, with the bare isle's lines in it).
- W1225-JB1-02: the glide home's lens starts higher over the swell. W1225-09: my first mend (tongues at b -150) did nothing visible: the straight edge and its corner are most likely the square patch of the ride's own water past the lake's end at b -100. Second mend being built.
- Bare isle, my copy only (isle.py): he stands on the stone (the leap's floor held him at the court's height: city/leap-place.ts, JG1's file), the evening stays, he gets on again. Seen at both sizes in b-15f85b875da7. The house he said slid over the edge and went to the court: mended in thing-world.ts, not seen.
- 23:52. W1225-09, third mend: the ride's water patch ends in torn foam all round over the lake. Seen at 1920x1080 in b-89a598234582 (the plain checkout, no isle lines): no ruled line and no corner in that ride. At 844x390 this last shader change is not looked at yet. The lens at lift-off (JB1-02) stays over the water: 844x390 in b-80b5e4edc276, 1920x1080 in b-89a598234582. The Gate, the lab, the credits and the face asleep on its isle afterwards: 1920x1080 in b-89a598234582.

## 26 December, 00:00 to 00:58
- A "red kite" was a board in one run and towed him in the next: its sail's belly is .19 of its width and the flat test asked for .12. Now .24 (wall-ride.ts fitThing), so a kite is a board.
- Towed by what flies (a red bird), the line hung in the air beside him while his arms hung down. Both hands hold it now, laid after his whole pose (kit/motion-layers.ts reachTwoBone). Seen at 844x390 in b-4acc2fda90fe and 1920x1080 in b-b8a2c7ac6c7a.
- V7-11, the crumpled pink islands over the glide home: the court's hanging isles (`oa-isles`), made to be seen from the court only. Put away during the ride, back just before he lands. Seen at 1920x1080 in b-b8a2c7ac6c7a and 844x390 in the same build.
- W1225-09 at 844x390: no ruled line and no corner in the rides of b-4acc2fda90fe.
- The bare isle's lines are in the checkout (00:48): city/wall-ride.ts, run/wall-way.ts, run/run-ctx.ts, story.ts, city/play.ts, kit/thing-world.ts, city/leap-place.ts (JG1's), worlds/first-words-light-plan.ts. The swell dies round the stones (it washed over them). A made thing keeps the ground it was made on. He gets on again from where he stood (he hung in the air at the court's height for a moment). A lantern follows him home over the water: kit/company.ts, meant.
- Leaving the game while he stands on the stone: by the code (run/keeping.ts) he comes back at the court, and what he made on the stone is not saved. Not tried.

## 26 December, 00:58 to 01:22
- The stone is painted per pixel now (city/bare-isle.ts): the joints were painted per vertex and smeared into streaks up close.
- A lantern of the ring stood sunk in the nearer stone. Both stones moved out (worlds/first-words-bare-isle.ts, b -17 to -28 and -22 to -32). Seen at 1920x1080 and 844x390 in b-2e7cc4c127b0: no lantern in the stone, he hops on, things stay, he rides off and lands.
- The whole ending uncut at 1920x1080 in b-0d65057855e3: word, ride, landing, 16 s standing, walk to the Gate, credits, court, a second ride on a blue boat.
- 01:15: every changed line in the shared files now carries (task ST4); comments only, type check clean; built again and run to see that it starts (isle34).
- Asked for and given: one line in JG1's city/leap-place.ts (`away()`).

## 26 December, 01:28 to 01:32: frame times
One timing run through the lock, the game alone, High, 1920x1080, b-33831cc8b5af, address film=0&run=wall, wall to home, a kite as a board. Processor 37 % busy at the start, 57 % at the end. Files: quality/st4/feel-wall-home/ (feel.txt, feel.json, log.txt).

| stretch | median ms | p90 | p99 | worst | over 33 ms | over 50 ms |
|---|---|---|---|---|---|---|
| the start (the word, the thing coming) | 13.9 | 27.8 | 55.4 | 118.2 | 95 of 1425 | 15 |
| the wall of water, the ride and the landing | 13.9 | 20.9 | 27.9 | 62.5 | 30 of 3298 | 1 |
| the Gate, standing | 13.9 | 20.9 | 27.8 | 27.9 | 0 of 300 | 0 |
| after the Gate | 14 | 20.9 | 27.8 | 48.6 | 4 of 1068 | 0 |
| "the lab": the lab, the credits and the court afterwards, counted as one | 20.8 | 41.5 | 55.6 | 111.2 | 660 of 3410 | 74 |

- The Gate on the card: 10.29 ms median, 12.06 p90, 537 draws.
- In the last stretch four of the five longest frames fall at page seconds 181 to 189 and one at 168, about when he is back in the court (home at 170, a word said at 175, a look round to 188). Which part of the stretch is slow otherwise is not separated, and the cause is not looked into.
- Not covered: the bare isle, a second ride, being towed, 844x390, Medium and Low, the GPU's time on the wall.
- The probe wrote NOT THERE at the edge: the ride had already taken him. The run played through.

## 26 December, 01:47 to 04:08: the eleven rows of qa/reviews/review-ST4-list2-1.md (model: Opus 5.6)
- L2, L3 (wall-ride.ts fitThing): HEAD's limits (.12, .3) again for all but what flies and carries; a thing with a 'Stand' is never a board by the sheet test. The second reader's share of .45 for the kite was not enough: measured over 1000 moments its sail is .37 to .51 of the box, by how the ribbons hang, and a small skiff's mast is .40, so no share parts them. Now the broadest piece decides: a kite's is its sail (thinness .196), a skiff's is its rigging (.38).
- L1: `onT` runs on to 1, and starts at rest with each ride.
- L4: at the stone the line goes, the arms ease down, the bird waits low, 3.3 m round the edge (over the mooring it filled the lens right after he landed: seen, mended); its place is the one he walks to.
- L5: kit/thing-world.ts `reach` (the caller's: 12 m), nearest ground; and a row of several things is laid out on the stone, clear of him and of what stands there (bare-isle.ts layOn).
- L6: kit/company.ts `ground` on a kept shelter.
- L7: run/wall-way.ts, play-rides.ts, play-making.ts: `onStone` in bare-isle.ts. "ride" and its words there mean what waits; no loop starts; the other acts do not reach it (rest()); the menu ends his own ride first and lets go of a climb.
- L8: ride-place.ts takes its ground's height from the caller (`level`), and `letGo`.
- L9: he stops when headed at the stone (cosine .5) or slower than 9 m/s; else he slides round.
- L10: no look in 'moored'. L11: 4.5.
- FOUND beside these and mended (kit/thing-world.ts): an umbrella picked up a tree beside it as it was made, and once it hung at his side the tree sank 2.7 m into the ground under it. By the code the court had it too. A thing somebody has in hand lifts nothing now.
- Not mine, not changed: the wheel's own "ride" row with nothing made since (play-rows.ts) says nothing on a stone. "dragon" is laid as a board in 36 of 200 moments, in HEAD as now.

### How each thing he can say is ridden: HEAD's fit against the new one (b-e9e4f16943cd, tools/probes/st4-fit.mjs)
200 moments each, stirred at speed 4; again at the size it waits at where that is smaller. 79 words. Not always one kind, or not as in HEAD:

| word | size | HEAD | now |
|---|---|---|---|
| kite | made | board 186, towed 14 | board 200 |
| dragon | made | towed 165, board 35 | towed 165, board 35 |
| dragon | waiting | towed 164, board 36 | towed 164, board 36 |
| small kite | made | board 176, towed 24 | board 200 |
| big kite | made | board 198, towed 2 | board 200 |
| big kite | waiting | board 197, towed 3 | board 200 |

The same in HEAD and now, 200 of 200:
- odd: log, lamp, candle, torch, firefly, mushroom, horn, whistle, chime, harp, flower, cake, loaf, apple, cat, fish, duck, dog, goose, sheep, bridge, lantern, noodle, bean, small chair, whale, sofa
- board: rainbow, star (floats), ladder, crate, carpet (flies), leaf (floats), bell, drum, gong, hat, book, table, arch, ball, flag, plank, rope, wall
- afloat: moon (floats), umbrella (floats), tiny umbrella (floats)
- heavy: steps, tower, pillar, hill, tree, stool, boat (floats), cart (floats), house, fountain, snowman, statue, crown, bench, chair, tent, loom, stone, small boat (floats), long boat (floats)
- towed: cloud (flies), balloon (flies), skiff (flies), bubble (flies), bird (flies), butterfly (flies), plane (flies)

## 26 December, 03:05 on: W1226-JB1-11, the thing that waits carries no sign that he can board it
- Chosen: the mark on the thing. The court already has a sign for "get on" (a gold ring with E, a pad's button, a finger's dot: city/ride-place.ts); the thing that waits now carries the same one (run/waiting-mark.ts, new). E, or a touch on the ring or on the thing, gets him on from wherever he stands (to 15 m); walking toward it still does. No new sign to learn, no line.
- Why it was missed: it always hung at one spot (z -47.2), before the red roofs from where he stands when the seal has given. It now hangs beside him to the north (z -47.2 to -45), before the open water; a small thing is drawn up to 1.7 times larger while it waits; and after 9 s of nothing (it was 60) it comes in toward him and he wonders at it, every 13 s.
- From farther off, getting on takes a little longer and goes in a low bow over what stands by the way.
- The ring's own lanterns make way for the lens near him (wall-ride-company.ts): one filled the picture as he came to the stone, twice in two runs.
- Left alone: the F on his chest (pieces-place.ts, not mine).
- The same ring is on the thing that waits at his stone. E takes him whichever way he looks; a touch needs the ring or the thing in the picture.

### 03:35 to 04:08: what the last runs found, mended
- A row of three trees still caught him on his way back (stone10, 11, 12, 14, all 1920x1080). Two causes: the umbrella lifts the nearest tree for a moment as it is made, and the tree came down where the umbrella hung, across his way (kit/thing-world.ts: it goes back to where it stood; in the court too); and a tree's crown is a solid square about 3.4 m wide, so the lane left open was too narrow for a push half a metre off the line (bare-isle.ts layOn: 1.6 m each side, was .8).
- E did nothing on the stone with the thing behind the lens (waiting-mark.ts).

### Runs (RTX, muted), and the build each was on
- b-da3afa803814 (last build, all mends): stone15 1920x1080 and stone16 844x390: first stone, three trees, umbrella, off by walking, a stop again, off by E, home.
- the build before the ring on the stone, the tree's way back and the wider lane: wait3 (844x390, kite, touch), wait4 (1920x1080, boat, E), stone9 (1920x1080: a house said on the stone and climbed to its roof; "Back to safe ground" puts him in the court), whole (1920x1080, uncut from the word through the ride, Gate, lab, name and credits to the second ride with a stop on the stone, 418 s; no still taken between the Gate and the court).
- Earlier builds: stone4 (second stone, 1920x1080), stone8 (second stone, 844x390), stone6 (slide past the stone, 844x390), umb1 (umbrella, 1920x1080).
- Not seen: the slide past a stone at 1920x1080 (each pass there was headed at the stone, so he stopped). Not timed. Not on Medium or Low, a real phone or a pad.
- Seen, left: as he is taken off the stone by a bird he is at the edge of the picture, or partly out of it, for a moment.

## 26 December, 04:22 on: the twelve rows of qa/reviews/review-ST4-list3-1.md (model: Opus 5.6)
The second readers' mends throughout.
- Q1, Q2, Q5 (run/waiting-mark.ts): a press already taken (his chest, the wheel, the words) is not the ring's; he gets on at the release of a short, still press, on the canvas too, so a drag begun there turns the view; E is dead under the pause card. In wall-way.ts the open wheel puts the ring out.
- Q3, Q4, Q6, Q7, Q8 (run/wall-way.ts): while it waits he gets on only from his own feet on the ground; once the city is his only a word said at the edge goes out, and it wonders only while he is near; the ring only from the seal's platform on (WALL_WAY.mark.past, z -41); it never comes in over his head; its radius counts its size once.
- R1 (city/wall-ride.ts): only the stone he leaves is ignored for the first second, and he is headed past the other one if it lies straight before him (so he is not stopped there: he goes by, 1.6 m or more clear of the rock).
- R3 (city/play-making.ts): after an undo on a stone "it" is only something made on a stone, or nothing.
- S1 (kit/thing-world.ts): a lifted thing never goes down through its ground; what holds it up floats high enough for it; and it goes back to its place when its lifter is taken away.
- S3 (city/wall-ride.ts, bare-isle.ts): the stones hang in the scene, not in the ride's group: openIsles alone shows them; they are warmed with the ride.

Open, not for this round:
- S2: on his stone the leap does nothing (city/leap-place.ts away()). The real mend is a leap ground for the stone: its top as the floor, its walk disc as the rim, and the way home on the stone.
- S4: Continue after the credits comes back before the first ride (run/resume.ts comeBack; the save's owner). The review has the mend.
- Seen: a boat he moored lies between the lens and him as he steps on to the stone, a wing across the foot of the picture until he walks or turns the view. Only what tows him waits to one side.

### Seen, 04:26 to 04:48 (RTX, muted, all on b-c9dd83707fe6, the last build; RD1's later lines in ride-place.ts, play-rides.ts and main.ts are not in it)
- tools/probes/st4-touch.mjs (new), 844x390 and 1920x1080, by mouse, with a boat: a drag begun on the ring turns the view (at the edge .64 rad, on the stone .52) and he stays; a short tap boards; on the stone, the boat behind him (47 and 130 px from his chest, inside its own touch), a tap on his chest opens the line and he stays.
- The same runs: a tree under an umbrella and under a moon, every frame: never under its ground, no step over 2 mm in height; back at its place after the umbrella; the moon drags it 2 to 3 m and holds it 10 cm up.
- The same runs, off each stone straight at the other (the script puts the seat before the stone): never nearer the rock than 1.65 m, no jump, he rides on past it.
- st4-ride.mjs --again --home --stone, 1920x1080, uncut, 425 s: ride, Gate, lab, name, credits, home; a kite said at the edge and left; a tree, a lamp and a cat made in the court stay (the script sets him down in the court and back at the edge); second ride on a boat, a stop on the stone, home.
- st4-stone.mjs --menu, 1920x1080: ride over, the lens lifted by the script over the east rail: both stones lie in the lake with their foam and the house on one.
- Not seen, by code only: Q3, Q5, Q6, Q7, Q8, R3, the wheel's half of Q1. Not timed. No real phone, no pad, not Medium or Low.
- Stills: quality/st4/list4/.

## 26 December, 05:39 on: the seven rows of qa/reviews/review-two-landings-1.md (model: Opus 5.6)
- RING-1 (city/play-rides.ts, run/wall-way.ts): the lent thing has `asked`. "ride" to a thing that is out on loan sets it, no loop; while it waits, he on his feet, not writing, within mark.far (15 m): comeFor(), as E does. Farther off the word is dropped.
- RING-2 (the same two): `gone` on the lent thing; the wait ends before the ring's tick, back to 'armed'; comeFor and giveBack do nothing with a gone thing.
- RING-3 and STONE-1 (run/wall-way.ts): RING-3's mend, `edgeSince` (when he last came past z -47): once the city is his only a thing made since then goes out. Chosen over STONE-1's courtId because that one remembers a single thing: undo the newest at the edge and the next older court thing would go out. It too never asks where the thing stands, which was STONE-1's objection to the first reader's mend. Its price: a word said at the edge less than 6.2 s before he steps back does not go out when he returns.
- RING-4 (play-rides.ts stir, wall-way.ts hang, play-making.ts, talk.ts): "bigger" ends its grow at once on the lent thing, and it is eased to its new size, still at most 1.9 m in radius while it waits; "many" does nothing to it.
- RING-5 (play-rides.ts newestThing): a word that is 'still' is never sent out.
- STONE-2 (play-making.ts unmake, play-rides.ts startRide, talk.ts): "it" after an undo, and a thing's name, mean what stands on the ground he is on, his stone or the court. "undo all" still means all.
- STONE-3 (kit/thing-world.ts): a floater that holds something has no slack beyond the stone's square.
- The join with RD1: the same file (play-rides.ts), no line in common.

### Seen, 05:54 to 06:59 (RTX, muted, all on b-2a398b74c462; it also holds other builders' unlanded lines of 05:43)
- tools/probes/st4-undo.mjs (new), 1920x1080 and 844x390: a kite waits; "undo": it breaks into letters, ring gone; E does nothing; the next word (boat, kite) goes out and waits with the ring. "bigger" to a waiting kite: larger over the water (844x390). To a waiting boat: nothing to see, it already hangs at the 1.9 m limit (1920x1080). "many": nothing happens.
- tools/probes/st4-ride.mjs --by ride --house (new switches), both sizes: "ride" to the waiting kite takes him down the wall; "ride it" too (844x390). Then through Gate, credits and home: a house made in the court stays where it is while he stands 9 s at the edge and says nothing; a kite said there goes out. (He is set down at z -42 and walks from there.)
- By code only: RING-5, STONE-2, STONE-3; the size of a "bigger" thing after the ride.
- Stills: quality/st4/list5/. Type check clean. Not timed.

Open, seen in these runs, not mended (outside the seven rows):
- "ride the boat", the waiting thing by its name, makes a second boat: talk.ts looks for names among $.things, and what waits is not in it. Mend: byName, and the list given to the reader, also take o.last() when its word is the one named.
- "bigger" to a thing at the 1.9 m limit shows nothing until the ride is over (WALL_WAY.waits.most).

## 26 December, 07:11 on: "ride the boat" (model: Opus 5.6)
- city/talk.ts: what waits over the water is meant by its name too, while he is within mark.far (15 m) of it: "ride the boat", "paint the boat green", "undo the boat". A line that makes a new thing, or asks for another one, is read as if nothing waited. On his stone nothing changes (play-making.ts hears it there).
- city/play-rides.ts stir (my line of this morning): a colour said to the thing that waits would have made it a quarter larger each time after the ride (a recolour pops from .8 of its size); the size now goes by the scale it has.
- tools/probes/st4-named.mjs (new).
- Seen, 07:38 to 08:19 (RTX, muted, b-b1cc4bab8879). 1920x1080 and 844x390: a kite waits; "ride the boat" with no boat there makes one, and it goes out; "paint the boat green" colours it where it hangs; "ride the boat" takes him down the wall on it. 1920x1080 only: a boat beside him, a kite waiting: "ride the kite" takes him on the kite. By code only: "undo the boat", the size after a recolour, the 15 m limit. Stills: quality/st4/list5/named-*.jpg.
- Open, seen, not mended: when a second word goes out, the first thing comes back beside him with the court's own ring (city/ride-place.ts, RD1's), and the ring on what waits over the water goes out (wall-way.ts tickMark yields to `offered`). By the code E then takes the thing beside him round the short loop, not down the wall.

## 26 December, 09:03 on: the gap after the credits, W1226-JB1-17 (model: Opus 5.6)
- Why there was no way back: gap-way.ts tick (PB1, in 9d600eb of 24 Dec) takes the ground over the gap away once he is past z -20.2, so the court ends at z -11.7. The stones and the things that stay (ST4) were only ever tried set down at the water's edge by script. A bridge said there was not asked, because the gap counts as solved.
- city/gap-again.ts (new): from the credits on, what the gap's own 'span' answers accept, said within 3.8 m of either end, lies over the gap by RD1's layBridge; walk ground under it, which stays; "undo" (or anything that takes it) while he is over the gap: he springs to the nearer bank. One sound bridge at a time; a second one is only placed. Paper ones give way as in the level.
- city/gap-way.ts: lie(bs, keep), lift(); worlds/first-words-way-out.ts: `slim`. city/play.ts: built, ticked, on the api. run/wall-way.ts: wallAgain opens it.
- Rails: RD1's floor is .65 m to either side (half the box, rails and all); the flat of the bridge ends at .52. He walked in and beside the rail. After the credits gap-again.ts keeps him to .36.
- Before the credits: nothing new. `open()` is called only by goHome.
- Not enabled: a ride or a boat across. across() goes only to the far side, and a creature said near the gap would take him up by itself.
- Asked for (RD1, city/ride-place.ts tickBridge): `half` from the deck's flat part, not from the whole box; then the line with MIDDLE in gap-again.ts can go. The same holds in the level itself.
- Probes: st4-ride.mjs --back (new switch), st4-deck.mjs (new).
- Seen, 09:15 to 10:14 (RTX, muted). 1920x1080, b-6962148e5479, the whole way from run=wall through Gate and credits: court, gap closed, "bridge" lies over it, over, water, "blue boat", "ride", the stone, ashore, home over the same bridge, "undo bridge" on it at z -14.8 (set down at the far bank), "bridge" from the far side, home. 844x390, b-ccff5191c499 (with the rails' mend): the same, but the probe's thumb missed the stone and the ride came ashore by itself. 1920x1080, b-ccff5191c499, st4-deck.mjs: pushed at both rails he stays at .36 m (.69 before).
- By code only: undo nearer the court's bank, undo while he leaps, a paper bridge, spans other than "bridge". Not timed. Stills: quality/st4/list6/.

## 26 December, 10:17 on: the level's own crossing (model: Opus 5.6)
- gap-way.ts: the narrow strip (`slim`) is laid only after the credits now (keep); in the level the walk discs are as they were. Build b-84284c1a377e. My half width on the discs: .46 m before, .32 in b-ccff5191c499 (every span), .46 again in the level. RD1's deck floor (.65) lies over them and decides on foot: .65 before, in between and now. The bridge's flat: .52.
- tools/probes/st4-cross.mjs (new), start film=0&pf3=gap. 1920x1080: straight, weaving, and stopping, turning, going on: over each time, no drop (lowest .13, the ground). Weaving he reaches .68 m to both sides, inside the rail (.52 to .81): RD1's floor, there before this task, seen in quality/st4/list6/level-crossing-1920.jpg.
- What counts as a span besides "bridge" (kindOf, not walked): painted log, plank, rainbow, noodle (weak, gives way); by letters road, path, way, street, rope, beam, tunnel, walkway, causeway, viaduct, aqueduct, pier, dock, gangway, railway, track, river, ribbon, snake, board, drawbridge, footbridge, overpass, ramp; and what the word reader puts near them; long things that span .45 or more.
- 844x390, the same build, by thumb, 11:09 to 11:15: over in all three ways. A full push at the edge or at the rail is his leap there (JG1's thumb): going straight he flew over the bridge, weaving he leapt off its left side (1.44 m out, .17 m under the paving) and was brought back on to it. Not run: weaving on foot with a half-pushed thumb. Stills: quality/st4/list6/level-crossing-844.jpg.
- The first thumb push of each phone run did nothing for 9 s: the test browser starts outside touch mode, where the stick is hidden until the first touch (style.css, kit/input-mode.ts). The probe's, not the bridge's.

## 26 December, 11:27 on: Continue on a finished game (W1226-ST4-03, BACK-4), what follows him goes round people (GW1225-08), the bridge spoken to (BACK-1, BACK-2) (model: Opus 5.6)
- Continue on a finished game: he comes back in the court (.4, .9), where the credits leave him, all his words, in his evening light from the first picture. The Gate is never called; its face sleeps, turned to the city; the stones and the gap are open. One mend for W1226-ST4-03 and BACK-4: run/resume.ts calls wallAgain (which opens the gap too) and leaves sealOpenAt at -1; run/wall-way.ts opens the stones when the ride is built after that. The z line the second reader wanted in wallTick is not needed: with `again` on, only what he says at the water goes out.
- worlds/first-words-progress.ts: LEVEL_GROUND.end has four places. Continue takes the first (the court), "Back to safe ground" the nearest. run/keeping.ts reads them.
- worlds/first-words-light-plan.ts: 'again' in the wall's log means the evening. city/gate-face.ts: rest() may be told before its files are in.
- kit/thing-world.ts: a following thing turns aside for whoever stands in its way, is eased out of anybody it gets too near, and stops further off when it is big (radius + .6 m, at least 1.3). Before a row of people it waits half a second, walks along them, and tries the other side, further each time, if that was the wrong one (first seen stopping dead behind three people in a row, 844x390, b-1e51e34cee56). `people` is an option; city/play.ts gives it (one line).
- city/play-making.ts act(): "bigger", "smaller", "ride", "go" to what lies over the gap: it keeps place and size and gives a small sound; "ride" goes to an older thing within 9 m that carries. city/talk.ts change(): colour and stuff without the pop in size for what is drawn out one way.
- Probes: st4-continue.mjs, st4-goose.mjs (new). The finished save is laid in as the level writes it (the `end` case of sv1-reload.mjs); the second Continue of each run is from the save the level itself wrote.
- Asked for (RD1, city/ride-place.ts): after a recolour the painted bridge's meshes are new and B.bend holds the old ones: it no longer dips under him.
- Open: "ride" said within about 6 s of a making at the water, before it has gone out, seems to take him on the old short loop; the thing then goes out by itself after (one run of three, inferred, not traced).
- Seen (RTX, muted, 11:33 to 12:52), b-1e51e34cee56, 1920x1080 and 844x390 (walked by keys at both; no thumb): Continue, court, "bridge", the six lines said to it from its middle (place, size and his height measured the same after each), over, the water, "blue boat", safe ground, on to the end of the way with no Gate, "red kite", "ride", ashore, reload, Continue again. Stills: quality/st4/list7/.
- From 12:56 my probes save JPEG stills (tools/probes/st4-jpg.mjs).
- Seen, 13:49 to 14:01, b-b8cde4245084 (the last form of the goose's walk), both sizes: "big goose" goes round the three who stand together and reaches him each time; nearest to anybody 1.21 m (1920x1080) and 1.22 m (844x390); it stops about 2 m from him. It still walks through planters and through him when he runs at it (as before). Not timed. By code only: BACK-1's "ride" given to an older thing beside him.

## 26 December, 14:26 on: W1226-ST4-06, "ride" said soon after "red kite" at the water (model: Opus 5.6)
- Traced, before the mend (b-b8cde4245084, 1920x1080, runs/e0-1920x1080): "ride" said 2 s after the kite was made: the old short loop took it (7 to 18 s), then the kite went out over the water and waited; nothing took him on. A new thing goes out 6.2 s after its making (WALL_WAY.settled); until then play-rides.ts startRide did not know it was one that goes.
- Mend: at the water's edge (z below WALL_WAY.mark.past) "ride" to the thing that is about to go is kept (city/bare-isle.ts `early`); run/wall-way.ts says which thing that is (`goer`), sends it out at once (from 1.6 s after its making, WALL_WAY.asked) and it comes for him as soon as it is there. No short loop. city/play-rides.ts startRide: one line; and "ride" to many kites, one of which waits, is for the one that waits.
- tools/probes/st4-early.mjs (new).
- Open, by the code, not mended: a kite waits, he walks more than 15 m off (back toward the court) and says "ride": nothing happens (the mark's own limit, WALL_WAY.mark.far).
- Seen, 14:57 (RTX, muted, b-76fc0d2b6453, 1920x1080, the finished game): "ride" said at once, 2 s and 4 s after the kite was made, and late: down the wall each time, no short loop, 3 to 5 s from the word. Before his first ride (run=wall): b-ac47ad5cb790, said 1 s after, taken.

## 26 December, 14:43 on: JB1's uncut walk on 2293321, three rows on the ride (model: Opus 5.6; the ids 07 to 10 are mine, to be confirmed)
- W1226-ST4-07, 925 to 929 s, real: the lens does not go into the wave (he is under the folding lip, as meant); the hard edges are the lip's. Its tips curl back and went into the wave's own face in one straight line; its root on the ridge and its end along the wave were ruled too. city/wall-ride-crest.ts: tips, root and end run out in strands.
- W1226-ST4-08, 950 s, real: from the rest to the way home the lens went from a place left behind it straight over his head. city/wall-ride.ts ashore: it goes round him, measured from him. Lens never nearer than 4.5 m, his feet and head in the picture in every frame of the way home (1920x1080).
- W1226-ST4-09, 1235 to 1238 s, real, but not the way home: he is thrown high off the crest, the lens stayed two fifths of the height below him and looked up past the kite into empty sky. kit/steered-seat.ts: off the water the lens goes up with him (from 1.5 m, wholly at 5 m).
- W1226-ST4-10, found here: from the north end of the edge (z -49.6; a word said by the seal goes out there) his way on to the water grazed the still place, and one who touched nothing came to rest after two seconds; the whole ride was over. city/wall-ride.ts: for the first 6 s the still place does not take him.
- Probe: tools/probes/st4-wave.mjs (new): one page load for all of these. The wave, the throw and the rest are brought on by hand (he is set down before the wave and thrown up by script).
- Open, seen once, not traced: as the lip lets go of him (w3, 36 s) one still shows him and the kite half under the water's face.
- Seen, 15:08 to 15:19, b-ac47ad5cb790: 07 to 10 at 1920x1080 and 844x390; "ride" at 0, 2, 4 s and late at 844x390 (W1226-ST4-06), by keys, no thumb. Not timed. Stills: quality/st4/list8/. By code only: "ride" to many kites; the root and the end of the lip (07) seen only from below.

## 26 Dec, from 15:26: the next five (Opus 5.6)
- The bridge's own breadth: my MIDDLE limit is out of src/city/gap-again.ts; the ground on it is RD1's (.37 to .38 m a side). Check: st4-last.mjs, `bridge`.
- W1226-ST4-12, "ride" from more than 15 m off: the kite flies back to him in a bow, stops beside him, takes him up there (the play's own ride). wall-way.ts state `back`, first-words-wall-way.ts `back`, play-rides.ts `mount`. Before his first ride it goes out over the edge again once he is near it; it does not leave him by itself while he is away.
- W1226-ST4-11, half under the water as the lip lets go: traced by a simulation with the game's own seat and wave (_scratch_review/st4/tmp/sim/lip.ts), so it is the water and no one-frame catch: the fold's foot widens from 3.9 to 7.8 m in a third of a second under him, 5 to 7 m before the ridge. Seat up to .83 m under, a side of the kite up to 1.75 m, 59 frames of a ride at 60 a second. Now: the wave moves before he is placed; the seat has a breadth (`beam`) and is lifted till neither side is more than .15 m in; a face that comes up under it tilts it at once. Simulated: seat never more than .08 m under, a side .35 m at most.
- W1226-ST4-13, the first picture of home: he stood at (.4, .9) facing the gate, so the lens stood among the people behind him. He now faces the court, the lens on the gate's side (first-words-run-gate.ts last.home, first-words-progress.ts `end`, the same place for Continue).
- W1226-ST4-14, "ride" on that shore (from z -41 on) takes him on what can carry him: the thing it was said to, else the one that waits, else the newest that can; it goes out and comes for him, whenever and wherever it was made. play-rides.ts `shoreRide`; one line each in play-making.ts and talk.ts (a grave word swallowed "ride"); wall-way.ts: the shore begins at -41, was -47. A bare word made while a kite waits ("meaning") gives way to the kite.
- W1226-ST4-15, once the city is his the kite takes him only when he goes nearly straight at it (`straight` .9; was within 60 degrees, `toward` .5): it hangs by the way back to the court and took one who walked home. Before the first ride: as it was.
- Seen at 1920x1080, keys: b-460b299fdda2 (home by Continue; wave twice, 424 frames: seat .15 m under at most, sides .15), b-f60f79b611f5 (home after the credits; bridge: -.376 to .376, feet on the boards at both sides in 4 stills; "ride" at -43; to an old kite; with "meaning").
- W1226-ST4-13, later: the place is x -1.1 (was .4), clear of the hanging bells. W1226-ST4-14, later: one line in city/said.ts too ("ride" beside a grave word was swallowed there).
- Seen, 17:00 to 17:33 (RTX, muted, keys, 1920x1080 only): b-1d94ffa4d7bf: home by Continue at the new place; "ride" at -43; to an old kite; with "grave" standing (the blue kite takes him); with many kites. b-c31bf9727c12 (the same source and one log line, since taken out): "ride" 20 m from the waiting kite: it flies back and he goes up on it there.
- From 15 m and nearer, "ride" carries him to the edge and down the wall, from the pool too (z -36.4, seen).
- Not run at 844x390: the whole of this list.
- Open, not traced: (1) after "many kites" none goes out for 22 to 29 s (three runs of three; a single kite: 7 to 8 s). play-rides.ts newestThing does not return the many until then (it gave the old kite, id 2, in b-c31bf9727c12), so canGo or `still` is false for them; which part, not known. (2) walking home past the kite: free in two runs, taken in one (b-7eeb4dcc2a82, 17:10), no key but the walk.
- Next: (1) and (2) with the values logged; then 844x390 once, all of st4-last.mjs; the new home place after the credits themselves (seen there only at the older x .4).

## 26 December, 17:39 on: the landing's last looks, faults A and B, the "where else" rows (model: Opus 5.6)
- Landed as 72db1de, seen in b-2d2ac28055ed: 844x390: home by Continue and after the real credits, bridge, "ride" at -43, to an old kite, with "grave", with many kites, two waves (408 frames, .13 m under at most). 1920x1080: far "ride", many kites. The far "ride" was not seen at 844x390 then: B took him.
- A, traced: "many kites" with an older kite by him makes that one many (its age runs on, id 2), so it never counted as said out here and never went out by itself; the 22 to 29 s were the probe's own wait, until its "ride". Mend: Thing.anew (play-ctx.ts), set by "many" (play-making.ts act), read by newestThing (play-rides.ts).
- B, traced (st4-wayback.mjs --case home, taken 2 of 3): when the picture of the waiting kite lets go, his view is left on the kite (.86 to .98 straight at it), so the first push of "w" goes at it, from 6 m, and the 5.7 m were reached in a third of a second. Mend: once the city is his, only from 4.4 m (as near as the stone lets him) and after .35 s of going straight at it (WALL_WAY.again; was `straight`).
- G-WAYBACK-3, seen before (b-2d2ac28055ed: at z -55.55 for 30 s, `holds` true, no Gate); mended in `waits` as in `armed`.
- G-WAYBACK-4, seen before (from (-.9, -4.6) to (2.5, -41.4)); run/keeping.ts safe().
- G-LENS-2's twin: `keeps` on wall-way.ts `shot`. By code only.
- G-CONTACT-3, G-WORDS-5: not taken (not in that file; the ring stood clear of him in every still of these runs).
- tools/probes/st4-wayback.mjs (new): on, ground, home, at.
- B, the last form (the 4.4 m one kept him from it altogether: the rail stops him at 5.1 m): once the city is his the kite takes him when the stone has stopped him (under 1 m/s) and he still pushes toward it (.7 of the push) for .3 s. A's `anew` is set in another() too (that is the way "many kites" goes).
- Seen, 18:30 to 19:04 (RTX, muted, keys, 844x390 only): b-92125418bac2: WAYBACK-3, WAYBACK-4, far "ride". b-3bb2e32526df: A. b-a7415ebff322: B, three walks home, none taken; walking at it, taken after 5.2 s (about 4 of them pushing at the rail; the probe changes keys all the time and he jitters there).
- By code only: `keeps`; WAYBACK-3 after a ride of another kind. Not run at 1920x1080: this whole list.
- "ride the grave" with a kite last made: takes the kite. Left so: what can carry him takes him (W1226-ST4-14).
- Where else the same kind may occur: A: "bigger" or a colour said out here to an older thing does not send it out. B: before the first ride the 5.7 m rule stands (there it is wanted). WAYBACK-3: state `back` cannot be there before the city is his, except by a "ride" from over 15 m.
- Next: this list once at 1920x1080; a steady push at the rail timed; AP1's rows.
