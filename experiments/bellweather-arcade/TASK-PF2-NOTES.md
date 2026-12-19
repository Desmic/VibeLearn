# TASK PF2 notes: the play of the first level ("all his powers, then none")

Brief: `docs/briefs/task-PF2.md`. Worker in the worktree `_scratch_review/wt-play` (branch play-pf2). Build, don't test.

## The loss hook (for the scene worker, SC1)

- `window.__vlPlay.lose()` (also `__vlDream.play.lose()`): (a) freezes and whitens what is being made right now (the
  say line's text if it is open, as a white creature of its letters hanging in the air; else the newest made thing),
  every other made thing falls apart into its letters; (b) every word goes (ribbon, met, borrowed emptied; phase 'lost');
  (c) Mira's page lies on the ground about 0.9 m in front of Zip's feet, glowing. It also closes the way out (the dark
  arch, the door at the outlook) and puts out the places words are met. Safe to call once; later calls do nothing.
- Listen: `__vlPlay.onLost = () => {}`, `__vlPlay.onPageCaught = (how, word) => {}`, `__vlPlay.onCrossed = () => {}`.
- Also `__vlPlay.loosePage()` (the page comes loose; by itself after the second made thing or 40 s), `__vlPlay.phase`
  ('all' | 'lost' | 'words').
- Test: key F8, or `?pf2=lost` (loses two seconds after start). `?play=old` turns the whole play off (the earlier making).

## Where things are

- `src/city/play.ts` (game glue, built by `src/dream/dream.ts` when `level=city`), data `src/worlds/first-words-play.ts`.
- Kit: `src/kit/word-kind.ts` (a word's kind by nearness in the word space, its property card), `src/kit/letter-creature.ts`
  (a creature of its own letters, ten body plans, eyes), `src/kit/thing-world.ts` (falling, landing, squash, lift, hover,
  follow, wind), `src/kit/loose-letters.ts` (letters that fall and get kicked).
- Marked lines: `src/dream/dream.ts` (import, `let play`, change/marks, canOpen, send hand-off, tick, api getter, build at the
  end), `src/story.ts` one line (the story's own letter only with `play=old`). No main.ts change.
- Probes: `tools/probes/pf2look.mjs` (opens the city level on the RTX; `--script` runs a part), `tools/probes/pf2-part1.mjs`.
  Lock helper used: scratchpad `withlock.sh` (mkdir lock, run, move it aside).

## Reused

Say line, reader, catalogue, painted things and compile (D1 dream.ts, kit/utter.ts, made-things); word space vectors
(D1); festival letter (Mira's page flight, catch and fold, city/festival.ts); ngram engine; holo glyphs and sparks;
facade walk regions and solid boxes; guide barks.

## Done

- Part 1 playable (seen on the RTX, 844x390, High): any word appears; painted if in the catalogue, else a letter creature
  of its kind with eyes and a bead spine; properties drive hover/float/follow/fall/squash/lift/wind; acts bigger, many,
  ride (walking onto a carrying thing also rides it); Mira's page comes loose and is caught by property (fetch, snag,
  stick, hold, lift, block, sing; a drift-by catch needs contact). Pictures `quality/pf2/p1-*.png`.
- Part 2: `lose()` played (F8 / `?pf2=lost` / api): newest thing whitened and frozen, the rest crumble to letters, page at
  his feet, words gone, way out closed. Pictures `quality/pf2/p23-a..c`.
- Part 3 played end to end in one run: blocks from a lacking word; page read gives "kite"; sign gives "long"; "long kite";
  the gardener's line lends lantern/dark/bell/bird (borrowed colour); fan shows ghosts; "kite" at the dark arch fails with
  a mark ("too few"); "bell" clears it (echo); "bird" lifts the door's latch; "bridge" (lacked) at the gap lays its six
  letters as stepping stones and he hops across. Pictures `quality/pf2/p23-d..p`.
- Steer folded in: letter blocks (`src/kit/letter-blocks.ts`: drop, stack, shove-then-step-up, stand on, lay as stones,
  crumble at 20 s); the fan (ghost row from the real ngram + words for met things nearby, then held words, then the last
  sentence's beads: tap a bead, then a word = say it again with that one swapped); on touch the line opens without the
  phone keyboard (`noKeys`, say-line.ts); failure marks (`flare`, data `PLAY_MISS_MARK`; a too-short span sags at the gap).
- True-speed recording of parts 1-3: `quality/pf2/video/pf2-parts1-3-true-speed.webm` (harness `VL_VIDEO=dir`; cuts are
  pose jumps). I could not look at it frame by frame (no ffmpeg on the PC); the stills above are from the same flows.
- Frame time, court full (7 things, 18 bodies, RTX, High, 844x390): rAF median 7.0 ms, p95 8.9 ms (the 144 Hz refresh).
  The GPU timer query read 0 (my bracket missed the game's render): not a GPU number.

## Rough / seen

- Barks lag when lines are said fast (guide speech queue): a bark can arrive two lines late.
- The dream's own "Say anything. If I know it, I make it." still appears after the loss (dream.ts tell; should be quiet).
- Kinds by word vector are odd for some words (pizza blocks, net follows); the ending/hash fallback picks flies for
  nonsense. The far landing is a plain disc in the air. Letter blocks are small at the default camera distance.
- New files are LF (sources are mostly CRLF); dream.ts, say-line.ts, story.ts kept CRLF.

## Next

- Part 4 (letters upgrade to painted once met; two-word fusions) not started. The full fan by kind; the cost showing on
  the ring before it is paid; the ribbon's bead time limit for borrowed words drawn as beads. Quiet the dream's hint after
  the loss. Tune kinds.
