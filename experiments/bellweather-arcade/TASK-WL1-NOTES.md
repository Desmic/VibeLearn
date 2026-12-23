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

## Follow-up, 23 Dec (from qa/reviews/review-WL1.json)
Builds: b-3a412a43c877 (c1, d1 stills), b-9f6868d79291 (c2 stills), b-4e1f0f51833a (last placement edits, NOT looked at yet: `run1.sh e1 things,castle,near` is queued).
- WL1-R1: `play.ts gateBox` counts only while the gate is 2 m or more beyond him. WL1-R2: the probe closes the say line and throws when he does not arrive.
- WL1-R3: `play-place.ts` `long` / `lie()`: a bridge is tested all along its length, beside the way to the gate. `first-words-dream-words.ts`: rail posts; the deck stands .06 up.
- WL1-R4: not the gate box (hidden with `gatebox=0` too). A ~6 m wall of letters had no clear place among people, lanterns and the gate's stone. `A.wall`, people counted
  against wide things, `makeWay` for creatures, up to .61 of its size. On c2 it is in the picture but partly behind Zip; the last edits (Zip counts double, lanterns move further) are unseen.
- WL1-R6: `tickFurl` holds while the trap is closed. Seen at both sizes.
- WL1-R13: `QUIET_POOL_WATER`, the line reaches the water, `line-ring` in `inward-place.ts`. WL1-R11: `falling-sheet.ts` churn, `court-paint.ts` landing foam. WL1-R12: `styled-water.ts` glitter
  by the half vector. WL1-R7: `CHANNEL` colours.
- WL1-D4 mended: the horizon-cloud cards crossed the lake wall in depth; `horizon-clouds.ts` now holds them behind it (.99998; the wall is at .99995).
- WL1-D3 seen (c2 `lose`, both sizes): lost during the load, the lab's message shows; given back, the 1920 stills show the PAUSE MENU over an empty grey picture, then the page stands still for a long
  while (no still could be taken), then the city is whole and plays. Open.
- WL1-D5 (new, open; b-9f6868d79291, 1920 near/past-bigger): under the gate a lantern made bigger stands with its lamp behind the hanging sign. Last edit counts the sign; unseen.
Sheets: `quality/wl1/follow-water.jpg`, `follow-context-lost.jpg`, `follow-things.jpg`.
- e1 (b-4e1f0f51833a, both sizes, looked at 14:20; `quality/wl1/follow-last-edits.jpg`): WL1-R4 is NOT mended. Counting Zip double sent the castle in among the people (bad 5.8), where it cannot be read;
  that line is taken back (play-place.ts), so it should stand as in c2, partly behind Zip; that combination is not built or looked at. WL1-D5: mended at 1920 past the gate, not at 844 (lamp behind the sign and bells).
  Idea for R4: a wide word with no clear ground hangs over heads, or stands as a stack again (WK1's kind).

## Third round, 23 Dec afternoon (supervisor's six points)
- WL1-D3, for UI1 (with UI1-R21): stills `_scratch_review/wl1/c2-1920x1080/lose/wait-08.jpg` (lost), `wait-09.jpg` (pause menu over grey), then none until `wait-33.jpg` (whole);
  same at `c2-844x390/lose/wait-10..12.jpg`, then none until `wait-35.jpg`. Log lines "context [...]" in `c2-1920x1080.log` and `c2-844x390.log`: a timer set for .4 s after the give-back fired tens of
  seconds late, so the page's own thread was held (look runs, so no exact time). Sheet `quality/wl1/follow-context-lost.jpg`. Probe part: `wl1-look.mjs ... lose`.
- HA1-D4, HA1-R25, MF2-R10, one cause: `src/facade.ts:201` the old floor's navy base and the pale floor above it both ended at y .12. Slabs of one tint are hidden (`redLayer`), so there the two showed
  and flickered; elsewhere the navy showed through the thin joints as broken dark lines. The base is now .05 lower. `court-place.ts` needed no change.
- LW1-D2: `kit/lake-wall.ts`, the far land's top thins into the sky. LW1-D1: `court-paint.ts` buildShore, the small trees' bare grey takes the leaves' red.
- LW1-D6 open: a town isle's place in the court's own picture; moving it changes painting 34's view.
- WL1-D5: `play-place.ts` `sign`, `play.ts` placeAsk.
- 17:39, correction: "one cause" above is wrong for HA1-R25 and MF2-R10. On b-827a42d1c8b7 the dark slab is gone from the 1920 film stills (HA1-D4), but the black dashes at 844x390 are still there. The probe part `floor` now sends rays through the dark pixels.
- In the tree, not seen yet: the sealed speakers (TS4), people before a standing thing (AS1-D4), walls and beds (`PlaceAsk.hid`), the stream (`PlaceAsk.wet`, AS1-R22), the best place kept in `act` bigger (QM1-D2).
- WL1-D5 on b-827a42d1c8b7: good at 844x390, worse at 1920x1080 (the grown lantern behind the gate's left pier); `hid` is to mend it. State report: `_scratch_review/wl1/report-round3.txt`.
## Midnight, 23 to 24 Dec: state for landing (report `_scratch_review/wl1/report-round4.txt`)
- Seen on b-0bab152651e5, both sizes: sheets `quality/wl1/third-stand.jpg`, `third-things.jpg`, `third-far-land.jpg`. On b-827a42d1c8b7: `third-film.jpg`, `third-near.jpg`.
- HA1-R25, the black dashes: rays through them at 844x390 meet `oa-court-lightpath` (the Gate's path) at the joints of its slabs. By reading: its depth offset pulls the slabs' unlit sides through the floor. `way-dress.ts` courtLightPath now keeps only the strip's top. Not seen. Dotted lines along the stream's kerb are another thing (garden-stone), left open.
- LW1-D1: the first mend looked for grey by saturation in linear light, where the grey-mauve counts as coloured; threshold raised to .62 to .85. Not seen.
- After those stills, not seen: behind Zip 7 (was 4), behind a person 6 or 7, first standing thing on a phone may stand 4.4 m off, grave words never made smaller (`isGrave`), LT1's `wallLight`.
- Queued on b-5f43067e78cb: `_scratch_review/wl1/k1-1920x1080.log`, `k1-844x390.log` (end: `lock given back`), `k1-sealed.log` (end: `logic slot given back`).
## 24 Dec, 02:15: the queued runs looked at (b-5f43067e78cb); full text `_scratch_review/wl1/report-round5.txt`
- Closed: TS4's line in `touch` (turns 3, 3 before and after), AS1-R22, AS1-R40, LW1-D2, HA1-D4 (stills). Sheets `quality/wl1/third-last-stand.jpg`, `third-last-gate-shore.jpg`.
- Open: HA1-R25 (dashes; the slab-side guess was wrong, taken out), LW1-D1 (undersides of the shore trees; recolouring did nothing, taken out; for FR1), AS1-D4, WL1-R4, WL1-D5 at 844x390 (behind the gate's left pier; for TN1), LW1-D6.
- QM1-D2 open: new line in `play-making.ts`, not seen: with no fair place (6 or more) a thing grows 1.35 times where it stands.
- Shots for the joined run: both sizes, `title=0&film=0`, 4.5 s after each word: gravestone, bigger / house, bigger / castle first / dragon, blue star, house.
