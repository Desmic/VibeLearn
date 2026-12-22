# Task TS2 notes: the shell's leftovers

Model: Claude Opus 5.6 (claude-opus-5-6). 22 December 2026. Brief: `docs/briefs/task-TS2.md`. Defects: AV4-B11, AV4-B12, CR2-05.

- Build: `bash tools/probes/ts2-build.sh <label>` -> `_scratch_review/ts2/game-<label>` (its node_modules is a JUNCTION: never remove that folder). b0 = before.
- Probe: `VL_LOOK=1 node tools/probes/ts2-look.mjs <build>/out quality/ts2/<run> <size> places,wheel,thud,out`

## Before (b0, b-2101efa0618e; `quality/ts2/b0-844`, `b0-1920`; place 0 at the thin place, then every 45 degrees round)
- The lens, not only the light, was the fault: the shell pressed the lens to .8 to 1.7 m of him on the far side, and the camera's own search for room then turned the view AWAY
  from the thin place while the player dragged toward it (places 4, 5, 6: `NOT SEEN` in the log). At 1920 it could not be turned to at all from 1, 4, 5 and 6.
- B12 confirmed: with the bell just gathered the wheel opens on "flower" (s-24-wheel-bell, 1920), its name on his hair. The flower's picture held a passer-by's head.
- B11: the sign's words in the air are already off while he is shut in (`src/main.ts` tickSayings, TS1).

## Written
- `src/city/trap-place.ts`: the lens may stand `room` m past the shell while the view is toward the thin place (the near side is then not drawn); light running along the
  strands to it, the strands warmer near it; a dark line round it; its light on the paving (`warden-trap-light`); CR2-05 (a thud each time a thing is brought, not while it lies there).
- `src/city/pieces-place.ts`: the wheel opens turned to the newest piece; a piece's name moves above it when a face is under it.
- `src/kit/gather-pieces.ts`: the picture itself flies to his chest; it is taken from at most 2.2 m off.
- `src/worlds/first-words-pieces.ts`: `room`, `run`, `pool` (numbers only).
- t2 never watched; t3 (b-bc8b37ea9a13): room 1.4, softer pool, bell/flower pictures taken close, the wheel's newest by count. Runs: go.sh t3 places,wheel,thud then close,out (suffix o).
- t4 (b-b4b456e502d1): the flying picture drawn over the bells (renderOrder 190). Watched at 844: `t4-844` (all eight places, wheel, three rocks = three thuds in 15 s), `t4-1920g` (the bell's picture flying). Left to watch: 1920 places and wheel, the way out at both sizes.

## Seen on t4 (both sizes; sheets `quality/ts2/t4-844p.jpg`, `t4-1920p.jpg`, `t4-*w.jpg`, `t4-1920o.jpg`, `t4-844n.jpg`, `t4-1920n.jpg`)
- The way out, `ts1-naive.mjs`: out 55.1 s (844) and 73.2 s (1920) after being shut in (game run by a script, not a player; not a speed number).
- `ts2-look.mjs out` did NOT get out at either size: his "bell" was said three times and fell as letters. Those timelines have no `words borrowed`: the gardener had not spoken, because
  the page's words (bird, kite) had not been picked up before they were visited; "bell" is lent by the gardener's line. The probe now goes by the page first; that change has not been run.
- Still poor: 1 turned (both sizes), 4 turned at 844 (a drifting word at the lens), 7 turned at 1920 (the frame's vine in front). In t4-1920n the lens stood behind a pillar (still 10)
  and in a passer-by's hair (still 11), and beyond the shell when "bell" opened it (still 20).
- At 1920 the bell's picture was of the vine, not the bells (lens to the side, vine within 3.2 m). `close` 3.2 -> 1.3, build t5 (b-6646b36e5ace).
- CR2-05: three rocks, three thuds, both sizes (counted by `trap.thuds`; nobody has listened). The words were given back by the probe (`regain()`). The spoken line did not appear in t3's barks.

## Needed from others
- `src/main.ts` tickSayings: the sign's words in the air are off only while he is shut in; once the shell opens they can come back beside the same words on the bell frame (AV4-B11).
- `src/hud-world.ts`: passers-by's bubbles lie near or over the opening's top (t4-1920 p0, t4-844o 11 to 14): keep them off the thin place while the shell is closed.
- `src/city/play.ts`: the drifting words ("long", "bright") pass close to the lens, very large (t4 p4 turned, p7); they did before this task too.
- `src/kit/piece-wheel.ts`: a pane (not its name) can still cover a passer-by.
- `pieces-place.ts` turnToNewest repeats the band's footprints from `piece-wheel.ts`: change both together.

## The bell's picture, t5 to t8 (final build t8, b-a722519a1668; the working tree of 22 Dec 22:03, others' edits in it)
- t5 (close 1.3): the lens stood among the bells, the picture was the sign. t6 (`from` in front, 1.9 m): right place, aimed high, the bell stippled. t7 (aim 1.98, the lens-to-him clearing
  off during a capture): framed right, still stippled: the bells also thin out near ANY lens. t8 (`from` [.3, .55, 3.4], fov 19): a solid bell (`quality/ts2/bell8.jpg`).
- New: `from` in PIECE_PICTURES/PictureSource (where the lens stands, from the thing); `capture(on)` in gatherPieces: pieces-place points CANOPY_FOCUS/CANOPY_HEAD behind the lens for
  the capture and puts them back. It did not cure the stipple by itself; it is kept because a thing on the line to him would be cut out of its own picture.
- Places at 1920 on t6 and t8: the opening is in all sixteen views each time (`t8-1920p.jpg`; at the right edge in "1 turned").
- The way out on t7, the page first, then the gardener, then "bell" at the thin place: opened at the first "bell", both sizes (`quality/ts2/t7-1920`, `t7-844`).
- t8 at 844 (`quality/ts2/t8-844p.jpg`): the bell's picture is a bell; the opening is in fifteen of the sixteen views. "4 turned" misses it: the lens looked down at the paving there
  (it was poor in t4 too, good in t5). Place 4 is the weakest.
- Source = t8 for the four TS2 files, `npx tsc --noEmit` clean. No probe or browser of this task is left running. Not run: flow test, npm run check, kit tests, benchmarks.
- Open: place 4 turned at 844; the lens behind the arch's pillar or in a passer-by's hair at 1920 (t4-1920n stills 10, 11); the thud heard by ear; the thud and `out` not re-run on t8.
