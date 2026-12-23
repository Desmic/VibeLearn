# BP1: review for landing (24 December 2026)

**Verdict: land-with-notes.** Eight known tool files, all safe to stage whole. Nothing in `src/` is BP1's. One defect to mend next round, three nits.

Judged by reading only. Nothing was run.

## What I read

- `TASK-BP1-NOTES.md`, `docs/briefs/task-BP1.md`, and the diff of every file below, whole.
- `tools/playserver.mjs`, `tools/playtest/drive.mjs`, `tools/lib/leak.mjs`, `tools/lib/hands.mjs`, `tools/lib/report.mjs`, `tester-keys.md`, `tester-skydive.md`, `first-level-intent.json`: whole. `tools/harness.mjs`, `first-level.mjs`, `bp1-wrong.mjs`, `tools/probes/lib/player.mjs`: in part.
- The places in `src/` whose names the tools use (`play.ts`, `play-guesses.ts`, `inward-place.ts`, `air-letters.ts`, `trace-wire.ts`).
- `_scratch_review/bp1/drive9.log` and `drive9.sh`.

## Files to stage whole (repository paths start with experiments/bellweather-arcade/)

| File | Why |
|---|---|
| tools/playserver.mjs | Every hunk is BP1's. The 20 added lines with no mark belong to the same change (R3, R4, R10, R11, R14, `--drive`). |
| tools/playtest/drive.mjs | Both hunks are BP1's (`walk`, `face`, `say`, `find`, `must`). |
| tools/playtest/first-level.mjs | All three hunks are BP1's (R1, R6, R15, `goTo`). |
| tools/harness.mjs | One hunk, one marked line: the browser for a resumed interview. |
| tools/playtest/tester-skydive.md | Two changes in one hunk: the launcher's name and the times. Unmarked, but listed in the notes. |
| tools/AI-PLAYTEST.md | One hunk, inside BP1's own dated section. Unmarked. |
| tools/probes/bp1-wrong.mjs | BP1's own probe: R2, R7, R9, R13. |
| tools/probes/bp1-build.sh | BP1's own script: a failed build now says so. |
| TASK-BP1-NOTES.md | BP1's notes. The status list does not cover it, so I do not know whether git has it already. |

No hunk mixes two tasks. No diff shows a whole file changed by line endings.

## Keep out: the three files in src that name BP1

None of these lines is BP1's. They are other tasks' lines that quote a BP1 defect number.

- `src/city/play-problems.ts`, `@@ -300,7 +301,7`: QM1's line, the gap answers from 2.5 m (BP1-D4).
- `src/city/trap-place.ts`, `@@ -173,25 +172,64`: TS4's comment on how long he has stood in the shell (BP1-D5).
- `src/dream/dream.ts`: QM2's line, a click on Zip no longer leaves the keyboard dead (BP1-D1).

`tools/probes/README.md` and `tools/probes/lib/player.mjs` also changed. Those lines are the supervisor's, WL1's and SB3's.

## The special points

- **The walk by path finding.** `playserver.mjs:270` answers `unknown action type` unless the server was started with `--drive 1` (line 78). No tester's brief names it. Holds.
- **The report says it is not a play-test.** `report.md` does, right under its heading (line 446). The JSON report, `trace.md` and the directed report do not: see defect 1.
- **The leak guard stands.** `tools/lib/leak.mjs` is unchanged. What counts as "met" became stricter: a painted line counts only once it is written out, and a word of the fan only when it is drawn inside the picture. No question or persona was changed.
- **What a commit will hold.** The names the tools use in the game (`paintState` with `full`, `page.ground`, `inward.ribbon` with `id` and `kind`, the `fan-` names) are not on another task's added lines, as far as the diffs show. No other task has to land first.

## Defects

1. **fix-next-round. `tools/playserver.mjs:463` (and 462).** A run with `--drive 1` writes its JSON report as an ordinary blind play-test: protocol "blind", the persona, and a pass for "the play-test stayed blind until the reveal". Nothing in it says `--drive`. `tools/lib/report.mjs:42-45` also copies it to `quality/<build>/playserver-blind-<persona>-<input>.json`. State that goes wrong: a real tester "student" plays a build at the keyboard, then somebody runs a drive on the same build with the same persona (`drive9.sh` uses student). The real tester's file is overwritten by the drive's. Mend: put `drive: true` in the JSON and "drive" in the tool's name.
2. **nit. `tools/playtest/first-level.mjs:97` with 93.** `goTo` stops pressing keys inside 0.5 m. With `near` below about 0.4, for example `{"walk":[x,z],"near":0.3}`, he stands 0.45 m off, never moves again, and the answer is NOT THERE. With `must` the rest of the list is skipped. The default of 0.6 is fine.
3. **nit. `tools/harness.mjs:60`.** `--resume 1` now always asks for the installed Chrome. On a machine with only Playwright's own browser, resuming fails where it worked before. His PC is fine.
4. **nit. `tools/playserver.mjs:7-40`.** The usage text at the top does not name `--drive` or `goTo`; only `drive.mjs` does.

