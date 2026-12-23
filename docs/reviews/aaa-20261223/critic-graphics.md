# Critic: Graphics, the picture itself

23 December 2026. Read only. 15 pictures opened (budget 16). Nothing was run. Q = E:/Projects/VibeLearn/experiments/bellweather-arcade/quality, SRC = E:/Projects/VibeLearn/experiments/bellweather-arcade/src.

## Score: 5.5 out of 10

**In one line:** The big views and the film's best shots look like a real game, but the ground, the light on people and the second half of the level look like a good student project.

**Why**
- The court with the red tree, red roofs and the wall of water is a strong, original picture (Q/wl1/wide-against-painting-34.jpg).
- The rivers of stars (Q/ha1/still-2-rivers-49.00.jpg) and Mira's close shots (Q/mf2/round2-scene-1920.jpg) could go in a trailer.
- Beside Painting 34 the game has no order of light and dark. Red, orange, pink, violet and turquoise all shout at once, so the eye has nowhere to land.
- People and Zip do not stand in the light. The code stops Zip casting a real shadow (SRC/main.ts:1194) and stops him and the townspeople receiving any.
- The near ground is large plain slabs (Q/wk1/01-elephant-1920.jpg). Painting 37 fills the same space with broken sunlight.
- After the door the level drops: plain boxes, a toy tower, a blank white disc, bare pink rock (Q/cm2/r2-way-1920-b-658883c60b16.jpg).
- The ending is an old stone arch on a busy, empty isle (Q/gt1/big-g6.jpg, 22 Dec, old arch and old body).
- Paused at random, about one frame in four would pass for a top painted game. That is my estimate from these sheets, not a count.

## Already close to the bar: leave alone
- The main shapes of the court: red tree, blade roofs, wall of water. Q/wl1/wide-against-painting-34.jpg
- The rivers of stars and dusk light in the film. Q/ha1/still-2-rivers-49.00.jpg
- Mira's face and costume in close shots, with the soft background. Q/mf2/round2-scene-1920.jpg
- Zip v5's face and chest up close. Q/zm1/11-pair-v4-left-v5-right.jpg
- The dark in the way: one quiet value, one lit opening. Q/ts4/r2-beyond-1920.jpg

## The gaps, heaviest first

### graphics-1. People and Zip are not in the light
- Player sees: figures that look placed on top of the picture. Zip has a soft round spot under him, not a shadow. Nobody darkens when they step into shade.
- Evidence: Q/wk1/01-elephant-1920.jpg; Q/cm2/making-1920-still.jpg; SRC/main.ts:962-966 and 1192-1194; SRC/people/real-people.ts:228; SRC/zip/zip-v3.ts:304; SRC/painted-life.ts:155-156.
- Why it separates: in a top game light joins the hero to the place at every step.
- Size M. Owner: nobody (TQ1 holds painted.ts and quality.ts).
- Closed when: Zip walks from sun into the tree's shade. His long shadow walks with him and the shade line crosses his body.
- Proposal: new file src/kit/live-shadow.ts. A small second shadow map drawn every frame for Zip, nearby people and made things, laid over the kept world shadow. First part: Zip alone, casting on the court floor, High only. Second: figures read the world's shadow. Time it with the game alone on the card.

### graphics-2. No plan of light and colour: everything shouts
- Player sees: red, orange, pink, violet and turquoise at full strength together. Zip is hard to find in the wide view, and it is the same morning from the first word to the Gate.
- Evidence: Q/wl1/wide-against-painting-34.jpg; Q/cm2/r2-hand-making-844-b-658883c60b16.jpg; Q/gt1/big-g6.jpg; SRC/worlds/first-words-moods.ts:65-70; SRC/painted.ts:257-277.
- Why it separates: a top painted game decides what is dark, what is light and where the one bright spot is, for every scene.
- Size L. Owner: nobody for the whole pass. WL2 part 5 covers only light that moves through the day.
- Closed when: six stills, one per scene, shrunk to thumbnails in grey, each show three clear values with Zip or the goal as the strongest contrast.
- Proposal: a data file src/worlds/first-words-light-plan.ts with a light, haze, grade and strength of far colour for each scene, blended by place and story moment. First part: the court at hand-over and the pool, before and after beside Painting 34. Agree the join with WL2.

### graphics-3. From the door to the seal the picture is made of stand-ins
- Player sees: an oak door frame, brown and orange boxes, a toy tower with a red cone roof, a plain white disc, and bare pink rock.
- Evidence: Q/cm2/r2-way-1920-b-658883c60b16.jpg; Q/cm2/door-1920-t149.jpg; Q/pl1/after2-03-the-ride-and-the-gate-844x390.jpg.
- Why it separates: a top game holds one level of finish all the way. Here the second half looks like another, cheaper game.
- Size L. Owner: IN1 (pool life, lodge) and WL2 (door). Nobody for the rock, the disc's surface and the planting.
- Closed when: a still from the pool toward the seal has no plain box, no toy tower and no bare rock in the front third.
- Proposal: place the finished AS2 and AS3 models first (IN1, WL2). Then a new package, src/city/pool-dress.ts: carved, worn, wet stone, planting, a pool that reflects the wall and town, and a seal with a real surface.

