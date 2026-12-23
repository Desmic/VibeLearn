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
| rest | none | courteous, waiting |
| asking | browUp .55, browR .35, smile .12, pages .15 | "What are you after?"; the mouth's shapes go on top |
| listening | browUp .3, browSad .25, narrow .1 | while he thinks |
| reading | narrow .8, browSad -.25, closed .3; eyes down | looking him over |
| puzzled | browR 1, browSad .35, smile -.25, blink -.2, narrow .15 | the moment "I'll let you know." lands |
| let through | smile .6, narrow .35, browUp .35, browSad .2, pages .6 | the answer of its own, after it |
| no entry | browSad -.7, narrow .35, smile -.45, browL .5 | to anyone else |
| asleep | blink 1, browSad .15, browUp -.3 | before he comes |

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
| `LeafL` | (-.74, 0, 0) | rotation y 0 to +72 degrees, and shape key `furl` 0 to 1 together with it (away from the player) |
| `LeafR` | (.74, 0, 0) | rotation y 0 to -72 degrees, `furl` 0 to 1 |
| `Latch` | (-.66, 1.74, .275), on the frame | rotation z 0 to +62 degrees, first, before the leaves move; -3 to 3 for a shake |
| `Seam` | origin, material `DoorSeam` | does not move: fade its emissive to 0 over the first tenth of the opening, then hide it |

A heavy thing that only shakes it: leaves y +-1.5 degrees, latch z +-3, the seam's light dipping.

## The lodge by the seal

One room under one folded roof of pale shell, a cousin of sheet 58's shell house. The roof is low on the seal's side (+x) and sweeps up away
from it, because the lodge stands at (-1.3, -46.6) turned .8, which puts the seal at about (3.4, 2.0) in the lodge's own space: a point on
that side would have crossed the seal's rings. Swifts' holes with nests are in the wall the lens passes. The room is real: shelves, books, a table with an open book, a seat, a lamp.

| Node | What |
|---|---|
| `Lodge` | house, garden walls, planting, `LodgeStone` |
| `LeafL`, `LeafR` | resting open (rotation 0 is open); hinges (-.53, 0, .17), (.53, 0, .17); sway y +-3 degrees; `LeafL` y -128 / `LeafR` y +128 would shut them. `LodgeLeaf` |
| `Glow` | window, round windows, the lamp under the eave and the whole room, `LodgeGlow` (an emissive picture) |
| `Speak` | empty at (0, 2.62, .95), in front of the eave |

## Measured (from the exported files, opened again)

| File | Bytes | Part: triangles | Triangles in all | Materials | Pictures |
|---|---|---|---|---|---|
| `gate-face.glb` | 5,466,032 (about 3 MB of it shape keys; no Draco) | GateFace 8,776; GateCowl 1,952; GateGrown 6,548; eyes 1,216 each; irises 176 each | 20,060 | 5 | paint 2048, iris 256 |
| `gate-arch-face.glb` | 71,824 | Stone 1,456; Brass 4,192; Glow 832; Ivy 256; Flowers 320 | 7,056 | 4 | none |
| `way-door.glb` | 2,856,792 (no Draco) | Frame 12,534; LeafL 4,736; LeafR 4,900; Latch 804; Seam 476 | 23,450 | 3 | paint 2048 |
| `seal-lodge.glb` | 1,582,800 (Draco) | Lodge 16,798; Glow 4,720; leaves 1,516 each | 24,550 | 3 | paint 2048, glow 1024 |

`check_way.py` found every name, both eye pivots, all 16 face keys and both `furl` keys, and every key moves something
(the smallest, `eyeY`, by .028 m). Triangle counts are high for phones: the leaves and vines are the first thing to thin.

## Where they fall short, honestly

- **Face at 844x390** (`quality/as2/face-6-true-size-844.jpg`, `face-7-true-size-844-pixels.jpg`): in the 48 degree frame asking, puzzled and let through
  are told apart, mostly by the brows. In the 36 degree frame "no entry" is clear, but asking and let through are close: only the mouth's curve and
  one brow differ. Play the let-through beat in the 48 or 40 degree picture, or raise `smile` to .9 in the wide one.
- **Face against Painting 34 and sheet 58:** it belongs to the same family (planes, brass, eave), but it is a clean low-poly mask where the painting has
  broken brushwork, deep blue shadow and torn edges of colour. The mouth is the weakest part: at rest its dark rim looks like lipstick. The page marks look like dashes close up, not writing.
- **`reading`:** in the still the lower lid cuts the pupils. Turn the eyes down less than about 14 degrees while `narrow` is up.
- **The door** is the best of the three. Its stone is smoother and paler than sheet 42's doorway, and its flowers are thinner.
- **The lodge** has the roof line and amber window of sheet 58 but is plainer and softer: broad pale walls, small planting, no terrace, few colour breaks. The back is bare. One vine stem hangs a little off the wall close up.
- The past-the-seal still uses a plain disc for the seal, not the game's seal.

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
