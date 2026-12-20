# Task WD1: the Warden's generated model, into the game

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md`, `experiments/bellweather-arcade/TASK-SC2-NOTES.md` (how the Warden's scene runs and how its shots
are taken) and, for how a generated model was made game-ready here before, `TASK-ZC1-NOTES.md` ("Part 3: the head")
and `authoring/characters/zip-v3/README.md`.

## Why

Desmic agreed the Warden's look in painting 41 and asked for his model ("Yes, have Sol draw the Warden and generate
his model"). The model exists. The game still shows a figure built in code: at distance its fingers read as spoons,
the mask is small in the hood and the ring behind him looks like a dartboard (SC2's own words).

Look first, with the Read tool: `authoring/concepts/out/53-warden-three-views-chatgpt-20261220.png` (the sheet the
model was made from), `authoring/concepts/out/41-warden-question-chatgpt-20261219.png` (the painting),
`quality/sc2/w5/run-t016-844x390.png` (what the game shows now).

## What to build, in order; finish and look at each part before the next

1. **A game model from the raw one.** Source: `authoring/characters/ai/warden/warden-hy3d-oneshot-20261220.glb`
   (74 MB, about 1.5M triangles, textured; never add it to git, never ship it). In Blender (the Blender tools; you
   are its only user now; the file open there may be `zip-v3.blend`: do not change or save it, start a new file) make
   `authoring/characters/warden/warden.blend` and a build script beside it: a low model of 12,000 to 18,000
   triangles that keeps the silhouette of the hood, the tilted mask, the lens cluster, the sleeves and above all the
   long hands with separate fingers; normal and colour maps baked from the source at 2048 (the thin red lines and
   the lenses' faint red glints must survive; a small emissive map for the glints if it helps). Fix what the
   generator got wrong where you see it against the sheet.
2. **A simple rig he can act with.** Bones for: the whole figure, two or three up the body so he can lean and
   breathe, the head (mask and hood together) so it can bow and turn, each shoulder, upper arm, forearm and hand,
   and a curl for the fingers of each hand. The robe hides his legs: no leg bones; three or four bones round the
   hem so it can sway a little are welcome. Weights soft enough that the sleeves do not tear when the arms open.
3. **In the game.** Export `public/characters/warden.glb` (aim under 1.5 MB; add its entry to
   `tools/asset-budgets.json`) and use it in `src/warden-figure.ts` in place of the code-built body, keeping that
   file's exported shape (`buildCourtWarden`, the `CourtWarden` type and everything `src/first-run.ts` and
   `src/court-scene.ts` call) so the scene runs unchanged. His acting is exhaustion: slow breath, head bowed and a
   little to one side, shoulders forward, hands opening as if they are heavy, the fingers easing open last. He never
   looms, points or hurries. Keep the great ring of discs behind him in code but calm it: fewer, larger, paler discs,
   each with one faint red point, as in the painting; it must not read as a target. He takes the scene's light (the
   colour leaving) as the old figure did.
4. **Seen.** Run the Warden's scene (`tools/probes/sc1shot.mjs --scene run` with the `run=warden` switch; SC2's
   notes give the exact line) on the RTX at 844x390, High, muted, and look at every shot beside the painting: the
   low shot from behind the crowd, his closer shot, the faces, Mira going. At 14 m tall and that distance, can his
   hands be read as hands and his mask as a face? Adjust size, distance and the closer shot's lens until they can.

## Rules

- Yours: `authoring/characters/warden/**`, `public/characters/warden.*`, `src/warden-figure.ts`, the Warden's entry
  in `tools/asset-budgets.json`, `TASK-WD1-NOTES.md`, pictures in `quality/wd1/`.
- Not yours: `src/first-run.ts`, `src/worlds/**`, `src/city/**`, `src/main.ts`, `src/story.ts`, `src/court-scene.ts`,
  `src/zip/**` (another worker is in the run and the play; if you need a change there, write the exact change in your
  notes). If the closer shot needs a different lens, give the numbers in your notes.
- Record in `authoring/characters/warden/README.md` what the model was made from and that its raw source is kept out
  of git (the provenance is in `authoring/characters/ai/warden/README.txt`).
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The
  game window is shared: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it
  exists; never move a lock you did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-wd1` when your
  browser is closed.
- No git changes. No downloads. No subagents. Never delete files on this PC. Keep line endings.
- Be hard on your pictures: say where each falls short of the painting.

## Report

At most 25 lines: counts and sizes, what the shots show beside the painting, where it falls short, frame time read
once in his closer shot, what is next.
