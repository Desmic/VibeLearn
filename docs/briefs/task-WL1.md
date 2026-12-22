# Task WL1: the world holds together

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-WL1-NOTES.md`.

## Why

"Beauty, wonder and awe are the biggest aspect." Painting 34 is the agreed look. One fault here is high: a
player at the pool at full size may see the great tree bare and the pink isles gone.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

- ZN1-D5 (high): the great tree stands without leaves and the pink isles are missing in one pool run at
  1920x1080; present at 844x390 on the same build. Find the cause (a late load, a size-dependent path, a
  hidden group): seen once is enough to matter.
- SM1-D1: a flat pink band hangs across the court in the last picture of the Warden's scene.
- ZN1-D2, D1222-53: mist whites out the view; the mist's top edge is cloud-like in places.
- D1222-52, D1222-54: the lake is even in tone away from the foam and the sun's glint on it is faint; the
  channel is bluer than lake and pool, the pool's middle slightly grey-blue.
- D1222-25: pale on pale against the west side.
- LN1-D6: the bridge is hard to see behind lanterns, and made things can crowd in front of the gate.

## Yours to change

The place and dressing files (`src/city/court-paint.ts`, `way-dress.ts`, `court-place.ts`, the isles and the
great tree's loading and leaves, the water and mist kits and their data). Not yours: the lens (CM2), words
(SB3), Zip (ZM1), people's faces (MF2).

For each change, a pair of stills (before, after) in the same light at both sizes, and one wide still of the
court, the way and the pool after all of it, to show the look is still painting 34's.
