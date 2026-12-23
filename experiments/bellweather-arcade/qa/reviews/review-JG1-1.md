# JG1: review for landing (24 December 2026)

**Verdict: land with notes.** The new files can land as code nothing calls. They need nothing from an unlanded task. Do not wire them into `src/main.ts` until D1, D2 and D3 below are settled. `src/city/ride-place.ts` is RD1's file and stays out of this landing.

Judged by reading only. No program was started.

## What I read and looked at

- `TASK-JG1-NOTES.md`, `docs/briefs/task-JG1.md`, `_scratch_review/jg1/report-1.txt`.
- Whole: `src/kit/leap.ts`, `src/kit/leap-ask.ts`, `src/city/leap-place.ts`, `src/worlds/first-words-leap.ts`, `src/city/ride-place.ts`, `tools/leap-table.mjs`, `tools/probes/jg1-wire.py`, `jg1-build.sh`, `jg1-play.cmd`, `jg1-look.mjs`, `jg1-logic.mjs`, `jg1-all.sh`. First lines only: `jg1-lab.mjs`. Not opened: `jg1-curves.py`, `jg1-sheet.py`.
- JG1's own logs: `lab-asks.txt`, `logic.txt`, `look-1920.txt`, `look-844.txt`, `table-new.txt`, `tc/fly.txt`, `tsc-tree2.txt`.
- The parts of `main.ts`, `facade.ts`, `play.ts`, `pieces-place.ts`, `way-out.ts`, `letter-blocks.ts`, `dream.ts`, `gamepad.ts`, `hands.ts`, `rd1-split-wire.py` and `jb1-glue.py` that the leap touches.

`INDEX.txt` names JG1 on no changed known file, so there are no hunks to split.

### Sheets

- `quality/jg1/glide-ideas.jpg`: Zip gliding with flake wings, with the scarf as a sail, and with both, from behind and from the front, on plain blocks. It bears out the notes. It is a lab page, not the game.
- `quality/jg1/lab-jump.jpg`: one jump in six stills, with a shadow that shrinks as he rises. It bears out the notes. His head leaves the picture at the top, but the lens is the lab's.
- `quality/jg1/curves.jpg`: height over time and distance, 1.19 m up, 2.8 m walking, 6.7 m kept open. It agrees with the numbers in the notes.

There is no sheet of the leap in the real game.

## Runs that ended and are not in the notes

The notes still call these "queued". Both used the older build `b-f35777704e6b`, not today's text.

- **Logic run, 844x390, Intel chip, ended 01:12: 11 of 17 yes.** All seven key checks passed (Space, Space kept, F for the chest, three of `leapkeys=walk`, typing). Six touch checks said NO:
  - the flick standing, and the flick left down: no ask was heard;
  - the flick while walking: he did leap, but the check also wanted him to have moved, and he had not;
  - the second finger: no ask was heard;
  - the two edge checks: he stopped at x 7.12 and never reached the rail.
  The headless lab page passed 19 of 19, so the phone's ways are unproven in the game. The run does not say why they failed.
- **Look run, 1920x1080, RTX, ended 01:07.** Its log shows the jump and the short glide happening. The steps "on the rail", "missed" and "brought back" were all logged with him on the paving at height 0, so those stills do not show what their names say. Two wing steps did have him out over the air (x 10.6 and 10.9).
- **Look run, 844x390:** still waiting for the lock in the log I read.

## Files

