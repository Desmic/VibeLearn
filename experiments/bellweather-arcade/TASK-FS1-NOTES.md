# Task FS1 notes: the start never locks, and the film's sound is right

Worker: Claude Opus 5.6 (`claude-opus-5-6`), on Desmic's PC, 23 Dec 2026. Brief: `docs/briefs/task-FS1.md`. No git changes.

- Build: `bash tools/probes/fs1-build.sh [full]` -> `_scratch_review/fs1/game-a` (node_modules and public are JUNCTIONS: never remove recursively).
- Look: `VL_LOOK=1 node tools/probes/fs1-start.mjs <build>/out <out folder> <size> <scene ...>`

## State, 23 Dec 06:46
Compiled clean; build b-81ae2a00bac5 in _scratch_review/fs1/game-a. Before = the sources of b-60b1f2aeb3dd (FS1_SRC=_scratch_review/fs1/before-src). Evidence in quality/fs1/{before,after,wait,continue}; log.txt in each folder.
"logic" = Intel chip run, 844x390: what the game does only.

| row | where | seen before | seen after |
|---|---|---|---|
| F16 | film/lab-first.ts, opening-film.ts, film/film-sound.ts, title-first.ts | Astra; logic escape still 2 (bare caret) | RTX look 1920 early: key at 25 s, light, iris out of it; 844 RTX: city ready before the third draft, ordinary path. Second film (after the letters' line height was mended): quality/fs1/after/start-1920-film.jpg; longest unchanged stretch 1.2 s |
| 01 | main.ts, opening-film.ts | logic: LOCKED at film 6.25 | logic: film goes on, keys skip |
| 02 | opening-film.ts, lab-scene.ts | logic: button did nothing (film and lab) | logic: page opened again (both) |
| 03 | sfx.ts, film-sound.ts | fs1-touch.mjs (title alone, headless): 68 sounds waited for the first touch, all within its first .1 s | 0 waited |
| 04 | kit/soundscape.ts, film-sound.ts, title-first.ts | Astra: silence | RTX 1920 recording: room from second 0, carried over by the soundscape at 26 s |
| 05 | film-sound.ts | not made to fail: with sound asleep the skip was clean on the old build too | logic, browser without cancelAndHoldAtTime, sound awake: clean |
| 06/B15 | kit/landing.ts (new), kit/letter-blocks.ts, worlds/first-words-sound.ts | Astra's timeline 252.73-253.18; logic: BLUM 4 knocks, ZORBLE (6) none | logic: 6 knocks and 4, none in the 26 s between |
| 07 | sfx.ts, main.ts | logic: audio clock ran through pause and hidden | logic: clock stands in both, goes on from the same instant |
| 08 | UI1's | - | logic: "waiting for the world to load", then opens |
| 09 | HA1's (film/cast.ts) | already in the before sources | clean |
| 10 | kit/soundscape.ts folkRun | logic: 8 loops run on while silent | logic: 5, 2 while silent, 8 when back |
- B14: two of the three jumps in Astra's tune.wav are both 482 samples into a 4096 block: the recorder's edges, not the game. The third (3.498 s) is unresolved.
- Sound data: passer-by steps, crowd laugh one by one, person sounds only when the bed is back. Not listened to by anyone yet.
- 05:54 an orphan of a run I had stopped held the timing lock about 40 s for one extra `early` at 844.
