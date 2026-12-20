# TASK PF3 notes: the first look inward, and the seal

Brief: `docs/briefs/task-PF3.md`. Worktree `_scratch_review/wt-play` (branch play-pf2). Build, don't test. No git.

## How to run what I built
- Build: `npx tsc --noEmit`, `bash tools/build.sh`.
- RTX look (scratchpad `withlock.sh` takes `_scratch_review/gamelock`, runs, moves it to `gamelock-done-<time>-pf3`):
  `env VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/pf2look.mjs --viewport 844x390 --input touch --out quality/pf3/look --script <probe> [--extra "&pf3=inward|seal"]`
  probes: `tools/probes/pf3-part0.mjs` (part 0), `pf3-inward.mjs` (pool, locks, power), `pf3-seal.mjs` (the duel).
- Test switches: `?pf3=inward` (after the loss, page read, gap crossed, standing on the way to the pool);
  `?pf3=seal` (same, Ghosts on, the pool's lines read, near the seal); `?pf3=ghosts` (Ghosts on from the start).
- Puzzle proof from the real engine: `node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/pf3-solve.mjs`.

## Done (all seen on the RTX 3060, 844x390, pictures in `quality/pf3/`)
- Part 0: lantern→star and the bud; gardener no longer tells; glyphs of light instead of signboards; bright letter
  blocks; failure marks (`kit/marks.ts`); no hint after the loss; stale lines dropped (play.ts generation counter +
  `guide.quiet` now also drops lines waiting to be read: guide.ts, one marked line); food carried and eaten, net
  catches, nonsense = confused creature; borrowed words as violet-rimmed beads with ticks (`kit/bead-look.ts`); the
  cost blinks before it is paid; ghost tap says it once Ghosts is had.
- Part 1-3: `kit/inward-ring.ts` (ring of beads, known words lower, ghosts over him, dim, pick; lock of light),
  `kit/inward-rules.ts`, `city/inward-place.ts` (the way after the gap, the pool, frog/lily/boat/heron/reed/fisher,
  touch = hear, ghosts are his real ngram's next words given the ribbon's last word; a lock takes a word only as the
  brightest ghost), data `worlds/first-words-inward.ts`. Lock 3 → Ghosts power (`ghostsOn`).
- Part 4: `kit/seal-duel.ts` + `city/seal-place.ts`: three exchanges, beats slowed while a heard line is still arriving,
  a lost exchange takes his latest met word (it orbits the seal), three lost = set back with the words lying on the
  way (walk over = back), won = seal sinks, the way on opens, then the old end line. Seal lines in data, silent.
- RTX run of the duel: lose E1 by waiting (it took "reed"), win E1 by hearing the door (stumbled), E2 by hearing
  the sleeper then saying "rest" after "will" (answered), E3 by hearing the door twice (turned). No page errors.
- Frame time in the inward view and in the duel: median 6.9 ms, p95 7.0-7.2 ms (High, RTX).

## Rough / next
- The props by the water are primitive shapes (cone fisher, ball frog): placeholder against the bar. Need models.
- Camera stays far: bead labels are small at 844x390. A nearer camera while the ring is open would help (hook wanted
  from the camera owner: a "lean in" while `inward.open`).
- Lock 1 is trivial and locks 2-3 can be brute-forced by touching everything; the seal duel has real tension.
- The old story's Mira morning lines ("Words are up, Zip!…", "Three for me!") fire at the pool in the test
  switches: not from this task (first-words-story.ts `morning`); story/SC1 owner to check.
- Step onto a shoved block: not confirmed by the probe (walkTo stops beside it); try by hand.
- Dim: the dome had been put on the late layer by `sortLate` and was not drawn from inside; now forced to layer 0 and
  tinted violet (#1a1046 at .62): a near-black veil barely showed (the finish seems to lift it). Seen: `quality/pf3/dbg-dim-a.png`.
