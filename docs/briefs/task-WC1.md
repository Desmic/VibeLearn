# Task WC1: the Warden's first case in play, the Gate's question, and three street encounters

Build brief, 19 December 2026. Written by Claude (the supervising session) for one Opus worker. Starts only after
task BL1 (the level's words) is committed: it edits the same data files.

## Why

Desmic, 19 Dec: "So Warden challenges Zip along the journey" and argues that humanity is not worth it; "you would be
seeing people trying to answer some of the deepest questions, inner questions we can think about right now"; Zip
"is dropped into a world where it had to find its meaning, its purpose" and "without resolving these questions in
himself, he cannot help humanity". And, 18 Dec: "The gameplay should be fun, or else we fail."

The audit (`docs/CONSISTENCY-AUDIT-20261219.md`, part 4) found the two largest gaps between the story and the built
level: **1. the Warden never makes a case** (he takes voices, takes Mira, jams and plants notes) and **2. no goal is
helping anyone with an inner question**. This task closes those two. Nothing else in part 4 is yours.

## Read first

`docs/START-HERE.md`, `docs/THE-STORY.md` (all of it: it is the authority; sections 3, 4, 6 and 7 most), the
"Warden's first case" and "main occupation" sections of `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md`,
`docs/PLAY-FIRST.md`, `docs/IN-WORLD-INTERFACE.md`, `docs/FIRST-LEVEL-LINES-20261219.md` (what BL1 changed), and
reference paintings `authoring/concepts/out/39-arrival-court-chatgpt-20261219.png` and
`41-warden-question-chatgpt-20261219.png` (41 is this scene: look at it). Then the code you will change:
`src/story.ts` around the attack (search `cityLevel`), `src/worlds/first-words-story.ts`, `src/city/` (the seal,
the duel, the festival), `src/worlds/bellweather-lines.ts`, `src/guide.ts`. Say in your report what you did not read.

## What to build, in this order (finish and verify each before the next)

### 1. The first case: "What is it for?" (the attack beat, city level)

Restage the Warden's first entrance as an argument, using what is already built (his eye, the threads of light, the
shield, "Hush", the bargain, Mira going). The shape, from THE-STORY section 7 and painting 41:

- He arrives over the festival at its loudest, enormous and gentle. He does not threaten.
- He asks the square, kindly: **"What is it for?"** The music carries on a moment; then, person by person, the
  square goes quiet. Nobody has an answer. The baker looks at the loaf in her hands.
- **"Every morning you say yourselves again so that you will not hear that. I can take it away."** The voices lift
  off the square as threads of light, and the faces under them ease. It must look like relief.
- Mira steps out: the question is theirs and he may not have it. She goes with him so he leaves the town its
  voices (her lines after BL1: "He wants the new words." / "They're mine! Take me, and leave theirs.": keep them
  or bring a better pair to the supervisor; do not silently reword voiced lines).
- To Zip, through the shield: "Hush.", then **"You do not know either."** He is right, and Zip has no answer.
- He takes Zip's voice as he does now. Keep "Thinking, I allow. Talking, I don't." and the later "Still thinking?
  Good. Keep it in there.": they are the Stream (THE-STORY section 3: thought beneath words; taking the voice is
  his test of whether the new one is a mind or only an engine).
- The lab's line at the arrival beat, if not already there: "He's in."

Rules for the staging: show, don't tell. No card, no caption explaining what happened. The square going quiet is
the one new moment: stage it with the people that exist (their idle loops stilling one by one, heads turning, the
music thinning instrument by instrument if the score allows, else a fade), not with new models. The player keeps
whatever control they have today in this beat; do not add a cutscene longer than the present one. The words above
in bold are fixed; anything else you write must be few, and listed in your report.

### 2. The Gate's question (the end of the level, Blossom)

The Gate asks every arrival one thing: **"What are you after?"** Zip: **"I'll let you know."** Add it where the
level ends at the Gate, as speech in the world, without changing the Gate's puzzle or his manner ("Rules are
rules!" stays: he loves rules as his own game).

### 3. Three street encounters (optional for the player; none has a right answer)

Each uses a verb the player already has in the city (saying a word into being, as the catches and the festival
dressing do). Each is found by walking past, has no goal line and no reward count, and can be ignored.

