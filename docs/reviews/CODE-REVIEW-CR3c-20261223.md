# Code review CR3c, 23 December 2026: sound, film, title, start-up

Model: Claude Opus 5.6 (claude-opus-5-6)

What landed after `d8fe79e`, read at `1a7e0b3` (`src/` and `index.html` are the same at `12ae1bd`). **Nothing was watched, heard, built or run.**
Paths are under `experiments/bellweather-arcade/`; line numbers are those of the committed files.

"Certain" means followed through the code from cause to effect. "Likely" means one step rests on something not measured here.
"To check" means the cause is in the code but the effect needs the running game. "Older" means the cause was there before `d8fe79e`.

## Faults, worst first

| id | file and line | what goes wrong, and when | how sure | smallest mend |
|---|---|---|---|---|
| CR3c-01 | `src/opening-film.ts:58-62`, `:189-191`; `src/main.ts:1343-1345`, `:1354` | **Escape during the black wait can lock the game until the page is reloaded.** Press Start early, wait in the lab's black, press Escape after the game's key listener exists (`main.ts:1354`) and before the film takes over. The first-picture wait after that line can last seconds. `pause(true)` stops the frame loop, and its card is invisible (`#app.vl-film > … visibility:hidden`). `play()` does not ask whether the game is paused: it starts and `holdInput` swallows every key and tap. The film moves only on frames, so it never moves, and Escape no longer reaches the game. The next key runs `skip()`, which takes the black off a still picture and changes nothing else. FZ1 made this wait long and visible. A second Escape before the film takes over undoes it. | certain (the path); how often is not known | In `play()`, wait while `#app` has `is-paused`, and ignore Escape while `vl-film` is on and the film is not playing. |
| CR3c-02 | `src/opening-film.ts:58-62`, `src/lab-scene.ts:138`; `src/main.ts:1369-1372` | **If the graphics are lost during the film or the lab's last shot, "Reload the game" cannot be pressed.** The loss pauses the game and after 6 s shows the button. The film's hold (and the lab's) still catches `pointerdown` and `click` on `window` first and stops them. If the context comes back by itself all is well. Older; same root as 01. | certain | In both holds, return at once when `#app` has `is-paused` or `#loading` has `data-held`. |
| CR3c-03 | `src/sfx.ts:20-62` (`tone`, `noise`, `osc`, `shaped`), called from `src/title.ts:112`, `:126` | **On a normal first visit, every sound the title made before the first touch plays at once at that touch.** Before a touch the browser keeps the audio clock at 0. The operators' typing calls `sfx.tick()` at every third letter, and each is set for time 0. By 20 s that is some 45 ticks together (counted from the chat lines and their pauses): a thump or a crackle on the first press. Older, but FZ1 puts the title up long before the game is ready, so more pile up. The game's play probe starts Chrome with `--autoplay-policy=no-user-gesture-required`, so its recordings cannot contain this. | certain that they pile up; loudness to check by ear, in Chrome without that switch | In the four makers, return when `c.state !== 'running'` (after `ensure()` has asked it to resume). |
| CR3c-04 | `src/film/film-sound.ts:111`, `src/opening-film.ts:171`, `:226`; `src/worlds/first-words-sound.ts:166`; `src/main.ts:1327` | **The lab's lines are silent for the whole load.** FZ1 had the room heard with the first line, before the city is built (`lab.began(roomNow)`). SN2 emptied `room()` and gave the room to the soundscape. The soundscape is stepped only by the game's frame loop, which starts after the load (`main.ts:1498`). So after an early Start, or with `title=0`, Gus and Pim type in dead silence and the room swells in just before the key. The title is silent too until the loop runs. `roomEnd()` is now dead code: `roomBed` is never set. | certain | Let `room()` make the one low bed again, and let it go (`roomEnd`) at the soundscape's first tick; or tick the soundscape from a small timer until the loop starts. |
| CR3c-05 | `src/film/film-sound.ts:154`, reached from `src/opening-film.ts:205` | **In a browser without `cancelAndHoldAtTime`, skipping the film stops the game.** `stop()` calls it unguarded; `src/kit/instruments.ts:61-62` guards the same call. After a skip the sky's beds are still in `live`, so `finish()` throws in the middle of a frame: `vl-film` stays on, `onDone` never runs, and the frame loop does not book its next frame. A film watched to its end is probably safe, because `live` has emptied by then. Older. | certain in the code; that Firefox lacks the call is from memory, to check | The guard `instruments.ts` uses: `cancelAndHoldAtTime` if present, else `cancelScheduledValues`. |
| CR3c-06 | `src/worlds/first-words-sound.ts:211-216`; `src/city/play.ts:1377`; `src/kit/letter-blocks.ts` (`settle`) | **Letter blocks click when nothing lands.** A landing is guessed from each block's height, rounded to 1 cm, over the audio clock's step. A block that settles shrinks and sinks at about .25 m/s, so its height moves in 1 cm jumps. Over a step shorter than 11 ms one jump reads as a fall faster than .9 m/s, then a stop: a landing. That is every settling block on a 144 Hz screen. Saying a word settles all the older blocks at once, and a block left alone settles after 5 s, so clicks come with the next word and again out of nowhere. Also, blocks are matched by their place in the list, and `crumble()` closes the gap, so a neighbour's height can read as a fall. The guess is older; SN2 gave it a harder sound and a separate gate for each block. | certain at 100 Hz and up (arithmetic); likely at 60 Hz, where the audio clock moves in uneven steps | Have `letter-blocks.ts` report a landing (where it sets `b.rest = true` or bounces) with its speed, and play `sfx.block` from that. |
| CR3c-07 | `src/kit/soundscape.ts:658-705`; `src/main.ts:1345`, `:1354` | **The game goes on sounding when it is paused or its tab is hidden.** Neither path touches the audio. The wind, the water, the held note and, since SN2, the people's murmur are loops with a standing level, so they carry on. If the tab is hidden during the film, its long chords play on while the picture stands, and on return the picture goes on without them. Older; the murmur makes it plainer. | certain for a pause and a hidden desktop tab; phones to check | Suspend the audio context when the page is hidden and resume it when shown. Whether the pause card should be quiet is a choice of taste. |
| CR3c-08 | `src/title-first.ts:28`, `src/title.ts:153` | **Settings pressed on the early title does nothing, then opens by itself when the load ends.** The press is kept until the game is ready, with no sign that it was heard. If the player presses Start meanwhile, Start replaces it, which is right. | certain | Write a line in the title's console at the press ("> settings: when the world is up"). |
| CR3c-09 | `src/film/cast.ts:268-274`, `src/opening-film.ts:196-200` | **Skip while he is being made and he keeps the look of wonder into play.** Between about 51 and 57 s his eyes are held `closed`. A skip jumps to 62.5 s; the frame rule turns `closed` into `wonder`, and the cue that clears it (`tie5`) is more than .5 s past, so it does not run. `end()` clears the look but not the expression. It holds until the next expression, usually the first making. Older. | likely | In `cast.end()`, call `v3()?.express?.(null, .8)`. |
| CR3c-10 | `src/kit/soundscape.ts:245-247`, `:674` | **Six murmur loops run for the rest of the session.** Each is a looping source with a filter and a panner. After the Warden the people are silent for good (`s.folk(0)`), yet all six go on being worked out. Nothing is heard; it is a small steady cost, most on a phone. | certain (never stopped); cost not measured | Stop and drop the sources once the share has been 0 for a few seconds, and start them again from their kept buffers if asked. |

## Questions (not shown to be faults)

1. **Full-screen canvases in main memory** (`src/kit/soft-canvas.ts`). Its comment says the page's canvases are small and mostly drawn once.
   `kit/air-letters.ts:168` and `kit/say-line.ts:33` are the size of the window (up to 2x) and are cleared and redrawn while speech is up.
   They now draw on the processor. Could this be part of LN1-D1 (script time per frame up, cause unknown)? An A/B with
   `willReadFrequently: false` on those two would tell.
2. **The lab's last shot** (`src/lab-scene.ts:54-91`) repaints a 1024x640 canvas with blurred shadows every frame and sends it to the card. Since
   LD1 that is on the processor too. Is it still smooth on a phone? Painting it 10 times a second would look the same.
3. **The film's 12 s limit** (`HOLD.most`, `src/opening-film.ts:52`). If the programs are not linked by then the film goes on, and `drawOnce`
   (`cast.ts`) runs whenever they are, in the middle of the flight. Does that happen on a slow machine?

## Looked at and found sound

- Early Start and early Continue: a press is kept once, answered once, and the title's timers and loops are cleared.
- `lab-first.ts`: the lines are CSS alone, so a held page does not stop them; `first-paint.ts` has a way out for a hidden tab.
- A failed load of the world shows its message over both the title and the black (`data-held`).
- `uploadAhead` and `warmPage` stop at the first picture; the early shadow warm-up stops at the first `warm()`.
- The seal's push and setback: each push is let go before the next sound, and the loss and its last push in one frame are handled.
- The seams of the looped noises, the starts of the gains, and the birds' chirps (SN2's mends) read right.
- The last picture gives the sound back: the quiet, the bed, the room and the music are all released.
- Skipping the film cancels the pending breath and the film's cues.

