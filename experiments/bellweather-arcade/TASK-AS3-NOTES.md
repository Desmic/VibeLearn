Model: Claude Opus 5.6 (`claude-opus-5-6`).

# TASK AS3 notes: creatures, the pool's things, things for hands

Brief: `docs/briefs/task-AS3.md`. 23 December 2026. Files are in metres, y up, facing +z.
**None of this has been seen in the game.** The pictures are Blender's; the game's light, haze and painted shading differ.
No motion was watched at true speed (only as strips of stills), and there is no sound.

## Status

Three rounds, 23 December. The third carried out `_scratch_review/sup/followup-AS3F.txt`: the code in these notes corrected (the old lines piled up turns), the can's grip and
tipping, the rod fitted to the game's fisher, the animal's eye, the loaf's cuts, the baker's hands, the swift's wing edge. File names, and the loaf's and the
can's origin, size and up axis, are as before. Next: IN1, WL2 and CT1 use the files; a look on the RTX in the game's light.

## How to run

From `authoring/props/life/`, with `S=E:/Projects/VibeLearn/_scratch_review/as3`:
`bash run.sh build <thing...>` (GLBs into `$S`), `python jobs.py $S <folder of GLBs>`,
`bash run.sh look $S/<job>.json $S/<job> ...`, `python sheets.py $S ../../../quality/as3`,
`python provenance.py $S` (copies the GLBs to `public/props/life/`, writes `PROVENANCE.json`, prints the table).
`bash run_fit.sh <can|rod|loaf|paws|beak>` measures one thing at a time: the can's grip and its way past her clothes, the fisher's grip, the loaf over the hands, the animal's
feet, the heron's strike. Each has its own log, `$S/fit-<thing>.log`. `can` and `rod` write `can-grip.json` and `rod-grip.json`, which `jobs.py` reads; the final can run was `can pairs=1.19,1.33`. `jobs.py` reads the clip from `public/characters/ual2-life.json`, and `sheets.py` cuts the
painting crops from `authoring/concepts/out/39-arrival-court-chatgpt-20261219.png` and `34-wind-print-habitat-chatgpt-20261217.png`.
Do not edit `run.sh` while one of its jobs is queued: bash reads it as it goes.

## What was made

| File | Triangles | Bones | Clips or shapes | Materials | Size |
|---|---|---|---|---|---|
| `heron.glb` | 3146 | 19 | Still 8 s, Look 4 s, Fish 5 s | 1 | 229 KB |
| `swift.glb` | 1374 | 11 | Fly .267 s, Glide 2 s, Perch 4 s | 1 | 99 KB |
| `swift-far.glb` | 54 | 0 | WingsUp, WingsDown | 1 | 6 KB |
| `ground-animal.glb` | 2604 | 24 | Idle 6 s, Hop .5 s, Startle 1.8 s | 1 | 230 KB |
| `boat.glb` | 3203 | 0 | none | 2 | 96 KB |
| `rod.glb` | 2080 | 0 | none; empty `Tip`, parts `Line`, `Float` | 2 | 55 KB |
| `watering-can.glb` | 2136 | 0 | none; empty `Spout` | 1 | 66 KB |
| `loaf.glb` | 2300 | 0 | none | 1 | 90 KB |
| `far-walker.glb` | 264 | 0 | ContactL, PassL, ContactR, PassR | 1 | 39 KB |

Re-imported from the exported GLBs in Blender: bones, clips and lengths, shapes, empties and vertex colours all came back.

Every file is vertex colours, metalness 0, Draco. Seven of the nine multiply them by one small brush-stroke tile (`strokes.png`; the loaf and the boat use the
fainter, warmer `strokes-soft.png`); `swift-far` and `far-walker` have no texture. The lamp and the fishing line are second materials that glow. Every
material's own colour is white, so the game shows the vertex colours as they are.

## For IN1 (heron, boat, rod at the pool)

- **Heron**: 1.32 m tall. `Still` loops (8 s); `Look` (4 s) and `Fish` (5 s) begin and end at rest.
  - **Height**: put its root .14 m **under** the water's surface, as in the pool pictures: its feet do not show. `Fish` strikes at (0, -.045, .629)
    from the root, so at that depth the beak meets the surface at (0, .14, .60), from 2.27 to 2.40 s of the clip. The ripple belongs there, not at the beak's tip.
  - **Turning the neck to Zip, and the beak** (AS3-R2, R16). The mixer writes a bone only when its value changes, and these clips hold still for long
    spans, so a turn multiplied on after it piles up frame by frame. Put the bones back first, with `poseBase` from `src/kit/pose-hold.ts`:

