Model: Claude Opus 5.6 (`claude-opus-5-6`).

# TASK AS3 notes: creatures, the pool's things, things for hands

Brief: `docs/briefs/task-AS3.md`. 23 December 2026. Files are in metres, y up, facing +z.
**None of this has been seen in the game.** The pictures are Blender's; the game's light, haze and painted shading differ.
No motion was watched at true speed (only as strips of stills), and there is no sound.

## Status

Finished 10:45: nine GLBs and `PROVENANCE.json` in `public/props/life/`, fourteen sheets in `quality/as3/`, every one looked at.
`generator-requests.md` was not needed. Next: IN1, WL2 and CT1 use the files; a look on the RTX in the game's light.

## How to run

From `authoring/props/life/`, with `S=E:/Projects/VibeLearn/_scratch_review/as3`:
`bash run.sh build <thing...>` (GLBs into `$S`), `python jobs.py $S <folder of GLBs>`,
`bash run.sh look $S/<job>.json $S/<job> ...`, `python sheets.py $S ../../../quality/as3`,
`python provenance.py $S` (copies the GLBs to `public/props/life/`, writes `PROVENANCE.json`, prints the table).
Do not edit `run.sh` while one of its jobs is queued: bash reads it as it goes.

## What was made

| File | Triangles | Bones | Clips or shapes | Materials | Size |
|---|---|---|---|---|---|
| `heron.glb` | 2886 | 19 | Still 8 s, Look 4 s, Fish 5 s | 1 | 222 KB |
| `swift.glb` | 962 | 11 | Fly .267 s, Glide 2 s, Perch 4 s | 1 | 82 KB |
| `swift-far.glb` | 54 | 0 | WingsUp, WingsDown | 1 | 6 KB |
| `ground-animal.glb` | 2268 | 24 | Idle 6 s, Hop .5 s, Startle 1.8 s | 1 | 218 KB |
| `boat.glb` | 3203 | 0 | none | 2 | 100 KB |
| `rod.glb` | 2080 | 0 | none; empty `Tip`, parts `Line`, `Float` | 2 | 56 KB |
| `watering-can.glb` | 2136 | 0 | none; empty `Spout` | 1 | 66 KB |
| `loaf.glb` | 2200 | 0 | none | 1 | 84 KB |
| `far-walker.glb` | 264 | 0 | ContactL, PassL, ContactR, PassR | 1 | 39 KB |

Re-imported from the exported GLBs in Blender: bones, clips and lengths, shapes, empties and vertex colours all came back.

Every file has one map (a small brush-stroke tile) times vertex colours, metalness 0, Draco. The lamp and the fishing line
are second materials that glow.

## For IN1 (heron, boat, rod at the pool)

- **Heron**: 1.32 m tall. `Still` loops (8 s); `Look` (4 s) and `Fish` (5 s) begin and end at rest.
  - Aim it at Zip with `Neck3`, `Neck4`, `Neck5` and `Head`, after the mixer has run. `Look` shares its turn between them
    .06 / .16 / .24 / .54. `Jaw` opens the beak at about 15 to 17 degrees on x, so it can speak.
  - The strike puts the beak's tip at (0, -.045, .629) from its feet: put the ripple there. In the pictures its feet stand at the
    water's surface level; stand it lower if the water should cover its toes.
  - Where tested: pool centre + (1.45, -1.55), as in the present sources.
- **Boat**: x ±.285, y -.085 to 1.301, z -.738 to .885; the lamp is at (0, .538, .781). Its floor is .046 above the
  waterline, so a flat water plane does not show inside; keep its bobbing under about 4 cm.
  - Where tested: pool centre + (-1.6, -1.1), yaw -.60 instead of the present .4, so that it lies along the rim inside the water.
- **Rod**: `Tip` at (0, .062, 1.96); `Line` hangs from it, 1.3 m, with `Float` at its end.
  - In the fisher's hand: `bones.HandR.add(rod)`, `position.set(0, -.075, -.024)`, `rotation.set(-1.134, -3.129, .104)`.
    This was fitted to my own sitting pose (`SIT` in `jobs.py`), with the fingers closed. Another pose needs its own turn.
  - Turn `Tip` back by the rod's tilt so the line hangs plumb. For a longer line scale `Line` in y and set `Float` to y = -length.

