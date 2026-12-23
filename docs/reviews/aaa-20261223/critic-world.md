# Critic: World, the place and its life

23 December 2026. Judged from 15 stills and sheets, the briefs, the worker notes and the gap list. No game was run. Almost all pictures come from workers' own build copies. Short paths: Q = E:/Projects/VibeLearn/experiments/bellweather-arcade/quality, D = E:/Projects/VibeLearn/docs.

## Score: 4.5 out of 10

**In one line:** One beautiful court under a great wall of water, and behind it a thin path to a half-dressed pool, an old stone tower and an empty isle.

## Why

- The first view is strong. The red tree, the court and the wall of water going overhead are a real place with its own face (Q/ct1/quiet-morning-1920x1080.jpg, Q/ha1/still-2-rivers-49.00.jpg).
- It does not hold once he leaves the court. The pool is a flat disc with plain brown and orange boxes beside it. The seal, the Warden's own door, stands next to a stone tower with red roof tiles and a plank door (Q/sb3/pool-1920.jpg, Q/cm2/r2-way-1920-b-658883c60b16.jpg).
- The place is small and closed. The court is about 18 by 22 metres, so he crosses it in about seven seconds. After it, the ground is one straight line of narrow bridges with nothing beside it for a curious player (D/briefs/task-JG1.md; D/reviews/WHOLE-LEVEL-GAPS-20261223.md, line 926).
- The best idea in the world, riding the wall of water, is not in the level. The player looks at it for the whole game and never touches it (evidence.md, scene 8).
- The rule that makes this world its own, that people speak things into being, is hardly seen in play. The townspeople stand, talk and gesture (gap list, line 1009).
- Beside Painting 34 the far city falls apart. The painting has one inhabited shore climbing into the sky. The game has separate objects at different scales and a far shore that reads as pale tiles (Q/wl1/wide-against-painting-34.jpg).
- The last place is a path, an arch and hedges with nobody there (Q/gt1/sheet-g6-1920.jpg, 22 December, the old arch).
- Much of the mending is briefed or modelled. The score is for what a player meets today.

## Locked: leave these alone

1. **The wall of water over the court**, as the landmark and first sight. Q/ct1/quiet-morning-1920x1080.jpg; Q/ha1/still-2-rivers-49.00.jpg. (The view from the court, not the close water of the ride.)
2. **The great red tree and the court's basic arrangement:** tree on the left, gate in the middle, water on the right. It reads at phone size. Q/cm2/r2-hand-making-844-b-658883c60b16.jpg.
3. **The court as a peopled square**, with groups who face each other at different distances. Their number and grouping work; what they do does not yet (world-4). Q/ct1/quiet-morning-1920x1080.jpg.

## Gaps, heaviest first

### world-1. Past the court, the world is not finished
- **Player sees:** After the door, a flat blue pool with plain boxes beside it, then a big blank disc next to a storybook stone tower. This is where the player stands still longest.
- **Evidence:** Q/sb3/pool-1920.jpg; Q/cm2/r2-way-1920-b-658883c60b16.jpg (frames 145 to 273 s); Q/as3/pool-in-place.jpg (new models, Blender only).
- **Why it separates:** A top game keeps its quality in every place it asks the player to stop. Here the drop is seen within a minute of leaving the court.
- **Size:** M. **Owner:** IN1 for the pool's life and the lodge, WL2 for the door. Nobody has the ground, water, planting and edges of the two islands.
- **Locked looks like:** One 1920x1080 still from the pool toward the seal, with no box, tower or oak door, that could hang beside a still of the court.
- **Proposal:** A package for the two islands as a place. First part: `src/city/quiet-isles.ts` and a data file: shaped banks, reeds and roots, water with depth and reflections, folded stone as in the court, and a view that opens on the wall of water. Find and remove the boxes (PL1-D5). IN1's heron, boat, fisher and lodge then stand in it.