1. **The two ends of the bench.** Two friends who have not spoken for a hundred and forty years sit at either end
   of the same bench every morning. Anything Zip says into being between them changes how far apart they sit.
2. **The perfect loaf.** A man has made the same flawless loaf every day for three centuries and asks the newcomer
   to make him a wrong one. The stranger the loaf (the less likely the word), the happier he is. This is the
   level's rule in small: the new costs more and is what works (THE-STORY [24]).
3. **The child's question.** A child asks Zip what he is for. Whatever the player answers is kept, and said back to
   him at the Gate or later (store it in the save; if there is no place to say it back yet, store it and say so).

Use the townsfolk that exist (re-dress or re-place them; no new models in this task). Lines are few and in the
world (bubbles and barks), never cards. If an encounter needs a system that does not exist and would take more than
a day, stop at a written design for it in your notes and move on: the first case matters most.

## Constraints

- Data over special cases: lines, beats and encounter definitions go in `src/worlds/`; reusable behaviour in
  `src/kit/` (kitcheck fails if kit code names game content).
- Keep every file's line endings. No new dependencies.
- No rewording of a voiced line without listing it; no `node tools/voice.mjs` (new lines stay silent text for now;
  list every new line with its speaker for the voice session).
- Nothing scores goodness (THE-STORY [12]): no rank, bead, star or count attaches to an encounter or to the case.
- Zip is never told what he is for. Nobody lectures. His answers are things he does, and funny.
- The old level (not `level=city`) must keep working as it does: gate your changes on the city level unless a line
  is shared.
- Landscape only, 844x390 for the phone. Test runs are muted (the harness does this after BL1). One game or browser
  instance at a time; leave none running; never close a Chrome you did not start.
- No git commands that change anything. No publish, deploy, download or subagents.
- If a constraint cannot be met, stop and report; do not work around it.

## Measure and report

- Before changing anything and again after: `npx tsc --noEmit`; `bash tools/build.sh`; `PYTHONUTF8=1 python
  tools/fiximports.py`; `npm run -s check` (18 run, 18 passed); `node tools/kittest.mjs` (0 failures);
  `node tools/flowcheck.mjs --input touch` (0 failed, or exactly the failures the supervisor has accepted from BL1:
  ask for that list before you start). Add flowcheck steps for the new case (the square quiet, the question
  shown, Mira gone, the voice taken) and for each encounter being reachable.
- Look at it: screenshots of each new moment at 844x390 and 1280x720, saved under
  `experiments/bellweather-arcade/quality/wc1/`, and look at every one yourself. Say plainly what you saw.
- Notes as you go in `experiments/bellweather-arcade/TASK-WC1-NOTES.md` (done, next, measurements).
- Final report, fifteen lines at most: what is built, what is designed only, every new or changed line with its
  speaker, check results before and after, what you looked at, what is not verified (real GPU, sound, a person
  playing it), and anything in the code that contradicts THE-STORY which you left alone.

## Environment on this PC (added 19 Dec, after BL1 was committed as a2b824b)

- Work in `E:\Projects\VibeLearn\experiments\bellweather-arcade` (the main working tree; nobody else is editing
  `src/` or `tools/` now). Deleting files is not permitted on this PC: move, never delete.
- The default headless browser is not installed here and must not be downloaded. Run every harness tool with
  `VL_RTX_OFFLINE=1` (installed Chrome on the RTX 3060, offline, a visible window). The harness now defaults to
  844x390 and mutes sound. Before starting a run, check no other `flowcheck`, `playserver` or `city-check` node
  process is running; afterwards check no test Chrome is left. Never close a Chrome you did not start.
- **Accepted flowcheck baseline (844x390, touch): 424 passed, 2 failed**, both in the `sayings` segment
  ("festival" unreachable, "harbour-log" not read). They fail the same way before BL1. Do not fix or weaken them
  in this task; any other failure is yours to explain.
- `--only <segment>` may fail to start for `meet` and `spark` in this mode (a localStorage SecurityError the BL1
  worker met); if so run the full flowcheck instead and say so.
- A full flowcheck takes about 25 minutes here. Run it in the foreground with a long timeout, or in the
  background and poll its log; do not start a second one.
