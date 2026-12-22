# Task LX1: the level's words agree with the story, and every line is ready to be voiced

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-LX1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic: "I don't want any inconsistencies." "No, I don't think Zip as a courier makes any sense. At all."
  `docs/THE-STORY.md` (19 Dec) is the one telling and wins over older pages; `docs/START-HERE.md` still has to
  say "he is not a courier, though the built game still says so". `grep -ci courier` finds it in
  `src/worlds/first-words-city.ts` (13), `first-words-story.ts`, `first-words-voice.ts`, `first-words-film.ts`,
  `first-words-looks.ts`, `bellweather-lines.ts`, `src/game.ts`, `src/main.ts`.
- The level is mostly silent: in a whole run 46 of 52 shown lines had no voice (`docs/STATE.md`, 22 Dec 12:00:
  27 of Zip's, 5 town barks, 11 of the pool's and the seal's `inward-*` lines that have no cast voice at all,
  and three others with keys `f319ff96`, `b8d4312b`, `f7a8d6d9`; the list comes from
  `node tools/trace.mjs _scratch_review/dx1/whole-1920-1/trace.json --silent-lines`).
- Rewording a voiced line silences it (`docs/WORKFLOWS.md` section 8): the clip is found by the line's text.

## What to do, in order

1. **Every word a player of the first level can meet**, as one table in your notes: the film's and the lab's
   lines, the title, the pause menu, the goal line, every spoken line and bark of the run (`run=` in
   `src/first-run.ts` and its data in `src/worlds/`), the play's lines, the shell's, the pool's, the seal's, the
   Gate's, the ending's. For each: the text, who says it, the file and line, whether it has a voice clip
   (`node tools/voice-lines.mjs` after a build; `public/voice/clips.json`), whether a player of the new level
   can actually reach it (the old game's beats are frozen and not shown: `run=0` brings them back; do not
   mend lines only the old game shows, list them as dead).
2. **Against the story.** Read `docs/THE-STORY.md` whole, `docs/DIRECTING.md`, and the newest entries of
   `docs/DECISIONS-20261210.md`. For each reachable line say: agrees; contradicts (courier, deliveries, work
   as his purpose, the Warden as a villain who hates, Zip knowing things a newly made mind could not, the old
   jokes that are open for Desmic since 20 Dec: list those, do not cut them); or is out of voice for its
   speaker. Quote the story's sentence each contradiction breaks.
3. **Mend what is not voiced.** A contradicting line with no clip: rewrite it in the speaker's voice, as
   short as the old one, saying what the story says. Show old and new side by side in your notes. The title,
   menus and goal line the same. Nothing is explained to the player ("Show, don't tell").
4. **List what is voiced.** A contradicting line that has a clip: do not touch its text. Give the owner a
   short table: the line, why it contradicts, your proposed new text, and that changing it means recording it
   again.
5. **Ready to be voiced.** For every reachable line without a clip: make sure it has a speaker the cast
   knows, and a direction in `src/worlds/first-words-voice.ts` in the same manner as the existing ones (who he
   is talking to, what he wants, how it sounds). The pool's and the seal's `inward-*` lines have no cast voice:
   propose who or what speaks them (read `TASK-PS1-NOTES.md` and the story) and write the cast entry as data,
   marked as a proposal. Zip's voice character is Desmic's to choose: write his directions, choose no voice.
   End with the exact commands that would voice everything, and how many requests that is against the free
   tier's ten a day per model. Generate nothing.

## Whose files

Yours: the text and voice data in `src/worlds/` (strings and cast entries only: several other workers are
editing numbers and timings in `first-words-run.ts`, `first-words-inward.ts`, `first-words-sound.ts`,
`first-words-pieces.ts`, so change only the quoted text and re-read before each edit), `src/game.ts` strings.
Not yours: `src/main.ts`, `src/first-run.ts`, `src/film/*`, `src/opening-film.ts`, `src/hud-world.ts`,
`src/city/*`, `src/court-scene.ts`, `src/people/*` (if a contradicting string lives there, list it with file
and line for the supervisor).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/lx1/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation, no model generation. Deleting is not permitted on this PC: move, never delete.
- The game lock: read `docs/briefs/ENVIRONMENT.md`, last section, and `experiments/bellweather-arcade/tools/probes/README.md`
  ("Two kinds of hold"). Look runs: `VL_LOOK=1` in front of a probe built on `tools/probes/lib/player.mjs`. Never
  take the lock by hand. Close every browser you open. Runs are muted, landscape, High, Chrome on the RTX.
- Keep each file's line endings. Mark every line you add to a file another task also edits with "(task LX1)";
  re-read a shared file immediately before each edit.
- Checked by: `npx tsc --noEmit` clean (and a build and a look where the brief says). Do not run the flow
  test, `npm run check`, kit tests or benchmarks.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

The counts (lines reachable, agreeing, mended, voiced-and-contradicting, dead); the owner's table; the
proposal for the pool's and seal's voices; the commands and request count; what you could not determine.
One look run of the opening minute at 844x390 to see that changed text shows and nothing overflows.
