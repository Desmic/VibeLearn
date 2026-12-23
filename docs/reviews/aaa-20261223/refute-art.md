# Check of the critic: Art design, one hand behind everything

23 December 2026, evening. Read only. 8 pictures opened (budget 8). Nothing was run.
Q = experiments/bellweather-arcade/quality. SRC = experiments/bellweather-arcade/src.
Almost all pictures are workers' own copies, not the committed game.

## Score: 5, the same as the critic
The cast, the red tree, the red tower and the wall of water hold together. The gate, the way after the door and the ending do not. Two of the critic's reasons are weaker than written (the made things and the Warden's works), but the big one, the buildings, is right.

## Verdicts

**art-1, the town is not built by one architect: STANDS. Owner: nobody.**
- Seen in Q/wl1/wide-against-painting-34.jpg, and again in the newer Q/ct1/talker-morning-1920x1080.jpg (17:34): the square brown gate is in the middle of the court shots. The house, the bowl island and the columns are each from another family.
- No brief I read has it. WL1 is about faults (docs/briefs/task-WL1.md). WL2 has the door, creatures, light and hall people (docs/briefs/task-WL2.md:30-39).
- One caution: the project has two written shape rules that disagree. See "Missed". Settle that first or the new gate will be one more style.
- The gate also holds the bells, the sign, the vines and the dark way. Replace its look and keep its openings and solid parts.

**art-2, after the door the level falls into stand-ins: IN WORK, not enough. Owner: IN1 (pool, lodge), WL2 (door); nobody for the seal's ground and the view behind it.**
- True in the newest sheet, Q/cm2/r2-way-1920-b-658883c60b16.jpg (18:44): plank door at 145 s, boxes 162 to 208 s, toy tower from 208 s.
- "Nobody has the edges or planting" is out of date. IN1's new file already draws a stone rim, lily pads, reeds, a leaning tree and petals (SRC/city/pool-life.ts:221-232). It is not in the game yet and I saw no picture of it.
- That rim is a ring of plain blocks (line 223), not folded stone. IN1 should hear about the shape rule now.
- The brown boxes are very likely a loading stand-in, not design. SRC/dream/dream.ts:272 makes a plain box, colour #c99a4e, when a model has not loaded. The pool's boat and heron ask for the models "boat" and "bird" (SRC/city/inward-place.ts:61 and 66), and those became loaded files (SRC/worlds/first-words-made.ts:11-13). Not proven in a running game.
- The toy tower is code (inward-place.ts:87-109). The lodge replaces it (task-IN1.md:72).
- Left with no owner: the bare pink rock round the seal, the seal's blank face, and what stands behind it.

**art-3, the ending is framed by the most ordinary object: IN WORK, not enough. Owner: GT2; nobody for the isle's look.**
- The picture is from 22 December, with the old body and old arch (Q/gt1/big-g6.jpg). No newer one shows the new arch in the game.
- GT2 has the face, the arch, the last picture and the name's own place (docs/briefs/task-GT2.md:28-33). Its driver is written but not built or seen (TASK-GT2-NOTES.md:7-12).
- "Empty garden" is too strong. The isle has had a pass: path, beds, lamps and banners (SRC/worlds/first-words-city.ts:837-850). It is well planted, but it is ordinary and busy, and nobody lives there.
- GT2's notes plan people for the isle, not a new look for it.
- Leave out the advice to calm the eyes and books. The painted face is settled. See it in the game's light first.

**art-4, the things he says do not look like his: STANDS, much narrower. Owner: AS1 for the twelve models; nobody for the look shared with code-made things and letter animals.**
- "Nobody owns the look they share" is wrong for the models. AS1 builds all twelve with one set of tools: cut planes, paint per plane, and Zip's own small lights left on each one, "his mark on every model" (TASK-AS1-NOTES.md:10-11).
- "Stock dragon" is wrong as to where it came from. It was made for this game. It does still look like a usual fantasy dragon (Q/as1/before-after-1920.jpg, last row).
- The duck is not one of the twelve. It is an older code-made thing with no file in first-words-made.ts. It stands beside Zip in most frames of Q/ct1/talker-morning-1920x1080.jpg.
- The real fault: in those pictures I cannot see Zip's lights at play distance. So the mark exists and does not read. The letter animals and code-made things do not have it at all, as far as I found.
- The look sheet already asks for a seam of light on every made thing (docs/skills/bellweather-look.md:73). AS1's scripts do not contain the word "seam". Start there, not with a new idea.

