Model: Claude Opus 5.6 (claude-opus-5-6)

# Task HT1 notes: the hand-over's stall and view, the bells, four left-over costs

Brief `docs/briefs/task-HT1.md`. 22 Dec 2026, on the PC. No git changes. Defects: AV4-F09, AV4-B08 (the bells' half), AV4-B09 (its sound).

## Setup
- `bash tools/probes/ht1-build.sh <label> [base label]` -> `_scratch_review/ht1/game-<label>` (node_modules a JUNCTION: never remove).
- Probe `tools/probes/ht1-hand.mjs` (hand-over: frames | trace | watch). It takes and gives back the lock itself, once a run.
- b0 = before (b-662a434bf81e).

## Measurements
- F09's stall, b0, what it is (Chrome trace, `quality/ht1/b0-trace-1920/chrome.json`, read with `_scratch_review/ht1/tr*.mjs`): the browser's own 2D painter
  (Skia Graphite on Dawn) builds a card program in the GPU process for each new kind of canvas stroke the first time it is shown (7 builds, 778 ms in all between
  1.6 and 2.6 s after control: say line and first painted line, glows of each size); the page waits for the card. Not layout, fonts, decode or our script.
  b0 1920 trace run: 354 + 320 + 222 ms; also 97, 90, 76 ms in the first .65 s (one WebGL program for the shrubs of Blossom Isle, and the page's own raster).
- b0 watch 844 (`quality/ht1/sheet-b0-844-hand.jpg`, `-make.jpg`): cut of 152 deg on control; cut of 127 deg to the making's shot at 5.76, a second cut at 7.34, and back in .12 s
  (74 deg in one frame) at 9.13.

## Done in the code (h3 = b-63a563752717)
- `src/hud-world.ts`: `warmLettering` draws every state of the say line and of a painted line ahead, while loading, into canvases never shown; `sayLook()`; `lensBack` call at the end of tick.
- `src/dream/dream.ts` (not in the brief's list, nobody else's): the line's look comes from `sayLook()`.
- `src/kit/lens-glide.ts` (new), used in `src/city/play.ts` (making: in, across, back) and `src/first-run.ts` (the film's last lens to the player's view); data `start.arrive`, `start.settled` in
  `src/worlds/first-words-run.ts`.
- `src/kit/swing.ts` `oncePerPass`, `apart`; `src/story.ts` the bells' line uses them.
- `src/facade.ts`: pockets kept per solid. `_scratch_review/ht1/facade-test.mjs` old against new: 0 differences in 120000 asks over 400 changes; 9.1 -> .67 ms a change (made-up solids).
- `src/kit/gather-pieces.ts`: the warming walks and compiles 2.5 ms a frame.
- Queue running (13:22): b0 watch 1920, frames x3 both sizes; h3 watch 844; b0 bells, prof, cost (`_scratch_review/ht1/q1.sh`).
- Seen on h3/h4 (844): the jump at control is gone, but the film's own crowd vanishes in full view as the film ends (the cut used to hide it). Mended from the play's side, `src/film` untouched:
  `src/kit/till-unseen.ts` (new) keeps who was in the last picture. h5 (b-af648393dfc3): they stood still and still blinked out at 2.6 s (the arc ends looking where they stand).
  h6 (b-28e74a6c1f51): each turns and walks off out of the coming view, gone once out of the picture. Seen on `quality/ht1/sheet-h6-844-hand.jpg`: no jump, nobody vanishes, his line at 2.9 s.
- Bells, b0, 844 (`quality/ht1/b0`): 23 strikes in 22 s of pushing, least gap 1 ms; four passes 5 strikes each, least gap 1, 24, 1, 46 ms (AV4 counted 51 from its spot).
- After numbers so far, worst frame in the 5 s: h3/h4/h5/h6 844 76/56/63/63 ms, h4 1920 56 ms (b0: 306-389). Two frames stay: .09 s (one card program of the page's painter, 39 ms, as the
  play's own things come up) and 2.93 s (his line opens: script 32-39 ms). The others over 33 ms are ordinary frames: script alone is 22-32 ms a frame here.
- Running (14:31): `q2.sh h6` (bells, prof, cost), then watch 1920, frames x3 at both sizes on h6.
- Bells h6, 844: 3 strikes in 22 s, least gap 221 ms, all in the first .8 s, then silence; four passes 5 strikes each, least gap 218-224 ms.
- Word cost, ms over usual, worst of 48 frames, bridge kite lantern garden dolphin moon (single runs; quiet windows alone reach 11):
  844 b0 12 9 12 11 7 10 | 9 6 15 4 10 4 | 7 5 12 6 11 4;  h6 21 8 13 7 4 4 | 15 9 9 6 5 4 | 13 5 4 5 4 5
  1920 b0 10 11 9 4 6 13 | 16 9 6 49 4 4 | 11 9 8 4 15 5;  h6 10 7 6 3 6 6 | 13 4 7 7 7 4 | 10 5 10 7 3 7
  BRIDGE (the first word) is not better: its own shot makes every frame of it dearer (SW3's, kept).
- `tools/probes/ht1-fn.mjs` (new): longest stretch of a named function in the running game. b0 844: prewarm 47 stretches, 60 ms loading, 35 ms in play; sealPockets 6 / 4.4 / 3.2.

## Final (22 Dec, 15:30). Code = h6 (b-28e74a6c1f51: b0's source plus only this task's files); t1 (b-77677908f4a7) = the real working tree at 15:00
- Mended: AV4-F09 the stall and the cut at hand-over (its 33 ms aim NOT met), AV4-B08 bells. AV4-B09: the making's shot goes in, across and out as moves.
- 5 s after control, three runs each, no stills. Worst frame / frames over 33 ms:
  844: b0 313 292 306 / 15 26 23; h6 56 56 49 / 9 20 4.   1920: b0 326 340 389 / 10 15 7; h6 70 69 70 / 28 27 42.
- 1920 has MORE frames a little over 33: script 28-33 ms a frame in the first 2 s (b0 24-27) while the crowd walks off; the refresh steps make that 35. An ordinary frame there is 21-28 ms.
- t1, 844, three runs: 78, 64, 76 over 33 (worst 90 69 69), h6 straight after in the same window: 12. t1 is slower during the film too (script +4-6 ms). It differs from h6 only in
  inward-place, seal-place, inward-ring, first-words-inward (PS1) and film/cast, main (FZ1). Which one: not looked for.
- Functions, 844, longest stretch: prewarm in play 35 ms -> 4.4 at most (one 86 ms stretch of tickWarm at 5.3 s, while loading: b0 60); sealPockets in play 4.4 -> 4.6 worst, all asks 23 -> 14.5 ms.
- First dropped word: not better (see above).
- Weak: the arc passes a pole (1.2 s) and at 844 the arch's post close by the lens (1.9 s; h3-h5); a walker or the child near the lens is drawn see-through by the game's own near fade.
- Not seen: the shell's ripple at a bell (`trap.hear` is called in the same callback as the strike, unchanged); not heard: anything (all runs muted). Skipped film, a player who walks during the arc: not run.
