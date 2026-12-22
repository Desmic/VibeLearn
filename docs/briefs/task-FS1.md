# Task FS1: the start never locks, and the film's sound is right

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-FS1-NOTES.md`.

## Why

A code read (`docs/reviews/CODE-REVIEW-CR3c-20261223.md`; nothing in it was watched or heard) found that the
first minute, the one every player and every reviewer meets, can lock the game or sound wrong. A first
minute that fails is the whole game failing.

## What was found

Read the review's rows CR3c-01 to CR3c-10 and its questions. For each: first make it happen in the running
game where that is possible (a look run; for sound, a recording and its numbers, since nobody here can
hear); then mend the cause; then show it no longer happens.

- CR3c-01, CR3c-02 (one root): Escape in the black wait after an early Start locks the game; after a
  graphics loss in the film the "Reload the game" button cannot be pressed.
- CR3c-03: on a normal first visit every typing tick the title made before the first touch plays at once at
  that touch. The probes start Chrome with autoplay allowed, so they cannot show it: check it in a Chrome
  started without that switch.
- CR3c-04: the lab's lines type in silence for the whole load (SN2 undid FZ1's early room sound).
- CR3c-05: where the browser has no `cancelAndHoldAtTime`, skipping the film stops the game.
- CR3c-06: letter blocks knock when nothing lands.
- CR3c-07, CR3c-10: the game goes on sounding when paused or hidden; six murmur loops run for the rest of the
  session after the people are silenced.
- CR3c-08: Settings pressed on the early title does nothing, then opens by itself when the load ends.
- CR3c-09: a skip while he is being made leaves him with the look of wonder in play.

## Yours to change

`src/opening-film.ts`, `src/lab-scene.ts`, `src/sfx.ts`, `src/kit/soundscape.ts`, `src/title-first.ts`,
`src/worlds/first-words-sound.ts`, and the boot and pause lines in `src/main.ts`. Shared today, so make small
marked edits and re-read the file just before each: `src/film/` and `src/film/film-sound.ts` (task HA1 is
directing the hero's arrival there and adding its sound), `src/title.ts` and `src/style.css` (task UI1),
`src/main.ts` (CM2 the camera, ZM1 a switch). `src/city/play.ts` is task PL1's: for CR3c-06 mend the sound's
side. Do not change what the film shows; that is HA1's.

What you cannot judge without ears (how loud, whether it sounds right) goes in your report as questions for
a listener.