## For WL2 (swifts, animal, far walkers)

- **swift.glb**: span .67 m. `Fly` .267 s loop (matches about 9 m/s, my choice), `Glide` 2 s loop, `Perch` 4 s loop.
  - `Perch` expects the wall in front of it: root .05 m off the wall, +z toward the wall. Tested on `place-nestwall.glb` at 12 m wide.
- **swift-far.glb**: 54 triangles, no bones, for `InstancedMesh.setMorphAt`. `WingsUp` and `WingsDown`; both 0 is level.
  With `s = sin(phase)`: `WingsUp = max(0, s)`, `WingsDown = max(0, -s)`.
- **ground-animal.glb**: `Idle` 6 s loop; `Hop` .5 s loop, matches 1.6 m/s; `Startle` 1.8 s, begins and ends at rest.
- **far-walker.glb**: 1.749 m, 264 triangles. Shapes in walking order `ContactL`, `PassL`, `ContactR`, `PassR`.
  Blend each into the next so that the weights add to 1; all 0 is standing. One cycle covers 1.46 m (computed), so at .7 m/s it
  lasts about 2.1 s. Give each instance its own phase, and tint by `instanceColor`.

## For CT1 (can and loaf in hands)

The offsets are in the game's own frame for people (they face -z, as `src/people/real-people.ts` turns them).

- **Watering can**, gardener, clip `Watering` at frame 57: `bones.HandR.add(can)`, `position.set(0, -.080, -.026)`,
  `rotation.set(-.943, -2.747, .279)`. That tips it 16 degrees to pour.
  The hand turns during the clip, so check the rest of it: only frame 57 was tested.
  - `Spout` at (0, -.019, .331): water starts there. The foot is at y -.292 from the grip.
- **Loaf**, baker: .376 wide (x), .163 high, .224 deep. It lies across both palms: midway between them and .012 below their mean height, long side
  from hand to hand. The pose is `ARMS` in `jobs.py` (elbows forward, palms up); `GIVE` holds it out. Hang it on the chest, or
  place it each frame from both hands; on one hand alone it will slide off the other.

## Where Zip could react (ideas)

- The heron strikes and misses: Zip looks into the water for what it wanted. When the heron looks at him, he stands on one leg.
- A swift lands: he goes still, so as not to frighten it. The animal startles: he takes a step back too, and says sorry.
- The float dips: he sees it before the fisher does.

## Faults and what is not checked

Seen on the sheets, left as they are:

- **AS3-D1** swift: the wings' back edge is saw-toothed, and small gaps show at the bend of the folded wing. Visible within about 1 m only.
- **AS3-D2** swift: solid blue above. Painting 39's flying birds are white and black, and its nesting birds are plump; ours are slimmer and darker.
- **AS3-D3** far walker: a tint colours the face and hands too (a blue coat gives a blue face). At 30 m it does not show. For nearer use
  tint only pale colours, or mask the skin.
- **AS3-D4** loaf: tall straight sides and a flat rim; painting 39's is lower, rounder and shines. `scale.y` about .8 brings it nearer (not tried).
- **AS3-D5** heron: neck facets show close up, and the neck goes to plain white in warm sun; the painting's has gold edges and softer shadow.
- **AS3-D6** ground animal: stands stiff-legged and thinner than the paintings' beast, whose body bends and reaches with its paws.
- **AS3-D7** boat: dark brush marks on the pale sail look a little like dirt.
- **AS3-D8** rod: narrow dark gaps between some turns of the grip's cord, close up only.
- **AS3-D9** fisher's float hangs a few centimetres above the water in the pool picture: lengthen the line slightly in place.
- Sheet faults only: tail tips are cropped in the hop and startle strips; the townsperson is cropped in the far walkers' row.

Not checked: anything in the game; motion at speed; loops by eye across the seam (the scripts key the first and last frame the same);
the can through the rest of `Watering`; the rod in the fisher's real sitting clip; `swift-far` and `far-walker` as real `InstancedMesh`es.

Nothing here needs a change in another owner's file.
