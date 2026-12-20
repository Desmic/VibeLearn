# The Warden: the game model, rig and maps (task WD1, 20 Dec 2026)

`build_warden.py` builds `public/characters/warden.glb` and `warden.json` from the generator's raw model
`../ai/warden/warden-hy3d-oneshot-20261220.glb` (Tencent HY 3D, 1.5M triangles, textured, 74 MB; made from concept sheet
53, which was drawn from painting 41; provenance in `../ai/warden/README.txt`). **The raw model is kept out of git and is
never shipped.** `warden.blend` is the result, saved without the raw model (the script re-imports it).

Run it in Blender (5.2) with `runpy.run_path(path, init_globals={"UPTO": "export", "__file__": path})`. Stages, in
order: `high`, `fix`, `low`, `unwrap`, `bake`, `material`, `rig`, `weights`, `export`; `UPTO` stops after the one
named. About 2 minutes in all (bakes in Cycles on the GPU).

## What each stage does

- **high**: imports the raw model (Blender Z up, he faces -Y, feet at z 0, 1.144 m tall) and welds it at its UV seams
  (749k points, closed).
- **fix**: the generator's fingers were as long as the palm; the sheet's are longer and slender: each hand's points
  past the knuckles slide out along the hand's axis by 28% of their length past the knuckle line.
- **low**: one collapse decimation to 16,000 triangles, weighted so the hands (separate fingers, about 2.5k triangles
  each) and the head (mask, hood rim, lenses, about 4.3k) keep more.
- **unwrap**: smart islands; the slivers' one-triangle islands are merged into their neighbours and the charts unfolded
  again (102 islands); the head's islands drawn 1.9x and the hands' 1.7x larger; packed (49% of the atlas).
- **bake** (2048 each): colour (the raw paint as emission), normal (tangent space, from the raw forms only: the raw
  normal map carries the generator's UV seams as bright lines across the robe and the mask), glint (the lenses' red, red
  minus green of the paint, masked to the hood's dark behind the mask, tinted red; the glTF's emissive map).
- **rig**: 23 bones: Root, Spine1-3, Neck, Head, Jaw (the mask's chin), Shoulder/UpperArm/ForeArm/Hand/Fingers/FingerTips
  for each side (L is his left, +x), Hem F/B/L/R for the robe's sway. No legs.
- **weights**: bone heat, then by construction: the jaw (the mask below the mouth's line, z .976) and the fingers (by
  their distance past the knuckles; heat had left some fingers on the hand).
- **export**: Draco GLB, WEBP pictures, at rest (about 724 KB), and `warden.json`: his height in model units, the head
  and heart anchors, and per arm bone a hinge axis (a turn of + lowers the bone's tip) and per hand a curl axis (a turn
  of + curls the fingers toward the palm), all in the game's frame (he faces +z, his left is +x).

## In the game

`src/warden-figure.ts` loads it (`buildCourtWarden`, same shape as the code-built figure it replaced): his acting is in
`WARDEN_ACT`, the calmed ring of discs in `WARDEN_RING`. `speak(secs)` (or `root.userData.speaking = true`) moves the
mask's chin.

## Where it falls short of the sheet

- The raw paint's red lines break at the generator's texture seam across the robe (z .597): the middle line steps about
  1 cm sideways (generated scale) and one side line ends there.
- A soft red smear on the top of the hood (the raw paint).
- The mask's tilt aside is the rig's (Neck and Head), not the sculpt's.
