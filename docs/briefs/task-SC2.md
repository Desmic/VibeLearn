# Task SC2: the first level's spine, and the Warden's scene restaged

20 December 2026. Supervisor: Claude. Follows SC1 (read `experiments/bellweather-arcade/TASK-SC1-NOTES.md` in full)
and joins it to PF2 (read `experiments/bellweather-arcade/TASK-PF2-NOTES.md`, at least its API and loss-hook parts).
Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test), `docs/DIRECTING.md`,
`docs/FIRST-LEVEL-BUILD.md` and rows 1 of the tables in `docs/THE-WHOLE-GAME.md` sections 3 and 4.3.

## Why

Desmic reviews "only once we have a full experience in form of first level that is the floating city". SC1 and PF2
are merged: the play's three parts and the court's two scenes exist, and the Warden's scene now takes Zip's words
through the play's own loss. But they are still two builds side by side inside the old game's order of beats, and
the Warden is far from the agreed painting. Look first, with the Read tool:

- the painting: `experiments/bellweather-arcade/authoring/concepts/out/41-warden-question-chatgpt-20261219.png`, and
  its Warden alone, enlarged: `authoring/concepts/hy3d-in/warden-41-crop-20261220.png`;
- what is built: `quality/merge1/b-t19-844x390.png`, `b-t29-844x390.png`, `quality/sc1/b-t12-844x390.png`,
  `quality/sc1/a-woman-close2-844x390.png`.

What the supervisor saw in them: the Warden is a white cone with a ball for a head; old-game prompts ("Cast
'shield'", "Push back") sit on the scene; a signboard reading "tiny" stands in the court; the faces shot shows backs;
the picture at the end is grey everywhere, Mira included.

## What to build, in order; finish and watch each part before the next

1. **One run, from the first word to the loss.** On the city level (the default start) the game begins at the
   hand-over: Zip stands at the pool, the say-line is open, and the first word is the player's. Part 1 of the play
   runs with the morning's people alive around it. The Warden comes when Mira's page has been caught and the player
   starts her next making (the play's `onPageCaught`, then the next thing said), or at four and a half minutes,
   whichever is first. He interrupts that making: it stops half-formed and goes white (the play's `lose()` does
   this at the drain). After the scene the player has control again in part 3 with Mira's page at Zip's feet. No
   beat of the old game (the meeting, the old attack's shield casting, goal lines, toasts) may show on this run.
   Remove the "Cast" and "Push back" prompts from it: nothing asks the player to do anything during the scene
   except, if you can make it work with the play's API, her own interrupted word.
2. **The Warden as painting 41.** Rebuild `src/warden-figure.ts` toward the crop: a tall hooded robe with long
   vertical folds and a few thin red lines running its length; inside the hood a smooth pale mask with closed eyes,
   tilted down and a little to one side; behind the mask a cluster of dark lenses with only a faint red glint (not
   glaring); long open hands with real fingers, palms up; the great pale ring of discs behind him. He is very tall
   and stands out over the lake as in the painting; choose the size and distance that match the painting from the
   low shot. His acting is exhaustion: slow, head bowed, shoulders forward, hands opening as if they are heavy. He
   never looms, never points, never hurries. Never black, spired or purple.
3. **The shots.** Fix the low shot from behind the crowd looking up at him (SC1's offsets changed nothing: find
   why). The faces shot must be on faces: three or four people from the front as their words lift off as pale
   glyphs and their faces ease and empty. Zip and Mira keep their colour while it leaves everything else; Mira was
   going grey. Mira's dome stays, as in the painting: she makes it herself. She has no hat (the story page).
4. **What the three of them do.** Zip answers the Warden's question with a joke that is something he does (write
   one short line for him and one small act; silent until the voice session; keep it gentle and funny, not a
   quip at the Warden's expense). The Warden's reply to him stays: "You do not know either." Mira refuses for the
   town and goes with him so the town keeps its voices: she lets the dome fall, walks out toward him and is gone
   in his light. Two or three people follow him by choice and stay pale afterwards, at ease, making nothing.
5. **After.** The court is quiet and the sound comes back thinly. Part 3 of the play is the game from here. When the
   player has crossed the third open problem (the play's `onCrossed`), the way leads to the Gate, which asks "What
   are you after?" (built by an earlier task; re-stage it without old prompts), Zip: "I'll let you know." Then the
   lab's closing exchange as two lines over a dark screen (Gus: "He's still learning. Once we ship him, that
   stops." Pim: "Don't tell him."). That is the end of the run for now.
6. **Clear the court of the old game** where it shows on this run: signboards with words on posts are the play
   worker's to replace (leave those), but old labels, plates other than the two skiff plates, toasts and goal
   lines are yours.

## Rules

- Yours: `src/story.ts`, `src/main.ts`, `src/court-scene.ts`, `src/warden-figure.ts`, `src/kit/acting.ts`,
  `src/kit/close-in.ts`, `src/kit/lens-focus.ts`, `src/kit/soundscape.ts`, `src/painted*.ts`,
  `src/worlds/first-words-court-acting.ts` and the story's own data files, `tools/probes/sc1shot.mjs`, your notes.
- Not yours: `src/city/play.ts`, `src/dream/**`, `src/worlds/first-words-play.ts`, `src/kit/letter-*.ts`,
  `thing-world.ts`, `word-kind.ts`, `loose-letters.ts` (a play worker is changing them on another branch: use the
  play only through `window.__vlPlay`), and `src/zip/**`, `public/characters/zip-v3.glb`,
  `authoring/characters/**` (a third worker is giving Zip his new head; his present face is known to be wrong, do
  not spend time on it). If you need a change in one of these, write the exact change in your notes.
- The story's scenes use no fine bright lines between people (those belong to the play). No lanterns. No cards or
  panels.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch on the
  RTX at 844x390 landscape, muted, one window. The game window is shared by three workers:
  `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it exists; never move a lock you
  did not take), release by `mv` to `_scratch_review/gamelock-done-<time>` when your browser is closed.
- No git changes. No voice generation. No subagents. No downloads. Never delete files on this PC. Keep line
  endings.
- Pictures to `quality/sc2/` (each shot beside the painting where there is one), one recording of the whole run from
  the first word to the loss, notes in `TASK-SC2-NOTES.md`.
- Be hard on your own pictures: say where each still falls short of the painting.

## Report

At most 30 lines: what runs from start to end, what you saw, where it falls short, the frame time read once in the
Warden's shots, what is next.
