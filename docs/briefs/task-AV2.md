# Task AV2 (Astra): make the first level's sound by ear, tighten the film by eye, then one batched review

21 December 2026. Supervisor: Claude (who cannot watch video or hear audio; nor can any of its workers). Owner:
Desmic, 21 Dec: "Just review is also good but astra working on it would make things easier"; and earlier "astra is
strong in visual and audio work, so use it efficiently ... so that we don't waste the usage". One chat. Three
parts in this order: build the sound (the main job), tighten the film, review the rest. You may edit the files
named in Part A and Part B; make no git changes (the supervisor reviews and commits).

## Read first (short)

`docs/DIRECTING.md`, `docs/FIRST-LEVEL-BUILD.md`, your own `experiments/bellweather-arcade/TASK-AV1-NOTES.md` (what
you found last time), and the "what I saw" and "still short" parts of `TASK-FL2-NOTES.md`, `TASK-AN4-NOTES.md`,
`TASK-ZC5-NOTES.md` and `TASK-OA1-NOTES.md`. Look targets in `experiments/bellweather-arcade/authoring/concepts/out/`: paintings 34, 39 and
41; Zip's sheets 45, 49 and 52; the people of sheets 40 and 57; the buildings of sheet 58.

## What changed since AV1 (so you know where to look hardest)

- The opening film was re-shot (FL2): he arrives out of the cloud sea at dawn, crosses the lake by a bridge of
  light, Zip forms, a four-second close-up of his eyes opening (about 55.6 to 59.6 s), the word "across" in the air
  at about 21 s, and play begins at 62.6 s with no cut. The level runs film, play, the Warden's scene, the way
  north, the pool and the seal, the Gate, the lab.
- The crowd is real people now (twelve models, cast by rules), moving with recorded human motion. They live a
  morning: a dozer who wakes when Zip comes near, people sitting on the stone seat and the floor who talk, stretch
  and get up, a pair who take turns talking, people at the rail who point over the water; when the player makes
  something, the people near it turn, and the sitter stands and claps.
- Zip is a new model (v4; `zip=v3` on the address shows the old one beside it) with eyes that turn, lids and a mouth
  that follows the voice lines. His face was reworked for the close-up (mouth, teeth, brows, skin); his eyes are
  the part still being worked on.
- The opening area is rebuilt round the wall of water (`oa=0` shows it as it was): the far shore's town on the
  wall, boats on it, the great tree lit through, painted paving. The way north was restyled later and less.
- Sound was reworked after your first review (each person's own sound, each made thing's own sound, the Warden's
  scene emptying). Nobody has heard the level since: no agent here can hear.

## Part A (build, the main job): the level's sound, made and judged by ear

Every sound in the game is synthesised in code and nobody has heard the level since the sound was reworked after
your first review (SN1: `experiments/bellweather-arcade/TASK-SN1-NOTES.md`), and nobody has ever heard the re-shot
film. You are the only one who can. Work as a sound designer with the level in front of you: play, capture the
tab's audio to a file, listen, change the code, build, capture again, until each moment below sounds right. Keep
each capture (`quality/av2/audio/<moment>-before.wav`, `-after.wav`) and the levels you measured.

Your files for this part: `src/film/film-sound.ts` (the film's cues; they follow the film's data),
`src/kit/soundscape.ts` (the bed, the music, people's sounds, `LEVEL`), `src/sfx.ts` (the made things, the play),
`src/worlds/first-words-sound.ts` and `first-words-themes.ts` (data), and the lines that call sound in
`src/first-run.ts`, `src/city/play.ts`, `src/court-scene.ts`, `src/city/inward-place.ts`, `src/city/seal-place.ts`
(only those lines: another worker, MT1, is in `src/main.ts`, `src/kit/finish.ts`, `late-pass.ts`, `quality.ts` and
the city's drawing code; do not touch those, nor `src/zip/*`). Kit files stay game-agnostic (no story names in
`src/kit/`). Voices: change levels and timing only; do not regenerate or reword a voiced line (a reworded line
goes silent).

In order; finish and listen to each before the next:

1. **The film, 0 to 62.6 s.** It should sound like the opening of a film: the lab's dry room, the cut to open
   air, the arrival out of the cloud sea at dawn, the bridge of light over the lake, the crowd gathering, the
   making of Zip, the four seconds of his eyes opening (about 55.6 to 59.6 s; the breath is at 57.7), the tie, and
   the hand-over to play at 62.6 s with no seam in the sound. One musical idea that grows across it, silence used
   on purpose, nothing that sounds like an alert or a user interface.
2. **The court's morning.** The bed (air, water, the wall of water's presence, the tree), each person's own small
   sound when Zip is near, the pair talking, the sitter who stands and claps when something is made. Your first
   review heard "the same spaced high double ping" like an alert: find what is left of that.
3. **Making.** Saying a word and the thing arriving: each material its own attack (cloth, glass, wood, wings,
   water, stone, light), 'bigger', 'many', the page coming loose, the bird.
4. **The Warden's scene.** Your point 4 of the first review, as built or not: he takes the sound away (the note
   under the vanishing bed, then out; no bright success cue at the dome; one small water sound returning before
   the wash). It was louder during his question than before it: fix the levels so the scene empties.
5. **The way north, the pool, the seal, the Gate, the lab.** The loss and the words coming back; the bell clearing
   the dark way; the door's latch; the pool's three locks; the seal's three exchanges; the Gate; the lab's dry
   room replacing the outdoor wash.
