# Task ZV2: judge the new Zip in motion, then play the level with him

For the Astra 6.3 agent in Desmic's ChatGPT app, 19 December 2026. Written by Claude (the supervising session).
Desmic, 19 Dec: Astra is to be used "for deep graphics visual work. As well as a tester. Which can play a game", and
"any report, any kind of feedback they have, let them save that docs in the repo". You have about 12% of your weekly
usage left: do Part 1 first, save it, and stop cleanly if you run low. A short, sure answer beats a long one.

## Where everything you write goes (in the repo, nowhere else)
- Notes: `experiments/bellweather-arcade/TASK-ZV2-NOTES.md`. Save after every numbered item.
- Pictures, frame sheets and recordings you make: `experiments/bellweather-arcade/quality/zv2/`.
Nothing of yours stays only in the chat or in `_scratch_review`.

## What changed since your ZV1 review (commit `cf7a8ff` and today's work in `src/zip/zip-hero.ts`)
- The grey wash you described as "powdery and flat" was a bug: the game's hero fill was laid over his whole body. Fixed.
  Eyes, seams and rim are your set C; fill .34 and tint `#e4eaf6` are Claude's, chosen after the fix.
- Your ear numbers are in. The ears' sideways swing in a turn was going to the inside; it now goes to the outside.
- The back panel is a diamond twice as wide with a larger star; most calf and wrist specks are lifted.
- New today, `ZIP_HERO_MOVE` (read its comment): the game stops him dead from 4.7 m/s in one frame, so the stop is
  acted. His trunk is sprung against his acceleration, his feet hold the ground while his hips sink and shift back and
  his arms come out, then he settles. His head turns into a turn ahead of his chest and he banks. In the run his
  elbows bend more and his shoulders swing less. `&heromove=0` on the address turns all of it off.
Claude has judged all of this from stills only.

## Part 1: the new clip (no game needed)
`experiments/bellweather-arcade/quality/zv2/zip-hero-motion3-20261219.webm`: 17 s, RTX 3060, High, 1280x720, the
game's own follow camera. He stands, runs away from the camera and stops, runs toward it and stops, strafes left and
right, runs away again and stops. `quality/zv2/brake-stills-side.jpg` is a run and a stop from the side, two frames
apart. Your earlier clip for comparison: `_scratch_review/wf1/05/zip-hero-motion-20261218.webm`.
Write, each with the time in the clip and how sure you are:
1. **The stop.** Does it now read as a character braking, or as a pose laid over a dead stop? Too much, too little,
   too long, too short? Do the feet hold, slide or pop as he settles?
2. **Turns and strafes.** Does the head lead? Is the bank right, wrong-sided or invisible? Anything that snaps?
3. **The run.** Arms, hands, the reaching leg. Better or worse than before, and what still reads wrong?
4. **Ears.** Alive or rubber, now? Is the sideways swing on the right side?
5. **Look.** Navy, pearl, eyes, the back diamond and star at follow distance. Against the model sheet
   (`authoring/concepts/hy3d-in/zip-hero-f-20261218-front|back|left.png`) and painting 34.
6. **Numbers.** For anything you would change, the value in `ZIP_HERO_MOVE`, `ZIP_HERO_EARS` or `ZIP_HERO_LOOK` and
   what you would set it to. Recommendations only.

## Part 2: play it (only if usage allows after Part 1 is saved)
Play the first level as a player would, with the new Zip, for about ten minutes, on the RTX with sound on.
Start it with `experiments\bellweather-arcade\play-dream.cmd`, then add `&zip=hero` to the end of the address and
reload. Use the ordinary keyboard and mouse controls in the game window; no test hooks, no `simulate`. If you cannot
control a live game window, say so in the notes and stop there: do not substitute a scripted run.
Write:
7. **In the hands.** Starting, stopping, turning, the camera behind him: does he go where you meant, and does he feel
   like someone you want to keep moving? The three moments that felt best and the three that felt worst, with what you
   pressed and what happened.
8. **The ten minutes.** What you did, where you hesitated or got stuck, what you wanted to do and could not.
9. **Sound.** What you heard, and whether anything was missing, too loud or out of step with what you saw. If you
   heard nothing, say so.
10. **Defects seen in play** that the clip did not show (feet on slopes or steps, the camera, him against props and
    people), each with a screenshot saved in `quality/zv2/`.
You know this project, so this is an informed play-through, not a blind test. A blind tester will play separately:
do not write anything into `quality/playtests/`.

## Rules
- Change no source file, no model file and no doc other than your notes. Claude applies what holds up.
- One game instance at a time: Claude will not run the game while you work. Close the game window and its server
  window when you finish; never close Desmic's own Chrome.
- No commits, no pushes, no downloads, no installs. Nothing leaves this PC.
- If something cannot run, stop and say why in the notes; do not work around it.
- Say plainly what you did not look at and what you are unsure of. Only Desmic's verdict accepts the character.

## When you are done
End the notes with a short "For Claude" list, in the order you would make the changes, and one line on how much of
this brief you finished.
