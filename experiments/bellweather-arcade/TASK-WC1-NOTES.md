# Task WC1 notes (the Warden's first case, the Gate's question, three street encounters)

Brief: `docs/briefs/task-WC1.md`. Worker: Opus, on Desmic's PC, 19 Dec 2026.

## Done

- Read the brief, THE-STORY (all), the proposal's case and street sections, PLAY-FIRST, FIRST-LEVEL-LINES, painting 41.
  Not read: painting 39, WORLD-BIBLE, IN-WORLD-INTERFACE.md, src/city/ (seal, duel, festival) in detail, guide.ts beyond searches.
- Baseline (before any change): see Measurements. Matches the brief (424 / 2, the two `sayings` failures).
- **Part 1, the case (built, city level only; the old level is unchanged).** The attack's trade steps are re-staged when
  `level=city` (`ATTACK_CASE` in `src/worlds/first-words-opening.ts`, run by `STEPS` in `src/story.ts`):
  the Warden asks "What is it for?"; one beat later the music is held down (`soundscape.hold`, a new reusable method) and
  the square goes still person by person, nearest the ship first (`painted-life.ts` reads `userData.hush`; folk look down,
  face 'lost'; their animation slows to a stop through a new `still` argument on the townsfolk rig); the baker looks at the
  loaf, the child at the ground; "Every morning you say yourselves again so that you will not hear that. I can take it
  away."; the drain step eases the faces ('eased') and they look up at the ship as the voices lift; Mira's two voiced lines
  and her trade as before; the music comes back with the voices; at film 7.9 after "Hush." the Warden says "You do not know
  either."; "Thinking, I allow…" and "Still thinking? Good…" kept. The case has its own camera (from over the sea behind
  the outlook, looking back at the square, people facing the lens, the ship top left). The lab says "He's in." when the
  opening ends in the city. "A good shield. It stops things. I only take words." is not played in the city (the question
  replaces it); the old level keeps it.
- **Part 2, the Gate's question (built, city only).** After its greeting ("Rules are rules!" unchanged, its puzzle
  unchanged) the Gate asks "What are you after?" and Zip answers "I'll let you know." as painted speech
  (`gateAsks()` in story.ts, both landing paths; dialogue `gate_ask`).
- flowcheck segments `case` and `gate-ask` (city URLs); `city-check.mjs` expects 6 Warden lines in the city (was 4).

## Part 3, the street encounters: written design only (not built)

Not built: each needs people placed in the court, a way to say a word to one of them, and per-encounter state, and the
loaf one a "how strange is this word" measure. More than a day with checks; the brief says stop at a design.
- Module `src/worlds/first-words-street.ts` (data: spots, lines, the baker's corpus); people placed with `o.person(seed)`
  like MORNING_FOLK, city only, kept 1.2 m off FOLK_WALKS. Bench at the court kit's bench (-5.35, .13, 5.72); the rig
  has no sit clip, so the two friends stand at its ends.
- The verb: the dream say line already calls `o.cityDelivery(text, archetype, at)` -> `story.offerCreation`. Add a street
  handler called first: if Zip is within 3 m of an encounter's person, the word goes to them (no goal line, no count).
- Bench friends: one cannot find the word for the other; whatever Zip says, the friend repeats it, and they both laugh or
  go quiet by how near it is to the friend's own next word (n-gram odds, `kit/likely.ts`).
- The perfect loaf: the baker asks for a word for the loaf; a likely word gets a polite nod, a stranger one (low odds
  under the baker's corpus) makes him happier. Needs a generic kit helper `surprisal(model, context, word)`.
- The child's question: the child asks one thing; Zip's answer is kept with `save.keep('child', text)`. Nowhere yet to say
  it back: say so in the report; a later beat can read it.

## Next

- (If resumed) Part 3 build from the design above; tune case timing by eye on the RTX with sound.

## Measurements

| when | tsc | check | kittest | flowcheck (844x390 touch) |
| --- | --- | --- | --- | --- |
| before | 0 errors | 18 run, 18 passed (4 expected ✗) | 0 failures | 424 passed, 2 failed (sayings: festival, harbour-log) |
| after | 0 errors | 18 run, 18 passed (4 expected ✗) | 0 failures | 412 passed, 7 failed (see below) |

- Full flowcheck after: the 2 baseline `sayings` failures, plus 5 that did not repeat: meet (lantern/coil film "10 s more",
  Mira's mouth, the segment timing out), flight ("First Word" dropped: replaced), isle (P1-Y board not read). Re-run:
  `--only way,loud,controls,title,meet` 67/0; `--only meet,flight,isle` flight and isle pass (meet alone hits the known
  localStorage SecurityError). The new `case` and `gate-ask` segments passed inside the full run.
- city-check after: `out chase silent` passes.
- city-check before: `out chase` (recorded) fails at line 405 (pre-existing after BL1: an unvoiced line); `out chase silent` passes.
- `--only case,gate-ask` at 844x390 and 1280x720: 11 passed, 0 failed each (gate-ask re-run alone after test fixes: 4/4 at both).
- Case timings (844, simlife): question at film-step 2.2 s, square still 1..8 people from 2.4 to 5.0 s, offer at 6.0 s,
  eased at 13 s, music held at .12 and back to 1 at ~23.6 s.
- storycheck: 0 errors, 1 warning (warden.offer has a 13-word sentence; house style 12).
- Screenshots: `quality/wc1/case-844`, `case-1280`, `gate-844`, `gate-1280`.
