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

## Second round, 23 Dec morning (the review of 9ba86a6: FS1-R1 to R7, R10)
Worker: Claude Opus 5.6 (`claude-opus-5-6`). Build b-8840055c8bb1 in `_scratch_review/fs1/game-a`; "before" = the sources of b-81ae2a00bac5 (what landed), `_scratch_review/fs1/before2-src`.

- **R3 the hand-over** (`film/lab-first.ts` `open()`, the `.vl-wait.open` rules; `opening-film.ts`: the voice ends over 1.3 s in place of .6): the light swells 5.5 times over 1.5 s ahead of the iris and fades only from .8 s on; the grains are thrown outward; the colours spread three times as wide and fade from .8 to 2.4 s, over the film's cream. The layer is taken out of the page after 2.6 s.
- **R4 the letters**: every character and both names, each in its own ink (`L.ink`, `L.name`). They take the lines' place in one step (.1 s after the key), before any has moved.
- **R5 the phone**: every size of the light is in `--u`, `max(1vh,6.4px)`: 64 % larger at 390 high, the same at 1080. Colours come sooner (half by 5 s, full by 16 s; it was .4 by 9 s, full by 26 s) and are a little stronger. Grains from .52u (3.3 px at 390).
- **R2 leaving the page** (`film/film-sound.ts` `lab()`): the lab's sound compares its clock with the picture's when the sound starts again and every .7 s; over .15 s apart, it is set anew from where the picture is. This also mends a sound device that starts late (seen: 5.5 s late on the busy PC, the whole typing 5.5 s behind).
- **R1 Continue**: `lab.lift()` tells the film when the light is let go; the room and the light's voice end over 1.1 s.
- **R7 the pause menu's touches**: mended rather than accepted (`sfx.ts` `ensure()`): the menu makes no sound of its own, so a touch no longer wakes a held clock. A volume being moved still does, on purpose (the world is heard at the new level for 2 s and its clock runs on for that long).
- **R10 the lean**: `LEFT` 12.6em -> 14.3em, so the longest line with its name stands in the middle.

### For the owner of index.html
In the inline style, `#loading i{... left:calc(50% - 12.6em) ...}` becomes `left:calc(50% - 14.3em)` (the caret before any script has come; without it the caret steps 92 px left at 1920 as the script arrives).

