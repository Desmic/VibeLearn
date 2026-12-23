# Task PB1: the way out stays a puzzle (notes, 23 December 2026)

Worker model: Opus 5.6 (claude-opus-5-6). First part only: my own files, my own build copy (`_scratch_review/pb1/game-a`).

## Where things are

| File | What |
|---|---|
| `src/worlds/first-words-way-out.ts` | data: times, tempers, Zip's lines, who answers and who lends, the gardener's other wordings, `VOICE_LINES`, the edge's look and lens |
| `src/city/way-out.ts` | `buildWayOut(needs)`: what the dark, the door and the gap do at a wrong word, fallen letters, a bump, a wait, a wander, a known idea, an opening |
| `src/city/gap-edge.ts` | `buildGapEdge(needs)`: the broken lip, the old bridge's ends, gulls below, mist, wind, the lens |
| `src/speech-puzzle.ts` | the pilot stone (mesh, eye, solid) is not added in the first level; `PILOT_STONE` still exported |
| `src/city/gap-way.ts` | `buildGapWay(needs)`: the way over a solved gap (his to walk or leap), one arrival however he comes, the door's frame for a ride; the hop's switch |
| `tools/probes/pb1-wire.py`, `pb1-build.sh`, `pb1-try.mjs` | wiring for a copy only (before the split), the build, the table of tries |
| `tools/probes/pb1-wire-split.py`, `pb1-split-try.sh` | the same wiring after the split; a try of it on a text copy of today's `src` (`_scratch_review/pb1/today`; the older `split-src`, `chain` and `today-src` there are no base any more). `pb1-dark-shader.mjs` reads the dark's shader text without a browser |

Build: `bash tools/probes/pb1-build.sh`. It takes the split wiring when `src/run/run-ctx.ts` exists (the folder `src/run/` is older than the split and is no sign).

## After the split, and the order at the gap (JOIN-LIST C2, C4)

- **Order:** `jn1-wire-split.py`, `rd1-split-wire.py`, `pb1-wire-split.py`. Mine looks for the text the other two leave, checks every place first, and
  writes nothing if one is missing (`--check` never writes).
- **The rail is mine.** The script takes the rail as it was, or RD1's or WL2's version of the opening, and puts mine there.
- **The one switch for the hop:** `WAY_OUT.gap.hop` in `src/worlds/first-words-way-out.ts`, `true` until JG1's leap is in (`?hop=0|1` to try). With it
  off, letters that reach are ground from the sill to the far side, hold until he is over, and he walks or leaps them. Only in the split wiring.
