# Task WD1 notes: the Warden's generated model, into the game

Brief: `docs/briefs/task-WD1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.

## Read
- Brief; ENVIRONMENT 20 Dec block; DIRECTING; TASK-SC2-NOTES; TASK-ZC1-NOTES part 3 (head); zip-v3 README.
- Pictures: sheet 53, painting 41, quality/sc2/w5/run-t016.

## Plan
1. Blender: new file `authoring/characters/warden/warden.blend`, script `build_warden.py` beside it (import raw, clean,
   decimate to ~16k, bake colour/normal/emissive at 2048 from the raw).
2. Rig: Root, Spine1-3, Head, Shoulder/UpperArm/ForeArm/Hand L/R, Fingers L/R, Hem0-3.
3. Export `public/characters/warden.glb` (<1.5 MB), budget entry, `src/warden-figure.ts` loads it into the same API.
4. Watch the run's Warden scene on the RTX.

## Done
- Parts 1-2 (Blender, `authoring/characters/warden/build_warden.py`, stages high, fix, low, unwrap, bake, material, rig,
  weights, export): raw welded to 749k points (closed manifold); fingers stretched 28% past the knuckles (the sheet's are
  longer than the generator's); weighted collapse to 16,000 tris (hands ~2.5k each, head ~4.3k); smart islands with the
  slivers merged into 102 charts, head x1.9 / hands x1.7 texel gain, 49% atlas coverage; bakes at 2048 on the RTX (Cycles):
  colour (emission of the source paint), normal (from the forms only: the source normal map carried the generator's UV
  seams as a white line across the robe at z .597 and the mask's brow), glint (the lenses' red, masked to the hood's dark,
  tinted). Rig 23 bones (Root, Spine1-3, Neck, Head, Jaw, Shoulder/UpperArm/ForeArm/Hand/Fingers/FingerTips L+R, Hem F/B/L/R);
  heat weights, then the jaw (mask chin below the mouth line z .976) and the fingers by construction.
- Export: `public/characters/warden.glb` 723,636 bytes (Draco, WEBP), `warden.json` (hinge and curl axes in the game's frame).
- 20 Dec: lost build_warden.py once to a failed `open(..., newline='\\n')` (truncates first); rewritten from the session.

## Supervisor's notes from Astra (AV1), to answer
- Low angle must show the mask (tilt down toward the lens); both palms in frame while he asks (give shot numbers);
  exhaustion: neck yields, one wrist drops as he finishes; when words leave arms stay low and heavy (no conducting);
  ring's red centres dimmed (not a wall of eyes); a jaw that moves a little when he speaks.

- Part 3: `src/warden-figure.ts` loads the GLB + JSON into the same `buildCourtWarden` shape (root, heart, ring, head,
  act, show, shown, tick; new: `speak(secs)`). Acting in `WARDEN_ACT` (breath, sway, lean, neck yields and tilts aside, head
  bows, shoulders forward, arms heavy by the sidecar's hinge axes, fingers curl by the curl axes and open last, the right
  wrist sinks ~2 s after each new pose, jaw while speaking, hem sway). Materials: glTF's, plus a cool shade emissive
  (`shade` .55 x diffuse) and the hem fading into the haze (the old `hem`). Ring in `WARDEN_RING`: two bands (12 + 16
  discs, larger), band at half opacity, thin rims, dim small red points. Budget entry added.
- Seen (RTX 3060, High, 844x390, muted), `quality/wd1/run-t*.png`: low shot (t005) reads as painting 41: hood, bowed mask
  with closed eyes visible from below, lens cluster, pale robe with red lines, long hands; the ring reads as a halo of
  discs, not a target. Frame time in his closer shot (t10): 11.9 ms median / 13.2 p90 (first run), 13.1 / 14.4 (second).

- Third pass (after Astra's notes): less bow in neck/head/lean (the sculpt's mask already looks down ~20 deg; with the
  first values the lens below saw only a blank chin), the neck yields with the wrist's sink; arms' closed amounts smaller
  so the hands stay forward while he asks. Seen: t005 low shot shows the face (closed eyes, nose, mouth, tilted aside);
  t011 (a lens at 8 m, 6 m in front of him) the mask reads as a face with the red lenses round it, like painting 41;
  t012 the hands: long separate fingers, palms up; t010 'him' shot: both palms inside the frame (lower edge);
  t034 drain: arms low, palms up, still (no conducting). Frame time, 'him' shot, High 844x390 DPR 1, nvidia-smi
  185 MiB / 0 % before: 12.74 ms median, 14.15 p90.
- Where it falls short: in the 'him' shot a translucent iridescent object (not his; it is ~1.4 m in front of the lens,
  between Zip and him: the held making) covers his mask; the robe's red lines step at the generator's texture seam (z .597
  generated, ~7 m up in the game); a soft red smear on the hood's top (raw paint); warm streaks on the sleeves' inner faces
  in backlight; the jaw does not move until first-run calls `speak` (below). `warden.blend` saved without the raw (7 MB);
  `warden.blend1` (87 MB, with the raw) is git-ignored (`*.blend1`).

## Changes for files that are not mine (exact)
- `src/first-run.ts` line ~270, where the step's line is barked, so the mask's chin moves while he speaks:
  `if (s.line?.[0] === 'warden') W?.speak(s.sec ?? 2.4);`
- `src/worlds/first-words-run.ts` shots.him: `look: [.6, 6.6, 17.5]` (was 7.4) keeps both palms well inside the frame while
  he asks (today they sit on its lower edge).

## Next
