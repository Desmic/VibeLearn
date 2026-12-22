Model: Claude Opus 5.6 (claude-opus-5-6)

# Task GT1 notes: the Gate's arrival and the ending are directed
Brief docs/briefs/task-GT1.md. 22 Dec 2026, Desmic's PC. Scratch `_scratch_review/gt1/` (builds game-<label>, node_modules a JUNCTION: never remove). Evidence `quality/gt1/`.
Tools: `tools/probes/gt1-build.sh <label> [base]`, `gt1-end.mjs <label> <size> <name> [--gate] [--word w] [--walk]` (takes the lock itself), `gt1-sheet.py`.
Defects: AV4-G01, G03, N01, N02.

## Done
- b0 = the tree before any change of mine (b-3f80db210dec, 16:43).

## Plan
- G01: he walks on into the light at the seal (white rises), the light comes up on the isle with him walking and the lens behind him, a face shot as he nears, the two of them
  as it asks, his near shot (CS2's) for the answer. Player held meanwhile.
- G03: answer held, short dip, lab with a nearer lens (no paper under the lines), then back to him beyond the Gate, held, with the game's name; no black.

## Seen before (b0; quality/gt1/sheet-b0-844.jpg, sheet-b0-1920.jpg: a still every .5 s; seal open to the last frame)
- 844: opening wide 6 s; his face over the lake 19.5 s (the drift, nothing said); white .5 s; the Gate from a fixed lens 16 s with Zip NOT in the picture at all; the question's
  bubble in the bottom right corner, nobody by it; near shot 3 s; the same empty wide 5.5 s; dark; lab 12.8 s, monitor a fifth of the frame, a paper under Gus's line; black for good.

## Code (g1, g2)
- `src/first-run.ts` (gateNow, toGate, tickStroll, lastPicture; "(task GT1)"), `src/worlds/first-words-run.ts` `gate`, `src/worlds/first-words-film.ts` LAB_END timing and first lens.
- N01: `src/city/court-paint.ts` leafCards: the great tree's cards and bodies had no clearing round the lens (clearSight). N02: `src/story.ts` the bells of the frame thin out from 2.8 m (was 1.5).
  Neither file is in the brief's list; no other brief of today names them.

## PAUSED 22 Dec about 18:00 for the Windows restart. State of the work
- **Nothing I changed has been seen running yet.** Every run of the new code (g1, g2, g3) waited for the game lock and never started; I stopped them. No lock, slot, browser or process of mine is left.
- `npx tsc --noEmit` clean. No half-made edit. Copies of three of the files before my edits: `_scratch_review/gt1/{first-run,first-words-run,first-words-film,court-paint}.ts` (`story.ts` was not copied: my one change is the `near: [.9, 2.8]` marked GT1).
- Code done, unseen: G01 (crossing, walk up the path, shots behind / face / two, near shot of the answer, wide), G03 (black shortened, lab timing, last picture with the name held),
  N01 (`court-paint.ts`), N02's bells (`story.ts`). LAB_END's push now also ends at p [.04,1.22,-.2], l [0,1.06,-1.3] (was [.04,1.24,-.5], [0,1.2,-1.3]): at 1920 the ring's foot and its words came down over both lines (sheet-b0-1920.jpg, t 179 to 181).
- N02's other half (the lens snapping down in a spoken line) is not started: cause not found.
- Builds: b0 = before (b-3f80db210dec); g3 = newest (b-c6095f7a3229, `_scratch_review/gt1/game-g3`), made from the shared working tree, so it holds the other workers' edits of 17:39 too.
- Numbers so far (game seconds, b0, the two sizes alike): opening wide 6 to 7; face over the lake 19 to 20; white .5 to 1; Gate wide with nobody 16; near shot 3; same wide 5; lab about 12; then black for good. No frame times taken.
  (Until 17:52 thirteen stuck installer processes were using about half this machine's processor, since 16 Dec: the b0 runs were made beside them.)
- **Next step, exactly** (re-queue; the first was the only one queued): rebuild if the tree moved (`bash tools/probes/gt1-build.sh g4`), then
  1. `VL_LOOK=1 node tools/probes/gt1-end.mjs g3 844x390 g3gate --gate --gap .4`, sheet with `python tools/probes/gt1-sheet.py quality/gt1/g3gate-844 quality/gt1/sheet-g3gate-844.jpg 6 316`; look; fix.
  2. the same from the seal (no `--gate`) at 844x390 and 1920x1080; then `--walk` for N01 and N02 against b0.
- To check in 1: his legs and feet on the walk; the Gate's bubble by the Gate; the move from the near shot to the wide; the lab's lines clear of paper and ring; what shows through the arch in the last picture and whether the name reads; length of each black.

## Resumed 18:12. Seen running (g3 to g6)
Shots now (game seconds; the same at both sizes to .5 s):
| shot | seconds | what |
| --- | --- | --- |
| seal opening, wide (PS1) | 7 | unchanged |
| his face over the lake (CS2's drift) | 19 | unchanged: the longest hold left in the ending; `aloud.silent` 26 in first-words-run.ts sets it |
| the crossing | 2.5 | the lens swings from his face to behind him as he walks into the light; white rises on it |
| full white | .5 to 1 | |
| behind him on the Gate's path | 2.8 out of the white | he walks, the Gate grows ahead |
| his face, walking | 3 | wonder, the wall of water behind |
| the two of them | 4.5 to 5 | "What are you after?" hangs on the arch |
| his answer (CS2's near shot) | 3 to 3.5 | "I'll let you know.", face readable, the Gate behind |
| pull back to the wide | 5 | he is in it, the lens drifts |
| dark | about .5 full black | |
| the lab | 9.7 | lines clear of the papers and the ring at both sizes |
| dark | about .5 | |
| last picture | held | he has gone through and stands in the arch; "Bellweather / The First Words" from 4.2 s, over a dusk shade, then it stays |
- Mended on the way: the Gate thinned out to glass in shots 'two' and 'last' (the fader took it for a thing in the way): it is now marked `shotSubject` when he arrives. The name was white on cream stone: a shade behind it.
- **G02**: cause traced. `story.ts` gave Zip the old game's `skiff` clearness (.3; not .25, which is `meet`) for the whole new level, because beat 'run' falls through to the last case: ring modulation at 61 %, a 17-step crush, dropped syllables, hiss, 4 % faster. Even clearness 1 keeps the ring (30 %) and the crush, against the line's own direction ("a real voice, no machine left in it"). Now, in the new level, Zip's clips play with no effect: `guide.ts` `plainVoice`, set in `story.ts`. The recorder's row "voice plays ... secs": .85 before.
  To listen: `public/voice/4d128a3b.mp3` against the game at the Gate (`?run=gate`, about 14 s after the start; bark channel, gain 1, fx none).
- **N01, N02** (`tools/probes/gt1-bell.mjs`, b0 against g5): on my walk the two builds look alike: my two changes do not show there, and I did not get the crimson leaves of AV4's 314 s and 321 s back. What does fill the lens in both: the orange stall awning and its dark underside when he turns west out of the arch (lens at -2.8,2,-4), and the arch's own pillar.
  **The snap down, cause:** under the arch a pillar comes between the lens and him, `camDist` falls under about 1.5 m, `camOver` (main.ts 626) lifts the lens .95 m at 4 per second while the aim stays on him, so the pitch goes from -1 to -34 degrees (the clamp `FOLLOW_VIEW.downMax`) in .35 s (sheet-bell-*-844.jpg, stills 30 and 31).
  Proposal, not made (main.ts is not mine, the camera is shared): ease the look down at no more than about 40 degrees a second in that clamp, and hold `downMax` at .3 while a line is on screen; and let the awning (stall cloth) thin by the lens with `clearSight(..., 'dither')`.

## Sounds wanted (what and when), for the owner of the sound files
- The crossing: air rising under the white (2 s), his steps on sand, then on stone as the light comes down. The Gate's "What are you after?" is silent: the recorder says "no clip" (key f7a8d6d9 in b0, 052efc15 in g6; no file for either). It needs its clip, or a low stone breath if things that only run on words have no voice (THE-STORY).
- The lab lines are unvoiced (Gus, Pim). The last picture: the world comes back over 2.5 s; one held close chord as the name comes in (4.2 s after the lab's end), nothing after it.
## Open
- What a press does once the name is held: nothing yet (the level's close has no next step to go to).
- In the crossing he wades to the knee in the dune by the seal (walkable ground is flat there, the sand is not): the lens is framed above it; the sand's height is PS1's.

## Final (g6, b-a3f3c8193e25; from the seal at both sizes; sheet-g6-844.jpg, sheet-g6-1920.jpg, big-g6.jpg)
- `npx tsc --noEmit` clean. The answer's clip now plays .88 s (was .85: the robot path's 4 % is gone) at both sizes. Nobody has listened to it.
- N01's and N02's edits (`court-paint.ts` clearSight on the crown; `story.ts` bells thin from 2.8 m) harm nothing seen (sheet-turn-both.jpg, sheet-bell-*), and are not shown to mend anything: AV4's moments were not found again.
