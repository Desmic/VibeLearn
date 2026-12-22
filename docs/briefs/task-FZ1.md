# Task FZ1: the film does not freeze, and the game does not start on a white page

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-FZ1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic: "We want to match the quality of a AAA game." "It's like a really good movie." A film that stops
  dead twice at its biggest moment, and a game that opens on a white web page, are the first things a player
  meets.
- An outside reviewer watched and listened to the whole level at both sizes on 22 December
  (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`; its ids are used below and stay with the defects:
  read `experiments/bellweather-arcade/qa/README.md`, and name the id in your notes when you mend one).
  - **F06** (breaks the spell): "Wide freezes 2000 ms, then empty paving freezes 2229 ms. Chord cuts to a
    repeating electronic fragment then a long hole."
  - **F01** (breaks the spell): "Raw white typeset page then tiny blue loader then nearly ten seconds of black
    before the lab."
- The diagnostic worker (DX1, `TASK-DX1-NOTES.md`) recorded F06 with the new flight recorder: both freezes are
  shader builds for Zip's own body, eyes and head, at about 51.4 s and 51.6 s of game time, 1.5 to 1.9 s each,
  in all four film runs (two with no stills taken, so capture is not the cause). His ring (54.6 s, about 0.1 s)
  and scarf (60.7 s, 0.3 to 0.4 s) follow. Its reading of the code, not proven: `src/film/gathering.ts:103`
  (`clipAll`) puts a cutting plane on his materials and sets `needsUpdate`; the game swaps those materials for
  copies of its own, so the warm-up in `src/film/cast.ts` (about line 325, `renderer.compile`) probably warms
  materials that are not the ones drawn. It does not know why it happens twice.

## What to do, in order. Finish and verify each before the next.

1. **F06.** Reproduce with `&trace=1` (the recorder: `tools/probes/README.md`, "Finding a cause" at the top of
   `tools/CHECKS.md`; `node tools/trace.mjs <trace.json> --long-frames`). Measure first: the longest frames
   between 45 s and 65 s of the film, at 844x390 and at 1920x1080, with no stills taken. Then mend it at the
   cause, so that every program his gathering needs (body, eyes, head, ring, scarf, with the cutting plane,
   and whatever variant the second freeze builds) is built before the film's first picture, behind the black
   the film already starts on. The gathering must look the same. Measure again with the same script. Aim: no
   frame over 50 ms in that stretch; say what is left.
   The sound fault in F06 ("repeating electronic fragment then a long hole") is probably the freeze itself
   starving the sound; say whether the trace still shows a gap in the sound events there after the mend. You
   cannot hear; do not claim it sounds right.
2. **F01.** From a cold load, list what the player sees second by second until the lab's first picture
   (stills every 250 ms at both sizes; look at them). Then make the start one piece: nothing white, no
   unstyled text, no bare loader on an empty page. The page should be the game's own dark from its first
   paint (inline in `index.html`, before any script or font arrives), and the wait should be short and look
   meant. Find where the ten seconds of black go (the recorder's first rows show script blocks of 1.8 s,
   1.3 s, 4.0 s and 8.7 s while loading, the last in `checkMaterialsReady`) and remove what the first scene
   does not need before it can start: nothing the lab scene does not draw should hold it up. Do not show a
   lower quality to start sooner ("No automatic quality step-downs"). Measure before and after: time from
   navigation to the first lit picture, at both sizes, three cold runs each.
3. **Only if 1 and 2 are done and seen: F07.** "White core remains. An illuminated pair of legs with no
   visible upper body, then light spills over one eye." It is in `src/film/gathering.ts` (additive layers).
   Look at it frame by frame at 1920x1080 first; mend it only if the cause is plain (a layer too bright, the
   cut showing legs before anything else is lit). If it is a matter of taste, describe it with stills and
   leave it.

## Whose files

Yours: `src/film/gathering.ts`, `src/film/cast.ts`, the other files in `src/film/`, `index.html`, the loader's
styles, and what loads before the first scene in `src/main.ts` (boot only). Two other workers are editing now:
TS1 (`src/city/trap-place.ts`, `src/city/pieces-place.ts`, `src/painted-life.ts`, `src/story.ts`,
`src/worlds/first-words-pieces.ts`, lines in `src/main.ts`) and SW3 (`src/city/play.ts`, `src/city/word-place.ts`,
`src/hud-world.ts`, `src/kit/air-letters.ts`, `src/kit/letter-blocks.ts`, `src/kit/loose-letters.ts`,
`src/kit/lens-depth.ts`, `src/worlds/first-words-play.ts`, lines in `src/main.ts`). Do not touch their files;
in `src/main.ts` change only boot lines and mark each "(task FZ1)". If the tree does not type-check because of
their half-made edits, wait a few minutes and try again; do not mend their code.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/fz1/` (probe pattern: copy `tools/probes/fx1-build.sh` or
  `sw3-build.sh` to `fz1-build.sh`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-fz1`; never move a lock you did not take. Two others share
  it: hold it only while a browser of yours is open, keep each hold short, and always close that browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
- `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content, in code or comments. Keep each file's line endings.
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/fz1/` (stills, the two traces), and
  do not move any `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

For each of F06, F01 (and F07 if reached): what was wrong, what you changed and in which files, the numbers
before and after from the same script at both sizes, what you looked at, what is weak, and what you did not
see or could not hear.
