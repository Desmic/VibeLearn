# Task W1: the Warden leaves through a portal to another world

## Why
Desmic, 14 Dec 2026: "also let warden use portals to jump worlds (different levels or game area)". Earlier: the
story's deep layer is a simulation of AIs in training; the Warden is the previous run, "very capable but not
aligned"; "show, don't tell"; beauty and awe are the game's big aspect.

Blind testers on the attack as it is: "Lots of stuff fired at once, Push back three times, cutscene, then suddenly I
was somewhere else with a Call Mira button and I was not totally sure what had just happened" (run 56); "a big
purple flying creature showed up and took Mira" (run 57). The Astra review's BW-03 asks for the same scene to be
staged: who the shield saved, why Mira leaves, no sign drawn through her.

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/RAISE-THE-BAR-20261214.md` section 4 ("The Warden jumps worlds by
portal"); `docs/WORLD-BIBLE.md` section 1 (the four states of matter, the Blank), section 4 (the Warden, 2.9 m, a
calm mask over many lens-eyes; his ship the Eye) and section 5 (the Spire, his hall); the concept prompt
`16-warden-hall` in `experiments/bellweather-arcade/authoring/concepts/prompts-v2.json`; the attack as built
(`src/story.ts` around the `attack` beat and the shield; `src/worlds/first-words-story.ts`; `src/encounter.ts`;
`src/worlds/first-words-voice.ts` for the scene's voiced lines); `docs/reviews/BELLWEATHER_ASTRA_HIGH_2026-12-13.md`
BW-03; `docs/IN-WORLD-INTERFACE.md` (nothing on screen that is not in the town or on the lab's screen).

## What to build, in order; finish and look at each part before the next
### 1. A portal, as a kit piece
- `src/kit/portal.ts`, game-agnostic: a ring that opens in the air and shows **another place live inside it** (a
  second scene or a second camera into a far part of the same scene, drawn into the ring with the right
  perspective as the player's camera moves, so it reads as a hole in the world, not a picture). Opening, holding
  and closing are driven by one 0..1 value on game time. Cost is bounded and measured: the far place renders at
  reduced size, only while the ring is open and on screen; Low tier may show a still frame of the far place taken
  once when the ring opens.
- The ring's look is data. The Warden's ring is made of the Blank (the one unpainted, flat matter in the world:
  circle, square and line, no brush strokes), and where it cuts the town the said matter frays to lattice at its
  edge. The town's own doors, later, will be hard light; leave room for that as a second look, do not build it.
### 2. The far world
- A small authored place seen through his ring: the Warden's hall in the Spire as the bible and prompt 16 describe
  it (rules, repetition, white Blank, one chant printed everywhere), built from code and Blender Python, cheap,
  enough to hold a ten-second look through the ring from the court. It is a set seen from outside, not walkable.
### 3. The attack, restaged around the portal
- Behind `?portal=1`. The same beat, the same choices, the same lessons and the same lines (voiced lines keep their
  exact words, or their clips fall silent): the Eye arrives; the shield beat as built; then, in place of Mira being
  carried off into the sky, his ring opens beside her, the hall is visible and moving inside it, he takes her
  through, she looks back, the ring closes and leaves a seam of frayed lattice in the air where it was (it stays
  for the rest of the stop: the first thing the player can walk up to and look at).
- Stage it so a first-time player can say what happened: frame the people the shield saved; hold on the ring long
  enough to see the other world; no interface drawn across Mira; the camera returns to the player with the seam and
  the outlook both in view. Pim and Gus's screen may show one line of the run leaving its sandbox if a silent
  (unvoiced) lab line fits; do not add voiced lines.
### 4. Proof
- A portal test (`tools/portaltest.mjs`, listed in `tools/checks.json`): the ring's inside matches a direct render
  of the far camera within a tolerance at three player positions; nothing of the far place renders when the ring is
  closed or off screen; the cost per frame with the ring open, on High and Low.
- The attack with the switch on: every existing flow check of the `attack` and `spark` segments passes unchanged.

## Not in this task
Travel through a portal by the player, other worlds, Zip opening doors, the city (task C1c owns `src/city/**`,
`authoring/city/**`, `public/city/**`, `src/worlds/first-words-city.ts`), the say line (`src/dream/**`), the paint
interface's files. Rewording any voiced line.

## Constraints
- Switch off: the build is unchanged; `npm run -s check` 18 of 18; the flow test at 844x390 `--reading` has only the
  failures known on main (`docs/STATE.md`). Run the full flow once at the end with the switch off, and the `attack`
  and `spark` segments with `VL_EXTRA='&portal=1'`.
- Do not weaken what any check asserts; list every check you touch and why.
- Kit code stays game-agnostic; the Warden's ring, the hall and the scene's staging are data and game code.
- Files you may edit: new `src/kit/portal.ts`, new `src/portal/**`, new `src/worlds/first-words-portal.ts`, new
  `authoring/portal/**`, new `public/portal/**`, `tools/portaltest.mjs`, `tools/checks.json`,
  `public/PROVENANCE-authored.json`; in `src/story.ts`, `src/encounter.ts` and `src/main.ts` only what the restaged
  scene needs behind the switch, each change listed. Keep each file's line endings. Landscape only.

## Measure and report
- Frame cost of the ring open against closed (triangles, draw calls, render-target size) on High and Low.
- Evidence at 844x390 and 1280x720: a strip of the restaged attack from the Eye's arrival to the seam (eight to
  twelve frames), the same strip with the switch off, and three frames of the ring from different player positions
  showing the far world shift correctly. Look at every frame.
- What a first-time player would be able to retell, in your judgement, and what still reads as a blur.
- Not verified: a real GPU, a phone, sound, a person.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
