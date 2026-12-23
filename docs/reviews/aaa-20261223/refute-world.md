# Check of the critic: World, the place and its life

23 December 2026. Read only. Eight pictures opened, no game run. Q = experiments/bellweather-arcade/quality, G = experiments/bellweather-arcade.
All pictures are stills from workers' build copies. "I saw" means in a picture named here. "By the code" means read, not watched.

## Score: 4.5, the same as the critic

The first view earns more and the rest of the way earns less. The strongest pictures of the court with its people (Q/ct1) are of work that is not wired into the game, so they should not lift the score. The ugliest thing at the pool looks like one loading fault, so it should not sink it either.

## Verdicts

| Gap | Verdict | Owner |
|---|---|---|
| world-1 past the court | stands, but half of it is in work | IN1 and WL2 for the things; nobody for ground, water, planting |
| world-2 nowhere to go | stands, make it smaller | nobody for the places (JG1, RD1, IN1 touch it) |
| world-3 the wall is only scenery | in work | RD1 (wiring), LW1 (ride and crest) |
| world-4 the town does not make | in work, plan too thin | CT1 |
| world-5 the far city | stands, correct the list | nobody |
| world-6 birds and light | in work | WL2 |
| world-7 the Gate's isle | in work, isle not covered | GT2; nobody for the ground |

### world-1. Stands, cut in half
- I saw it in the newest sheet (Q/cm2/r2-way-1920-b-658883c60b16.jpg, 23 Dec 18:44): boxes from 162 to 208 s, the red-roofed tower from 208 s, the old wooden door at 145 s.
- **The boxes have a likely cause, and it is not dressing.** They are probably the boat and the heron.
  - In Q/sb3/pool-1920.jpg, first frame, the ochre box stands on two thin black legs. `madeOf()` gives the heron two such legs (G/src/city/inward-place.ts:68).
  - Boat and heron are placed at (.9, -32.6) and (3.95, -33.05) (G/src/worlds/first-words-inward.ts:87-88). That fits where the boxes stand.
  - G/src/dream/dream.ts:272 builds a plain box when a model has not loaded yet. The bird and boat became loaded models in AS1 (first-words-made.ts:11, 13). The pool is built once, when the play is built (play.ts:1146), and I found nothing that swaps the box later.
  - Not confirmed in a running game. If right, the first mend is small: wait for the two models. IN1's own heron and boat would also remove them. The brief's guess that the lodge replaces the boxes (task-IN1.md:82-84) looks wrong.
- The door, lodge, heron, boat and fisher are in work: task-IN1.md:28-30 and 90; task-WL2.md:30.
- Nobody has the ground, the water's look or the planting. That part stands.
- Two corrections. The view from the pool already opens on the wall of water (190.9 s in the same sheet). The big pale disc is the seal, the surface the words are written on; it should not be dressed until they cannot be read.
- The graphics critic asks for the same package (critic-graphics.md:50, `pool-dress.ts`). Make one, not two.

### world-2. Stands, smaller
- Nobody owns a place off the road. JG1 lists "Places worth leaving the ground for" (task-JG1.md:30) but builds the jump, not the places. IN1 has "One or two finds off the road" (task-IN1.md:38), later. RD1 lets him climb what he makes (task-RD1.md:28).
- "Every edge is an invisible wall" is JG1's line (task-JG1.md:19), too strong for the court: a parapet is drawn round it (Q/wl1/wide-against-painting-34.jpg). It fits the way better.
- The critic left out the gap list's own softening: the pool isle has six things to touch or hear (WHOLE-LEVEL-GAPS line 934).
- Three places at once is too much before the jump and the climb exist. Start with one, above the court.

### world-3. In work
- RD1's brief has it: task-RD1.md:30-32 (what the player gets) and 111-128 (the wiring). LW1's ride works behind a switch.
- The plan is enough to get the ride into the level. The order is not: it is RD1's fourth part and waits for the split (task-RD1.md:111). Moving it up is the right advice.
- "The crest's look has no clear owner" is wrong: `wall-ride-crest.ts` is LW1's (TASK-LW1-NOTES.md:50).
- The crest picture is older than a mend. Q/lw1/beside-painting-35.jpg is round 1 (12:44). Round 2 changed the spray and the lip (TASK-LW1-NOTES.md:36, 39). No 1920 picture of round 2 exists. Take one before hiring a crest worker.
- I saw the round 1 picture: it is far from Painting 35 in the crest, the spray and the far shore.

### world-4. In work, but CT1 will not close it alone
- "Nobody as a whole" is wrong. CT1's brief, part 4: "They make things too" (task-CT1.md:41). Its data has the baker's bread and the gardener's can (first-words-town.ts:228-233).
- The critic's own picture shows it: Q/ct1/quiet-morning-1920x1080.jpg, first frame, "Bread!" and the baker with a loaf. It is not wired, so a player does not see it today.
- Why it is not enough: the makers are two people, the things are hand-sized, and in the code I found no making effect in town-life.ts. In that wide frame the loaf is a few pixels.
- A new file `town-makers.ts` would be a second hand on the same bodies. Give the acts to CT1.

### world-5. Stands
- I saw it. Beside Painting 34 the far shore reads as pale tiles, and again over the court in Q/ct1/quiet-morning and Q/ha1/still-2-rivers-49.00.jpg. Nobody has it: WL1 thinned its top edge only (TASK-WL1-NOTES.md:57).
- Two corrections. The red winged halls are not foreign; they are in Painting 34 itself. The ringed moon belongs to a planned view in the world bible (WORLD-BIBLE.md:619), so it is not simply to be hidden.
- The shore comes first. It is over the court in the first view, and it is the same shore he meets on the ride.
- The graphics critic asks for the same file, `far-shore.ts` (critic-graphics.md:66). One package.

### world-6. In work
- Swifts: task-WL2.md:32, starting now. Light: line 36. The plan covers the gap.
- The order is the weak point. The light waits for WL1 and for the split (lines 100 and 103).
- "The same morning light" is a little too strong: the Warden drains the colour, and the shell and the film's dusk differ. But I saw the court after the loss (Q/ct1/after-the-loss-844x390.jpg), and the paving is as sunny as before.
- The graphics critic wants a light plan file too (critic-graphics.md:42). One owner for light: WL2.

### world-7. In work, not enough for the isle
- The face closes "nobody to have asked it" (task-GT2.md:28). The people are part 4 (line 34), only proposals for now (line 102), and wait for CT1 (line 113).
- The slope, the edge, the falls and the arrival have no owner.
- The picture is of 22 December, but nothing newer replaces the isle.
- "A sight of how far you came" is partly there: the wall of water stands behind him at 159 to 162 s in Q/gt1/sheet-g6-1920.jpg. The court itself I could not make out.
- Letting the player walk the last part changes a directed scene. Decide that apart from dressing the isle.

## Doubts about what the critic calls locked

- **The wall of water as first sight.** The water is good. The far shore at the top of the same view is the pale tile pattern of world-5. Lock the water, not the whole view.
- **The court's arrangement.** The gate in the middle still carries the old game's board of sentences (seen in Q/ct1/quiet-morning, third frame, and Q/cm2/r2-way at 75 to 133 s). WL2 is to remove it (task-WL2.md:17). Lock the arrangement, not the gate's dressing.
- **The peopled square.** The picture given as proof is CT1's, not wired. The bodies are stand-ins, and new people are still to come (TASK-CT1-NOTES.md:118).

## Missed

Nothing heavier than the critic's gaps.

## Not seen

Motion, sound, the whole level in one run, and today's committed build. The cause of the boxes comes from code and one picture.
