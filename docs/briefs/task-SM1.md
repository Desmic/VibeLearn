# Task SM1: loose ends in the picture (the seal's ink, Mira's walk, the title on a big screen, half-drawn people)

23 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-SM1-NOTES.md`; write the model you run as at its top.

## Why

Reviewers and workers have left a set of small faults that belong to nobody's task. Each is small; together they
are the difference between a level that is nearly there and one that is finished. Desmic's bar is a game
"indistinguishable from a top game", told like a film; he reviews the level only when it is whole. The ledger is
`experiments/bellweather-arcade/qa/found-20261222.md` (each row has its build, time, size and still); Astra's
notes are the "Part B2" section of `experiments/bellweather-arcade/TASK-AV5-NOTES.md`.

## Above everything else in this brief

Desmic: "no amount of rule should hinder our creative freedom, this is very imp". These rows are what people
noticed. For each, find the cause, then do what makes the picture right, which may not be the mend the row
guesses at. If a row turns out to be right as it is, say so and leave it.

## The rows, in the order I would take them. See each in the game before the next.

1. **The seal's words (SB1-D7, SB1-D1, SB1-D2).** Pale ink nearly vanishes on the light disc, "everything"
   most of all; the pool's and seal's words are what the player reads to play, so they must read at 844x390 at
   a glance. SB1's untested guess: `drawGhosts` and `litWord(…, 'ink')` in `src/city/seal-place.ts` draw a
   word with a small share at about a third strength. A weak word may look weaker than a strong one, but
   never unreadable. At 844 the seal fills the picture and its own lines ("You again…") stand beside Zip as
   if they were his: give the seal's voice a place that is the seal's.
2. **The fisher's curved text (SB1-D6)** tangles with the source it belongs to
   (`src/city/inward-place.ts`; `quality/av5/b2/Pool1920` at 53.43 s).
3. **Mira's walk (MR1-D2; Astra, part B2).** The wide shot gives her walk room "but loses her silhouette to a
   white disc" (`quality/av5/b2/M844` 85.5-86 s, `M1920` 89.6-90.2 s); Astra: "Reduce the opaque core of
   glow/glowBack before the cut." This is the story's most important walk: she must be a figure against the
   light to the last frame. Astra also: "The held sound stopping as Zip closes his eyes carries more weight
   than the flare. Keep the quiet there." Also MR1-D3 (a lantern by her chin on the desktop close shot) and
   MR1-D4 (flat brown lids; the baker's painted smile) if they are within reach.
4. **Half-drawn people (LN1-D2, TS3-D5, LN1-D3).** At 844 see-through townspeople stand as pale columns at
   the picture's left and right edges during play (`quality/ln1/sheet-l16-844k.jpg`, from 14 s); a passer-by
   is large in front of the lens near the thin place; two heads sit in the foreground of the first making at
   1920. A person near the lens should either be fully there and beautiful, or not there; never a ghost.
5. **The title on a big screen (SB1-D8).** The title monitor is 470 px wide on a 1920x1080 screen, so the
   first thing a desktop player sees is a small panel of small text (`quality/sb1/title-w11/sheet.jpg`, bottom
   row). At 844 it is right; leave that. Also SB1-D4: `index.html` draws the first caret small and in the old
   place until the script runs.
6. **If time remains:** CM1-D1 (flowers through the arch), CM1-D4 (pale boxes on far piers), LN1-D4 (a warm
   glint by his legs after the first making, `src/kit/gather-pieces.ts:171`), SB1-D5 (bands of the city in the
   title's glitch on a late Start).

## Constraints that are facts

- High is the showcase; Medium and Low are the same look drawn cheaper. Landscape only: 844x390 and
  1920x1080.
- New shader programs go through the program gate and the warm-up (`TASK-LD1-NOTES.md`); a new gradient or
  soft shadow on a 2D page needs a line in `PAGE_LOOKS` in `src/painted.ts`.
- Held by others today, keep out: `src/zip/*`, `src/kit/living-patterns.ts`, `src/kit/cell-*.ts`,
  `src/kit/cloth-strip.ts`, `src/worlds/zip-*` (ZN1); `src/sfx.ts`, `src/kit/soundscape.ts`,
  `src/worlds/first-words-sound.ts`, `src/film/film-sound.ts` (SN2); `src/city/play.ts`,
  `src/city/play-place.ts`, `src/dream/*` (LN1). Everywhere else, mark the lines you change "(task SM1)".
  `src/first-run.ts` carries single lines of SN2's: touch only what you need.
- Zip's body is being remade by ZN1 in the same tree; he may look different from run to run. That is not yours.

## Hard rules (the environment brief has the rest)

- No git changes, no voice generation, no subagents, no outside services, nothing downloaded, no `npm install`.
- Move, never delete. Keep each file's line endings.
- Build your own copy (`tools/probes/ts2-build.sh` shows the pattern; make `sm1-build.sh`); look runs only
  (`VL_LOOK=1`), muted, never a number from them; stop only processes you started, by their id. Probes that
  reach each place already exist: `sb1-pool.mjs`, `mr1-*`, `ln1-play.mjs`, `sb1-title.mjs`.
- Checked by: `npx tsc --noEmit` clean, the build succeeds, the game starts, you watched each changed place on
  the RTX at both sizes. Not run: the flow test, `npm run check`, benchmarks.
- A defect you find and do not fix gets an id `SM1-Dn`, the build, the time, the size and a still in your notes.

## Report

For each row: the cause, what you did, a before and after still at each size (paths under `quality/sm1/`), or
why you left it; the files you changed; what you could not see (true speed, sound, a phone).