| File | Whose | Land? | Why |
|---|---|---|---|
| `src/kit/leap.ts` | JG1 | whole | Imports nothing. Names nobody and no place of this game. |
| `src/kit/leap-ask.ts` | JG1 | whole | Imports nothing. Names nobody and no place of this game. |
| `src/city/leap-place.ts` | JG1 | whole | Nothing imports it. All it imports is JG1's own or already committed. |
| `src/worlds/first-words-leap.ts` | JG1 | whole | Data. Imports types from `leap.ts` only. |
| `tools/leap-table.mjs` | JG1 | whole | Tool. |
| `tools/probes/jg1-*` (ten files) | JG1 | whole | Tools. `jg1-leap-place.ts` is a two-line pointer to the moved file. |
| `docs/briefs/task-JG1.md`, `TASK-JG1-NOTES.md` | JG1 | whole | Papers. The notes should first get the run results above. |
| `src/city/ride-place.ts` | RD1 | **keep out** | RD1's file with one JG1 line (221). It imports `mount-ride`, `thing-body`, `first-words-rides` and `first-words-sky-room`, all RD1's and unlanded. |
| `tools/probes/feel-frames.mjs` | JB1 | keep out | Only mentions JG1. |
| `tools/probes/ft1-move.mjs` | FT1 | keep out | Only mentions JG1. |
| `tools/probes/hp1-leap-trial.json` | HP1 | keep out | HP1's, an empty list. |

**Imports.** `STRIDE_SPEEDS`, `createPad`, `useClipFiles` with `zipLeap`, and `OA_BEDS` stand in files that are neither new nor changed in the status lists, so they are committed. `zip-leap-clips.json` is on disk and not listed as new.

**Looser ties, not needed to compile.** `leap-place.ts` reads `__vlHigh` (HP1), `__vlExtraFloor` (RD1) and `__vlLeapTurned` (PB1) with `?.`, so it works without them.

## The special points

- **What teaches F: nothing.** I found no text or sign in `src` that names F or Space for the chest. Ledger JB1-D8 already says so. A player who learned Space for the wheel will jump instead. A held mouse press on his chest still opens the wheel, so nobody is locked out. With the wheel open, Space still makes the row.
- **Touch.** The free thumb flicks up 30 px within .2 s from open ground. By default the walking thumb also leaps by itself at an edge or a low thing. There is no button on the screen.
- **Who reads `__vlLeapTurned`.** `leap-place.ts` line 39 calls it. PB1's `way-out.ts` line 281 sets it.
- **Falling for ever: no, by reading.** 2.4 m under the ground he left, or 60 m away from it, he is brought back.
- **Landing in a wall.** Walls push him out. Made things are not solid or standable to the leap yet (JG1-D4, open). See also D3.
- **Film, scene, shell.** The opening film and a ride make the leap let go. No new leap starts in a film, in the run's `scene` phase, during a story shot, or with the line or the wheel open. The shut shell has a roof. A talk by itself does not stop a leap.
- **Leaving where the story needs him.** The wind turns him back at the gap and at the dark until each is solved. `fly.txt` shows this in plain node, from HP1's high stone too.
- **Story moves without input:** none found. The leap calls nothing that advances the story.

## Defects

None blocks landing, because nothing calls this code yet. D1 to D5 matter once it is wired.

**D1. Fix next round. A leap from a letter or a made thing starts from the paving.** `src/city/leap-place.ts` line 26 with `src/kit/leap.ts` line 165. On foot the leap only accepts ground up to .24 m (`step`) above the height it last knew. A fresh letter block is .56 m high (the default in `letter-blocks.ts` line 43). He steps on to one, the play lifts him, and the leap still believes he stands at .13. Space then starts the jump from .13, so he drops about half a metre into the letter as he takes off. The same happens on top of a thing he climbed with RD1's climber. `LEAP_PLACES` promises the opposite ("A letter is a step to jump from").

**D2. Fix next round. The flower-bridge game breaks when the wire goes in.** `tools/probes/jg1-wire.py` line 19 builds the leap wherever `facadeStudy` is on, and `lab=crossing` (`play-crossing.cmd`) is such a page. There the made bridge is floor only through `setExtraFloor` (`main.ts` line 1140), which the leap does not know, and nothing sets `__vlExtraFloor` on that page. He walks on to the bridge, the leap finds no ground, he falls and is carried back. Build the leap only where `level=city`, or give that page its height.