6. **The whole mix.** Levels between voices, music, bed and effects across the level; nothing clipping; nothing
   that tires the ear in a ten-minute sitting.

## Part B (build, small): the film as a cut

Watch the film at true speed (not seek stills) three times. In `src/worlds/first-words-film.ts` (data: shot
lengths, cut points, camera moves and easing) change what makes it play less like a film: a cut that lands late
or early, a hold that is too short to read or too long, a move that starts or stops hard, the word "across" (about
21 s), her start behind a pole at 20.4 s, a bright core at about 50 s, a long frame at 9.74 s. Keep the hand-over
at its place unless the sound needs it moved; say every timing you changed, since the sound cues follow the data.
Do not edit `src/opening-film.ts` or `src/film/cast.ts` beyond a number; if a fix needs more, write it in the
review instead.

## Part C (review): everything else, for the supervisor's workers to build

### C1: watch the recordings that exist (silent, true speed)

In `experiments/bellweather-arcade/quality/`:

- `sup/run21/video/*.webm`: the whole level in one live run on the RTX, film to lab, 452 s (21 Dec morning; its
  stills are `sup/run21/sheet-1.jpg` and `sheet-2.jpg`). Start here.
- `fl2/r4-1080/`, `r9-1080/`, `r11-1080/`, `r12/`: the film's frames at 1920x1080 (stills taken by seeking, not
  motion).
- `an4/r2/video*/`, `an4/r3/video*/`: the people's morning, the clap, getting up from the seat.
- `zc5/r4/` (and `r5/` when it exists): Zip's face before and after, at the film's close-up and at the play camera;
  `zc5/r2/mouths/`: his mouth on three voiced lines.
- `oa1/after6/`, `after6-final/` (and `after7/` when it exists): the place from fixed spots, the court and each
  stop of the way north, ahead and looking back.

### C2: play the level from the film to the lab, with its sound

As in AV1 (build with `bash tools/build.sh`, a real Chrome on the RTX, landscape 844x390, High; the game window lock
`_scratch_review/gamelock`, released by moving it to `gamelock-done-<time>-av2`; close every browser you opened;
never delete files). Capture the tab's audio to a file and listen to that, so nothing plays aloud; if only the
speakers work, keep the volume low and say so. Play once straight through without skipping the film; then once more
stopping to stand by people, to look up at the water, and to watch Zip speak.

**Added 21 December (Desmic: "why are we only testing in smaller ratios then any pc's full ratios?").** He reviews
on a 1920x1080 laptop screen. Play the first pass at 844x390 and the second at 1920x1080 (High), take the stills of
the look at both sizes, and say in the notes whatever is fine at one size and wrong at the other (framing, the size
of words and prompts, empty edges, anything that looks thin or crude when it fills a big screen, and the frame rate).

### What to judge (skip what Part A and B already settled; say so)

1. **The first minute.** From the film's first frame to the first thing the player makes: is it beautiful, is it
   clear what this place is and who he is, does the hand-over to play feel like one piece? The first view in play:
   does the wall of water give scale and wonder, or does something in the frame break it (name it)?
2. **The place against paintings 39 and 34.** What reads as the paintings; what reads as a game kit or a toy; the far
   shore's town, the water's surface, the great tree, the halls, the hanging isles, the flower beds, the sky.
3. **Zip against his sheets.** Standing, walking, running, stopping; his face at the play camera and close; blink,
   eyes leading; each of the seven expressions where the level uses it; his mouth on voiced lines (does it look like
   speech); his hair, his ring, his scarf. Is he a hero a player would want to be? What is the single worst thing
   about him in motion?
4. **The crowd in motion.** Does each person read as someone doing something? Where do two people move alike, where
   does a loop repeat in view, where do feet slide or float, where do hands or skirts pass through bodies? The
   talking pair: do they answer each other? The film's wide shots: do repeated faces show?
5. **The Warden's scene.** As AV1's point 3, again: kind and exhausted; the colour leaving; the words lifting; Mira's
   choice; the quiet. Is the player's own making out of his way now?
6. **The play.** Saying a word and seeing it come; the loss; the words coming back; the pool and its locks; the
   seal's duel. Would a first-time player know what to do at each step without being told? Where would they stop?
7. **Sound, moment by moment.** What is heard at each beat of the film and the run; what is missing, too loud,
   harsh, repeated or out of place; whether each person and each made thing has its own sound; whether the Warden's
   scene empties and the sound returns thinly after; the music. Voices: which lines land, which sound wrong for the
   speaker, where lips and voice disagree.
8. **Pacing over the whole level.** Where it drags, where something passes too fast to see, how long from the film's
   end to the first real choice.
9. **Frame rate as felt.** Any hitch, stutter or slow stretch, with the moment.

## Write

`experiments/bellweather-arcade/TASK-AV2-NOTES.md`: for each numbered point, what you saw or heard with the time in
the recording or the moment in play; which of AV1's findings are fixed, which are not; then the twelve changes that
would most raise this level toward a top game, in order, each with the scene or file it concerns if you can tell.
Save stills that show a problem to `experiments/bellweather-arcade/quality/av2/` and any recording you make there
too; name them in the notes. For Parts A and B: what you changed, file by file, with the capture before and after and what you heard; what
you could not make right. `npx tsc --noEmit` must be clean and the game must build and start when you finish.
Be hard on it. Say plainly what you could not watch or hear.
