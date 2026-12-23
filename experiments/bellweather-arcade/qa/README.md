# The defect ledger

22 December 2026. Desmic: "we should keep qa data like visual defects we found, audio defects or any other
defects, later we can build a pipeline that may be used for a smaller model to quickly flag defects"; and: "I'm
not saying you should do it now, but what we want that these defects should be traceable and observable".

So nothing is built here yet. This page says how a defect is written down today so that it can be found, looked
at and counted later. It is direction, not a gate: a report that follows it loosely is still a report.

## What makes a defect traceable

A defect found by anyone (Desmic, an outside reviewer, a worker, the supervisor, a tool) keeps these with it:

| | |
|---|---|
| **id** | Stable and never reused: the source and its own number, for example `AV4-F06`. |
| **found** | The date, who found it, and the document it was first written in. |
| **build** | The commit, the build copy or label, the quality tier, the screen size, the input. |
| **where** | The stretch of the level (film, hand-over, court, Warden, loss, blocks, shell, way, door, gap, pool, seal, Gate, lab, pause, load), the time in the recording, and the switches that reach it. |
| **kind** | What sense it offends and how: picture, people, camera, type, timing, sound, voice, play (no answer to an action, a way blocked). |
| **what** | The finder's own words, kept as written. |
| **weight** | breaks the spell / noticed / small. |
| **how sure** | seen frame by frame / seen in sampled frames / heard / measured / suspected. |
| **evidence** | The files that show it: consecutive frames for motion, a short clip for sound, a log line for timing. Each with its path; where the place in the picture is known, say where. |
| **cause** | The guess, the file, and later whether it was confirmed. |
| **status** | open / fixed (the commit and the task) / left on purpose / not a defect / the same as another id. |
| **after** | For a fixed defect: the same moment after the fix, and who saw or heard that it is gone. |

Two more kinds of record are worth as much as the defects and are kept the same way:

- **False alarms.** A thing flagged that was not a defect, with why (22 Dec: "the level freezes at the bell
  frame" was a stale script walking at the Warden's shell).
- **What is good.** Moments a reviewer names as right, and the after-pictures of fixed defects: a later model
  needs clean examples as much as faulty ones.

## Where it lives today

- The lists as written: `quality/av4/ODDITIES.md` (Astra's one pass of 22 Dec, the fullest and the pattern to
  follow), the notes `TASK-AV1-NOTES.md`, `TASK-AV2-NOTES.md`, `TASK-AV3-NOTES.md`, the "Weak" and "Not seen"
  parts of each entry in `docs/STATE.md`, the blind runs in `tools/AI-PLAYTEST.md`, the reviews in
  `docs/reviews/`.
- The evidence: `quality/<task>/` beside each list. These folders are not in git (they are large). **Do not
  move, rename or clear a `quality/` folder**: the lists point into them by name. Recordings a list names
  stay where they are.
- What the game did at that second, once task DX1 lands: `trace.json` beside a run's stills (`?trace=1`), which
  lets a defect be tied to the line, sound, shot or long frame that caused it.

- **From 23 December, the review of each landing as its readers returned it:** `reviews/review-<task>.json`. Three readers (the code, the brief against
  the work, the evidence stills) and a refuter; each finding keeps its id, where, what, the scenario a player meets it in, weight, how sure, the
  refuter's verdict, what the refuter checked and the smallest mend. The ledger's rows for a landing (`<task>-R1`...) are written from these and
  name the review's own id. The study behind a design decision is kept the same way in `docs/reviews/` (first: `morning-clock-20261223.json`).
- **22 December 2026, one day's finds in one page:** [found-20261222.md](found-20261222.md) (68 defects from the code read, the workers' notes and the state page, 13 false alarms, 8 keeps), beside the reviewer's 62 rows in `quality/av4/ODDITIES.md`. A page like it per working day is the form until the one file of records below is started.

## How to keep it up (for briefs and reports)

- A brief for a reviewer asks for the table in `quality/av4/ODDITIES.md`'s shape, saved as it goes.
- A worker who fixes a listed defect names its id in its notes and in the STATE entry, and saves the same
  moment after the fix beside the before.
- A worker who finds a new defect outside its task writes one row for it in its notes under "Defects found",
  with the same columns, and does not fix it silently.
- Ids are quoted in commit messages where a commit fixes one.

## Later (not started)

One file of records (`qa/defects.jsonl`, one defect a line, the fields above) gathered from the lists, with the
evidence copied small enough to keep in git (cropped stills, short clips) and a hash of each original. Then the
pipeline Desmic described: a smaller model shown a frame, a clip or a trace and asked "which of these kinds is
here", scored against this ledger.
