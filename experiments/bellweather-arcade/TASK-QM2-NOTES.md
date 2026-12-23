# TASK QM2 notes

Model: claude-opus-5-6. Started 23 December 2026. Brief: docs/briefs/task-QM2.md.

## Batch 1 (AS1-R1), in the checkout: src/dream/dream.ts, the import and `recolour`
- The brief's line alone (build b-eb73bb6f7879, both sizes, quality/qm2/batch1-*.jpg): the blue dragon is blue, the red dog red,
  **the kite still beige and mauve**. Cause: the sail's base colour is white (a lerp of .75 leaves a quarter of it) and it has a beige light of
  its own (`Skin`, glow .3, lift #ffd2b0 in authoring/props/made/build_kite.py), which outweighs the red on the side away from the sun.
- So, for painted models only: the lerp is .92, and the model's own light takes the word's hue at the same strength.
  Second look: see "Runs".

## Batch 2, NOT in the checkout yet: `_scratch_review/qm2/e2.py` holds every edit
Run it from the game folder (`PYTHONUTF8=1 python ../../_scratch_review/qm2/e2.py`) once batch 1 has landed; it stops if a line has moved.
It is in the build copy already (`QM2_PATCH=<that file> bash tools/probes/qm2-build.sh`), so one look serves both batches.
TS4-R2 (guess), TS4-R3 (walker), SB3-R13 (12 px), SB3-R5 (facing), AS1-R6 (model asked again).

## Runs
- Batch 1 SEEN, build b-e0bab87e4c4c, quality/qm2/batch1b-844x390.jpg and batch1b-1920x1080.jpg: red kite, blue dragon, red dog. DONE, reported.
- Batch 2 so far, same build (probe tools/probes/qm2-look.mjs; logs I-after.txt, I-before.txt = the TS4 copy b-eb73bb6f7879, L844.txt, L1920.txt):
  TS4-R2 before: bell, then light: a bell came; after: none; "bell" twice or alone: it comes. TS4-R3 before: never told to look away; after: let go.
  AS1-R6: fails once, asked 2 times, model; fails always, box.
  SB3-R13: least height 2.9 px before, 12 after, but overlaps at 844x390 rose (drain 19 to 57 pairs, fall 39 to 66): lift fewer words under 500 px high.
  SB3-R5: NOT shown. The probe counts words turned from the lens after every render pass, also passes that do not draw them: 41 before, 117 after,
  about one a word. Measure in onAfterRender instead, and if it is real keep the copy in tickLifts as well.
  Not opened yet: quality/qm2/lifts12-844x390.jpg.

## From the supervisor, 23 Dec afternoon: written in `_scratch_review/qm2/e3.py`, not applied, not built
- BP1-D1 (dream.ts onUp): the argument of openLine means "do not call up the phone's keyboard" (noKeys), which also makes say-line.ts deaf to
  Enter. Mouse: opens as Enter does. Finger: the first real key takes the line. Check with bp1-wrong.mjs --session hands, and BP1-D1b on the same run.
- MF2-R2 (painted-life.ts): Mira's clip at her own speed. Rate = speed / .9, so .9 to 1 m/s is inside the clamp. Look at 39.6 to 40.8 s, both sizes.

## Next
Apply e2.py and e3.py to the checkout after batch 1 has landed; fewer words on a phone; probe for facing; build; looks; report.

## Later, on the supervisor's word
MF2's walk pace; CM2's lines; MU1's holds.
