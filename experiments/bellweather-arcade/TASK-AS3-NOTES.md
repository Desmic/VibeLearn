Model: Claude Opus 5.6 (`claude-opus-5-6`).

# TASK AS3 notes: creatures, the pool's things, things for hands

Brief: `docs/briefs/task-AS3.md`. 23 December 2026. Files are in metres, y up, facing +z.
**None of this has been seen in the game.** The pictures are Blender's; the game's light, haze and painted shading differ.
No motion was watched at true speed (only as strips of stills), and there is no sound.

## Status

Two rounds, 23 December. The second one carried out `_scratch_review/sup/followup-AS3.txt`: loaf reshaped, the animal's hop and body, the can's grip,
the swift's wings, the heron's neck, the boat's strokes, white material colours, and these notes. File names, and the loaf's and the can's
origin, size and up axis, are as before. Next: IN1, WL2 and CT1 use the files; a look on the RTX in the game's light.

## How to run

From `authoring/props/life/`, with `S=E:/Projects/VibeLearn/_scratch_review/as3`:
`bash run.sh build <thing...>` (GLBs into `$S`), `python jobs.py $S <folder of GLBs>`,
`bash run.sh look $S/<job>.json $S/<job> ...`, `python sheets.py $S ../../../quality/as3`,
`python provenance.py $S` (copies the GLBs to `public/props/life/`, writes `PROVENANCE.json`, prints the table).
`bash run_fit.sh can loaf paws beak` measures the grip, the loaf over the hands, the animal's feet and the heron's strike (answer in `$S/fit.log`);
`can` also writes `can-grip.json`, which `jobs.py` reads. `jobs.py` reads the clip from `public/characters/ual2-life.json`, and `sheets.py` cuts the
painting crops from `authoring/concepts/out/39-arrival-court-chatgpt-20261219.png` and `34-wind-print-habitat-chatgpt-20261217.png`.
Do not edit `run.sh` while one of its jobs is queued: bash reads it as it goes.

## What was made

| File | Triangles | Bones | Clips or shapes | Materials | Size |
|---|---|---|---|---|---|
| `heron.glb` | 3146 | 19 | Still 8 s, Look 4 s, Fish 5 s | 1 | 229 KB |
| `swift.glb` | 1314 | 11 | Fly .267 s, Glide 2 s, Perch 4 s | 1 | 96 KB |
| `swift-far.glb` | 54 | 0 | WingsUp, WingsDown | 1 | 6 KB |
| `ground-animal.glb` | 2540 | 24 | Idle 6 s, Hop .5 s, Startle 1.8 s | 1 | 230 KB |
| `boat.glb` | 3203 | 0 | none | 2 | 96 KB |
| `rod.glb` | 2080 | 0 | none; empty `Tip`, parts `Line`, `Float` | 2 | 56 KB |
| `watering-can.glb` | 2136 | 0 | none; empty `Spout` | 1 | 66 KB |
| `loaf.glb` | 2300 | 0 | none | 1 | 85 KB |
| `far-walker.glb` | 264 | 0 | ContactL, PassL, ContactR, PassR | 1 | 39 KB |

Re-imported from the exported GLBs in Blender: bones, clips and lengths, shapes, empties and vertex colours all came back.

Every file is vertex colours, metalness 0, Draco. Seven of the nine multiply them by one small brush-stroke tile (`strokes.png`; the loaf and the boat use the
fainter, warmer `strokes-soft.png`); `swift-far` and `far-walker` have no texture. The lamp and the fishing line are second materials that glow. Every
material's own colour is white, so the game shows the vertex colours as they are.

## For IN1 (heron, boat, rod at the pool)

