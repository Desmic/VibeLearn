# Task HT1: no stall when the player gets control, and bells that do not ring like an alarm

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-HT1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic: "We want to match the quality of a AAA game." The moment the film hands the player the game is the
  first moment of play, and it stalls.
- An outside reviewer watched and listened to the whole level (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`;
  its ids stay with the defects). **F09** (breaks the spell): "944 ms stall, then play text appears looking at
  the arch. View snaps across to water and back when making. Zip already talks while camera still changing."
  **B08** / **B09**: while shut in, bells sound like an alarm.
- The diagnostic worker (`TASK-DX1-NOTES.md`) recorded them with the flight recorder (`&trace=1`,
  `node tools/trace.mjs <trace.json> --long-frames | --around T | --repeats`; read `tools/probes/README.md` and
  "Finding a cause" at the top of `tools/CHECKS.md`):
  - F09 is the first opening of his say line, 1.2 s after control returns: three frames of 261 + 301 + 187 ms
    at 1920x1080 and 263 + 329 + 174 ms at 844x390, with no stills taken. Nothing is compiled, and the game's
    own script is only 30 to 66 ms of each frame; the rest is outside our script (not pinned: layout, font
    loading, a canvas upload, a decode?). The second opening has no stall.
  - A near shot takes the lens at the first making (74.3 s): probably the view snap.
  - Bells: `src/story.ts` (the line with `createSwingers(hung, { reach: 1.2, onRing ...`) through
    `src/kit/swing.ts`. Any step within 1.2 m of the hanging bells rings those in reach again every 0.9 s,
    usually three at once: 51 strikes in 22 s while he pushed at the shell by the arch.
- The dropped-words worker (`TASK-SW3-NOTES.md`) left three costs it measured and did not mend: the first
  dropped word's worst frame is still 8 to 14 ms over the usual frame (its own camera shot makes every frame
  dearer, 14.8 to 22.9 ms median at 844x390, and his line is painted then); `gather-pieces` `prewarm` cost 40 to
  60 ms near a word in early runs; `facade.ts` `sealPockets` costs 13 ms on the first ground question after a
  solid comes or goes.

## What to do, in order. Finish and verify each before the next.

1. **F09, the stall.** Reproduce and measure first (the longest frames in the 5 s after control returns, both
   sizes, three runs each, no stills). Pin what the time outside our script is: use the recorder's long-frame
   rows and, if they do not say, a Chrome performance trace over CDP from your probe. Then mend at the cause,
   so that whatever the say line's first opening needs (fonts, textures, the microphone glyph, layout, the
   ring's pictures) is ready before the film ends, under the film, spread over frames. Aim: no frame over
   33 ms in those 5 s. Measure again with the same script.
2. **The view at hand-over.** "play text appears looking at the arch"; "View snaps across to water and back
   when making"; "Zip already talks while camera still changing". Watch it frame by frame at both sizes. The
   hand-over should be one move: the film's last picture becomes the player's view without a jump, and his
   first line starts when the lens has settled. The near shot at the first making should ease in and out; a
   cut across the court and back is wrong. Keep the shots other tasks made on purpose (CS2's shots of the big
   moments, SW2/SW3's letters shot): mend the jump inside them; if the two cannot both hold, stop and report.
3. **Bells.** A hanging bell he brushes rings once for that pass and is ready again only after he has left
   its reach (and it has swung down); standing or pushing under the bells is silence after the first ring.
   Three at once becomes a short run, one after another, never the same instant. The shell still hears a
   bell (`__vlPlay.trap.hear`, TS1's, keep it). `src/kit/swing.ts` is kit: the re-arm rule belongs there as an
   option, with no game names. Show it with the recorder: strikes in 22 s of pushing by the arch, before
   (51) and after.
4. **The three left-over costs**, dearest first, each measured before and after with SW3's script
   (`tools/probes/sw3-fall.mjs`): the first dropped word's frame, `prewarm`, `sealPockets`. Spread or do ahead;
   do not change what the player sees.

## Whose files

Yours: `src/hud-world.ts` (the say line and its opening only), `src/city/play.ts`, `src/first-run.ts`,
`src/kit/swing.ts`, the bells' line in `src/story.ts`, `src/kit/gather-pieces.ts` (`prewarm` only), `src/facade.ts`
(`sealPockets` only). Two other workers are editing now: FZ1 (`src/film/*`, `index.html`, `src/style.css`,
`src/opening-film.ts`, boot lines in `src/main.ts`) and PS1 (`src/city/inward-place.ts`, `src/city/seal-place.ts`,
`src/kit/inward-ring.ts`, `src/kit/seal-duel.ts`, their data in `src/worlds/`). Do not touch their files. If what
must be warmed has to be called from the film, add one call and mark it; do not rework the film.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/ht1/` (probe pattern: copy `tools/probes/sw3-build.sh` to
  `ht1-build.sh`; new probes import `tools/probes/lib/player.mjs`, see `tools/probes/README.md`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-ht1`; never move a lock you did not take. Two other workers
  share it: hold it only while a browser of yours is open, keep each hold short, and always close that browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
- `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content, in code or comments. Keep each file's line endings.
- Mark every line you add to a file another task also edits with "(task HT1)".
- No voiced line is reworded (rewording silences it). New lines are data and stay silent until voiced.
- "No automatic quality step-downs." High never gets worse.
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/ht1/`; name the defect ids you mend in
  your notes (`experiments/bellweather-arcade/qa/README.md`); never move a `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

For each of the four: what was wrong, what you changed and in which files, the numbers before and after from
the same script at both sizes, what you looked at, what is weak, and what you did not see or could not hear.
