# Task AV5, part B2: four landed pieces, at true speed and by ear

22 December 2026, evening. Supervisor: Claude. Owner: Desmic. This adds to `docs/briefs/task-AV5.md`; its rules
stand except the lock (below). Part C (the whole watch) still waits: five workers are mid-change on the
camera, the speech bubbles, the play before the Warden, the shell and loading, and a whole watch now would
be spent on a moving tree.

## Why this small part now

Four pieces landed today and will not change again before Part C. Workers judged them from stills 0.1 s or
more apart, with the sound off. Nobody has seen them move at true speed or heard them. That is the part only
you can do. Spend little: four short captures per size, no whole run.

## The four pieces (each on the fixed build its worker finished on; do not rebuild)

| Piece | Build (serve its `out/`) | Start | Your rows to close | Worker's notes |
|---|---|---|---|---|
| The Warden's scene: Mira's line, her look at Zip, her walk out, Zip's eyes | `_scratch_review/mr1/game-m9` | the level's entry settings plus `run=warden` (see `tools/probes/mr1-scene.mjs`) | W12, W05, W13, W07, W06, W09 | `TASK-MR1-NOTES.md`; open rows MR1-D1 to D4 in `qa/found-20261222.md` |
| The Gate and the ending | `_scratch_review/gt1/game-g6` | `run=gate` (see the `tools/probes/gt1-*` probes) | G01, G02, G03, N01, N02 | `TASK-GT1-NOTES.md` |
| The title's start | `_scratch_review/fz1/game-a11` | the plain address, title on | F01, F06, F09 | `TASK-FZ1-NOTES.md` |
| The pool and the seal | `_scratch_review/ps1/game-c5` | the pool's and the seal's start switches (see `tools/probes/ps1-*`) | S01, S03, S04, N04, N05, N06, P05, S02 | `TASK-PS1-NOTES.md` |

All paths are under `E:/Projects/VibeLearn/`; notes and probes under `experiments/bellweather-arcade/`.

## What to judge

- **By eye, at true speed, 844x390 and 1920x1080:** does each piece read as a directed scene. For the
  Warden's scene above all: is her line one thought (the hand to her own chest, the words, the look at Zip, the
  walk); does any cut come too soon or too late; does the scene's clock, which now waits for a voiced line to
  end, leave dead air where a line has no clip; her light as she is taken (MR1-D2).
- **By ear:** in the Warden's scene, which lines sound and which are silent, and whether the take and the loss
  have the weight the pictures have. At the Gate, G02: is Zip's "I'll let you know." clean, with no effect on
  it. At the title: what is heard in the first ten seconds and through the black wait. At the pool and seal:
  P05 and S02 as they now sit inside the redrawn place.
- For every row named above: `mended` (seen or heard), `still there`, or `changed` (say how), in the status
  column of `quality/av4/ODDITIES.md`. Any new oddity is a new row with a new id.
- What is good and must not be lost, in a line or two per piece.

## This round: watch, listen and write. No code changes.

Six workers are editing the tree. If you hear a sound you would mend, write the row with the file and line
and what you would change; the supervisor hands it out.

## The lock has changed since Part B

Two game windows may now share the card for looking (`tools/probes/README.md`, "Two kinds of hold"). Do not
take `gamelock` with `mkdir` any more. Wrap each capture in
`node tools/lock.mjs look av5 -- <your command>` from `experiments/bellweather-arcade`; it waits its turn and
gives the slot back by itself. Keep each capture under three minutes. Never report a frame time from these.

## Write

`experiments/bellweather-arcade/quality/av4/ODDITIES.md` (statuses and new rows),
`experiments/bellweather-arcade/quality/av5/b2/` (clips and sheets), and a section "Part B2" at the end of
`experiments/bellweather-arcade/TASK-AV5-NOTES.md` (what you saw and heard per piece, what you could not judge).
