# PS1 notes: the pool and the seal read as part of the world

Model: Claude Opus 5.6 (claude-opus-5-6). 22 December 2026. Brief: docs/briefs/task-PS1.md.
Defects: AV4-N05, S01, S04, S03, N06, N04.

- Build: `bash tools/probes/ps1-build.sh <label>` -> _scratch_review/ps1/game-<label>. b0 = before (working tree of 22 Dec 13:02).
- Probe: `node tools/probes/ps1-look.mjs <label> <size>` (the Warden's scene, then set at the pool; pool and seal played; stills in quality/ps1/<label>-<w>/).

## Before (b0, 844x390: quality/ps1/b0-844-pool.jpg, b0-844-seal.jpg; the reviewer's rows as seen here)
- N05: eight badges on a flat ring at his chest lie across his body from the second line on (stills 08-32); walking close to the lens
  the words fill the frame (still 13: "the", "frog" a quarter of the frame). The large yellow ring near the lens is a LOCK (21, 22), not
  the hoop. Heard pearls draw as hollow lilac circles. Six source lines hang at once, tiny and far, two giant when near (16, "lily holds").
- N04: the scene drops to dusk in .6 s as the ring opens (03 to 04). The lock's additive halo in front of the pale seal is the bright orb (26-28).
- N06: the blue bird on legs (heron) and the fisher's rod cross the lens (22, 23, 34, 35).
- S01: the seal's words are dark badges over the disc's top; the pool's last words stay on his ring through "meet"; ghosts "here" stay through "between" (59-64).
- S03: a free-standing door between the lens and him (46-51, 65-76); "the" stays offered after "open" (75-77).
- S04: "Then go" still up as the wide returns (78); the door alone on the paving; the near shot in this run looks at the water wall, the bench behind him.

## Done (builds b1 to b3)
- `kit/inward-ring.ts` rewritten: the ring stands upright round him, facing the eye, radius at least 1.08 m and at most .34 of the view's height; the ribbon runs from
  the newest word (right, chest height) up over his head; pearls lit from inside / from outside; ghosts run on from the newest word by threads as thick as they are
  likely; letters are the wheel's (`lettersOfLight`), sizes in view heights. Known words are lights at the ring's foot, no text. The dim .62 in .6 s -> .26 over 2.4 s.
  Locks: at most .105 of the view's height, faded within 3.4 m of the lens, halo .35 -> .1.
- `city/inward-place.ts`: source lines in the same letters, two rows, at most three, never over the ring, a lock or the frame's edge, a thread down to the thing;
  the bird and the rod tagged to fade (`userData.fade`); `settle()`, `region()`; the door is now a keeper's lodge (`lodge()`).
- `city/seal-place.ts`: the seal's next word comes up in ink on the disc's face, darkening with its beat; the ending word held there; each exchange settles the ring.
- `worlds/first-words-inward.ts`: the door moved beside the seal (b3: [-2, -47.3]; b4 on: [-1.3, -46.6]). `worlds/first-words-run.ts`: `lean` values, new `opened`. `first-run.ts`: the opening wide, `quietAll` before the first word's shot.
- The rules (kit/inward-rules.ts, kit/seal-duel.ts), the lines and the locks are untouched.

## b3: a fault of my own, found and mended in b4
- With the door at [-2, -47.3] it stood 4.1 m from where he speaks to it (a tap reaches 3.2 m): the first exchange could not be won in either full run, 14 tries each
  (quality/ps1/b3-844, b3-1920). The lens at his side also looked past the door, so its line was never in the picture.
- b4: door at [-1.3, -46.6] (within reach of the old stand), and `F.lean.seal` (first-words-run.ts, first-run.ts `lean`): at the seal the lens stands straight behind him down
  the way; door, disc and sleeper are in one picture. All three exchanges won first time with the same moves (quality/ps1/b4-844-seal, sheets b4-seal.jpg, b4-seal-end.jpg).
- b5: before his ring opens only the nearest source line hangs (was up to three, behind his own bubble).
- `tools/probes/ps1-place.mjs`: stills and lens positions from the three stands at the seal.

## Seen on b5 (the whole piece, 844x390 and 1920x1080, High, RTX; sheets quality/ps1/b5-844-a.jpg, b5-844-b.jpg, b5-1920-all.jpg, b5-1920-close.png; losing one exchange: b5-844-lose.jpg)
- Pool solved and all three exchanges won first time with the same moves at both sizes; the seal opened; the opening wide and the first word aloud came. `tsc` clean.
- Defects mended: AV4-N05, S01, S03, S04, N04. AV4-N06 mended in part (the bird still passes large at the frame's edge for a moment while walking by).
- Left: his bubble sits over ring words or a source line at times (pool stills 13-16, 24-28). `src/hud-world.ts` (HT1's file) needs one line in `avoid()` to keep off
  `play.inward.region()`, which inward-place.ts now gives.
- The first word aloud's near shot shows him, not the made thing; the thing is seen whole in the wide after it.

## Second round (22 Dec, after commit a04530b): DONE, build c5 watched
The three asks: 1 speech over the pool's writing; 2 the door's reach; 3 the bird. All three are built and watched (results below).
- Why the one line in avoid() failed: `ring.taken` never held the source lines, so `region()` did not either; and the hanging lines did not know where speech stood.
- `src/hud-world.ts` avoid() (marked): tells the place where speech stands (`play.inward.speaking(boxes)`) and keeps speech off `play.inward.region()`.
- `src/city/inward-place.ts`: by the pool the hanging lines go away while anyone speaks (one thing to read at a time); at the seal they keep clear of speech instead. At most 2 lines (was 3).
  `region()` = ring words, words on offer, the arc over his head (pool), locks, hanging lines (seal). `tickLocks()`: a lock over a ring word or another lock floats up until clear.
  A source's own `reach` counts for tap (least 3.2 m) and key (least 2.6 m); a tap on the hanging line counts as a tap on its thing; `reachOf(id)`; test hook `laid()`.
- `src/kit/inward-ring.ts`: `words`, `arc`; a lock's `radius`.
- `src/worlds/first-words-inward.ts`: door reach 4.2 (it was 2.6, and the tap ignored it); the bird stands in the pool's edge at [3.95, -33.05] (was [5.0, -34.2], in the middle of the walk).
- Reach by the numbers (geometry, not yet timed in the game): the exchange begins at (2.5, -41.4), 6.4 m from the door; before he had to walk 3.2 m to tap and 3.8 m for the key, now 2.2 m for either.
  The seal's four words are 4 beats of 4.2 s, 16.8 s.
- `tools/probes/lib/player.mjs` `touchWord`: uses the game's own reach (my one edit; the lock block is the supervisor's). `tools/probes/ps1-look.mjs`: stands at (.9, -44.4) for the door,
  counts which writing lies over which four times a second (`OVER`, from `laid()`), and says in its header that `--pool` cannot walk.
- `npx tsc --noEmit` clean at the pause. No half-made edit.

RESULTS (22 Dec, all look runs, High, RTX, muted; model Opus 5.6). Builds in `_scratch_review/ps1/game-c1..c5`, stills in `quality/ps1/c5-844-run1..3`, `c5-1920`.
- c2: the bird's new model stood about 3 m across; now scaled by its longest side. c3: the wanted lock was hidden at the key moment; mended in c4. c5: wanted lock and its word larger for the phone size.
- AV4-S01 (door's reach): c5 won all three exchanges first time, three runs in a row at 844x390 and one at 1920x1080. Door touched from 2.3 to 3.5 m (reach 4.2).
  Exchange start to touch: 5.2 to 5.6 s at 844 and 7.1 s at 1920 in the first exchange (includes the probe's wait for the seal's first word), 1.2 to 2.4 s in the third, against 16.8 s.
- AV4-N05 (writing over writing): overlaps over 3x3 px, four looks a second: 3 of 430, 3 of 425, 4 of 423 looks at 844; 1 of 351 at 1920. Not zero. All passing; no source line was in any of them.
  The count leaves out ring word against ring word: those slide across each other for a moment when a line arrives.
- AV4-N06 (bird): does not cross him in close-up in any c5 still at 844; still passes the left edge of the picture (1920 stills 15, 22; 844 run3 still 36). Better, not gone.
WEAK: the wanted lock is out of sight in 26/129, 18/126, 23/123 looks at 844 and 17/110 at 1920 (c4, smaller locks: 9/127), mostly while a spoken line stands at the top.
  A bubble kept off the writing can stand far from its speaker (1920 still 12: the reeds' line in the top left corner).
NOT SEEN: real finger taps on sources and words (the probe calls the game's functions when within reach), the tap on a hanging line, the E key, losing three times, Medium/Low, a phone, sound, frame rate.
Also for the record: until 17:52 on 22 Dec thirteen stuck installer processes took about half this PC's processor (since 16 Dec): absolute frame and load times from before then are pessimistic. I have reported none.
