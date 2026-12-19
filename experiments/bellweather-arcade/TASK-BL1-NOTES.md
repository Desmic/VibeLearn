# Task BL1 notes (phase 2: apply the line sheet)

19 December 2026. Brief: `docs/briefs/task-BL1.md` "Phase 2". Sheet: `docs/FIRST-LEVEL-LINES-20261219.md`.

## Baseline (before any change)
- tsc: 0 errors. build.sh: ok (voice-pack: 184 clips packed). fiximports: ok.
- `npm run -s check`: 18 run, 18 passed, 0 FAILED; 4 expected ✗ lines. kittest: 0 failures.

## Line endings
All edited files keep their endings (CRLF line counts before = after, checked per file with perl). LF files:
`src/city/word-duel.ts`, `src/worlds/first-words-peal.ts`, `tools/hud-goals.mjs`; every other edited file is CRLF.

## Done
- Applied every sheet row with new text except S12-S14, C9, P5, P6, P8, P9, D1, D2, V1, V2: T1-T6, L1-L7, D3,
  S1-S11, S15, S16, B1-B7, C1-C8, G1-G12, H1-H3, P1-P4, P7, N1-N3, V3-V5 (V5 also re-keys S7's direction).
- With them: `first-words-hud.ts` (`/Mira’s page/i`, `/find your voice/i`, `/take the clasp/i`), `tools/city-check.mjs`,
  `tools/flowcheck.mjs` (C1, G1, the way list, S1), `tools/hudmoments.mjs`, `tools/hud-goals.mjs` (S1, S2),
  `worlds/first-words-way.ts` WAY_WORDS `satchel` -> `clasp` (so "Take the clasp…" still spells the thing).
- Not named by the sheet, needed by L7/L4: flowcheck's lab segment read `/anomaly flag: \d/` and `/drawing power/`;
  now `/anomaly flags: \d/` and `/drawing more power/`; its label no longer says "archived".

## Seen, not changed (sheet missed)
- island.ts:215 the strip still reads "Satchel"; island.ts:494 Zip's thought "A satchel for notes."; the pedestal model is
  a leather satchel (bellweather-props.ts:125). gate-puzzle.ts (unused) all "satchel".
- "Wake the skiff. Follow Mira." makes the way thread spell "mira" (was "outlook"): wayWord takes the last named word.

## After
- tsc 0; build ok; fiximports ok; check 18 run, 18 passed (4 expected); kittest 0 failures.
- voice-lines: 210 lines; 157 with a clip (was 184): 27 voiced lines silenced, all by the sheet: Mira 11, Pim 3, Gate 3, folk0 3,
  folk3 2, Gus 2, Gardener 1, Oriel 1, Warden 1 (Zip 0). 53 lines in all now have no clip (26 before).
- Playwright's headless shell (1243) is not installed on this PC (only 1179/1181), so the default flowcheck cannot launch; not
  downloaded. Runs use VL_RTX_OFFLINE=1 (installed Chrome on the RTX, offline).
- Flowcheck, portrait 393x760 (old harness default), VL_RTX_OFFLINE=1: 420 passed, 4 failed: meet (thought "I didn't choose
  moon" in the middle third), spark (view turned by itself >30 deg), sayings "festival" (unreachable) and "harbour-log" (not
  read). HEAD copy (git archive, same mode, --only meet,spark,sayings): the two sayings fail identically (pre-existing);
  meet and spark could not start with --only in this mode (localStorage SecurityError), so not compared; neither involves a
  changed string.
- Supervisor addition: harness.mjs non-desk default 393x760 -> 844x390, `--mute-audio` on both launches.

- Flowcheck, landscape 844x390, muted, VL_RTX_OFFLINE=1: 424 passed, 2 failed: sayings "festival" and "harbour-log" only.
  The same two fail on the HEAD copy in landscape (--viewport 844x390 --only sayings) and in portrait: they existed before,
  and the screen shape does not cause them. meet and spark pass in landscape.
  (The HEAD comparison runs used HEAD's harness, which did not mute audio.)

## Next
None: report sent to the supervisor.
