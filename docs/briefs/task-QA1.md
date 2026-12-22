# Task QA1: today's defects and false alarms into the ledger; the daily log (mechanical)

22 December 2026. Supervisor: Claude. Owner: Desmic.
Keep `experiments/bellweather-arcade/TASK-QA1-NOTES.md`; write the model you run as at its top.

## Why

Desmic, 22 Dec: "we should keep qa data like visual defects we found, audio defects or any other defects ...
these defects should be traceable and observable", for a later pipeline; not to be built now. The practice is
written in `experiments/bellweather-arcade/qa/README.md`: read it first and follow its format exactly. Today a
great deal was found and mended and none of it has been entered.

## What to do

1. Read `qa/README.md`. Then gather, from these sources only, every defect, false alarm and "keep" of
   22 December: `docs/STATE.md` (every entry dated 22 Dec), `experiments/bellweather-arcade/quality/av4/ODDITIES.md`
   (62 rows with statuses, the ten priorities, the keep list), `docs/reviews/CODE-REVIEW-CR2-20261222.md`
   (CR2-01 to 08), and the notes `TASK-TS1-NOTES.md`, `TASK-SW3-NOTES.md`, `TASK-DX1-NOTES.md`, `TASK-PS1-NOTES.md`,
   `TASK-HT1-NOTES.md`, `TASK-FZ1-NOTES.md` (its finds FZ1-D1 to D4), `TASK-AV5-NOTES.md`, `TASK-MF1-NOTES.md`,
   `TASK-FX1-NOTES.md`.
2. Enter them the way `qa/README.md` says (where it says, in the form it says): each with its existing id
   (never renumber; ids from the sources stay), the build if the source gives one, where and when, the
   evidence path exactly as the source gives it (check each path exists; where it does not, say "path not
   found" and do not guess), the status as the sources state it today (open; mended and seen again; mended,
   not re-seen; cause known; false alarm), and the task or commit that mended it where the source names one.
   Copy; do not judge, merge, reword a finding or invent a field the page does not ask for.
3. False alarms get entered too, as the page says: at least these from `docs/STATE.md`: the lock held by
   nobody from 15:31 to 16:01 (a script took the lock and then ran a probe that takes it itself); the dead
   hold from 17:28 to 17:35; clock times in the state page written one to two hours ahead; the silent-line
   counts first written wrong; thirteen stuck installer processes taking half the processor from 16 Dec to
   22 Dec 17:52 (every absolute timing in that span is pessimistic); the probe's `--pool` form that cannot walk.
4. `docs/DAILY-LOG.md`: add the entry for 22 December 2026 at the top (newest first), in the same manner and
   length as the entries below it, from `docs/STATE.md`'s 22 Dec entries: what landed, what is running, what
   Desmic decided (his words, quoted, only where the state page quotes them), what is open. Workers still
   running are said to be running, not done.

## Rules

Edit only the ledger files `qa/README.md` names, `docs/DAILY-LOG.md` and your notes. No git command that changes
anything, no game runs, no builds, no browsers, no subagents, no outside services, nothing deleted. Keep each
file's line endings. Where a source is unclear, enter what it says and add "unclear in source". If the
page's format cannot hold something, stop and say so in your report; do not change the format.

## Report

How many rows by kind and status, which sources gave how many, every "path not found", anything the
format could not hold.
