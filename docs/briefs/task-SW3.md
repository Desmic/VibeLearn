# Task SW3: dropped words, the rest (the stall as a word falls, words on top of each other, GARDEN and LANTERN)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-SW3-NOTES.md`; write the model you run as at its top. Read
first `TASK-SW2-NOTES.md` (this continues it) and rows **B01, B02, B03, N03** of `quality/av4/ODDITIES.md` (an
outside reviewer who watched this frame by frame and listened).

## Why

Desmic: "The gameplay should be fun, or else we fail."; "We want to match the quality of a AAA game." A word
the engine cannot make falls as letter blocks; reading it is the joke. SW2 made a fresh word readable. Left:

1. **A stall as a word falls.** SW2 measured the one-off cost at 10 to 51 ms, up from 2 to 8 (59 to 65 ms for
   the first word, one run 106). The reviewer measured 111 then 56 ms between frames near BRIDGE's launch and
   70 ms near LANTERN, and "First frames miss some of the fall" (B02). Bring the fall to under 8 ms in any one
   frame, the first word included: do the placement search over several frames or ahead of time, build and
   upload what the letters need before the first word is ever said (warm it while the film plays or at the
   loss), and say which part cost what, before and after, same script, both sizes.
2. **Words land on each other.** "Lantern cuts across it, dolphin stacks on that row. Garden nearly leaves the
   right edge" (B03). An older row is ground a new word must not cross or stack on unless it is meant as a
   step; a word must lie whole inside the frame with a margin.
3. **GARDEN at 1920x1080**: its G lands behind the gate's vine-covered post. Fixed scenery is not weighed by the
   placement: weigh it (what the lens actually sees between it and each letter).
4. **LANTERN's T** comes to rest one block higher than its row at 844x390, so the word reads LAN / TERN. A row
   is a row.
5. **The thought jumps** from upper middle to lower left and back, briefly against the frame's edge, as the
   word falls (B01): once speech has moved clear of a fresh word it stays there until the line ends.
6. **The stepping stones at the gap** (N03): the lens looks up between posts and the player "cannot see
   stepping stones forming or Zip's feet until arch clears". SW2 warned its placement now picks where the stones
   first drop: check the crossing at both sizes and give that moment a view of the stones forming and his feet.
   The camera's own code for the way belongs to nobody else right now; keep the change to that moment.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/sw3/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- Others are in the source: task TS1 is in the shell (`src/city/trap-place.ts`, `src/kit/gather-pieces.ts`,
  `src/city/pieces-place.ts`, and the lines of `src/city/play.ts` about problems solved and barks); task DX1
  adds one-line `trace(...)` calls in shared files; the reviewer may be in the sound files (the knock of a
  block is theirs: B03 says several letters sound like one padded hit; list what you need, do not edit sound).
  Re-read a shared file immediately before each edit and change only your own lines.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-sw3`; never move a lock you did not take. Three others share
  it: short runs, and wait your turn. SW2's probes (`tools/probes/sw2-*`) start at the right place.
- Runs muted, landscape, High, Chrome on the RTX, at 844x390 and 1920x1080. `capture=1` stops the game's loop:
  use `--live 1` for anything that moves, and measure frame gaps only in a live run.
- Kit code (`src/kit/`) names no game content. Keep each file's line endings.
- Checked by `npx tsc --noEmit` clean, a build, and the scene watched; not by the flow test, `npm run check`, kit
  tests or benchmarks.

## Report

The fall's cost before and after per word and size (worst single frame); sheets of BRIDGE, KITE, LANTERN,
GARDEN, DOLPHIN, MOON said one after another in one run at both sizes (`quality/sw3/`); the crossing; files
touched; what is weak; what you did not see.
