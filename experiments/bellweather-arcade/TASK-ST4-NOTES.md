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
