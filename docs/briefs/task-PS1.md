# Task PS1: the pool and the seal read as part of the world

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-PS1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic, 12 December: "all things should feel as part of the game where you never leave immersion, also text
  cards read as card you would see on a website and not in game". Read `docs/IN-WORLD-INTERFACE.md` and
  `docs/THE-WHOLE-GAME.md` sections 2.2, 2.11 and 3 (row 1: beads on a ring, his own glow from inside, a heard
  one lit from outside; ghosts of what would follow) before changing anything: the pool and the seal are the
  level's inward puzzle and its last door, and what they show is the first idea of the path.
- An outside reviewer watched the whole level at both sizes (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`;
  its ids stay with the defects; its stills are in `quality/av4/`: `pPool.jpg`, `pSeals.jpg`, `pCloser.jpg`,
  `pLose.jpg`, `pWin.jpg`, `pDoorShot.jpg`, `pMake.jpg`). Its rows, in its words:
  - **N05** (breaks the spell): "Ghost words, source words and hollow circles cover the body, especially after
    home. Thin ribbon of prior text too small to follow while walking. Bright yellow ring near lens grows out
    of frame."
  - **S01** (breaks the spell): "Two door sentences at horizon are tiny. The new words are black rounded
    badges like web controls on the white disc. Old prediction row persists across the lower body while the
    next threat is forming."
  - **S04** (breaks the spell): "Cut to Zip already facing left beside a detached wooden door. Door towers
    over him, green diamond flicks at right, 'There, go' still up. ... Product clipped at top."
  - **N06** (noticed): "Paving fills the lower half then a giant staff crosses the yellow circle. A blue bud
    fills the upper right again on exit at 405."
  - **S03** (noticed): "Wooden door is a dark rectangle cutting across the first successful exchange. Its
    sentence overlaps the play space. Spent 'the' stays above the final open. A purple/teal edge appears at
    lower right."
  - **N04** (noticed): "Very bright orb over the approach. Scene goes markedly darker as the ring activates."
  The sound rows there (N07, S02) are not yours.

## What to do, in order. Finish and verify each before the next.

1. **See it first.** Play the pool and the seal at 844x390 and 1920x1080 (`tools/wholerun.mjs --from` / `--to`,
   or a short probe of your own from the latest switch that reaches them; `tools/probes/README.md`). Take a
   strip of each, look at it, and write in your notes what a player sees at each step and where each of the
   rows above shows. This is your "before".
2. **N05, the pool.** Nothing of the puzzle's writing lies over his body. The ghost words and the words they
   come from sit round him and in front of him with clear ground between, sized to be read at 844x390 while
   he walks; what is already said reads as a ribbon you can follow or is not shown as text at all. The
   yellow ring stays in the frame and never fills the lens. Hollow circles that mean nothing to a player go,
   or become something that means it (a bead lit from inside is his, one lit from outside was heard).
3. **S01, the seal.** The door's sentences are readable where they hang at both sizes. The words offered to
   him are things of this world (beads, light, paint, as on the ring), not dark rounded badges on a white
   disc. A row from the exchange before is gone before the next threat forms.
4. **S04 and S03, the door.** When the seal opens, the shot shows the door as part of a wall or frame that
   belongs there, he is seen walking to it, not already beside it, the last line has ended before the cut,
   and nothing made is clipped by the top of the picture. The door does not cut across the exchange before
   that; a spent word does not stay over the final "open".
5. **N06 and N04**, if plain: keep paving, staff and bud out of the lens through the pool; the approach's orb
   not blinding and the ring's coming not a sudden dimming of the whole scene.

Whatever you change must still let the puzzle be solved the same way, and the idea be seen: the likely next
word, and what he knows against what is in front of him. If a row can only be met by changing the puzzle's
rules, stop and report.

## Whose files

Yours: `src/city/inward-place.ts`, `src/city/seal-place.ts`, `src/kit/inward-ring.ts`, `src/kit/inward-rules.ts`,
`src/kit/seal-duel.ts`, `src/kit/word-ring.ts`, their data in `src/worlds/`, and the seal's shot in
`src/first-run.ts` (that shot only; mark it). Two other workers are editing now: FZ1 (`src/film/*`,
`index.html`, `src/style.css`, `src/opening-film.ts`, boot lines in `src/main.ts`) and HT1 (`src/hud-world.ts`,
`src/city/play.ts`, `src/first-run.ts` at the hand-over and first making, `src/kit/swing.ts`, `src/story.ts`,
`src/kit/gather-pieces.ts`, `src/facade.ts`). Do not touch their files; if the pool's or seal's writing is drawn
by `src/hud-world.ts`, change how you call it, and if that is not enough, stop and say what you need.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/ps1/` (probe pattern: copy `tools/probes/sw3-build.sh` to
  `ps1-build.sh`; new probes import `tools/probes/lib/player.mjs`, see `tools/probes/README.md`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-ps1`; never move a lock you did not take. Two other workers
  share it: hold it only while a browser of yours is open, keep each hold short, and always close that browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
- `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content, in code or comments. Keep each file's line endings.
- Mark every line you add to a file another task also edits with "(task PS1)".
- No voiced line is reworded (rewording silences it). New lines are data and stay silent until voiced.
- "No automatic quality step-downs." High never gets worse.
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/ps1/`; name the defect ids you mend in
  your notes (`experiments/bellweather-arcade/qa/README.md`); never move a `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

For each row: what a player saw before and sees now (name the stills), what you changed and in which files,
what you looked at at each size, what is weak, and what you did not see.