### graphics-4. The ground is flat and bare
- Player sees: big smooth slabs over the bottom third of the screen, with thin broken dark lines on the paving.
- Evidence: Q/wk1/01-elephant-1920.jpg; Q/ha1/f3-v5-844-strike.jpg (dashes still there at 18:28); authoring/concepts/out/37-play-height-chatgpt-20261218.jpg; SRC/painted.ts:110-125 (dappled light only inside the court); SRC/painted.ts:316-317 (the frame's paint filter does nothing within about 5 m at 1080 lines).
- Why it separates: the ground is on screen all the time. Top games make it a painted surface with broken light, wear and wet places.
- Size M. Owner: nobody for the surface; WL1 has the dashes.
- Closed when: a play-height still of the court with nobody in it still looks like a painting, with no dark dashes at 844x390.
- Proposal: src/city/ground-paint.ts: painted stone with worn edges, one bold sweep of colour leading the eye, wet patches that mirror the sky, fallen leaves, and leaf shade that also covers the way, pool and Gate. First part: the ten metres in front of the hand-over.

### graphics-5. The far world falls apart: hill, sky and clouds
- Player sees: the hill above the water looks like a patchwork of tiles, the sky is a smooth blend, and the clouds are piles of round balls.
- Evidence: Q/wk1/01-elephant-1920.jpg; Q/cm2/door-1920-t149.jpg; Q/lw1/still-crest-and-shore-1920x1080.jpg; Q/cm2/making-1920-still.jpg.
- Why it separates: awe comes from believing the distance. Painting 34 melts the far shore into cool blue air with lit terraces and reflections.
- Size M. Owner: nobody (WL1 softened the hill's cut edge; the hill's surface, sky and clouds have no owner).
- Closed when: in one wide still the far shore reads as terraces, trees and lights fading into blue air, with no tile pattern.
- Proposal: src/city/far-shore.ts: a painted far shore in three depth layers with its lights running down the water, then brushed clouds in the sky. First part: the hill as seen from the hand-over.

### graphics-6. The painted finish is not one hand
- Player sees: smooth ball trees beside ragged cut-out leaves, plain plastic-looking plants, and clothes with sharp, shattered patches of paint.
- Evidence: Q/cm2/making-1920-still.jpg; Q/cm2/door-1920-t149.jpg; Q/gt1/big-g6.jpg; Q/wk1/01-elephant-1920.jpg.
- Why it separates: a top painted game looks as if one team painted everything. Here at least four styles share a frame.
- Size L. Owner: nobody (AS1 has the made things, AS4 the people's lighter copies).
- Closed when: a still with a person, a near plant, a far tree and a wall shows the same size and softness of brush mark on all four.
- Proposal: one foliage kit first, src/kit/painted-foliage.ts: leaf clumps with soft painted masses and lit edges, replacing ball trees, big-leaf planters and noisy flower beds. Then calm the townspeople's cloth textures, one person as the sample.

### graphics-7. The last picture is not the best picture
- Player sees: an old stone arch between two flag poles, noisy flower beds, a nobody isle, and the game's name laid over it.
- Evidence: Q/gt1/big-g6.jpg (22 Dec; old arch, old body).
- Why it separates: a top game saves its strongest frame for the end.
- Size M. Owner: GT2 for the face, arch and last picture. Nobody for the isle's look and its own light.
- Closed when: the last frame, with the name on it, could be the game's poster.
- Proposal: with GT2, give the Gate its own hour of light and a cleared, simple isle: one path, one mass of crimson, the face lit, the water behind. First part: the final shot only.

## What I could not judge
- The Medium picture, which phones get. The code gives it no contact shadow, no painted strokes and no sun rays (SRC/quality.ts:58). Settle: TQ1's stills of three moments on High and Medium.
- Popping, shimmer in leaves and crawling brush marks. Settle: one 60-second recording of a walk at true speed, 1920x1080, High.
- The game as committed now, whole. Nearly all pictures are from workers' copies. Settle: one whole look run of the newest commit at both sizes.
- The Gate's painted face, new door, lodge and heron in the game's light. Settle: the look runs GT2, WL2 and IN1 already owe.
- The cost of live shadows on the RTX. Settle: a timed A/B of the court with the game alone on the card.

## Pictures opened (15)
1. Q/wl1/wide-against-painting-34.jpg
2. Q/cm2/making-1920-still.jpg
3. Q/cm2/r2-way-1920-b-658883c60b16.jpg
4. Q/gt1/big-g6.jpg
5. Q/wk1/01-elephant-1920.jpg
6. Q/mf2/round2-scene-1920.jpg
7. Q/ha1/f3-v5-844-strike.jpg
8. Q/lw1/still-crest-and-shore-1920x1080.jpg
9. Q/cm2/r2-hand-making-844-b-658883c60b16.jpg
10. Q/zm1/11-pair-v4-left-v5-right.jpg
11. Q/ha1/still-2-rivers-49.00.jpg
12. Q/ts4/r2-beyond-1920.jpg
13. E:/Projects/VibeLearn/experiments/bellweather-arcade/authoring/concepts/out/37-play-height-chatgpt-20261218.jpg
14. Q/cm2/door-1920-t149.jpg
15. Q/pl1/after2-03-the-ride-and-the-gate-844x390.jpg
