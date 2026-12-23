# HN1: review for landing (24 December 2026)

**Verdict: land with notes.** The new files can be committed whole. The game does not call them yet, so a player gets nothing from this commit. One microphone fault (D1 below) must be mended before `src/main.ts` calls `src/hands.ts`.

Judged by reading only. Nothing was run.

## What was read

- `TASK-HN1-NOTES.md`, the brief, `_scratch_review/hn1/report-1.txt`, `chain2.log`.
- Whole: `src/hands.ts`, `src/kit/gamepad.ts`, `src/kit/hold-to-talk.ts`, `src/kit/pinch.ts`, `src/worlds/first-words-hands.ts`, `src/kit/say-line.ts`, `src/dream/dream.ts`, and the diffs of the last two.
- Tools: `hands-table.mjs` and the seven `hn1-*` probes.

## The 8 "HN1" marks in say-line.ts and dream.ts are not HN1's lines

They read "(task SB3, HN1-D3)" and "(task QM2, HN1-D3)". HN1-D3 is the number of a fault HN1 found (no way to type on a phone). SB3 and QM2 wrote the mend. HN1 has no changed line in any known source file.

- `src/kit/say-line.ts`: all hunks are SB3's. Leave it to SB3.
- `src/dream/dream.ts`: all hunks are QM2's. The keyboard-mark lines are in the hunk `@@ -135,23 +135,26 @@`. Leave it to QM2.
- SB3 and QM2 should land together. `dream.ts` compiles without SB3. But SB3 without QM2 draws a small keyboard that does nothing when tapped.
- A staging tool that picks lines by "HN1" would pull pieces out of both. Do not stage these files for HN1.

## Files

