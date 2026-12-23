# TASK HN1: any hands, and the voice with them

Worker: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-HN1.md`; the wave's page: `docs/briefs/WAVE3-20261223.md`.
First part only. Nothing in the player's build changes until `src/main.ts` calls `src/hands.ts`.
Turns at `src/main.ts` (supervisor, 23 Dec evening): FT1, JG1, then HN1, then FG1, TQ1, SV1.
Moved to the front by the lock-in board (order line 15): hold-to-talk, and a keyboard on a phone.

## Done (23 Dec, evening)

- Written, type-checked in the copy with no error of their own: `src/kit/gamepad.ts`, `src/kit/hold-to-talk.ts`, `src/kit/pinch.ts`,
  `src/hands.ts`, `src/worlds/first-words-hands.ts`.
- Tools: `tools/hands-table.mjs`; `tools/probes/hn1-wire.py`, `hn1-build.sh`, `hn1-pad.mjs`, `hn1-phone.mjs`, `hn1-serve.mjs`,
  `hn1-play.cmd` (port 8074), `hn1-launch.mjs`.
- Scratch: `_scratch_review/hn1/` (the build copy `game-a`: its `node_modules` and `public` are junctions, never remove it recursively).

## Typing on a phone: what the code says (read 23 Dec; the run is `hn1-phone.mjs`)

1. His first line opens by a timer (`src/first-run.ts` 670, through `line.open` in `dream.ts` 492, `openLine(false)`). It focuses the hidden
   field, but no finger did it, so a phone may keep its keyboard down.
2. Every line a finger opens has `noKeys` (`dream.ts` 120 and 151): the field is not focused.
3. A field without the keys gets them back only from a real `keydown` (`say-line.ts`, `again`; `dream.ts` 151): a phone has none to send.

The mark is in the checkout since 23 Dec, 22:16 (SB3, QM2). Phone check 1 (21:53, today's line then) confirmed 2; a touch on the picture
also takes the keys from the first line.

## Jump and glide (JG1): the three conflicts, my side

- **Second finger on the picture.** The pinch starts only once the distance between two fingers has changed by its slack (10 px). A short
  second tap that does not travel is JG1's.
- **A still thumb.** Talking starts after .45 s without moving (`HAND_FEEL.thumbTalk`). A flick, or anything shorter, is JG1's.
- **Space and F.** Space jumps, F is his chest, by JG1's reader (`src/kit/leap-ask.ts`): a real F becomes a made Space. The pad's X sends that
  same made Space (`HAND_KEYS.chest`), which never jumps. `src/city/pieces-place.ts` is not changed.
- **One reader of the pad.** `window.__vlHands.held(b)`: seconds a button is held. JG1 passes it as `pad: { button: 3, held }`.

## For JB1: the join

- `python tools/probes/hn1-wire.py --check <src>` writes nothing. `python tools/probes/hn1-wire.py <copy>/src` writes all or none. After FT1 and JG1:
  JG1 looks for `stick=createJoystick(` at the start of its line, and mine changes that line. Files: `main.ts` (3), `city/play.ts` (1), `city/inward-place.ts` (1),
  `city/wall-ride-try.ts` (1), `kit/input-mode.ts` (4).
- If FT1 or JG1 rewrites the `stickSpeed=` line, only that one of mine loses its place: a pad then walks him in the two old steps, nothing breaks.

## Shots for the joined run

Address: the launcher's (`tools/probes/hn1-play.cmd`), with `&film=0`. 844x390 and 1920x1080, muted, RTX. A pretend pad as in `tools/probes/hn1-launch.mjs`
(`navigator.getGamepads` and `webkitSpeechRecognition` replaced before the page starts). Steps and stills:

1. Control is given, his line open (else tap button 2), wait for `__vlHands.state.lit`: **the lit word** round him. Does the gold light sit behind the word and read?
2. Tap button 15: **the light on the next word**.
3. Button 1 to shut the line, stick to (0, 1), hold button 5, the listener says "a red kite": **he runs, and the words stand on his line**, 1.1 s in.
4. Let go, 3.5 s: **the kite**.
5. Hold button 2 for .8 s (twice if a moment was caught first): **the wheel, opened by the pad**. He must not jump.
6. Tap button 3: **he is off the ground** (JG1's `__vlLeap.up`).
0. (The launcher's shot, moved here 24 Dec: no look ticket of its own.) Without `&film=0`: **the title, walked by the pad** (button 13 goes down a row), then button 0 on Start and
   on through the film to the court with the pad alone. At the end say which card drew it (it must be the RTX). Still not checked by anyone after this: that `hn1-play.cmd` itself
   opens Chrome and its server, which needs one double click.
7. Touch on, tap his chest: **the small keyboard's mark** beside his line (the look of it is SB3's).

## Next

1. Queued: `_scratch_review/hn1/chain2.log` ends in `CHAIN-END`: phone check 2 (`phone-mark/result.txt`), the pretend pad (`pad.log`). The launcher
   step is out of the chain (supervisor, 24 Dec): its shot is number 0 above.
   They run build `b-365fe1ba7143`, where the chest is F through two lines since dropped; what the pad does is the same. Do not rebuild for it.
2. Read the stills, make the sheet (`quality/hn1/`), bring `_scratch_review/hn1/report-1.txt` up to date.
