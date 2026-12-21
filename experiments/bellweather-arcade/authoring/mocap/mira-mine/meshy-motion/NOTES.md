# MV2 | 22 December 2026 | a motion made from words (Meshy text-to-motion)

Desmic said "yes" on 22 Dec to one trial of about 18 Meshy credits, after Astra could not generate a video clip
(`../source/NOTES.md`). This skips video altogether: Meshy makes body motion straight from a description and puts
it on a skeleton with Mixamo's bone names, the kind our library clips already use.

## What was made

- `mira-mine-meshy-motion-1.glb` (1.6 MB): a plain mannequin with one animation, 7.97 s, 192 frames at 24 a
  second, 28 bones named `mixamorig:*` (no finger bones), rotation and position keys on every bone.
- Tool: Meshy text-to-motion, mode prime, 8 s. Then a plain T-pose mannequin (text to 3D, meshy-t2.5, 8,000
  faces, untextured), rigged as a biped on the Mixamo skeleton, and the motion applied to it.
- Prompt: "A woman stands still, arms at her sides. Her head snaps to her left, she takes two quick steps forward
  and to her left and plants her feet wide. Her right arm sweeps out to the side and slightly back, palm down,
  shielding people behind her, left hand flat on her chest. Then her left hand opens forward, palm up, chin
  raised, shoulders tense. She holds the pose, breathing."
- Cost: 23 credits (motion 10, mannequin 5, rig 5, apply 3); 305 before, 282 after. Five more than the 18 quoted,
  because Meshy's sample figures cannot be rigged and a mannequin had to be made.
- Meshy task ids, kept only a few days there: motion `01a29a86-8e97-70c4-b56d-4f4110ad6021`, mannequin
  `01a29a87-14b1-7116-90f3-d977a47f7e2a`, rig `01a29a88-0176-715e-a104-a9a8bfc2d4a0`, animation
  `01a29a88-5d06-7533-ac96-a9e46d61f1d5`.

## What it does (from stills and bone positions; nobody has watched it move)

Sheets: `sheet-meshy-motion-1.jpg` (twelve stills, fixed camera) and `sheet-meshy-motion-1-near.jpg` (ten, closer).
Made with `render-stills.py` in a background Blender 5.2.

| Asked | Got |
| --- | --- |
| 0 to 1.5 s stands still | still until about 2 s |
| 1.5 to 3 s head snaps left, two quick steps forward and left, feet wide | head turns left at about 2 s; steps from 2.5 to 4.5 s, the big one near 3.5 s; ends in a wide stance. Hips travel 1.08 units forward-left on a figure 0.95 tall (about 1.9 m at 1.65 m) |
| 3 to 4.5 s right arm sweeps out and back, left hand flat to chest | by 4.5 s: right hand out to the side and behind the hips, left hand on the chest, left elbow raised high (reads stiff) |
| 4.5 to 6.5 s left hand opens forward, palm up, chin up | missing: the hand stays on the chest |
| 6.5 to 8 s holds, breathing | holds from 4.5 s almost frozen (hands move under 2 cm until 7 s); no breath |

- No limb swaps or wrong-way bends in the stills. The mannequin's mesh folds at the hips and shoulders; that is
  the throwaway mannequin, not the motion.
- Foot sliding is not measured: the script's count treats a foot as planted whenever it is low, and these feet
  barely lift, so its numbers mean nothing.
- Timing runs about a second late against the brief, and the last three seconds are a held pose.

## Verdict so far

Usable as a first draft of the body: the turn, the two steps, the wide plant and the shielding arm with the hand
on the chest are all there in one take. The offered hand, the breath and the fear are not, and would need a
second motion or hand keys. It arrives on Mixamo's bone names, so it should go onto Mira by the same route as the
library clips (`tools/bonemaps/mixamo-story.json`).

## Not done

- Not put on Mira, not seen in the game, not laid against the library version of the moment.
- Never watched at true speed.
- Meshy's terms for motion output not re-read for this tool (the account is Pro; licence switch Private).
