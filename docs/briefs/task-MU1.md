# Task MU1: the score

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules). Notes: `experiments/bellweather-arcade/TASK-MU1-NOTES.md`. Paths below are from
`experiments/bellweather-arcade`.

## Why

Desmic, 12 Dec: "imagine minecraft but with words, magical no limit, funny, fun, immersive, fun events, great
characters, good music to engage us" (`docs/DECISIONS-20261210.md`). 19 Dec: "We crave beauty. So we like beautiful
looking things, beautiful sounding things, beautiful feeling things" (`docs/WORLD-IN-DESMIC-WORDS.md`). 20 Dec: "tell a
story visually using pictures and sounds and experience" (`docs/DIRECTING.md`).

Today the film ends on a sung chord and then nobody plays a note for about six minutes. The gaps this answers, in
`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` under "sound-voice-music" (read them there; each has its cause):

- No music from first control until after the seal: the level's beat is `run`, and the sound data has no entry for it.
- Mira's theme is written and cannot be heard; nothing recalls her when her page is found.
- "First Word" is asked for as Zip reaches the Gate, and plays at zero volume if he has not yet spoken.
- The town's murmur never comes back after the Warden's scene, though Mira gave herself so they could keep their voices.
- The Warden's shell closes in silence: its sound is asked for and thrown away (in a pause kept quiet on purpose).

## What the player gets, most felt first

1. **A morning with music in it.** The film's chord settles into the court's own piece while she plays, warm and unhurried,
   with air for birds and talk. When the Warden comes it goes too, and she notices it was there.
2. **"First Word" at the Gate.** The film sings E G A and leaves the C for the city to answer; here the notes come back as
   his voice does, and she hears the last one land.
3. **Mira's few notes when her page is found**, small and close, in an empty court (after the loss: `page.state` goes
   `ground`, then `read`; `caught` is the happy chase of the morning). A second trace further along the way
   would be welcome if it stays rare.
4. **A lift on the wall of water:** the one place the music opens right up, able to swell as he climbs.
5. **A quiet piece at the pool**, for thinking beside, that does not nag someone who stays ten minutes.
6. **Pressure at the seal:** a pulse or a held harmony that tightens over three exchanges. It is Zip's effort, not the
   Warden's tune.
7. **The town's murmur coming back**, and a sound for the shell closing if the moment is better with one.

Each is worth having alone, so finish one before you start the next. A lovely morning beats seven sketches. Between the
loss and the pool, near silence may be the best music there is; that is yours to judge.

## What exists to build on

- `src/kit/instruments.ts`: six synthesised instruments (piano, celesta, glass, brass, viola, alto).
  `createInstruments({ ctx, dry, wet }, count)` takes any `BaseAudioContext`, so they already play offline. `voiceCount(cap)`
  limits oscillators; `peakVoices` counts them. Improve a sound or add an instrument freely.
- `src/worlds/first-words-themes.ts`: `first-word` (E G A C), `follow-my-lights` (Mira) and `hush` (the Warden), as data.
  Its comments tell an older story (Mira teaching him his first word); `docs/THE-STORY.md` wins.
- `src/kit/soundscape.ts` (read only) has two music makers: moods (random sparse phrases) and `theme()` (a written piece,
  once, one at a time, 12 oscillators at most). Neither loops, layers or changes with the play, so a piece that
  lasts needs its own small player. `scape.musicTap` is the music bus (null until the sound starts; nothing uses it yet):
  whatever is connected there already obeys the music volume, the dip under speech and the quiet. Two things it does not
  give you: the soundscape's reverb (your player needs a small one of its own, or it will sound dry beside `theme()`), and
  the stepping back while a `theme()` plays (read `scape.playingTheme`, or two pieces will sound over each other).
- `src/film/film-sound.ts` (read only): `phrase()` sings First Word; `gather()` is the chord the film ends on (A E G A C E G,
  then one low C alone). It fades in 1.2 s as play begins, so your morning can pick up its harmony, not overlap it.
- `src/worlds/first-words-sound.ts` (read only for now): `FIRST_WORDS_BEAT_SOUND` (no `run`), and `runSound`, called
  every tick, which reads `window.__vlRun` (`phase`, `step`, `state.quiet`) and `window.__vlPlay` (`seal.state`,
  `inward.open`; the play also exposes `page.state`, `trap.state`, `regained`, `riding`). That is enough to know every
  moment above except the wall ride.
- **Offline rendering works today.** `tools/probes/sn2-lab.mjs` serves `src/` straight to a hidden Chrome with no
  graphics (no build, no lock, no game) and plays the real sound code into an `OfflineAudioContext`. Tried on 23 Dec:
  `node tools/probes/sn2-lab.mjs src <out folder> gate` gave a 62 s WAV, a table by second and a spectrogram in two
  minutes, and "First Word" at the Gate is indeed absent from it. Its scenes set the mood to `town`, which the real
  level does not; its stand-in play has no `page`, `trap` or `regained`; and it mixes to mono, so keep both channels if
  you use the width. Point it at your own copy's `src/`, because the shared one is being edited. `tools/themerender.mjs`
  has loudness, clipping and pitch checks to borrow; it needs a built `out/`.

Things that would swallow your music, or sound over it, when it is wired. Design with them in mind:

- `runSound` trims music to a tenth inside the seal and pool (`s.trim(..., 1 - .9 * sealK)`), so his threats are heard.
- From the loss until the seal opens the run also holds music at .45 (`hold(.45, 3)`), so Mira's notes, the pool and
  the seal play under that, and the last two under the tenth as well: about a twentieth of what you wrote.