**D3. Fix next round. He can land where the walk refuses to stand.** `src/worlds/first-words-leap.ts` line 48 (`body: .3`) and `src/city/leap-place.ts` line 14. The walk uses .34 m and also the fillers between close solids (`fill` in `facade.ts` line 101). The leap uses .3 m and never reads `fill`. In the logic run he leapt to (1.7, 3.34), and the walk then reported "he stands where he may not walk". Two walks from about there ended 1.8 m short. I could not prove that the filler was the reason he stayed.

**D4. Fix next round. A quick flick is lost on a slow frame.** `src/kit/leap-ask.ts` lines 62 and 67. The flick is timed with the clock at the moment the page handles the touch, not with the touch's own time (`e.timeStamp`). A .1 s flick handled across a .2 s stall counts as too slow, and that finger can no longer leap. The logic run logged script stalls of 122 to 223 ms near these checks.

**D5. Fix next round. Nothing shows a player that F is his chest.** `src/kit/leap-ask.ts` lines 82 to 91. A player on keys in the shut shell holds Space for the wheel and only hops. Known as JB1-D8.

**D6. Nit. A second pad reader.** `src/city/leap-place.ts` line 44 makes its own `createPad()`. The brief says never a second reader, and HN1's `src/hands.ts` line 224 offers `held(b)`.

**D7. Nit. The notes are behind.** `TASK-JG1-NOTES.md`, "Done", still calls the runs queued. The 11 of 17 and the six NOs should be written down.

**For the owner's hand, not a fault:** with the default `leapthumb=both`, a thumb pushed fully at a bed or a rail leaps by itself after .1 s and opens if it stays pushed. The notes say so too.

## The wire script

Every text it looks for that I checked in today's `main.ts` is there. After RD1 it needs JB1's glue (`jb1-glue.py jg1`), because RD1 changes the start of `move`.

I looked for a value read before it is made and found none. `leapPlace` is built just before the stick. `ridePos`, `title` and `story` are made further down, but they are only read when a key, a finger or a frame asks, and there is no wait between the two places.

## Not verified

- That the files compile: `tsc-tree2.txt` is empty, which fits a clean check, but I do not know which text it was run on.
- The leap in the real game as a picture, at either size. I did not open the raw stills.
- A real thumb, a real pad, speed, sound and frame cost.
- Today's text in any window by JG1's own runs: the shorter reach, `bring`, the turn after a second, the streaks and both thumbs together. JB1's joined build has the leap in it, but I did not check which of these its walk used.
- Rail and bed heights in the data against the drawn ones.
- Whether he can leap at the Gate between the white and the name.
- Whether `quality/jg1/` and `TASK-JG1-NOTES.md` are already known to git: the status lists do not cover them.

No secret or email address was seen in what I read. No voiced line is changed, and there are no new spoken lines or story facts.

## Second reader

Judged by reading only. No program was started. All defects below matter only once the leap is wired; nothing calls this code today.

- **D1, a leap from a letter starts from the paving: holds.** `play.ts` 759 lifts him in one step to the block's top (.56 m). `leap.ts` 165 asks only up to `stand + step` (.13 + .24 = .37), so `own` in `leap-place.ts` 26 answers null and `stand` stays .13. The rise then starts at .13. `own` also answers null while he is up, so he cannot land on a letter either.
- **D2, the flower-bridge game breaks: holds.** `play-local.cmd` 20 opens it with `study=facade`, so the wire builds the leap. The bridge is floor only through `setExtraFloor` (`main.ts` 1140). RD1's wire sets `__vlExtraFloor` for its own bridge only (`rd1-split-wire.py` 130). `leap.ts` 165 and 166 then make him fall. Not run.
- **D3, he can land where the walk refuses to stand: holds.** The width part is now seen in JG1's own log: `look-1920.txt` line 190 has a landing at x 8.42. That is the rail's face (8.72) less .3. The walk stops at 8.38 (less .34). There the next push moves him .04 m (`main.ts` 889, P1-Y4), so that case is small. The filler part stays unproven.
- **D4, a flick is lost on a slow frame: holds, but narrow.** `leap-ask.ts` 62 and 67 use the clock at handling time. It goes wrong only when the stall falls between the finger's down and its move. It is not shown to be why the two standing flicks failed: the frames round them were 35 to 63 ms.
- **D5, nothing shows F: holds.** `leap-ask.ts` 83 to 87. Space is taken before `pieces-place.ts` 276 hears it. With the wheel open or a line open, `may()` is false and Space works as before.
- **D6, a second pad reader: holds (nit).** `leap-place.ts` 44. `src/hands.ts` 223 and 224 were made for this call.
- **D7, the notes are behind: holds (nit).** `TASK-JG1-NOTES.md` 102.

