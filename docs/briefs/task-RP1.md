# Task RP1: the level's lines and things respect the player

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-RP1-NOTES.md`; write the model you run as at its top.

## Why

Desmic, 22 Dec: "we need to work on some dialogues and game items that treat players with respect, explaining
them in story or visuals/ sounds is good, but some dialogues are patronizing, think of art and think of poets,
think of great movie, think of a great game". The rule, its tests and a line-by-line pass are in
`docs/RESPECT-THE-PLAYER.md`: read it whole first, then `docs/THE-STORY.md`, `docs/DIRECTING.md`, and LX1's table of
every line with file and line (`experiments/bellweather-arcade/TASK-LX1-NOTES.md`; line numbers have moved, find by text).

## Above everything else in this brief

Desmic, 22 Dec, after this brief was written: "no amount of rule should hinder our creative freedom, this is very
imp". The page's list is a way of noticing, not a set of tests, and the supervisor's proposed lines are one
writer's draft. Write freely. Keep, change or replace any line by your own judgment of whether it is good,
belongs in this world and treats the player as an equal; a line that is alive stays whatever the list says.
The only fixed things are facts: the story as Desmic told it, the puzzle texts the engine reads, and other
workers' files.

## Settled already: change it, do not ask

Desmic, 22 Dec, when the supervisor listed old-story text "for his call": "we have update some of things in story
or game wise, so that should be updated, let's not repeat like you asking me should we change Zip's cast style
still reads \"a small, brave courier robot\" this has changed so answer is clear". Whatever `docs/THE-STORY.md`
(19 Dec) and the newer decisions have overruled is simply brought up to date, voiced or not, in data, code
strings and live docs alike. Do first:

- LX1's owner table, all of it: V1, V2, V3 (texts in the page's last table), N1 (Gus's line, and where
  `docs/THE-WHOLE-GAME.md` quotes it), C1 Zip's cast style (no courier: a small, newly made mind), C2 Gus's cast
  style (a researcher, not a founder), and `src/title.ts` 29-30 (founders' talk; LX1's replacements; text only,
  marked, the file has FZ1's edits). Where a change silences a clip (text, voice or style is part of its
  key), say which clips in your notes under "To record again"; if one existing clip can honestly be kept
  sounding by data alone, do that and say how.
- Then sweep for the old telling anywhere a player or an agent would still meet it: `grep -rn -i` for courier,
  deliver, parcel, ship him, startup, founder in `src/` and in the live docs (`docs/START-HERE.md` still says
  "though the built game still says so", `AGENTS.md`, `docs/WORKFLOWS.md`, `docs/THE-WHOLE-GAME.md`, `docs/WORLD-BIBLE.md`,
  `docs/IN-WORLD-INTERFACE.md`, briefs' `ENVIRONMENT.md` and `TEMPLATE.md`). Pages with a Historical banner, dated
  entries of `docs/STATE.md`, `docs/DAILY-LOG.md`, `docs/DECISIONS-*.md` and finished task notes are history: leave them.
  Old-game code only `run=0` reaches is frozen: list, do not mend.
- The old AI jokes on the title are the one thing still open for him: list them, do not cut.

## What to do, in order

1. **Apply the pass.** For each row of the page's Zip and town tables put the proposed text in the data. You are
   a writer here, not a typist: where a proposal contradicts THE-STORY, does not fit the moment the line plays
   at (read the code that plays it: several keys are said for many different things, so a line must be true of
   all of them), or you can honestly do better by the page's tests, write your own and show old, proposed and
   yours side by side with the reason. Never longer than the old line. Slots (`{w}`, `{a}`, `{b}`, `{t}`) keep
   their meaning.
2. **Cuts are real.** Where the page says cut, the game shows and says nothing there. Find how each is played;
   an empty text must not draw an empty bubble, start a voice, hold the game or leave a timer waiting. A
   one-line guard in a file that is another worker's is allowed, marked "(task RP1)", re-read immediately before.
3. **A voiced line that fails is changed too** (the page's last table; LX1's table says which 14 have clips).
   A voiced line that passes is never touched. Keep each changed line's direction in `src/worlds/first-words-voice.ts` true to the new text.
4. **The rest of the words.** Put every other line and on-screen word of the level through the seven tests
   yourself (the title's lab chat, the pool's and seal's lines, the journal's one line, the signs): list what
   fails, mend what is unvoiced and not a puzzle's own text (the pool's and seal's sentences and the court's
   22 sayings are read by the engine: never change those).
5. **Things, signs and marks (read and list; mend only what is data).** Walk the level in the code and in one
   or two look runs and list everything that points, labels, counts, flashes, repeats, thanks or waits on a
   timer to help: the way thread, prompts on things, labels and pictures over the pieces, the say line's
   states, hint timers and their texts, rank and star callouts, markers on the thin place, the door, the pool.
   For each: what it tells the player, whether the world already tells it, what a player would lose without
   it, and your proposal by the page's "when the player is stuck" order. Loud progress, the joystick and the say
   line are Desmic's and stay: propose how they sit in the world, not their removal. Do not rebuild systems
   here; number the rows RP1-01 onward so they can be given out.
6. **See it.** One or two muted look runs at 844x390 and one at 1920x1080 over moments with changed or cut lines
   (the page loose, a letter bridge, the dark, the door, the shell, the pool): stills in `quality/rp1/`. Nothing
   overflows, no empty bubble, nothing waits.

## Whose files

Yours: quoted text and voice directions in `src/worlds/*.ts`. Others are in these files today for numbers and
timings (LN1 `first-words-play.ts`, PS1 `first-words-inward.ts`, GT1 `first-words-run.ts`, TS2 `first-words-pieces.ts`):
change text only, re-read immediately before each edit, mark each changed line "(task RP1)". Code files
belong to: LN1 `src/city/play.ts`, `src/dream/*`; PS1 `src/hud-world.ts`, `src/city/inward-place.ts`, `seal-place.ts`; TS2
`src/city/trap-place.ts`, `pieces-place.ts`; MR1 `src/court-scene.ts`, `src/people/*`; GT1 `src/story.ts`, Gate steps in
`src/first-run.ts`; FZ1 `src/film/*`, `src/title.ts`, `src/main.ts`. Only the one-line guards of step 2 there.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp and build copies under `_scratch_review/rp1/`.
- No git command that changes anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- Look runs only: `VL_LOOK=1` in front of a probe built on `tools/probes/lib/player.mjs` (two share the card;
  read the last section of `tools/probes/README.md`). Never take the lock by hand. Close every browser you
  open. Muted, landscape, High, Chrome on the RTX. Report no frame time.
- Keep each file's line endings. Checked by `npx tsc --noEmit` clean, a build, the game started and watched.
  Do not run the flow test, `npm run check`, kit tests or benchmarks.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

Counts (applied as proposed, rewritten by you, cut, left and why); the side-by-side table of your own
rewrites; "To record again"; what was brought up to date and where; the numbered list of things, signs and marks with proposals;
what you saw at each size and what you did not see.
