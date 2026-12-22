# Task SN2: the level's sound, from a listener's notes

23 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-SN2-NOTES.md`; write the model you run as at its top.

## Why

Nobody on this project but Desmic and one outside reviewer (Astra) can hear the game. Astra listened at true
speed on 22 December (parts B and B2) and wrote what it heard in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md` (rows with area "sound") and in the "Part B2" section of
`experiments/bellweather-arcade/TASK-AV5-NOTES.md`; its recordings are in
`experiments/bellweather-arcade/quality/av5/b2/` (`a0.wav` onward per scene, with `sync.txt`). Read those first.
Desmic's bar: "good music", a game "indistinguishable from a top game"; the story is told like a film, "by camera,
acting, sound and light" (`docs/DIRECTING.md`). Sound that is a test tone, a toy horn or a typing noise breaks
that as surely as a wrong picture.

You cannot hear either. You have the graph tap (`tools/probes/sn1listen.mjs`, `TASK-SN1-NOTES.md`): it records
what the game plays and you can measure it (level over time, spectrum, onsets). Use Astra's words as the ear and
the tap as the proof that the thing it described is gone and nothing was lost. Astra will listen again afterwards.

## Above everything else in this brief

Desmic: "no amount of rule should hinder our creative freedom, this is very imp". The rows below are what a
listener noticed, not a checklist. Where a sound is wrong in kind, replace it with the sound the moment
deserves; where a moment is silent that should not be, give it one; where quiet is doing the work (Astra: "The
held sound stopping as Zip closes his eyes carries more weight than the flare. Keep the quiet there"), leave it.

## What was heard, worst first. Find each cause before changing anything.

1. **F15. A piercing, fluttering high tone under the black lab transcript at the start, then an abrupt crackle
   before the low sweep** (title runs, `Title844` and `Title1920` `a1.wav`). Astra's guess: a nearness cue
   (`src/story.ts` about line 655, the bell) firing before the film silences the world, and
   `src/film/film-sound.ts` about line 90. Nothing of the play world should sound under the film.
2. **F10. The first second: hiss falls abruptly into rumble; crackles under the opening lab; a broken pitched
   fragment at his birth.** Possibly the tap, possibly real: settle which.
3. **G05. A bright note lands on the first syllable of Zip's "I'll let you know."** at the Gate
   (`src/first-run.ts` about line 522 starts the cadence with the voice request; let his line finish first).
4. **S05 and N08. A made kite sounds like a burst of ratchet clicks, and the seal's cracks end in the same
   rattle** (`src/sfx.ts` cloth, about 172, and fracture, about 221). A kite is cloth and air; stone cracking is
   one crack that rings. They must not be mistakable for each other.
5. **The seal (S02).** Each incoming word has a low push; at the first loss the last push and the answer sound
   together (`src/sfx.ts` about 209 and 215): a breath between. The two setbacks sound alike. The wind under
   the ring is a steady wash that hides the threat (`src/worlds/first-words-sound.ts` about line 81).
6. **P05. A broad uniform hiss dominates the play** (`src/kit/soundscape.ts`, the bed); bird wings sound like
   fast scrubbing.
7. **W03. The dome rises almost silently over a thin whistle, and the crowd makes no sound as they lose their
   speech.** This is the story's turn: a square full of voices going quiet should be heard going quiet.
8. **F05. The crowd's laughter is three pitched hoots and sputtering puffs, "like toy horns"**
   (`src/film/film-sound.ts`).
9. **B03. Letter blocks landing: knocks are soft, several sound like one padded hit** (the sound only, in
   `src/sfx.ts`; `src/kit/air-letters.ts` is held by SB1).
10. **G04. Low ticks in the lab's bed**, one double just after entering (`src/kit/soundscape.ts` about 574, or
    the tap).
11. **The title before Start is silent.** A browser will not play before a touch; that is a fact, not a fault.
    What is yours: what the first touch brings in, and how it meets the film.

Also notice, in your own analysis, anything Astra did not list: a click where two sounds meet, a loop whose
join shows, a level jump between scenes.

## Constraints that are facts

- No recorded voices: voice clips and their words are not yours (a reworded line goes silent; nobody
  generates voice here). Missing clips are listed by Astra; leave them.
- Sounds here are synthesised in code or are licensed files already in `public/`; nothing is downloaded.
- Yours: `src/sfx.ts`, `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts`, `src/film/film-sound.ts`, and
  single marked lines "(task SN2)" where a sound is called at the wrong time (`src/story.ts`, `src/first-run.ts`).
  Held by others today: `src/city/play.ts`, `src/dream/*` (LN1); `src/hud-world.ts`, `src/kit/air-letters.ts`
  (SB1); `src/city/trap-place.ts` and the shell in `src/first-run.ts` (TS3); `src/zip/*` and
  `src/kit/living-patterns.ts` (ZN1).

## Hard rules (the environment brief has the rest)

- No git changes, no voice generation, no subagents, no outside services, nothing downloaded, no `npm install`.
- Move, never delete. Keep each file's line endings.
- Build your own copy (`tools/probes/ts2-build.sh` shows the pattern; make `sn2-build.sh`); look runs only
  (`VL_LOOK=1`), muted at the speakers (the tap still records); stop only processes you started, by their id.
- Checked by: `npx tsc --noEmit` clean, the build succeeds, the game starts, each scene you changed recorded
  through the tap before and after. Not run: the flow test, `npm run check`, benchmarks.
- A defect you find and do not fix gets an id `SN2-Dn`, the build, the time and the recording in your notes.

## Report

For each row: the cause you found (or that it was the tap), what you did, and the before and after recording
with what you measured in each (paths under `quality/sn2/`); what you chose to leave and why; what only a
listener can settle, written as the questions you would put to one, with the scene and the second to listen at.
