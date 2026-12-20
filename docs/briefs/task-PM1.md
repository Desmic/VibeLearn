# Task PM1: Mira and the old man of the glass flowers, as real people in the game

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md` (acting is one of the four ways the story is told), `docs/THE-STORY.md` (who Mira is),
`experiments/bellweather-arcade/TASK-AV1-NOTES.md` (what an outside reviewer saw of the people), and, for how a
generated model was made game-ready here twice before, `TASK-ZC1-NOTES.md` (Zip: rig, face, head graft) and
`TASK-WD1-NOTES.md` (the Warden). Use their scripts and lessons; do not start from nothing.

## Why

Desmic: "We want to match the quality of a AAA game." The people of the town are still toy figures from a body kit:
the reviewer saw "the same round smile across different poses", "The street of signs and smiling face feel like a
different town from 34/39", and in the Warden's scene "The grey faces against warm Mira carry the drain better. They
are still smiling"; "I got her decision from reading it. The scene needs a look between them and a step I can follow
without text." The scene's two closest people have now been drawn and generated.

Look first, with the Read tool: `authoring/concepts/out/54-mira-three-views-chatgpt-20261220.png`,
`55-elder-three-views-chatgpt-20261220.png`, paintings 40 and 41 in the same folder, and the reviewer's stills
`quality/av1/run-give.png`, `run-hush.png`, `glass.png`, `group.png`.

## What to build, in order; finish and look at each part before the next

1. **Game models.** Sources (raw, about 1.5M triangles each, textured; never add them to git, never ship them):
   `authoring/characters/ai/people/mira-hy3d-oneshot-20261220.glb` and `elder-hy3d-oneshot-20261220.glb`. In
   Blender (you are its only user; start a new file, do not change or save a file you find open) make for each a
   low model of 10,000 to 14,000 triangles with normal and colour maps baked at 2048, keeping the silhouette of hair,
   cape or beard, the leaf panels and the hands. Where the generator fused things (fingers, hair into the face,
   cape into the arms), fix what a close shot would show.
2. **A body that can act.** One humanoid skeleton for both (so one set of motions serves them and later people):
   spine, neck, head, shoulders, arms, hands with a finger curl, legs, feet; a few bones for the cape, the sash and
   the beard to sway. A small set of motions made in Blender or in code, each readable at play distance: stand and
   breathe, walk, turn to look, bend to a task (the old man planting a glass flower: reach, set, hand opens, slow
   return), raise both hands (Mira's dome), step forward and hold (her offer), go (walk away without looking back),
   stand emptied (shoulders down, head a little forward, still).
3. **A face that can act.** For each: eyes that look at a target and blink, brows, and a mouth with at least
   neutral, smile, open, pressed. Rest is neutral, not a smile. When the colour leaves a person the face empties:
   the smile goes, the eyes stop following. Use the way Zip's face was done (ZC1 notes) where it fits.
4. **In the game.** Export `public/characters/mira.glb` and `public/characters/elder.glb` (aim under 1.5 MB each;
   entries in `tools/asset-budgets.json`) with a small loader module of your own (`src/people/real-people.ts`): it
   builds each person and exposes the motions and the face by name. Then use them where the game shows these two:
   the old man at the first stop of the morning, Mira in the morning and in the Warden's scene. The files that place
   and direct the people may be in use by other workers when you start: read the supervisor's launch note for which
   are yours; for the rest, write the exact change in your notes.
5. **Seen.** On the RTX at 844x390, High, muted: the old man's stop in the morning, and Mira from the dome to her
   going. Look at each picture beside sheets 54 and 55 and painting 41, and be hard: can her decision be followed
   without the text?

## Rules

- Yours: `authoring/characters/people/**`, `public/characters/mira.*`, `public/characters/elder.*`,
  `src/people/**`, their entries in `tools/asset-budgets.json`, `TASK-PM1-NOTES.md`, pictures in `quality/pm1/`,
  plus the files the launch note names.
- Record in `authoring/characters/people/README.md` what each model was made from and that the raw sources are kept
  out of git (provenance: `authoring/characters/ai/people/README.txt`).
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The
  game window is shared: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it
  exists; never move a lock you did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-pm1` when
  your browser is closed.
- No git changes. No downloads. No voice generation. No subagents. Never delete files on this PC. Keep line endings.

## Report

At most 25 lines: counts and sizes, the motions and faces that exist, what the shots show beside the sheets, where
it falls short, frame time read once with both on screen, what is next.
