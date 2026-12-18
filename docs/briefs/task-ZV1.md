# Task ZV1: watch the new Zip move, say what is wrong, tune his look

For the Astra 6.3 agent in Desmic's ChatGPT app, 18 December 2026, late evening. Written by Claude (the supervising
session). Desmic: "for visual review and improvements you can use astra, give it a defined task, then see the output".
You were chosen because you can watch video; Claude cannot, and has judged this character from stills only.

## What exists (made this evening, a trial, not accepted)
The Zip you and Desmic arrived at (take E, ear length 2; sheet `experiments/bellweather-arcade/authoring/concepts/hy3d-in/zip-hero-f-20261218-front|back|left.png`)
was generated as a model, rigged by `authoring/characters/build_zip_hero.py`, and plays in the game behind `zip=hero`
(`src/zip/zip-hero.ts`). He uses the shared idle, walk and jog clips; his ears are sprung; his teal paint glows in the
shader. History and what is weak: the last three entries of `experiments/bellweather-arcade/TASK-WF1-NOTES.md`.

## Look at these first
- `_scratch_review/wf1/05/zip-hero-motion-20261218.webm`: 16 s on the RTX 3060 at High, 1280x720, 30 frames a second.
  0 to 2.5 s idle from the front; to 4.3 s his back; then the game's own follow camera: run toward the camera, stop,
  run away, stop, turn right, run toward, stop; last 1.5 s from the front.
- `_scratch_review/wf1/05/zip-current-vs-new.jpg` (today's Zip above, the new one below, before the star and shoulder fix),
  `_scratch_review/wf1/05/v1/sheet-video.jpg` and `_scratch_review/wf1/05/v1/back-close.jpg` (after the fix).
- The model sheet above, and painting 34 (`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`).

## Part 1: the review (do this first, save it, then go on)
Watch the clip several times, at speed and frame by frame. Write to `experiments/bellweather-arcade/TASK-ZV1-NOTES.md`:
1. **Defects, worst first**, each with the time in the clip, what you see, and how sure you are. Cover at least:
   feet (sliding, floating, sinking), weight and timing of run and stop, arms and hands, shoulders, hips and knees
   bending, the head, the ears (do they follow through, do they read as alive or as rubber), the scarf (it is part of
   the mesh and does not move), anything that flickers, pops or clips.
2. **Likeness**: where he differs from the sheet (shape, colours, the visor and eyes, the back panel and its star).
3. **In the world**: does he sit in painting 34's look as lit here (too pale, too glossy, too flat, glow too strong or
   weak), does he read at the follow camera's distance from behind (the view the player has almost all the time), his
   size beside the townspeople.
4. **Would you want the controls?** Three things that work, three that most hold him back.
5. For each defect, the **smallest change that would fix it**, and where: a number in `ZIP_HERO_LOOK` or
   `ZIP_HERO_EARS` (`src/zip/zip-hero.ts`), an option of `build_zip_hero.py`, a new clip, the texture, or the model itself.

## Part 2: tune his look, without touching code
His light can be changed from the address, so you can try values and capture them on the RTX:
`heroeyes=` (glow of the eyes, now .9), `heroseams=` (glow of the other teal paint, .34), `herofill=` (.16), `herorim=`
(.18), `heroroughness=` (.9), `herosky=` (how much sky he mirrors, .3), `herotint=rrggbb` (f1e9e3).
Capture as the earlier runs did, from `experiments/bellweather-arcade`:
`ROOT=../../_scratch_review/wf1/05/build EXTRA='&zip=hero&heroeyes=1.2' node ../../_scratch_review/wf1/run.cjs 05/zv1-a fixed`
with command files copied from `_scratch_review/wf1/05/z1/1.txt` (six standing views) and `05/v3/1.txt` (the recording);
put `end` in the last numbered file. That build already holds the current model. Try at least three sets, look at every
picture, and give **one recommended set of numbers** with before and after pictures side by side, saved under
`_scratch_review/wf1/05/`. For the ears give recommended numbers too (they have no address switch): say what you would
change and why, from what you saw.

## Rules
- Change no source file, no model file, no doc other than your notes file. Recommendations only; Claude applies them.
- One game instance at a time: Claude will not run the game while you work. Close the test Chrome a run opened if it is
  left behind; never close Desmic's own Chrome.
- Save your notes after each numbered item above; you may run out of usage mid-task, and what is saved must stand alone.
- No commits, no pushes, no downloads. Nothing leaves this PC.
- If a capture cannot run, stop and say why in the notes; do not work around it. Part 1 does not need a capture.
- Say plainly what you did not look at and what you are unsure of. Only Desmic's verdict accepts the character.

## When you are done
End the notes with a short "For Claude" list: the changes in the order you would make them.
