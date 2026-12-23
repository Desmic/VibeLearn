# Task FT1: his feet: start, stop, turn, run. 23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first.

Supervisor: Claude. Owner: Desmic. Then read `docs/briefs/WAVE3-20261223.md` (sections 2 to 5: his words of the day, the machine tonight, how to
hand back). Notes: `experiments/bellweather-arcade/TASK-FT1-NOTES.md`. Paths are relative to `experiments/bellweather-arcade`; line numbers are of
the evening of 23 December and files are moving, so find things by name.

## Why

Desmic, typed on the evening of 23 December: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first,
little details we can add later" (`docs/DECISIONS-20261210.md`, near the end). His bar for feel is Zelda BotW/TotK. His word on control, 12
December: "primary should be joystick type control for movements" (same page).

The board of that evening (`docs/reviews/AAA-BAR-20261223.md`, Feel, 1: "His feet have no weight and one pace") found:

- He is at full speed the instant the stick moves and dead still the instant it is let go.
- Pushing further gives one sudden step in speed at .55 of the stick, and never a run.
- On a reversal his place turns back at once and his body comes round after it, so by the code he slides backwards for a moment.
- His footsteps are written (SD1) and nothing calls them.

The player walks all level long, and every jump and ride starts from the walk. The critic's and the checker's pages are
`_scratch_review/sup/aaa/critic-feel.md` (feel-1) and `refute-feel.md` (feel-1). All of this was read in code; nobody has felt it.

## What the player gets, most felt first

Each part is worth having alone. The numbers and the character of it are yours to shape.

1. **He answers at once, and he has weight.** The push is felt in the same frame; he leans in and gathers speed over the first step or two.
   The critic's guess for the start is about .1 s: the weight is for the eye, and the thumb should not wait for it.
2. **He stops like somebody.** Let go, and he takes the last of his speed into a planted foot. He ends where the player meant him to.
3. **A run that grows out of the walk.** From a stroll at a small push to a real run at the rim of the stick, with no step on the way. On keys too, where
   a key is only down or up: a walk that opens into a run as it is held is one idea.
4. **Turns with a body in them.** He curves and banks at speed, turns on the spot when slow, and plants and pushes off when thrown right round.
5. **You hear it.** Each foot lands with its sound; a run sounds heavier than a walk, not only quicker.

The critic's measure: in a top game, crossing an empty square is already a pleasure.

## What exists to build on

**Where the walk is computed: `move(dt)`, `src/main.ts` 888** (one very long line), called by `step` (1393) and by the test hook `simulate` (1467, in steps of .05 s).
- Keys give a direction; `stickSpeed` is 1, or .45 with Shift. The stick: 1 from .55 of its reach, below that `max(.4, m/.55*.6)`.
- Each frame he goes `3.15*dt*stickSpeed` along the push. No speed is kept from frame to frame. His heading eases after it (`dt*10`).
- `walkable` and `slideStep` (850; `src/kit/collide-slide.ts`) handle walls. Speed kept in a curve has to be given up at a wall, or he leaves it with a kick.
- 3.15 also stands in `tryPush` (864), in `arriveAssist` (885) and in the step back on to walkable ground (in 888). Change them together.
- What feeds or reads the walk: a tap that walks him to a place (`walkTarget`, which ends .3 m short: he would now slide past), `steerAssist` (822), `arriveAssist` (872).
  `bump.push` and the shell's `trap.push` read `moveAmount/dist` as "how much of this step got through": a slow start should not look like a wall. The camera reads `moveAmount>0` and `pushOn` (668 on), and
  after letting go the first will now be true without the second.
- What takes him: `ridePos`, the film, `story.frozen`, both `teleport`s (1126, 1130), the pause card's restart (1419) and the tests' `pose` (1480). Speed kept through a cut or a ride would throw him
  forward on arrival. One way to catch them all: if he is not where the last step left him, he starts from rest.
- Others turn him while he stands (`arriveAssist`, the goal arrow at 421, a talk in the court). So begin each step from the heading he really has (`zip.rotation.y`), not from one the stride remembers, or he snaps back.
- A faster run may leave behind what follows him (a made dog, say). Look, and write down what falls behind; those files are not yours.

