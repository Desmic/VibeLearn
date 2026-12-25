# TASK ST3 notes: the pool and the seal

Model: Claude Opus 5.6 (`claude-opus-5-6`). Started 25 December 2026, 14:07. Brief `docs/briefs/task-ST3.md`. Scratch `_scratch_review/st3/`; the one build copy `game-a` (node_modules and public are junctions).

## Tools
- `tools/probes/st3-build.sh [try]`: the checkout's src into game-a; `try` lays `_scratch_review/st3/try/src` over it (changes for files JB1 holds).
- `tools/probes/st3-live.mjs`: a window played by hand from a file of moves that may grow while it is open (keys, taps where a thing is drawn, stills, sheets).

## Done
- (14:09) The two bridges: `src/kit/ribbon-bridge.ts` (new), three places in `src/city/city.ts`. Cream ribbon a hand high, a scroll at each end, instead of the .65 m board. Types clean, built, not yet seen.

- `src/kit/ribbon-bridge.ts`: scrolls rounded, and `ribbonSeat` (the sleeper's seat, used by `pool-life.ts`). Shapes seen on a bare page only.
- `src/city/quiet-isles.ts` `sealSurface().opening(r, held)`: the face opens from its middle. Used only by my held change to seal-place.ts.
- `src/kit/breaker.ts`: a curling wave for the seal's high tide (bare page only); `src/city/seal-contest.ts` draws it and a repainted low sheet. Not wired in the checkout.
- `src/kit/inward-ring.ts`: key numbers on the ring's pearls (`ring.keys`, off until inward-place.ts sets it), `touchMark`.
- Held changes (JB1's files) are kept by `_scratch_review/st3/patch.py` (writes to `st3/try/src`; `--contest` wires DU1's round too; `--land` writes the checkout, only once the join is closed).

## Decided by the supervisor (25 Dec, 14:32)
- The contest of made things is built under the stop rule: not fun after two days of work, it comes out; say which and why. Until it has been seen playing, the level finishes without it.
- Two real guesses at each pool lock, with quiet help, stay.

## Seen (25 Dec, my build copies, RTX, silent; stills in quality/st3)
- Pool: all three locks opened in one pass at 844x390 (speakers and words by taps at the page, walks scripted, I knew the answers). 1920 looked at through the first lock and beside the boat.
- One circle, one hanging line, a mark for E or a finger; his ring comes with the first words he hears and folds after each answer; Enter opens the say line beside the pool.
- Contest: kite beat the low tide and the pull, boat beat the low tide and the high wave, kite lost to the high wave, heron lost to the pull. Every one ran from a script.
- What flies waits behind him during the last exchange and goes through the open seal first.
- With `contest=0` and my other changes the three exchanges still run to the end (844).

## The page she left (asked for by the supervisor: nothing after the loss carries Mira)
`src/city/mira-trace.ts`: her unfinished page floats on the pool, lifts off when the pool has answered, is held flat against the shut seal, and is first out through the middle. No line about it. Built and type-checked, not yet seen. For Desmic's review: the page's words are the ones on the page at the loss; the red drop where her line stops is new.

## Land
`python _scratch_review/st3/patch.py --land` (without `--contest`) once the supervisor frees inward-place.ts, seal-place.ts, play.ts. It stops if one of the files is no longer the text my last build was made from.

## Next
- See the bridges; play the pool by hand; the pool as one picture; then the brief's order.

## Asked for
- ST4: `opened.aim` about 1.6 (was .2), so the wall of water is in the frame as the seal opens. Not tried.
- JB1: at the `pf3=inward` start the say line stands open and W types; does it on the real way across the gap?

## Measurements
- (none)
