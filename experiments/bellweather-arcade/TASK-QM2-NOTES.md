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

## Batch 2: IN THE CHECKOUT since 23 Dec evening (batch 1 landed as 27a6779), tsc clean, told the supervisor
All of e2.py and e3.py went in as `_scratch_review/qm2/e4.py` (do not run any of them again), plus: two words a person under 500 px high (SB3-R13),
the facing copy kept as well as the hook (SB3-R5), a word never dims a thing's own light and leaves `keep` materials alone (AS1 code-1, code-2),
CM2's seeSpeaker line in tickEarly. AS1-D5 is answered by batch 1's line. WK1-R45 waits for the supervisor.
On "hold" from the supervisor: leave first-run.ts and first-words-run.ts alone until the map comes.

## Next
`_scratch_review/qm2/look3.sh` builds the copy, then runs M844.txt, M1920.txt (looks: light, lifts, feet, gardener) and J.txt (logic: keys, guess, alone).
Judge, sheets into quality/qm2/, report.

## Evening, 23 Dec
- Logic run on b-66b8975844b3 (J.txt): guess and alone right. The keys check there means nothing: his first line opens by itself in the morning, and the
  probe's click shut it. Probe mended (waits for that line, shuts it, then clicks); to run on the next build.
- HN1-D3 (a phone's keyboard cannot come up): dream.ts half is in the checkout (downKeys, lineKeys), safe with or without SB3's half in
  kit/say-line.ts (onKeys, takeKeys, the drawn mark), which was not there at 20:45. Seen by nobody.
- From followup-AS1F.txt: also look at "glowing star", "gold moon" and one glowing thing that is no painted model. If the stills show a glow word adding
  nothing, its two small changes stand there. AS1's own line for the blue star is not to be added.
- SEEN at both sizes, b-66b8975844b3, quality/qm2/light-844x390.jpg and light-1920x1080.jpg: "gold star" shines (AS1-R29); "glowing house" keeps its teal
  doors but its windows were no warmer than "house" (AS1-R30); "red kite" a clear red (AS1-R43); "blue star" blue but giving no light, lost in the sky (AS1-R45).
  So a second change is in dream.ts, NOT seen yet: a strong light keeps its strength in a dark colour, glow words add to it, `keep` lights grow 1 + glow * .7.
- Lifts, feet and gardener were NOT seen in that run: Chrome took over 180 s to start.
- NEXT: `_scratch_review/qm2/look4.sh` is running (log look4.txt): type check, build, then N844.txt, N1920.txt (looks) and K.txt (keys, logic).
  Do not rebuild the copy meanwhile. Then sheets, report.

## Midnight, 24 Dec: after the split of first-run.ts
- Where my lines are now: early guesses in src/run/early.ts (29, 34, 42, 69; CM2's seeSpeaker line 73); lifted words in src/run/warden.ts (82, 90, 92, 99);
  the rest still in src/dream/dream.ts and src/painted-life.ts. Never run e1b to e6.py again: all applied, and made for the old files.
- MI1's line is in dream.ts (494, `compile`): does nothing until MI1's `hold()` is in src/kit/compile.ts. Type check after the split and with it: 0.
- look4.sh built b-0be1648be0bf at 22:50, from BEFORE the split and without MI1's line. At 00:04 its three runs were alive and still waiting for a slot
  (`_scratch_review/qm2/` N844.txt, N1920.txt: lifts, feet, gardener, light2; K.txt: keys). Each has ended when its log says "lock given back";
  all three when look4.txt says "ALLDONE". Do not queue them again and do not rebuild the copy before that.
- DONE 02:43. Sheets opened and judged: quality/qm2/ light2-*, lifts2-*, feet-gardener-* (both sizes), light-before-after-1920x1080.jpg.

## Verdicts, b-0be1648be0bf (before the split)
- BP1-D1: mended (K.txt, logic): mouse and finger open the line, "boat" typed and Enter makes a boat, Escape closes, game not paused.
- BP1-D1b: NOT mended for letters. After a drag "boat" went to the game (Zip moved) and the line stayed empty; Enter gave the line its keys back. In
  kit/say-line.ts that is by design (`letter` is only taken when the line never had the keys). SB3's.
- SB3-R5: mended. 0 words off the lens when drawn (5774 and 3822 draws). The older "off" count (30, 28) is taken after other passes.
- SB3-R13: at 844x390 no word under 12 px; most overlapping pairs in a sample 28 (drain), 29 (fall); 3 a person had 57, 66; before any mend 19, 39. On the
  robe they still pile up unreadable. At 1920 two samples were under 12 px (8.2, 9.1), not explained.
- AS1-R29: glowing star shines strongly, both sizes. gold moon: gold, dull olive at 844.
- AS1-R45: NOT right. It now has a soft halo but went from strong blue to pale lavender. Try: no white in the light, cap 2.2 down to about 1.5.
- AS1-R30: NOT right to the eye. Windows x1.7 by number, no warmer by day at 1920; the roof got paler. At 844 the house is mostly out of the picture.
- glowing mushroom (no painted model): does not look as if it glows. No plain mushroom to compare with.
- MF2-R2: NOT shown. In the 39.5 to 40.8 s walk the lower foot moved .87 to .89 m while she moved .90 to .93 (both sizes); whole run 2.0 to 2.2 of 3.4 m.
  A crude measure with no "before"; the stills alone cannot settle it.
- CM2's line: NOT shown. At both sizes "It went dark when he passed..." is spoken while person('bed') is outside the picture. That line comes from
  src/worlds/first-words-play-problems.ts:18, a problem voice, not from tickEarly where CM2's line is; the probe may have tested the wrong moment.

## Round 3, 24 Dec 02:52 (batch 2 landed as 24140b5; review qa/reviews/review-QM2-b2.md)
- In the checkout (`_scratch_review/qm2/e7.py`, applied, never run again). dream.ts `recolour`: AS1-R45 no white in a coloured light, cap 2.2 to 1.5;
  AS1-R30 in a painted thing with lamps or windows of its own only those burn stronger (1 + glow * 1.6), and a part without light, such as the roof, gets none.
- src/run/warden.ts step `stop`, for MU1: `hold(.1, 2.4)` is `hold(.1, 7)`. A TRIAL: NOBODY HAS HEARD IT.
- `_scratch_review/qm2/look5.sh` (log look5.txt): type check, build, one look at 1920x1080 into P1920 (log P1920.txt): star, blue star, glowing star, house,
  glowing house, mushroom, glowing mushroom. Ended when look5.txt says "ALLDONE", "STOPPED" or "BUILD FAILED".

## Rows for the supervisor
- Where: src/worlds/first-words-play-problems.ts:18 (`gardener`, a problem voice), src/city/play-problems.ts. What: after the shell closes, "It went dark when he
  passed. And the old bell has stopped. It never stops." is spoken while the gardener is outside the picture. Evidence: quality/qm2/feet-gardener-844x390.jpg and
  feet-gardener-1920x1080.jpg, build b-0be1648be0bf; N844.txt, N1920.txt (GARDENER, inPicture false in every sample with the line). Likely cause, from reading:
  a problem's voice does not call `seeSpeaker`; only the early guesses do (src/run/early.ts, tickEarly). The probe looked for person('bed'); that this is the
  figure the line hangs over was not checked. Whose: QM1 with CM2.

## Later, on the supervisor's word
WK1-R45 (`guardOver` in kit/utter.ts); MW1's dream.ts lines at its landing (tools/probes/mw1-split-wire.py); MU1's two holds.
