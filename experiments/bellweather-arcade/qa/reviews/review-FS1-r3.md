# FS1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing blocks. One real defect for the next round (FS1-L1 below), one mend that is not connected yet, and the mend of the 10 s stop (FS1-D5) has no finished test run that I could find.

## What I read
- `TASK-FS1-NOTES.md`, the brief, ledger rows FS1-D2 to D5 and R12 to R18.
- Whole diffs: `sfx.ts`, `film/film-sound.ts`, `film/lab-first.ts`, `opening-film.ts`, `main.ts`, `film/cast.ts`, `index.html`, `title-first.ts`, `worlds/first-words-film.ts`, `tools/probes/fs1-start.mjs`.
- Whole files: the first four, `title-first.ts`, and the three new probes. `kit/soundscape.ts` lines 1 to 522 of 731.
- Run logs in `_scratch_review/fs1`: fk, fk2, hold, hold3, dev3. Three picture sheets in `quality/fs1/round3`.

## Files that can be staged whole
| file | why |
|---|---|
| src/sfx.ts | Both hunks (@@ -16 and @@ -30) are FS1's. The 44 unmarked lines are the bodies of its own helpers (answers, begin, first, renew, lose, find) or the changed `resume` calls. The three "MU1" marks are the defect's name (MU1-D2), not MU1's lines. |
| src/film/film-sound.ts | All hunks FS1's. The two unmarked lines are the `onNewSound` body and `return all`, under a marked comment. |
| src/film/lab-first.ts | All hunks FS1's. The unmarked lines are in the marked breath and `lifted` changes. |
| src/opening-film.ts | All hunks FS1's (R15, the mist after a wait). The unmarked lines are part of it. |
| tools/probes/fs1-start.mjs | FS1's own probe. |
| tools/probes/fs1-device.mjs, fs1-hold-device.mjs, fs1-window.py | New, FS1's. They only touch the test's own Chrome. |

No hunk mixes two tasks. No line-ending noise. No secret seen.

## Files to keep out of FS1's commit
- `src/main.ts`: the five FS1 marks are old marks or defect names on lines UI1 rewrote. No hunk is FS1's.
- `src/film/cast.ts`: the one FS1 mark is a defect name (FS1-R9) on HA1's line.
- `index.html`: UI1's line, made for FS1-R10. The committed `lab-first.ts` already has 14.3em, so it should land soon, but nothing here needs it to work.
- `src/title-first.ts`: UI1's.

## Dependencies
None. `onNewSound` is defined in `sfx.ts` and used in `film-sound.ts`: land those two together. The other way round, SD1's `src/city/living-sounds.ts` needs `onNewSound`, so SD1 needs FS1.

## The first key (FS1-D5)
The path: `keydown` (sfx.ts:94) -> `ensure()` (70) -> a context made on no device (72) -> `begin()` (42), not awaited -> `return`. `begin` starts a silent `<audio>` and looks at it every 40 ms (34 to 40). Only after it has played does it call `setSinkId('')`. After 1.2 s the clock goes on unheard. Nothing in the handler waits for the device, and nothing awaited holds a frame.

FS1's measurements (hold.log) support the design: with the device stuck, `new AudioContext()` held the page 10,007 ms, a context on no device 1 ms, a silent `<audio>` 2 ms.

What is left: `find()` (64) and the plain-http path (72) make an ordinary context just after the device has answered. That held 62 to 460 ms in the log. It could hold 10 s only if the device died in between.

Not proven: in `fk.log` the sound was already running before "the first key", so those runs do not test the first key. The probe was then corrected; `fk2.log` has the old code (a 10,022 ms stop) and no run of the new code.

## Defects
1. **FS1-L1, fix next round. `src/film/film-sound.ts:226` (with 157 and 229).** `stop()` returns at `if (!A) return` before it reaches `roomEnd()`, so `labAsked` is not cleared when there is no sound yet. When the sound arrives, `onNewSound` calls `all.lab(labAsked)` and the lab's light voices start in play, with nothing to end them. How: Chrome on a plain http address (no `setSinkId`), the film opened with `title=0`, and the first touch is the one that skips during the lab (allowed from 2.5 s; the room is ended only at 6.45 s). Also after the title, if the device has not answered by the skip. Not on https or localhost, where `A` exists from the start. Mend: `labAsked = null` before the return in `stop()`.
2. **FS1-L2, nit. `src/film/lab-first.ts:181`.** `lifted(begin)` is the mend for FS1-R13, but the only caller (`title-first.ts:31`) still calls `g.resume(...)` and then `lab.lifted()`. A saved game still runs up to about 3 s behind the dark. Row R13 stays open. The line for UI1's file: `act(g => lab.lifted(() => { if (saved) g.resume(saved.at); }))`.
3. **FS1-L3, nit. `src/sfx.ts:71`.** On plain http in Chrome the first touch has no context, so the sound of that touch (the click on Start) is never heard, and `title-first.ts:27` asks for the title's room once, in vain.
4. **FS1-L4, nit. `TASK-FS1-NOTES.md`.** It has no section on the third round (R13, R15 to R18) or on the first key. The build and results are not written down.

