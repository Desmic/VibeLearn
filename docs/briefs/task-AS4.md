# Task AS4: people, lighter copies now and new faces prepared. 23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first.

Supervisor: Claude. Owner: Desmic. Then read `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-AS4-NOTES.md`.
Paths below are inside `experiments/bellweather-arcade` unless they start with `docs/` or `assets/`.

## Why

Desmic, 14 December: "don't sacrifice quality for this, we can scale down for phones" (`docs/DECISIONS-20261210.md:323`).
Desmic, 19 December: "in the year 4000, the technology and the humans would have merged ... there will be a mixture species
where humans have joined with technology and is not different from them" (same page, the 19 December entry on the year 4000).
From that Claude wrote in the world bible: "A few in any crowd are plainly not of human birth" (`docs/WORLD-BIBLE.md:371`).

Four gaps in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` lead here (search for the titles):

- "The crowd is the same size on every tier, with no lighter body for a far person": about 22 acted people in the court,
  over 200,000 skinned triangles before the city is drawn.
- "People, Zip, the Warden and the great props are the same full-size models and textures on every tier": the people and
  the Warden come to about 280 MB of uncompressed pictures by file headers.
- "Every person is an ordinary human in a coat": Zip looks like the only one of his kind.
- "The same faces stand two and three times in one court, and every child is the same child."

## What the player gets

Nothing changes in the game until TQ1 puts the copies to use. What can be judged from this task are the sheets, the table
and the four new people on paper.

1. **The same full court on a phone.** Everyone is still there, with the same faces, colours and gestures, for much less
   work. The hope is that a player cannot tell which copy is on the screen.
2. **A crowd far off that still reads as people.** The topknot, the braid, the wide coat, the walk: each known by outline.
3. **The Warden, as grave on a small screen.** His mask, his long hands and the fall of the robe carry his scene.
4. **Later: neighbours he has not met.** Someone made, not born, at ease in the crowd, so Zip is a new kind of person
   among many kinds. Children who are not copies of each other. The old woman who laughs, hand to her chest, at the
   absurd thing he gives her (`docs/OPENING-STORYBOARD.md`, board 7; `docs/FIRST-LEVEL-BUILD.md`, minutes 2 to 4).

## What exists to build on

**The models.** Finished low models with rig and maps are saved, so nothing has to be taken back out of a GLB:
`authoring/characters/people/<who>.blend` (objects `<Who>Low` and `<Who>Rig`) and `authoring/characters/warden/warden.blend`
(`WardenLow`, `WardenRig`). Open them, never save over them.

| who | triangles in the GLB | maps | file |
|---|---|---|---|
| baker, gardener, tuner, weaver, kiter, twists, braid, topknot, cloud, seagreen, tails | 9,664 to 10,121 | colour and normal, 1024 | 574 to 764 KB |
| child | 13,579 | the same | 645 KB |
| elder | 13,979, two materials (`Elder`, `ElderEyes`), 28 bones (his eyes and lids are bones) | two at 2048, an eye at 256 | 1.18 MB |
| warden | 16,000, 23 bones, no face shapes | three at 2048: colour, normal, and `WardenGlint`, the red of his lenses | 724 KB |

The twelve townspeople are Meshy's: 21 bones (the gardener 23), six shapes, a cloth mask, and Meshy's record in the GLB's
`asset.extras`. The elder and the Warden were made on Tencent HY 3D and have neither mask nor record; their provenance is in
`authoring/characters/ai/people/README.txt` and
`authoring/characters/ai/warden/README.txt`. The elder has five shapes and no `blink`.

**Code to borrow.**
- `stage_low` and `regions` in `authoring/characters/people/build_meshy_person.py`: a weighted collapse that keeps hands,
  head and face finer. They read Meshy's source mesh and rig (`<Who>Src`, `<Who>SrcRig`), which are no longer in the saved
  `.blend`, so take the idea and find the joints on `<Who>Rig`. The eyes, brows and chin of each townsperson are in `PEOPLE`.
- `stage_export` and `glb_patch` there: the export settings, and how extras are written into a GLB. The simplest source
  for Meshy's record is the full GLB's own `asset.extras`. The elder's and the Warden's export settings are in
  `authoring/characters/people/build_person.py` and `authoring/characters/warden/build_warden.py`.
- Blender will not apply a Decimate modifier to a mesh with shape keys. `stage_export` in
  `authoring/characters/zip-v5/build_zip_v5_rig.py` (ZM1's, read only) shows a way round: keep each shape's offsets, remove
  the keys, decimate, lay them back from the nearest old point. Near the lids that point can belong to the face behind.
- **The townspeople's lids vanish in a plain collapse.** At rest they are folded almost flat into the lash line, so they go
  first: tried on the baker at half, all 327 lid triangles were gone and she could no longer blink. The points that the
  `blink` shape moves are the lids; leave them, and perhaps the whole face, out of the near copy's collapse.
- `authoring/characters/look_glb.py`: imports a GLB and renders stills. Copy it into your folder and change the views.

**What the game needs from a copy** (`src/people/real-people.ts`, read only):
- `loadFile` (line 149) asks for `/characters/<who>.glb`. The skeleton comes from `src/people/rigs/<who>.ts`, so a copy
  keeps the same rest pose, size and bone names. A joint whose name the rig lacks is silently hung on the first bone (line 213).
- The townspeople's vertex colour is the cloth mask (line 215). Without it a person loses their tint and two neighbours look
  alike again.
- Material names ending in `Eyes` become the eyes (line 223).
- Shapes are set by name, and a missing one is skipped (line 246). A far copy can therefore carry few or none.
- For the Warden, `src/warden-figure.ts:115` loads the model with `warden.json`; his axes and anchors are measured on the
  full model, so a copy at the same size and rest pose fits them.

**How large they are on screen.** The play lens is 56 degrees tall. A 1.7 m person is about 89 pixels high at 7 m, 52 at
12 m and 35 at 18 m on the 844x390 screen; 247, 144 and 96 at 1920x1080. The Warden stands 14 m tall. `PEOPLE_LOD`
(line 161) already poses people less often past 7, 12 and 18 m.

**For the new faces.** Painting 40, `authoring/concepts/out/40-people-pursuits-chatgpt-20261219.png`, already shows the
made person: pale grown alloy, moss and flowers in the seams, round brass-rimmed eyes, a neighbour's scarf. It was never
modelled. `docs/WORLD-BIBLE.md:594` describes them as **the Made One**: "a mind that began as a machine, in a tall body of
grown alloy and moss it chose". The court's old woman of board 7 is played by the weaver today (`COURT_CAST.woman` in
`src/people/town-people.ts`; her acting is `woman` in `src/worlds/first-words-court-acting.ts`).

In `authoring/concepts/out/`, sheet 56 (a child in three views) has its prompt in
`54-56-people-three-views-chatgpt-20261220.txt`, and sheet 57 (six in a line) in the `.txt` of its own name.
`quality/meshy/younger-townspeople-meshy-20261220.jpg` shows how closely the models followed. The generation requests are
`authoring/meshy/requests/town-<who>.json` and `rig-town-<who>.json`: `town-child.json` sends three views, the others one
picture.

## What starts now, and what waits

**Now, part 1: the lighter copies** of the twelve townspeople, the elder and the Warden, from one script that takes a name.
- `public/characters/<who>-low.glb`: for phones, seen as near as the full one. Hands, face and every shape stay. About half
  the triangles and maps at half size is a place to start, not a target; the Warden's mask and hands may want more.
- `public/characters/<who>-far.glb`: for distance. Perhaps 1,500 to 2,500 triangles, a small colour map, no normal map.
  Judge it by outline and by how it bends.
- `public/characters/lighter.json`: for each person the full, low and far file, triangles, bytes, picture sizes, bones,
  shapes, the distance from which you found the far copy indistinguishable, and what each file was made from. Task TQ1
  reads this to put the copies to use by tier. Tell TQ1 in your notes that `files` and `madeGeo` in `real-people.ts` are
  kept by person only and will need the copy in their key.

**First of all, four names.** CT1 is writing these four people's parts now, under the names you give them. Before part 1, put
at the top of `TASK-AS4-NOTES.md` one line for each: the name (lowercase letters only), which of the four it is, and who they are
in a sentence. Keep the names after that.

**Now, part 2: the new faces, ready to order.** In `authoring/concepts/people-as4.md`: for each of the four, a short
description (who they are, what they are after, face, build, dress, outline, height, how they move) and a complete picture
prompt. Ground them in `docs/WORLD-BIBLE.md` section 4 and `docs/THE-STORY.md` section 2.
- **The made person.** Start from painting 40. Keep them apart from Zip (younger, pearl, a ring of light) and from the
  Warden (a porcelain mask, a cluster of dark lenses). In the painting the lenses can read as goggles worn on a face; the bible
  means them as the eyes themselves. Our people's motions need a head, two arms, two legs and hands with fingers. Say how such a face blinks and speaks, since the build
  script expects painted eyes and lips.
- **Two children**, of clearly different ages, builds and hair from the child of the scarf and from each other.
- **The old woman of board 7**, with an outline unlike the baker's and the weaver's.

Write what made sheets 56 and 57 work into the prompts: plain grey ground, even light, straight-on views, A-pose, empty open
hands, mouth closed, nobody modelled on a real person. Consider a faint pattern of living light painted on some skin. Add
the generation and rigging requests, with a clear blank where a picture path or task id will go. Use names of lowercase
letters only: the build script reads the task id by that pattern. Say which person you would order first, and why.

**Stop and report here.**

**Later:**
- After the supervisor has made the pictures and the generations: the new people through `build_meshy_person.py` (it looks
  only in the folder of 20 December; that line will need widening), then their lighter copies. This touches no file in
  other hands: the script writes a new `src/people/rigs/<name>.ts`.
- After MF2 lands: Mira's lighter copies, with the same script. If MF2 has rebuilt the elder, run his again.
- Zip's lighter copies are ZM1's.
- Giving the new people a place in the town (`src/people/real-people.ts`, after MF2, and `src/people/town-people.ts`) goes with CT1.
  Using the copies by tier and distance is TQ1.

## Files

**Yours now, all new:** `authoring/characters/people/lighter/` (scripts), the `-low` and `-far` files and `lighter.json` in
`public/characters/`, `authoring/concepts/people-as4.md`, four `town-<name>.json` and four `rig-town-<name>.json` in
`authoring/meshy/requests/`, `tools/probes/as4-*`, `quality/as4/`, `TASK-AS4-NOTES.md`, and the build copy
`_scratch_review/as4/game-a` if you take the look.

**Yours in the later part:** `authoring/characters/people/build_meshy_person.py`, and for each new person
`authoring/characters/people/<name>.blend`, `public/characters/<name>.glb` and `.json`, `src/people/rigs/<name>.ts`.

**Read only:** every full-size model and `.blend`, `src/warden-figure.ts`, `src/people/town-people.ts`, `assets/third-party/`.

**In other hands:** Mira's model, sources and rig, `src/people/real-people.ts`, `src/people/people-acting.ts` (MF2);
`src/zip/`, Zip's model files, `src/people/clip-library.ts`, `src/stage-clips.ts` (ZM1); `src/main.ts` (several).

## Decided already, and not yours to decide

Decided by the supervisor: no copy of Mira or Zip yet; nobody is modelled on a real person; Blender only as a background process
(`"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -t 4 --factory-startup --python <script> -- <args>`); you
prepare the pictures and generations, the supervisor runs them; no source file changes in this part. Meshy's embedded
record stays in every file made from its models, the twelve townspeople (`public/kits/LICENSES/meshy.txt` says why); put any new licence wording in
your notes. How far each copy can go, and who the new people are, is your craft.

