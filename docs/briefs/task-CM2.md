# Task CM2: the lens: nothing in the way, no lurch

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-CM2-NOTES.md`.

## Why

"Indistinguishable from a top game (feel: Zelda BotW/TotK)". A camera the player notices is a camera that
failed. Task CM1 rebuilt the play camera and task SM1 made people near the lens go wholly in or out; these
are what remains, and one thing to watch.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

- CM1-D1, SM1-D2, D1222-13, D1222-10: the arch's flowers fill a third of the frame; the flower arch's post
  fills the right sixth; the post close by the lens at 844; the lens passes close to a pole at about 1.2 s.
- CM1-D3: the turn into a talk is brisk and after the talk the lens swings back to the player's old view.
- CM1-D5: the ground stands .15 m above his soles at two points.
- TS3-D5: a passer-by is large at the front of the picture.
- D1222-36, D1222-05: a made thing nearer the lens than he is stays hidden during a near shot; the first
  word's close shot shows only him.
- D1222-11, SM1-D6: people near the lens went see-through as a dot pattern (SM1 changed this to a whole fade):
  walk the whole court, the way and the pool and see whether anyone pops, or whether the court feels emptier
  than it should; say what you find even if it is fine.
- D1222-24: beside the speaking group he is blurred at the edge.

## Yours to change

The camera in `src/main.ts`, `src/kit/framing.ts`, `src/kit/camera-class.ts`, `src/occluders.ts`,
`src/canopy.ts`, and the near-shot code. Where a thing in the world should simply stand somewhere else (a
post, an arch), move it in its place file and mark it. Words and speech are task SB3's; the shell's own views
are task TS4's.

