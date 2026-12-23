# Check of the critic: Graphics, the picture itself

23 December 2026. Read only. 8 pictures opened (budget 8). Nothing was run.
Q = experiments/bellweather-arcade/quality, SRC = experiments/bellweather-arcade/src.

## Score: 5.5, the same as the critic
The newest court sheet I opened (Q/ct1/talker-morning-1920x1080.jpg, 17:34) is a little stronger than the critic's older stills: Zip v5 reads well and the wall of water is good. The pool, the seal and the Gate still pull it down. No picture of the whole committed game exists, so this is a score of workers' copies.

## Verdicts

**graphics-1, people and Zip are not in the light: STANDS. Owner: nobody.**
- True: Zip casts no real shadow (SRC/main.ts:1194). He and the townspeople do not read the kept shadow map (SRC/zip/zip-v3.ts:304, SRC/people/real-people.ts:228).
- Too strong: "nobody darkens in shade". A painted leaf-shade formula (SRC/painted.ts:110-125, put in at 175) runs on every lit material inside the court, figures included. By reading, they do darken under the two tree crowns there. They do not darken in the shade of the gate, the walls or anything past the court.
- Too strong: "the town casts nothing". Standing people have a shadow drawn once where they stood (TASK-MF2-NOTES.md:56). Walkers have a soft spot (SRC/painted-life.ts:155-157).
- The order of work should turn round. The kept shadow map already exists, so letting figures read it looks like the smaller step. Watch for standing people being darkened by their own old shadow. The live shadow for Zip comes second. This is from reading only.

**graphics-2, no plan of light and colour: STANDS. Owner: nobody (WL2 part 5 has only the moving daylight, and it waits for WL1 and SP1).**
- The cause is named wrongly. Painting 34 uses the same loud red, orange and turquoise (Q/wl1/wide-against-painting-34.jpg). What it has and the game lacks is a large dark foreground and a quiet cool distance.
- The project's own look sheet already asks for this: docs/skills/bellweather-look.md:86-87, one focal point, three value groups, "Morning: dark foreground, light distance". So this is a plan not followed, not a missing idea.
- Turning the colours down would be the wrong mend.
- One morning for the whole level is confirmed: SRC/worlds/first-words-moods.ts:65-67. After the loss the court is as sunny as before (Q/cm2/r2-way-1920-b-658883c60b16.jpg, first three rows).

**graphics-3, stand-ins from the door to the seal: IN WORK, not enough. Owner: IN1 (pool, lodge), WL2 (door); nobody for the rest.**
- The newest sheet (18:44) shows it all: oak door, boxes, toy tower, blank disc, bare rock.
- Door: docs/briefs/task-WL2.md:30. Heron, boat, fisher, lodge: docs/briefs/task-IN1.md:28-30.
- The boxes have no known cause. IN1's brief says so (lines 82-84), and in SRC/city/inward-place.ts:42-80 the frog, lily, boat, heron and fisher are not built from big boxes. New models may leave the boxes standing. Trace them first.
- The seal's blank face and the bare rock are in neither plan I read.

**graphics-4, the ground: STANDS, narrower. Owner: nobody for the surface; WL1 has the dark dashes.**
- "Flat and bare" is too strong for the court. It has painted stone tones and broken shade (Q/wk1/01-elephant-1920.jpg, Q/ct1/talker-morning-1920x1080.jpg).
- Still true: big plain slabs near the lens, little wear, thin dark dashes. The brown paving also shows fine straight lines (Q/cm2/making-1920-still.jpg).
- The dashes are not mended at 844x390 (_scratch_review/wl1/report-round3.txt).
- The bare ground past the door is worse than the court's. Start there as well as at the hand-over.

**graphics-5, the far world: STANDS. Owner: nobody.**
- The critic's hill picture is from 09:21. WL1 has since written a fade for the hill's top edge (SRC/kit/lake-wall.ts:148). In the 17:34 sheet the top is soft, but the hill is still a patchwork.
- The ball clouds show in both full stills I opened (09:21 and 10:32). I did not see a newer close view of them.
- The hill comes first: it stands behind the court in many frames.

**graphics-6, the finish is not one hand: STANDS. Owner: nobody.**
- Confirmed in Q/cm2/making-1920-still.jpg: smooth jar-like plants, ragged red leaves, plain reeds and glassy cloth in one frame.
- AS4 does not close it: its notes say the full models' paint is as before (TASK-AS4-NOTES.md:8).
- Take cloth first or beside the plants. People stand next to Zip in nearly every court frame.
- Do not smooth away the folded, angular shapes. They belong to Painting 34. The fault is small, sharp, high-contrast patches at middle distance.

**graphics-7, the last picture: IN WORK, not enough. Owner: GT2; nobody for the isle and its light.**
- The evidence is a day old: old arch, old body (Q/gt1/big-g6.jpg).
- GT2 has the face, the arch, the framing and the name's place (docs/briefs/task-GT2.md:32-33 and 82-83). Its driver is written but not yet built or seen (TASK-GT2-NOTES.md:7-12).
- Its notes plan no light for the Gate's isle and no calmer planting. Without that, a fine face will stand in the same busy picture.
- In AS2's proposal the name lies across the face (Q/as2/f3-last-picture-1920x1080.jpg). GT2's brief already says to move it.

## Doubts about what the critic calls locked
- **The dark in the way.** In Q/ts4/r2-beyond-1920.jpg Zip is a dark shape on a dark, crowded ground, found mostly by the white ring. In the last frame only the ring can be seen. The mood is good; the picture is not finished.
- **The red tree.** From above and from the court it is one solid lump of leaves. Painting 34's tree has open branches and gaps of sky. Keep its place and colour, not its form. The critic's own gap 6 faults ball trees.
- **Zip v5.** The face I did not reopen. His pale legs still melt into sunlit paving (TASK-ZM1-NOTES.md:97, 104, 172).

## Missed
**In the talking shots Zip loses his body to glow.** In five of nine frames of Q/ct1/talker-morning-1920x1080.jpg (05 to 09) he turns pale mint or gold all over and looks half see-through. His dark blue body, which reads so well in frames 01 to 04, is gone. These are the closest shots of the hero in play. I did not trace the cause; it may be his feeling-lights, and it may be meant. The sheet is CT1's own copy, not the committed game.
Proposal: ZM1 finds the cause and keeps the glow to the seams, ring and hair tips, so the body stays solid. Compare one talk shot before and after.

## Not seen
Motion, shimmer, frame rate, the Medium picture, the committed game as a whole. I did not reopen the critic's pictures of the film, Mira, the door still, the wall ride or the strike.
