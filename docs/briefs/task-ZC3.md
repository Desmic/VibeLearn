# Task ZC3: Zip's new head onto his body

20 December 2026. Supervisor: Claude. Follows `docs/briefs/task-ZC1.md` (parts 1 and 2 are done and committed; read
`experiments/bellweather-arcade/TASK-ZC1-NOTES.md` first, all of it). Read `docs/briefs/ENVIRONMENT.md` for how to
build and look at the game, and note its 20 December block: **build, don't test**.

## Why

Desmic rejected the face of the generated body. A head made alone has now come back from the generator and it is
good: a friendly face between feminine and masculine, a small smile, large teal eyes, short sculpted locks swept
back. Look at it before anything else: `experiments/bellweather-arcade/quality/zc1/30-head-oneshot-4views.png`, and at
concept sheets 49 and 52 in `experiments/bellweather-arcade/authoring/concepts/out/`. Zip is the lead actor of a game
"directed like a film" (`docs/DIRECTING.md`), so his face is the most important model in the game.

## What you have

- The head: `experiments/bellweather-arcade/authoring/characters/ai/zip-v3/zip-v3-head-hy3d-oneshot-20261220.glb`
  (1.5 million triangles, three 4096 textures, 77 MB; raw, never shipped, never in git).
- The body and rig: `authoring/characters/zip-v3/zip-v3.blend` and its script `build_zip_v3.py` (open in Blender now,
  through the Blender MCP tools; you are the only one using Blender). The game loads `public/characters/zip-v3.glb`
  through `src/zip/zip-v3.ts`.

## Build, in this order; finish and look at each part before the next

1. **The head on the body.** Bring the head in, scale and place it on the body's neck, cut both at the neck and join
   them so no seam shows from any side. Bring the head down to a game mesh (about 10 to 14 thousand triangles for
   head and crown together; say what you chose) with its forms baked to a normal map from the 1.5 million original,
   and its colour baked to a texture of its own (2048). Match the body's skin tone to the head at the join, not the
   other way round. **Remove the human ears**: Zip has none (Desmic: "we need to get rid of the ears"); smooth the
   side of the head where they were. Keep `build_zip_v3.py` able to rebuild the result, or say plainly which steps
   are now by hand in the .blend.
2. **A face that acts.** At the least: eyes that blink and can look left, right, up and down; brows that lift and
   knit; a mouth that smiles, opens and closes for speech. Use whatever is surest (separate eyes behind the lids,
   shape keys, bones); the present rig's eye, brow and mouth meshes may be replaced. The five feelings of
   `src/worlds/zip-v3-feelings.ts` must each read on the face in a close-up, and nothing may look broken at rest.
3. **The crown.** The locks move a little on the existing spring chains when he runs and stops. No lock may pass
   through the head.
4. **Hands.** His fingers hang half-curled like claws in the idle clip. Give him relaxed open hands at rest.
5. **In the game.** Export, start the game on the RTX at 844x390 (muted, one window, the shared lock below), and
   look: play distance, close front, close three-quarter, each feeling, running. Pictures to
   `quality/zc1/31-head-*.png`. Read the frame time once.

## Rules

- Files that are yours: `authoring/characters/zip-v3/**`, `public/characters/zip-v3.glb` (and a head texture beside
  it if needed), `src/zip/zip-v3.ts`, `tools/probes/zipv3shot.mjs`, `tools/asset-budgets.json`,
  `TASK-ZC1-NOTES.md` (add a "Part 3: the head" section). Do **not** edit `src/main.ts`, `src/story.ts`,
  `src/city/**`, `src/dream/**`, `src/worlds/**` or anything under `src/kit/` that another task uses: two other
  workers are building the court's scenes and the play in those files right now. If the face needs a change in one
  of them, write the exact change in your notes and stop short of it.
- The game window is shared by three workers. Take the lock before starting a browser
  (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`; if it exists, wait and try again), and release it when
  your browser is closed (`mv` it to `_scratch_review/gamelock-done-<time>`). Never delete anything on this PC.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, look.
- No git commands that change anything. No voice generation. No subagents. No downloads.
- Keep each file's line endings.
- If a part cannot be done to a standard you would show the owner, stop there, say so plainly with a picture, and
  do not paper over it.

## Report

At most 30 lines: what is done, what you saw in your own pictures (be hard on it), what is by hand in the .blend,
triangle and texture counts, the frame time, and what is next.
