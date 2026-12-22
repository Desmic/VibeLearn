# Task DX1 notes: tools that say what the game did and why

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-DX1.md`. Scratch: `_scratch_review/dx1/` (`build.sh <label> [src]`
builds a copy `game-<label>` whose node_modules is a JUNCTION: never remove that folder).

## Done
- `src/kit/trace.ts` recorder (kit), `src/trace-wire.ts` its wiring from outside, `src/held.ts` = `__vlDebug.held()`.
- `tools/trace.mjs` reader, `tools/probes/lib/player.mjs`, `tools/wholerun.mjs`, `tools/probes/README.md`.
- Builds: `before` b-213931a60271 (the tree without my lines), `a1` b-c625140c91eb (with them), same moment.

## Lines added to shared files
- `src/main.ts`: 1 import line (above the world-walk import); 3 lines after `__arcade` (a comment, `__vlDebug.held=`, `wireTrace(`).
- `src/kit/voice.ts`: `lookedUp()` after `has` (2 lines).
- `src/facade.ts`: 1 import; `if(tracing)markMaker(...)` inside addSolidCircle and addSolidBox.

## Runs
- t0 (a1, 844): recorder, held(), timeouts and failed walks print the reason. Works.
- whole-844-1 (a2 b-4deb551ef75c, 08:53 to 09:05, `_scratch_review/dx1/whole-844-1/`): first word to lab; stopped only in my own printing at the lab (fixed:
  `by` may be a word). The third exchange of the seal took 230 s: the probe touched the door again and again; the run now touches it once and says "open".
- Fault of mine found and fixed: a failed trace write left the browser open 3 min after the lock was given back; close() now always closes.

- whole-1920-1 (a3 b-377dcc42476d, 10:06 to 10:15): film to lab done, played through, 498 s, no NOT THERE, no TIMEOUT, no page error. Stills looked at (sheet1920.jpg).
- t1 (a2, 1920): shut in, waiting at the arch (B08, B06). t2 (a3, 1920): the film and the first seconds with no stills (F06, F09).
- The recorder itself once took 341 to 402 ms as the Warden's scene begins: held.ts read `story.debug` (a costly getter) when it did not need it. Changed in a5
  (b-50c0a0f758bb); a slow part of the recorder is now written down by name (`page`, "the recorder itself took").

## The six rows (game s of my runs; the reviewer's D and audio clocks differ)
- **F06** four runs (both sizes), the same: at 51.4 s 1540 to 1796 ms and at 51.5 s 1619 to 1941 ms. In each the card builds three programs, for ZipBody, ZipEyes and ZipHead
  (585 to 726 ms the slowest one), when the light builds him; at 54.6 ZipRing (about 0.1 s), at 60.7 ZipScarf (0.3 to 0.4 s). Capture has no part: same with no stills (t2).
  Read in the code, not traced: gathering.ts:103 puts a cutting plane on his materials and marks them for rebuilding; it runs every call because the game swaps his
  materials for copies, so the warm-up at cast.ts:325 warms others than the ones drawn. Why twice, 0.13 s apart, is not shown by the trace.
- **F09** t2, no stills (1920; at 844 263 + 329 + 174 ms, the same place): 261 + 301 + 187 ms = 749 ms at 66.6 s, 1.2 s after control comes back, as play.openLine opens his say line and shows "Say anything...".
  Nothing is compiled (card calls 1 ms a frame), our script is 30 to 66 ms of each: the rest is the browser's own work outside script. Only the first
  opening does it (the line opened again at about 73 s costs no long frame). The view that swings when he makes something is the first making's near shot (74.3 s).
- **B08** painted-life.ts greeter: cooldown 22 s and the last line for ever, so folk3 says "Same tune every hour. Safe, I suppose." at 101.1, 123.5, 145.9 s (22.4 s
  apart). TS1 changed the cooldown to 150 during this task. The bells: 51 strikes in 22 s, three bells at once every 0.9 s, story.ts:338 onRing from kit/swing.ts: any step within
  1.2 m of the hanging bells rings all in reach again after 0.9 s. He stands among them when he pushes at the shell by the arch. They stop when he stands still.
- **B06** both lines are one woman's (stroll2, voice folk3), said one after the other. "That bell plays one tune. Has done for years." has no clip (key f319ff96), so its bubble is
  silent; "Same tune every hour. Safe, I suppose." (b07ba69e) has one and plays 22.5 s later with its own bubble. No line played under another's bubble in t1.
- **W02** Zip "Hang on. I had it a minute ago.": looked up 467cfdc2, no clip exists. His next line's asker waits: "You do not know either." is asked 177.8, sounds 180.1.
- **W08** `drop` in kit/soundscape.ts:578, asked by worlds/first-words-sound.ts:168, once, on the frame control comes back (210.9 s; it sounds .58 s later), 6.7 s after the warm note
  is cut (204.2). Matched to the reviewer's 234 by the order and spacing of the sounds, not by listening.

## Frame time with the switch off (High, court's first view, 900 frames after 20 s, main-thread ms a frame, median / mean; before = b-213931a60271, after = a2 b-4deb551ef75c)
- 844x390: before 25.5/25.5, 24.3/24.0, 22.0/21.8; after 25.5/25.5, 24.0/23.7, 20.7/20.1.
- 1920x1080: before 21.7/21.6, 22.4/22.4, 22.1/22.2; after 22.7/22.7, 23.2/23.0, 22.4/22.4 (0.3 to 1.0 ms slower each time; at 844 0 to 1.3 ms faster). The spread between runs of
  one build is 0.7 ms at 1920 and 3.5 ms at 844. With the switch off none of the new code runs in a frame, so I read this as noise, but "after" always ran second.
- Not timed: the recorder's own cost with the switch on.

## Weak
- `held()` names a solid by who added it only with trace=1; without it, by the smallest drawn thing standing there.
- wholerun still makes some moves by call (touching a word's owner, the ring's beads, the wheel's pictures); each prints REMOTE.
- The seal's third exchange can run on for minutes if the door is touched again and again (whole-844-1: 230 s). Not looked into.

## Next
- Nothing open but the supervisor's look.
- Not seen running: build a5 (the story.debug change above) compiles and builds; its run (t3.mjs game-a5) waited an hour for the game lock and was stopped.