**The stick: `src/kit/joystick.ts`.** 56 px of reach, 15% dead zone, then linear; the base follows a thumb that slides past the rim. The critic would keep how it appears and
follows. How a push becomes speed is yours. It ignores the mouse (line 15), so a page tried on the laptop needs its own way to be dragged.

**His body: `createZipMotion`, `src/zip/zip-motion.ts`** (numbers: `ZIP_V3_MOVE`, `src/zip/zip-v3.ts` 96). It is told only his speed.
- It blends idle, walk (to 1.6 m/s) and jog (full at 3), and paces the clips by his speed so the feet hold the ground (114 to 135).
- Lean, bank, the head leading a turn and the planted stop (143 to 203) are there already, tuned to a speed that jumps.
- **The trap.** The planted stop fires only when speed falls under .4 while the smoothed speed is still over 1.5 (109). By a sum, not a run: from 3.15 m/s he must
  be still within about .3 s, from 5 m/s within about .55 s, or the best acting he has goes silent. His lean back also comes from how suddenly speed is lost,
  so a softer stop leans less. Tune the two together. One way out: tell the body that the player has let go, so it plants on the intent and not on the speed.
- `Sprint` is in `public/characters/zip-ual-clips.json` and already handed to his body (`main.ts` 293). The blend never uses it. Measure the ground speed the clip itself wants before you choose the run's.

**His body without a game window: `tools/probes/sd1-render.mjs`.** Its `feet` take loads the real v5 body and `zip-motion.ts` in a small headless page, moves him, and draws his
foot heights over time. Copy it to `ft1-body.mjs`, drive it with your curves, and you can print how far a planted foot slips, tonight. The body does not report its planted stop (`held` is private to
`createZipMotion`): change the source in memory as the probe loads it to read that, and to try your change to the body without touching the file.

**His footsteps: `src/city/living-sounds.ts`** (SD1). `tickLivingSounds(dt, s, materialOf)` reads the foot bones, so it follows whatever you do. Some of its numbers know the old speed: a step's
weight is full at 3.15 m/s (93), above 5.5 m/s he counts as carried and makes no step (79), and `BODY.walk` and `BODY.run` in `src/worlds/first-words-small-sounds.ts` say when he is walking or running. Its one call goes into `runSound` in
`src/worlds/first-words-sound.ts` (160), after the early returns for title and film.

## What starts now, and what waits

**Now, touching no file in other hands:**

1. **`src/kit/stride.ts`**, no game content, entry `createStride(numbers)`: the push in, velocity and heading out, plus what is happening (starting, going, stopping, turning round). It gives the same walk at 60, 30 and
   20 frames a second. It takes a speed limit from outside (the walking help, a tap's goal), is told what a wall let through, and can be stilled at once. Let it give and take its velocity, so JG1's leap can carry a run into the air.
   Shape it in plain node.
2. **`src/worlds/first-words-stride.ts`**: the numbers, each with a line on what it does to the hand; the walk and run speeds as one named export, `STRIDE_SPEEDS` (`walk`, `run`), for JG1, HP1, SD1 and JB1 to read.
3. **The plot, `tools/probes/ft1-plot.mjs`**: plain node, written out as one picture; stick, speed and place over time for start, stop, a quarter turn, a reversal, a slow push to the rim, and a tap on a key; today's walk drawn behind yours.
4. **The page, `tools/probes/ft1-page.html`** (one file that opens by double-click; a page opened from disk cannot import modules, so let a small script, `ft1-page.mjs`, write your curves into it): a dot with a heading on an empty square, driven by a stick under finger or mouse and by keys, with today's walk and yours to switch
   between and a few sliders. It lets the supervisor judge before a game window is free. It should fit 844x390.
5. **His body on your curves**, in the headless page; then the change you want in `zip-motion.ts`, tried in your copy only.
6. **The trial copy**: `tools/probes/ft1-wire.py` and `ft1-build.sh` (patterns: `rd1-wire.py`, `mi1-build.sh`) put marked lines into `_scratch_review/ft1/game-a` only: `main.ts`, `zip-motion.ts`, SD1's call (RD1's stick lines are not needed there). A switch in the
   address, `stride=0`, brings back today's walk. `tools/probes/ft1-play.cmd` (pattern: `hn1-play.cmd`, on a free port of its own; 8062 is Desmic's, 8074 HN1's, 8079 PH1's; JG1 and LH1 choose others, so name yours at the top of your notes) serves it, so a hand can try it.

