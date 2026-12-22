# Task SB1: speech stays with its speaker and reads at once (the level's bubbles)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-SB1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic, 12 Dec: "text cards read as card you would see on a website and not in game"; speech lives in the
  world, over its speaker (`docs/IN-WORLD-INTERFACE.md`). 22 Dec: lines must "treat players with respect"
  (`docs/RESPECT-THE-PLAYER.md`: read its top; it is a sensibility, not a rulebook; your judgment is free).
- The outside reviewer watching the level (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`, stills beside it):
  - **W10**: "Warden's mask touches its bubble. At 219-220 the reply is attached to the wrong view, over a
    cropped torso. The pause icon persists in letterbox." (pScene.jpg, pTrade.jpg)
  - **W11** (breaks the spell): "Mira's offer is beside Zip's face and the hand at right, then at top right over
    the wall, then bottom centre. Last few letters almost leave the right edge before the jump. Reads like a
    speaker change." (pCuff.jpg, pBubble.jpg)
  - **B12**, the speech part: "White sentence migrates from upper left to dead centre then lower right in one
    second." (pSeam.jpg)
- PS1 today (`TASK-PS1-NOTES.md`, second round): at 1920x1080 a bubble can land far from its speaker (the reeds'
  line in the top left corner, `quality/ps1/c5-1920` still 12); at the pool and seal the wanted lock is hidden in
  about one look in six, mostly while a spoken line stands at the top; lock over speech 3 to 4 times in about
  425 looks.
- The film worker's strip (`quality/fz1/clean/title-a11-844/run1/strip.jpg`): the lab's three lines sit very small
  in a vast black frame (reviewer's **F02**) and after an early Start stand still for 15 to 20 s while the
  city loads.

## What to build, in order. Finish and see each before the next.

1. **See it first**, both sizes, look runs: the Warden's scene (`run=warden`), Mira's offer, the shell, the
   pool and seal (PS1's probe `tools/probes/ps1-look.mjs` and its `OVER` count), the start. Stills of every
   bubble's first frame and its place a second later.
2. **A bubble belongs to one speaker and stays put.** It is placed once, by its speaker in the picture the
   lens holds for that line, and does not jump while it is read (W11, B12). When the shot cuts during a line,
   the bubble goes with its speaker into the new shot or the line ends with the old one; it is never left
   over someone else's torso (W10). It does not touch its speaker's face or mask, does not run off an edge,
   and at 1920x1080 it does not drift to a far corner. If a speaker is off screen, decide what a film would do
   (the voice from that side, at the edge nearest them) and do that everywhere.
3. **Speech and the pool's writing share the picture**: the wanted lock is never hidden by a spoken line
   (move the line, not the lock); keep PS1's `avoid()` work and its hook `play.inward.speaking(boxes)`.
4. **The lab's lines at the start** read as the opening of a film at both sizes (size, place, measure, pace),
   and the wait after an early Start does not look like a stopped page: something of the lab lives on the
   black while loading goes on (their typing, a cursor, the room), without a progress bar or a "loading" word.
   The pause icon does not show over letterboxed shots (W10).

## Whose files

Yours: `src/hud-world.ts`, `src/film/lab-first.ts`, `src/title-first.ts`, the lab's part of `src/style.css`, the pause
icon's showing in `src/main.ts` (one marked line). Others today: MR1 (`src/court-scene.ts`, `src/people/*`, the Warden's
scene in `src/first-run.ts`: if Mira's or the Warden's bubble needs a camera fact, ask for it in your notes or
read what the scene already gives), TS2 (`src/city/trap-place.ts`, `pieces-place.ts`: the signs and pictures of B11
and B12 are TS2's; yours is speech only), RP1 (quoted text in `src/worlds/`; some lines are now empty: an empty
text draws nothing), LN1 (`src/city/play.ts`), GT1 (`src/story.ts`), LD1 (loaders, `src/kit/*` warm-up).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under `_scratch_review/sb1/` (copy
  `tools/probes/ht1-build.sh` to `sb1-build.sh`).
- No git command that changes anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete. Stop only
  processes you started, by an id you have checked is yours, never by a name pattern.
- Look runs only: `VL_LOOK=1` in front of a probe built on `tools/probes/lib/player.mjs` (two share the card).
  Never take the lock by hand. Close every browser you open. Muted, landscape, High, Chrome on the RTX
  (confirm the renderer), at 844x390 and 1920x1080. Report no frame time.
- Keep line endings; mark lines in shared files "(task SB1)"; re-read a shared file immediately before
  each edit. Kit code names no game content. Before and after stills of the same moments in `quality/sb1/`;
  name the defect ids you mend.
- Checked by `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

Each id (W10, W11, B12 speech, F02, PS1's three) before and now with the stills at both sizes; the `OVER`
counts before and after; what a film-maker would still object to; what you did not see.