### world-2. There is nowhere to go and nothing to find
- **Player sees:** A city that floats in the sky, and one small square of it to walk in. Every edge is an invisible wall, and the road out has no side turning.
- **Evidence:** D/reviews/WHOLE-LEVEL-GAPS-20261223.md lines 926 to 934; D/briefs/task-JG1.md ("Every edge is an invisible wall"); Q/wl1/wide-against-painting-34.jpg (the court from above).
- **Why it separates:** A top game shows you a place, lets you wonder about it, and lets you get there. Curiosity is paid.
- **Size:** L. **Owner:** nobody for the places. JG1 has the jump and glide; IN1 has one or two small finds.
- **Locked looks like:** A recording in which a player leaves the road by choice, reaches a spot seen earlier from the court, finds something there, and comes back, with no cut.
- **Proposal:** "Three places off the road." First part, in new files (`src/city/side-places.ts` and data): one place above the court, up in the great tree or on the gate's roof, reached by what he makes or by a climb, with a wide view and one living thing or person worth the trip. Then a ledge under the rail by the falling water, and a small isle off the way. Agree reach and landing with JG1 and RD1.

### world-3. The great wonder is only scenery
- **Player sees:** A wave as high as the sky, all level long, and no way to touch it. After the seal the picture goes white and he is at the Gate.
- **Evidence:** Q/lw1/beside-painting-35.jpg; Q/lw1/r2-kite-turn-and-rest-844x390.jpg; Q/gt1/sheet-g6-1920.jpg (white cut at 155 s); TASK-LW1-NOTES.md, end of "Evidence".
- **Why it separates:** A top game pays off its biggest promise with its biggest moment. This level has the promise and, behind a switch, a ride that already works; the player gets neither.
- **Size:** M. **Owner:** LW1 (the ride) and RD1 (putting it into the story). The crest's look has no clear owner.
- **Locked looks like:** One uncut recording from the seal opening, through a word said, up the wall, to rest and on to the Gate, with a frame at the crest that stands beside Painting 35.
- **Proposal:** Put RD1's wall wiring ahead of its other parts, right after the split. Beside it, a new crest worker on `src/city/wall-ride-crest.ts` only: a lip that curls over a hollow, deep green in the shade, fine spray instead of flat ovals, the town's warm lights in the water.

### world-4. Nobody is seen speaking the world into being
- **Player sees:** A handsome crowd in robes who chat and gesture. Without the captions it could be any fantasy town. Only Zip makes things.
- **Evidence:** Q/ct1/quiet-morning-1920x1080.jpg; Q/ct1/after-the-loss-844x390.jpg; Q/cm2/making-1920-still.jpg; gap list lines 1009, 1069 and 1089.
- **Why it separates:** A top game's world has one strange rule and shows it everywhere, in small things, without telling. Here the best idea is on the page and not in the street. It also weakens the loss: the player never saw what the Warden takes.
- **Size:** M. **Owner:** nobody as a whole. FM1 has one moment in the film, CT1 the people's answers, WL2 leaves and lights that stir at talk.
- **Locked looks like:** A silent ten-second recording of the court, Zip standing still, in which a stranger can see that two different people said something and it came to be.
- **Proposal:** "The town makes." First part: `src/city/town-makers.ts` and data: four short acts on bodies already there, using the game's own making effect. A loaf said into two hands, a bench that rises for someone old, petals said back on to a branch, two children outdoing each other with small creatures. They stop when the Warden comes, and one starts again when his voice returns. Join with CT1's chooser.

### world-5. The city beyond the rail is a collection, not a city
- **Player sees:** Purple bowls, a glittering tower, a ringed planet, grey rocks and red sails, each from a different picture. The far shore looks like pale tiles, not like land where people live.
- **Evidence:** Q/wl1/wide-against-painting-34.jpg; Q/wk1/01-elephant-1920.jpg; Q/cm2/making-1920-still.jpg; gap list line 1119 (one isle model 15 times, one hall 6 times).
- **Why it separates:** A top game's far view has order: one great thing, a few lesser ones, and signs of life that give the size. Wonder needs scale, and scale needs small things that belong.
- **Size:** L. **Owner:** nobody. WL1 mends faults in it; WL2 has the walkers on the halls and one craft or kite.
- **Locked looks like:** The same wide still beside Painting 34, in which a stranger points to the same main thing in both and can see where people live on the far shore.
- **Proposal:** "The far city." First part, no new models: a list of everything seen from four standing points (court, rail, pool, seal), then hide or move what fights the wall of water; start with the glittering tower, the planet and the bare rocks. Then rebuild the far shore as terraces with trees, roofs, lights and falling water in `src/city/far-shore.ts`, and two new isle shapes with somebody living on them.

