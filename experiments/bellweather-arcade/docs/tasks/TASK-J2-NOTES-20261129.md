# Task J2 notes: loud progress (misfires journal, stars with reasons, ranks, sparks)

Brief: /tmp/claude-0/briefs/task-J2.md. Worktree /tmp/claude-0/wt-prog (branch prog). Scratch /tmp/claude-0/J2/.

## Baseline (before any change, commit 0f0e35c)
- tsc --noEmit clean; `npm run check` exactly the 4 known ✗; kittest 0 failures.
- Full flowcheck --input touch on a copy of the baseline build (/tmp/claude-0/J2/base-out):
  268 passed, 0 failed, 0 warnings (report /tmp/claude-0/J2/fc-base/report.md; 574 s of segments).
- Misfire classes recorded per run: 0 (no journal). Star rows: first-try at skiff, Gate, relay, loom, chime.

## Done (commits)
- dbceed6 part 1: kit/misfires.ts, worlds/first-words-misfires.ts (26 cards + proof plays), loud.ts callouts in the
  Peal's painted hand (kit/peal-bells.ts: inks + a second line), kit/journal.ts + a Journal tab (kit/menu-tabs.ts extra
  tabs), flowcheck: data proof, every play through the live stations, callouts clear, journal, natural finds.
- b2ee240 parts 2-4 (one commit: they share story.ts/loud.ts hunks):
  - stars: kit/station.ts row kinds call / event / count with goal + reason, starHooks (count, earned, finished),
    validate; data rows for skiff, Gate, relay, loom, chime; flights' rows get goals; goals shown as a world label over
    each machine (and over Zip as a flight starts); each earned goal star called out 2.8 s after it is earned.
  - ranks: worlds/first-words-loud.ts weights/ranks/combos; loud.ts streaks, combos, rank at a stop's last banner.
  - sparks: kit/rare-words.ts, worlds/first-words-rare.ts (10 words), 4 makers in kit/made-things.ts, story wiring
    (offered on the one context button only when nothing else is).
- Static after parts 2-4: tsc clean, check 4 ✗ (baseline), kittest 0 (new tests for misfires and goal stars).

## After the restart (29 Nov)
- Merged main (818b9a1, task U) at ebc78db: one conflicted file, tools/flowcheck.mjs (three checks: the skiff's
  engine-and-word check vs my goals label; the Gate's and relay's "stars" waits vs my star reasons). Kept both; star
  reasons fall back to the rows the station gave its banner (loud `banners`) when the banner has already gone by itself.
- Fixes found by runs: rank callout .62 scale (full size overlapped the loom's card); callouts wait for a free place and
  while the engine waits on the player, cut short if a card comes up over them; the rank comes with the stop's last
  banner and is written in its title too ("… · Rank S"); compact rank form; rare-word test stands beside solid places.
- Full flowchecks: pre-merge (e226276) 317/3 (the three fixed above); merged 8a1107e 339/0; 2b93af5 339/0.

- 8dc909c (after the U merge, rank on banner): full flowcheck 343/0.
- Merged main (82964d7, task R) at 1c92333. Conflicts: src/engine-holo.ts (took main's; re-added `witnessing`),
  src/kit/station.ts (union of goal rows and firstTryAll/joins; finish tells the banner's goal flags before it shows,
  so the title can carry the rank), src/style.css (both blocks), src/worlds/stop2-loom.ts (goal rows in both builds),
  tools/flowcheck.mjs (kept both sides). J2 then covers R: goal rows on loom-ring, skiff-knot, chime-lock, a goal on
  the bard's set row; new cards forgot, pinned, noon, rattle; heard-it/word salad also from the bard; console-only cards
  (unhex, spill, cabbage, grind, teacups) only in ?loom=console / ?chime=console builds (25 cards by default).
- 1c92333 full flowcheck 359 passed / 2 failed: both test-side (the loom's rank looked for after the hop instead of
  with the knot's banner; the tower's rare words said before the bells, when the engine is the one thing on offer).
  Fixed in 1b7addb; rerun --only chime,finds below.

- Reruns on the 1c92333 build with the fixed tests: --only chime,finds 94/2 (the loom rank now passes; the tower's words
  failed at chime-done, where walking past the last lantern starts the demo's end); test walks round the place instead,
  at beat=chime: --only finds 32/0. All ten rare words said and made.

## Next (old)
- job1 (queued): 844x390 shots of part 1 + flowcheck --only meet,skiff,flight,isle,misfires,menu on p1-out.
- then (when the owner's playserver is not waiting): full flowcheck on the final build + shots --scenes callout,journal,rank,goals.

## Measurements
- part 1 (p1-out, job1): flowcheck --only meet,skiff,flight,isle,misfires,menu: 102 passed, 2 failed. Failures: meet
  (harness: --only without title leaves no page; not game), misfires ended at '#resume' hidden behind the Journal tab
  (test bug, fixed: back to the Game tab first). All 26 classes reachable and recorded, all callouts clear, journal ok.
  Natural finds in a scripted run: sink, hang, bellweather, deja-vu (skiff), side-trip (flight), old-bridge, east-falls (Gate).
- shots-p1 (844x390): NEW MISFIRE! / Sink over the open engine, clear of the tray and Zip's thought; journal 1 of 26.
- before: 0 misfire classes recorded; after: see final report.
