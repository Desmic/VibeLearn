# Task P1-M: the three themes (written music the player can hum, in the game's own synth, with files Desmic can hear)

## Why
Desmic: "improve everything ... atmosphere ... beauty/awe", "immersion is required", "adult arcane like with our twist on
it, world feels like art feeling". The frontier briefs keep calling music the biggest open gap in the game's feel. Today
the music is `src/kit/soundscape.ts`: sparse random notes from a scale per mood, plus the Peal's layers. It is pleasant
and it is nobody's theme: nothing recurs, nothing means a character, and the story's biggest moments (the first compile,
Mira's "Follow my lights", the Warden's "Hush", the first flight) have no music of their own.
The world bible (docs/WORLD-BIBLE.md section 7, agreed by Desmic) already says what the score is:
- instruments: felt piano, celesta, glass harmonica (hard light), a small brass choir (flugelhorn, two horns, euphonium),
  a solo viola, a wordless alto voice;
- three themes:
  1. "First Word" (Zip): four rising notes, one per compile stage; celesta and viola; grows to the full ensemble for the Peal.
  2. "Follow my lights" (Mira): a quick, syncopated figure on piano with the alto voice; it continues in the distance
     from her beacons after she is taken.
  3. "Hush" (the Warden): one held glass-harmonica note, then a two-note lullaby falling a minor third, never resolved.
     In the ending it is played on Zip's celesta.

Read first: `ENV4.md`, `docs/WORLD-BIBLE.md` section 7, `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts`,
`src/kit/compile.ts` (the four stages), `src/worlds/first-words-peal.ts` and `src/kit/peal.ts` (the layers),
`src/kit/voice.ts` (ducking under spoken lines), `tools/mixcheck.mjs`, `docs/TEST-CONTRACT.md`, and where main.ts sets
the mood per beat (`FIRST_WORDS_BEAT_SOUND`). No audio files and no new dependency: everything is synthesized with Web
Audio, light enough for a low-end phone, as the soundscape is today.

## What to build, in order (finish and verify each before the next)
1. **Instruments, as a small kit** (`src/kit/instruments.ts`, game-agnostic): synthesized voices that are recognisably
   different from each other at phone-speaker quality: felt piano (the current note, kept), celesta (bell-like, inharmonic
   partials, short), glass harmonica (pure, slow attack, slight beating), brass choir (a soft filtered pad of 3-4 voices
   with a slow swell), viola (a bowed tone: filtered saw with vibrato that starts late), alto voice (a formant "ah").
   Each: `play(freq, when, dur, level, pan?)`, a few oscillators at most, released nodes cleaned up.
