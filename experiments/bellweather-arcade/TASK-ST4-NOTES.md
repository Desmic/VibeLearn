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
