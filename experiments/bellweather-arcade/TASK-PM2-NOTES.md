# Task PM2 notes: the town's crowd as real people (five Meshy townspeople in place of the toy figures)

Brief: `docs/briefs/task-PM2.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.

## Read
Brief; ENVIRONMENT 20 Dec block; people/README; PM1, AN1, AN2 notes; MESHY-SETUP 4; DIRECTING; build_person.py,
real-people.ts, people-acting.ts, body-motion.ts, townsfolk-rig.ts, court-scene.ts, painted-life.ts, film/cast.ts,
film/gathering.ts; quality/meshy/townspeople-meshy-20261220.jpg; quality/an2/an2-contact-sheet.jpg.

## Plan
1. `authoring/characters/people/build_meshy_person.py` (sibling of build_person.py; one script, five people as data):
   import Meshy's rigged GLB (copy into the .blend), weld, decimate keeping Meshy's UVs and skin weights, merge Mixamo's
   66 joints' weights onto our clip skeleton's names, arms hung (as PM1), maps down to 1024, a cloth mask (vertex colour),
   face: blink lid shells + smile/open shapes as far as the face allows, export GLB (Draco, WebP) + JSON + rigs/<who>.ts.
2. Game: real-people.ts takes the five (`Who`), the cloth tint, a seed-to-person picker for crowds.
3. Crowd: painted-life (standing, strollers), court (rider, woman, bench pair), morning baker, film crowd + stepper,
   via main.ts `person` (no look given -> a real townsperson). `people=kit` switches back.

## Done (all five parts; 20 Dec)
1. **Models** (`build_meshy_person.py`, stages load·low·lips·rig·hang·material·face·mask·export·save; differences are data):
   | who | tris | bytes | bones | face |
   |---|---|---|---|---|
   | weaver | 9,783 | 761,068 | 21 | blink lids, smile, lips part (dark gap), brows |
   | baker | 9,873 | 668,692 | 21 | same |
   | gardener | 9,637 | 724,976 | 23 (ClothF/B from Meshy's dress chains; hands have thumb + middle finger only) | same |
   | tuner | 9,526 | 657,824 | 21 | blink, smile, jaw/beard moves; no lip parting (beard) |
   | kiter | 9,545 | 672,096 | 21 | blink, smile; painted open grin, jaw moves only |
   Colour + normal 1024 WebP, Draco; Meshy XMP kept in asset.extras.meshyXmp. Eyes are paint: they cannot turn.
   Blender check renders: bodies deform cleanly in a test pose; arms hang. Faces faceted under studio light; the open
   mouth at full strength is a hard-edged dark box (game uses .55 of it); lids read as a pale skin ellipse with a dark rim.
2. **Game**: person-rig.ts (eyes/ballR/lidClose optional, painted, slit); real-people.ts (five `Who`s, `PersonVariant`
   tint/scale/shadow, cloth tint in the shader from the `clothMask` attribute, geometry made once per model and shared,
   DoubleSide, blink shape, townLife seeded stance/breath, update time counter `__vlPeopleTime`, update LOD: 30/s past 7 m,
   20/s past 12 m, each on its own beat); people-acting.ts (TOWN_FACE, TOWN_LIFE/townLife); town-people.ts (casting:
   COURT_CAST, FOLK_CAST, TOWN_CAST by seed, tints, sizes; `crowd=kit` = level as before PM2; `people=kit` all kit);
   stage-clips.ts `stageWho=town` (the five in a row).
3. **Crowd**: court rider=kiter, woman=weaver, friendA=gardener (teal tint), friendB=baker (green), benchA=tuner,
   benchB=weaver (magenta); painted-life folk chatA tuner, chatB gardener, view kiter, canopy baker, reader weaver, strollers
   gardener/tuner/baker; morning baker (seed 61) = baker in her own colours; film crowd = seed%5 with seeded tint+size;
   stepper = gardener; children (73, 115, 207) stay kit; Mira and the old man keep theirs.
4. **Cost** (RTX, ANGLE D3D11, 844x390, High, nvidia-smi 293 MiB 0 % before each; tools/probes/pm2-time.mjs, same build,
   `crowd=kit` = before):
   - morning: kit 13.9 / 20.8 / 20.9 ms (median/p90/p99 frames), GPU 9.35-9.62 ms; town 13.9-14.0 / 20.9 / 21-27.8,
     GPU 9.27-9.66 (after LOD: 13.9/20.9/21.0, GPU 9.66); people updates 1.39 ms/frame before LOD, 0.96 after.
     (One town run read 20.8 median: noise near the 144 Hz steps; three later ones 13.9.)
   - film board 4: kit 20.9 / 27.8 / 90.2, GPU 13.34; town 20.8 / 27.8 / 41.8, GPU 12.06 (38 real skinned meshes).
   - morning walk (an2-morning): 13.9 / 27.8 / 34.8, as AN2's 13.9 / 27.7 / 34.8.
5. **Seen**: recordings quality/pm2/video/morning-844x390.webm, film-844x390.webm; stills quality/pm2/{morning,film,stage},
   sheets quality/pm2/*.jpg. Tints toned down after the green baker read neon.
Licence: public/kits/LICENSES/meshy.txt; budgets: tools/asset-budgets.json; README updated.

## Open / what still gives it away
- The same five faces repeat in the film crowd; three white-haired old men (tuner, kiter, the elder) in one shot.
- Faces close up: faceted, painted eyes that never turn; open mouth is a dark box.
- The children are still toy figures (no child model).
- Wanted new generations: a child; two or three more adults (younger, varied hair) so a crowd of 15 needs no repeats.
