# Task HN1: any hands, and the voice with them

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-HN1-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade`. Several of these files are being edited today: find things by name; line numbers are from
this afternoon.

## Why

Desmic, 21 December, by voice (`docs/DECISIONS-20261210.md`, "Voice alongside the controls"): "the people who can use their
microphone in private, I think it could be a nice addition that they can play the whole game using their controllers,
keyboard, or mouse, along with their voice. It would make a lot of sense. It will also amplify the emotion and play and
fun." He names controllers first, and the bar for feel is Zelda. The gaps this answers, read in the code and not watched
(`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`, search the words in quotes):

- "no gamepad support at all": nothing in `src` reads a pad (found three times).
- "Voice works one tapped phrase at a time": open the line, tap a small mark, talk, then send by hand.
- "Typing is switched off" on a phone once the first line has closed.
- "clicking his chest with the mouse opens a line that cannot be typed into" (ledger row BP1-D1). Partly mended in code since: SB3's
  `again` in `say-line.ts` gives the line the keys at the first letter typed. Nobody has seen it run.
- "the walking keys type letters": his line opens by itself about a second after control is given, and W writes a "w".
- "The camera cannot be turned or moved nearer from the keyboard, and a phone has no pinch".

## What the player gets, most felt first

1. **A pad that plays it.** She picks up a controller and he walks as far as she leans the stick; the other stick looks
   round, as smoothly as a top game. She touches a speaker, catches a moment, opens the wheel, turns it, sets pieces in his row and
   makes them, says a word at the pool, skips the film, pauses, walks the menus. She never reaches for the mouse.
2. **Talking while moving.** She holds a button, says "a red kite" as he runs, lets go, and it is said. The same with a key held,
   and with a thumb on a phone while the other thumb walks. Where that thumb rests is yours to propose: a held chest already opens the wheel, and
   the microphone's mark shows only on an open line, where a tap starts it.
3. **Keys that do what they look like.** W walks him in the first second. A click on him lets her type.
4. **The view in her hands.** Keys turn it and bring it nearer; two fingers on a phone come closer to a face or a made thing.
5. **A keyboard on a phone, for whoever wants it.** A small mark beside the microphone's; nobody else ever sees the keyboard.
6. **Words from a pad, without a voice.** An open design question: propose, do not settle it. Three starting points: the wheel
   and the words standing round him, reached by the stick; letters of light round his chest ring, where his own next-word
   guesses make the likely ones easy to reach; the console's or system's own keyboard. Say which you would play with and why.

## What exists to build on

- **Walking and looking: `src/main.ts`.** `move()` (888) reads `keys`, then `stick.vector` (x right, y forward, -1 to 1; a
  gentle push walks, past .55 is full speed). The stick is `src/kit/joystick.ts`. Looking is the drag near 1428: `yaw` and
  `pitch`, times `lookK` and `lookY` (114, the look speed and invert settings), and it sets `lastDragT`, which keeps the camera from
  turning by itself just after. A pad's look wants all of that. The player's own `zoom` is only in the `wheel` listener beside it. The key
  listener (1425) holds Escape, WASD, the arrows, Shift and E (`guide.actNow()`).
- **Two times the game's own loop does not run:** paused (`pause()` at 1416 cancels it), and on the title, which `src/title-first.ts` puts up from
  the first line of `main.ts`, before the city is built. A pad read only from the game's tick is dead on both, so give the reading a loop of its own
  and start it early. `pause()` and a window that loses focus also let every key go; the pad wants the same.
- **His line: `src/kit/say-line.ts` and `src/dream/dream.ts`.** `listen()` (at the foot of the first) is exported: one phrase,
  `continuous = false`, returns a stop function, and `heard(text, final)` gives words as they come. `startMic` (`dream.ts`, 158) puts them in the
  line and stops there. `window.__vlDream` has `open(touch)`, `send(text)`, `line` and `canSay`. Send through that `send`,
  which holds the guard on what may be said, and let heard words pass through the open line: MI1's morning clock reads the
  line (`line()` in `src/city/mira-welcome.ts`) to know that the player has acted. `canOpen()` refuses while he rides, so talking on a ride needs its own look.
  In `say-line.ts` the arrows already give the keys back to the game (SB3). One phrase ends at the first pause in the talking, so a button still held
  has to start listening again, or ask SB3 for a `continuous` option in `listen()`.
- **The wheel: `src/city/pieces-place.ts`.** Holding Space or his chest catches a moment or opens it. `wheel` (`src/kit/piece-wheel.ts`)
  has `open`, `turn`, `front`, `add`, `removeAt`, `row`; the place's own `hold`, `pick(id)`, `make` and `close` are on
  `window.__vlPlay.pieces` (written as test hooks; good enough for your copy). JN1 is asked to give add, take out, turn and make plain names for you.
- **Words round him:** only a tap reaches them (`onDown` in `src/city/play.ts`); `__vlPlay.fan` lists them and `tapFan(key)` taps one.
- **The pool and the seal: `src/city/inward-place.ts`.** E touches the nearest speaker, 1 to 4 say a guess; `touch(id)` and `sayGhost(word)`.
- **Menus** are walked by arrow keys already (`src/title.ts`, `src/kit/menu-tabs.ts`). No listener in `src` asks for `isTrusted`,
  so a pad can send the arrow keys itself. A sent Enter does not press a button and a sent arrow does not move a slider: use `click()`,
  or set the value and send `input`. The film and the lab swallow input in `holdInput` (`src/opening-film.ts`) and `hold`
  (`src/lab-scene.ts`); a key skips the film after `FILM.skipAfter`.
- **`src/kit/input-mode.ts`** says 'touch' or 'desktop' by the last input. `guide.ts`, `hud-world.ts` and `kit/lane-flight.ts` read it, so a
  pad is safer as something added beside those two values. A sent key also turns it to 'desktop'.
- **Keys already taken:** WASD, arrows, Shift, E, Space, Enter, Escape, 1 to 4 at the pool, Q and R on the open wheel, F8 (a test).

## What starts now, and what waits

**Now**, in files nobody else holds:

1. **The table.** A script, `tools/hands-table.mjs`, prints every action of the first level, from the title's first row to the pause card on the way to the
   Gate, against touch, keys, mouse and pad, with the file and line that answers each and the gaps left empty. One way: a list of actions, each with
   the exact piece of source that handles it; the script finds its line, and says loudly when it is gone. Include the ride on the wall.
2. **The pad, a kit file.** `src/kit/gamepad.ts`: sticks with a round dead zone and a good curve, press, hold and
   release, pads that come and go, a pad let go when the window loses focus. No game content.
3. **Hold to talk, a kit file.** `src/kit/hold-to-talk.ts` over `listen()`: press, words as they come, release and the last of them; a
   refusal or a browser that cannot listen answered quietly. The two-finger pinch can be a small kit file too.
4. **The join.** `src/hands.ts`, one entry function (`buildHands`), and which button does what as data in `src/worlds/first-words-hands.ts`.
   A first layout to argue with: left stick walks, right looks, one face button touches or adds, one takes back, one held is his chest, a shoulder held
   talks. Change it for whatever feels right.
5. **See it at work in your own copy.** A `hn1-wire.py` puts the few lines into the copy's `src/main.ts` and wherever else they are needed
   (pattern: `tools/probes/mi1-wire.py` and `mi1-build.sh`). On the Intel lane give the page a pretend pad: `openGame` in `tools/probes/lib/player.mjs` takes `prep`,
   an `async page => ...` that can call `page.addInitScript` to replace `navigator.getGamepads`, and `webkitSpeechRecognition` with one that
   "hears" a phrase you give it (the probe's page is offline). `openGame` waits for the running level, so it cannot start on the title: for the title
   and the pause card see how `tools/probes/ui1-keys.mjs` opens the page. Find out whether a pad's button alone starts the sound and full screen
   in Chrome (`src/sfx.ts`, `src/kit/orient.ts`). The probe's Chrome allows sound without a gesture, so it cannot tell you; say so if you could not.
6. **A copy to pick up a pad with.** A small launcher, `tools/probes/hn1-play.cmd`, that serves your copy's `out/` on a port of its own (8062 is Desmic's) and
   opens it in Chrome on the RTX with the address `play-local.cmd` uses. Then the feel can be judged by a hand before `main.ts` is free. Opening it
   to check it is a look like any other: once, through the queue (`node tools/lock.mjs look hn1 -- <command>`), muted, then close its Chrome and its server.

**Then stop and report**, with the table, the exact lines for each file below, and your proposal for words from a pad (part 6 of what the player gets).

**Waits:**

- `src/main.ts` (pad, look keys, pinch, the call that starts `buildHands`): yours when SV1 has had it, on the supervisor's word. Then TQ1 has it.
- `src/kit/say-line.ts`: SB3's. The keyboard mark on a phone, and W that walks. One idea: when the line has opened by itself, a letter
  key tapped writes and W, A, S or D held walks, so "waterfall" can still be typed. The line's opening by itself is in `src/first-run.ts`
  today and goes to MI1's `src/run/morning.ts` with the split.
- `src/dream/dream.ts`: QM2's. BP1-D1 is QM2's and SB3's to mend; check it on your copy (`onUp` still called `openLine(true)` for a mouse this
  afternoon), do not mend it. Opening and sending by a held button need a line there only if the
  handle above is not enough.
- The wheel by buttons: after JN1's names are in `pieces-place.ts` (TS4 and PL1 have lines there today). BP1-D3, the empty ring on a held Space,
  is TS4's and mended in code today (`fireHold`): with no piece he hums and nothing opens.
- The words round him: after the split (SP1), in IN1's `src/city/play-guesses.ts`; the pool and seal, IN1's `src/city/inward-place.ts`. Ask each for the call you need.
- The ride on the wall: LW1's. `buildWallRide` takes `input: () => { x, y }`, the same shape as the thumb stick. Hand LW1 one function that gives
  whichever stick is being pushed.

## Files

- **Yours:** `src/kit/input-mode.ts`; new: `src/kit/gamepad.ts`, `src/kit/hold-to-talk.ts`, `src/kit/pinch.ts`, `src/hands.ts`,
  `src/worlds/first-words-hands.ts`, `tools/hands-table.mjs`, `tools/probes/hn1-*`, `quality/hn1/`, your notes, `_scratch_review/hn1/`.
  Later, on the supervisor's word: `src/main.ts`.
- **Read and call:** everything named above.
- **Others':** `src/main.ts` today (UI1, CM2, then SV1); `say-line.ts`, `hud-world.ts` (SB3); `dream.ts`, `first-run.ts` (QM2); `play.ts` (QM1);
  `pieces-place.ts`, `piece-wheel.ts` (TS4, PL1); `inward-place.ts` (WL1, SB3); `steered-seat.ts`, `wall-ride*.ts` (LW1); the title, pause card
  and `menu-tabs.ts` (UI1); `src/zip/` (ZM1: note where he should notice being spoken to).

## Decided already, and not yours to decide

- Desmic, 12 December: "primary should be joystick type control for movements" (`docs/DECISIONS-20261210.md`), so on a phone the thumb stick stays
  the way to walk; landscape only.
- The supervisor: a pad's stick steers the ride on the wall too; typing with a pad is a proposal, not a decision.
- **Desmic's:** listening without a press. Chrome sends what it hears to its maker, so hold-to-talk listens only while held.
- Lines of self-harm keep today's behaviour however they arrive, by voice too: nothing is made and Zip is silent.

## What to show

- The table as printed today, and again from your wired copy.
- A log from the Intel lane of the pretend pad playing: walk, look, touch, catch, wheel, make, pause, menu, resume, a phrase
  said while he walks (the pretend listener), and a pad unplugged in mid-walk. One sheet of stills from that run, as evidence of what happened, not of looks. For the menus and the film, what moved and what did not.
- The launcher's path and the button layout in a few lines, so a person can sit down with a pad.
- If something new is drawn, one sheet from one full look run per size (844x390 and 1920x1080, muted). The keyboard mark can be a sketch until SB3's file is free.
- Say plainly what nobody has tried: a real pad in a hand, a real voice into a microphone, a real phone with its keyboard up. Those are Desmic's to
  try; write him a short list of what to do with each.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **One stick for every ride.** Mounts and the wall ride both take `input: () => ({ x, y })`, x right and y forward, -1 to
  1, from the one `input` in `src/main.ts`. HN1 joins the pad inside that function when it has the file, so RD1's mounts and
  LW1's wall are steered by a pad without a change of their own.
- **Passing a scene on purpose.** FM1 makes `src/kit/hold-to-pass.ts`, entry `holdToPass(...)`, with no game content. SV1
  uses the same one for scenes already seen; HN1 lets a pad's button drive it. Until FM1 has reported, SV1 and HN1 plan for
  it and do not write a second one.
- **How a jump is asked for.** HN1 keeps the pad's button 3 (Y, triangle) free for it, as `HAND_PAD_KEPT.jump` in
  `src/worlds/first-words-hands.ts`. JG1 makes the ways of asking in `src/kit/leap-ask.ts` and reads a pad through HN1's
  `src/kit/gamepad.ts`, never a second reader. JG1 writes the lines and the row for the table of hands; HN1 puts them into
  `src/hands.ts`. To settle between them: a second finger on the picture is HN1's pinch, a thumb held still on it may start him listening
  (`HAND_FEEL.thumbTalk`), and a held Space is his chest.

If something in this brief cannot be done as written, stop and report instead of working around it.
