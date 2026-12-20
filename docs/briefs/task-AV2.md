# Task AV2 (Astra): watch and listen to the whole first level, one batched review

Draft of 20 December 2026, to be sent when the three running passes have landed (the new Zip's second pass, the
opening area's third pass) and Desmic is at the PC to allow the ChatGPT app. Supervisor: Claude (who cannot watch
video or hear audio). Owner: Desmic ("astra is strong in visual and audio work, so use it efficiently ... so that we
don't waste the usage"). One chat, one pass through everything below; a review only. Change no code and make no git
changes.

## Read first (short)

`docs/DIRECTING.md`, `docs/FIRST-LEVEL-BUILD.md`, your own `experiments/bellweather-arcade/TASK-AV1-NOTES.md` (what
you found last time), and the "what I saw" parts of `TASK-PM3-NOTES.md`, `TASK-AN3-NOTES.md`, `TASK-ZC5-NOTES.md` and
`TASK-OA1-NOTES.md`. Look targets in `experiments/bellweather-arcade/authoring/concepts/out/`: paintings 34, 39 and
41; Zip's sheets 45, 49 and 52; the people of sheets 40 and 57; the buildings of sheet 58.

## What changed since AV1 (so you know where to look hardest)

- The opening film (five boards) hands over to play; the level runs film, run, pool and seal, lab.
- The crowd is real people now (twelve models, cast by rules), moving with recorded human motion (waiting, talking in
  pairs, laughing, cheering, sitting with a chin in a hand).
- Zip is a new model (v4; `zip=v3` on the address shows the old one beside it) with eyes that turn, lids and a mouth
  that follows the voice lines.
- The opening area is rebuilt round the wall of water (`oa=0` shows it as it was).
- Sound was reworked after your first review (each person's own sound, each made thing's own sound, the Warden's
  scene emptying).

## Part 1: watch the recordings that exist (silent, true speed)

In `experiments/bellweather-arcade/quality/`: `pm3/video/film-eleven-844x390.webm` and
`morning-eleven-844x390.webm`; `an3/video*/` (the recorded motion on the stage, in the morning and in the film);
`zc5/` and `zc5/r2/` (Zip's expressions, his mouths on three voiced lines, the film's making); `oa1/after2/` and
`after3/` (stills of the place from fixed spots, with `before/` beside them).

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
