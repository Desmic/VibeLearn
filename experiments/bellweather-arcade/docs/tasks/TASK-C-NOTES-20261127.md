# Task C notes: calls the player can read, a Loom count the player can derive

Branch `calls`, worktree `/tmp/claude-0/wt-calls`. Brief: `/tmp/claude-0/briefs/task-C.md` (audit I1, I2).

## Paths (the brief's names vs this tree)
- engine view is `src/engine-holo.ts` (not `src/kit/`); Loom data is `src/worlds/stop2-loom.ts`; console `src/loom.ts`.

## Baseline (before any change, 27 Nov)
- `npx tsc --noEmit`: clean. `bash tools/build.sh`: ok.
- `npm run -s check`: exactly the 4 fixture ✗ lines. `node tools/kittest.mjs`: 0 failures.

## Done (code written; browser verification pending the shared lock)
- kit/pieces.ts (splitWord longest-first, checkPieces), kit/sayings.ts (painted places + close-up label + glow registry),
  kit/ladder.ts (fedBy, Sayings types, sayingsProof).
- worlds/first-words-echo.ts: CORPUS is now ECHO_SAYINGS.lines (same order: the engine's ties are unchanged); 6 places
  (bell-frame plaque, chant slate, festival poster, harbour log board, 2 voices = the crosswind/wind townsfolk).
- laddercheck proof 6 (calls read only sayings passed by then); ECHO_CONTENT_CHECK runs it too.
- engine-holo: sized-by-chance after the first cast; threads (long-press / tap when not calling / mouse hover); a
  called cast shows its threads 1.3 s longer before the word flies.
- Loom: LoomContent.vocab (16 spools) + demo ("chanted" -> chant|ed: longest first) + marks -> the 4 existing predict.*
  actions (story.ts restore lists unchanged); console marks cuts letter by letter (44 px gap targets), reveals both cuts.
- speedrun: generic `__vlEditor` hook (a marked answer; the tagged button follows the marks). harness: h.longPress.
- main.ts: 3 lines (build sayings, tickSayings in both loops). style.css: loom spools/letters, world-label pre-line.

## Next
1. Sayings in the world (I1) + check.
2. Threads to the sayings in the engine view (I1).
3. Loom vocabulary on spools, cut marking on the rail (I2) + check.

## Measurements
- Before (base 61668b1): no corpus line anywhere in the world (the 18 lines exist only in first-words-echo.ts);
  at the rung-3 call every guess is drawn the same size, no chances, nothing links a guess to a source.
  Loom: the count (9) had no visible basis; 4 numbered buttons (6/8/9/28).
- laddercheck after: proof 6 passes: 21 call rings (steps 0, 1) read only sayings passed by then. Calls printed:
  - step 0 "Skiff rise" (reads "skiff rise"): slowly / and / toward, each read 1x, all on the harbour log -> "um".
  - step 1 "Skiff rise toward" (reads "rise toward"): Bellweather 3x (harbour log + chant), the 1x (chant), Blossom 1x (festival).
- Proof catches bad data (checked by hand): a saying moved to step 2, a line removed, a hand split "enchant|ed",
  a vocabulary without the ch/ant trap (demo no longer shows longest first).
- kittest: +10 tests (pieces, fedBy, sayingsProof), 0 failures. npm run check: still exactly the 4 fixture lines.

## Lock contention (27 Nov, ~01:00-03:00)
- 6+ workers queue on game.lock; each wait was 25-50 min. Runs kept to: route views (v1), a top-down map, one
  flowcheck at 844x390 (sayings,skiff,loom), then the full flowcheck.
- Placement from the map (~28 px/m, north up): poster first sat inside the east planter; chant slate faced away;
  harbour log faced sideways to the approach. Moved (see ECHO_SAYINGS comments).

## Restart (27 Nov, ~04:15) and resume
- Container restarted mid-run; audit: tsc clean, CRLF kept in engine-holo/stop2-loom/speedrun.
- Committed: 2130cc3 (I1: sayings + threads), 4622acb (I2: Loom). Parts 1 and 2 share one commit (shared hunks).
- 844x390 run 1 (before restart): skiff + loom segments all passed (63); sayings segment failed at its start
  (localStorage before a page; fixed with h.fresh). Threads' in-hologram quotes were unreadable (~4 px):
  reworked into DOM notes pinned at the places (gold, edge cues) + "read N×" chips. Re-run pending.
- 844x390 run 2 (sayings,skiff): 47 passed, 0 failed. Looked at: each saying's close-up label (bell frame, chant,
  festival readable; harbour-log label absent in its final shot though the check saw it), threads at the rung-3
  call (harbour log note on its board, chant note at the left edge, gold beams, "read 3×"), first-call threads
  ("read 1×" chips covered the small words: moved below, commit a5c8c4f).
- Full flowcheck (touch, 393x760): queued.
- Full flowcheck (touch, 393x760, at a5c8c4f): 201 passed, 0 failed, 0 warnings (6 way checks included).
- Portrait: "enchanted" clipped at 393 px -> narrower letter cells under 520 px, targets still 44 px (6377097).
  Loom segment re-run at 393x760 and 844x390: 24/24 each; portrait marks shot looked at.

## Status: done. Open for the supervisor
- Real-GPU look: the 4 painted sayings (plaque on the bell frame, chant slate, festival poster, harbour log) and the
  gold thread beams; the plaque's height on the frame was never seen clearly in a software shot.
- The AI tester's phone API has tap/tapAt but no long-press: it reaches threads only by tapping a guess when not
  calling, and through the auto threads after a called cast.
- TEST-CONTRACT.md (not in this worktree) should list `__vlEditor` (marked answers) and `h.longPress`.
- Mira's sentence (the opening's ladder) corpus is not placed in the world: opening task's area.
