# Task MU1: the score

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-MU1.md`. Started 23 Dec 2026.
Scratch: `_scratch_review/mu1/` (build copy `game-a`: its `node_modules` and `public` are links, never remove it recursively).

**Nobody has heard any of this.** It was written and balanced by calculation, numbers and pictures. Since 25 Dec 2026 it plays in the shared game (`score=0` on the address turns it off).
A phone's speaker was not tried. An outside listener should judge it before it is wired.

## 26 December, night: the film against the morning, W1225-SUP-01 (claude-opus-5-6)

**Where it came from.** The film, the title's room and the morning all go through the same last stage (`LOUD`, `src/sfx.ts`): no bus misses it. The score has a second lift of its own before that (`RUN_SCORE.loud`, +9 dB and drawn together);
the film's cues had none and are written small (gains .02 to .08). So quiet sources: the sung passages stood 13 to 20 LU under the morning; silences account for little. The blow in the paving was already at the morning's level.

**The mend.** `src/worlds/first-words-film.ts` `sound: { lift: 10, strike: 6, hold: .5 }`; `src/film/film-sound.ts`: every cue goes through one plain gain (`lift`, dB), no compressor; the blow in the paving gets `strike` dB instead;
the voices of the stars let go `hold` s before it lands (they went .14 s before). The morning comes in 1 s earlier after the film, under the child's laugh, growing from 9 dB under over 2.4 s (`RUN_SCORE.morning.early`, `.grow`; play option `grow` in `src/kit/score.ts`, on gain nodes of its own).

**Why that pair.** The first (11.5, 3) left the blow only 3 dB over the stars. The last stage holds peaks, so part of what the blow is given is taken off again: from 3 to 6 its loudest .4 s gains 1.7 dB, from 6 to 9 1.1, from 9 to 13 .9 (`tools/probes/mu1-strike.mjs`, nine pairs).
At 3 dB it was mostly too little level, not the last stage. The held breath takes the .4 s before the blow from -20 to -30 and costs nothing.

**Measured** in the game, `tools/probes/mu1-film.py`, LUFS; all laid on the blow, which is heard in each. "Before" is JB1's recording; takes 3 and 4 are the first pair (b-53ac55df691c), take 5 the final one (b-7e3d8c35a741), 844x390:

| | before | take 3 | take 4 | take 5, final |
|---|---|---|---|---|
| film, what sounds | -34.5 | -24.5 | -24.5 | -25.6 |
| morning, first 60 s, what sounds | -20.2 | -20.3 | -20.3 | -20.4 |
| stars / the blow (1.5 s) | -33.6 / -22.3 | -24.0 / -21.2 | -23.8 / -21.1 | -25.1 / -18.8 |
| the blow over the stars | +11.3 | +2.7 | +2.7 | +6.3 |
| its loudest .4 s over the stars | +16.7 | +9.6 | +9.8 | +12.7 |
| true peak, film / morning | -8.2 / -5.9 | -6.4 / -5.8 | -6.1 / -6.0 | -5.5 / -5.7 |
| 3 s before to 3 s after the hand-over | +18.8 dB | +1.8 | +1.5 | +1.2 |
| largest step between seconds within 3 s of it | 17.5 dB | 4.0 | 4.1 | 3.8 |

- Offline render of the final pair: film sounding -25.4, morning -20.3, the blow +7.6 over the stars, hand-over +1.5 dB, largest step 3.1.
- (The blow's row used to be read from the hand-over backwards; a stall after the blow moved it. `mu1-film.py` now reads it from the film's own clock.)
- The key when the city is late (F2) was 7 dB over the on-time key; turned down to stand level with it.
- The film again without a reload: what played before is stopped and the morning comes after it as the first time (`first-words-score.ts`).
- Take 4's freeze near film 58 to 60 did not come back in take 5 (film clock steady to .3 s from second 10 on). Take 5's score dropped 5 notes on the shared card (take 4 none).
- Take 1 is older than the last step; take 2 is void (the harness's key passed the film).
- **The town's saying (FM1: bells, the crowd's words) is not in the game**: nothing calls `buildTownSaying` or `roomForSaying`. In a render with it (`film-saying`) it stands at about -24.6 at its own level, which fits; it is not on the film's new gain and should stay off it.

## 25 December, night: five cues and the leads (claude-opus-5-6)

Order of 21:15. Nobody has heard any of this. Measured by `tools/probes/mu1-cues.py` on renders of the score alone (`_scratch_review/mu1/cue-before`, code as committed; `cue-after3`, final notes).
The new render case `pages` plays the shut place as the game does (bare notes, her page over them, bare notes, the further page). Onset: spectral change at the cue against the strongest in the 8 s before it.
"Alike": the weights of the twelve notes of the octave before and after the cue (1 = the same).

| Cue | | RMS dB, 1 s before | 1-2 s after | lowest .1 s | onset | alike |
|---|---|---|---|---|---|---|
| her page read | before | -20.1 | -18.9 (then -24.9) | -49.0 | x1.02 | .75 |
| | after | -20.1 | -17.0 (then -17.5) | -23.3 | x0.92 | .63 |
| another page | before | -19.8 | -23.9 (then -38.7) | -69.1 | x0.97 | .77 |
| | after | -19.3 | -16.4 (then -18.7) | -21.7 | x0.85 | .21 |
| broken off, 1st | before | -16.6 | -20.9 | -29.8 | x0.86 | .36 |
| | after | -16.0 | -26.8 | -35.4 | x1.51 | .31 |
| broken off, 2nd | before | -15.5 | -17.9 | -29.5 | x1.68 | .37 |
| | after | -16.0 | -24.4 | -34.5 | x2.39 | .72 |
| gives way | before | -14.5 | -16.1 | -21.4 | x1.17 | .91 |
| | after | -14.4 | -12.6 (first .3 s: -19.0) | -20.1 | x2.33 | .67 |

- None of the five was a clear change before. Pages: no new instrument; they grew quieter. Breaks: 2 to 4 dB down, no gap. Giving way: the same notes as the exchange it ended.
- Now: **pages** her harp (it has her tune in the morning; nothing else in the shut place has a harp), an F chord turned over, her tune at half pace without its last note. Her page is a change of instrument and harmony, NOT a stronger onset.
  **Breaks** what plays is gone in .12 s (was .5), his next note begun and choked, a damped chord, about a second of only the hall, then the held note. **Giving way** .3 s of breath, bass from E3 to D2, harp up to F#6, E minor to D major, louder.
- Its brightness still falls (640 to 468 Hz) because of the bass, though the top note is higher.
- **Leads** (`hand` in `score.ts`, `TOUCH` and `lead` in `instruments.ts`; every line with the role `tune`, so the morning's and the pool's tunes too): strength follows height and length with a wander; long notes late, short ones a little early;
  a touch of dark noise at the start (computed); bow and horn start under the pitch, swell and give. Spread of strength: bow 12 to 17 %, horn 7 to 15 %, chime 6 to 13 %, bow at the Gate 7 to 14 %.
  The shut place's felt: 13 % before counted the old pages' notes too, 10 % now is its own line alone, so those two do not compare.
- My first touch was far too strong (full-band clicks, a hiss under the bow; seen in the pictures of `cue-after1`) and was taken down.
- Whole level (walk render, score alone): -18.3 to -18.0 LUFS, peak -5.1. The page's stretch -22.5 to -20.8 and the further page's -24.8 to -22.7: about 2 dB up, mostly because they no longer die away.
- The further page's music was skipped for good if her page's was still playing when he passed it; her piece is longer now (15.5 s, was 10), so it may now come in over it. Compiled and in the build; not rendered or seen in play.
- `tsc` clean, built (b-3ab3cffbde47, the final code), started twice on the logic lane: the morning plays. Notes dropped by the end of the start on the slow chip: 31 and 51 (33 at 18:30, before these changes); they stay at that number once it runs.
- Listening files: `quality/mu1/cues-20261225-night/` (eight, `sheet.txt`), the code before under `earlier/`.

## 25 December, evening: after Gemini's review (G1225-01 to -05)
Written by claude-opus-5-6. Nobody has heard any of this; every number is from `mu1-render.mjs`, same script before and after.
- The giggle, birds and babble Gemini heard are real, and none is the score: the `walk` render has the film's and the place's own sounds in it.
- G1225-01, the level. New `src/kit/loudness.ts` (rumble cut under 38 Hz, a lift, quiet and loud drawn together, a ceiling), used on the whole game's sound (`LOUD` in `src/sfx.ts`, +7.5 dB, ceiling -1.6)
  and on the score (`RUN_SCORE.loud`). Spoken clips x1.6 -> x1.05 in `src/kit/voice.ts`, so they end about 4 dB louder, not 7.5. The low strings have more between 200 and 800 Hz.
- G1225-02, the seal. Three written exchanges (a pulse and two notes; walking, three notes; the whole line). Each breaks off on a struck chord that rings (`broken`), the last on one that carries a note to his voice (`gives`).
- G1225-03, the taking. `taken()` is one held tone that lifts .45 of a semitone and stops; seven, one every .64 s; each talker goes silent as its tone begins (`soundscape.ts` FOLK has a seventh). The low note under the scene, a D that sank, is now a level E above it.
- G1225-04. `bare`: the shut place has his tune's notes one at a time. G1225-05: `chase` and `caught`, which lands within a quarter of a second of the catch.
- His tune: `TUNE`, eight bars, E G A then F sharp (the raised fourth). Whole in the morning, resting on E; bare in the shut place; upside down at the pool, a piece an answer (`mirrored`); whole and up to the C at his first word; wide on the wave with a `crest` when he is near the top; asked by horns and answered at the Gate (`gate`).
- The chops at 323, 343 and 360 s: the crack in `sfx.fracture()`, with the music falling 14 dB within a second under it. The crack is softer (.36 to .2, 2 ms) and the chord lands with it; the music now stays within about 5 dB for 2 s.
- The townspeople's talk under the Warden: 1.7 -> 7, so -28 to -34 LUFS (it was about -50).
- Largest jumps in the walk render: 360.4, 342.6, 323.2 s the stone's crack; 69.4 s a glass thing made; the next (52.3, 37.7 s, five times smaller) the felt piano's own strokes. No cut notes among them.
- For listening, score alone: `quality/mu1/score-20261225-*.mp3` and `score-20261225.txt`. The whole walk's numbers: `quality/mu1/walk-render-20261225.txt`.
- New made sound: `drum`. Most players at once 71 (was 49): not measured on a phone.
- Fault of mine: the probe's stand-in for the play lacked `world`, which `tickLivingSounds` reads, so the walk render stood still from 17:08 to 17:58. It now ends at the first page error.

## 25 December: switched on in the game
- Wired by `tools/probes/mu1-wire.py` (compares each file again as it writes): `src/worlds/first-words-sound.ts` (the chooser, called on every sound tick), `src/worlds/first-words-score.ts`,
  `src/run/wall-way.ts` (one line in the ride's tick). Type check of the checkout: exit 0. Start check on the Intel chip: build b-01c3cb65c20d, before the last two mends below.
- What plays where: title and film their own sound; `morning` from the film's handing over; nothing from the Warden to the shell; `page` after her page is read; `farther` past the gap; `pool`; `seal`;
  `word` at his first word aloud; `wall` on the ride; `word` again, lighter, at the Gate; nothing in the lab.
- MU1-D3: the ride tells a height of 0 on the lake, so the piece ended before the lanterns and was silent under them. Mended; new section `still` there, his four notes one after another (`wallMusic(k, calm)`).
- MU1-D4: Continue after his first word left the Gate without music. Mended in the chooser. By reading.
- MU1-D5: one who rides without having spoken: the hold let go of for the ride was taken for his first word. Mended. By reading.
- Older music that stays on purpose: Mira's written theme over a quiet chord of the morning; the Warden's, while the score is silent. The warm theme over the last picture is off while the score is on.
- Left out: the town's murmur coming back at .4 after the shell, and the shell's closing swell. ST1's emptied court owns that quiet now.
- SD1's `tickLivingSounds(dt, s, materialOf)` is called in `runSound` right after `clock += dt;` since 16:20.
- Settled: R4, R9. R6: the rendered `walk` still has the scene's old times.
- The recorded walk: `tools/probes/mu1-record.mjs` (with `mu1-tap.js`; feel-frames' way without stills), then `mu1-mux.py` (sound and picture into one file).

## To land (unwired) (23 and 24 December, history)
Paths from `experiments/bellweather-arcade/`. Nothing in the game imports the score yet, so landing this changes nothing a player hears.
**Name the files; do not add `quality/mu1/` as a folder: it also holds seven WAVs, 155 MB, which stay out of git** (`mu1-render.mjs` makes them again).
- New: `src/kit/score.ts`, `src/worlds/first-words-score.ts`, `tools/probes/mu1-render.mjs`, `tools/probes/mu1-small.mjs`, `tools/probes/mu1-build.sh`, `tools/probes/mu1-logic.mjs`,
  `tools/probes/mu1-living.mjs`, `tools/probes/mu1-living.py`, `tools/probes/mu1-lost.mjs`, `TASK-MU1-NOTES.md`.
- New, pictures and numbers: `quality/mu1/*.jpg`, `quality/mu1/*.txt` (seven each: morning, page, pool, seal, word, wall, walk).
- **NOT in this list.** Not in git (supervisor's choice, 25 December): listening copies; tools/probes/mu1-render.mjs makes them again: `quality/mu1/morning.ogg`, `page.ogg`, `pool.ogg`, `seal.ogg`, `word.ogg`, `wall.ogg`, `walk.ogg` (9.4 MB in all).
- Shared file with my lines: only `src/kit/instruments.ts`, lines 175 to 298, one block at its end (124 lines: 123 marked `(task MU1)` and the empty line before them).
  No older line was changed or removed (`git diff --numstat`: 124 added, 0 removed).
- NOT touched: `src/worlds/first-words-sound.ts`, `src/first-run.ts`. Their changes are written below and wait for a listener.

## Resume here
- `src/kit/instruments.ts` (block at the end): nine computed instruments and a hall. `src/kit/score.ts`: the player of pieces.
  `src/worlds/first-words-score.ts`: the pieces, their levels, and `runScore`, which chooses what plays from the run's real states.
- `node tools/probes/mu1-render.mjs src quality/mu1 [tune morning page pool seal word wall]`: a WAV, picture and numbers each.
  The walk needs the wired sources: `bash tools/probes/mu1-build.sh src`, then the same with `../../_scratch_review/mu1/game-a/src ... walk`.
- `bash tools/probes/room.sh 4 bash tools/probes/mu1-build.sh full`: the build copy, wired. `VL_CHIP=intel node tools/probes/mu1-logic.mjs <copy> <out>
  --from scene --to seal`: the level played while the score's choices are written beside the real states (`score.txt`).

## One thread
The film sings E G A and leaves out the C. The morning keeps saying E G A and turns away from the high C. Mira's tune, on the harp in the
morning's `play`, is the one that lands on C. After the loss her tune is remembered without its last note. In the last exchange at the seal he climbs E G A B, the
note under the C, and no further. The C comes when his voice does ("First Word").

## For the listener
Please play `morning` first, then `walk`; the others after. Nobody has heard any of it. Each is in `quality/mu1/` as `.wav` (48 kHz, 16 bit; stereo, the walk
mono) and as `.ogg` (the same take, small), with a picture (`.jpg`: notes by instrument, spectrum, loudness) and numbers (`.txt`). Set the volume so that the film's
speech would be comfortable: speech in the game measures -19 to -17 LUFS, and every piece is meant to sit well under it, at the level it has here.

| file | length | wav | ogg | where it plays | it should feel like |
|---|---|---|---|---|---|
| morning | 3:16 | 37.6 MB | 2.30 MB | from the film's lens coming down until the Warden comes | a wide warm day with nobody hurrying you |
| page | 0:20 | 3.8 MB | 0.18 MB | the empty court, her page found; from 13 s, once more past the gap | she was here |
| pool | 2:10 | 24.9 MB | 1.49 MB | beside the water he reads, perhaps for ten minutes | company that asks nothing |
| seal | 1:14 | 14.2 MB | 0.81 MB | three exchanges with what holds his voice | his effort, one note held against sinking words |
| word | 0:58 | 11.1 MB | 0.62 MB | his voice comes back; again, lighter, at the Gate | the breath he was holding, let go |
| wall | 1:32 | 17.6 MB | 1.11 MB | riding the wall of water: up, along, down | the one place it all opens |
| walk | 7:57 | 45.8 MB | 2.85 MB | the whole level by a script's clock, with town and effects, no voices | that these belong to one place |

What I most doubt:
- **morning**: (1) the piano and harp are computed and may sound it. (2) All the pieces have almost nothing above 8 kHz (more than 60 dB down): warm, or muffled?
  (3) At 21 s of the walk it comes in about 5 dB over the film; at 96 s the full `play` part (-31.5 LUFS) may crowd speech. It comes round at about 142 s: is that a seam?
- **page**: (1) does the tune seem to stop before its end, or only to stop? (2) is the trace at 13 s hers, or a stray sound?
- **pool**: (1) the glass sound at 440 and 590 Hz is nearly a pure tone: does it whistle or tire the ear? (2) is it so quiet that it is only a hum? (3) left without an
  answer it now thins from 90 to 300 s: does it still keep company at the end? That is not in the file (`mu1-render.mjs src <folder> long` makes seven minutes of it).
  (4) in the file, from about 97 to 101 s, one glass note is alone: rest, or a hole?
- **seal**: (1) the strict pulse may be an alarm or a machine, which would be the Warden's side. (2) the E against F in the second and third exchange is meant to lean; is it
  only sour? (3) is the third big enough?
- **word**: (1) a jingle, if the chime is too bright. (2) is the rest before the last note felt?
- **wall**: (1) mush at the top, 30 to 58 s (up to 49 buffers at once). (2) the strings' tune as an organ. (3) at -20 LUFS in its loudest second it is nearly as loud as speech.
- **walk**: the joins at 21 s (film to morning), 82 to 86 s (Mira's theme over ours), 142 s (he comes), 379 s (his voice).
- **Loops**: the held sounds are 5.5 s loops made to join exactly, and the check for jumps found none in the pieces; a slow regular shimmer every few seconds would be the loop heard.

### The small form
- The game loads none of these files: it computes the sounds and plays the notes from code. The takes are only for listening, so git needs the code, the pictures and
  numbers, and the seven `.ogg` (9.4 MB in all, against 155 MB of WAV). The WAVs can stay out of git; `mu1-render.mjs` makes them again.
- `.ogg` is Opus, 96 kb/s for a pair and 48 for the walk, made by `tools/probes/mu1-small.mjs` with Chrome's own encoder and decoded again to compare: same length, level within
  .02 dB, the difference 22 to 27 dB under the music. By numbers that is a normal loss for this rate; whether it can be heard is for the listener, who should use the WAV if unsure.
- 22 kHz would cost the six pieces nothing that matters: what lies above 11 kHz is 63 dB or more under the whole. In the walk it is 39 dB under (wind and water), a little air lost.
- One channel would cost something: the sides are only 5 to 9 dB under the middle, so the width goes, most in the pool and the wall (1.3 and 1.1 dB quieter too). Keep the pair.

## How things meet
- **The film's last chord** has A, C, E and G in it. The morning's first four seconds hold those same four; then one low F opens under them.
- **Mira's theme** is at 132, the morning at 66 over the same five notes. While hers plays, our tune is silent and what moves is at .12; it comes back over 2.4 s.
- **The Warden's coming**: tune gone in .6 s, moving parts 1.6 s, the bed's chord held on and thinned over about 7 s. The run's own `hold(.1, 2.4)`
  is quicker than that, so in the level most of the thinning is lost until the line below is changed.

## `src/worlds/first-words-sound.ts` (free for MU1 since 23 Dec; NOT edited: the wiring waits for the listener) (six changes; `tools/probes/mu1-build.sh` makes them in the copy, word for word)
1. `import { runScore, wordSoon } from './first-words-score';` and in `runSound`, first thing: `clock += dt; runScore(s, dt, FILM.cast.handover.at);`
2. The Gate: take out `s.theme('first-word', 'warm', { level: .48, delay: 1.3 });` (the score has it).
3. `s.trim(1 - RUN_SOUND.sealTrim * sealK, 1);` (was `1 - .9 * sealK` for the music).
4. The town's murmur in after/gate/end, in place of `{ folkK = 0; s.folk(0); }`: nobody while the shell stands, `.4` far off once it is open, all of it with his voice.
5. In the scene's route: `if (name === 'swell' && P?.trap?.state === 'closing') return ['swell', [2.2]];` (the shell closing, heard).
6. `cadence` and `chime` return `null` while `wordSoon()`: his four notes are coming.

## For the owner of `src/run/warden.ts` (these lines were in `src/first-run.ts` before the split)
- `hold(.1, 2.4)` (line 159) at the Warden's coming: about `hold(.1, 7)`, so that the morning thins and is not cut.
- `hold(.45, 3)` (line 232) after the loss may stay (the score makes up for exactly .45, `RUN_SCORE.heldAfter`) or become 1; if it becomes another number, change `heldAfter` too.

## For package RD1 (the ride on the wall of water, LW1's, behind `?wallride=1`)
- `import { wallMusic } from './worlds/first-words-score';` (by the caller's own path) and `wallMusic(k)`: k is how high he is, 0 at the foot, 1 at the top. Checked in the source 23 Dec.
  Call it every tick while he rides. Any k above .005 starts the piece (2.5 s in); k opens the harp and bass into strings, horns, voices and the tune.
- **Call `wallMusic(0)` once when the ride ends**, also when it is cut short: that brings the landing. Without it the wall plays on.
- It is heard only while the run's phase is `after` or `gate`, and only once `first-words-sound.ts` calls `runScore` (change 1 above, not made yet). Until then the call is harmless and silent.

## For the owner of `src/kit/soundscape.ts` and `src/main.ts` (MU1-D2, the rare case: a NEW audio context)
**In the checkout since 24 Dec 02:34** (`src/kit/soundscape.ts` lines 259 to 261, 266, 552 to 561, 563, 564; `src/main.ts` lines 85 and 1009), type check exit 0 before writing. It was tried only in my build copy. Tried on 24 Dec: without it the town, the score and the steps stayed silent, with it they came back (State).
- `src/main.ts`: import `onNewSound` from `./sfx`; after `const scape = … createSoundscape(…) : null;` add `if(scape)onNewSound(()=>scape.renew());`
- `src/kit/soundscape.ts`: the graph part of a murmuring person moves out of `askFolk` into `hangFolk(i, buf)` (same lines), `renew` is added to `api`, and before `const api`:
```ts
const renew = () => {
  if (!ctx || !audio()) return; const want = { ...susWant };
  lastT = -1; heldAt = -1e9; slotUntil = 0; noteAt = -1; if (thinAt >= 0) thinAt = 0; white = breathNoise = early = null;
  playing = null; retired.length = ringing.length = 0; lastStart.clear(); themeCount.live = []; themeCount.held = []; if (pending) pending.asked = -1;
  for (const k of Object.keys(sus)) delete sus[k]; for (const k of Object.keys(susWant)) delete susWant[k]; for (const l of live) l.gain = l.oscs = l.key = undefined;
  build(); folk.forEach((f, i) => hangFolk(i, f.buf)); for (const id of ['thin', 'warm', 'room'] as const) if (want[id]) setSus(id, want[id].k, want[id].tc);
  if (mood) { droneOsc.frequency.value = mood.root / 2; droneGain.gain.setTargetAtTime(mood.drone ? LEVEL.drone * mood.drone : 0, now(), 1.2); }
};
```
- My own part, already in `src/worlds/first-words-score.ts`: the score was made again on a new bus, but the morning (and the seal and the wall) did not begin again, because it
  thought it was already playing. It begins again now. (FS1's table says the score needs nothing: that was not so.)

## Found
- MU1-D1: `sn2-lab.mjs` renders after the soundscape has disconnected a finished theme, so any theme that ends inside a scene is missing from its WAV
  whatever the game does. "First Word is absent from the Gate" may be partly this. Not checked in the game.

## Numbers (final takes, 23 Dec)
| piece | secs | peak dBFS | clipped | LUFS | quietest s | loudest s | players | oscillators | jumps off a note | late | MB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| morning| 196| -15.8| 0| -33.4| -121 @193| -27.7 @95| 29| 2| 0| 0| 18.3 |
| page| 20| -20.6| 0| -35.4| -121 @12| -34.1 @4| 6| 0| 0| 0| 1.9 |
| pool| 130| -21.9| 0| -37.5| -121 @127| -32.2 @93| 23| 2| 0| 0| 12.3 |
| seal| 74| -15.9| 0| -30.9| -121 @71| -25.4 @57| 38| 2| 0| 0| 8.3 |
| word| 58| -13.8| 0| -28.2| -121 @55| -23.1 @39| 37| 2| 0| 0| 16.3 |
| wall| 92| -10.1| 0| -24.6| -42 @4| -20.1 @39| 49| 2| 0| 0| 15.6 |
| walk| 477| -11.1| 0| -30.6| -121 @1| -20.1 @428| 47| 61| 10 @59.40 69.40 323.22 342.62 360.42 59.40| 0| 27.8 |

Spoken clips as the game plays them measure -19 to -17 LUFS; the film's last board -39.8 with its wind and effects.
The walk's oscillators and its few jumps are the game's own effects (its made-thing knocks and the seal's breaks), not the score's.

## State
- **Review (`qa/reviews/review-MU1-1.md`), mended 24 Dec in my own files, type check exit 0; tried in Node with a stand-in run (`_scratch_review/mu1/dryscore.mjs`), not in the game:**
  R1 a kept game after the Warden asks for the pool, seal, word and wall sounds (no note without a sound; 2 before). R2 the held sounds are worked out a partial at a time: the very same
  sounds, longest stroke 18 and 45 ms against 101 and 310 before, on this busy PC. R3 the comment tells the true size. R7 a second morning forgets the first run by itself. R8 the pool does not start once the seal is won.
  R5 went with `renew` in the checkout. Left: R6 (the walk take has the scene's old times; to be made again when HP1's are fixed), R4 and R9 (they went with SD1's and FS1's files, not mine).
- **HP1's longer wait before the Warden:** no new tail is needed. The bed is written to thin over 7 s, but `hold(.1, 2.4)` in `src/run/warden.ts` (step `stop`) takes the music down in about 2.4 s.
  With `hold(.1, 7)` it lasts to about 4.5 s, when the quiet itself takes the music, and he comes into the silence after it. That line is not mine. Reckoned from the code, not heard.
- **24 Dec 00:02: type check clean** (`tsc --noEmit`, exit 0) on my copy's `src` refreshed from the split checkout at 23:55, with my six changes, SD1's three lines and the
  soundscape mend in it. All the wiring places are still there after the split. The copy's `out/` is still the 21:15 build with the mends put in: the queued run uses that.
- **The combined logic run ended 24 Dec 01:44** (Intel chip, build b-2cbeb0dbd3c8 with the mends put into its out/; all four parts exit 0). Numbers only, nobody listened.
  - **What the game chose** (`_scratch_review/mu1/logic9/score.txt`, on the stand-in clock, played from the Warden's scene to the lab): nothing through the scene, the loss and the shell;
    `pool` when the ring opened, .24, .46, .68 with each answer, stopped at the third; `seal` with one, two, three and the held note between; silence when it is won; `word` in the Gate, stopped
    by the lab after about 6 s. All as written. NOT seen: `page` (this start has it read; seen in the 10:55 run), `farther`, `wall`, and the lighter `word` at the Gate.
  - **The sound lost, audio process stopped** (`lost.log`): the clock stood about 14 s, then a NEW context came; the town and the score came back without a touch or a reload, and the steps when he
    walked. The score's first 3 to 4 s after that are empty (its sounds are being computed again).
    This was NOT the usual path: no `setSinkId` showed in the log. The probes serve the game from `http://gpu.test`, and as I know it Chrome gives `setSinkId` only to secure addresses (https, localhost).
    So **the move of the same context to no device and back is still not seen in the real game.** Every probe run through `player.mjs` gets the new-context path instead.
  - **Context closed** (`lost2.log`): without the soundscape's `renew` 16 s of silence from score, town and steps with the clock running, also while he walked; with it all three came back.
  - **SD1's check**: in `TASK-SD1-NOTES.md`, "From MU1, 24 December".
- Done: all pieces and the walk rendered and their pictures looked at; `npx tsc --noEmit` clean; the wired build copy built.
- First run in the real game (logic lane, 23 Dec 10:55, `_scratch_review/mu1/logic/score.txt`): the morning begins at film time 61.3; his things raise it
  (.3, .39, .48); it goes to `play` with the page loose; it leaves the moment the Warden's scene begins and nothing plays through all its steps; her page
  begins 1.7 s after it is read. No note was late or dropped. The run then stopped in the shell part: `tools/wholerun.mjs` waits for the shell to
  be `closed`, and in this build it goes from `closing` to `opening` by itself. That is the game or the route changing under other tasks, not the score.
- When the page itself stands still for more than about a second the music runs dry and picks up again ("held up"): 24.8 s once on the Intel chip, while
  a skin shader was compiled (the trace names it). On a slow first start the same would happen in little.
- **The pool did not thin** (found 23 Dec 12:52 by rendering seven minutes without an answer): between minute 1 and minute 6 it fell only .6 dB, because the held
  chords did not follow the intensity. Mended in `first-words-score.ts`: they fade with it and the whole follows `swell`. Now -39.0 LUFS in the second minute and -44.4 after
  the sixth. An answer brings more than before (-38.1, -36.8, -35.6). `pool` and `walk` were rendered again; the other five takes use nothing that changed.
- Second logic run (23 Dec, about 14:12 to 14:17). `logic2` (from the Warden's scene, the way already made): nothing plays through every step of the scene and the loss, right.
  It stopped at the shell by my route's fault: the shell closed and stayed, waiting to be opened, and the route waited for it to open by itself. `logic3` (started at the
  Gate): played to the lab; no music, as the data says, for a start there skips the seal and he has not got his voice back. So it does not show the Gate's own notes.
- `mu1-logic.mjs --past` now opens the shell as `wholerun.mjs` does, or takes it as open. Runs `logic4`, `logic5` and `logic6`: the shell and the loss right again
  (nothing), but none reached the pool: my route walked him at a wall, then at a gap where this start makes no bridge, then the shell took over 8 s to open on the slow chip. All three are the route's.
  `logic7` (19:21) and `logic8` (20:25) both played from the scene to the lab with every part won, but are VOID for the music: at the start Chrome said "The AudioContext encountered an
  error from the audio device or the WebAudio renderer", the sound's clock stood still, and the score is not asked while the context does not run. `logic8` used Chrome's silent sink and
  failed the same, so the PC's sound device is probably NOT the cause (I said it was after `logic7`; that was a guess). The pool, the seal and his voice were seen on 24 Dec (above). Farther cannot show in this route: its start has that page already gone.
- `mu1-logic.mjs` now gives the page a stand-in clock (the page's own time), so the choices can be read even if the sound fails. Proved on 24 Dec.
- **MU1-D2** (the game's; build b-b50267bef64a; logic7 and logic8): after that error the sound's clock never went on, to the end of the level. The same as LW1-D4. That build is older than the
  mend now in `src/sfx.ts`: the same context is moved to no device, goes on unheard, and is moved back when the device can be had, so the score should come back with it. Only where that
  cannot be done is a new context made (`renew`), and then, by the code, the soundscape keeps its old one and the score with it: silent. `tools/probes/mu1-lost.mjs` tried both on 24 Dec (above).
- For SD1: `mu1-build.sh` puts SD1's three lines into the build copy only; the check is `tools/probes/mu1-living.mjs`, read by `mu1-living.py` (both also to land).
- The runs up to `logic8` used a build older than the pool's mend: that changes levels, not which piece is chosen. Nothing calls `wallMusic` yet, so the game cannot choose the wall.

## 26 December, morning: three measured rows (AS1226-07, -08, -09), claude-opus-5-6

Everything here is measured. Nobody has heard it. "Offline" is `mu1-render.mjs` (the real modules, no game); "take" is a look run on the RTX, so its times mean nothing.

- **AS1226-08, two causes.** (1) The hole was partly written: the last bar of the morning's `air` was a rest in every line, 3.6 s of no music each time round, with or without a stall. Its chord now
  lies on to the next section and a third line leads there. (2) The score wrote 1.1 s ahead. It now writes 6.5 s ahead, one far bar a tick; what lies past 1.1 s is taken back when the piece is
  asked for something else (`go`, another piece, `leave`, a fuller or thinner play), so it answers as fast as before. Seal, wall and chase rendered before and after change section at the same tenths.
  A longer stall: the held chord comes in again part-way and the level swells in over about a second. A chord whose sound was not made yet comes in when it is.
  Test: `mu1-render.mjs <src> <out> morning --stall=60:3.9,110:3.9,146:9` (new switch).
- **What stands the page still**: no call of the game's found. `mu1-stall.mjs` (new; a processor profile): the 1.0 s stop was ONE sample inside a Map look-up in three.js, with other single long samples in
  unrelated calls for three seconds round it, no shader built, 261 ms of garbage collection in the whole run. In take 5 the drawing calls were slow as well. That reads as the thread being held from
  outside (memory being paged in, or the full processor); it is an inference. Seen on a PC with several jobs running; not tried on a quiet one.
- **AS1226-07 is the game's own**, also for a player from the morning. The held note is taken away by design and nothing lay under it. `quiet.air` (`soundscape.ts`, data in `first-words-sound.ts`) is a low
  slow air of the place that comes as the quiet passes .2 and goes with it.
- **AS1226-09**: the opening had `sfx.lift()`, the sound a small thing lifts with. `sfx.opens()` (routed in `first-words-sound.ts` for the first lift after the seal is won; `seal-place.ts` untouched).
- `film=0` skips the time in which the sounds are made, so the first 10 to 17 s of a take from there lack notes. After the film they have been made.
- Takes: `warden-before`, `warden-after` (morning to the shell), `scene-after` (the Warden to the lab), `film/take6` (film and 156 s of morning, the last code), all under `_scratch_review/mu1/`. In take 6 the morning's `air`
  stays at -22 to -30 dBFS and goes into the next section at -22 to -19 (take 5: -45, then -20). Its longest stop in the morning was 1.2 s and no "held up", so the carrying of 3.9 s is proven offline only.

### After the readers (`qa/reviews/review-MU1-sound-rows-1.md`), 26 December, claude-opus-5-6

- **QUIET-1, mended.** The low air is made of the wind's own noise, two slower copies from two places in it. `mu1-coming.mjs` (new; processor profile in the game, RTX, look run, two each):
  129 and 122 ms making the hush's sounds before, 1.6 and 1.6 ms after. The gaps between frames cannot show it: the PC was full, the middle gap was about 100 ms. The air's level is the same within
  about 1 dB offline, a little darker over 600 Hz.
- **AHEAD-1, mended as asked, but not seen in Chrome.** `mu1-ends.mjs` (new; the real modules on a real audio clock, headless Chrome, 60 s of the wall up and down): the old code already let go of every
  source (7067 started, 7067 ended, 0 held 16 s after the music stopped) and so does the new (7205 of 7205). The wait of .4 s is left: 1.5 s would let the lines lag his height by up to 1.1 s more.
- **AHEAD-2, mended.** The same probe with the sounds made late: 16 sources of a chord laid on it again for 7 to 9 s before, none after.
- **OPENS-1, mended.** Paused 1 s after the opening: before, -26 to -29 dB until the clock stopped; after, -27 down to -70, and back in about .1 s.
- What stalls the page: no new profile, the PC was not quiet.