- **He arrives once:** everything that called `crossed()` and `onCrossed` now goes through `gapWay.arrive()`, and so does landing on the far side by a leap.
- **The dark goes from rail to rail** (z -6.3 to -4.6, as JG1's `LEAP_HOLDS`), solid on foot while it is shut, gone when it opens. See "The dark's shape" below.
- **The doorway on RD1's way:** on his own feet he goes between two solid posts. A ride meets the door's frame through one new host line in
  `ride-place.ts` (`also`), because RD1's height map was made before the door stood. If he gets on in the doorway itself the frame is left out.

**When the wind turns him back (JG1 calls `window.__vlLeapTurned(by, at)`; `way-out.ts` sets it itself, so no wire line is needed).** What did it is seen
where he is: the dark huffs smoke at him; over the gap the air comes up past him with petals and the gulls stir. Once he is down, if nobody is speaking, Zip
says one line, each only once ever. Dark: "It goes up as well.", then "And sideways." Gap: "The wind said no.", then "Wider than I can jump, then." Past any
other edge nothing is said. New voice lines, in `VOICE_LINES`; no clips yet.

**The dark's shape, 24 December (TN1 and JG1).** Two things now, one smoke:
- Under the gate (`WAY_OUT.dark.gate`) it is drawn to the clear way, x -1.6 to 3.8, z -5.2 to -3.45: sides and back end inside or level with the stone (walls to z
  -5.3), and the top stays under the roof (`dark.roof`, a line laid under TN1's table of roof tops). The play's block still stops him; a strip of .75 m in the
  west, open to his feet since the way is wider than the block, is shut too (`wings.sill`).
- Beside the gate (`dark.wings`) the curtain stands 7.5 m high, x -16 to -1.9 and 3.9 to 18, z -6.3 to -4.6, as JG1's hold. Past the rails it frays below.
  Where the gate's roof covers it (x -2.3 to 10.1) it stays under the roof.
- **They pull against each other there, and I chose:** over the beds the curtain is meant to be seen beside the gate, and stands up to 1 m further back than the
  walls. Over the roof itself none is drawn, though JG1's hold goes on above it: there the roof is what one sees.
- Open (JG1): somebody off a flying mount above 7.5 m is turned back where no smoke is drawn; the huff and the line still come.
- Shots for the joined run: TN1's 8, 9, 10, 11 and 14 cover the gate; one more from HP1's spot A toward x 0, dark shut (is it a curtain or a grey wall?).

Open between workers:

- **RD1:** take the line `also?:` in `RideHost` and its call in `room`; drop the three rail lines.
- **WL2:** drop the rail lines; `?pf3=door` is mine, so yours needs another name.
- **JG1 and RD1 (by reading):** the leap knows walk regions, not `setExtraFloor`. My way lays regions under RD1's bridge when the hop is off; with the hop
  on, a leap at the end of the bridge may find no ground.
- **JG1 (by reading):** the leap sets him back where he last had ground. If that was a letter that has gone since, he falls again. "Letters that hold only
  while he keeps moving" waits until it sets him back on lasting ground.
Test starts in the copy: `?pf3=dark|door|gap&met=star,egg` (what comes before is done, the bell counts as used on the shell).

## How it plays

- **A known idea is answered by half.** What opened an earlier place does something at the next one and does not open it
  (the section below). A joined pair is new. Insisting brings the world's help sooner.
- **Dark:** takes the thing, goes quiet, rolls it out again beside him; letters go in and come back in their order. Smoke draws back from light.
- **Door:** the thing knocks; the door knocks once more than it did. Light shows the gaps over and under the leaf.
- **Gap:** light things come back up on the air, heavy ones fall with a late small sound, a light sinks and shows the depth, a living one looks and
  backs away, a bell is answered from the far side.
- **Help** at about 10, 25 and 60 s of standing there (the clock stops while something is happening or somebody speaks).

## Each place wants a fresh idea (first in the work since the lock-in board, line 9)

What is remembered is the **thought**, not only the word: `WAY_OUT.thought` maps each way through (the play's `how`) to sound, light, many, wings,
small, reach or carry. The shell is opened by sound, so a bell (or a chime, or any ringing thing) opens neither the dark nor the door: the dark
stands open to the eye while it rings and closes; the latch hums along and settles. No place gives in to insisting. From the second go the
world's help comes sooner (`goes` in `way-out.ts`).

| Place | Its thought | Words he can have by then |
|---|---|---|
| dark | what gives light | star (the bud, or the second bud by the gardener), lamp (lent at 60 s) |
| door | size and slyness: over it or under it | bird (the perch), kite (Mira's page), tiny (its seed, or lent) |
| gap | reach and strength | long + kite, boat, many birds, a bridge; letters of any word of five or more |

A pair joined by JN1 is always a thought of its own.
**Still open:** at the gap any five letters he lacks make the crossing, and the hop plays itself (the critic's point about price). The critic's
answer, letters that hold only while he keeps moving, is his own walk over them, so it waits for JG1's rows and `play-problems.ts`.

## For other workers

- **SY1, `spot`:** its last line returns a point inside whatever shuts the way before him (BP1-D2). The line in `pb1-wire.py` tries six places beside him first.
- **WL1/WL2, the rail:** PB1 lands it; opened in my copy at x 1.2 to 3.8 in three places together: `facade.ts` (solid and balustrade), `first-words-court-kit.ts` (rail).
- **WL2, the door:** I need the group name `warden-door`, `userData.leaf`, and the leaf's front at +z. The dent and the two strips of light are my own objects, hung on the leaf.
- **RD1, `tools/wholerun.mjs`:** at the dark "bell" no longer opens. The line: walk to the star's bud `[-3.6, 2.2]`, back to `[1.7, -2.6]`, say `star`. "bird" at the door and "bridge" at the gap stay. The crossing goes by the middle of the doorway `[2.5, -10.95]` first.
- **ZP1:** Zip could look at: the mouth of the dark while it has a thing (1 s); the door when it knocks back; over the edge as something falls (4 s).
- **CT1:** three passers-by lend a word while busy with something of their own: near the dark `[3.9, -1.6]`, near the door and the gap `[4.7, -8.9]`.
- **Lines for the core:** `'pageLifts'` with `{ at }` is told where `tickWayPages` sets a page's state to `gone`. `src/level.ts` is not in the checkout yet: the name goes there with the split.

## What a jump and a glide would do (for JG1; my view until its rows come)

| Place | Jump | Glide | How it holds by its own means |
|---|---|---|---|
| dark | nothing: the roof is dark too | nothing | the smoke breathes him back out, as it does things |
| door | a jump beside it shows light over the leaf: a clue, not a way | needs height he has not got | the lintel is at 2.55 m, the leaf at 2.25 m: a thing fits, he does not |
| gap | falls short by more than 2 m; the air sets him back on the edge, ruffled | with a kite or a leaf over him it should count as his own idea and solve it | the wind comes up it; a glide alone reaches the old bridge's far planks at best |
