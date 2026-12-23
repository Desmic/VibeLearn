# Task WL1: the world holds together (23 Dec 2026)

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-WL1.md`. Build copy: `_scratch_review/wl1/game-a`. Probe: `tools/probes/wl1-look.mjs`,
build `tools/probes/wl1-build.sh`, sheets `tools/probes/wl1-sheet.py`. Baseline build b-f154e211a96e (the tree before these edits).

## ZN1-D5, the cause
Not the size: a slow load. (1) The first picture waited for the shaders and not for the place; (2) the court's pieces were loaded one after
another; (3) one failed file lost the whole place, or the whole city, for good; (4) the old court tree lost its leaves before the great tree
arrived, so a bare trunk stood there. Reproduced on the baseline with the place's files 9 s late (`slow`) and failing once (`fail`).

## What changed, by row (looked at on the RTX, 844x390 and 1920x1080)
- ZN1-D5: `src/kit/again.ts` (new), `kit/kit.ts`, `city/city.ts`, `city/court-place.ts` (retries, all pieces at once, one missing piece no longer loses the rest,
  the old tree keeps its leaves until the great one stands), `main.ts` (first picture waits for city and court place, 25 s at most; the title or the
  lab's lines are up and answer presses meanwhile).
- WL1-D1 (cause of the bare tree from the pool): the old green tree of the north-west bed, `facade.ts bed(-5.8,-9.2)`. Its leaves were hidden, its bark (685c66)
  was not, because `bareBark` held only the pink tree's 806069. `court-place.ts fellOldTree`, data `OA_RETIRE.oldTree`, run once the great tree stands.
- WL1-D3: a graphics context lost and given back DURING the load hid the loading cover before the first picture, so the half-built city showed
  (a1 build b-01ed966b9beb, 1920 `slow`, page second 30 to 60). `main.ts` webglcontextrestored: the cover stays until `vl:first frame`.
- SM1-D1 / W14: `city/play.ts` carrier `ribbon` and `tickFurl`. ZN1-D2: `kit/half-garden.ts` mistPoints.
- D1222-53: the cloud-like edge was the wall's own churn (`kit/falling-sheet.ts`), not the mist; both changed. D1222-52/54: `first-words-water.ts`, `kit/styled-water.ts`
  (`glitter`), `city/inward-place.ts` (the round pool on styledWater). D1222-25: `city/trap-place.ts`. LN1-D6: `play.ts` gateBox, makeWay; `PLAY_LIMITS.gate`.
- WL1-D2: a bridge said among people lay flat and far off behind them; bridges are now placed near him.

## Second look (a2, build b-e2f9f9bf2eb3, both sizes: slow, views, shell, things, walk)
- Looked at 31 stills a size on contact sheets, not every one. The streamer is a small silk pennon, furled in the Warden's scene; the wall's foot is torn spray, no cloud; the round pool is teal to its
  rim; twelve lanterns leave the gate open; the bridge lies beside him; the walk through the gate stayed clear at both sizes.
- `fail` and `trunk` were last run on a1 (b-01ed966b9beb), not on a2.
- WL1-D4 (open, not mended): from the pool looking back, a flat-bottomed cloud bank stands in front of the wall of water, cut off at its left end.
  Same before and after. a2-1920x1080/views/poolback.jpg, left third. Not from this task's files' changes.
- Pairs: `quality/wl1/pairs-*.jpg`, `quality/wl1/wide-against-painting-34.jpg`.
- WL1-D3 did not come up again in a2 (no context was lost), so its mend is built and compiles but has not been seen working. Final `npx tsc --noEmit`: exit 0, 09:01.
