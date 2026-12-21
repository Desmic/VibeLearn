# Task AV3 (Astra): find and fix what only eyes on moving pictures can catch

21 December 2026. Supervisor: Claude (who cannot watch video or hear audio; nor can any of its workers). Owner:
Desmic, by voice, 21 Dec: "Astra can help us out with animations and certain graphical details, certain glitches or
certain visual artifacts. That you cannot yourself judge very easily. I think Astra's native video and audio
capabilities would help us there." One chat. You find the fault in motion, find its cause in the code, fix it where
the file is yours below, and show the same moment before and after. Make no git changes (the supervisor reviews
and commits).

## Read first (short)

Your own `experiments/bellweather-arcade/TASK-AV2-NOTES.md` (your twelve changes; this brief gives you 2, 3, 5, 7,
part of 9, and 12), `docs/DIRECTING.md`, and the newest entries of `TASK-AN5-NOTES.md` and `TASK-MT1-NOTES.md` (what
two workers changed in the people's acting and in the city's drawing while you were away). Your AV2 changes are
committed (`3131731`).

## How to look this time

Your AV2 note says what stopped you judging motion: frames sampled a second apart. For this task capture short
stretches at the game's full frame rate and step through them frame by frame: 4 to 8 seconds of one thing, close,
at 60 frames a second, both at **1920x1080** and at **844x390** (High, Chrome on the RTX, muted, landscape). A
contact sheet of every third frame of a stretch is good evidence; a sheet at one-second steps is not.

## Part A: the glitch and artefact hunt (find, name the cause, fix if the file is in your list)

For each: the moment, a frame-by-frame sheet, what is wrong, the cause in the code if you can find it, and the fix
or who should make it.

1. **The handover from film to play.** The white veil around the transfer of control (your `cut20-2` at 121-122) and
   the glimpse of the court before the black opening. Find what draws each and remove it.
2. **Mira's choice** (`?run=warden`, steps `refuse` 35.4 s and `give` 38.4 s). Since your last run the `give` shot
   is re-framed over Zip's shoulder with a longer lens (`4389959`; before and after in
   `quality/an5/r2/give-before-after-1920.jpg`) and the dark band across her forehead is gone at its cause (her dome
   passed through her head). Check in motion at both sizes, and fix what is in your files: (a) her line's bubble now
   sits in the frame's top right corner, clipped by the edge, far from her mouth (`src/guide.ts` or wherever the
   bubble is placed: it should sit by the speaker in any shot and with any lens); (b) Zip's face in the foreground:
   the supervisor has set a new `dread` face at `refuse` (eyes wide and on her, mouth come open, `src/zip/zip-expressions.ts`)
   and `loss` when she falls, where he had been left smiling; nobody has yet seen it running: say whether it reads; (c) Mira's own face while she says "They're mine! Take me, and leave theirs.": it looks mildly
   pleased; it should be resolve; (d) her open mouth, a flat dark rectangle (a remodelling job: report only);
   (e) whether the people behind her read as emptied.
3. **Faces and hair up close**: Zip's locks reading as solid blades against the sky, gaps between hair and cheek at
   1080, the fixed smile at small mouth openings, eyes that do not lead a head turn, blinks.
4. **Bodies**: feet sliding on the ground while walking or turning, feet floating or sunk, hands through skirts
   and through each other (the child and the adult at your desktop 171 and 188), a pop when one clip gives way to
   the next (the floor sitter who drops back and rises again), anyone frozen for seconds (the far red figure).
5. **Surfaces and light**: flicker or crawling on thin edges (the red sails, railings, leaves) as the camera moves,
   shadows that swim, the bright core that burns white at film 51 and its reflection on the body, bloom that
   swallows the words at the pool and the seal, anything that pops in as you walk toward it.
6. **Camera**: every moment the lens is inside a wall, a sail or a person; every cut where the subject jumps sides.