```ts
// once
const NECK: [string, number][] = [['Neck3', .06], ['Neck4', .16], ['Neck5', .24], ['Head', .54]];   // each bone's share of the yaw
const hold = poseBase([...NECK.map(n => bone(n[0])), bone('Jaw')]);
// every frame
hold.restore(); mixer.update(dt); hold.keep();
for (const [n, share] of NECK) {
  const b = bone(n); b.parent!.updateWorldMatrix(true, false); heron.getWorldQuaternion(h); b.parent!.getWorldQuaternion(p).invert();
  axis.set(0, 1, 0).applyQuaternion(h).applyQuaternion(p);          // the heron's up, seen from the bone's parent
  b.quaternion.premultiply(q.setFromAxisAngle(axis, yaw * share));  // in front: a plain y turn would roll the head round the beak
}
bone('Jaw').quaternion.multiply(q.setFromAxisAngle(X, open));       // open: 0 to .28 rad; its rest turn is 17 degrees, so never set rotation.x
```

  - Pictured at pool centre + (1.45, -1.55), yaw -1.25. Give it its own yaw, side-on or three-quarter to the usual approach: end-on it is a thin pale
    post on a phone. Judge the neck in the game's light.
- **Boat**: x ±.285, y -.085 to 1.301, z -.738 to .885; the lamp is at (0, .538, .781). Its floor is .046 above the
  waterline, so a flat water plane does not show inside; keep its bobbing under about 4 cm.
  - Where tested: pool centre + (-1.6, -1.1), yaw -.60 instead of the present .4, so that it lies along the rim inside the water.
- **Rod**: `Tip` at (0, .062, 1.96); `Line` hangs from it, 1.3 m, with `Float` at its end.
  - **The line's length**: `length` = the height of `Tip` above the water; `Line.scale.y = length / 1.3`; `Float.position.y = -length`.
    The pool pictures still use a fixed 1.573 m (scale 1.21), set for the earlier, taller sitter: with `cloud.glb` the float is not visible there, probably under the
    surface. Take the length from `Tip`'s real height, not from the pictures.
  - **The code that is there now** (AS3-R22): `src/city/inward-place.ts:366` looks for `fishing-line`, takes its lower end at local y -.65, stretches it, and
    draws the ripple and the ring there. With this rod it finds nothing and the rings stop. Look up `Float` instead, use its place in the world for the
    ripple and the ring, set the length as above, and drop the old stretch. Renaming `Line` is not enough: it hangs from its top.
  - Draw `Float` about twice as large: on a phone it is a pixel or two (AS3-R28).
  - Turn `Tip` back by the rod's tilt so the line hangs plumb.
  - **`sit()` bends the fisher backward, and they face away from the pool** (AS3-R19; read in the code, not run). People from `real-people.ts` face -z and lift a
    limb forward with a positive x; `sit()` uses negative x. `madeOf()` gives the root no turn, so their back is to the water. Do both together for the
    fisher: `p.root.rotation.y = Math.PI`, and the x and z signs in `sit()` flipped. The sleeper shares `sit()`: look at that one by eye.
  - **The hand**, fitted to the person the game seats there, **`cloud.glb`, seed 4107** (AS3-R18; the supervisor keeps this person). In the game's frame the arm turns
    are **+.66 rad** (UpperArmR) and **+1.01 rad** (LowerArmR) about x and nothing about z, the spine -.12. `SIT` in `jobs.py` has them negative because the model file faces the other way.
    In `p.act`: `b.HandR.quaternion.set(-.3072, .1577, -.3335, .8772)`; once: `p.curl(null, 1.20)`.
    `bones.HandR.add(rod)`, `rod.position.set(-.0035, -.0511, -.0279)`, `rod.rotation.set(-.3506, 2.4361, -.2975)` (order XYZ). The rod then points ahead of them, 24 degrees up.
    With other arm turns or another person these numbers do not hold: run `bash run_fit.sh rod` again.
  - Fingers come over the rod and hold it; the widest open stretch is 120 degrees, because this person's first finger bone is only 1.5 cm long. Curled, `cloud.glb`'s little-finger side
    pulls out into a sharp point: that is the skin weighting of `cloud.glb`, not mine to change; it shows only within about a metre. The rod's grip is thinner than before.

## For WL2 (swifts, animal, far walkers)