- **Heron**: 1.32 m tall. `Still` loops (8 s); `Look` (4 s) and `Fish` (5 s) begin and end at rest.
  - **Height**: put its root .14 m **under** the water's surface, as in the pool pictures: its feet do not show. `Fish` strikes at (0, -.045, .629)
    from the root, so at that depth the beak meets the surface at (0, .14, .60), from 2.27 to 2.40 s of the clip. The ripple belongs there, not at the beak's tip.
  - **Turning the neck to Zip** (AS3-R2). These are Blender bones: each bone's own y runs along the bone, so a plain y turn rolls the head round
    the beak. After the mixer, for `Neck3`, `Neck4`, `Neck5` and `Head` (in that order, shares .06 / .16 / .24 / .54 of the yaw), turn about the
    heron's up axis as seen from the bone's parent, and put that turn in front:
    `axis.set(0, 1, 0).transformDirection(heron.matrixWorld)`, then into the parent's frame with the inverse of the parent's world quaternion;
    `bone.quaternion.premultiply(q.setFromAxisAngle(axis, yaw * share))`; then `bone.updateMatrixWorld(true)` before the next bone.
  - **The beak**: `Jaw` has a rest turn of about 17 degrees. Multiply onto the pose it has: `Jaw.quaternion.multiply(q.setFromAxisAngle(X, open))`,
    with `open` up to about .28 (16 degrees). Never set `Jaw.rotation.x`.
  - Pictured at pool centre + (1.45, -1.55), yaw -1.25. Give it its own yaw, side-on or three-quarter to the usual approach: end-on it is a thin pale
    post on a phone. Judge the neck in the game's light.
- **Boat**: x ±.285, y -.085 to 1.301, z -.738 to .885; the lamp is at (0, .538, .781). Its floor is .046 above the
  waterline, so a flat water plane does not show inside; keep its bobbing under about 4 cm.
  - Where tested: pool centre + (-1.6, -1.1), yaw -.60 instead of the present .4, so that it lies along the rim inside the water.
- **Rod**: `Tip` at (0, .062, 1.96); `Line` hangs from it, 1.3 m, with `Float` at its end.
  - **The line's length**: `length` = the height of `Tip` above the water; `Line.scale.y = length / 1.3`; `Float.position.y = -length`.
    The pool pictures raise the rod 24 degrees and use 1.573 m (scale 1.21). At 1.456 m the float still hung clear.
  - Turn `Tip` back by the rod's tilt so the line hangs plumb.
  - **The hand**: the fisher has no sitting clip. `sit()` in `src/city/inward-place.ts` poses him in code (right upper arm .9 rad, lower arm .5 rad,
    fingers open). My offset `bones.HandR.add(rod)`, `position.set(0, -.075, -.024)`, `rotation.set(-1.134, -3.129, .104)` was fitted to `SIT` in
    `jobs.py` instead: right upper arm 38 degrees forward (.66 rad), lower arm 58 (1.01 rad), fingers closed. Give `sit()` those two arm turns and
    close the hand with `p.curl(null, 1.2)`, or fit the rod again to the pose as it is.
  - **Check the sign first.** `sit()` turns arms and thighs by a negative x. The people from `real-people.ts` face -z, and every pose in
    `people-acting.ts` lifts an arm forward with a positive x. From reading the code, `sit()` would bend such a person backward. Not run.

## For WL2 (swifts, animal, far walkers)

- **swift.glb**: span .67 m. `Fly` .267 s loop (matches about 9 m/s, my choice), `Glide` 2 s loop, `Perch` 4 s loop.
  - `Perch` expects the wall in front of it: root .05 m off the wall, +z toward the wall. Tested on `place-nestwall.glb` at 12 m wide. That wall is
    flat: it has no hollows, so let them come from behind the greenery or the top edge. Keep a perch a body's length (.35 m) below the ledge, and
    vary tilt and spacing: in the pictures they all hang alike.
- **swift-far.glb**: 54 triangles, no bones, no texture, for `InstancedMesh.setMorphAt`. `WingsUp` and `WingsDown`; both 0 is level.
  With `s = sin(phase)`: `WingsUp = max(0, s)`, `WingsDown = max(0, -s)`. At 25 to 60 m most are specks on a phone: fly them at 10 to 25 m, or scale up.
- **ground-animal.glb**: `Idle` 6 s loop; `Hop` .5 s loop, matches 1.6 m/s; `Startle` 1.8 s, begins and ends at rest.
- **far-walker.glb**: 1.749 m, 264 triangles. Shapes in walking order `ContactL`, `PassL`, `ContactR`, `PassR`.
  No texture. Blend each into the next so that the weights add to 1; all 0 is standing. One cycle covers 1.46 m (computed), so at .7 m/s it
  lasts about 2.1 s. Give each instance its own phase, and tint by `instanceColor`, in light colours: the tint also colours the face and hands.

## For CT1

Frame: the game's own for people (they face -z). Bones have no turn at rest. Numbers are from `can-grip.json` and `arms.py`.

**Can, gardener, whole clip `Watering`.** The clip turns her palm up, so no fixed offset can both lie in her hand and pour ahead. Two bones are
therefore set after the mixer, every frame while she holds the can:

