# Task LN1: the play before the Warden reads cleanly (made lights, the first kite, the page)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-LN1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic: "The gameplay should be fun, or else we fail." "imagine minecraft but with words, magical no limit".
  The four minutes where he can make anything are the game's promise, and they are where a player decides.
- An outside reviewer watched them at both sizes (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`; stills
  `play.jpg`, `first.jpg`, `pPlay.jpg`, `pMenu.jpg` in `quality/av4/`):
  - **P04** (breaks the spell): "Many lanterns turn into white squares with orange halos masking Zip and the
    nearest walkers. Boat sails through the canopy. Hard to see bird fetching page."
  - **P03**: "Kite already cut at top, string and bright square over Zip. Bigger pushes it further offscreen.
    First object should fit through its rise."
  - **P07** (breaks the spell, mended in part by FX1, `TASK-FX1-NOTES.md`): "First bird flaps on cue but ignores
    the loose page. No explanation, second bird catches it." Verify on today's tree; if any made flyer still
    ignores the page, mend it.
  - **P01**: "Say anything appears twice, as speech and entry hint. Bright word dots compete directly behind it."
  - **P02**: "Small red wedge lower left persists. Curved paving reads as broad bands. Blue-black upright
    rectangle interrupts the waterfall behind the bell."
  - **P08**: "First cut has Zip already side-on but only a corner of kite and a white burst over his chest. At
    119 two bubbles run into each other."
- HT1 (`TASK-HT1-NOTES.md`) made the hand-over and the first making's shot continuous today; keep that.

## What to do, in order. Finish and verify each before the next.

1. **See it.** Play from the hand-over to the page being caught at both sizes, saying the words a player
   would (kite, bigger, lantern, twelve lanterns, boat, bird, star, bridge, cloud, dragon), stills every
   0.5 s. Write what shows.
2. **P04, made lights.** A made lantern is a lantern: a body with a warm glow that falls off, never a white
   square, never a halo that hides him or a walker. Find what turns it white (the glow sprite's size or
   gain, bloom on an overbright core, a missing picture) and mend it at the cause, for one and for twelve,
   near the lens and far. Check the other made things that give light (star, moon, sun, fire, lamp) the same
   way. Made things do not pass through the tree's canopy or a wall when a clear place exists.
3. **P03 and P08, the first making.** The first thing he makes is whole in the picture from its rise to its
   rest, and "bigger" keeps it in the picture; nothing bright sits over his chest in that shot.
4. **P07, the page.** Any made thing that flies and reaches the page takes it, and what a player sees tells
   her why one did and one did not.
5. **P01, P02.** One "say anything", not two, with nothing bright directly behind it. Find the red wedge and
   the upright dark rectangle (probably old geometry not hidden) and remove them from view by hiding, not
   deleting.

## Whose files

Yours: `src/city/play.ts`, `src/dream/*`, the made things' data in `src/worlds/` (`first-words-dream-words.ts`,
`first-words-play.ts`), the first making's shot in `src/first-run.ts` (mark lines), `src/city/way-dress.ts` for P02.
Others editing now: FZ1 (`src/film/*`, `index.html`, `src/style.css`, `src/opening-film.ts`, boot lines of
`src/main.ts`), PS1 (`src/hud-world.ts`, `src/city/inward-place.ts`, `src/city/seal-place.ts`, `src/kit/inward-ring.ts`),
MR1 (`src/court-scene.ts`, the Warden's scene in `src/first-run.ts`, `src/people/*`), and the outside reviewer
(`src/sfx.ts`, `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts`). P01's doubled hint is drawn by
`src/hud-world.ts`, which is PS1's now: change what the play asks of it, and if that is not enough, say what is needed.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/ln1/` (probe pattern: copy `tools/probes/ht1-build.sh` to
  `ln1-build.sh`; new probes import `tools/probes/lib/player.mjs`, which takes the game lock itself: never
  wrap such a probe in a script that also takes it; read `tools/probes/README.md`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation, no model generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time, by the game lock (`E:/Projects/VibeLearn/_scratch_review/gamelock`, released by
  renaming to `gamelock-done-<time>-ln1`); never move a lock you did not take. Three other workers and an
  outside reviewer share it: keep each hold short and always close your browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
  `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content. Keep each file's line endings. Mark every line you add to a
  file another task also edits with "(task LN1)".
- No voiced line is reworded. "No automatic quality step-downs."
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/ln1/`; name the defect ids you mend
  (`experiments/bellweather-arcade/qa/README.md`); never move a `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

For each row: what a player saw before and sees now (name the stills, both sizes), what you changed and
where, the cost in ms a frame of twelve lanterns before and after, what is weak, what you did not see.
