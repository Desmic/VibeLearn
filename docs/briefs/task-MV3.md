# Task MV3: the motion made from words, on Mira, beside the library version

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-MV3-NOTES.md`. Read `TASK-AN5-NOTES.md` (how the library acting
clips were baked and staged) and `authoring/mocap/mira-mine/meshy-motion/NOTES.md` first.

## Why

- Desmic asked whether generated motion can stand in for filmed acting, and said yes to one trial. The trial made
  an 8 s body motion from a written description (Meshy text-to-motion) for Mira's "They're mine!" moment: she
  turns her head, takes two steps forward and to her left, plants wide, her right arm shields the people behind
  her and her left hand comes to her chest. It is on a skeleton with Mixamo's bone names (28 bones, no fingers).
- So far it has only been seen as stills on a throwaway mannequin. The question for Desmic is whether this route
  gives better acting than assembling library clips, so he needs both versions of the same moment on Mira, in
  the court, side by side.

## What to do, in order

1. **Bake it** the way AN5 baked the Mixamo clips (`tools/bake-ual.js`, the maps in `tools/bonemaps/`), from
   `authoring/mocap/mira-mine/meshy-motion/mira-mine-meshy-motion-1.fbx` (the `.glb` beside it holds the same
   motion). Write it to its **own pack**, `public/characters/meshy-story.json`, one clip named `MineShield`,
   with its own `meta.library` line ("Meshy text-to-motion, made 22 Dec 2026 on the owner's Pro account") so the
   Mixamo pack and its licence note stay as they are. If the Mixamo map does not fit this skeleton (fewer bones,
   a different rest pose), add a map file beside the others; do not change the existing maps.
2. **Play it on Mira** where the moment happens (`src/worlds/first-words-court-acting.ts`, the people's acting in
   `src/people/`), **behind a switch** `?mine=meshy`. Without the switch the game is exactly as it is now. Her
   feet must stay on the paving, she must end facing where the moment needs, and her travel (about 1.9 m
   forward-left at her height) must fit the staging, or be scaled, and say which.
3. **Lay the two versions side by side**: the library version and the Meshy version of the same moment, same
   camera, stills at 0, 1, 2, 2.5, 3, 3.5, 4, 4.5, 5.5, 6.5 and 7.9 s, one sheet per size at 844x390 and
   1920x1080. Reuse AN5's stage probe (`tools/probes/an5-stage.mjs`) by copying it to `mv3-*`.
4. **Measure what stills can show**: foot sliding while a foot is planted (use the foot's height above the
   ground AND its speed to decide planted, not height alone), any limb through the body or the robe, hands
   through her own chest, and where her head points against where the story has her look.
5. **Say plainly which version reads better as acting in the stills, and what each lacks.** Do not polish the
   Meshy clip by hand beyond trimming its ends and fixing foot contact; note what hand keys it would need (the
   offered open hand is missing; the last three seconds are a frozen hold).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/mv3/`.
- No git commands that change anything, no subagents, no outside services (no Meshy calls: the files are already
  in the repo), nothing downloaded, no `npm install`, no voice generation. Deleting is not permitted: move.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-mv3`; never move a lock you did not take. Another worker (SW2)
  shares it: batch your runs. Close every browser you open; never the owner's own Chrome or the server on 8062.
- Blender, if needed, only as a separate background process (`E:\Program Files\Blender Foundation\Blender 5.2\blender.exe -b`);
  never the owner's open Blender window.
- Runs are landscape, muted, on the RTX, at BOTH 844x390 and 1920x1080.
- Do not touch SW2's files: `src/hud-world.ts`, `src/city/play.ts`, `src/city/pieces-place.ts`,
  `src/kit/air-letters.ts`, `src/worlds/first-words-play.ts`, `src/first-run.ts`.
- Kit files name no game content; keep each file's line endings; if a write fails, read the file back first.
- Checks: `npx tsc --noEmit`, the build, looking at the running scene. Not the flow test, `npm run check`,
  kit tests or benchmarks. If a constraint cannot be met, stop and report.

## Report

The two sheets' paths; the measurements for each version; the pack's size; files touched; your plain verdict and
what each version lacks; what was not seen (true-speed motion cannot be judged from stills: say so). Write the
exact model you run as at the top of the notes.
