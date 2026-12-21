# Task WO1 notes: the whole way from the Warden's trap to the Gate

Brief: `docs/briefs/task-WO1.md`. Worker: Opus, 21 Dec 2026 (evening), on the PC. No git changes.

## Setup
- Build copies: `bash tools/probes/wo1-build.sh <label>` -> `_scratch_review/wo1/game-<label>/out` (node_modules there is a
  JUNCTION to the game's own: never remove such a folder recursively; remove nothing).
- Runner: `bash tools/probes/wo1-run.sh <list>` (lock `_scratch_review/gamelock`, released to `gamelock-done-<time>-wo1`),
  muted (voices=0 music=0), RTX, High, live.
- Probe: `tools/probes/wo1-way.mjs` (same script before and after): `&run=warden&film=0` (the scene's own shortcut), the
  scene plays out, then only player moves: walking by the stick (w/a/s/d), looking, the hold (Space), the wheel
  (pieces.pick = a tap on a piece, Enter = a tap on his chest), the say line (dream.send), touches and ghost taps by the pool
  and the seal (what a tap does). Stills in `quality/wo1/<label>-<size>/`.
- Line endings: first-run.ts, play.ts, trap-place.ts, seal-place.ts LF; story.ts CRLF.

## Done
- read brief, ENVIRONMENT, AG1/AG2/OA1 notes, THE-WHOLE-GAME 2.11, DIRECTING.

- part 1 before: b0 (both sizes), b0w (path walker, 844; 1920 ran too), gate-b0-844, grid-b0 (walk grid on the way north).
- parts 2-4 code (b1 = b-ffdb84020f0c, built 20:34):
  - src/worlds/first-words-run.ts: `aloud` numbers (data).
  - src/first-run.ts: `zipPulse` opt; `regainSpeech` (1.2 s after the seal gives: zipVoice(false), play.regain(), ring
    pulse, wonder, the place's quiet to .82: a held breath); `aloud(toward, then)` (the first thing he says aloud: lens near
    his face, wonder, after .6 s the line/sound back with cadence+chime, delight, back to his own face); the play's onSaid
    and the Gate's answer both go through it (whichever is first); the after-phase quiet decay held while the breath is
    held; `run=gate` arms it too.
  - src/city/play.ts: `regain()` (phase back to 'all', madeCount >= 1, town voice stays away), `onSaid` hook in say().
  - src/story.ts (CRLF): zipPulse passed to the run; the left lanterns are never shown in the run (`beat !== 'run'`).
- WARNING (my mistake, repaired): a python write without encoding emptied src/first-run.ts at ~20:31; it was put back from
  `_scratch_review/wo1/game-b0/src/first-run.ts` (the working tree at 19:21, identical to HEAD + Astra's two hunks, which my
  20:27 read also showed) and my edits applied again with utf-8. Always open with encoding='utf-8', newline=''.

- b1 seen: in the 844 run the white came 4 s after his first word, across his delight (b1-844 35). Fix (b2,
  first-run.ts): the white waits until his first aloud moment has rested (`aloudUntil`, A.rest = 3.6 s).

## After (b1 = b-ffdb84020f0c, b2 = b1 + the white waits), 21:03-21:24, same probe, same machine, muted, RTX, High
Seconds from control back: b1 844 / b2 844 / b1 1920 (the 1920 run says nothing after the seal, so the Gate answer is his
first line aloud). Stills `quality/wo1/b1-844/`, `b2-844/`, `b1-1920/`, `gate-b1-844/`, `gate-b1-1920/`.
| step | before 844 / 1920 | after 844 (b1 / b2) / 1920 |
| --- | --- | --- |
| trap closed, control back | 2.8 / 3.8 | 2.8 / 2.8 / 3.6 |
| bell picture; at the seam; wheel | 17.5, 20.0, 21.6 / 21.5, 25.0, 27.4 | 17.3, 19.9, 21.5 / 17.7, 20.2, 21.9 / 21.0, 24.4, 26.6 |
| shell opening; open; page read | 24.8, 28.6, 31.8 / 32.1, 36.7, 40.7 | 24.7, 28.5, 31.6 / 25.1, 28.9, 32.0 / 31.5, 36.3, 40.2 |
| words met; dark; door; gap | 48.9, 59.2, 71.1, 85.8 / 58.8, 69.5, 82.4, 111.6 | 48.6, 58.8, 70.6, 85.7 / 49.2, 59.3, 71.2, 88.9 / 58.1, 68.5, 81.2, 102.9 |
| pool rim; locks 1-3 | 91.2; 99.9, 111.8, 126.3 / 118.3; 127.7, 140.8, 156.3 | 91.3; 100.2, 112.2, 126.4 / 94.6; 103.2, 115.2, 129.3 / 109.7; 119.3, 132.9, 148.9 |
| seal meets; won; opened | 133.2, 190.3, 198.5 / 164.9, 223.0, 236.2 | 133.7, 190.9, 199.2 / 136.3, 193.2, 201.3 / 157.8, 215.5, 227.6 |
| his voice after the seal | muted, play 'words', 'resolve' | unmuted, play 'all', wonder, the place hushed (.82) |
| first word aloud ("kite") | made in silence, nothing marks it | lens to his face, wonder then delight, the place's sound back (b1/b2 31-36); b2: the white waits for it |
| Gate | 206.9 / 251.6, Mira's old bark and lantern on the path | 207.5 / 209.6 / 230.6, no lantern, no old bark (b1-844 39-46) |
| his answer "I'll let you know." | a bark | when first: lens to his face as she asks, then wide, he skips (b1-1920 33-37, gate-b1-*) |
| end, lab done | 217 / 256.9; 235.3 / 274.7 | 217.7, 235.6 / 219.5, 237.4 / 244.9, 262.6 |
`&run=gate` after (gate-b1-844, gate-b1-1920): phase 'gate' at 2.1 / 2.4 s, landed (-1.2, 53.8), oldThings [] throughout,
his voice back with the held breath (.82), the ask at ~14 s, his answer through the face shot (wonder/delight), end at
28.3 / 29.2 s, the lab done at 45 s.

## Not done / not seen
- Motion at true speed by a human eye, and all sound: every run is muted (the hush, the cadence and chime and the music
  hold are unheard; only `quiet` was read).
- The white still comes on the old 9 s timer after the seal sinks (or 1 m past the door) once his first word has rested:
  a player who stands and does not speak gets no moment with his voice before the Gate (his Gate answer is then that
  moment). Left as built; the supervisor may want a longer `F.end.wait`.
- No new line, card, count or reward was added; no voiced line was reworded.

## Findings

### Before (b0 = the working tree at 19:21, build b-dcab9744ef37), first pass, both sizes (19:55-20:17)
Seconds from control coming back after the scene. Stills `quality/wo1/b0-844/`, `quality/wo1/b0-1920/`.
| step | 844x390 | 1920x1080 | still (844) |
| --- | --- | --- | --- |
| shell closes at the scene's end, control back | came, 0 | came, 0 | 03-trap-closed |
| inside: walk north, the wall stops him at r ~5.3 | came 11.8 | came 14.5 | 05-wall-north |
| a picture of the bell by looking | came 17.6 | came 21.2 | 06-bell-picture |
| at the thin place (warm light, motes, Mira's page) | came 19.9 | 24.6 | 07-at-seam |
| hold: the wheel opens | came 21.6 | 27.2 | 08-wheel |
| bell into the row, made: the shell opens ('sound') | came 24.8, open 28.6 | 32.7 / 37.4 | 09-row-ghost, 10, 11 |
| Mira's page read by stepping on it | came 31.5 | 41.1 | 12-page-read |
| words met (long kite, gardener) | 48.3 | 57.8 | 13-words-met |
| the dark way ("bell") | came 58.1 | 68.5 | 14-dark |
| the door ("bird") | solved 71.8 (from 1.9 m short of it) | 82.8 | 15-door |
| the gap | DID NOT COME: the walker stood at (2.9, -7.7) against a lamp post in the arcade and went no further | same | 16-gap |
| everything after (pool, seal, Gate, lab) | not reached (the probe's later "came" marks were not honest: fixed) | | |
- The first walker steered straight at each point: it cannot go round a post. Re-run with a path walker (b0w) queued.

### Before, second pass (b0w: the same build, the walker goes round posts by the game's own walkable grid), 844x390, 20:23
Stills `quality/wo1/b0w-844/`. Seconds from control coming back.
| step | came | s | still |
| --- | --- | --- | --- |
| shell closed, control back | yes | 2.8 | 03-trap-closed |
| inside / wall north | yes | 6.1 / 11.4 | 04, 05 |
| bell picture by looking | yes | 17.5 | 06 |
| at the seam | yes | 20.0 | 07 |
| hold: wheel | yes | 21.6 | 08 |
| bell made at the seam: opening / open | yes | 24.8 / 28.6 | 10, 11 |
| page read (stepping on it) | yes | 31.7 | 12 |
| words met (sign, gardener) | yes | 48.6 | 13 |
| dark way ("bell") | yes | 58.8 | 14 |
| door ("bird") | yes | 74.3 | 15 |
| gap ("bridge"), carried over | yes | 94.8 | 16 |
| pool rim; locks 1, 2, 3 | yes | 100.3; 109, 121, 135.1 | 17-20 |
| seal meets him ("You again. Or one like you...") | yes | 142.2 | 21 |
| three exchanges won, seal sinks ("It's open.") | yes | 199.2 / 207.3 | 24-30 |
| a word said afterwards ("kite": made, his words still only the met ones) | yes | 211.8 | 33 |
| the white, the Gate | came (phase 'gate' by ~221) but the probe was still steering south and walked him away from the arch; the ask came on the 14 s timer | ~221 | (missed: all black) |
| the end and the lab's shot | phase 'end' and labDone came; the probe's stills were all taken after the lab had finished (the screen stays black by design) | ~225 / ~240 | 38-43 black |

### Before, third pass (b0w again with the finished probe: it follows the white, the Gate and the lab closely), 20:49-21:01
Stills `quality/wo1/b0w-844/` (numbers 31, 37-55 are this pass; older numbered files of the same name left beside them)
and `quality/wo1/b0w-1920/`. Seconds from control back, 844 / 1920:
trap closed 2.8 / 3.8; inside 6.1 / 8.2; wall 11.4 / 14.4; bell picture 17.5 / 21.5; seam 20.0 / 25.0; wheel 21.6 / 27.4;
opening 24.8 / 32.1; open 28.6 / 36.7; page read 31.8 / 40.7; words met 48.9 / 58.8; dark 59.2 / 69.5; door 71.1 / 82.4;
gap 85.8 / 111.6; pool rim 91.2 / 118.3; locks 99.9, 111.8, 126.3 / 127.7, 140.8, 156.3; seal meets 133.2 / 164.9;
seal won 190.3 / 223.0; opened 198.5 / 236.2; a word said after 204.7 / 248.7; Gate 206.9 / 251.6; end (black, lab) 217 /
256.9; lab done 235.3 / 274.7. Every step came at both sizes. (The second 1920 pass's walker had stuck at the arcade post
and missed the gap onward; that pass is replaced by this one.)
At the Gate (b0w-844 39-46): Mira's old bark "Zip! I said "lantern" and dropped it through his hatch. Follow my lights!"
over the arch and her teal lantern on the path, then "What are you after?"; his answer; black. His voice at the seal's
opening, after his word and at the Gate: `muted: true`, play 'words', expression 'resolve' throughout: his speech never
came back.

Breaks found in the before (b0):
1. His speech never comes back: `zipVoice(true)` at the drain, never `false`; the play stays in 'words' (only met words) to
   the end; nothing marks the first thing said after the seal (the design table's "Missing").
2. The Gate isle is not clear: Mira's left lantern (old game) stands on the Gate's path (gate-b0-844: `oldThings:
   ["left-lantern"]` all through the gate phase). Cause: story.ts `tickMarks` shows each lantern whenever he is within
   45 m, every frame, so `clearIsle`'s one-time hide is undone the next frame; reaching it would also play Mira's old
   line out of it.
3. `&run=gate`: NOT broken on b0 (gate-b0-844: phase 'gate' at once, at the landing (-1.2, 53.8), the ask, the end). OA1's
   tenth-pass report did not reproduce. It does not deliver the Gate as the real run does (no held breath, his answer not
   the first thing said aloud): settled in part 3.
4. Probe faults, not game breaks: the straight walker (post in the arcade at (2.9, -8)); AG2's "no seal" (its count only
   looked at scene-level objects).
Who owns what (settled, unchanged): the play owns the trap (play.trap, closed by the run's 'after' step), the page (laid at
his feet by lose(), moved to the seam by the trap, read by stepping on it), the problems and the seal; the run (first-run.ts)
owns the phase, the Gate and the ending, and now the speech's return and its first line.
- Not a break: the trap itself holds (closes, wall, picture, wheel, bell at the seam opens it, page read). The AG2 "no seal"
  was its probe counting only scene-level objects: the seal is there (`seal` under the play's root, visible).
