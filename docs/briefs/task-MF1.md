# Task MF1: Mira's face in her close-up (her mouth, her resolve)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-MF1-NOTES.md`; write the model you run as at its top.

## Why

- Desmic: "It's like a really good movie"; "We want to match the quality of a AAA game." The level's one great
  close-up of a person is Mira saying "They're mine! Take me, and leave theirs." to the Warden (`&run=warden`,
  steps `refuse` and `give`). A face that says the wrong thing there breaks the scene.
- Astra, watching that shot frame by frame (`TASK-AV3-NOTES.md`, the paragraph naming
  `pre-844-warden/choice-189-3-135.jpg`): "Eyes soft, corners upturned, no tension in cheeks. Mouth goes to a
  dark cutout". Its brief had asked for resolve where she "looks mildly pleased", and named her open mouth "a
  flat dark rectangle (a remodelling job)". Nobody has mended either.
- The same was done for Zip by task ZC5 (`TASK-ZC5-NOTES.md`: a mouth closed from every angle with one even row
  of upper teeth, expressions told apart, eyelids rebuilt). Read how it did it; reuse its method and tools.

## What to build, in order (finish and look at each before the next)

1. **Find how her face is made and moved**: `public/characters/mira.glb` and `mira.json`, her loader and face
   code under `src/people/` (`real-people.ts` and what it calls), the notes of the tasks that built the twelve
   people and their eyelids (`TASK-AN4-NOTES.md`, `TASK-PM*-NOTES.md`), and the authoring scripts under
   `authoring/characters/`. Write in your notes what drives her mouth and brows today (bones, morphs, a drawn
   texture) and what "feel" names exist for her.
2. **Her mouth open.** When she speaks, the inside must read as a mouth in this painted style from the scene's
   two camera angles and from the side: a soft dark-warm inside, a hint of upper teeth, no flat black shape, no
   hole showing the world behind. Mend it in the model with Blender **as a separate background process only**
   (`"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python <script>`; never
   the owner's open Blender window), keep the script under `authoring/characters/people/`, keep a copy of the
   model you replace beside it named `mira-before-mf1.glb` (move, never delete).
3. **Resolve.** Give her a face for this line: brows drawn down and together a little, eyes wide and fixed on the
   Warden, lids not soft, mouth firm between words, no upturned corners. It must be her, not a mask, and must
   not read as anger at him. Set it where the scene's data sets her feeling at `refuse` and through `give`
   (`src/worlds/first-words-court-acting.ts` or wherever `feel(...)` is called for her; **do not edit
   `src/first-run.ts`, `src/city/play.ts`, `src/hud-world.ts`, `src/court-scene.ts`, `src/story.ts`**: another
   task holds them. If the only place to set it is one of those, write the exact line you need in your notes and
   stop there for the supervisor).
4. If there is time: her smile in the morning (before the Warden) reads fixed; let it ease between words.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/mf1/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded or generated
  by an outside model, no `npm install`, no voice generation. Deleting is not permitted on this PC: move, never
  delete.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-mf1`; never move a lock you did not take. Astra's long audit
  and another worker share it: hold it only for a short run and wait your turn. Do the modelling work with
  Blender renders first and use the game only to confirm.
- Runs are muted, landscape, High, Chrome on the RTX, at 844x390 and 1920x1080. `capture=1` stops the game's
  loop: use `--live 1` for anything that moves.
- The other eleven people share code with her: what you change for her must not change them unless you show
  them before and after too. Her file size should not grow by more than about 15 percent.
- Keep each file's line endings. Checked by `npx tsc --noEmit` clean, a build, and the scene watched; not by the
  flow test, `npm run check`, kit tests or benchmarks.
- Nobody modelled on real people. She has no hat.

## Report

Before and after of the same frames (her speaking, front and three-quarter, at both sizes; `quality/mf1/`), what
drives her face now, files touched, sizes before and after, what is weak, what you did not see (nobody can
watch it move: say so).
