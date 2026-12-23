# Task AS3: creatures, the pool's things, things for hands

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules). Notes: `experiments/bellweather-arcade/TASK-AS3-NOTES.md`. Paths below are from
`experiments/bellweather-arcade` unless they start with `docs/`.

## Why

Desmic, 19 Dec: "currently we are too much in opposition to the nature", and "in the year 4000, we would honor the nature
because we are not separate from it". 18 Dec: "Everything in that world has to show the abundance of material and
technology and intelligence we have in the world. Also beauty." 29 Nov: "boat, lanterns etc. feel out of place for a
magical and technologically advanced world set in year 4000". (All in `docs/WORLD-IN-DESMIC-WORDS.md`.)

It gives later tasks the models for four gaps in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` (search the titles):

- "No living creature is near the player": she hears birds and sees none. Nothing lands, scatters or goes quiet.
- "The quiet pool and the seal are peopled by stand-ins": the heron is a round blue songbird on two sticks, the boat a
  toy, the rod two bare cylinders. They fill the screen for about two minutes.
- "Nobody in the playable court makes anything by speaking, or uses anything": the gardener waters with an empty hand.
- "The people on the big halls beside the court are plain upright capsules that never turn."

## What the player gets, most felt first

Each is worth having alone. One finished thing is worth more than three half ones; stop wherever the time runs out.

1. **A heron at the pool.** Tall, still, a little severe, and plainly a heron from across the water. It says "I fish at
   night, at night, at…", so there is some comedy in its dignity. Come close and it turns its head to look at Zip.
2. **Swifts.** Quick dark sickles that pour out of the nest wall, cling at a hollow, and scatter when he runs up. When
   the Warden comes, their stopping will be felt.
3. **One small animal on the ground** that someone would follow just to see where it goes. A suggestion: the little golden
   long-tailed beast that is already in paintings 34 and 39. Task AS1 is making a dog and a cat for Zip's own words, so
   something else keeps the town's animal its own.
4. **The boat and the rod.** A boat for one still pool, which says "The tide takes the boat home". A rod somebody loves
   using, its line going into the water.
5. **A watering can and a loaf.** The can makes the gardener's gesture true. The loaf is a gift held in two hands, warm.
6. **People far away who walk.** Small figures with a stride on the halls' galleries, so the city stops looking like a model.

Look at these before you shape anything (`authoring/concepts/out/`):
`39-arrival-court-chatgpt-20261219.png` has nearly the whole list in one picture (white herons, swifts at the nest wall,
the golden beast on the stones, the loaf); `40-people-pursuits-chatgpt-20261219.png` has the loaf close;
`34-wind-print-habitat-chatgpt-20261217.png` is the agreed look (bold facets, rich darks, coral, turquoise).

## What exists to build on

- **The pool today:** `quality/av5/c/whole-1920/pool.jpg` shows it, and `madeOf()` in `src/city/inward-place.ts:42` builds
  it: boat (line 60), heron (65), fisher and rod (71 to 77). Where they stand and what they say is `sources` in
  `src/worlds/first-words-inward.ts` (from line 84). The pool is 2.6 m in radius; the boat and the heron both stand in its
  water, their middles only about .65 m and .5 m from its edge, so a long boat overhangs the rim unless IN1 moves it (say in
  your notes where yours should lie). The fisher sits on a stool just outside the water, facing it; the stand-in rod is
  2.2 m, its line 1.3 m. The heron is now scaled to 1.1 m by its longest side. Zip is framed as 1.9 m tall.
- **The old birds:** `src/kit/half-garden.ts:334` flew swallows of four triangles, .64 m across, between a wall's hollows
  and the court. It is switched off (`src/worlds/first-words-court-garden.ts:37`). The flight code is worth borrowing by
  whoever places yours. Today's wall is `public/props/place/place-nestwall.glb`, scaled to 12 m by
  `src/worlds/first-words-city.ts:728`.
- **The can:** the gardener's repertoire has a `Watering` clip with the comment "the hand holds no can"
  (`src/worlds/first-words-court-acting.ts:356`). The clip is in `public/characters/ual2-life.json` (3.8 s).
- **Holding a thing:** `src/court-scene.ts:89` hangs the old man's glass flower on the bone `HandR`. The townspeople are
  `public/characters/<name>.glb`, with `authoring/characters/people/<name>.blend` beside them. Open those to test a
  grip, or import the GLB; never save over them (MF2 is at work on `mira.blend`). `Watering` is stored as turns per bone in our own JSON,
  which Blender does not read: a hand-set pose like it is enough to find the grip.
- **Bread:** `MAKERS.loaf` in `src/kit/made-things.ts:28` and the three loaves in `src/film/set-pieces.ts:77` are flattened
  spheres.
- **Far people:** `buildGalleryPeople()` in `src/city/court-place.ts:371` slides instanced capsules at .7 m/s, coloured per
  instance (`OA_GALLERY_PEOPLE`, `src/worlds/first-words-city.ts:772`). `src/city/city.ts:757` (bridges) and
  `src/city/court-paint.ts:615` (boats on the lake wall) use capsules too.
- **Loading:** `loaderFor()` in `src/kit/kit.ts:34` reads Draco, not meshopt. `lambertize()` in `src/painted.ts:459` is what
  gives models the painted shading: it keeps colour maps, vertex colours, normal maps and glow, and drops metalness and
  roughness. A material with metalness over .2 also gains a faint blue glow, so leave metalness at 0 and put brass and
  shine into the painted colour.
- **Scripts to copy from:** `authoring/props/build_skiff.py` (named parts, vertex colours),
  `authoring/place/build_place.py` (textures, Draco), `authoring/characters/look_glb.py` (imports a GLB and renders
  stills). Its `anim` mode renders eight frames of the first action only, framed 3 m wide for a person, so your own copy
  needs to choose the clip and the frame size. The first two scripts export no motion: a GLB with clips needs
  `export_animations=True` and `export_skins=True`, and `export_apply=False` where there are shape keys
  (`authoring/characters/people/build_person.py:738` exports a skin and shape keys through Draco). The 4,000-triangle budget in `authoring/props/README.md`
  is an old phone figure, not a ceiling here. Report your counts.

### What each file holds

In `public/props/life/`, metres, y up, facing +z, so later tasks can drop them in. Names of files, clips and empties are
fixed because those tasks will call them; bones, shapes and lengths of motion are yours.

| File | Origin | Clips and empties |
|---|---|---|
| `heron.glb` | between the feet | few bones; `Still` (loop), `Look` (the head turns to someone), `Fish` (the strike) |
| `swift.glb` | the body's middle | few bones; `Fly` (wing beat, loop), `Glide`, `Perch` (clinging, a turn of the head) |
| `ground-animal.glb` | between the feet | few bones; `Idle` (a turn of the head), `Hop` (its way of going, loop), `Startle` |
| `boat.glb` | the waterline | no bones; it rocks from its origin |
| `rod.glb` | the grip; the tip toward +z | empty `Tip`; the line a separate part named `Line`, hanging from it |
| `watering-can.glb` | the grip; it pours toward +z | empty `Spout`, where the water leaves |
| `loaf.glb` | its underside | none |
| `far-walker.glb` | between the feet | see below |

- For swifts seen as a flock, a second light copy that can be instanced helps (`swift-far.glb`). Instanced meshes cannot
  carry bones here, but three r186 can give each instance its own shape-key mix (`InstancedMesh.setMorphAt`). So shape keys
  for wings up and wings down would do; so would two or three meshes of one stride. The far walker has the same
  need: choose the cheaper way that reads, and say in your notes how to drive it.
- The far walker is seen about a hundred at once (18 on each of six halls), from tens of metres to about 200 m. It is one
  plain figure for the galleries; AS4 makes the `-far` copies of the named townspeople. Keep its colour pale and neutral so the per-instance colour works.
- The loops close without a jump; `Look`, `Fish` and `Startle` begin and end at rest, so they can be blended in. `Fly`,
  `Hop` and the walk stay in place; note the ground speed each one matches. A clip cannot aim at a moving Zip, so note
  which bones of the heron's neck and head a later task can turn toward him.
- After export, import each GLB again and check that bones, clips, shape keys and colours survived Draco.

## What starts now, and what waits

**Now: all of it**, in Blender, with no source file and no game window. Finish the models, clips, stills, licence record and
notes, then stop and report.

**Later, by others:**

- **IN1** puts the heron, boat and rod at the pool (after TS4, PL1, SB3 and SP1).
- **WL2** brings the swifts, the ground animal and the far walkers into the court and halls (after WL1).
- **CT1** puts the can and the loaf in people's hands (after MF2, CM2 and SP1). Its brief names your `watering-can.glb` (empty
  `Spout`) and `loaf.glb`.

For each, write in your notes what the next worker needs: the offset and turn for `HandR` that you tested, sizes, clip
lengths, how to drive the instanced ones, and where Zip should react and to what.

## Files

- **Yours, all new:** `authoring/props/life/` (scripts), `public/props/life/` (the GLBs, and `PROVENANCE.json`: for each
  file its script, tool, origin and licence, "project-owned" for what you made), `quality/as3/`, `TASK-AS3-NOTES.md`.
- **Read only:** everything else. In particular `src/city/inward-place.ts` and `src/city/court-place.ts` (WL1),
  `src/city/city.ts` (CM2, WL1), `src/kit/half-garden.ts` (CM2, WL1), `src/court-scene.ts` (CM2),
  `src/worlds/first-words-court-acting.ts` (MF2), `src/worlds/first-words-inward.ts` (TS4), `src/kit/kit.ts` (WL1),
  `src/kit/made-things.ts` and `public/props/made/` (AS1), `public/props/way/` (AS2), `public/characters/` (MF2, ZM1, AS4).
- The bird, boat, cat and dog that Zip makes by speaking are AS1's. Yours belong to the town.

## Decided already, and not yours to decide

Decided by the supervisor: the list above and where it is used; Blender only, as a separate background process
(`"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -t 4 --factory-startup --python <script> -- <args>`); no
generator for now. If a thing does not reach the bar in Blender, saying so is a good result: keep its still, leave it out of
`public/`, and write in `authoring/props/life/generator-requests.md` the prompt for a reference picture, the prompt for
the model, its pose and size, which parts must come apart or bend, and what your attempt got wrong. The supervisor decides
what is run.