- **swift.glb**: .77 m from tip to tip at rest (the far copy is .70 m: scale it by about 1.1 if a swap shows). `Fly` .267 s loop (matches about 9 m/s, my choice), `Glide` 2 s loop, `Perch` 4 s loop.
  - `Perch` expects the wall in front of it: root .05 m off the wall, +z toward the wall. Tested on `place-nestwall.glb` at 12 m wide. That wall is
    flat: it has no hollows, so let them come from behind the greenery or the top edge. Keep a perch a body's length (.35 m) below the ledge, and
    vary them: roll by up to about 25 degrees, uneven spacing, a different start in the clip, some side-on so that the white throat shows. In the pictures they all hang alike.
    Look at it at 844x390.
- **swift-far.glb**: 54 triangles, no bones, no texture, for `InstancedMesh.setMorphAt`. `WingsUp` and `WingsDown`; both 0 is level.
  With `s = sin(phase)`: `WingsUp = max(0, s)`, `WingsDown = max(0, -s)`. At 25 to 60 m most are specks on a phone: fly them at 10 to 25 m, or scale up.
- **ground-animal.glb**: its eye is mended (round three), so a close shot is possible. `Idle` 6 s loop; `Hop` .5 s loop, matches 1.6 m/s; `Startle` 1.8 s, begins and ends at rest.
- **far-walker.glb**: 1.749 m, 264 triangles. Shapes in walking order `ContactL`, `PassL`, `ContactR`, `PassR`.
  No texture. Blend each into the next so that the weights add to 1; all 0 is standing. One cycle covers 1.46 m (computed), so at .7 m/s it
  lasts about 2.1 s. Give each instance its own phase, and tint by `instanceColor`, in light colours: the tint also colours the face and hands.

## For CT1

Frame: the game's own for people (they face -z). Bones have no turn at rest. Numbers are from `can-grip.json` and `arms.py`.

**Can, gardener, clip `Watering`.** The clip turns her palm up, so no fixed offset can both lie in her hand and pour ahead. Three bones are therefore set
again after the clip. They go in `q.p.act`, set in `give()` (after `act()` has cleared it). **Not in `live()`, and not simply "every frame"**: beyond 7 m
and off screen a person's update is skipped, and the 24 degrees would be added to an arm that already has them (AS3-R17).

```ts
// in give(), for the can in her hand (not for the can that lies on the paving after the loss)
prop.position.set(.019, -.0699, -.0104); prop.rotation.set(-.7714, 1.9476, .5856);   // Euler order XYZ
q.p.curl(null, 1.40);
const X = new T.Vector3(1, 0, 0), K = new T.Quaternion(.0083, .5964, -.0873, .7979), OUT = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.419);   // 24 degrees
const a = new T.Quaternion(), d = new T.Quaternion(), w = new T.Vector3();
q.p.act = b => {
  const body = b.Hips.parent!;
  b.UpperArmR.quaternion.premultiply(OUT); body.worldToLocal(b.HandR.getWorldPosition(w));       // how far ahead of her hips the wrist is, says how much she pours: no clock needed
  const pour = T.MathUtils.smoothstep(b.Hips.position.z - w.z, 0.16, 0.28);                  // 0 carried, 1 pouring
  b.UpperArmR.quaternion.premultiply(d.setFromAxisAngle(X, 0.384 * pour));                      // the arm comes up a little and the elbow straightens as the can tips
  b.LowerArmR.quaternion.slerp(d.identity(), 0.65 * pour); b.LowerArmR.updateWorldMatrix(true, false);
  b.HandR.quaternion.copy(b.LowerArmR.getWorldQuaternion(a)).invert().multiply(body.getWorldQuaternion(d));
  b.HandR.quaternion.multiply(d.setFromAxisAngle(X, -0.349 * pour)).multiply(K);
};
// when the can goes: in the timed removal in live() (before home(q)) and at the top of release(), where the prop is removed (release(q, true) returns early)
q.p.curl(null, null); q.p.act = null;   // (the second one for the can only)
```

- **These replace the numbers of the second round** (position .0177, -.0665, -.0142): the handle is thinner, the grip deeper, the can tips. Take all of them together, with
  the new `watering-can.glb`, and keep them in one place.
- `curl` keeps its value until it is called again: without `p.curl(null, null)` she keeps a fist (AS3-R21).
- **Watering lasts 3.8 s; the deed `make-can` lasts 8** (`src/worlds/first-words-town.ts`). After the clip she would go on to kneel or pull plants with the can in her
  hand. Give it `loop: true` or `secs` of about 3.6 (AS3-R20). The clip's first and last frame differ by at most 5.2 degrees in any bone, so the
  seam should be small; look at it. The can was measured in `Watering` only.
