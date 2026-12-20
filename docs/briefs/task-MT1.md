# Task MT1: the main thread's share of a frame in the remade court (same picture, fewer milliseconds)

21 December 2026, morning. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block), the
"Best graphics on High" and timing-protocol parts of `docs/START-HERE.md`, and the measurement parts of
`experiments/bellweather-arcade/TASK-OA1-NOTES.md` (seventh and eighth pass) and `TASK-AN4-NOTES.md` (people LOD).

## Why

Desmic reviews on an RTX 3060 laptop with a 144 Hz screen, and the feel he asks for is a top game's. This morning's
whole-level run read 13.9 ms a frame (median; 20.6 ms at the 90th centile) at the Warden's arrival, where the same
probe read 6.9 ms on 20 December with the toy crowd and the old court. The supervisor then measured, on the RTX at
844x390, High, live, muted, one fresh browser each:

- GPU timer at the Warden's arrival: about 7 ms a frame, new court and old alike. The graphics card is not the
  limit.
- A 5 s CPU profile (`tools/probes/sup-him-prof.mjs`; the profiler itself slows the page, so read the shares, not
  the totals): in the plain court 50 frames a second, the main thread busy 22 ms a frame, **23 `renderer.render`
  calls a frame**; at the Warden's arrival 112 a second, 8.4 ms busy, 13 calls a frame. Nearly all of it is inside
  three.js, almost none in the game's own code: `updateMatrixWorld` 2.6 ms a frame, `projectObject` 1.4,
  `multiplyMatrices` 0.85, `renderBufferDirect` 0.9, `setProgram` 0.8, uniform uploads about 2, "(program)" 3.
  The scene holds about 2,900 objects, 1,590 visible; a frame draws about 450 calls in its main pass.

So the scene graph is walked and its matrices rebuilt several times a frame (once for every pass that draws the
world: shadow, depth or normal, colour, the late pass, the wall of water's own, the cloud sea's ...), and every
pass pays per object and per draw.

## What to do, in order; measure before anything, and after each part

0. **Before.** With no profiler: the frame interval (median, 90th and 99th centile over 600 frames) and the GPU
   timer in three places, each in a fresh browser: the first view in play (`&film=0`), the Warden's arrival
   (`&film=0&run=warden`, 5 s after `__vlRun.phase === 'scene'`), and the Gate (the `gate`/`cur` spot of
   `tools/probes/oa1-look.mjs`). Then the profile in the first two. Also list, for one frame in the court, every
   `renderer.render` call: which code makes it, which scene and camera, how many objects it projects and draws
   (wrap `renderer.render` in the probe). Write the table in your notes. Run `nvidia-smi` first and say what else
   is on the card; two measurements each, alternated with the change off where a switch exists.

1. **Walk the world once a frame.** Update the scene's matrices once at the start of a frame and render every
   later pass of that frame with `scene.matrixWorldAutoUpdate` off (three.js r1xx: `Scene.matrixWorldAutoUpdate`;
   check the vendored version in `out/build` / `node_modules/three`), restoring it after. Cameras and anything
   moved between passes must still be updated explicitly. This alone should remove most of the 2.6 + 0.85 ms.

2. **Stop rebuilding what never moves.** The city, the court's place, the isles and the dressing are static:
   set `matrixAutoUpdate = false` on them once they are placed (after their restyle and any late dressing has
   run; OA1's `restyleAll` re-runs every 30 s and the Gate dresses late, so do it in a way that survives that:
   a helper that freezes a subtree and a way to thaw one object). Never freeze people, Zip, made things, doors,
   anything animated or anything the play moves.

3. **Passes that do not need the whole world.** From the table of step 0: any pass that walks all 2,900 objects
   to draw a few (a portal, a lens, a small target, a reflection) gets layers or its own short list, or runs only
   when its result can be seen. Any pass that runs every frame but changes slowly (a shadow of static things, a
   far backdrop) may be drawn every other frame **only if** no difference can be seen in motion; if in doubt,
   leave it.

4. **Fewer draws in the main pass, without changing a pixel.** Merge static meshes that share a material
   (the court's beds, rails, paving pieces, the arcade, the Gate's dressing: `BufferGeometryUtils.mergeGeometries`
   as OA1 did for the Gate's lamps) and instance repeats. Do the big groups first; stop when a group saves less
   than about ten draws.

Stop after any part if the first view in play and the Warden's arrival both hold a steady 144 a second with
room to spare (frame interval 90th centile at 6.9 ms), and say so.

## Rules for this task

- **The picture does not change.** High is the showcase: same colours, glow, shadows, anti-aliasing, people,
  motion. After each part take the same stills as before it (first view, `lean`, `water`, the Warden's arrival,
  the Gate, the dark way cleared and dark, a door) at 844x390 and 1920x1080 and compare them pixel by pixel
  (allow only the noise of animated things; say what differed). No tier changes, no adaptive step-downs, nothing
  hidden that could be seen, no fewer people.
- Shared files: `src/main.ts`, `src/kit/finish.ts`, `src/kit/late-pass.ts`, `src/quality.ts` and the city files
  are shared. ZC5 is working in `src/zip/*` and `authoring/characters/zip-v4/`; do not touch those. OA1 is
  finished; you may edit `src/city/court-place.ts`, `court-paint.ts`, `way-dress.ts` for freezing and merging
  only, not for look.
- Kit code stays game-agnostic (`src/kit/`): a helper such as "render these passes with one world update" or
  "freeze a static subtree" belongs there; which subtrees are static is the game's.
- The game window lock (`_scratch_review/gamelock`, as `tools/probes/an3-run.sh` takes and releases it), one
  window at a time, 844x390, muted, High, a real Chrome on the RTX; close every browser you opened. No git
  changes, no downloads, no Meshy, no subagents. Temp files under `E:/Projects/VibeLearn/_scratch_review/mt1/`
  (drive C: is nearly full). Never delete files; move them.
- If a part cannot be done without changing the picture or the play, stop at the measurement and say so.

## Report

`experiments/bellweather-arcade/TASK-MT1-NOTES.md` (done, next, every measurement with its conditions), stills in
`quality/mt1/`. In the hand-back: the before and after table (frame interval and GPU timer at the three places,
`renderer.render` calls a frame, draws, main-thread ms by the profile), what each part bought, the stills compared,
what you did not verify, and what would be next.
