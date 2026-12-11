# Task P1-M: the three themes (notes)

Brief: /tmp/claude-0/briefs/task-P1M.md. Worktree /tmp/claude-0/wt-p1m (branch p1m, off main 1b75b2c), scratch /tmp/claude-0/P1M.

## Done
- Parts 1-3 (c5c70ca): kit/instruments.ts; worlds/first-words-themes.ts; soundscape theme player, quotes, cues as data.
- Part 4 (9337b60): one-line hooks: kit/compile.ts (COMPILE_STAGES + onStage), kit/made-things.ts (onCompileStage),
  story.ts (compile stages, fray at the drain, warden-ship at c .4, beacon with pan, first-flight, peal-top, Opts.music.cue),
  main.ts (music.cue, voice.play -> scape.heard, guide.stars -> cue 'stop-done').
- Part 5 (d738902): tools/themerender.mjs (+ checks.json, authoring/music/.gitignore). Renders pass all checks.
- Part 6a (e652905): mixcheck theme checks + voice over its own clip; kittest theme cases (themeIssues); LEVEL.theme .07.
- Part 6b (60f3f83): flowcheck: compile plays four rising notes; Hush at the attack (warden-ship waits up to 14 s for
  the first pause in the attack's talk, priority 2).
- c19a3b6: TEST-CONTRACT lists the theme API; authoring/music/renders/renders.json.
- Final build /tmp/claude-0/P1M/build-final (= 60f3f83 + docs): all measured below.

## Next
- nothing: report sent. Open questions in the report's Proposed changes (wind level, Hush in the ending, compiles under speech).

## Measurements
- Baseline mixcheck (old script, build-base): 3 pass / 2 fail (ambience 4.5 dB under voices; music 3.7 dB under).
  The old script measured the voice over a fixed 3 s from the request (decode + silence after a ~1.1 s line).
- New mixcheck script on build-base: 4 pass / 1 fail (ambience 11.1 dB under: pre-existing). On the new build:
  7 pass / 1 fail (ambience 7.1-8.6 dB under, varies with the wind; music 13.6 dB under; full theme 6.0-6.7 dB under).
- Bench base (software GL, low tier, hero-vista): 3.7 fps median, p90 300 ms (/tmp/claude-0/P1M/ev/bench-base).
- Static oscillator peaks (kittest): first-word bare 4, warm 6, full 11; follow bare 9, warm 11; hush bare 4, warm 6, celesta 4.
- Renders (/tmp/claude-0/P1M/renders1): all pass; loudness -24.2 … -21.7 dBFS gated RMS; peaks -6 … -20 dBFS.

- FINAL: npm run -s check 18/18 (/tmp/claude-0/P1M/ev/check-final.log). kittest 0 failures (19 new theme cases).
- FINAL flow default 393x760: 395 passed / 0 failed (flow-final2; a first run under the concurrent check gate failed 3
  in the skiff segment, "over" not offered in 30 s, the same segment passed on the rerun: load flake).
- FINAL flow 844x390 --reading: 395 / 0 (flow844-final). Baseline 393/0 at both; +2 new checks.
- FINAL mixcheck: 7 pass / 1 fail (ambience 10.1 dB under voices; fails on main too with the same script: 11.1).
- themerender (authoring/music/renders): 0 failures; loudness -26.8 … -24.8 dBFS; peaks -8.5 … -20.6 dBFS.
- scapebench (soundscape.tick main-thread ms, 24 s, town + 7 layers, same script): base mean .046/.047, p99 .4/.5;
  final (3 full arrangements) mean .052/.060, p99 .4/.5; theme oscillators peak 11.
- bench hero-vista (software GL, low): base 3.7, 4.3, 3.2 fps; final 1.8 (under load), 2.9, 3.7 fps: noise.

## Commits
c5c70ca, 9337b60, d738902, e652905, 60f3f83, c19a3b6 (+ this notes commit)