**Then stop and report**, with the exact lines for each file below.

**Waits, each on the supervisor's word:**

- **`src/main.ts`**: UI1 and CM2 have unlanded lines in it. Yours is the first turn after them. RD1's stick lines go in with yours: the stick named once as `rideInput`, and the lean
  (`rd1-wire.py`, "the one stick and the lean go to the play"). They do not type-check alone: `ride` and `input` need RD1's type lines in `src/dream/dream.ts` (QM2's) in the same landing. Its second change there, which hands `input` on to the play,
  also needs RD1's type line in `src/city/play.ts` (QM1's); it can wait for RD1's own landing.
- **`src/zip/zip-motion.ts`**: ZM1's until body v5 has landed. Hand ZM1 one change, exact and marked: the plant and the `Sprint` blend above the jog, with why and your before and after. The supervisor says who puts it in.
- **The footsteps**: they land together with the walk. The call in `first-words-sound.ts` waits for MU1. Agree with SD1 that one call, where it stands, and that the numbers above read your
  speeds; write the same few lines in your notes ("For SD1") and at the end of `TASK-SD1-NOTES.md`, marked `(task FT1)`. SD1 may still be writing that page: append at its end (`>>`, not a rewrite of the file), change nothing in it.

## Files

- **Yours, new:** `src/kit/stride.ts`, `src/worlds/first-words-stride.ts`, `tools/probes/ft1-*`, `quality/ft1/`, `TASK-FT1-NOTES.md`, `_scratch_review/ft1/`. One marked section at the end of `TASK-SD1-NOTES.md`.
- **Yours later, on the supervisor's word:** the walk's lines and RD1's stick lines in `src/main.ts`.
- **Read, not edited:** `src/zip/` (ZM1, then ZP1); `src/city/living-sounds.ts`, `src/worlds/first-words-small-sounds.ts`, `src/kit/small-sounds.ts` (SD1); `src/worlds/first-words-sound.ts` (MU1); `src/dream/dream.ts` (QM2); `src/city/ride-place.ts`,
  `rd1-wire.py` (RD1); `src/kit/collide-slide.ts`, `src/kit/joystick.ts` (no named holder: write the line you need); the camera's parts of `main.ts` (CM2). If a run wants the lens to look ahead or give more room, write it down for CM2.

## Decided already, and not yours to decide

- **You decide the running speed.** ZP1's and JG1's briefs still say ZP1 proposes it; this page replaces that. ZP1 keeps how he runs when hurt; leave a named place where a scene can make him slower.
- **Turns at `src/main.ts`:** you, JG1, HN1, FG1, TQ1, SV1. This replaces the order in WAVE3. JG1 tunes its leap to your speeds and HN1's pad will feed the same push, so put the final numbers and how to read them at the top of your notes.
- Shift walks today, and HN1 and JG1 list it as taken. A run button on the screen is not wanted: `docs/START-HERE.md` (section 10) keeps permanent buttons for world verbs off the screen, and the rim of the stick already asks for the run.
- **Only Desmic's thumb accepts this** ("Only his verdict accepts a build", `docs/START-HERE.md`). Plots, the page and stills help the supervisor choose what to put in his hand; none of them says that it feels good.

## What to show

- Without a window: the plot as one JPEG; the page; a table of today against yours (time and distance to full speed, to a stop, to turn round; how far a planted foot slips; whether the planted stop fired from jog and run, and what he does when he stops from under 1.5 m/s, where today it never fires).
- One look run at each size, 844x390 and 1920x1080, on the RTX, muted, with `zip=v5`, at the end: stand, walk, run, hard turn, reverse, stop, and a run into a wall. One JPEG sheet a size in `quality/ft1/` with close-set
  stills of the start, the plant and the reversal, and a silent film of the same run (`VL_VIDEO=<folder>`, kept in `_scratch_review/ft1/`).
- Whether a tap still ends where it was tapped, a cut leaves no speed behind, and each footfall has its step in `__vlLivingLog`: one logic run (`VL_CHIP=intel`).
- The launcher's path, and three lines on what to try with it.
- Say plainly what was not felt, seen or heard: a thumb on a real phone, keys under a hand, true speed, the sound of the steps.

If something in this brief cannot be done as written, stop and report instead of working around it.
