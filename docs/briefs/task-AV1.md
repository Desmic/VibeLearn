# Task AV1 (Astra): watch and listen to the first level as it stands

20 December 2026. Supervisor: Claude (who cannot watch video or hear audio). Owner: Desmic ("we have astra 6.3 as
well available ... you can use it for visual / audio works which can't be solved by you, cause it has native
understanding of those"). This is a review. Change no code and make no git changes.

## Read first (short)

`docs/DIRECTING.md` (the story is told like a film; its inner side is never a mechanic), `docs/FIRST-LEVEL-BUILD.md`
(what the first level is meant to be, minute by minute), and the "what I saw" parts of
`experiments/bellweather-arcade/TASK-SC2-NOTES.md`, `TASK-PF3-NOTES.md` and the "Part 3: the head" part of
`TASK-ZC1-NOTES.md`. Look targets: `experiments/bellweather-arcade/authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`,
`39-arrival-court-chatgpt-20261219.png`, `41-warden-question-chatgpt-20261219.png` and
`53-warden-three-views-chatgpt-20261220.png`.

## Part 1: watch the recordings that exist (silent, true speed)

- `experiments/bellweather-arcade/quality/sc2/video/sc2-run-first-word-to-loss-844x390.webm` (the run: first word, the
  Warden's scene, the loss)
- `experiments/bellweather-arcade/quality/sc1/video/sc1-a-844x390.webm` and `sc1-b-844x390.webm` (the morning; the
  Warden's first build)
- `_scratch_review/wt-play/experiments/bellweather-arcade/quality/pf2/video/pf2-parts1-3-true-speed.webm` (the play)

## Part 2: play the merged build yourself, with its sound

The game is in `experiments/bellweather-arcade` (main copy; `bash tools/build.sh` builds `out/`; the probes in
`tools/probes/` and `tools/harness.mjs` show how a real Chrome on the RTX is started; `play-local.cmd` is the owner's
own launcher). Landscape 844x390, quality High. Useful address switches: `run=warden` (straight to the Warden's
scene), `run=gate`, `pf3=inward` (the pool with three locks), `pf3=seal` (the duel with the seal).
Play from the first word as far as the run goes, then the pool and the seal.

Sound: capture the game's audio to a file and listen to that if you can (a recording with the tab's audio), so nothing
plays aloud. If the only way is through the speakers, keep the system volume low and say so in the notes. Voice lines
that have no clip are silent on purpose; note where a moment needs a voice.

Rules for running the game: one game window on this PC at a time, shared with other workers through a lock folder.
Before you start a browser: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (if it exists, wait and try
again; never move a lock you did not take). When your browser is closed, release it by moving the folder to
`E:/Projects/VibeLearn/_scratch_review/gamelock-done-<time>-av1`. Close every browser you opened and none that you
did not. Never delete files on this PC.

## What to judge

Motion (from the recordings and your own play):
1. People's acting in the morning: does each loop read as a person doing something they love? Which do not?
2. The camera: coming close when the player stays, releasing when she walks; the Warden's shots (low from behind the
   crowd, his closer shot, the faces, Mira going); any cut or move that jars, any shot that shows the wrong thing.
3. The Warden: does he read as kind and exhausted? His size, his hands, his mask, the ring behind him; the colour
   leaving; the words lifting off people.
4. Zip: his new face in motion (blink, eyes, mouth), the crown of locks springing, his walk and run, his hands.
5. The play: saying a word and seeing it appear; the letter blocks; the loss; the fan of words; whether a first-time
   player would see what to do without being told.
6. The pool and the seal: can the beads and the ghost words be read at 844x390? Does the duel's beat read?
7. Pacing: where it drags, where something happens too fast to see.

Sound:
8. What is heard at each moment of the run (people, air, water, the say-line, a thing appearing, the Warden's
   coming, the quiet, the loss, after). What is missing, too loud, harsh, repeated too often, or out of place.
9. Whether the Warden's scene gets quieter as he takes the words, and whether the sound comes back thinly after.

## Write

`experiments/bellweather-arcade/TASK-AV1-NOTES.md`: for each numbered point, what you saw or heard with the time in
the recording or the moment in play; then the ten changes that would most improve a first-time player's first ten
minutes, in order, each with the file or scene it concerns if you can tell. Be hard on it: the bar is a top game.
Save stills that show a problem to `experiments/bellweather-arcade/quality/av1/` and name them in the notes. Say
plainly what you could not watch or hear.
