# Task B2 follow-up (branch fly2 from main e34f39d)

Asked (coordinator, after the RTX look at 1280x720 High, /tmp/claude-0/B2rtx):
1. gate labels small and washed out on the bright cloud sea: legible pill/outline, bigger, gold likely / violet odd,
   keep the fold-away;
2. in the hops (t≈4.5 s) the skiff and Zip sit at the right edge of a 16:9 frame, partly off it.

## Cause of 2
The flight's shot looks at a point 10 m down the lane; the hops' lane (hopLane, a wide S) bends hard just after
take-off, so the look swings off the craft, and main.ts follows a shot at rate 4/s, which trails it further. Not K2's
shoulder framing (shots set shoulder.k = 0) and not the lean (a roll about the view axis keeps the middle).

## Fix
- kit/lane-flight.ts: the look turns back toward the craft until it is within FRAME_A = 0.15 rad of the view's middle;
  the flight shot asks for rate 7 (4 on the landing).
- gate labels: gateTag, a two-line dark pill (word over chance) edged and inked gold (likely) or violet (odd), not tone
  mapped, height 2.3-2.7 m, staggered 2.8 m for 3-4 gates; fold-away unchanged.

## Measure (flightprobe, steered and odd, all flights, 1280x720 / 844x390 / 393x760)
- before: frozen main build /tmp/claude-0/fly2-out-base -> /tmp/claude-0/fly2-base-<vp>
- after: /tmp/claude-0/fly2-out-a1 -> /tmp/claude-0/fly2-a1-<vp>

## Results so far
- before (main): rider near/over the frame edge (|x| > 0.7 of half-width) in the hops: 1280x720 loom 8/15%, chime
  8/23% (steered/odd), worst x 0.98-1.48 (off screen); 844x390 3-18%, worst 1.22; 393x760 14-54%, worst up to 4.2.
- after a1 (FRAME_A .15, rate 7): 0% everywhere, worst 0.33 landscape / 0.59 portrait; but odd gates fell out of view
  on portrait (loom odd choice 45 -> 15%) -> FRAME_A .2 (3f631ce). Labels looked at (1280x720 frames): legible pills;
  the prompt word sat over the first fork's labels and the staggered top label touched the HUD -> fixed in 3f631ce.
- a2 (3f631ce, FRAME_A .2): landscape edge 0%, worst 0.33, choice back to 55-70%; flowcheck 268/0/0 (fly2-flow);
  portrait still 1-2% past 70% (worst 0.77) and the prompt word "Skiff" filled the lens at t 1.5 s at 1280x720.
- a3 (3b93291): the framing reads the lens (new optional `view` in the kit, passed from story via flight.ts): a narrow
  view sits up to 1.5x further back and holds the rider within half its half-width. Portrait: edge 0%, worst
  0.54-0.62, choice 33-48% (base 28-48%); 844x390 unchanged (0%, 0.33, 55-70%).
- a4 (449eb83): prompt words written high. Final flowcheck + 1280x720 hop look: fly2-flow4, fly2-a4-1280.
