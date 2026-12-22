Model: Claude Opus 5.6 (claude-opus-5-6)

# Task MV3 notes: the motion made from words, on Mira, beside the library version

Brief: `docs/briefs/task-MV3.md`. 22 Dec 2026, Desmic's PC. Temp files: `_scratch_review/mv3/`.

## Done
- Bake: `tools/bonemaps/meshy-motion.json` (target `target-17-mira.json`: her own proportions) -> `public/characters/meshy-story.json`
  (one clip `MineShield`, 7.97 s, whole). New map because the rig's rest is not Mixamo's: toe bones point down inside the feet,
  the right hand's end bone is 18 degrees off, no fingers. `ground` (new, optional, tools/bake-ual.js): the feet floated 1-4 cm;
  the lower ankle is set on the floor and each leg bent to the source's ankle height. Mixamo's pack re-baked to scratch with the
  changed baker: clips identical to the shipped file.
- Play: `?mine=meshy` (painted-life.ts shieldMira; numbers MIRA_SHIELD in people-acting.ts; `travel` in body-motion.ts moves the
  root with the clip; `settle` in kit/motion-layers.ts, foot lock, only for a travelling clip; `late`, called in main.ts after
  the story's tick, because first-run.ts, SW2's file, walks her out itself).
- Staging: the clip starts on `give` (scene 38.4 s) = 0 s of the stills. Body turned 60 degrees off the Warden (toward Zip), so
  the clip's head turn and two steps go to him and the right arm goes back over the crowd. Travel 1.80 m, not scaled.
- FOUND: the library version in the game today is not as AN5 staged it. first-run.ts sets `stepping` once (step `fall`) and
  `offering` at the walk's end only if `stepping` is still on; story.ts:2101-2107 clears both every frame before the run's
  tick. So she GLIDES 3.2 m in her standing clip and never reaches out (AN5's own still t046_0.png has her arms down too).
  Default left as it is. `?mine=library` (painted-life.ts libraryCue) shows it as staged: stroll, then the reach.
- Probe: tools/probes/mv3-stage.mjs (live, true speed, stills in the drawn frame), mv3-run.sh, mv3-build.sh, mv3-measure.py,
  mv3-sheet.py.
- Trials: b1 (clip on target-17: rear foot 4 cm up), b2 (own proportions: still 4.7 cm, the foot lock caught it before it was
  down), b3 (+ library as staged), b4 (+ settle).

## Final runs (r2: game today; r3: the other two; 0 page errors in all 14; RTX, High, muted, both sizes)
- quality/mv3/sheet-844.jpg, sheet-1920.jpg (one camera for all, three versions); film-844.jpg, film-1920.jpg (the scene's own
  shots); measure.txt (all numbers but `game today`: _scratch_review/mv3/r2/fixed-*-lib).
- Slip while planted, most in one plant, 1920: from words 3.1 cm (as she turns at 0 s), 2.0 after; library as staged 4.4;
  game today 1.5, but low and moving 3 s, 3.2 m: the glide. Rear ankle in the held pose 4.6-4.9 cm above rest height in the
  game (about 1 cm in the bake): `settle` flattened the foot (roll 18 -> about 5 degrees) but did not bring it down. Likely
  cause, not proven: the foot lock holds its landing place while the hips go on, and the leg is at full stretch.
- Head, sideways off the Warden: from words 1-15 degrees from 2 s on; library 1-19 from 2.5 s but at 2 s still toward Zip.
- No hand or forearm inside the trunk in any version (nearest: a forearm 2.6 cm library, 5.0 from words).
- The left hand is not on her chest: the wrist hangs 20 cm left, 20 cm in front, 23 cm above the chest joint.
- The film's own shots do not show it: from 4 to 5.5 s she has left the held reverse and after 6 s she is tiny in `goes`.
  A shot on her plant would be needed (first-run.ts / FIRST_RUN.shots; first-run.ts is SW2's now).
- Hand keys needed: left hand to the breastbone, then forward palm up (4.5-6.5 s); right palm down and arm further out; a
  breath and small shifts over the frozen last 3 s; fear in the shoulders.

## Report given to the supervisor. Open: the glide (story.ts/first-run.ts), the shot, the rear foot.
