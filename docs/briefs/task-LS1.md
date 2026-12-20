# Task LS1: mouths that move with the voices (lip sync from the recorded lines)

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/research/ANIMATION-FRONTIER-RESEARCH-20261220.md` (section 2c, Q4 and section 7), `docs/WORKFLOWS.md` section 8
(how voice lines are keyed and packed), and in `experiments/bellweather-arcade`: `tools/voice.mjs`,
`tools/voice-lines.mjs`, `src/kit/voice.ts`, `src/worlds/first-words-voice.ts`, `src/people/real-people.ts` (the
people's mouth: smile, open, press), `src/zip/zip-expressions.ts` and `src/zip/zip-v3.ts` (Zip's 18 face shapes),
`src/warden-figure.ts` (`speak(secs)`: a jaw).

## Why

Desmic, 20 Dec: "you can use free animations, blender, infer animations off of videos etc.". When a person speaks a
voiced line today the mouth does not follow the words. Rhubarb Lip Sync 1.14.0 (MIT) is on disk at
`assets/third-party/rhubarb-1.14.0/Rhubarb-Lip-Sync-1.14.0-Windows/rhubarb.exe` (downloaded today with his leave from
its GitHub release). It turns a recording into timed mouth shapes (A to H and X).

## What to build, in order

1. **A tool**, `tools/lipsync.mjs`: for every voiced line, run Rhubarb (`-f json`, with the line's text as the
   dialog file: it improves the result) and write one small file the game ships, `public/voice/mouths.json`: per clip
   key, the timed mouth cues, compact. The shipped clips are `public/voice/<key>.mp3`; the masters are
   `authoring/voice/<key>.wav`. The encode step trims silence, so a master's times are not the mp3's: either give
   Rhubarb the audio the game plays (there is no ffmpeg on this PC; a headless Chromium page can decode an mp3 with
   `decodeAudioData` and hand back PCM to write as WAV in a scratch folder under `_scratch_review/ls1/`), or prove
   the offset per clip. Say which and why. The tool reruns only for clips whose file changed. Say the size of
   `mouths.json`.
2. **A player with no game names in it**, `src/kit/lipsync.ts`: given a clip key and the playing time, the mouth
   shape weights for that instant, eased between cues (no popping; consonant closures kept), as a small set of
   generic weights (open, wide, round, closed, teeth-on-lip) that a face maps onto its own shapes.
3. **The maps onto our faces**, as data in a file of your own (`src/worlds/first-words-mouths.ts`): Zip's shapes,
   the people's shapes, the Warden's jaw. Read which shapes each face really has; where a face lacks one (the people
   have no round mouth) say what shape should be added in Blender later.
4. **Proof without the game window where possible**: a page of your own (`tools/probes/ls1-mouths.html` plus a probe)
   that plays three lines (one each of Mira, the Warden, and whoever has the longest line) and draws the cue track
   against the waveform, so the timing can be seen in a picture. Look at the pictures.
5. **The hookup, as exact changes for others to apply.** Three workers are active in the files where a speaking face
   lives (`src/people/**`, `src/zip/**`, `src/warden-figure.ts`, `src/kit/voice.ts` callers in `src/story.ts`,
   `src/first-run.ts`). Do not edit those. In your notes, under "Changes for files that are not mine", write the
   exact lines: where the voice kit reports the playing clip and its time, and where each face takes the weights.
   If `src/kit/voice.ts` needs a small addition to expose the playing clip's key and time, that file is yours.

## Rules

- Yours: `tools/lipsync.mjs`, `public/voice/mouths.json`, `src/kit/lipsync.ts`, `src/kit/voice.ts` (small
  additions only; rewording nothing), `src/worlds/first-words-mouths.ts`, `tools/probes/ls1-*`, `TASK-LS1-NOTES.md`,
  pictures in `quality/ls1/`, scratch audio in `_scratch_review/ls1/`.
- Do not start the game. If you open a headless browser page for decoding or the proof page, it is not the game and
  needs no lock, but close it, and open only one at a time. `npx tsc --noEmit` must stay clean; do not run
  `tools/build.sh` (three workers share `out/`): the supervisor builds when the hookup lands.
- Rhubarb is the only program you run from `assets/third-party/`; nothing is downloaded or installed. No voice
  generation, and no change to any voice line's words (rewording a voiced line silences it).
- No flow test, no check suite. No git changes. No subagents. Never delete files on this PC. Keep line endings.
- Record the tool's licence where its output ships: a short `public/kits/LICENSES/rhubarb-lip-sync.txt`.

## Report

At most 20 lines: how many lines got cues, how long it took, the file's size, what the pictures show about timing,
the changes for the other files, what shapes the faces lack.
