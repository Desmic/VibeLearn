# UI1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing found by reading blocks it, and it waits for no other task. Take care with `src/main.ts`: the deletion hunk without a mark must go in with the rest (see below).

## What was read
The notes, the index, the status list, all UI1 diffs whole, `src/lost-screen.ts` and `src/title-first.ts` whole, the parts of `src/main.ts`, `src/quality.ts`, `src/style.css`, `src/kit/air-letters.ts`, `src/film/lab-first.ts`, `src/title.ts` and `tools/hosted/level.js` that these lines touch, SV1's notes, the inbox, ledger rows PH1-R17, R24 and R26. Sheets looked at: round3-844, round4-final, round4-back-844, round4-auto-844, round4-lines-844, round4-stroke-end. The brief was not read. Nothing was run.

## Files
Paths are inside `experiments/bellweather-arcade/`.

| File | How to stage | Why |
|---|---|---|
| `index.html` | whole | One line. The only difference seen is the caret, 12.6em to 14.3em, with UI1's mark. The other marks on it are old. No request, address or key is added |
| `src/lost-screen.ts` | whole | One hunk, `couldNotLoad()`. All UI1's |
| `src/title-first.ts` | whole | Three hunks (@@ -11, -24, -33), all UI1's |
| `src/style.css` | whole | All hunks UI1's. Unmarked lines belong to the same settings page. Several lines only gain a mark |
| `src/main.ts` | by mark | Shared with CM2 and a ZM1 line, see below |
| `src/kit/air-letters.ts` | by mark | UI1: @@ -138, -148, -165 (`paintRow` only). The rest is SB3's. No hunk mixes the two |
| `src/hud-world.ts` | by mark | UI1: @@ -616 only, two lines that gain only a mark. The rest is SB3's |
| `tools/probes/ui1-all.sh`, `ui1-keys.mjs`, `ui1-lost.mjs`, `ui1-mock.mjs`, `ui1-sheet.py`, `ui1-lines.mjs` | whole | UI1's own. `ui1-lines.mjs` is new |

### `src/main.ts`, hunk by hunk
- UI1 alone: @@ -107, -151, -1254, -1376, **-1386**, -1505, -1515.
- **@@ -1386 only removes lines, so it has no mark.** It takes out the old lost-graphics listeners. If it is left out while @@ -151 goes in, `lostAt` and `lostTimer` are declared twice and the file does not compile.
- Mixed: @@ -240. The `zipV3Load` line (marked ZM1, makes v5 the default Zip) is not UI1's. The `couldNotLoad()` line is UI1's. An unchanged line stands between them, so they can be staged apart.
- CM2's: @@ -98, -596, -622, -651, -678, -1128, -1205, -1417. Keep out.