## Staging risks

- No known file carries a JG1 line, so there is no hunk to split and no line-ending change to fear.
- All imports of the four `src` files are JG1's own or committed: `createPad`, `useClipFiles` with `zipLeap`, `OA_BEDS`, `STRIDE_SPEEDS`. None of those files is in the status list. The four files must land together.
- `src/city/ride-place.ts` is RD1's. Keep it out.
- `TASK-JG1-NOTES.md` and `quality/jg1/` are not covered by the status lists. Check them by hand when staging.
- `tools/probes/__pycache__/` exists. Stage by exact name, not by folder.
- Kit rule: `leap.ts` and `leap-ask.ts` import nothing and name no person or place of this game.
- The wire script: every value it reads late (`ridePos`, `title`, `story`) is read inside a function, not while the leap is built. I found no value read before it is made. Its places in `move`, `lift` and the stick's line are in today's `main.ts`.

## Missed

1. **Fix next round. A quick about-turn on the stick is a leap.** `src/kit/leap-ask.ts` 110, with the default `leapthumb=both`. The rule means "let go and thrown again", but it only asks that the push fell under .15 and was full again within .2 s. A thumb that swings from full left to full right without lifting passes through the middle, so he jumps in open ground when the player only turned round. By the code; not run.
2. **Fix next round. The first push of the walking thumb after a key is a leap.** `src/kit/leap-ask.ts` 62. After a key the stick's zone is hidden (`style.css` 327) until the first touch has already landed on the picture. That finger counts as a free one, so a quick push up is a flick. This is what the logic run shows: the leap began at 125.6 s, .4 s before the second finger came down at 126.06 s. The review's reading ("he did leap, but had not moved") is therefore not right: two asks were counted, the first from the walking thumb. It touches laptops with a touch screen, not a plain phone.
3. **For the notes. The hidden stick is probably also why the second-finger check and both edge checks said NO.** Each came right after a walk made with keys (`tools/probes/jg1-logic.mjs` 29 to 31), and he did not move under the thumb. So at least three, probably four, of the six NOs are the probe's own fault and say nothing about a phone. The probe should touch once before it uses the stick. The two standing flicks stay unexplained.
4. **Note. The leap knows one floor height, .13.** `src/city/leap-place.ts` 29. On the old game's Loom and Chime isles (`setGround`, `story.ts` 813 and 1149, 5 m and 9 m up) Space would drop him to .13. Those isles are not in the first level. The same cure as D2 (build the leap only for the first level) settles both.

The special points: no button on the screen; no endless fall (`leap.ts` 147); no new leap in a film, a scene, a story shot, a ride or with the line or wheel open. A leap that is already up when a scene begins is not ended by the leap itself, except by the film, a ride or a move of more than .5 m. `__vlLeapTurned` is called in `leap-place.ts` 39 and set in PB1's `way-out.ts` 281.

Sheets: I saw `lab-jump.jpg` and `glide-ideas.jpg`. Both are plain lab blocks, not the game. In the jump his head is cut off at the top of three of the six stills.

Final verdict: land with notes. Do not wire it into `src/main.ts` before D1, D2, D3 and points 1 and 2 above are mended.
