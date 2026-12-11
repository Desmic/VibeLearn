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

# P1-M2 (follow-up, 11 Dec afternoon; merged main 72b5b92, then 5b07006)
## Done
- 29cce67 parts 1, 2, 5: `under` cues (compile, fray, warden-ship) start at their moment under a line, ducked with the
  music (-9 dB); `overlap` for compiles (the last one rings on); instruments voice cap 12, oldest notes stolen first;
  mixcheck: each under cue >= 12 dB under the voice; TEST-CONTRACT lists `cues` and `themeState.ducks`.
- 8094afb part 3: mixcheck measures the ambience at its own bus, a theme and under cues at the music bus. Wind kept at
  0.16: the soundscape's ambience alone is -43 dBFS (wind .16) / -47 (wind .08) against a -24 dBFS voice; the master
  window was half townsfolk barks and other effects (-32 … -35 dBFS), which no wind level changes.
- 4616fb8 part 4: flow asserts (stop-done at the outlook, first flight warm, beacon panned, Hush at the ship); under cues
  bypass the waiting slot; beacon priority 2 (it was replaced by her first-line cue in the flow run).
  Mira's "Follow my lights." is not reached at the default size (the attack is skipped); not asserted.
## Measurements
- mixcheck ambience at its bus, three runs on the merged tree: 19.8, 18.6, 18.7 dB under (all 11/11 pass); under cues
  19-24 dB under at the music bus. Earlier, with the master method and wind .08: 9.2, 11.0, 10.6 (fail).
- check 18/18; kittest 0 failures; themerender 0 failures.
