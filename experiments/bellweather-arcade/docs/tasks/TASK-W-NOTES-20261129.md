# Task W notes (year 4000, slice 1: words compile, lanterns are light)
Brief: /tmp/claude-0/briefs/task-W.md (+ ENV2.md). Worktree /tmp/claude-0/wt-era, branch era. Scratch: /tmp/claude-0/W/.

## Status
- [~] 1 measure before (jB1, jB2 queued; first run failed: playwright not resolvable from W/, symlinked node_modules) (census + pieces, High/Medium, 844x390 + 1280x720)
- [x] 2 the compile (kit/compile.ts, made-things) — code committed 8d76fb5; visual check pending (a3 job)
- [x] 3 lumen lanterns 9717971
- [x] 4 signal bells af7bb2c
- [x] 5 live signs be2f7ea
- [x] 6 banner fibre threads 93bad08 (no rope bridges in these areas)
- [ ] final: tsc, check (4 x), kittest 0, laddercheck 0, full flowcheck

## Scripts (same before and after)
- W/Wcensus.mjs = M2probe-final.mjs (draws, scene/quad renders, RT MB per view; screenshot). Views:
  hero-vista,looking-back,bell-garden,courtyard,skiff-court,chime-isle,dusk-ending.
- W/Wpieces.mjs: frame strips of the made things (bloom, kite, loaf, dome, lantern film + lantern at rest), signs,
  bells (bot rings every 3.4 s; under them), isle landing lanterns + Mira's lantern, Chime square at dusk + ending.
- Before build: W/out-before (HEAD 88f2f1a + debug hook `__vlStory.madeKit` / `debugSay(word)` in story.ts).
- Job: W/job-before.sh -> W/before/{c,p}-<q>-<size>.

## Log
- Started fresh. Line endings: story.ts LF, made-things.ts LF, quality.ts CRLF.
- Commits: d7403f4 part 1 (hooks + notes), 8d76fb5 part 2 (compile; tsc clean, check 4 baseline x, kittest 0).
- Lock queue long (5+ waiters). Parts 3-6 written while waiting (uncommitted): kit/lumen.ts (+ props lanternPost/festoon
  markers, main lumen field, skiff lantern, island Mira page lantern, left-lantern lumen option, marks data),
  kit/signal-bells.ts (bell frame + chime tower in story.ts), kit/sayings.ts live signs (setLiveSigns in main),
  kit/fibre.ts (kit banners + promenade banners). tsc clean; check 4 x after fixing shadersafe (lumen derivative normal).
- Snapshot builds: W/out-a2 (part 2 only), W/out-a3 (parts 2-6). job-a2 cancelled (a3 covers it). job-a3 queued.
- a3 shots (W/a3/p-high-844x390, sheets W/s-*-a3.png), looked at: baker's loaf compile lattice visible (wire dome), lantern
  film compiles teal then warm on the hook, Mira's lantern a teal-to-gold lumen with knot + 'MIRA', a ring with text pulses
  from the bell frame (too big when the lens is inside it -> fades now). Probe framing for bloom/kite/signs/rest was off:
  fixed in Wpieces (madeKit.sayAt, crops around the thing, signs from 3.4 m aside).
- Main's RTX review of 8d76fb5 folded in (750bd6a): teal #14c4b4, fill .95, thin bright front, pixel floors.
- Ring fade inside (story passes camera). Final build W/out-a5 = HEAD. Static: tsc clean, check 4 baseline x, kittest 0,
  laddercheck 0.
- Jobs (each short, lock waits are ~1 h): jB1 before census 844 + pieces; jF1 after census x4; jF2 after pieces + era=0
  census; jB2 before census 1280 + isle/dusk; jF3 medium made + full flowcheck.
- Merged main f337f36 (K5) at 714ef22: no conflicts; tsc clean, check 4 baseline x, kittest 0, laddercheck 0. Merged
  build W/out-a6 (flowcheck runs on it, jF3).
- CENSUS (Wcensus, DPR 1.5; draws / scene renders / quad renders / RT MB): passes and RT identical before -> after in every
  view and tier; draws equal or fewer (chime-isle High 844: 552 -> 522, Medium 540 -> 509: posts' lanterns and string
  lights are 3 instanced draws instead of merged meshes; dusk-ending 131 -> 127; skiff-court 207 -> 206). 1280 before is
  in jB2. Files W/{before,after}/c-<q>-<size>/census.json.
- Strip timing caveat: Wpieces ran without capture=1 up to jF4/jF5, so the game's own loop ran in wall-clock time
  between screenshots (the kite's 1.6 s compile showed done by "0.35 s"). Node unit test of compileObject: k = .031 per
  .05 s, done at 1.6 s (W/t/test.mjs). Now capture=1 (jF4 kite, jF5 made).
- FINAL: full flowcheck on the merged build (W/out-a6 = 714ef22): 361 passed, 0 failed, 0 warnings
  (W/flow-final-merged/report.md). Static: tsc clean, check 4 baseline x, kittest 0, laddercheck 0.
- Census 1280 (before -> after): High chime-isle 547 -> 505, dusk-ending 130 -> 126, others equal; Medium chime-isle
  534 -> 492, dusk 112 -> 108, skiff-court 181 -> 180. Passes/RT identical everywhere. era=0 census = before (+-1).
- Sheets: W/sheets/ (compile-strip-bloom-loaf.png: captured clock, the baker's loaf row 1 and the kite in
  compile-strip-kite.png; lantern-before-after; bells-before-after; lumens-isle-dusk-after; signs-era0-vs-era1;
  views-*). Opening signs carry no x-counts, so the readout chip is not exercised there.
- Not done: rope bridges (none in this game's areas); captured dome/lantern strips (job hit the 2 h limit).
