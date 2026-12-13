# Task P1-W: words a thumb can pick, shots that give the view back, and the open polish items

## Why
From today's reports (11 Dec), each one a thing a player meets in the first 20 minutes. Desmic's rule: no Stop 4 until the
first 20 minutes score 8+ (blind runs 43-48 all scored 7).
- **The wind words overlap.** P1-G measured (`/tmp/claude-0/P1G/wordgap2`, probe `/tmp/claude-0/P1G/_p1g_wordgap.mjs`):
  at 393x760 the skiff's two circling words stand within 44 px of each other about 97% of the time in one or more views,
  worst gap 1-7 px, with the old Zip and the new; at 844x390 up to 31-50% depending on the view. A thumb aimed at "rise"
  takes "sink". The flow test shows the same thing as a flake: `at the stone ... "sink" is still in reach` fails in about
  half the skiff runs because an earlier tap took "sink" (P1-G's notes: `TASK-P1G-NOTES.md`, "item (a): not fixed", with
  what was tried). The words' tap spheres are 0.85 m.
- **The camera target was missed.** Along blind run 48's path, unasked camera turns of 30 degrees or more went 14 -> 12;
  the target was half. Most left are directed story shots that come back to a new view, not the player's last one. The
  tester: "the camera swung on its own a lot".
- **Zip is 1.05 m now** (P1-Z, `ZIP_FORM`), and the story's shot camera heights still assume 1.75 m (P1-Z2's report: "not
  checked shot by shot"). From the default follow view he is small in the frame on the real GPU.
- **Cards over faces.** The Gate's card covers the Gate's own face at 393x760 (P1-L2 frames
  `/tmp/claude-0/P1L2/ev/shot-393/02-setup-gate-calls.png`); the lab's card overlaps the Loom console's header at 844x390
  (`/tmp/claude-0/P1L3/ev/flow-g-844/41-loom-loom-marks.png`). P1-V2 proposed pinning a speaker's card above the anchor's
  screen box.
- **Small ones:** the bard's and the great bell's boards get no close-up (P1-V2: their steps have no hint `show`);
  resuming at Chime Isle makes the Loom ring's rules at once (0.5-0.8 s; P1-L3); the ring's boss on Zip's chest reads
  like a short tube close up (P1-Z3).

Read first: `ENV4.md`, the notes files named above plus `TASK-P1V2-NOTES.md`, `TASK-P1Z-NOTES.md`, `TASK-P1L3-NOTES.md`,
`tools/pathprobe.mjs` (P1-G's measuring script: use it for before and after), `src/story.ts` and
`src/worlds/first-words-story.ts` (the wind words, the shots), `src/main.ts` (follow camera, shots' return), `src/guide.ts`
(cards), `src/sign-inset.ts`, `src/zip-rig.ts` (`ZIP_FORM`).

## What to build, in order (finish and verify each before the next)
1. **Measure first** with pathprobe and the word-gap probe on main (both sizes): word gaps, unasked turns by cause, Zip's
   share of the frame height in each directed shot, the two card overlaps (card box against the speaker's face box).
2. **Words a thumb can pick.** Any two tappable words in the world are at least 56 px apart on screen at 393x760 and
   844x390 whenever both are tappable (space their orbits and phases, fan them across the view on an upright phone, or
   let only the nearer one be tappable while the other dims), and each word's tap target is the word's own box plus
   12 px, not a 0.85 m sphere. Then make the flow test's skiff taps deterministic: with real separation the taps need no
   races; 10 skiff-segment runs at each size with 0 failures is the bar, on a machine at load 3 or more.
3. **Shots give the view back.** After a directed story shot the camera returns to the player's view from before the
   shot (yaw, pitch and zoom), unless Zip was moved more than 3 m by the story, in which case it frames him from behind
   as a fresh start. Target: unasked turns of 30 degrees or more along run 48's path at most 7 (from 12), counting the
   shot itself once and its return never.
4. **Shots framed for a 1.05 m Zip.** Every directed shot and the default follow view: Zip's head inside the frame with
   headroom, his share of the frame height in the follow view about 0.3 at 844x390 and 393x760 (today 0.28 and less),
   never clipped by the goal line or the stick. Use `ZIP_FORM`, one helper, no per-shot magic numbers.
5. **Cards never cover their speaker.** A speaker's card is placed clear of the speaker's face box (above it when there
   is room, beside it otherwise), and a lab cut-in never overlaps an open console's header: it waits or takes the other
   corner. Show both cases before and after at both sizes.
6. **The small ones:** hint `show` for the bard's and the great bell's steps so their boards come up close; the Loom
   ring's rules prepared in idle slices on resume; Zip's chest boss lower and bevelled so it reads as a seat for the
   ring, not a tube (a close frame before and after).

## Constraints
- Worktree `/tmp/claude-0/wt-p1w` (branch `p1w`, off main, see the launch note for the commit), scratch `/tmp/claude-0/P1W`.
  You are the only build worker running; the supervisor runs one blind play-test at a time under a game lock.
- Data over special cases. Keep each file's line endings (most are CRLF).
- Never two game instances per lock (`flock -n /tmp/claude-0/game.lock.1` or `.2`). The cloud machine has 2 cores: run
  one browser job at a time and poll it; commit after each finished part (the server restarted three times today).
- `npm run -s check` 18/18 (teachcheck 75 tests, 0 failing); the flow test at the default size and at 844x390
  `--reading` with no failures at all this time (baseline on main: 400/0 and 399/1, the 1 being the skiff tap race you
  are fixing). Any new or changed spoken line goes into the voice lines list.
- If a constraint cannot be met, stop and report; do not work around it.

## Report
Per file; commits; every number from part 1 before -> after; the 10-run skiff results at each size; frames you looked at
for each part at both sizes; flow and check results; not verified (a real thumb, a real phone, a real GPU); weak spots;
Proposed changes in their own section.