Desmic's: how far bodies may go from the human (`docs/YEAR-4000.md`, section 7). The made person of painting 40 does not
need that answer. If you imagine someone stranger, describe them as a second choice for him.

## What to show

JPEG sheets in `quality/as4/`, rendered from the exported GLBs, not the `.blend`. Look at every one. Put all fourteen on one
sheet first, so the whole cast can be judged at a glance.

- **Each person: full, low and far side by side** at the size they will be seen, in frames of 844x390 and 1920x1080 at 7, 12
  and 18 m, with a larger crop so faults can be found. The Warden at his own distances, and his mask and hands close.
- **Bending:** the three copies in a few hard poses (arms up, an elbow and wrist bent, sitting, a long stride, head turned).
- **The face of each low copy** beside the full one: rest, blink, smile, open (the elder's blink is his lid bones; the Warden
  has only his jaw).
- **A table printed by a script:** triangles, picture sizes and file size, before and after, with the total for the court.
- The four descriptions and prompts, ready to paste.

One look run at each size would add what Blender cannot: the game's own paint, tints and motions. It is worth having, not
needed to finish. No source change is required:
- Build into `_scratch_review/as4/game-a` (`tools/probes/zn1-build.sh` is the pattern; yours is `as4-build.sh`). The build
  copies `public/`, so your files are in it.
- `openGame` in `tools/probes/lib/player.mjs` takes a `prep(page)` in which `page.route` can answer `/characters/<who>.glb`
  with your copy.
- The game's clip stage (`src/stage-clips.ts`) opens with `stage=clips`. `stageWho=town` lines up the baker, gardener, tuner,
  weaver and kiter; `stageWho=cmu` shows the braid and the child with Zip; `stageWho=figure` adds the Warden as the court has
  him. `stageLens` sets the distance. `tools/probes/an3-stage.mjs` shows the lens being held and clips posed, but it uses an
  older harness without the look lock: borrow its calls, not its way of opening the game.
- No probe found opens the stage through `openGame` yet. Pass `film: 0`, and leave the story on: `openGame` waits for
  `__vlRun`, which `story=0` does not make. Prove that it opens on the logic lane (`VL_CHIP=intel`) before you queue for a
  look. If the stage and the run get in each other's way, leave the look out and say so.

Say plainly what was not seen: the copies on a phone, any speed or memory reading, the switch between copies while walking,
and, without that run, the game's light and real clips.

If something in this brief cannot be done as written, stop and report instead of working around it.
