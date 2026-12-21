# GL1 · 21 December 2026 · the glitches Astra found and left

Brief: `docs/briefs/task-GL1.md`. Builds in `_scratch_review/gl1/game-<label>` (tools/probes/gl1-build.sh), runs under the
shared lock (tools/probes/gl1-run.sh, a list file of probe lines). Evidence in `quality/gl1/`.

## Done

- Item 1 mended (src/city/play.ts `lose()` + `settleSpot()`): reproduced on b0 (quality/gl1/b0-844-drain/drain-39_5.png,
  "letters-a cl" at scale 1, 2.4 m from the lens, covering the left half of the frame); after on b1 at 844 and 1920
  (quality/gl1/b1-*-drain/): the white letters sit small (scale .32) on the paving to his side, the give shot is clear.
- Item 2 reproduced on b1 (quality/gl1/b1-844-hips2/jump-1111.png: the tree sitter stands for one step, hips .747 ->
  1.059 -> .762; also step 231 .745 -> .953 -> .755, and the stall person at step 130); code changed
  (src/people/body-motion.ts, over-clip stop keeps the frame's pose).
- Item 3 reproduced on b1 (quality/gl1/b1-844-pair/: feet .20-.57 m from the channel's middle line, the water reaches .475);
  child and woman moved .44 m (first-words-court-acting.ts).
- Item 4 code changed (src/city/play.ts dropLetters, frameMaking letters branch, clearLens).
- Item 5: pause card words (index.html "Continue", "Back to safe ground"; main.ts pause() no longer adds the old game's
  "Stray sparks" line); guide.ts speakAt: every townsperson's passing line at one level (.2, the testing-tower line's), the
  named cast (Mira, Zip, Warden, Elder) unchanged. The seal's dark triangle (water) left: the water is not this task.
- b2 = all of the above (b-f3c67d1a8911).

- Item 4 measured: b1 844 reads EGDIRB / ETIK / backwards (quality/gl1/b1-844-blocks/bridge-1_2.png, last block at Zip's
  feet, pink stroke across); b2 844 and 1920 read BRIDGE in the making shot (b2-*-blocks/bridge-0_6.png), no block within
  .5 m of Zip, all on walkable ground, no glyph near the lens. Left: in the play camera after the shot, a word dropped
  earlier is seen from the side once Zip has turned (1920 bridge-2.png), and LANTERN runs off the right edge at 1920
  (lantern-3.png); Mira's pink stroke still shows at the shot's left edge, no longer across the blocks.

- Item 2 after (b2, same 60 s forced plan): spikes 0 at 844 and at 1920 (b1: 3 — the tree sitter twice, the stall person
  once); the remaining "jumps" are walkers updated at low rate off screen, none seated.
- Item 3 after (b2): child's feet .64-.89 m, woman's .73-1.01 m from the channel's middle line (water .475, curb to .635);
  quality/gl1/b2-*-pair/: both on the paving at the curb.
- Item 5 pause card after (b2-*-pause/pause.png): Continue, Return to title, Recenter camera, Back to safe ground; no stray
  sparks line; the card fits at 844x390.

## Next

- Done. Drain regression on b2 at 844 (quality/gl1/b2-844-drain/): "a cl" white at scale .32 on the paving at the settle
  spot from 32 s on, never near the lens. tsc clean. Reported to the coordinator.
- Not reached: the seal's dark triangle at 1920 (not reproduced; looks like the water); the play camera after the making
  shot (long word off the edge at 1920). Never heard: any sound (runs muted; passer level is by code, not by ear).

## Findings

- Item 1, from source: `first-run.ts` `doStep('stop')` keeps the half-typed text and closes the line; `doStep('drain')`
  reopens the line with it and calls `play.lose()`. `city/play.ts` `lose()` turns an open line into a white letter
  creature at full size (scale 1), 1.4 m ahead and 1.5 m to the side of Zip once the play is `settled`; everything else
  was settled to <= .32 scale 5.2 m out to his sides. That creature is the huge "a c" in front of the lens.
- Item 2, from source and three's AnimationMixer: body-motion.ts ends an over-clip (TalkHands over ChairSit) with
  `ov.a.stop()` inside `pre()`, after the clips were sampled. Stopping the over-mixer's only action deactivates its bindings,
  and three's `_deactivateAction` calls `restoreOriginalState()`: every bone it bound is written back as it was when the
  over-clip began. AV3's take: nextIs at frame 234 started ChairSit+TalkHands while StandToSitM was still high (hips .94);
  nextIs at 306 drew the other ChairSit piece (no over), the over eased off for .6 s and stopped at 342: the body stood
  for that one frame (hips .959 = the pose at 234). Then the next frame's sampling put it back.
- Item 4: kit/letter-blocks lays letters first to last along `dir`; play.ts passed side = (fz, -fx) = the looking camera's
  LEFT, so BRIDGE read EGDIRB. The "long" glow and the pink stroke are one sign source (PLAY_SOURCES, carrier 'ribbon':
  a 2.6 m pink streamer, plus its word glyph and drifting copies) standing between the letters' shot camera and Zip.
- Item 3: COURT_GARDEN.stream path segment (2.7,5.55)-(1.1,4.25), water half-width .475, curb to .635. The child at
  (2.2,4.68) stands .36 m from the middle line (in the water); the woman at (1.85,4.25) .47 m (at the water's edge).