**art-5, too many hands in the lettering: DETAIL, but for one piece. Owner: SB3, UI1, WL2, GT2.**
- Inside play the hand is already mostly one. Speech, the letter blocks, the ring, the letter animals and the pause page use the same brush face (SRC/kit/letter-blocks.ts:28, inward-ring.ts:34, letter-creature.ts:22; Q/ui1/round3-844.jpg).
- The sayings.ts fonts are the old game's teaching boards. WL2 takes the boards down (docs/briefs/task-WL2.md:34).
- The lab's computer type is meant. The critic agrees.
- The one real piece: the name is brush on the pause page and a book serif at the end, and the title has "THE FIRST WORDS" in computer type without "Bellweather". One drawn mark for the name is a small job. Give it to GT2 with the last picture.
- The name on the title is parked by Desmic. The code rain is his direction (docs/DAILY-LOG.md:273). Do not open either now.

**art-6, the Warden's works do not look like his: STANDS, smaller. Owner: nobody for the shell's look; AF1 has the figure and the closing, IN1 gets the seal after TS4.**
- One of the four examples is wrong. The soft bubble is Mira's dome, not his (SRC/first-run.ts:68-86, "she makes it herself, over the two of them"). It should not look like him.
- His rings already follow the rule: pale discs in even bands, one faint red point each (SRC/warden-figure.ts:48-55; Q/mf2/round2-scene-1920.jpg).
- The seal is a white circle with even rings. That is close to the rule too, only plain.
- The shell breaks it. The code draws uneven, moving cells with warm gold light (SRC/city/trap-place.ts:57-74). The world page asks for circle, square and straight line at equal steps, flat white, red lines (docs/WORLD-BIBLE.md:122 and 137).
- So this is a job for the shell first, then a red line on the seal. AF1 is told to make the shell "his" by his hand closing it (docs/briefs/task-AF1.md:33), not by its look.
- Care: the warm light and the gathered strands are how the player finds the way out (trap-place.ts:53-54 and 69-74). Keep that clue.

**art-7, Zip's skin says lizard: DETAIL. Owner: ZM1.**
- His body is chosen. Whether plates look like scales is taste about a settled choice.
- Most of the proposal exists. Plates leave him and settle again when he makes something, small flakes drift, and feelings repaint him (TASK-ZM1-NOTES.md:71-73 and 78). Q/zm1/11-pair-v4-left-v5-right.jpg shows the loose flakes.
- What is true: his pale thighs melt into sunlit paving. ZM1 has said so itself (lines 104, 167 and 172). It is a paint change. Do it when v5 becomes the default.

## Doubts about what the critic calls locked
- **The crimson tree.** Lock its place and colour, not its shape. In Q/wl1/wide-against-painting-34.jpg it is one solid lump. Painting 34's tree has open branches, sharp leaves and sky between them.
- **The townspeople, "clear outlines".** The good sheet is Blender and not in the game. The lighter copies and new people are not placed (evidence.md:72). In the game sheet the family holds, but the paint breaks into small sharp patches at middle distance.
- **Speech strokes.** Good and readable. In Q/mf2/round2-scene-1920.jpg the stroke is nearly the colour of Mira's dome and gets lost against it. A small thing.

## Missed

**1. The town has two shape rules, and they disagree.**
- Player sees: soft bowls and round arches beside sharp folded roofs.
- The world page says the town speaks in curves: bell-shaped feet, ribbons, oval openings (docs/WORLD-BIBLE.md:114-121). The look sheet repeats it (docs/skills/bellweather-look.md:74). Painting 34, the agreed target, is all folded points. The page about it gives another rule: "Cut a triangle with one curling side", for roof, leaf and cuff (docs/FLIGHT-SCHOOL-AND-THE-THIEF.md:51).
- A worker who follows the pages will build curves. A worker who follows the painting will build folds.
- Do this first, before any building: one page with six drawings (gateway, wall end, roof, rail, planter, lamp), all from the fold with one curling side. Mark the older shape lines as replaced by it. It is a sensibility for makers, not a fence.

**2. The plants come from several hands too, and they fill as much of the picture as the buildings.**
- Player sees: a lump of red leaves, round green hedge balls with dots, pink ball trees, smooth jar-like leaves and plain reeds.
- Evidence: Q/wl1/wide-against-painting-34.jpg (hedge balls along the edge, ball trees at left); Q/as1/before-after-1920.jpg (dark jar-like plants and reeds, top right). In the painting every plant is made of the same sharp leaf shape.
- Nobody has it in the briefs I read.
- Proposal: one leaf shape and one way of clumping it. The great tree first, then the hedges at the court's edge, then the beds. Take it after the gate.

## Order I would take
1. The one-page shape sheet. 2. The gate. 3. The pool's boxes (find the cause; it may be small). 4. IN1's and WL2's models placed, with the ground round the seal. 5. The great tree and hedges. 6. The shell in the Warden's own geometry. 7. The mark on made things that reads from play distance.

## Not seen
Movement, sound, the whole committed game, v5 in the second half, the new door, lodge, heron and Gate face in the game's light, any night scene. I did not open the critic's pictures of the townspeople in Blender, the shell at phone size, the strike or the wall ride.
