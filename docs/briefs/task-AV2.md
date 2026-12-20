# Task AV2 (Astra): watch and listen to the whole first level, one batched review

Draft of 20 December 2026, brought up to date on 21 December (morning). To be sent when Zip's eyes pass (ZC5
fifth) and the way north (OA1 seventh) have landed and Desmic is at the PC to allow the ChatGPT app. Supervisor:
Claude (who cannot watch video or hear audio). Owner: Desmic ("astra is strong in visual and audio work, so use it
efficiently ... so that we don't waste the usage"). One chat, one pass through everything below; a review only.
Change no code and make no git changes.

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

## Part 1: watch the recordings that exist (silent, true speed)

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

## Part 2: play the level from the film to the lab, with its sound

As in AV1 (build with `bash tools/build.sh`, a real Chrome on the RTX, landscape 844x390, High; the game window lock
`_scratch_review/gamelock`, released by moving it to `gamelock-done-<time>-av2`; close every browser you opened;
never delete files). Capture the tab's audio to a file and listen to that, so nothing plays aloud; if only the
speakers work, keep the volume low and say so. Play once straight through without skipping the film; then once more
stopping to stand by people, to look up at the water, and to watch Zip speak.

## What to judge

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
too; name them in the notes. Be hard on it. Say plainly what you could not watch or hear.
