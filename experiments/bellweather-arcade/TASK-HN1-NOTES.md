# TASK HN1: any hands, and the voice with them

Worker: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-HN1.md`; the wave's page: `docs/briefs/WAVE3-20261223.md`.
Joined in the checkout by JB1 (commit b7da12c); `src/hands.ts` runs in the player's build.
Turns at `src/main.ts` (supervisor, 23 Dec evening): FT1, JG1, then HN1, then FG1, TQ1, SV1.
Moved to the front by the lock-in board (order line 15): hold-to-talk, and a keyboard on a phone.

## The signs (25 Dec) - newest

Marks of light in the world for what a hand can do. One family: `src/kit/hand-marks.ts` (drawing), `src/worlds/first-words-hand-signs.ts` (which mark for
which hand, when, sizes), `src/hand-signs.ts` (the moment, the place, what counts as done). Made and ticked by `src/hands.ts` alone; `main.ts` unchanged.
`signs=0` on the address turns them off. `window.__vlSigns.state` tells a probe what is shown and what is done.

- One at a time. Each waits a little (1.6 to 4 s; a leap .35 s), goes once the thing has been done, however it was found, and stays gone for this visit.
- Keys: W A S D, a mouse dragged, Enter, a mouse click on a word, Tab held with a voice, Space with a rise, Space held with wings.
  Finger: drag, tap, flick up, flick up and stay (walking keeps the painted thumb of `hud-world.ts`, the microphone keeps its own mark). Pad: L, R, X, A, RB, Y.
- The sign in the shut shell (JB1's F, `src/city/pieces-place.ts`) is now of the same family, held, and is there for a finger and a pad too.
- After Mira's last line: a hoop breathes on his chest (1.2 s), he looks to the player (3 s, again every 9.6 s), and the key's sign comes after 14 s
  He turns his body too when his back is to the player (`main.ts` gives `hands.game` his body for it).
- A hold that cannot listen says "No listening, then." (refused) or "No ears for that here." (none), as a tap on the mark does.
- None of them at the pool until it is solved (it has its own one mark; ST3's request through the supervisor, 25 Dec), and none beside the shell's sign.
- Found on the way: at 844x390 the word "star" stood right on the thumb stick in the morning's first picture, and a thumb set down to walk wrote it on his
  line instead of walking him. `src/city/play-guesses.ts`: a thumb set down on the stick walks; a short still tap there takes the word.
- Shared files: `src/city/pieces-place.ts` and `src/city/play-guesses.ts` were each written only after a check that the checkout file was the one the
  change was made from (`_scratch_review/hn1/tmp/land-pieces.py`, `land-guesses.py`).
- Seen on the RTX, 25 Dec: builds b-fd27973fef49 (all but the last changes) and b-748dfd68944c (finger, pool, waiting, refused hold), both sizes.
  The pad's jump sign (Y) was seen at both sizes, 18:15, with a pretend pad.
  Not seen: the glide sign for keys and pad (the probe did not get him onto the rail, last tried 18:15), the finger's glide sign since it was moved .2 m lower, the finger's
  jump sign drawn by a real thumb, and any of it on a real phone or with a real pad.
- Probe: `tools/probes/hn1-signs.mjs`. Stills: `quality/hn1/signs/`.

## For SB3

The pale ring (`chestRing`, `src/kit/piece-wheel.ts`) and my gold marks can show at once. Read in the code, 25 Dec; `wheel.glow(...)` in `src/city/pieces-place.ts`
takes the largest of five causes, and none of them asks whether a mark of mine is up:
- **Shut in the shell:** always both. `signK` lights the ring and shows my F (or finger, or X). My mark has its own hoop, so the `signK` part of the ring can go.
- **`gather.holdK` (a moment that can be held):** the ring can lie under my Enter, finger or X on his body, and under the waiting hoop after Mira's last line.
  Seen in the morning beside my Tab sign (`_scratch_review/hn1/signs-2/1920x1080-talk.jpg`): white ring on his body, Tab by the microphone.
- To ask: `window.__vlSigns.state.breath` (the waiting hoop, 0 to 1) and `.now` ('say' or 'send' for a mark on his body, else null).
- Heights: mine are at 1.1 m (hoop) and .85 m (marks, where a tap on him counts); the ring uses the wheel's own `c0`.

## Answers of 24 and 25 Dec

- **For SB3:** nothing more is asked of the say line; HN1-D3 can close. Only a real phone can show whether its keyboard comes up.
- **Leap and chest.** Pad: Y leaps, held it glides; X is his chest (tap: his line, hold: his words). Finger: a flick up on the open picture leaps, left there it
  glides; the walking thumb leaps by itself at an edge; a finger on his chest is the chest. The pad has room left; no button is drawn on the screen.
- **What listening sends out.** "While he listens, Chrome sends your voice to Google to turn it into words; this game keeps no sound." It belongs in his gold by
  the microphone mark on his open line, the first time a hand goes to talk. Not built (SB3's line, QM2's `startMic`). The microphone opens only by
  the player's own act: Tab or RB held, or the mark touched. A resting thumb opens nothing (`thumbTalk: false`) until Desmic decides.
- **`src/kit/input-mode.ts`.** A key counts as a real keyboard when it is trusted, has a `code`, is not "Unidentified", and was not pressed into a text field while
  a finger is in use. Tablet with a keyboard case: typing in a field stays "touch"; the first key outside one makes it "keys"; the next touch gives it back.
- **Review rows.** R1 to R5 and R7 mended; R6 mended by switching the resting thumb off.
- **Runs of 24 Dec** (Intel, build b-365fe1ba7143): phone check passed (the keyboard mark gives the line its keys within the touch). Pretend pad: 45 of 50. The five:
  words read .9 s into a hold (passes at the next look), .15 m walked after re-plugging (not explained), three at the pool, which the probe never reached (7.5 m off).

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