## What a commit will hold
- `couldNotLoad` is new in `src/lost-screen.ts`: that file and `main.ts` go in together.
- 14.3em already stands in the committed `src/film/lab-first.ts` (line 55; it is not on a changed line of that file's diff). No wait for FS1.
- `LEVEL`, `logicRun`, `openGame`, `takeLock` and `offlineChromeArgs`, used by the probes, are not on changed lines.
- SV1 needs UI1, not the other way: SV1's script calls `couldNotLoad()`.

## The special points
- **PH1-R17: mended by reading.** `quality=auto` with `auto=medium` or `auto=high` now brings the title first, and `quality.ts` measures nothing then. The early title is on round4-final at both sizes.
- **PH1-R24: mended.** The new words are true for a browser with no 3D at all. Seen on round4-final at both sizes.
- **PH1-R26 and FS1-R10:** the caret line mends them when it lands.
- **SV1's two lines in `src/lost-screen.ts`:** line 1 (the import becomes `savedGame`) and line 9 (`kept` becomes `!!savedGame()`). Both are committed lines today, unchanged in this diff. SV1's version replaces them later. Nothing of UI1's present diff has to wait.

## Words a player can meet
On the lab's green monitor:
- "The picture dropped out. Bringing it back…"
- "The picture didn't come back by itself." / "Reload the game"
- "The game could not load." / "Try again"
- "This browser is not giving the game any 3D graphics." / "Try again" / "Try again, restart the browser, or turn on hardware acceleration in its settings."

In Settings: "Changing graphics reloads the scene." and "Auto chose Medium. Changing graphics reloads."

They are plain, true and not talking down. The first two groups read as the lab's screen. The 3D one has to name the browser, and its small line repeats "Try again" under the button. No spoken line changed and no story fact was invented.

## Defects
1. **Fix next round. `src/main.ts` 168 to 178.** The city fails to build, so "The game could not load." and its button stand. If the graphics are then lost and given back, line 168 writes over the message and line 178 clears it. The load is already dead, so a black page with a blinking caret stays for ever, with no button. The same happens if the graphics are lost during the build, the build then fails, and they come back. The committed code listened only after the build, so it could not do this. Mend: remember that the load failed, and put that message back. The notes mention the clearing, not this result.
2. **Nit, older than UI1. `src/main.ts` 1544, `src/quality.ts` 122 to 146.** The new wait stands before the measuring on a first Auto visit, not after it. Graphics lost during the measuring make the test drawings cost almost nothing, so High is chosen, kept, and the page opens again on High. By reading only.
3. **Nit. `tools/probes/ui1-mock.mjs` 33.** The layout mock still shows the old "switched off 3D graphics" words.

Known and not UI1's: UI1-D5 (long lines fade and change place) is with SB3.

## Not verified
- Nothing was built, type-checked or run on what the commit will hold. The worker's builds also held other tasks' lines.
- That `index.html` differs in the caret alone was judged by reading two very long lines, not by a machine.
- The probe's "all pass" is the worker's word. The logs were not read.
- "Could not load" called during the load was seen by the worker at 844 only. A real driver reset was not tried, nor a phone.
- Things drawn once on the graphics card during the load, other than the sky's reflection, may stay dark after a loss.
- `quality/` and the notes file are not in the status list, so whether the sheets are committed is unknown.

## Second reader

By reading only. Nothing was built or run. Paths are inside `experiments/bellweather-arcade/`.

1. **`src/main.ts` 168 to 178, "could not load" is wiped: holds.** Both listeners are set at line 166, before `buildWorld` (264). When it throws, `couldNotLoad()` shows the message and the module ends, so `drawn` stays false for ever. A later loss writes over the message (168); the return puts back the bare caret and takes away the click and `data-held` (178). Nothing is left to go on. Rare: it needs two failures in one load. Fix next round.
2. **`src/main.ts` 1544, loss during the first-visit measuring: holds, as a nit.** Lost, the timer queries give fewer than 3 times, so `autoBenchmark` falls to its second way (`src/quality.ts` 138), where drawing costs about nothing. The tier becomes High (not on a phone) and is stored (144). Older than UI1; the new wait only covers a loss before the measuring.
3. **`tools/probes/ui1-mock.mjs` 33, old words: holds, as a nit.** The line was edited in this diff and still says "switched off 3D graphics".

## Staging risks
- `src/main.ts`, the hunk that only removes the old listeners (@@ -1386): the first review says it carries no mark. That is true of added lines only. `tools/landing/stage.py` also reads removed lines, and these carry `task UI1` and `task WL1`. So staging UI1 takes it by itself, as it must. But staging WL1 by mark before UI1 would take it too, and the game would then have no answer to lost graphics. Land UI1 first.
- `src/main.ts`, @@ -240: the `zipV3Load` line is ZM1's and changes the default Zip. An unchanged line parts it from UI1's `couldNotLoad()` line, so stage.py (no context lines) sees two hunks.
- `src/main.ts` and `src/lost-screen.ts` must go in together (`couldNotLoad` is new).
- `src/kit/air-letters.ts`, `src/hud-world.ts`: by mark. No hunk mixes UI1 with SB3. UI1's lines use only names that are committed; `./kit/hand` is SB3's import and stays out.
- `index.html`: whole. Only the caret differs as far as the eye can tell: 12.6em to 14.3em. `src/film/lab-first.ts` 55 already has 14.3em in the commit. No new request, address or key.
- `src/style.css`, `src/title-first.ts`, `src/lost-screen.ts`, the probes: whole, no foreign line, no whole-file line-ending change.
- UI1 waits for nobody. MI1 waits for UI1: `src/city/mira-welcome.ts` 8 (new file) imports `couldNotLoad`. SV1's script needs it too.
- SV1's two lines in `src/lost-screen.ts` are 1 (the import becomes `savedGame`) and 9 (`kept` becomes `!!savedGame()`). They are not in this diff and must not land before SV1's `src/save.ts`.

## Missed
- `src/title-first.ts` 16: the early title on Auto comes only when the ADDRESS names the level (`auto=medium` or `auto=high`). On a computer, a kept Auto arrives as `quality=auto` alone (`tools/hosted/level.js` 9 to 11, `tools/serve-phone.mjs` 34 and 35), and Auto measured as Medium leaves `auto=measure` in the address (`src/main.ts` 1545). Both still open on the black page until the city is built. PH1-R17 (the phone link) is mended as it was asked. The state paragraph's "with graphics on Auto and the level already known" says too much: write "when the address names the level, as on the phone link".
- `src/main.ts` 1538 to 1540 with `src/title-first.ts` 14: the comment says a named Auto measures nothing. When the graphics card has changed since the last visit, the page is still opened again, so a press on the early title is lost. Already so for a named Low or Medium. Nit.
- `src/main.ts` 178 with `src/city/mira-welcome.ts` 325 (MI1's): called in play, the "could not load" message is also cleared when graphics are lost and given back, and MI1 says it once only. The same mend as defect 1 covers it. A note for MI1.
- PH1-R24 is mended: the new words are true in both cases (seen on `quality/ui1/round4-final.jpg`).
- Words: "The picture dropped out. Bringing it back…", "The picture didn't come back by itself." and "The game could not load." read as the lab's monitor. "This browser is not giving the game any 3D graphics." with "turn on hardware acceleration in its settings" is plain browser help inside the monitor's frame. It has to be. No hold.

## Final verdict
Land with notes: UI1 before WL1's, MI1's and SV1's pieces; defect 1 next round; correct the sentence on Auto in the state paragraph.
