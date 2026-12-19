# Task CA1: find every inconsistency between the direction, the story, the gameplay and the built level

Audit brief, 19 December 2026. Written by Claude (the supervising session) for two reading workers. Read-only.

## Why
Desmic, 19 Dec (voice): "Now, your job is to find inconsistencies in the story and the gameplay and the world we
are trying to make. I don't want any inconsistencies."

## The authority
`docs/DECISIONS-20261210.md`, every entry dated 18 or 19 December 2026 (they are at the end of the file; within
that, later entries win over earlier ones), gathered in `docs/YEAR-4000.md`. Read these first and in full. In short:
year 4000; every outward problem solved; physics the only limit; nobody works or earns the right to live; people
and technology merged; nature honoured; beauty; what is left is inward (meaning, purpose, morality, the shadow);
the world is a simulation run by two researchers; inside it the World Governance System makes and drops in Zip to
help humanity with its inner questions, and he must find his own meaning to be able to; the Warden was made by the
researchers in the previous run, is misaligned, was kept, challenges Zip along the journey arguing humanity is
evil; Zip must surpass him in all areas to survive; empathy and compassion set Zip apart; Zip is not a courier;
people are grouped by pursuit, not trade; the play agreed on 18 December (`docs/PLAY-FIRST.md`) stands, and
"The gameplay should be fun, or else we fail."

## What to do
Find every place where two things disagree. Three kinds:
- **A. Against the direction**: a doc, line, name, prop, rule or built behaviour that contradicts the authority.
- **B. Between themselves**: two docs, or a doc and the game's data, that contradict each other regardless of the
  authority (for example two different reasons for the same event, two names for one thing, a rule one page keeps
  and another drops).
- **C. Holes**: something the direction now requires that nothing explains or builds, or a question the story must
  answer and does not (for example "why can't X simply do Y").

For each finding give: a short title; kind (A, B or C); the two sides, each with file path and line number and a
quote of at most two lines; why it is a contradiction in one sentence; how much it matters (breaks the story /
visible to a player / wording only); and, if obvious, the smallest fix. Do not fix anything.

Do not report: things already marked Historical; the world bible (`docs/WORLD-BIBLE.md` is being rewritten by
another worker right now: do not read it as current and do not touch it); style opinions; anything about frame
rate or graphics quality.

## Worker A: story and world
Read: `docs/STORY-V14-SCRIPT.md`, `docs/STORY-UNDERCURRENT.md`, `docs/VISION-2.1.md` (world, story, cast, Warden
parts), `docs/FLOATING-CITY.md`, `docs/WIND-GARDEN.md`, `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md`,
`docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md`, `docs/DUEL-OF-WORDS.md`, `docs/START-HERE.md`, `AGENTS.md` (newest
sections), `docs/PROJECT-MAP.md`, and the story lines in `experiments/bellweather-arcade/src/worlds/`
(`first-words-story.ts`, `first-words-lab.ts`, `first-words-voice.ts`, `bellweather-lines.ts`,
`first-words-city.ts`). Output: `docs/audit-20261219/story-world.md`.

## Worker B: gameplay and the built level
Read: `docs/PLAY-FIRST.md`, `docs/PROGRESSION-DESIGN-20261113.md`, `docs/IN-WORLD-INTERFACE.md`,
`docs/DUEL-OF-WORDS.md`, `docs/FLOATING-CITY.md`, `docs/GAME-REDESIGN-ECHO.md` (if not Historical),
`experiments/bellweather-arcade/TASK-PF1-NOTES.md` and `TASK-WF1-NOTES.md` if present, and the game's data and
beats: everything in `experiments/bellweather-arcade/src/worlds/`, plus `src/story.ts` and `src/guide.ts` for what
the player is asked to do and why (goal lines, prompts, rewards, ranks, fail states). Look especially for: play
that assumes need, work, delivery, buying or selling; limits (tokens, memory, wildness) and whose limits they are;
what the Warden does to the player in play versus what the story says he wants; whether anything in play expresses
empathy, compassion, morality or "surpassing the Warden"; verbs the player has that everyone in that world would
also have; rewards or ranks that judge the player in a world where nobody is judged; goals phrased as errands.
Output: `docs/audit-20261219/gameplay-built.md`.

## Rules
- Write only your one output file (CRLF line endings). No other edits, no git commands, no game runs, no browser,
  no subagents.
- Every finding needs both sides quoted with path and line. A finding you could not pin to a line goes in a
  separate "Suspected, not pinned" list.
- Number the findings and order them by how much they matter. End with a count by kind and by weight.
- Save the file as you go, so a stop mid-task leaves usable work.

## Final report (to the supervisor)
Ten lines at most: the count, your five heaviest findings in one line each, and what you did not read.
