# Task PL4: the play and the run made one, from the first word to the lab's two lines

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md`, `docs/FIRST-LEVEL-BUILD.md`, `docs/THE-WHOLE-GAME.md` sections 2.3 to 2.7 and the first rows of
the tables in 3 and 4, then in full `experiments/bellweather-arcade/TASK-SC2-NOTES.md` and `TASK-PF3-NOTES.md`.

## Why

Desmic reviews "only once we have a full experience in form of first level that is the floating city". SC2 made one
run from the first word through the Warden's scene, and then straight to the Gate. PF3 built the first look inward
(the pool with three locks, the power Ghosts) and the seal's duel, but they are reached only by test switches, and
its own report says the pool's locks are weak ("can be beaten by touching everything until the right ghost glows.
It is not yet 'predict, don't pick'"), its props are primitive shapes and its bead labels are too small at 844x390.
Both are now merged in the main copy; you own both sides.

## What to build, in order; finish and watch each part before the next

1. **The order of the run.** After the Warden's scene: the letters and Mira's page, the words back by meeting, the
   three open problems (all built). Then, not the Gate: the way leads on to the pool (the first look inward, three
   locks, Ghosts), then to the seal (the duel), and when the seal opens, to the Gate ("What are you after?" / "I'll
   let you know.") and the lab's two lines. Put the pool and the seal where the walk between them makes sense on the
   city level, with the way marked by Mira's pages (no lanterns, no signboards, no goal text). Nothing of the old
   game shows anywhere on this run: the Blossom isle at the Gate still has old signboards and lanterns (SC2), and old
   morning lines of Mira's fire at the pool (PF3); both are yours to clear on this run.
2. **White is matte.** After the loss, the things the play turned white glow and bloom into bright blobs across the
   court (SC2 saw it). White means emptied: pale, matte, no glow.
3. **The pool: predict, don't pick.** Keep PF3's rule (a lock takes its word only when that word is his brightest
   ghost, and the ghosts are his real next-word model's). Make it a puzzle of foresight: each speaker's words hang
   faintly over them before they are heard, so the player can see what a line would add; hearing is not free (the
   ribbon holds only so many beads and the oldest fall off, so hearing everything pushes out what was needed); and
   at least one lock needs two lines in the right order while a tempting line makes the wrong word brightest. A
   player who touches everything should fail and see why; one who reads the ghosts should solve each in two or
   three moves. The numbers stay real: never fake a count to make a lock work; choose the speakers' lines instead.
4. **Readable.** While the ring is open the camera leans in so the beads, the known-words ring and the ghosts can be
   read at 844x390 (the hook in `src/main.ts` is yours for this); ghost brightness must be tellable apart at a
   glance (size as well as light).
5. **Made things, not primitives.** The pool's speakers (frog, lily, boat, heron, reed, fisher) and the seal's (the
   door, the sleeper) use the play's own painted things and creatures where they exist, or models already in
   `public/` (look there and in `src/kit/thing-world.ts` first). The seal is the Warden's thing: pale, quiet, a disc
   like the discs of his ring, with colour thinner around it. No cone people, no ball frogs.
6. **Watched, start to end.** Drive one natural run by probe from the first word to the lab's two lines (no test
   switch past the start), record it at true speed, and watch it: where it stalls, where the way is unclear, where a
   line arrives late. Also watch the two paths PF3 left unwatched: three lost exchanges at the seal (set back, the
   taken words lying on the way to walk over and get back) and stepping onto a shoved letter block.

## Rules

- Yours: `src/city/**`, `src/first-run.ts`, `src/dream/**`, `src/worlds/first-words-run.ts`, `first-words-play.ts`,
  `first-words-inward.ts`, the play's kit files (`src/kit/inward-*.ts`, `seal-duel.ts`, `letter-*.ts`, `marks.ts`,
  `bead-look.ts`, `loose-letters.ts`, `thing-world.ts`, `word-kind.ts`, `say-line.ts`), the camera lean-in in
  `src/main.ts`, the lines of `src/story.ts` and `src/guide.ts` this needs, your probes and notes.
- Not yours: `src/warden-figure.ts`, `public/characters/**`, `authoring/**` (another worker is putting the Warden's
  new model in), `src/zip/**`.
- The story's inner side is never a mechanic, meter, reward, unlock or goal. The play's look is beads, ribbon,
  ghosts and fine bright lines; none of that appears in the Warden's scene.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch on the
  RTX at 844x390 landscape, muted, one window. The game window is shared:
  `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it exists; never move a lock you
  did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-pl4` when your browser is closed.
- No git changes. No voice generation. No subagents. No downloads. Never delete files on this PC. Keep line endings.
- Pictures to `quality/pl4/`, the recording to `quality/pl4/video/`, notes in `TASK-PL4-NOTES.md`.

## Report

At most 30 lines: what runs from start to end and how long it takes, what you saw, whether the pool can still be
beaten by touching everything, where it falls short, frame time read once at the pool, what is next.
