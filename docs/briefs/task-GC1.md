# Task GC1: the court as half garden, and the townspeople by pursuit

Build brief, 19 December 2026. Written by Claude (the supervising session) for one Opus worker. Starts only after
task WC1 is committed: both edit the city.

## Why

Desmic, 18 Dec: "Everything in that world has to show the abundance of material and technology and intelligence we
have in the world. Also beauty." 19 Dec: the world is "too much in opposition to the nature", "in the year 4000, we
would honor the nature"; "there are no work in the future. Only fun"; "each one of humanity's own section tries to
find purpose and meaning in one thing it's trying to do." The bar: beauty, wonder and awe first; the look agreed is
painting 34.

The audit (`docs/CONSISTENCY-AUDIT-20261219.md`, part 4) items 12 and 7: **the court is not yet half garden** (no
open water, breath garden, nest wall, lift envelopes, wild land below, or dormant portal) and **the town is a
village of trades** (dress and names by occupation, a market, stalls in every street row, the foundry and kiln,
the sign-works). This task makes the first place a player sees look like the year 4000.

## Read first

`docs/START-HERE.md`; `docs/THE-STORY.md` sections 2 and 7; `docs/WORLD-BIBLE.md` section 2 (the art direction,
unchanged), the "Half garden" paragraphs (search "Half garden"), the five pursuits and the six townsfolk, the
sixteen everyday things; `docs/YEAR-4000.md` section 5; `docs/GRAPHICS-REVIEW-20261115.md` for the look's rules.
The reference paintings in `experiments/bellweather-arcade/authoring/concepts/out/`: **34** (the agreed look),
**39** (this court: look hard at the nest wall, the stream and stepping stones, the breath-garden mist, the bells
and ribbons in the crimson tree, the kites, the wall of water behind), **40** (the people, one per pursuit, and the
made person), **42** (nine things to model: ribbon table, nest-arch doorway, garden bench, nest wall, bell, kite,
floating garden under lift envelopes, ring gate, grown bridge). Then the code: `src/city/city.ts`,
`src/worlds/first-words-city.ts`, `src/worlds/first-words-court-kit.ts`, `src/worlds/bellweather-folk.ts`,
`src/city/festival.ts`, `src/city/paint.ts`, `tools/CHECKS.md` (benchmark and budgets). Say what you did not read.

## What to build, in this order (finish and verify each before the next)

### 1. The court, half garden (paintings 39 and 42)

In the city level's court, built in code and from the kit's existing pieces, in the painted look:
- **Open water**: a channel from the pool across the court to a reed bed by the rail, with stepping stones where
  the player's routes cross it (it must not block or trap any existing route: the walk graph and every flowcheck
  path stay valid).
- **A nest wall** on one side (the honeycomb of hollows in 39 and 42), with a few birds that come and go.
- **A breath garden**: a planted bed that lets out slow mist, with a grown bench.
- **Grown arches and one living bridge** at the court's edges, replacing plain stone where the plan allows.
- **Lift envelopes** above and beneath, soft and translucent, as what holds the town up (seen from the outlook).
- **The dormant portal**: a ring gate in view of the outlook, closed, with nothing explaining it.
- **Wild land** visible below and beyond the rail where the camera sees past the court.
Take out what says trade or chore: market stalls, a stall in every street row, signs of shops, the foundry and
kiln as workplaces, anything set out for sale. A table with a ribbon canopy (42) where people make things for the
joy of it is right; a counter is not. Rename what the player can read; leave internal ids.

### 2. The people, by pursuit (painting 40)

Re-dress and re-name the court's people so each reads as a person at a pursuit, not a worker: Makers, Tenders,
Sound-chasers, Askers, Players, and one made person among them as a neighbour. Each silhouette and dress their
own; one thin seam of teal light and a small glyph of light at the collarbone; nobody in an apron or uniform.
Use the existing townsfolk rig and models (re-colour, re-proportion, add code-built garments and props such as the
speaking-fork, the wing-cape, the kite); no new generated models in this task. Where they stand and what they are
seen doing comes from the world bible's six townsfolk. Their lines are not yours (BL1 and WC1 own the words).

### 3. If time remains: the abundance pass

Walk the court against the abundance test and list, with a screenshot each, anything left that looks poor, plain
or like a present-day town. Fix the cheap ones; list the rest for the supervisor.

## Constraints

- **High is the showcase and must not get slower or worse.** Medium and Low are High drawn cheaper, same look. No
  automatic quality step-downs. Measure before and after with the same benchmark on the same machine
  (`tools/CHECKS.md`; the GPU-timer column; run `nvidia-smi` first and record it; one fresh browser per number).
  If the court's cost on High rises by more than 1 ms a frame at the standing views, stop and report with numbers.
- Art, layout and names are data (`src/worlds/`); reusable builders are kit code (`src/kit/`); kitcheck must pass.
- No gameplay change: every goal, route, catch and beat works as before; the flowcheck baseline holds (ask the
  supervisor for the accepted baseline before you start).
- Original designs only; nothing modelled on a real person or an existing game.
- Keep every file's line endings. No new dependencies. Asset budgets in `assetcheck` hold.
- Landscape only (844x390 phone, 1280x720 and 1920x1080 desktop). Test runs muted, `VL_RTX_OFFLINE=1`, one game
  or browser instance at a time, none left running, never close a Chrome you did not start.
- No git commands that change anything. No publish, deploy, download or subagents. Deleting is not permitted on
  this PC. If a constraint cannot be met, stop and report.

## Measure and report

- Before and after: tsc, build, fiximports, `npm run -s check` (18 run, 18 passed), kittest (0 failures), the full
  flowcheck, and the benchmark rows for the court's views on High, Medium and Low.
- Screenshots on the RTX at High (1920x1080) and at 844x390, before and after from the same camera places (the
  wake, the pool, the nest wall, the outlook looking back, the rail looking down), saved under
  `experiments/bellweather-arcade/quality/gc1/`. Look at each one beside paintings 34 and 39 and say honestly
  where the game falls short of them.
- Notes in `experiments/bellweather-arcade/TASK-GC1-NOTES.md`. Final report, fifteen lines at most: what is built,
  frame cost before → after per tier, check results, what the pictures show, what is not verified (motion, sound,
  a person playing), and what you would do next to close the gap to the paintings.
