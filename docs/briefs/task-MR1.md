# Task MR1: Mira's line in the Warden's scene is acted and seen

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-MR1-NOTES.md`; write the model you run as at its top.

## Why

- This is the level's turn: the Warden offers to take what hurts, and Mira answers that it is hers. Read
  `docs/THE-STORY.md` (sections 0 and 4 to 6), `docs/DIRECTING.md` ("It's like a really good movie"; told by camera,
  acting, sound and light) and the scene's lines in `src/worlds/` before touching anything.
- An outside reviewer watched it frame by frame with both of Mira's motions (`experiments/bellweather-arcade/quality/av4/ODDITIES.md`;
  stills `libraryHand.jpg`, `meshyHand.jpg`, `library.jpg`, `meshy.jpg`, `mineA.jpg`, `ward.jpg`, `loss.jpg`, `speak.jpg`, `dread.jpg` in `quality/av4/`):
  - **W12** (breaks the spell): "Library cuts from profile with raised hands to an open palm by her face. Neither
    palm settles on the sternum. Meshy lowers both hands almost completely out of view before 'mine' and leaves
    the shot by 91.96. Empty weather vane holds in her place."
  - **W05**: "Mira goes from profile to near frontal. Left palm upright like a stop sign, opposite arm already
    out of frame. Open mouth tracks the attack but hand holds one shape. No visible chest contact."
  - **W13**: "Large brown wing fills the right half of the reaction, touching Zip's hairline. ... Exclude free
    flyers from this lens."
  - **W07**: "Wide loses Mira against the base of the Warden and a white burst. Zip's grief comes later as a
    deep folded pose. Face too small to see the eyes shut at the fall."
  - **W09**: "Remnant of the Warden's offer narrows to a sliver below the image as Zip's reply appears above. On
    the next close-up the same reply crosses his eyes. Keep a single unobscured line."
  - **W06** (small): "Strong amber point beside Zip's cheek and a dark diagonal shape behind his hair compete
    with the eyes."
- From the supervisor's own look after MF1 (her new mouth and face of resolve, `TASK-MF1-NOTES.md`): at
  `refuse` she leans worried from the front (`shapes.resolve.firm` .88); her shut lids are flat brown ovals with
  white at the corners; the elder smiles through the whole scene; in `give` she looks at Zip for only 2.2 s
  (`MIRA_ACT.lookSecs`).
- Her two motions: `?mine=library&run=warden` and `?mine=meshy&run=warden` (`TASK-MV3-NOTES.md`,
  `src/people/people-acting.ts`, `src/people/body-motion.ts`, `public/characters/meshy-story.json`).

## What to do, in order. Finish and verify each before the next.

1. **See it.** Strips of the scene at both sizes for both motions, from the Warden's offer to the fall, a still
   every 100 ms through her line. Write what each frame shows of her hands, her face and where the lens is.
2. **Her line (W12, W05).** Pick the motion that can be made right and make it right, by the means you have
   (blending and layering the clips we own in `src/kit/motion-layers.ts`, hand and arm targets, timing against
   her voiced line, the lens): she is in the picture for the whole line, the hand comes to her own chest and
   rests there on "mine", the other arm is not cut by the frame, her face is the face of someone who has
   decided, not worried, and the shot holds on her until the line has landed. Nothing stands in her place
   when she leaves a shot. If neither motion can be made right without a new motion, say exactly what the new
   motion must be (seconds, hands, weight) so one can be made; do not generate one.
3. **The reaction and the fall (W13, W07, W06).** No flyer, lamp or passer between the lens and a face in a
   close shot of this scene. At the fall Mira is seen, and Zip's face is large enough to read when his eyes
   shut. Nothing bright beside his cheek competes with his eyes.
4. **One line at a time (W09).** In this scene a line never remains as a sliver when the next appears, and
   never crosses a face in a close shot. Use what SW2/HT1 built (`a line ends with its own shot`,
   `quietAll`); `src/hud-world.ts` belongs to another worker now: change how the scene calls it, and if that is
   not enough, say what is needed.
5. **The others in the scene.** The elder does not smile through it; Mira's shut lids read as lids; she
   looks at Zip as long as the moment needs.

## Whose files

Yours: `src/court-scene.ts`, the Warden's scene in `src/first-run.ts` (steps of the scene only; mark lines),
`src/people/*`, `src/worlds/first-words-court-acting.ts` and the scene's data in `src/worlds/`, `src/kit/motion-layers.ts`,
`src/kit/face-rig.ts`. Others editing now: FZ1 (`src/film/*`, `index.html`, `src/style.css`, `src/opening-film.ts`,
boot lines of `src/main.ts`), PS1 (`src/hud-world.ts`, `src/city/inward-place.ts`, `src/city/seal-place.ts`,
`src/kit/inward-ring.ts`, the seal's shot in `src/first-run.ts`), LN1 (`src/city/play.ts`, the first making in
`src/first-run.ts`, `src/dream/*`), and the outside reviewer (`src/sfx.ts`, `src/kit/soundscape.ts`,
`src/worlds/first-words-sound.ts`). The models in `public/characters/` are not to be rebuilt here.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files and build copies under
  `E:/Projects/VibeLearn/_scratch_review/mr1/` (probe pattern: copy `tools/probes/ht1-build.sh` to
  `mr1-build.sh`; new probes import `tools/probes/lib/player.mjs`, which takes the game lock itself: never
  wrap such a probe in a script that also takes it; read `tools/probes/README.md`).
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation, no model generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time, by the game lock (`E:/Projects/VibeLearn/_scratch_review/gamelock`, released by
  renaming to `gamelock-done-<time>-mr1`); never move a lock you did not take. Three other workers and an
  outside reviewer share it: keep each hold short and always close your browser.
- Runs are muted, landscape, High, Chrome on the RTX (confirm the renderer in a run), at 844x390 and 1920x1080.
  `capture=1` stops the game's loop: use `--live 1` for anything in motion.
- Kit code (`src/kit/`) names no game content. Keep each file's line endings. Mark every line you add to a
  file another task also edits with "(task MR1)".
- No voiced line is reworded. "No automatic quality step-downs."
- Checked by: `npx tsc --noEmit` clean, a build, the game started and watched. Do not run the flow test,
  `npm run check`, kit tests or benchmarks.
- Keep the evidence: before and after of the same moment under `quality/mr1/`; name the defect ids you mend
  (`experiments/bellweather-arcade/qa/README.md`); never move a `quality/` folder a list points into.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

For each row: what a viewer saw before and sees now (name the stills, both sizes), what you changed and
where, what is weak, what you did not see. You cannot judge motion at true speed or hear her line: say so.