## Standing points
No new spoken lines, no reworded lines, no new story facts, no new buttons, no kit file changed. The picture change (mist, breath) is code and one number in the film's own file; fine.

## What the sheets show
- `handover-1920-window.jpg`: one disc, no second disc inside; a blank cream frame around 66.1 s, the city faint from 66.6 and plain by about 67.5.
- `breath-844-before-above-after-below.jpg`: the grey dot is gone, the point stays bright.
- `lift-844-film.jpg`: the dark lifts over about 1.5 s; "call Mira" comes after the place is there.

## Not verified
- The new first-key code with a stuck device, and in the game itself.
- Phones and browsers other than Chrome. If a phone's Chrome refuses a context on no device, `ensure()` returns null each time and the game is silent.
- Loudness or how any of it sounds.
- Types and build: I ran nothing, and found no log that names a passing build of these exact lines.
- FS1-D2 (typing standing still): I did not open the window recording.

## Second reader

- **FS1-L1, `src/film/film-sound.ts:226`: holds, but narrower than written.** `stop()` does return before `roomEnd()`, and line 229 then starts the lab again. But after a skip, `finish()` (`src/opening-film.ts:224`) calls `sound.stop(1.2)` again about 2.3 s later. A device that answers "a moment later" is therefore ended at the hand-over: the lab is only heard for up to about 2 s behind the skip. The voices stay for good only if the device answers after the hand-over. Plain http in Chrome only. Mend as proposed. Fix next round, not a hold.
- **FS1-L2, `src/film/lab-first.ts:181`: holds.** The only caller (`src/title-first.ts:31`) passes nothing. Continue behaves as it does in the committed game; nothing gets worse. FS1-R13 stays open.
- **FS1-L3, `src/sfx.ts:71`: holds.** No context exists until the device answers, so that touch's sound and the title's one request for the room (`title-first.ts:27`) are lost on plain http.
- **FS1-L4, `TASK-FS1-NOTES.md`: holds.** The notes end at the MU1-D2 section. Nothing on FS1-R13, R15 to R18 or the first key. Line 90 is also out of date: it says `film-sound.ts` takes `A` once and stays silent; it now takes the new one.

### The first key (FS1-D5)
The mend is in `src/sfx.ts`, marked "task FS1, first key". Path: `keydown` (94) -> `ensure()` (70) -> `void begin(ctx)` (75) -> back. Nothing is awaited in the handler. In Chrome the device is opened only after a silent `<audio>` has played.

**There is now a finished test run of it; the first review says there is none.** `_scratch_review/fs1/fk2.log` has gone on since:
- landed code, device stuck: longest stop 10,022 ms, and still no sound at the end;
- new code, device stuck: 13 ms at the first key, 601 ms at most later; on the device again by the second look after it was let go;
- new code, device well: 13 ms at the key;
- new code, plain http, device stuck: 14 ms at the key; sound after it was let go.

This is `sfx.js` alone in a headless, muted Chrome, not the game. The compiled file it ran (`fs1/mock/src/sfx.js`) has the first-key code. The full game build in `fs1/game-a/out` does not have it yet.

## Staging risks
- `src/sfx.ts`: two hunks, both FS1's. The unmarked lines are the bodies of its own helpers. "MU1" there is a defect's name. No line-ending change.
- `src/film/film-sound.ts`, `src/film/lab-first.ts`, `src/opening-film.ts`: every hunk is FS1's. Every name they import is in committed text, except `onNewSound`, which is in FS1's own `sfx.ts`. Land `sfx.ts` and `film-sound.ts` together.
- `tools/probes/fs1-start.mjs`: FS1's. It imports `AFTER_WAIT` from FS1's own `opening-film.ts`.
- The three new probes are FS1's. `tools/lib/offline-chrome.mjs`, which two of them use, is not in the status list, so it is committed. `fs1-window.py` needs numpy and cv2 on the PC.
- Keeping `main.ts`, `film/cast.ts`, `index.html` and `title-first.ts` out is right. In `main.ts` the FS1 names sit on UI1's lines (FS1-R8).
- Other way round: SD1's new `src/city/living-sounds.ts:12` imports `onNewSound`. SD1 must not land before FS1.

## Missed
1. **`src/sfx.ts:33` and `:76`, fix next round: the first touch's own sound can be lost on https and localhost too.** The comment at 41 says the clock waits up to 1.2 s so that the first sounds are not lost. `fk2.log`, "NOW well", shows it does not: 0.3 s after the first key the clock already runs on no device, and 1.4 s after it is still there. Whatever sounds then is unheard, such as the click on Start. Likely cause, not proven: `ensure()` calls `up(ctx)` before any touch (line 76), and Chrome grants that waiting resume at the touch, whatever `opening` says.
2. **State paragraph, to correct:** it says the new code was checked by reading only. The run above now exists.
3. **No full game build holds these lines**, as far as I could find. Types, the build and the first key in the game itself are unchecked. The supervisor should run the type check on the staged tree before the commit.

Not verified by reading: how it sounds, phones, other browsers, the picture sheets.

**Final verdict: land with notes.**
