# Task TS1 notes: the shell answers him

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-TS1.md`. Scratch: `_scratch_review/ts1/` (`build.sh <label>` builds
a copy `game-<label>` whose node_modules is a JUNCTION: never remove that folder).

## Found by reading (22 Dec, 09:00)
- B08's repeating line: `src/painted-life.ts` greeters: `g.cool = 22`, and once a passer's lines run out the last is said again for ever.
- B08's alarm: every made bell strikes every 2.2 s (`play.ts` tick, `pieces-place.ts` ring mover), each on its own clock.
- The shell's solid ring stood 0.65 m inside the drawn shell plus his radius: he stopped about 1.2 m short of the wall he sees.
- B04: the picture asked for the thing within 17 degrees of the camera's middle; the camera stands to his side, so facing it is not enough.

## Builds
- b0: the tree before TS1 (with DX1's recorder).
- t1, t2: first version of items 1 to 6 (t2 adds the dark way as smoke in depth, and no floating sign text while shut in).

## Code written (seen or not: see "Seen")
- `src/city/trap-place.ts`: shader (web drawn aside from a door-shaped opening; bow, ripple and ring), `push()` (called from `src/main.ts` move, in
  place of the bump ring), `hear()` (a bell's ring goes out to the shell), solid ring now just outside the drawn shell. Numbers: `PIECE_TRAP`.
- `src/city/play.ts`: `shutIn` (no line twice in 120 s; nothing beyond the shell is solved), `strikeShut` (bells take turns, not over a voice),
  `strikeOpen` (a bell left by the dark is heard there once the shell is gone), the dark's shader.
- `src/kit/gather-pieces.ts`: looked at = near the middle of the view, or in view and faced; a glint answers. `src/city/pieces-place.ts`: `facing`, `holdBell`.
- `src/painted-life.ts`: a passer's last line, once said, waits 150 s. `src/held.ts`: where the shell's wall stands now.
- Probes: `tools/probes/ts1-shell.mjs` (each item), `tools/probes/ts1-naive.mjs` (a player who knows nothing).
- t3 (b-6d7afd5a88ce), t4 (b-2b5083c32fb2), t5 (b-1a2cce59145e), t6 (b-bc32c0d4e0b1).

## Seen (Chrome on the RTX, High, muted), and what it changed
- The dark way's flat aubergine wall and the pale arch in it were painted by `src/city/court-paint.ts restyleVeil`, over the play's own shader. The
  play's smoke is now left alone (`userData.smoke`).
- Any bell counts for the shell, the hanging ones too (`src/story.ts` onRing calls `trap.hear`; one ring in 1.6 s, its low note once in 8 s).
- A passer's bubble hung up to 20 s under Zip's lines: at most 4 s now (`src/painted-life.ts` bubbleHeld).
- The glint sat inside the middle bell and was hidden: now on the near side of the thing.
- Sheets in `quality/ts1/`: a3-844-push, a3-844-rest, a4-1920-push, a4-1920-rest, n3-844, n4-1920 (the whole way out).

## Sound needed (no sound file touched; stand-ins from what exists)
- the wall under his hands: a low held tone, 1.5 s, that tightens (now `sfx.hum` + `sfx.swell`), and its let-go (now `sfx.creak`)
- the thin place giving: soft, higher, airy (now two `ghostHum`), and its answer to a bell (now one `ghostHum`, 392 Hz)
- t7 (b-b0123a7d257e): a passer's bubble that had been up 1.5 s does not write itself out again after a higher voice. t8 (b-cbe2b256cf6b, last):
  the dark stays dark when the lens stands inside it.

## Measured (before = b0, after = t6; Chrome on the RTX)
- Card, 1920x1080, one extra shell / one extra dark in the real frame (120 copies against 60, `ts1-shell.mjs ... alone`): shell at the arch
  0.164 -> 0.199 ms, at the thin place 0.128 -> 0.253 ms; dark 0.046 -> 0.012 and 0.005 -> 0.008 ms.
- Main thread, 844x390 (b0 against t4): 20.5 to 21.1 -> 19.9 to 20.0 ms a frame (both hold other workers' changes: no rise, not a gain of mine).
- A script that plays a player who does not know: out in 53.5 s and 54.3 s (844), 69.1 s (1920). It was written by one who knows.

## Next / open
- 1920x1080 was last watched on t4: the glint, the bubble rule and the dark round the lens (t5 to t8) were seen at 844x390 only.
- True-speed motion and all sound: not judged. The thin place from the far side is out of the picture when the lens is pressed down by the wall.