### world-6. The world stands still when the player does
- **Player sees:** Birdsong and no bird nearby. The same morning light from the first word to the Gate, even after the worst thing has happened.
- **Evidence:** Q/ct1/after-the-loss-844x390.jpg (the court nearly as sunny as before); Q/ts4/r2-beyond-1920.jpg; gap list lines 999, 1059 and 1079.
- **Why it separates:** A top game's place has its own business. Creatures notice you, light passes, and the world feels what happens in it.
- **Size:** M. **Owner:** WL2.
- **Locked looks like:** Three stills from one spot in the court (morning, after the loss, after his voice returns) that nobody could put in the wrong order, and a recording of birds scattering as he runs up.
- **Proposal:** Move two parts of WL2 to the front: the swifts (`src/city/swifts.ts`) and the light through the level. The swifts leave before the Warden is seen and come back with the voice. The light goes from gold morning, through drained and pale, to a deep late gold at the Gate. The rest of WL2's list can follow.

### world-7. The level ends in a place where nobody lives
- **Player sees:** A stone path, hedges and an empty arch. A voice asks a question and there is nobody to have asked it.
- **Evidence:** Q/gt1/sheet-g6-1920.jpg (22 December, the old arch); Q/as2/f3-last-picture-1920x1080.jpg (the new Gate, Blender only); D/briefs/task-GT2.md part 4.
- **Why it separates:** A top game's last place is the one people remember. It should feel like an arrival, with a view, somebody there, and a sight of how far you came.
- **Size:** M. **Owner:** GT2 for the face and arch. The isle itself is only a proposal there.
- **Locked looks like:** The last picture in the running game: the painted face awake over Zip, people in the orchard behind, and the court and the wall of water in the distance.
- **Proposal:** Beside GT2's face, a package for the isle in `src/city/gate-isle.ts` and data: a slope up to the Gate, an orchard being tended, water falling off the edge, and a turn in the path that shows the court he came from. The player walks this part, instead of being cut to the arch.

## What I could not judge

- **Whether the place feels alive in motion.** Settle: one minute in the court, player still, true speed, with sound, 1920x1080.
- **Whether the walk from court to Gate feels long, short or empty.** Settle: one uncut whole run of today's build at true speed with sound.
- **Whether anyone wants to look around.** Settle: one fresh player, no hints, with a map of where they walked and looked.
- **The new door, lodge, heron and Gate face in the game's light.** Settle: one look run with all of them placed.
- **The town (CT1) and Mira (MI1) together.** Settle: one morning run with both wired.
- **The far shore's edge after WL1's last change.** Its note says the edge now thins into the sky; I did not see that confirmed. Settle: one still from the ride and one from the court on the present build.

## Pictures opened (15 of 16)

Q/wl1/wide-against-painting-34.jpg; Q/cm2/r2-way-1920-b-658883c60b16.jpg; Q/gt1/sheet-g6-1920.jpg; Q/wk1/01-elephant-1920.jpg; Q/sb3/pool-1920.jpg; Q/ts4/r2-beyond-1920.jpg; Q/lw1/beside-painting-35.jpg; Q/ct1/quiet-morning-1920x1080.jpg; Q/cm2/r2-hand-making-844-b-658883c60b16.jpg; Q/ha1/still-2-rivers-49.00.jpg; Q/cm2/making-1920-still.jpg; Q/as3/pool-in-place.jpg; Q/lw1/r2-kite-turn-and-rest-844x390.jpg; Q/as2/f3-last-picture-1920x1080.jpg; Q/ct1/after-the-loss-844x390.jpg