7. **Added 21 Dec, 10:50, from the supervisor's stills.** (a) The making place by the channel (a stone basin under a
   teal cone) flares into a solid bright yellow drum in the first view (`quality/oa1/after9/first-1920x1080.png`
   beside `quality/mt1/p4-on/court/first-1920x1080.png`): find what draws it and when, and make it a light of this
   world or take it out. (b) The arranging game is new (`fdf2383`; hold at Zip's chest or Space with nothing to
   capture opens a painted wheel; `quality/ag1/1920/07-wheel-open.png`): while the wheel is open Zip stands washed
   pale pink, the wheel's cards bunch at one edge when it turns, the captured pictures are tiny at 844x390, and
   from outside the Warden's closed shell the whole view is a whitewash (`quality/ag1/flow-844`). Judge them in
   motion at both sizes; these files are not yours (`src/city/pieces-place.ts`, `src/kit/piece-wheel.ts`,
   `src/city/trap-place.ts`), so name the cause and the fix. Nothing of the pieces may draw during a directed
   scene or the film: say if you see any. (c) The pause screen is a card over the picture and still carries the
   old game's words ("Continue walking", "Stray sparks of Zip's voice found: 0 of 10"): report only.
   (d) In the court's first view and at the door the runner on the floor is still red, where the Gate's is now
   inlaid stone: report how it reads in motion.

**Before any run, 21 Dec:** the PC ran out of memory at about 10:20 and the game lost its WebGL context in every
run ("The graphics didn't come back"). If you see that message, stop: it is the machine, not the build. Do not close
any program to free memory; write what you saw and wait.

## Part B: fixes that are yours to make (your AV2 numbers in brackets)

- **The first thing the player makes** [2]. The camera cuts to Zip's waist with his eyes and the made thing out of
  frame for about two seconds. Frame his face, his hands and the thing together and hold long enough to enjoy it.
- **After the loss** [7]. Clear what stands between the lens and the first falling letters; keep the focus on them.
- **The words at the pool and the seal** [3]. Each speaker's predictions apart from the other's, the winning word
  sharp, less glow on the type, room kept for the last change, nothing clipped by the screen edge at either size.
- **Speech and the lab's type at desktop size** [12]. At 1920x1080 they read as pasted on at phone pixel sizes.
  Scale them for a laptop screen without making them larger on the phone.
- **The end of the film** [5]: end on the walker-scale view of the water beyond Zip if the cut allows it.

Files you may edit: `src/city/play.ts` (camera and focus only), `src/kit/inward-ring.ts`, `src/city/inward-place.ts`,
`src/city/seal-place.ts`, `src/worlds/first-words-film.ts`, `src/opening-film.ts`, `src/guide.ts` and the
speech and lab drawing files you find the type sizes in (name them in your note), and again your AV2 sound files.

Not yours (report, do not edit): `src/first-run.ts` and `src/worlds/first-words-run.ts` (the supervisor is moving the
start of the loose-page clock to real play, your change 1, and a worker has the Warden's shots); `src/people/**`
and `src/court-scene.ts` (the people's acting; give the worker exact times and frames); `src/main.ts`,
`src/painted-promenade.ts`, `src/city/way-dress.ts` and other city drawing code (a worker is in them). A worker (task AG1) is adding a wheel of pieces in new files (`src/kit/pieces.ts`, `src/kit/piece-wheel.ts`) with a few hook lines in `src/city/play.ts`: re-read `play.ts` immediately before each edit and change only your own lines.

## Part C: sound, the few things you said were left

The film's laughter that still sounds like little horns; the winds that read as broad hiss; the soft repeating
flutter in the lab; the old passing line about the testing tower, 25 dB over the bed (lower it or move it away from
the court in world data; no voice files edited). Then one continuous listen of the whole level, which you said you
had not done.

## Rules (as before)

One game window at a time under the lock `E:/Projects/VibeLearn/_scratch_review/gamelock` (take it with `mkdir`,
release by moving it to `gamelock-done-<time>-av3`; never move a lock you did not take). Close every browser you
open. Chrome muted; no system volume changes. Landscape only. Nothing deleted; no git; no voice generation; no flow
test, check suite or benchmark. Temporary files under `E:/Projects/VibeLearn/_scratch_review/av3/`, never on drive C.
Keep each file's line endings. If a rule here cannot be met, stop and say so; do not work around it.

## Write

`experiments/bellweather-arcade/TASK-AV3-NOTES.md`: for every numbered point what you saw, with the frame sheet's
name; what you changed, file by file, with the same moment before and after; what you could not judge and why; a
short list, in order, of what a worker should fix next, each with the file and the time. Stills, sheets and
recordings in `experiments/bellweather-arcade/quality/av3/`. `npx tsc --noEmit` must be clean and the game must
build and start when you finish. Be hard on it.