### Which build the first round's evidence is from
- `after/` escape-844, lost-844, lablost-844, first-844, settings-844, cont-844: b-e01d5e804069 (its guard files are the same as b-81ae2a00bac5's). blocks-844, pause-844, skip-844, folk-844, early-844: b-81ae2a00bac5.
- `before/` logs print the id of the build that hosted the run, not of the sources: the sources are b-60b1f2aeb3dd's (`FS1_SRC`). The same holds for `before2/` (sources b-81ae2a00bac5).
- `after/early-1920`: written 06:47-06:48 = final (e000.2, e009.2, e014.7, e019.4, e025.5, e027.7, e030.1, e033.0, e036.0, e038.3, e039.1, z-sky, the logs, sound.wav); written 05:26-05:27 = an older version (e000.0, e016.3, e022.3, e028.7, e030.5, e036.1, e042.0).
- `wait/`: w1920-0032, 28.6, 29.4, 30.5, 42.2, 42.5 (04:34) are the first design (grey letters, round dots, no colour); the rest are the version that landed; 0003 and 0014 (04:34 too) show only the lines, which are the same in both.
- `after/start-1920-film.jpg` begins at the third draft (24.8 s from the page's opening); `after/start-1920-film-first-20s.jpg` is the part before it, one frame a second, from the same film.
- `first-touch-log.txt`: the 68 and the 0. `away-log.txt`: the hidden page.

### A claim of the first round that does not hold
"Nothing stands unchanged for more than 1.2 s" was true only of the part after the key. Over the whole length of the same film (`_scratch_review/fs1/tools/still.py`) the typing stood still for 4.8 s (10.6 to 15.4 s from the page's opening, "So this one beats him a"); the film before it 3.6 s and 5.1 s; this round's film 2.1 s at the same place. It falls while the place is built and its shaders are compiled (marks 9.9 to 17.1 s). How much of it a player sees is not settled: near these stalls the browser's recorder also gives frames in the wrong order (this round's film shows "Does he" at 21.5 s, gone at 21.9, there again at 23.1). New row FS1-D2.

### Evidence of the second round (`quality/fs1/`)
- `after2/` = b-8840055c8bb1, `before2/` = the sources of b-81ae2a00bac5 (their logs print the host's id). RTX, High, shared card: early-1920, early-844, cont-1920 and the sheets `start-1920-film`, `handover-1920-film`, `start-844-film`, `continue-1920-film`.
- **The 844 runs of Start had the city held back** (`FS1_HOLD=40`: every .glb waits until 40 s after the press), so that the wait is met there at all.
- `handover-lab-page.jpg`, `wait-lab-page-844.jpg`: the lab page alone, headless, with the film's iris drawn by the probe.
- `final/` = the build after two more lines (Continue's lift waits for three quick frames, up to 2.5 s: at 1920 the dark went off in one jump; and `sfx.ts` asks for the sound again .6 s after the browser reports an audio error, FS1-D3).
- `continue-and-pause-log.txt` (`tools/probes/fs1-hold.mjs`, the film's own modules without the game, headless): Continue's sung notes 4 s after the light is let go, 6 before and 0 now; three touches on the pause menu moved the world's clock 2.38 s before and 0 now. `away-log.txt` (`fs1-away.mjs`), `first-touch-log.txt` (`fs1-touch.mjs`).

### State, 23 Dec 11:05
Final build b-6a274279a0f6; types clean. Still queued (`_scratch_review/fs1/run24.sh`, logs run24.log and run24-rtx.log): Continue at 1920 on the RTX, filmed into `_scratch_review/fs1/video/ac1920b`, stills in `quality/fs1/final/cont-1920`; Continue and pause on the Intel chip. If they were lost: `VL_LOOK=1 VL_VIDEO=E:/Projects/VibeLearn/_scratch_review/fs1/video/ac1920b node tools/probes/fs1-start.mjs E:/Projects/VibeLearn/_scratch_review/fs1/game-a/out quality/fs1/final 1920x1080 cont`. What to see in it: the dark lifts over about a second, not in one jump.
Done with `src/worlds/first-words-sound.ts` (MU1 may have it).

### New rows
- FS1-D2: the typing in the lab may stand still for 2 to 5 s while the place is built (above). Needs a camera on the screen, or a recorder outside the browser, to settle.
- FS1-D3: on the busy PC the browser gave up the game's sound twice during Continue at 1920 ("The AudioContext encountered an error from the audio device or the WebAudio renderer"), on the landed sources too; so Continue's RTX recordings have no sound from the wait. `sfx.ts` now asks for it again; not seen at work.
### Finished, 23 Dec 12:50
- **R6**: Continue filmed on b-6a274279a0f6 at 1920 on the RTX (`quality/fs1/final/continue-1920-film.jpg`, `final/cont-1920` with its whole sound: the light -43 to -51 dBFS, no audio error this time). The dark now lifts over about 1.5 s. The same run on the Intel chip at 844: `final/cont-844`. In both, no sung note is left after the lift.
- **FS1-D4**, found in that film: for about .3 s the saved beat's prompt ("call Mira") stood alone on the dark. Mended after it: the page's own words come back .7 s into the lift (`lab.lifting()`). Not seen in the game.
- The full-game pause runs (R7, Intel chip) were taken out of the queue after an hour: `continue-and-pause-log.txt` has the measurement.
- `film/film-sound.ts`: every changed line of mine carries (task FS1). HA1's hunks: `rising`, and from `arrival` to `whole`.
- For HA1, FS1-R9: the skip was pressed at film time 51.4 (eyes shut), Low tier, Intel chip, 844x390, b-81ae2a00bac5. The patches stand in the still 3 s after the skip (film time 63.4) and are gone 3 s later. The older sources show them too. Never looked at on High.

Final build, with FS1-D4: b-a19488b1a8c8 (types clean; fs1-hold.mjs run on it).

## After a new audio context (MU1-D2; for whoever keeps sound nodes) - 23 Dec, FS1
**In Chrome nothing has to re-attach.** When the browser gives the sound up (the console's "error from the audio device or the WebAudio renderer"), `src/sfx.ts` keeps
the SAME context: asking it to resume waits for ever, so it is moved to no device (`setSinkId({type:'none'})`), where its clock goes on unheard with
everything on it, and moved back once a second, empty context has shown that the device can be had. `audio().ctx` is the same object throughout.
**Only the rare case makes a new one**: a browser without `setSinkId`, or a context that somebody closed. Then `audio()` gives another context (its clock begins at 0) and
`onNewSound(f)` in `src/sfx.ts` is the one hook to use: `f` runs after the new context stands, so `audio()` inside it is already the new one. It returns its own "off".

| who | file | what it needs in the rare case |
|---|---|---|
| MU1 (or the owner) | `src/kit/soundscape.ts` | the one that matters: `ctx` and every bus are built once, `tick` builds only when `ctx` is null, and it returns while the old context is not running: the town and the score stay silent. It is kit code and takes `audio` as an argument, so give it a method (say `renew()`) that `main.ts` hands to `onNewSound`. It must forget: `ctx` (null), `lastT` (-1), `white`, `folk`, `lost`, `folkAsked`/`folkDone`, what is `playing`, the early room; and put the mood's and the place's levels again after `build()` |
| MU1 | `src/worlds/first-words-score.ts` | nothing of its own: it makes its score again when `scape.musicTap` is another node (`tap !== bus`) |
| VZ1 | `src/kit/voice.ts` | nothing: every line asks `audio()` anew. A line that was being said is lost |
| SD1 | `src/city/living-sounds.ts` | done by SD1 (line 35) |
| FS1/HA1 | `src/film/film-sound.ts` | done: it follows `onNewSound` (24 Dec). `src/film/saying-sound.ts` was not touched: it takes `audio()` once |
| the ride's owner | `src/city/wall-ride.ts` | `bed` is kept while the ride lasts: silent to its end, made anew at the next |
| nobody | `join-sound.ts`, `dream.ts`, `sfx.ts` itself | ask `audio()` each time |

**Changed by the first-key mend, 24 Dec.** On a page without `setSinkId` (plain http: the probes' `http://gpu.test`, a phone on the local network) `audio()` is null in
Chrome until the sound device answers, and `onNewSound` then fires for the FIRST context too. So the table's "rare case" is met there on every start. `film-sound.ts`
now follows `onNewSound`: what is asked of it later goes to the new context, and the lab's room is asked for again. `saying-sound.ts` was not touched.

## The first key never waits for the sound (first key) - 24 Dec, FS1
Fault: in Chrome `new AudioContext()` holds the whole page until the device answers, 10 s at most. It was made at the first key.
Mend, `src/sfx.ts`, marked `(task FS1, first key)`: with `setSinkId` the context begins on no device, its clock runs at once, and it moves to the device only after a silent
`<audio>` element shows that the device answers (waiting on that does not hold the page). Without `setSinkId` there is no context until then. Other browsers: as before.
`enumerateDevices` (SD1's proposal) does not serve: it answers from memory or not at all.

Tried with `tools/probes/fs1-hold-device.mjs` (own headless Chrome, a small page with `sfx.ts` and the settings only, Chrome's audio process held still before the page opens). One run of
each, full PC, log `_scratch_review/fs1/fk2.log`:

| | first key answered | longest stop at the key | sound |
|---|---|---|---|
| before (landed), device stuck | - | 10,022 ms | clock never ran, also after the device was let go |
| now, stuck | 2 ms | 13 ms | clock runs unheard, back on the device 13 s or more after it was let go |
| now, stuck, plain http | 2 ms | 14 ms | no context until the device was let go, then the clock runs |
| now, healthy | 3 ms | 13 ms | on the device between 1.4 and 4 s after the key |
| now, healthy, plain http | 3 ms (second key 45 ms) | 70 ms | clock runs within about 4 s |

Later stops up to about 600 ms in some rows (860 ms in the run before the mend): cause not known.
Not checked: the game itself, the RTX, a phone, a device that really fails, the film's late pick-up of the lab's room (type-checked only). A sound at the very first touch may be lost.
All of this ran on `sfx.js` alone; the lines it ran are those the reviewers read. **It lost the first sound**: the clock ran on no device from the touch on (FS1-R23), because Chrome
starts a waiting clock by itself when a sound is started after a touch. Mended in the next section.

## The first sound (a new round, after the review; FS1-R19, R21, R23, FS1-D6) - 24 Dec, FS1
New lines marked `(task FS1, first sound)`, `(task FS1, FS1-L1)`, `FS1-L3` (L1 is R19 and L3 is R21 in the ledger).
- `src/sfx.ts`: the clock is stopped by name at the first touch and goes when the context is on the device, so a sound asked for at the touch is played from its start, a little late. After 1.2 s
  it goes on unheard, as before, also if the move is still under way. While it stands, `canSound()` says no and `soundComes()` yes.
- Without `setSinkId` the effects asked for meanwhile are kept (12 at most) and played when the sound comes, if that is within 1.2 s (R21). `labRoom()` in `film-sound.ts` is asked again then.
- `stop()` in `film-sound.ts` forgets the lab and the room also when there is no sound yet (R19).
- **`public/silence.wav`**, new, 2,044 bytes: 2,000 samples of silence, 8 bit, 8 kHz, one channel, written by a few lines of Python's own `wave` module. It takes the place of the `data:` address, so
  `default-src 'self'` stays as it is. It is loaded once the page has loaded, before any touch; loading it is what makes Chrome start its audio process early. Before the page's `load` it must not be: `load`
  waits for it, and with a stuck device for ever (found with `fs1-hold-device.mjs`: the page did not finish opening in 30 s).
- **If a browser refuses a context on no device** (from reading, not tried): should the constructor throw, or the move to no device fail, `SINKS` is set to false and the next touch takes the way without
  `setSinkId`: the silent element asks, then an ordinary context is made. Before this round `ensure()` gave null every time and the game was silent.

Tried with `tools/probes/fs1-first-sound.mjs` (own headless Chrome, `sfx.js` alone, nothing played before, a very full PC: 7 GB of memory free to promise; numbers from there and no measure of a player's wait):
| text | page, key | result |
|---|---|---|
| landed before the first-key mend (`fs.log`) | https, nothing played before | 2 of 2 whole, but the page stood 5.4 and 5.8 s |
| first-key text as committed in 24140b5 (`fs.log`) | the same | 2 of 2 lost; on the device after 890 and 1,533 ms. By its cause it loses it also when the audio process is up: in `fk2.log`, "NOW well", the clock already ran on no device .3 s after the key |
| this round, before the last two changes (`fs3.log`) | https, key about 6 s after opening | 2 of 5 whole, on the device after 339 and 391 ms; two came at 2.9 and 5.9 s, one not within 8 s |
| the same | http, key after 10 s | 2 of 3 whole |
| this round, final text, b-49f2b62b928a (`run60.log`) | https, key about 12 s after opening | 1 of 3 whole, after 321 ms; the other two came at 2.8 s |
| the same, device stuck | https | keys answered in 2 ms, longest stop at the key 15 ms; clock goes on after about 1.2 s; back on the device after it was let go; the page finishes opening |
| the text before the last two changes, device stuck (`fk3.log`) | http | keys 2 ms, longest stop 14 ms; no context until let go, then the clock runs |
| final text, device lost (`run60.log`) | https | process stopped: same context, on no device about 1.6 s later, back on the device about 2.9 s after the loss. Without `setSinkId`, and closed: a new context, `onNewSound` called |

**Not measured on a quiet PC.** What decides is whether Chrome's audio process answers within 1.2 s of the key; here that often took longer, also twice when the page had stood open for 12 s. For the quiet PC (a
timed run, for a quiet window; compiled `sfx.js`, `kit/settings.js` and `silence.wav` in the folder named first), from `experiments/bellweather-arcade`:
`node tools/probes/fs1-first-sound.mjs ../../_scratch_review/fs1/mock https cold 10 6`

**When the device answers late, what do picture and sound do?** The picture and the game never wait: nothing in the key's handler or in the film waits for the sound, and `opening-film.ts` and `lab-first.ts` do not read
the sound's clock (from reading; the page's longest stop above is from the small test). The sound:
- For 1.2 s at most after the first touch the sound's clock stands. An effect of the hand (the click on Start) asked for then plays when it goes, so up to 1.2 s late. The move to the device counts in the 1.2 s.
- A cue of the opening film (its beds, voices, knocks), of the court's joins or of the living town asked for in that time is left out, not played late: `canSound()` says no while the clock stands. The town's
  saying asks at every frame, so it comes in where it is by then.
- The lab (its typing and the light's voices) is set ahead from where the picture is, and set again from there when the clock goes or has slipped by more than .15 s. Checked by reading, not in a run.
- After 1.2 s the clock runs with no device under it, in time with the picture. When the device comes, the sound joins in where the picture is; what had its moment before that is lost, not played later.
- One slip is left: the move itself holds the clock while it lasts (some 50 to 350 ms in most runs above, .9 s in one). A long bed or voice of the film already sounding then stays that much behind to its end; new cues are in time.

**The probes' address (FS1-D6).** `VL_ORIGIN=http://gpu.localhost` with `player.mjs` is secure and has `setSinkId` (tried headless, network off, files by `route`). Two things then differ from
`http://gpu.test`: `src/kit/say-line.ts:31` offers speaking, and the sound begins at the first touch (Playwright's `evaluate` counts as one). `fs1-local.mjs` can go through `openGame` for its second half (the device
lost in play), not for the first key: `openGame` opens Chrome with `--autoplay-policy=no-user-gesture-required` and asks the page (`waitForFunction`) before it gives it back, which is a touch. It would need two options:
the browser's own rule kept, and the page given back before anything is asked of it.

### The real game from 127.0.0.1 (FS1-D6): WAITING for its logic ticket
`VL_CHIP=intel node tools/probes/fs1-local.mjs ../../_scratch_review/fs1/game-a/out quality/fs1/local` (build b-49f2b62b928a). Nothing is claimed about the real game until it has run.

### Open rows
- Other browsers than Chrome: the old way, untried. A phone: untried. A device that really fails (not a stopped or stuck audio process): untried.
- A device that takes over 1.2 s after the first touch still loses the first sound. Not measured on a quiet PC.

## Third round, 23-24 Dec (review `qa/reviews/review-FS1F.json`)
| row | what was done | seen |
|---|---|---|
| FS1-D2 | the fault is the browser's own recorder, which kept old frames for about 5 s; `PACE` unchanged. The window's own picture, taken from outside the browser (`tools/probes/fs1-window.py`), shows every typed line on time in the same run (b-f1a03b0336cb, 1920, early Start). Its own longest gap is 2.5 s (8.65 to 11.18), so nothing is known of that stretch | `typing-1920-window.jpg` |
| FS1-D3 | nothing more in code; the sound recordings are listed below | - |
| FS1-D4, R18 | "call Mira" comes with the place, and the lift goes in steps, at both sizes (b-21f72a0f1f15) | `lift-1920-film.jpg`, `lift-844-film.jpg` |
| FS1-R13, R20 | `lifted(begin?)` in `src/film/lab-first.ts`; not in use until UI1's line below is in, and not tried | no |
| FS1-R14 | marks added | - |
| FS1-R15 | after a wait only, `src/opening-film.ts`: the mist thins from above from film time 8.5, its bottom keeps HA1's times. The city shows as the disc passes. The cloud's straight edge is faint at 1920, hardly there at 844 | `handover-1920-window.jpg`, `handover-844-window.jpg`; tries: `mist-start-tries-1920.jpg` |
| FS1-R16 | the point is smaller with a soft edge; the breath is in the halo | `breath-844-before-above-after-below.jpg`, `breath-1920-window.jpg` |
| FS1-R17 | the point fades as the disc opens | the handover sheets |

All sheets are in `quality/fs1/round3/`. The `start-*-film.jpg` sheets of earlier rounds came from the browser's recorder: what was said from them about stills in the typing is void.

### For the owner of src/title-first.ts (UI1), onContinue, about line 30
`act(g => { if (saved) g.resume(saved.at); lab.lifted(); });` becomes `act(g => lab.lifted(() => { if (saved) g.resume(saved.at); }));`

### Open
- **FS1-D5, new, seen once** (b-f1a03b0336cb, early Start, 1920, shared card): the film stood about 10 s in the mist (film time 9.7 to 10.7). It has the length of the sound hold above; that this is the cause is a guess.
- For FM1 (FS1-R11): a minute later, back at film time 8.3 at 1920, the cloud's straight edge is gone. It belongs to the cloud's first seconds.
- Sound recordings: both `before2` have none, `after2/early-844` has none, `after2/cont-1920` stops at 12.7 s, `round3` has only `cont-1920` (50.1 s). For a listener: `after2/early-1920`, `final/cont-1920`, `final/cont-844`. Nobody has listened to any of it.

## Shots for the joined run
On a new build (b-49f2b62b928a in `_scratch_review/fs1/game-a` holds this round), muted, 1920x1080 and 844x390, once from a secure address (`VL_ORIGIN=http://gpu.localhost`, or 127.0.0.1) and once from `http://gpu.test`:
1. Early Start by the first key, filmed with `FS1_WIN=1 node tools/probes/fs1-start.mjs`: the picture and the typing go on at the key; no 10 s stand in the mist (FS1-D5).
2. The lab's sound is there although the device answers late (gpu.test): record it, for a listener.
3. Continue, once UI1's line is in: the lift goes in steps and the game resumes under it (R13, R20).

### The row FS1-D7, for the ledger
| FS1-D7 | the first key press on a secure address (https, localhost), Chrome; `src/sfx.ts` as committed in 24140b5; headless, muted, `sfx.js` alone, a very full PC | sound | **The first sound after the first key is lost** The sound's clock starts at the touch on no device, and the real device comes later (890 and 1,533 ms after the key), so what was asked for at the key has already run unheard. 2 of 2 runs with nothing played before. The text before it kept the sound but made the page stand 5.4 and 5.8 s in the same test. | a player would notice: the click on Start and the lab's first sound | high (clocks read in the page; nobody listened; not tried in the game) | `_scratch_review/fs1/fs.log`; `tools/probes/fs1-first-sound.mjs`; `TASK-FS1-NOTES.md`, "The first sound" | Chrome starts a waiting clock by itself when a sound is started after a touch, whatever the code meant to hold back. The audio process being up beforehand does not save it (`fk2.log`, "NOW well") | FS1 | mended in the round after 24140b5, not yet reviewed; on a full PC the sound is still lost when the device takes over 1.2 s |
