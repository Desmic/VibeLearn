# TASK PF1 notes (tokens, ribbon, ghosts on the Wind Garden crossing)

Brief: docs/briefs/task-PF1.md. Worker, 18 Dec 2026. Everything sits behind `?limits=1` on `lab=crossing`.

## Done
- Part 1 beads: kit/beads.ts (a word of up to 5 letters is one bead, up to 9 two, longer three; split near even, after a
  vowel or between consonants). Chest ring of beads (lit / spent dark; blinks red for what the typed line will cost); one
  pluck per bead, rising (sfx.pluck). The line is cut where the beads run out (words past them struck as typed); a word cut
  part way makes its thing at that share (half a bridge). The far bell strikes on a beat (toy 14 s, tokens 30 s) and on
  arrival, and its beads fly back to the ring.
- Part 2 ribbon: spent beads circle above Zip as a ribbon of fixed length (toy 30, memory 4). Each made thing hangs from
  its newest bead by a thread. When its last bead falls off the end, the thread snaps (two halves recoil, snap sound and a
  fading note) and the thing crumbles into paint flakes in its own colours. Underfoot: pale, trembling and creaking for
  2 s first. If nothing then holds him, a gust carries Zip back to the bank he last stood on (never across).
- Part 3 ghosts: kit/likely.ts weighs phrases with the game's own bigram model (kit/ngram.ts), reading what each nearby
  source "says" (worlds/first-words-limits.ts LIMIT_SOURCES: the gap, the wind, the blossom tree's flowers, the bell)
  weighted by nearness. Top 3 (+ up to 5 more with wildness) show as holo ghosts where they would appear, with a small
  word; likelier ones are brighter and hum lower. The typed line brightens its ghost. Saying a ghost costs plain beads and
  lands with a chord, and threads flash to the sources behind its odds. Anything else costs double, wobbles and lands with an off-key sparkle.
- Part 4 challenges: `?limits=1&challenge=tokens|memory|wild`; toy without. Arrival ends a challenge: every spent bead
  flies into the sky with a pluck, then "{n} beads" lands in gold sky writing (kit/peal-bells goldWordTexture) + fanfare.
- tools/dreamtest.mjs: new segment `limits` (23 checks); crossing segment untouched.
- Files: src/dream/limits.ts (new), src/dream/dream.ts, src/dream/crossing.ts (strike, bellAt, nearestBank),
  src/kit/beads.ts (new), src/kit/likely.ts (new), src/worlds/first-words-limits.ts (new), src/sfx.ts, tools/dreamtest.mjs.
  No main.ts hook (dream.ts reads `limits`/`challenge` from the URL itself).

## Measurements
- Baseline (before): `npm run -s check` 18 run, 18 passed (4 expected ✗). dreamtest crossing, keyboard, 1366x768, on a vite
  build of HEAD (VL_GPU=1, --base): 11/11 crossing checks pass; "no page errors" fails on that HEAD export build (404s).
- Already broken before this task: the module build (out/) cannot start the game. main.ts imports './city/duel.css', and
  tools/fiximports.py strips only ./style.css, so out/src/main.js gets a 404 for duel.css, and every browser test through
  out/ hangs on "Opening the garden". The Playwright headless shell is also not installed on the PC. So dreamtest ran here
  with VL_GPU=1 (installed Chrome on the RTX) and --base http://127.0.0.1:8062 (the vite dist/).
- After: dreamtest --only crossing,limits: keyboard 1366x768 35 passed, 0 failed (incl. no page errors); touch 844x390 35/35.
- Frame time on the RTX: frame rate uncapped (--disable-gpu-vsync --disable-frame-rate-limit), adaptive=0, quality high,
  1280x720, the start view, a fresh Chrome for each run and the GPU idle before each (47 MiB, 0 %), two runs each.
  Mean frame time in ms (p95 in brackets):
  - limits off: idle 4.18 / 4.29 (5.7 / 6.2); line open 4.21 / 4.78.
  - limits on: idle 4.11 / 4.65 (6.3 / 7.2); line open with ghosts 4.33 / 5.2 (6.5 / 7.3).
  - Draw calls: 133 off and 138 on when idle; 139 off and 158 to 163 on with the line open.

## Next
- Supervisor review. Fixing fiximports for any ./*.css import is outside this brief's files.
