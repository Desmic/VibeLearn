# TASK SN2: the level's sound (22-23 Dec 2026)

Model: Claude Opus 5.6 (claude-opus-5-6). Brief: docs/briefs/task-SN2.md. The worker cannot hear: every statement here is a measurement.

## Done
- Files: src/sfx.ts, src/kit/soundscape.ts, src/worlds/first-words-sound.ts, src/film/film-sound.ts, new src/kit/voices.ts (wordless
  formant voices: murmur, laugh, wonder, taken); one marked line each in src/story.ts (onNear bell) and src/first-run.ts (aloud: cadence).
- Causes: F15 = the old tap repeated its buffers (8.87 s of exact repeats in Title844 a1) + bell(4) of the hidden stray sparks + the hidden
  town's bells, bed and music under the title and the lab's lines. G04 = the film's second room with two chair knocks, loops with a seam.
  S05/N08 = the `beat` envelope jumped to full 15-19 times a second. Gains stood at 1 for one sample before their first event (a full-level click).
- Tools (tools/probes/): sn2-record.mjs (real game, look run), sn2-build.sh, sn2-marked.py, sn2-tap.js, sn2-unpack.py, sn2-spec.py, sn2-repeat.py,
  sn2-table.py, sn2-lab.mjs (the sound code alone, offline), sn2-voices.mjs.
- Builds in _scratch_review/sn2: game-b0 (before, b-dea4a88efe84), game-s3 (b-32052f8f7a62), game-s4 (b-741c7cc16df9: the murmur sparser and lower),
  game-s5 (b-f98d277a7717: the block's edge duller = the code as it stands). s1, s1-bad, s2: interim, never recorded, can go (0.9 GB; E: is nearly full).
- After-recordings: title-s3, rest-s3, gate-s3, play-s4, letters-s5 (play-s3, letters-s4: interim). quality/sn2/<scene>-<build>/.
- npx tsc --noEmit clean; no flow test, check suite or benchmark was run (the brief says not to).

## Next
- a listener's pass. Not touched: src/kit/instruments.ts has the same gain-at-1 start in its notes (sines start at 0, so no click measured).
