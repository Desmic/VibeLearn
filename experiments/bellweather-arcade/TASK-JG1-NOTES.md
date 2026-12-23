# Task JG1: jump and glide. Notes (23 December 2026)

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-JG1.md`. First part only.

## For HP1: height and reach (measured in plain node by `tools/leap-table.mjs`, 23 Dec evening)

- **Height:** his feet rise **1.19 m**. A lip up to .22 m above his feet takes him too, so 1.4 m can just be reached. **Build ledges 1.0 m apart
  or less**; 1.25 m is a stretch.
- **Reach, level ground:** a jump 2.8 m at today's walk (3.15 m/s), 4.2 m at 5 m/s; kept, so he opens, 6.7 m and 7.8 m.
- **Reach from a height, open, full push:** from .85 m 10.4 m; from 4.5 m 26 m; from 9 m 46 m (4.3 m along for each metre down). **Changed 23 Dec, late: the glide is 5 m/s now.**
- **How sure:** that is what the code does; no hand has felt it. Height may move about .2 m either way, the slope between 3.5 and 5. Take both from
  `LEAP_FEEL` in `src/worlds/first-words-leap.ts`. `node tools/leap-table.mjs --set height=1.4` prints it for another feel.
- A place outside the court's own ground has to be told to the leap as ground (`rects` or a walk region), or the wind home blows him off it.

## For HP1: the high place and the leap (24 Dec; your own `tools/high-place-fly.mjs` flown again with today's leap: `_scratch_review/jg1/tc/fly.txt`)

- **`more`, as you asked:** `src/city/leap-place.ts` asks `window.__vlHigh.ground` for `top`, `free` and `roof` itself now. **Drop your four edits of `city/leap-place.ts` from `hp1-wire.py`:**
  they will not find their places and the script will stop. No list of boxes is needed any more.
- **The dark goes out to x -16 and x 18.** All three of your ways round it are held; round the east side he comes down at (8.3, -4.2) on the bed.
- **No hover any more.** After 1 s of leaning into a wind that holds him, a gust swings him round and sets him down in 1.1 to 2.2 s. From your floor toward the landing: down at (3.0, -11.3), 6.2 s after he left.
- **`__vlLeap.bring(x, z, secs)` is there.** He opens and comes down to stand on that mark whatever is pushed, from the stone, from the paving (a small hop first) or out of the middle of a jump; `__vlLeap.up`
  (the same as `pose.up`) is false when he stands. It answers false if there is no ground there. **For the Warden's scene aim at z 6.2**, not `S.zip[1]` (AF1, point 3); it runs while the play is held. It does not look for things in its way. It stops if the opening film plays or a ride takes him.
- Up: 1.0, 1.1, 1.2 and 1.4 m still climb it, .9 m does not. Mine is 1.19 m.

## For AF1

- `__vlLeap.bring(x, z, secs)` as described under HP1, `__vlLeap.up` to know when he is there. Call it once, not every frame.
- **It runs while the play is held.** `move()` in `src/main.ts` steps the leap, every frame, and `stop`'s `state.hold` is read by the play only (by reading the code; not run). Keys and pushes do nothing to it.
  Three things do end it: a ride, the opening film, and a teleport of more than half a metre. So `come`'s cut still wins if it is reached first, and he is never left in the air.
- **The mark: z 6.2, not `S.zip[1]`** (6.4 lies on the line where `come` cuts): `__vlLeap.bring(S.zip[0], 6.2, S.high.down)`. He stands exactly on the mark he is given.

## For PB1: the numbers and the call at the gap (24 Dec)

- **Height of the curtain: draw it to 7.5 m** (world y; your `wings.high`, 7 now). The highest a leap brings his feet is 7.14 m, off HP1's floor. My hold itself has no top: somebody off a flying mount could
  meet it higher, and there only the streaks and the turn are seen.
- **Width: x -16 to 18, z -6.3 to -4.6.** Your `sky` covers the east. The west past x -9 has none, and my hold stands there too: please mirror it, [-16, -8.6].
- **When the wind turns him** I call `window.__vlLeapTurned?.(by, at)` once, `by` is `'dark'`, `'gap'` or `'edge'`, `at` his feet. Your line: `W.__vlLeapTurned = by => { if (by === 'gap') wayOut.blown(); }`,
  and the same at the dark with your `huff`. The supervisor wants the gap to SAY why he is turned back; `blown()` says nothing today. That wording is yours.
- **A letter that has gone:** he is no longer set back on ground that is not there any more, but on the nearest lasting ground. So "letters that hold only while he keeps moving" is free to build.

## For RD1: `setExtraFloor` and the leap (one line each)

- **Agreed rule: while `__vlLeap.up` is true nothing lifts him.** I hold it at one place, in `src/main.ts`: `lift` still sets the ground's height, but writes his own height only when he is not up. It is in
  `tools/probes/jg1-wire.py`. You need no check of your own.
- **Your line:** beside `addExtraFloor(test)`, set `window.__vlExtraFloor = (x, z) => height | null`, the height (world y) of the highest floor laid for now at (x, z), or null. Then a leap can take off from your bridge and
  land on it. Without it he falls past the bridge wherever there is no walk region. Your list alone says yes or no, and the leap needs the height.

## For HN1 (and LH1): keys, pad, thumb. `src/kit/leap-ask.ts` EXISTS now (23 Dec evening)

- **Keyboard, agreed by the supervisor:** Space jumps, on the press. F is his chest (held, as Space is today). My reader turns a real F into the
  page's own Space event, so `pieces-place.ts` needs no change. It listens on `window` in the capture phase and must be built before the dream.
- **Fact I lean on:** my reader lets by every key event with `isTrusted === false`. So the pad's X may go on sending its made Space from
  `src/hands.ts` (`key('keydown', 'Space')`): it opens his chest and never jumps. **Please keep that code as `Space`** (a made `KeyF` would open nothing).
- **Call I need:** the pad's jump is button 3 (Y), read as seconds held. Two readers of one pad work (my copy makes its own `createPad()`), but one is
  better: please let `src/hands.ts` show its pad, as `window.__vlHands.held(b)` returning `pad.held(b)`; I pass it as `pad: { button: 3, held }`.
  In the wheel, the menu and an open line button 3 stays yours: I ask only while `may()` holds (no line, wheel, card, menu, ride or scene).
- **The flick, told apart from a press on a thing:** a finger can ask for a leap only if it went down on OPEN ground or sky. A press that begins within
  52 px of a letter, a made thing or Zip himself is that thing's from its start and never becomes a leap (`onThing` in `leap-ask.ts`). The stick's
  own thumb never counts either. The flick: 30 px up within .2 s, 1.5 times steeper than wide. LH1 may have every press that begins on a letter.

## For FT1: what a jump takes from the walk (agree by copying this into your notes)

- **At take-off** it takes his velocity on that frame as it is (m/s along x and z), adds nothing and takes nothing away. So **a running jump is
  longer, not higher**: 1.19 m up either way; 2.8 m along at 3.15 m/s, 4.2 m at 5 m/s (kept open 6.7 and 7.8 m). A jump from a stand goes straight up.
- **In the air** a full push brings him to the greater of his take-off speed and `air.speed` (3.3 m/s); open, to `glide.speed` (5). **Your run is 4.8 m/s, so the glide is 5 now (agreed by the supervisor), and
  `leap-place.ts` never lets it be slower than `STRIDE_SPEEDS.run`: raise your run and the glide follows.**
- **At the landing** it hands back its velocity (`leap.pose.vx, vz`) for `createStride` to go on from, and `walkK` (0 to 1, back to 1 within .14 to .38 s) for a hard one.
- **On a rail or a bed** he is walked by the leap (the walk refuses those spots). It needs your speeds for that and nothing else: your file exists since
  this evening (walk 1.5, run 4.8), but `src/main.ts` does not use it yet, so 3.15 still stands in (`walk:3.15` in `tools/probes/jg1-wire.py`), or a rail would be
  quicker than the floor. When your lines are in: `walk:STRIDE_SPEEDS.run`, which my code multiplies by the push.
- In the air his body must be told at least .5 m/s, or `zip-motion.ts` plants his feet on the ground; my join does that by `moveAmount`.

## For PB1: what the gap asks of a jump

- **Unsolved: he must make something. A jump cannot cross it.** 5.1 m of air; a kept leap would reach 6.7 m, so distance alone does not hold him. The wind
  home does: it stops him about 2.9 m out, and after a second of leaning turns him round and sets him down in the court. A plain jump falls, and he is brought back in under a second. Nothing is lost.
- **Solved: both.** The wind lies down over the way (`LEAP_CALM`, x .2 to 4.8, z -18 to -11.5). He can walk what he made, or leap and keep it, with 1 m to spare.
- **My proposal for the hop that plays itself: drop it.** What he made settles, the wind drops, and she crosses by her own hand. `crossed()` is then called once,
  when he stands on the far side (z below -17.1), however he came. Today the ride after a solve carries him, and the leap lets go of him while it does.
- **Which words count stays yours.** That any five unowned letters cross is not cured or made worse by a jump: the leap reads only `solved`.
- The dark needs the same care: over the low beds he is past it in three steps. While unsolved it must hold from rail to rail (`LEAP_HOLDS`), and it should be SEEN to.

## The phone: both ways of asking at once (`leapthumb=both`, now the default)

- The free thumb's flick leaps anywhere; the walking thumb leaps by itself at an edge or before a low thing. In plain node with made-up touches they do not leap twice and neither blocks the other.
- **Where they touch:** whoever asked last is the one whose letting go counts. A flick made while the walking thumb already holds him open takes the ask over; lift that finger and he closes,
  though the walking thumb still pushes. I would keep it so: a finger lifted means let go.
- **What the edge costs, alone or together:** walking hard at a rail or a rim goes over it. Whether that annoys is for a hand to say; `leapthumb=flick` is the other half of the comparison.

## The wind that turns him back is seen first

- Open and going toward it, 4.5 m ahead of him: petals and long white streaks run the way it blows; the scarf behind him beats harder and is pushed aside. Not seen by anyone yet.
- The dark's hold reaches to the sky in the data. From A a glider meets it 7 m up. PB1's curtain has to be SEEN that high, or its hold should end where the picture does.

## Done

- `src/kit/leap.ts` (motion and ground), `src/kit/leap-ask.ts` (three thumbs, three keys, a pad), `src/worlds/first-words-leap.ts` (numbers, tops, places).
- `tools/leap-table.mjs` runs: `_scratch_review/jg1/table.txt`, `places.json`; curves `quality/jg1/curves.jpg` (`tools/probes/jg1-curves.py`).
- The split: `jg1-wire.py` edits only `src/main.ts`, which was not split; `--check` says whether its places are there. Fresh `src` wired into `game-a/src` on 24 Dec for its types only; `game-a/out` is still `b-f35777704e6b`.
- `src/city/leap-place.ts` (the join; admitted by the supervisor 23 Dec, nothing imports it yet), `jg1-wire.py`, `jg1-build.sh` (built 21:16, `b-e83256f654c8`, log `_scratch_review/jg1/build.txt`; do not rebuild while `jg1-all.sh` runs)
- `tools/probes/jg1-lab.mjs`: his own rig, clips, leap and asking in a headless page, no lock needed: `_scratch_review/jg1/lab.txt`, `quality/jg1/glide-ideas.jpg`.
- Queued since 21:16 by `tools/probes/jg1-all.sh`: look 1920x1080, then 844x390, and the logic run (`_scratch_review/jg1/look-1920.txt`, `look-844.txt`, `logic.txt`).
- ZM1's five clips exist: `useClipFiles('zipLeap')`. In the air his body must be told at least .5 m/s, or `zip-motion.ts` plants his feet.

## Next

- Handed back PARTIAL, `_scratch_review/jg1/report-1.txt`. A second build (22:00, `build2.txt`: lens stops .35 m under the edge, higher arc home) was made over the copy while the runs waited.
- When the queued runs end: look at the stills and films, table again with `--solids`, sheets, faults, `jg1-play.cmd` (8076).
- `tools/leap-table.mjs` loads `first-words-play-problems.ts` when it is there, `first-words-play.ts` otherwise (the split).
- With FT1's lines: `walk:STRIDE_SPEEDS.run`.
- The shorter reach, `bring`, the turn after 1 s, the streaks, the scarf in the wind, both thumbs and the miss from high up are in the TREE, not in the built copy `b-f35777704e6b`.