```ts
// once
bones.HandR.add(can); can.position.set(.0177, -.0665, -.0142); can.rotation.set(-.7714, 1.9476, .5856);   // Euler order XYZ
p.curl(null, 1.2);
const K = new T.Quaternion(-.0153, .6322, -.1198, .7653), OUT = new T.Quaternion(0, 0, .2079, .9781);     // OUT: 24 degrees
// every frame, after the mixer (body = bones.Hips.parent; q, b = two spare quaternions)
bones.UpperArmR.quaternion.premultiply(OUT); bones.LowerArmR.updateWorldMatrix(true, false);
bones.HandR.quaternion.copy(bones.LowerArmR.getWorldQuaternion(q)).invert().multiply(body.getWorldQuaternion(b)).multiply(K);
```

- Ease both in and out (slerp from the clip's own turn) when she takes the can and puts it down.
- `Spout` is at (0, -.019, .331): water starts there. The can then points ahead and leans 24 degrees forward in every frame.
- Measured every sixth frame: the can never cuts her clothes; nearest .9 cm, at frame 96. With less than 24 degrees it cuts her skirt at the start and end.
- `src/city/town-life.ts` now has `rotation.set(-.943, -2.747, .279)`: that is my first fit, which leaves her fingers off the handle. Replace it.

**Loaf, baker.** Each frame: midway between `FingersL` and `FingersR` (not the wrists), raised **.022**, long side from hand to hand, a palm under each end.

- `ReachOut` cannot carry it: from frame 30 to 90 her hands are .59 to .85 m apart, one up to .5 m higher; the loaf is .377 long.
  Set the arms after the mixer instead (quaternions x, y, z, w):

| Bone | Held (`ARMS`) | Held out (`GIVE`) |
|---|---|---|
| UpperArmL | .1391, .0049, -.0346, .9897 | .3254, .0114, -.0330, .9449 |
| UpperArmR | .1391, -.0049, .0346, .9897 | .3254, -.0114, .0330, .9449 |
| LowerArmL | .5565, -.1982, .1388, .7948 | .3563, -.2865, .1158, .8818 |
| LowerArmR | .5839, .1932, -.1456, .7749 | .3762, .2838, -.1222, .8735 |
| HandL, HandR | -.1045, 0, 0, .9945 | -.0698, 0, 0, .9976 |

- Check it from a low side camera, and look at both things at 1920x1080: at 844x390 they are a few pixels.

## Where Zip could react (ideas)

- The heron strikes and misses: Zip looks into the water for what it wanted. When the heron looks at him, he stands on one leg.
- A swift lands: he goes still, so as not to frighten it. The animal startles: he takes a step back too, and says sorry.
- The float dips: he sees it before the fisher does.

## Faults and what is not checked

| Row | Now |
|---|---|
| AS3-D1 swift's saw edge and holes | Feather tips follow one curve and a skin closes the wing. Small teeth remain on the back edge, at an estimated 3 to 4 m on desktop, 1.4 m at 844x390 |
| AS3-D2 swift's colour | Wider white belly, pale underwings; the back stays blue (supervisor's decision) |
| AS3-D3 far walker's tint colours the face and hands | Stays: light tints only, or mask the skin before nearer use |
| AS3-D4 loaf | Reshaped: low dome, tapered ends, no rim. Up close the cuts have a fine jagged edge |
| AS3-D5 heron's neck | Less white, gold on one side, lavender under the throat, more rings at the bends |
| AS3-D6 ground animal | Bent forelegs, arched back, three toes a foot, brow seated, weight shift in `Idle` |
| AS3-D7 boat | Fainter, warmer strokes on sail and hull |
| AS3-D8 rod's cord gaps | Stay, close up only |
| AS3-D9 float above the water | See the line's length above |
| AS3-R1 hop | Lowest point of every planted paw, read from the GLB: 0 to 2 mm above the ground in `Idle`, `Hop` and `Startle`; none goes under |

The five perched swifts all hang alike in the nest pictures.

Not checked: anything in the game; motion at speed; loops by eye across the seam (the scripts key the first and last frame the same); the
code under "For CT1" as TypeScript (the same sums ran in Blender); the rod with `sit()`; `swift-far` and `far-walker` as real `InstancedMesh`es.

Nothing here needs a change in another owner's file.
