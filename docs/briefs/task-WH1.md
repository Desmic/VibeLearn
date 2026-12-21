# Task WH1: the wheel and the say line as things of the world, not buttons

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-WH1-NOTES.md`.

## Why

- Desmic, 12 December: "all things should feel as part of the game where you never leave immersion, also text
  cards read as card you would see on a website and not in game".
- Desmic, 21 December, on the wheel: "we will have a wheel sort of. And power wheel sort of thing. Which would be
  visually attractive, and you can select your abilities and words and all that in that."
- The plan (`docs/THE-WHOLE-GAME.md` section 2.4, `docs/DECISIONS-20261210.md` "Who the player is, and the
  wheel"): the wheel is the chest ring's fan of words made a thing worth looking at.
- The supervisor's look at AG2's stills (`quality/ag2/b2-1920/07-wheel-open.png`, `08-wheel-turning.png`): the
  wheel is readable but it is a column of navy pills with gold rims, a round microphone button and framed
  thumbnails laid over the picture. It reads as an interface. At 1920x1080 a row's ghost text sits on Zip's head.
  The first view also carries a flat cyan box "say anything..." with a microphone glyph
  (`quality/sh1/HL-1920x1080/first-15s.png`).

## What to build, in order (finish and look at each part before the next)

1. **Look first.** Stills of the wheel shut, open, turning, a row with its ghosts and a row made, and the say
   line at rest and in use, at 844x390 and 1920x1080, in the court by day and inside the Warden's shell. This is
   the "before".
2. **The wheel comes out of his chest ring.** Pieces are things of light that belong to him and to this world:
   they fan from the ring in an arc round him, in the scene's depth, lit and shaded like the scene (painting 34's
   look: `docs/WORLD-BIBLE.md`, `docs/IN-WORLD-INTERFACE.md`), each kind told apart by its form (a word, a thing
   looked at, a moment) without a frame that reads as a card or a pill. Opening and closing is a motion of the
   ring, not a panel appearing. The chosen piece is plain at a glance; the rest recede. Nothing sits on his head
   or his face at either size. Keep everything AG2 made work: hold to open, drag or keys to turn, hover, the
   row, the ghosts of what would follow, capture by looking.
3. **The say line** ("say anything...") the same way: where his words go is a mark of light at his ring or in
   the air before him, not a rounded box with an icon. Typing and speaking must stay as easy to find as now for
   a first-time player; show how a new player learns it without a label that reads as a web form.
4. **Look again**, the same stills, and a side-by-side sheet at both sizes.

## Constraints

- High is the showcase; cost on the RTX at High not more than +0.3 ms a frame with the wheel open, measured
  before and after with the wheel open at the first view (fresh Chrome, GPU timer; say so if another job is on
  the card). No automatic quality step-downs.
- The joystick is the primary way to move; the wheel must work by touch at 844x390 with thumbs, and by mouse and
  keys at 1920x1080. Landscape only.
- Your files: `src/kit/piece-wheel.ts`, `src/city/pieces-place.ts`, `src/worlds/first-words-pieces.ts`,
  `src/kit/gather-pieces.ts`, and the say line's drawing in `src/hud-world.ts` / `src/kit/air-letters.ts` (both
  changed by Astra today: read them first and keep its fixes: speech scaled for desktop, kept off the frame's
  edges, the seal's reserved rows). Another worker (GL1) is in `src/first-run.ts`, `src/dream/dream.ts`,
  `src/people/`, `src/city/play.ts` and `src/worlds/first-words-court-acting.ts`: keep out of them; if the cause
  of something lies there, report it with the line.
- Kit code names no game content; the look's numbers and colours are data in `src/worlds/`. Keep each file's
  line endings.
- No git changes, no subagents, nothing downloaded, no calls to outside services, no `npm install`.
- Temp files and build copies under `_scratch_review/wh1/` on drive E (`tools/probes/wo1-build.sh` shows how a
  copy is built; its `node_modules` is a link to the game's own). Remove nothing; look for links before moving a
  folder.
- One game window at a time by `_scratch_review/gamelock` (others share it): wait if held, release yours by
  renaming to `gamelock-done-<time>-wh1`, never move a lock you did not take. Muted. Close every browser you
  open and close no program you did not start. The court's place models arrive 15 to 30 s after the first
  picture: wait for them before a still.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and the wheel watched on the RTX
  at both sizes. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

Before and after sheets at both sizes, what the wheel and the say line are now made of, how a first-time player
finds each, the frame cost before and after, what still reads as interface, what you never saw (motion at true
speed, a real thumb), every file you touched.
