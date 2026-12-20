# Task ZC5: Zip remade from the Meshy model (body and face), behind a switch

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`experiments/bellweather-arcade/TASK-ZC4-NOTES.md` and `TASK-ZC3-NOTES.md` (how the present Zip, "v3", was built, what
his face can do, what the rest of the game calls on him), `TASK-PM2-NOTES.md` (the road from a Meshy rigged GLB to a
game person: `authoring/characters/people/build_meshy_person.py`), `TASK-PM1-NOTES.md` (eyes cut and given balls, lids,
a mouth cavity), `TASK-LS1-NOTES.md` and `TASK-AN2-NOTES.md` (the mouth shapes the voices drive; his clips and
reactions), `docs/DIRECTING.md`, `docs/WORLD-BIBLE.md` on Zip's body.

## Why

Desmic, 20 Dec, by voice: "are we happy with our main character right now in game?" ... "what about Zip's 3D model? Do
you think it came out good, or do we need to remake it? Including the face." The supervisor's answer is to remake him.
Look at `experiments/bellweather-arcade/quality/meshy/zip-v3-game-vs-meshy-trial-20261220.jpg`: on the left the Zip in
the game today (a chrome-streaked body, a red mouth, small eyes, hair like a brush), on the right a model Meshy made
from our agreed reference (`authoring/concepts/out/49-zip-model-reference-chatgpt-20261220.png`; the head is
`52-zip-head-chatgpt-20261220.png`, his feelings `45-zip-feelings-chatgpt-20261219.png`): matte pearl, the facets and
scale patterns of the sheet, a clear appealing face. Beside the new townspeople the present Zip is the weakest figure
in the frame, and he is the one the camera follows.

On disk, git-ignored, read-only, under `assets/third-party/meshy/20261220/`:

- `zip-v4-trial-*/output.model_urls.glb.glb` (30,000 triangles), `output.model_urls.pre_remeshed_glb.glb` (the full
  4K-geometry mesh), 4K colour, normal, roughness and metallic maps.
- `rig-zip-v4-trial-*/output.rigged_character_glb_url.glb`: the 30,000-triangle model skinned by Meshy (Mixamo names,
  fingers, 1.6 m), with a walk and a run.

## What to build, in order; finish and watch each part before the next

1. **The body in the game.** A game model of the new Zip ("v4"): about 30,000 to 35,000 triangles in all (he is the
   hero; v3 is 33,964), 2K maps, Draco and WebP, about 1.3 MB or less. Meshy's skin weights where they are good, our
   clip skeleton's names and rest (arms hung as PM1 did) so every clip he plays today still plays. Material as the
   sheet: matte pearl with a soft sheen, not chrome; the teal ring on his chest lit (it is his light: the game dims and
   brightens it, as v3's does). His scarf is a separate piece that can be absent and then worn (the child ties it on
   him in the film): carry v3's scarf over or make one that sits on the new neck. Watch him on the clip stage and at
   the play camera in the morning.
2. **The face, as a hero's face.** This is the part that must be better than v3, not equal:
   - eyes that turn: cut the painted eyes out to openings with balls behind (iris and pupil as painted on the model:
     teal iris, dark ring, a highlight), lids that close over them, a look that leads the head as v3's does;
   - a mouth that opens onto a soft dark inside with a hint of teeth and tongue colour, never a red hole or a
     hard-edged box; lips that close fully for P, B and M; the shapes LS1's cues drive (open, wide, pucker or the
     nearest the mesh gives, press, and the lower lip to the teeth for F and V if the mesh allows);
   - brows that rise, knit and tilt; cheeks that lift in a smile;
   - the seven named expressions v3 has (neutral, delight, wonder, joke, effort, loss, resolve), each told apart at
     a glance on a contact sheet; ZC4's effort, loss and resolve were hard to tell apart: fix that here with brows,
     lids and mouth together, against sheet 45;
   - blink, and the small life v3 has (eye darts, breath).
   Use the full-detail mesh for the face region if the 30k face is too coarse for clean lips and lids.
3. **In place of v3, behind a switch.** The game builds v4 by default and v3 with `zip=v3` (keep v3's files and code
   working). Everything that calls on Zip today must work unchanged: `window.__vlZipV3.express(name, secs)`,
   `zipV3.v3.express`, the voice and mouth hookup, the reactions AN1 and AN2 placed (HitChest at the taking, HappyJump
   at his first made thing, CatchBreath), the glow, the trail, the film's making (he is made in light in board 5 and
   the scarf is tied), the motion layers. Keep the names; add v4 beside v3 in `src/zip/`.
4. **Seen.** On the RTX at 844x390, High, muted: a contact sheet of the seven expressions close; three voiced lines
   with the lens on his face; the morning walk at the play camera; the film's board 5; the Warden's taking. Stills
   beside ZC4's (`quality/zc4/`). Frame time once in the morning beside the last reading (13.9 ms median, GPU 9.66 ms).
   Say plainly where v4 is better than v3, where it is worse, and what a second generation or a sheet from Sol should
   fix.

## Rules

- Yours: `authoring/characters/zip-v4/**` (new), `public/characters/zip-v4.*`, `src/zip/**`, `src/zip-rig.ts`,
  `src/kit/face-rig.ts`, `src/worlds/first-words-mouths.ts` (Zip's entries only), `tools/asset-budgets.json`,
  `public/kits/LICENSES/meshy.txt` (add his entry), `tools/probes/zc5-*`, `TASK-ZC5-NOTES.md`, `quality/zc5/`. Change
  only what this task needs in `src/main.ts`, `src/stage-clips.ts` and `src/film/cast.ts`.
- **Another worker (PM3) is active** in `src/people/**`, `src/painted-life.ts`, `src/court-scene.ts`, `src/film/**`,
  `src/townsfolk-rig.ts`, `tools/bake-ual.js`, `authoring/characters/people/**`: do not edit those; if you need a
  change there, write it in your notes. In files you both may touch (`src/main.ts`, `src/stage-clips.ts`,
  `src/film/cast.ts`, `tools/asset-budgets.json`, `meshy.txt`) make small, whole edits and re-read the file just before
  each edit. Never leave the tree in a state that does not compile.
- Not yours: `src/story.ts`, `src/city/**`, `src/warden-figure.ts`, `tools/meshy.mjs`, anything under
  `assets/third-party/` (read only; keep Meshy's embedded identifier as PM2 did).
- Blender 5.2 from the command line only. Nothing is downloaded, installed or generated; no calls to Meshy.
- The film rule holds. No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`,
  start, watch. The game window lock is shared with PM3: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (wait
  and retry if it exists; never move a lock you did not take; hold it only while a browser or a build of yours runs),
  release by `mv` to `_scratch_review/gamelock-done-<time>-zc5`. Close every browser you opened.
- No git changes. No subagents. Never delete files on this PC. Keep line endings.

## Report

At most 30 lines: the model (triangles, size, bones); what the face can do, shape by shape, and which expressions read;
what works unchanged and what needed a change elsewhere; frame time; where v4 beats v3 and where it does not; what to
generate or draw next for him.