## Not verified

- `drive9`, the run meant to prove the new walk, the line at the gap and the words at the ring, had not started: its log ends at 01:17 still waiting for the lane. The new walk has never been seen working through the server.
- The words at his ring (R6), the fan inside the picture (R15) and more than eight lines in order (R4) were never seen in the game, by the notes' own account.
- The old game's paths (`--level old`), which share some changed lines, were not run.
- Whether `say` in `drive.mjs` is right when his say line is already open: it presses Enter first, which would send an empty line.
- The interviewer's intent (`first-level-intent.json`) is committed already and is still marked DRAFT. The supervisor must read it before a real play-test.
- No fresh player has played.

No secret was found. No story fact or spoken line was added or reworded.

## Second reader

Judged by reading only. Nothing was run. Paths start with experiments/bellweather-arcade/.

1. **Holds.** `tools/playserver.mjs:462-463`. `DRIVE` is used only at line 270 (the act) and line 446 (`report.md`). The JSON says protocol "blind", names the persona and adds the "stayed blind" pass. `tools/lib/report.mjs:45` names the copy by tool, persona and input only, and `drive9.sh` does use `--persona student --input keyboard`. On one build a drive overwrites a real student's file. `tools/quality.mjs` would then count the drive's results.
2. **Holds (nit).** `tools/playtest/first-level.mjs:93,97`. `steer` returns before pressing a key inside 0.5 m. With `near` 0.3 and him 0.45 m off, the loop ends after 13 still turns, and 0.45 is not under 0.4: NOT THERE. The default 0.6 is fine.
3. **Holds (nit).** `tools/harness.mjs:60`. `--resume 1` sets `VL_NO_GAME`, which asks for the installed Chrome with no fallback. It is on purpose: the notes say Playwright's own browser is not on this PC. No harm here.
4. **Holds (nit).** `tools/playserver.mjs:7-40`. Neither `--drive` nor `goTo` is in the usage text. Only `drive.mjs` names them.

### The special points

- **Walk only with `--drive 1`:** holds. Line 270 refuses `goTo` with the same words as any unknown action. No page in `tools/playtest/*.md` names it.
- **The report says so at its top:** holds for `report.md` written by the driven server itself. It fails after `--resume 1` (Missed, 1).
- **Leak guard:** stands. `tools/lib/leak.mjs` has no diff. The "met" list got stricter for half-written painted lines and for fan words outside the picture.
- **BP1 in src:** `play-problems.ts` is QM1's line (2.5 m at the gap), `trap-place.ts` is TS4's comment, `dream.ts` is QM2's mend of the dead keyboard. All three only quote a BP1 defect number. None is BP1's to stage.

## Staging risks

- None found in the eight known files. Every hunk is BP1's, and no diff is a whole-file line-ending change. Many lines carry no mark, so stage these files whole, not by mark.
- Imports are safe. `bp1-wrong.mjs` uses `lookAt` and `face` of `tools/probes/lib/player.mjs`; that file has a diff, but neither name is on a changed line. `page.ground`, the ring's `ribbon` and `paintState` are not on another task's added lines either. Depends on nothing.
- `TASK-BP1-NOTES.md` is outside the status list, so I cannot say whether it is new or changed. Read whole: no secret.

## Missed

1. **`tools/playserver.mjs:78` and `446` (mend next round).** The "Not a play-test" line hangs on the switch, not on the run. Start a run with `--drive 1`, then open its folder again with `--resume 1` and no `--drive`: `end` writes `report.md` anew without the line, though the play log holds `goTo` acts. BP1 has resumed a driven run before (a copy of `drive4`). Mend: write the drive into `playlog.jsonl` and read it back.
2. **`tools/playtest/drive.mjs:1-9` with `playserver.mjs:446` (note).** A list with no `walk` runs without `--drive 1`, as `drive1` to `drive7` did. Its report then reads as a real blind play-test. `drive.mjs` neither asks for the switch nor warns.
3. **`tools/playserver.mjs:374` (nit).** `trace()` prints every painted line, also those marked `told: false` because they were not yet written out. `interviewer.md` tells the interviewer that the trace shows what was on the screen. So it can ask about a line the tester had only half seen. The guard still refuses design words the tester has not met.

Not verified by reading: the walk, the ring's words and the fan rule at work in the game. `drive9.log` was still waiting for the lane at 01:21.

**Final verdict: land-with-notes.** Tools only; defect 1 and Missed 1 should be mended before a driven run and a real tester share a build.