Stage whole (all new, all HN1's):

- `src/hands.ts`: joins pad, keys, thumb and pinch to the game. Nothing imports it.
- `src/kit/gamepad.ts`: reads a pad. JG1's `src/city/leap-place.ts` line 7 imports it, so JG1 needs HN1.
- `src/kit/hold-to-talk.ts`, `src/kit/pinch.ts`: no name of this game's people or places.
- `src/worlds/first-words-hands.ts`: which button does what, as data.
- `tools/hands-table.mjs`, `tools/probes/hn1-build.sh`, `hn1-launch.mjs`, `hn1-pad.mjs`, `hn1-phone.mjs`, `hn1-play.cmd`, `hn1-serve.mjs`, `hn1-wire.py`.
- `TASK-HN1-NOTES.md`: HN1's own; the status list given does not cover it, so whether git knows it was not seen.

Keep out:

- `docs/briefs/task-HN1.md`: changed, but no diff of it was prepared, so the change was not seen.
- `src/kit/say-line.ts`, `src/dream/dream.ts`: SB3's and QM2's, as above.

## Imports

`three`, `kit/input-mode`, the `Joystick` type, `sfx` (`tap`, `pop`, `tick`, `hmm`) and `listen` are all in committed text. HN1 waits for nobody. The calls that are not there yet (`fanAt`, `ghostAt`, `usePad`) are optional in the code; without them no word is lit.

## The microphone, plainly

- It uses the browser's own speech recognition (`SpeechRecognition` / `webkitSpeechRecognition`), through `listen()` in `src/kit/say-line.ts`.
- **In Chrome the player's voice leaves the device: Chrome sends it to Google to be turned into text.** The game itself sends and stores no sound. It stores one flag in the browser, `bellweather.mic-used`.
- This is already so in the committed game: tapping the microphone mark on his line does it. HN1 adds three more ways to start it: RB, Tab, and a thumb held still for .45 s (only after the microphone has been used before).
- It is asked for only on the player's own action. It is meant to stop when the hold ends; D1 breaks that.
- Nothing in the files read tells the player where the sound goes.

## Defects

**D1. Listening can go on with nothing held.** `src/hands.ts` lines 120 and 122, with `src/kit/hold-to-talk.ts` line 55. Fix next round, and before the join.
Let go of RB and press it again before the first hold has finished (up to 1.4 s). `startTalk` sets `by = 'pad'`, then `talk.press()` finishes the old hold, whose `said` or `nothing` sets `by = null`. A new hold begins. On letting go, `endTalk` sees `by !== who` and returns. The recogniser is started again after every pause and keeps listening, and RB is refused because `talk.held` is true. It ends only when the window loses focus, the game pauses, a scene starts, the pad's owner speaks with the line shut, or the recogniser fails. If the line is open, overheard words pile up in it and are never sent. The owner's rule is that it listens only while held.
Mend: set `by = who` again after `press()` returns true, and read `before` after the old hold has finished.

**D2. The pad probe has a check that is out of date.** `tools/probes/hn1-pad.mjs` line 62 expects a held Space not to reach his chest. HN1 dropped that change, so on a build without JG1 the check fails although nothing is wrong. Nit.

**D3. The table names a file that is not committed.** `tools/hands-table.mjs` line 44 looks in `city/mira-welcome.ts` (MI1's, new). Until MI1 lands, a clean checkout prints "GONE" and exits 1. Nit.

## Standing points

- No permanent button. No new spoken line, no reworded line, no new fact of the world.
- Touch: HN1 adds two gestures on the open picture and no target. The two marks on his line are SB3's; each has a touch radius of at least 22 px, but they stand where the line stands, beside him, not near a thumb.
- `hn1-play.cmd` has Windows line endings, `hn1-build.sh` has Unix ones, as each needs.
- No secret was seen.

## Notes against the code

- True: nothing in the player's build changes; the pinch waits for 10 px; talking by thumb waits .45 s; one reader of the pad is offered.
- The one-reader point is not yet so on the other side: JG1's `leap-place.ts` line 44 makes its own pad with `createPad()`. That is JG1's to settle at the join.
- `chain2.log` ends at "table wired 1" (a failing exit code the notes do not mention; the table file on disk shows no missing piece). The pretend-pad run and the second phone check left no result.

## Not verified

- No button, stick, spoken phrase, pinch or launcher has been seen working in the game by anyone.
- A real pad, a real voice, a real phone, and whether a pad press alone wakes the sound.
- That it still compiles today: the last clean type check was 23 December, 22:57.
- That every line of `hn1-wire.py` still finds its place: only the `main.ts` import and stick lines were checked.

## Second reader

Judged by reading only. Nothing was run.

- **D1, listening goes on with nothing held (`src/hands.ts` 120, 122; `src/kit/hold-to-talk.ts` 55): holds.** While the old hold is ending, `talk.held` is false, so `startTalk` goes on. It sets `by`, then `press()` calls `finish()`, whose `said` or `nothing` sets `by = null`. The new hold begins. `endTalk` sees `by !== who` and returns. The proposed mend is not enough, see Missed 1.
- **D2, out-of-date chest key check (`tools/probes/hn1-pad.mjs` 62): holds.** `src/city/pieces-place.ts` 276 still answers a held Space, so the check fails on a build without JG1.
- **D3, the table names a file that is not committed (`tools/hands-table.mjs` 44): holds, and is wider than said.** See Missed 3.

## Staging risks

- `src/kit/say-line.ts` and `src/dream/dream.ts`: the "HN1-D3" marks are SB3's and QM2's lines. Do not pick them by the HN1 mark. SB3's mark on a phone does nothing without QM2's lines.
- `docs/briefs/task-HN1.md`: changed, no diff was prepared. Look before staging.
- `TASK-HN1-NOTES.md`: not in the status list. Check that git takes it as new.
- All other files are new and wholly HN1's. The five source files import only `three`, `kit/input-mode`, `kit/joystick`, `sfx`, `listen` and each other. `listen` stands in unchanged text. The tap, pop, tick and hmm sounds are on no changed line. The probes use `takeLock`, `openGame` with `prep`, and `LEVEL`, which are committed. No dependency found.

## The microphone

- It uses the browser's `SpeechRecognition` / `webkitSpeechRecognition` through `listen()`. In Chrome the voice goes to Google. The game keeps and sends no sound.
- It starts on RB, Tab, or a thumb held still for .45 s. The thumb works only after the microphone's mark was once tapped. A player who only rests a thumb to look at the picture then starts it without meaning to. The owner should know this before the join.
- No permanent button. HN1 adds no touch target.

## Missed

1. `src/hands.ts` 118 to 120: `door`, `mine` and `before` are also set before the old hold finishes. If the first hold had words, they are sent and his line shuts. The second hold goes on with the line shut, and its first heard words are dropped. So a quick second phrase is lost. Setting `by` again does not cure it: the old hold must be finished before anything is worked out for the new one.
2. `src/hands.ts` 199: the "microphone used" flag is stored as soon as the mark shows listening, before the browser has said yes or no. A player who taps the mark and refuses the microphone still gets the held-thumb gesture: each still thumb opens his line, shuts it and plays the "hmm" sound. Mend before the join: store it only when words are heard (line 108 does that already).
3. `tools/hands-table.mjs` 19, 43 and 47: three more pieces of source are on uncommitted lines: `openLine(e.pointerType !== 'mouse')` (QM2, `dream.ts`), `if (letter) { keyed = true;` and the Enter/Backspace line (SB3, `say-line.ts`). In a clean checkout they also print GONE until SB3 and QM2 land.

Not verified: that it compiles today, that every line of `hn1-wire.py` finds its place, line endings of the new files, and anything in a running game.

Final verdict: **land with notes**. Nothing calls `src/hands.ts` yet. D1 and Missed 1 and 2 must be mended before `src/main.ts` does.
