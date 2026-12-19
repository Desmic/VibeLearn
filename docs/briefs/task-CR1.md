# Review CR1: are the story, the world, the pictures and the opening moving in one direction?

20 December 2026. Asked for by Desmic (voice): "I want an agent to review all of this. For inconsistencies, apart from
the gameplay, so the gameplay is not done, it is understood. But story wise, also the world building wise, also the
reference images wise, are we moving along in a consistent direction or not? I want to know." He added the
storyboard and the opening scene.

## What you are

A reviewer. You read and look; you change nothing except the one report file named at the end. No git commands that
change anything, no builds, no running the game, no browsers, no subagents, no web.

## What is in scope

The story, the world, the reference pictures, the opening storyboard, and whether they agree with each other and with
what Desmic has said. **Gameplay is out of scope**: it is unfinished and he knows it. Mention a play page only where
it states something about the story or the world that another page contradicts.

## What counts as the truth when two things disagree

1. Desmic's own dated words, newest first. They are quoted in `docs/DECISIONS-20261210.md` (read from the
   16 December entry to the end, slowly; the 19 and 20 December entries matter most) and collected in
   `docs/WORLD-IN-DESMIC-WORDS.md`.
2. `docs/THE-STORY.md` (the one telling; section 0 is the spine, section 10 lists Claude's own numbered choices,
   which are not his decisions, section 11 is Claude's answers to an earlier review).
3. Everything else is older or derived, and is what you are checking.

Do not propose cutting or bending what he has decided. Where his own statements pull against each other, say so
plainly and quote both; that is the most useful thing you can find.

## Read, all of it

- `docs/THE-STORY.md`, `docs/YEAR-4000.md`, `docs/WORLD-BIBLE.md`, `docs/WORLD-BIBLE-CHANGES-20261219.md`,
  `docs/WORLD-IN-DESMIC-WORDS.md`, `docs/A-LAKE-IN-THE-SKY.md`, `docs/OPENING-STORYBOARD.md`,
  `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md`, `docs/FIRST-LEVEL-LINES-20261219.md`, `docs/STORY-V14-SCRIPT.md`,
  `docs/DUEL-OF-WORDS.md`, `docs/IN-WORLD-INTERFACE.md`, `docs/briefs/task-WC2.md`, and the 20 December section of
  `docs/PLAY-FIRST.md`.
- The two earlier reviews, to see what they found and whether it has been dealt with:
  `docs/CONSISTENCY-AUDIT-20261219.md` and `docs/reviews/IDEAS-REVIEW-FRESH-EYES-20261220.md` (Desmic's view of the
  second: it "overstated some of the things", the vision is not to be compromised, its inconsistencies are to be
  worked on).
- What the built game actually says to a player: the lines in
  `experiments/bellweather-arcade/src/worlds/first-words-story.ts`, `first-words-opening.ts`, `first-words-lab.ts`
  and `first-words-voice.ts`.
- The "Now" blocks at the top of `docs/STATE.md` for what is built.

## Look at, every one, with the Read tool

Every picture numbered 34 and up in `experiments/bellweather-arcade/authoring/concepts/out/` (paintings 34 to 42,
Zip's sheets 43 to 49 and 52, storyboard sheets 50 and 51), each with its `.txt` prompt beside it where there is
one. Painting 34 is the agreed art direction. Sheets 46 to 52 are the current Zip (no ears, swept-back crown,
chest ring, scarf, warm pearl, patterns of light); earlier Zips are replaced. Also look at what the game shows now:
the pictures in `experiments/bellweather-arcade/quality/gc1/after/` and `quality/wc1/` (a handful of each is enough)
and `quality/zc1/` (the new Zip model in progress).

## The questions

1. **One direction or not?** Your verdict in a short paragraph, first.
2. **Story against itself:** places where two current pages, or two parts of one page, say different things about
   Zip, the Warden, the lab, the System, the stake, death, the Stream, the people, Mira, the kite, what Zip is for.
3. **Story against Desmic's words:** anything on a current page that does not follow from what he said, or reads
   past it. In particular check everything against the 20 December spine: you cannot change a person unless you
   change yourself; Zip takes the world in through empathy and compassion and that resolves the questions in him;
   the player should have an inner experience, unforced, "like a really good movie".
4. **World against itself:** the year 4000 as told (abundance, no work only fun, honour nature, words come true,
   the World Governance System, kites, the lake wall and surfing, death as chosen) against the world bible, the
   science and AR pages it cites, and what each picture shows.
5. **Pictures against the story and each other:** for each picture, what in it no longer matches (old Zip, satchel,
   courier, lanterns, present-day things, a mood that contradicts the story) and whether it matters. Which pictures
   can be trusted as reference today and for what; which should be redrawn first.
6. **The opening:** does the storyboard (draft 2) with sheets 50 and 51 answer its own two questions the way the
   story now needs? Sheet 51 was drawn before board 7 was rewritten: say exactly what in it is now wrong. Is the
   opening consistent with what the first minutes of play then ask of the player?
7. **The built game against all of it:** what a player is told today that the story no longer says (the courier,
   and whatever else you find). A list, not a critique of quality.
8. **Old pages still read first:** `docs/START-HERE.md`, `AGENTS.md`, `docs/VISION-2.1.md`: what in them would send
   a new agent in the wrong direction on story or world.

## How to report

Write `docs/reviews/CONSISTENCY-REVIEW-CR1-20261220.md` (plain Markdown, LF line endings are fine). Verdict first.
Then the findings, most serious first, each with: what disagrees with what, the file and a short quote or the
picture's number, whether the two sides are Desmic's words, Claude's choice, or an old page, and one sentence on
what would settle it. Mark each finding as one of: **his to decide**, **Claude's to fix**, **stale page or
picture**. Keep praise to one short list of what is holding together well. Say plainly what you did not read or
look at. Your final message to me is a summary of at most 25 lines and the report's path.