2. **Themes as written data** (`src/worlds/first-words-themes.ts`): each theme is a short written melody (notes as scale
   degrees or MIDI numbers with durations in beats, a tempo, an instrument per line, an optional second line and bass),
   not random. Write them yourself, as a composer would, with these constraints so they sit together:
   - one home key family: the town is C major pentatonic today; make "First Word" its four rising notes in that key so the
     fourth note lands on a note that feels like arrival (for example 5-6-1-3 or 1-2-3-5 in C: you choose, and say why);
   - "Follow my lights" uses the same four pitches re-ordered and syncopated, so Mira's theme is audibly related to Zip's
     (she taught him his first word);
   - "Hush" is the first two notes of "First Word" turned downward: a falling minor third after one long held note, in the
     relative minor, never resolving to its tonic (the ending's clue: the Warden was the previous courier). Say in the
     notes how the three relate, in plain words.
   - each theme has 2-3 arrangements as data: a bare one (one instrument, a few notes: for quiet moments), a warm one
     (two lines), and for "First Word" the full one for the Peal.
3. **A player for written themes in the soundscape kit**: `scape.theme(name, arrangement, opts)` plays a written theme
   once in tempo, in the current mood's key when asked (transposed) or its own; it ducks the random phrases while it
   plays, ducks under spoken lines like the rest, respects the Music switch, and logs what it played for tests
   (`themeLog`, like `layerLog`). The mood's random phrases should also *quote* the place's theme now and then (a
   fragment of 2-4 theme notes instead of random degrees, about one phrase in three), so the theme is in the air.
4. **Hooks at the story's moments, from data** (a table like `FIRST_WORDS_BEAT_SOUND`, no special cases in main.ts):
   - each compile in front of the player: the four notes of "First Word", one per compile stage (lattice, fill, glyphs,
     resolve), celesta; the fray plays them backward and stops on the third;
   - Mira's first lines and each of her beacons lighting: "Follow my lights", bare, quieter and further left/right by the
     beacon's direction after she is taken;
   - the Warden's ship and his words: "Hush", glass harmonica, the town's music resting under it;
   - the first flight: "First Word", warm arrangement, as the skiff rises;
   - each stop done (the stars banner): the theme's last two notes as a cadence; the Peal keeps its layers and gains the
     full arrangement at its top step.
   Never more than one written theme at a time; a theme never starts under a spoken line (wait for the line to end).
5. **Files Desmic can hear:** render each theme and arrangement to a WAV with an OfflineAudioContext in the headless
   browser (a small tool `tools/themerender.mjs` that drives the built game page and saves 44.1 kHz 16-bit WAVs to
   `authoring/music/renders/`, git-ignored if large), plus one 60-90 s "walk through the story" mix: town with a quote,
   a compile, Mira's theme, Hush, first flight. Check each render: peak under -1 dBFS, no clipping, loudness within 3 dB
   of each other, the themes' fundamental pitches where the data says (an FFT check of the first notes), silence at the
   end. Convert the walk-through to a small mp3 or ogg with ffmpeg if it is installed (the supervisor will send it).
6. **Mix and tests:** `tools/mixcheck.mjs` stays green (music under voices, nothing clipping) and gains checks that a
   theme ducks the phrases and waits for a spoken line; kittest cases for the theme data (notes in range, the three
   themes' pitch relations as stated); the flow test checks from `themeLog` that the compile plays four rising notes and
   that Hush plays at the attack.

## Constraints
- Worktree `/tmp/claude-0/wt-p1m` (branch `p1m`, off main 1b75b2c), scratch `/tmp/claude-0/P1M`. You own
  `src/kit/soundscape.ts`, the new `src/kit/instruments.ts`, `src/worlds/first-words-sound.ts`, the new themes file,
  `tools/mixcheck.mjs`, the new render tool, and `authoring/music/`. Hooks elsewhere (main.ts, story.ts, kit/compile.ts,
  the peal) are one-liners that call the soundscape from data; list every one.
- Another worker (P1-Z) owns `src/zip-rig.ts` and `src/zip.ts`; do not touch them.
- Original music only: do not quote or imitate any existing song, score, theme or composer's signature phrase; the
  melodies come from the constraints above. Nothing modelled on a real culture's music as costume.
- Cost: at most 12 oscillators sounding at once for a full arrangement, nodes released after each note; no measurable
  frame-time change (bench one view before and after).
- Never two game instances per lock (`flock -n /tmp/claude-0/game.lock.1` or `.2`; other workers and the supervisor use
  them too; poll long runs often, the server has restarted twice today).
- `npm run -s check` 18/18 (each check may take up to 600 s); the flow test at the default size and at 844x390
  `--reading` ends with no new failures (baseline on 57bbd1a: 393/0 at both sizes, logs in `/tmp/claude-0/ev/merge-lv/`).
- Keep each file's line endings (most sources are CRLF: read and write bytes or use newline='').
- You cannot hear. Say so in the report, and say exactly what you verified by measurement and what only a person's ears
  can judge. If a constraint cannot be met, stop and report; do not work around it.

## Report
Per file; commits; the three themes written out in note names with tempo, and how they relate; where each plays in the
story; render files (paths, duration, peak, loudness); mixcheck, kittest, flow and check results; oscillator counts and
the bench numbers before -> after; not verified (everything about how it sounds); weak spots; Proposed changes.
