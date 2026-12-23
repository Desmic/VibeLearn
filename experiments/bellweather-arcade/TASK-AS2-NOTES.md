# TASK AS2 notes: the Gate's face, the door of the way, the seal's lodge

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-AS2.md`. 23 December 2026. Scratch: `_scratch_review/as2/`.

**None of this has been seen in the game.** The stills are Blender's (EEVEE, gloss taken off as `lambertize` does, two
made-up lights). The game's light, haze, paint pass and glow are not Blender's, nothing was judged in motion at true
speed, and nothing with the voice.

## What was made

| File (`public/props/way/`) | Script (`authoring/props/way/`) |
|---|---|
| `gate-face.glb` | `build_gate_face.py` |
| `gate-arch-face.glb` (the arch without its blank plate) | `build_gate_face.py -- arch` |
| `gate-arch-grown.glb` (a plain arch that matches the face, second round) | `build_gate_arch_grown.py` |
| `way-door.glb` | `build_way_door.py` |
| `seal-lodge.glb` | `build_seal_lodge.py` |

Shared: `way_lib.py` (folded leaves, painting and baking, export), `look_way.py` (stills from the GLB), `check_way.py` (opens
each GLB again and measures it), `sheets.py` (lays out `quality/as2/`). Add `quick` for a half-size bake.
Everything: metres, +y up, front +z, origin on the ground. **L is on the left as you face the thing (-x), R on the right (+x), in all three.**

## The Gate's face

The idea: the Gate reads. Its face is one sheet of brass folded into planes, with openings cut for two eyes and a mouth, and what is
alive sits behind the openings. At its temples stand thin cream leaves with lines of writing, a book held open. Its brows are two
dark strokes that run off the face and sweep up as the town's roofs do. It hangs under an eave of the arch's own stone; a nest sits on
the eave, and red leaves come down one side. The leaning sheet (9 degrees) faces whoever stands under it.

**Which arch:** use `gate-arch-face.glb`, not the original. The plate, its frame, the finial and the five middle stones are
gone, and the gold rim and the line of light stop where the stone eave covers their ends. Its scene is named `Prop_gate_arch`; its parts keep their names
(Stone, Brass, Glow, Ivy, Flowers). The lit orb on the finial went with it.

| Node | What | Moves |
|---|---|---|
| `GateFace` | sheet, brows, lids, mouth, pages: one mesh, one material `GateFaceBrass` | 16 shape keys, below |
| `GateEyeL`, `GateEyeR` | the balls (r .172), pivot at their centres (-.365 / .365, 3.149, .456), material `GateEyeInk` | rotation y: -32 to 32 degrees (+ is toward +x); rotation x: -16 (up) to 26 (down). At 0 they look straight ahead, level |
| `GateIrisL`, `GateIrisR` | children of the eyes, material `GateGlow` (an emissive picture; dim or warm it with `emissiveIntensity` / `emissive`) | with the eyes |
| `GateCowl` | the stone eave and back, `GateFaceStone` | still |
| `GateGrown` | nest, red leaves, `GateGrown` | still |

Shape keys, in this order: `blink open smile browUp browSad eyeX eyeY wide round closed teeth browL browR smirk narrow pages`.
`browL` / `browR` one brow alone; `smirk` the right corner of the mouth; `narrow` both lids half in, for reading; `pages` the leaves fan out.
Looked at from -.9 to 1 (`smile`), -.4 to 1 (`blink`), -.7 to 1 (`browSad`), 0 to 1 (the rest). `eyeX`, `eyeY` (-1 to 1) move only the lids: set them beside the eyes' rotation, as `eyeX` = y / 32, `eyeY` = -x / 25.

Weights for each expression (nothing named is 0):

| Expression | Weights | Use |
|---|---|---|
| rest | none (the mouth is shut) | courteous, waiting |
| asking | browR .85, browUp .15, narrow .05 | "What are you after?": one brow up, mouth level; the mouth's shapes go on top |
| listening | browUp .3, browSad .25, narrow .1 | while he thinks |
| reading | narrow .7, browSad -.25, closed .3; eyes down 14 at most | looking him over |
| puzzled | browR 1, browSad .45, smile -.35, blink -.2 | the moment "I'll let you know." lands |
| let through | smile 1, browUp .85, browSad .45, pages 1, narrow .05 | the answer of its own: both brows up, a wide shut smile, the pages thrown open |
| no entry | browSad -.7, narrow .3, smile -.45, browL .5 | to anyone else |
| asleep | blink 1, browSad .15, browUp -.3 | before he comes |

**Always drive the lids with the eyes:** whenever the eyes turn about x by `a` degrees (+ is down), set `eyeY` = -a / 25. Without it the lower lid
cuts the pupil in every expression, not only in "let through" (that was half of AS2-R7).

For the answer without a line, my suggestion: hold `asking` through his line; `puzzled` for about .8 s, eyes still on him; the eyes flick aside
and down as if looking it up, `pages` 0 to 1 to .3 like a riffle; one slow blink; `let through`, and the eyes go past him to the way on.

The mouth on Rhubarb's shapes: the lip-sync's five weights go straight onto `open wide round closed teeth` one to one.
`createFace` alone (only `open` and `smile`) works too.

**For the owner of the last picture (GT2):** in the brief's 40 degree picture the top of the frame cuts the face at the eyes (`quality/as2/face-6-true-size-1920.jpg`).
Raising `look` by about .5 m keeps the eyes and brows in.

## The door of the way

A ring of folded stone with a gold lip; in it two pleated leaves, coral at the foot to sea-green at the head, meeting along a curved
seam of light. A dark latch lies across them from a pivot on the frame, its tip turned up as a perch. At the foot the leaves lift off
the sill: a hole for something tiny. It opens by curling back on itself.

| Node | Pivot | Shut to open |
|---|---|---|
| `Frame` | origin | still. Blocks x -1.56 to 1.56 at the ground, about 2.75 high; the opening is 1.48 wide at most, 1.0 at the sill, 2.4 high |
| `LeafL` | (-.74, 0, 0) | rotation y 0 to +60 degrees (72 before the second round), and shape key `furl` 0 to 1 together with it (away from the player) |
| `LeafR` | (.74, 0, 0) | rotation y 0 to -60 degrees, `furl` 0 to 1 |
| `Latch` | (-.66, 1.74, .275), on the frame | rotation z 0 to +62 degrees, first, before the leaves move; -3 to 3 for a shake |
| `Charms` | child of `Latch`, pivot at the ring they hang from | rotation z = minus the latch's, so they hang straight; a little lag makes them swing |
| `Seam` | origin, material `DoorSeam` | does not move: fade its emissive to 0 over the first tenth of the opening, then hide it |

A heavy thing that only shakes it: leaves y +-1.5 degrees, latch z +-3, the seam's light dipping.

## The lodge by the seal

One room under one folded roof of pale shell, a cousin of sheet 58's shell house. The roof is low on the seal's side (+x) and sweeps up away
from it, because the lodge stands at (-1.3, -46.6) turned .8, which puts the seal at about (3.4, 2.0) in the lodge's own space: a point on
that side would have crossed the seal's rings. Swifts' holes with nests are in the wall the lens passes. The room is real: shelves, books, a table with an open book, a seat, a lamp.

| Node | What |
|---|---|
| `Lodge` | house, garden walls, planting, `LodgeStone` |
| `LeafL`, `LeafR` | resting open (rotation 0 is open); hinges (-.53, 0, .17), (.53, 0, .17); sway y +-3 degrees; `LeafL` y +128 / `LeafR` y -128 shut them (corrected in the second round, AS2-R1, and rendered). `LodgeLeaf` |
| `Glow` | window, round windows, the lamp under the eave and the whole room, `LodgeGlow` (an emissive picture) |
| `Speak` | empty at (0, 2.62, .95), in front of the eave |

## Measured (from the exported files, opened again)

| File | Bytes, first round | Bytes now | Triangles now | Draco |
|---|---|---|---|---|
| `gate-face.glb` | 5,466,032 | 2,033,308 | 21,694 | yes |
| `gate-arch-face.glb` | 71,824 | 71,824 | 7,056 | yes |
| `gate-arch-grown.glb` | new | 468,212 | 7,092 | yes |
| `way-door.glb` | 2,856,792 | 2,909,424 | 24,500 | no |
| `seal-lodge.glb` | 1,582,800 | 1,612,468 | 26,022 | yes |

`check_way.py` found every named node and all 16 keys. The face was also decoded with the game's own `public/draco/draco_decoder.js`: 14,863 points, and every key moves the
part it should. It has not been loaded by three.js itself. **Load a Draco file with `loaderFor()` in `src/kit/kit.ts`;** the loader in `src/city/city.ts` (`genLoader`, about line 307) has no Draco decoder and cannot read one.
Load the face while the level plays, not in the first wait. No page touches the stone at `pages` 0, .25, .5, .75 or 1 (the pages' hidden roots are left out of that count).

## Where they fall short, honestly

- Blender stills only. Not seen in the game, not in motion, not with the voice.
- The face's brushwork is procedural patches and streaks. Beside Painting 34 and sheet 58 it is closer than the first round, but softer, less directed and without their fine drawn lines; close up it can read as marbled stone.
- The mouth's surround is plain brass on purpose: strokes there read as teeth at 844 wide. It looks a little pasted on in the close stills.
- The pages' rows of writing are regular dashes. `pages` changes the fan modestly: at 844 wide the smile and brows carry "let through", not the pages.
- From beyond the open door, the leaf on the left of the picture still stands outside the stone. From the player's side it does not.
- The lodge's leaves leave a slit about a hand wide or less between them at 128 degrees.
- The door and lodge did not get the new broken strokes.
- `gate-arch-grown.glb`'s back is streaked and plain, with a dark gap under the eave (part of the face's own cowl).

## What I would ask a generator for

The face, picture first: "Front view of a gatekeeper's face made from one folded sheet of old brass, hung under a pale folded stone eave. Large faceted planes, two cut
openings with calm turquoise eyes behind them, a long letterbox mouth, two dark sweeping brow strokes that run past the face, thin cream book pages with rows of handwriting fanned at
each temple. Courteous, a little dry, very old. Painted concept art, broken visible brushwork, warm cream and gold light, violet-blue shadow, crimson leaves on one side. Neutral expression, mouth closed, symmetrical, plain grey background."
Then a model from that picture, untextured first, eyes and mouth as open holes, no fused eyeballs, about 12,000 triangles, front +z. It would still need my eyes, lids, mouth and keys fitted to it.

Paint only (likely the better buy): keep these meshes and names and ask a texture generator for "hand-painted gouache on folded shell and brass, broken strokes of coral, violet and cream, deep blue in the folds, no baked light" on each. UVs exist.
Planting: one dense crimson-leaf cluster (about 600 triangles) to repeat on all three.

## For the owner of `src/city/court-place.ts` (GT2)

Lines 165-173 hide any mesh within 1.6 m of the old face unless it is inside the arch's `Prop_gate_arch`. The new face will be hidden by
that unless it is added under that group or the rule is changed. I did not edit the file.

## How the run went

For about 35 minutes (08:52 to 09:29) two of my own Blender chains ran at once, against the one-at-a-time rule: stopping the first task left its
script alive. Both used the same final scripts. `check_way.py` ran on the finished files.
Rebuild: `python authoring/props/way/sheets.py <stills folder>` lays out the sheets; the stills' job files are in `_scratch_review/as2/`.

## Second round, 23 December: from the review of the landing

| Row | State | Sheet (`quality/as2/`) |
|---|---|---|
| R1 lodge leaf signs | done: +128 / -128 shut them | f2-lodge-door-shut |
| R4 question and answer look different | done in stills | f2-face-true-size-844x390 |
| R5 size of the face | done: 5,466,032 to 2,033,308 bytes, no key normals, Draco | table above |
| R6 lodge side walls inward | done | f2-lodge-sides |
| R7 pupils not cut | done in stills, needs `eyeY` driven | f2-face-expressions-b |
| R8 mouth shut, lip not maroon | done | f2-face-expressions-a |
| R9 broken brushwork, pages, nest | partly: pages and nest done, brushwork softer than the paintings | f2-face-beside-the-paintings |
| R10 nest holes and round window | done; the third hole is partly behind the eave from some angles | f2-lodge-close-to-the-wall-1920x1080 |
| R12 true size at 1920 | done; `face-6-true-size-1920.jpg` is the old sheet at 1200 a picture | f2-face-true-size-1920x1080-* |
| R14 lids fill the openings | done | f2-face-blink |
| R15 riffling pages visible | partly: visible close, small at 844 | f2-face-pages-riffle |
| R16 page through the eave, sliver at the jaw | done | f2-face-views |
| R17 what goes under the face | done: written below, and a second arch | f2-arch |
| R18 loose vine leaves | done | f2-door-views |
| R19 charms | done: `Charms` must be turned against the latch | f2-door-opening |
| R20 open leaf past the stone | partly: gone from the player's side, still there from beyond | f2-door-opening |

### What the face needs under it (AS2-R17, for GT2)

Stone of the eave's own colour and folds, one line of light, crimson planting, and nothing that turns, straps or shines. `gate-arch-grown.glb`
(`build_gate_arch_grown.py`) is that: two folded legs on the old arch's footprint, nodes `Stone`, `Glow`, `Ivy`, scene `Prop_gate_arch`, one 1024 picture. It has not been
tried in the game. If it is used, `gate-arch-face.glb` is not needed. If the old arch stays, take off at least the two cogwheels and the square ivy.

### New in the scripts

`paint_mat` has broken strokes (`strokes`), drawn lines (`cracks`) and hot edges (`hot`), used on the face and the arch only. `spray` lays its stem on the stone and grows every leaf from a twig.
`look_way.py` with `"restnormals": true` shades a moved shape with the rest shape's normals, as three.js does when a key carries none. `sheets2.py` makes the `f2-` sheets.