## Read

- Whole: `src/sfx.ts`, `src/kit/soundscape.ts`, `src/kit/voices.ts`, `src/worlds/first-words-sound.ts`, `src/film/film-sound.ts`, `src/film/lab-first.ts`,
  `src/film/track.ts`, `src/opening-film.ts`, `src/title-first.ts`, `src/first-paint.ts`, `index.html`, and `kit/load-ahead.ts`, `page-warm.ts`, `post-warm.ts`,
  `shadow-warm.ts`, `bone-floats.ts`, `soft-canvas.ts`.
- Nearly whole (very long lines cut): `src/title.ts`, `src/lab-scene.ts`, `src/film/cast.ts`, `src/kit/letter-blocks.ts`.
- In part: `src/main.ts` (the compile and first-picture steps, the loop, pause, input, context loss, the title), `src/first-run.ts` (phases, the Gate, the
  end, start and tick), `src/story.ts` (`start`), `src/painted.ts` (the warm-up lines), `src/worlds/first-words-film.ts` (first half), `src/kit/air-letters.ts` (its canvas).
- The changed lines of `src/style.css`, and CR2, the defect ledger and the task notes of SN2, FZ1, LD1, SB1 and SM1 by search, for overlap.

## Not read

- `src/film/gathering.ts` and `src/film/set-pieces.ts` (unchanged since `d8fe79e`).
- The camera changes in `main.ts` (CM1): seen in the diff, not reviewed.
- The rest of `style.css`: its layouts were not worked out at each screen size.
- `src/kit/instruments.ts` beyond a few lines, `src/kit/voice.ts`, `src/kit/program-gate.ts` beyond its timers, and the `tools/` files.
- Other workers' uncommitted edits.