- **The can tips now** (AS3-R24): it leans 20 degrees forward while carried and 40 while her arm is out, about frames 18 to 96 (.6 to 3.2 s).
- `Spout` is at (0, -.019, .331). Let water run from it only while `pour` is above about .9.
- Measured every sixth frame of the clip: the can never cuts her clothes; nearest 3.3 cm, at frame 102. With 15 degrees or less in `OUT` it cuts her skirt. The wrist bends 72 to 93 degrees
  from the forearm, a good deal, but it reads as pouring in the pictures.
- **The grip** (AS3-R10): thumb side and fingers now both come round the wrapped handle. The test is new: walking round the handle, the widest stretch without skin near it is
  80 degrees. People have two finger bones for the whole hand, so this is about as close as it gets: the first finger lies along the handle and the knuckles are sharp.
- Look from close by, and from beyond 7 m, where people are updated less often.

**Loaf, baker.** Each frame: midway between `FingersL` and `FingersR` (not the wrists), raised **.018** (it was .022 before the hands were turned up), long side from hand to hand, a palm under each end.

- `ReachOut` cannot carry it: from frame 30 to 90 her hands are .59 to .85 m apart, one up to .5 m higher; the loaf is .377 long.
  Set the arms in `q.p.act` instead: `b.UpperArmL.quaternion.set(...)` and so on. Set them, do not multiply them on (quaternions x, y, z, w):

| Bone | Held (`ARMS`) | Held out (`GIVE`) |
|---|---|---|
| UpperArmL | .1391, .0049, -.0346, .9897 | .3254, .0114, -.033, .9449 |
| UpperArmR | .1391, -.0049, .0346, .9897 | .3254, -.0114, .033, .9449 |
| LowerArmL | .5839, -.1932, .1456, .7749 | .3762, -.2838, .1222, .8735 |
| LowerArmR | .5839, .1932, -.1456, .7749 | .3762, .2838, -.1222, .8735 |
| HandL | .0349, 0, 0, .9994 | .0349, 0, 0, .9994 |
| HandR | .0698, 0, 0, .9976 | .0698, 0, 0, .9976 |

- New in round three (AS3-R26): both hands turned up at the wrist and the left forearm raised, so the fingers follow the underside.
- The game's `across()` puts the loaf .012 below the middle: it must be **0.018 above**.
- Check it from a low side camera, and look at both things at 1920x1080: at 844x390 they are a few pixels.

## Where Zip could react (ideas)

- The heron strikes and misses: Zip looks into the water for what it wanted. When the heron looks at him, he stands on one leg.
- A swift lands: he goes still, so as not to frighten it. The animal startles: he takes a step back too, and says sorry.
- The float dips: he sees it before the fisher does.

## Faults and what is not checked

| Row | Now |
|---|---|
| AS3-D1 swift's saw edge and holes | Feather tips follow one curve and a skin closes the wing. Round three: the front edge is one clean line, and shoulder feathers close the gap at the back in `Perch`, but for a thin slit. Small teeth remain on the inner back edge and a hair-thin point at the wingtip, seen from below: keep it beyond about 3 m |
| AS3-D2 swift's colour | Wider white belly, pale underwings; the back stays blue (supervisor's decision) |
| AS3-D3 far walker's tint colours the face and hands | Stays: light tints only, or mask the skin before nearer use |
| AS3-D4, R27 loaf | Low dome, tapered ends; the cuts now run in clean lines. Up close there is a small gap (about 1 cm) between crust and the heel of her right hand |
| AS3-D5 heron's neck | Less white, gold on one side, lavender under the throat, more rings at the bends |
| AS3-D6, R25 ground animal | Bent forelegs, arched back, three toes a foot, weight shift in `Idle`. The eye is one low lens laid on the skull, whole from both sides; the brow is gone |
| AS3-D7 boat | Fainter, warmer strokes on sail and hull |
| AS3-D8 rod's cord gaps | Stay, close up only |
| AS3-D9 float above the water | See the line's length above |
| AS3-R1 hop | Lowest point of every planted paw, read from the GLB: 0 to 2 mm above the ground in `Idle`, `Hop` and `Startle`; none goes under |

The five perched swifts all hang alike in the nest pictures.

Not checked: anything in the game; motion at speed; loops by eye across the seam (the scripts key the first and last frame the same); the
code under "For CT1" as TypeScript (the same sums ran in Blender); the rod with `sit()`; `swift-far` and `far-walker` as real `InstancedMesh`es.

Changes wanted in other owners' files are under "For IN1" (`src/city/inward-place.ts`) and "For CT1" (`src/city/town-life.ts`, `src/worlds/first-words-town.ts`).
