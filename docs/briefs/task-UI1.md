# Task UI1: the pause card, the title and the pearls

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-UI1-NOTES.md`.

## Why

Desmic, 12 Dec: text cards "read as card you would see on a website and not in game". The few panels that
are still plain web controls are the ones a new player meets first and a reviewer screenshots.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

- D1222-48: the pause card's settings page (a thin slider, a small checkbox, the graphics-card text cut at
  the column).
- SB1-D5: the title's glitch showed bands of the city.
- D1222-03: the oldest pearls are small at 844x390.
- And with your own eye: open the title, the pause card and its pages at both sizes and mend whatever
  reads as a website (type, spacing, controls, focus, touch size on the phone-sized picture).

## Yours to change

`src/title.ts`, the pause and settings code and their parts of `src/style.css` and `index.html` (task SB3
has the speech parts of the same stylesheet: mark your lines). Whether the name "Bellweather" stands on the
title is Desmic's to decide: leave the wording as it is.