How everything looks, which animal it is and how it moves are yours. The world bible's list of things to avoid
(`docs/WORLD-BIBLE.md`, section 8) names wooden boats and rope; that is a planner's page, useful as a reason to ask what a
boat, a rod or a can would be in the year 4000. Nothing in this package waits for Desmic.

## What to show

JPEG sheets in `quality/as3/`, rendered from the exported GLB, not the .blend, one sheet per thing. Look at every one. Save
the heron's first, before you begin the swifts, so the supervisor can look early.

- Each thing: front, side, three-quarter and from the player's height, in warm morning light, beside a 1.7 m figure.
  Then small, as it stands in frames of 844x390 and 1920x1080: does it still read as itself?
- Each clip as a strip of eight frames, from the side that shows it best.
- In place: the heron, boat and rod around a disc of water 5.2 m across; a swift clinging to `place-nestwall.glb` at its
  game size and a few in the air; the can and the loaf in a townsperson's hands; a row of far walkers mid-stride beside
  the old capsule, at gallery distance.
- The heron, swift, animal and loaf beside a crop of painting 39, with a sentence each on where yours falls short.
- A table: triangles, bones, clips with lengths, materials, file size.

Say plainly that none of it was seen in the game: its light, haze and painted shading are not Blender's, and no motion was
judged at true speed in play, nor any sound.

If something in this brief cannot be done as written, stop and report instead of working around it.
