# Task HA1: the hero arrives

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-HA1-NOTES.md`.

## Why

Desmic, 22 Dec: "zip which is our main character looks plain compared to npcs ... give it superhero feels, make
skin texture remind player that he is made up of millions of nanobots". Of the six things about his body he
approved that day ("I approve of the pitches"; `docs/WORLD-BIBLE.md`, the Zip section), one is not built: the
hero's arrival. The first time the player sees him in the opening film he should not simply be there. He is
"the arrival, made and dropped in" (`docs/THE-STORY.md`): millions of motes come out of the sky and the sea's
light, gather over the court and become a person, and the place answers (the paving ripples under him, cloth
and water move, people turn). It is the first picture of who he is and of what the whole game is about, and
it should be the shot people remember.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

There is no fault row for this: it is a scene to make. What exists: the opening film in `src/film/`
(`lab-first.ts`, `cast.ts`, `film-sound.ts` and what they call), and on `window.__vlZipV3` the call
`gather(secs, fromMetres)` (and `scatter`), built by task ZN1 in `src/zip/zip-body.ts` and
`src/kit/cell-motes.ts`: the motes are ready, nothing in the film calls them, and the paving's ripple does not
exist. `TASK-ZN1-NOTES.md` says how the calls behave. Watch the film as it is first (stills and a strip of the
moment he first appears), then direct the arrival as a film-maker would: where the lens is, what the light
does, how long it holds, what the crowd does, what is heard.

## Yours to change

`src/film/` (the opening), a new kit file for the ripple or the gathering light if you need one, and the sound
of the moment in `src/film/film-sound.ts`. Not yours: `src/zip/` and `src/kit/cell-*.ts` (task ZM1 is giving
Zip a new body there today; call them, and if `gather` needs to do more, write what you need in your report or
make the smallest marked change). A landing motion is being made by ZM1; do not wait for it: leave a clearly
named place where it will be played.

The opening must stay as short as it is now or shorter in feel; a first-time player has not played yet. The
lab's lines over black at the very start are settled (task SB1); the arrival comes after them.
