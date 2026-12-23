# PH1, third round: review for landing (24 December 2026)

Verdict: **land**. Eleven files, all safe to stage whole. `index.html` and `src/lost-screen.ts` stay out: their changes are UI1's.

## What I read

The notes, the brief, the second round's review and follow-up letter, the full diffs of the eight changed files, `tools/build-hosted.py`,
`render.yaml`, the parts of `src/main.ts` that use the failure screen, `f3-log.txt`, the server table and the two pretended Wi-Fi texts.
I opened one sheet, `f3-not-loaded-844x390.jpg`. Three git reads were made; nothing was run.

## Files to land whole (under experiments/bellweather-arcade/)

- `tools/serve-phone.mjs`: R19 (says so when the main file never arrives), R20 (the Wi-Fi watch), R22 (marks). Only PH1's.
- `tools/hosted/level.js`: R21, one hunk, inside the last-resort branch. The rest of the file landed earlier.
- `tools/probes/ph1-server.mjs`: marks and one new row for R19.
- `tools/probes/ph1-f2.mjs`: a real change, not only line ends: the new `F2_ONLY=lost` run and a page-address option. The line-ends remark in
  the notes is about an older edit (13:10, second round).
- `tools/probes/ph1-page.mjs`: the walk by the W key on a computer (R23).
- `TASK-PH1-NOTES.md`: the third round's section and two small rewordings.
- `quality/ph1/`: the four f3 sheets and `f3-log.txt` (new; the notes cite the log).

## Files to keep out

- `index.html`: one changed place, the caret's left edge from 12.6em to 14.3em, marked `(task UI1, for FS1-R10)`.
- `src/lost-screen.ts`: one added block, `couldNotLoad`, marked `(task UI1)`. PH1 does not call it; it calls `noPicture`, already landed.
- `tools/build.sh` and the other changed probes: no PH1 mark in build.sh; the probes carry other tasks' names.

PH1 does not need UI1's two files in order to work. Its failure line uses 14.3em, so until UI1's `index.html` lands it starts slightly left of the
old caret. That is only looks.

## The five questions

1. **Whose hunks.** As above. `level.js` is all PH1's; no SV1 or FS1 lines are in any file to be landed.
2. **A touch opens the page again.** It cannot loop: the only reload in this path is in a click handler, so each one needs a touch.
   It cannot fire during a good load: the phone's line comes from the main script tag's error event, which means that script or a file it
   needs at once has failed, so the game never starts. Both paths also do nothing if the game's own message is already up.
3. **The Wi-Fi watch.** "Back" is printed only when the original address is on this laptop again, and only after "no longer at the address" was
   printed. A drop shorter than six looks prints nothing. Two small gaps are listed under defects.
4. **Publishing.** Nothing here publishes. `render.yaml` has no change, and `tools/build-web.sh` calls `build-hosted.py` without `--level city`.
5. **Secrets.** I saw no key, email or personal detail in the diffs, and a pattern search of the main files found none. The addresses are
   loopback ones, Windows' standard hotspot address and one made-up example in a probe.

## Defects (both nits)

- `tools/serve-phone.mjs:173`: the check looks at the address only. If the laptop joins another network that gives it the same address, or the
  address belonged to a cable or the hotspot, the window still says "The Wi-Fi is back". It also does not ask its own server for the page
  before saying so. "The laptop is back at the same address." would always be true.
- `TASK-PH1-NOTES.md`, R19 line: "where the caret was" is exact only with UI1's `index.html`.

Already known and not PH1's to mend: PH1-D5 (town files missing, the game says nothing).

## Line endings

No file shows a whole-file line-ending change. `index.html` shows its whole text as changed because it is a single line; one value differs.
Git warns that the notes, `index.html` and `lost-screen.ts` will go from LF to CRLF in the working copy; that is not in the diff.

## Not verified

- A real phone, sound, the link at the laptop's own Wi-Fi address, a real Wi-Fi drop (only a pretended one), and whether the server
  still answers after a real adapter goes and returns.
- The claim that a 12 s drop said nothing: the two saved texts show no such drop, so they neither prove nor contradict it.
- A laptop going to sleep in mid-load.
- I did not open the other three sheets (the supervisor has), nor run the server table again.

---

## Second reader (24 Dec 2026, Claude Opus 5.6, read-only; asked to refute the first review)

Final verdict: **land, with notes.** No staging risk found.

Checked, and both hold:

- `tools/serve-phone.mjs:173`: confirmed in the code. `there` compares only `a.address` across every adapter from `os.networkInterfaces()`, with no adapter name and no `ask(address, port)`. `findNetwork` can also choose the laptop's hotspot or a cable, so the word Wi-Fi can be wrong. `window-pretend-back.txt` shows the line, but only with a pretended Wi-Fi. A nit; it does not hold the landing.
- `TASK-PH1-NOTES.md:9`: literally true until UI1's `index.html` lands, and milder than stated: the committed `src/film/lab-first.ts` already has `LEFT = '14.3em'`, so PH1's line starts at the landed left edge of the lab's lines, and it is `index.html`'s caret that lags. Looks only.

Missed by the first review (all nits, for the notes):

- `tools/serve-phone.mjs:40`: `onerror` on the main script tag fires when that file, or a file it statically imports, cannot be fetched. It does not fire when the script arrives and throws while starting. Such a throw outside `main.ts`'s own caught world build (`main.ts:265` calls `couldNotLoad`) would still leave the phone black. The hosted page covers this case through `game.catch` in `tools/hosted/level.js:20`; the phone link does not. Read in the code, not tried.
- `TASK-PH1-NOTES.md:14` cites `window-pretend-back.txt` and `window-pretend-gone.txt` for "a 12 s drop said nothing in both". Neither file records that a 12 s drop took place, so the claim cannot be checked from them. The code supports it (nothing is said before six missed looks, about 30 s).
- `TASK-PH1-NOTES.md:21` says the f3 sheets replace `quality/ph1/f2-all-blocked-844x390.jpg`, but that file is still in the folder and, by the notes, shows the old words. It is superseded and still there (deleting needs Desmic's word).

## Supervisor (24 Dec 2026)

Looked at all four `f3-` sheets. `f3-not-loaded-1920x1080.jpg` shows the new line ("> The game could not load. Try again."); its caption still reads `f2-all-blocked-1920x1080.jpg`, the probe's old name for the shot. Landed in batch B7 with these notes; `index.html`, `src/lost-screen.ts` and `tools/build.sh` stayed out. Not published.