- The quiet silences the music bus completely from .82. After the seal the run holds it at .82 until the first word
  aloud, then releases over 2.8 s (`FIRST_RUN.aloud`). So the Gate's theme probably belongs on the release, not the
  arrival. But the first word may be said long before the Gate (LW1's ride is called up aloud), and then the arrival is
  heard today. A small cadence and a chime (`sfx`) already sound about a second into the release; leave them room, or
  ask for them to go.
- As the Warden comes, `src/first-run.ts` also turns music down to a tenth in 2.4 s (`hold(.1, 2.4)`), well before the
  wind goes. If the leaving should be slower, say what you want; that file is not yours.
- The `tension` mood quotes `hush`, and the cues in `lines` call it after the Warden speaks.
- `lines` also plays Mira's theme after her first line. MI1 is giving her lines in the morning, so it may start
  over your morning piece. Decide how the two meet (same key, or yours stepping back); MI1 leaves that to you and touches no
  sound file.

## What starts now and what waits

**Now, with nobody's file touched:** write and render every piece, and finish the player and the director as new files.

- `src/kit/score.ts`: the player. It names no game content. Loops or sections, layers that join and leave, changes that fall
  on a musical moment, and an intensity from 0 to 1.
- `src/worlds/first-words-score.ts`: the pieces as data, and one entry function, `runScore(scape, dt)`, that reads the two
  window objects and chooses what plays. Also export `wallMusic(k)` (0 to 1, how high he is). LW1's ride has a `height` from 0 to 1, and LW1's worker writes
  the line `wallMusic(ride.height)` when the ride is wired into the run; 0 when it ends.
- `tools/probes/mu1-render.mjs`: each piece alone, then one walk through the level in order with stand-in states (as
  `sn2-lab.mjs` does), through the real soundscape with `runScore` called beside it.
- If you like, let `mu1-build.sh` (start from `fs1-build.sh`: one copy, built over in place) add the one calling line to the
  **copy's** `first-words-sound.ts` only, never the checkout's. A logic run then shows that `runScore` picks the right
  piece from the game's real states, by its log. Copied sources are another worker's half-made edits at times: see SWARM.

Then stop and report.

**After FS1 and HA1 land (both have lines in that file; the supervisor will tell you):** the one line in `runSound` that
calls `runScore` (it returns early under the title and the film, so mind where the line goes), the Gate's theme moved to
where it is heard, the seal's trim, the murmur's return (`folk(0)` in the phases after the scene) and the shell's swell
(the route at the foot of the file returns null for it), all in `src/worlds/first-words-sound.ts`. Then one sound
capture of the running game. No change in `src/main.ts` is needed: it already ticks the soundscape.

**After LW1's wiring (itself after TS4 and SP1):** the wall's music heard with the real ride. LW1's brief names `wallMusic(k)` too. **After SP1:** anything you want changed in `src/first-run.ts`.

## Files

- **Yours:** `src/worlds/first-words-themes.ts`, `src/kit/instruments.ts`; new `src/kit/score.ts`,
  `src/worlds/first-words-score.ts`, `tools/probes/mu1-render.mjs`, `tools/probes/mu1-build.sh`, `quality/mu1/`,
  `TASK-MU1-NOTES.md`, and your build copy `_scratch_review/mu1/game-a` (from the repo root). After FS1 and HA1:
  `src/worlds/first-words-sound.ts`.
- **Read only:** `src/kit/soundscape.ts` (FS1, TS4, then SD1), `src/sfx.ts` (FS1), `src/film/` (HA1, FS1),
  `src/first-run.ts`, `src/city/play.ts`, `src/main.ts` (several, then SP1), `src/city/seal-place.ts` and
  `trap-place.ts` (TS4), `src/city/inward-place.ts` (WL1).
- If the music needs something the soundscape cannot give, write it in your notes. Where Zip should react to the
  music, note that too; `src/zip/` is ZM1's.

## Where the plan leans, and why

- The Warden is heard as things going quiet, not as a tune (`docs/DIRECTING.md`, 5). So `hush` stays in the data and the
  plan does not use it in this level.
- Music in the morning, so there is something for him to take.
- Original, and made in code: nothing is downloaded and no outside service is used in this wave.

The notes, tempo, instruments, form and how much silence are yours. If you find something better for the scene, make
that and say why. Nothing here waits for Desmic; his ear is the final one.

## What to show

Neither you nor the supervisor can hear. One outside listener (Astra) will judge everything in one batched chat later,
which the supervisor arranges, so make it easy to listen to and hard to get grossly wrong:

- The morning first, finished with its WAV, numbers and picture before the rest, so it can be judged even if you are stopped.
- One WAV per piece in `quality/mu1/`, at the level you mean it to be heard in the game (say which trims above you
  assume gone), long enough to hear it come round, and the level walk-through. Keep final takes only (48 kHz is about 6
  MB a minute in mono, 12 in stereo).
- A table printed by the script: length, peak, clipped samples, loudness, quietest and loudest second, most
  oscillators at once. Look for clipping, a silent piece, a click at a loop's seam, and pieces wildly louder than their
  neighbours. The seal and the wall may differ from the pool on purpose; say which differences are meant.
- One JPEG a piece showing its notes over time by instrument, with the spectrogram under it, so the supervisor can
  see its shape.
- One page for the listener in your notes: each file, where the player is, what it should make them feel, and
  the two or three things you doubt.
- `npx tsc --noEmit` clean, and the game builds and starts in your copy (a logic run, `VL_CHIP=intel`, is enough). Nothing
  changes on screen, so no stills at 844x390 or 1920x1080 are asked for.
- Say plainly that nothing was heard, that the pieces are not yet in the shared game, and that a phone's speaker was not
  tried.

If something in this brief cannot be done as written, stop and report instead of working around it.
