# A reader over ST4's landing (commit 72db1de), 26 December 2026

One reader (Opus 5.6), by reading the files as the commit leaves them; nothing was run. The brief: only what stops the
level or what a player would notice. A second reader comes only if the first finds something.

**Findings: none.**

## One small thing, not a finding (with ST4)

"ride the grave", said by name while a kite was the last thing made, rides the kite: the change in talk.ts calls
`o.act('ride')`, which acts on the last thing made.

## Checked and fine

1. **"ride" on the shore (z below -41).** shoreRide sets early.id only when early.goes() is true (armed or waits, phase
   after, voice back). sendAsked then sends the thing out and sets asked, and comeFor takes him. When goes() is false it
   falls through to the old ride, so the word is never swallowed for good.
2. **Could the called-back kite go to and fro for ever** (state back, mount, shoreRide, out again)? No. Ground ends near
   z -57.2 (INWARD_WAY.beyond) and the waiting place is between z -47.2 and -45, so anywhere past -41 is within the 15 m
   limit and callBack cannot start there. From z -41 toward the court, mount finds nothing lent and gives the ordinary
   ride.
3. **After that far ride.** Before his first wall ride, `called` with nearEdge sends the kite out again when he is near
   the edge, so the way to the Gate stays open. After the credits it stays with him, and "ride" on the shore still
   sends it.
4. **State back.** Taking the thing back, the menu's safe ground (wallLeave) and an open say line all return to armed.
   The Gate is held only for the 1.1 to 2.6 s of the flight.
5. **The court with nothing waiting.** shoreRide returns false at once, so "ride" goes on as before. "ride" with a
   grave word standing now reaches act(), which takes an older thing within 9 m or turns his head. The bridge over the
   gap, his stone (askBack) and crossGap are unchanged in effect.
6. **The `straight` .9 limit** applies only once the city is his. The first ride keeps .5, and the ring and "ride"
   still work.
7. **steered-seat.** `beam` is optional and only the wall ride gives it. Without it `under` stays 0, so height and tilt
   are as before for any other ride. fit.wide is always at least .5.
8. **wall-ride.** crest.tick still runs once a step in every phase. cameOut is still read in the same step, so coming
   out of the wave still gives its sound, splash and speed.
9. **Home.** The credits and Continue use the same place and yaw ([-1.1, .9], facing the court). goHome gives back
   lens, say line and phase, and wallAgain re-arms from over. Whether the lens sees him there rests on the builder's
   stills, not on the reading.
10. **gap-again.** With MIDDLE gone, the bridge's breadth is held by tickBridge in ride-place.ts (read in the working
    tree, not at the commit).

## Known before the read (the builder's own list)

Walking home past the waiting kite he is still taken in 2 of 5 walks (W1226-ST4-17, in work); after "many kites" with
an older kite there none goes out over the water for 22 to 29 s (W1226-ST4-16, in work); after the seal, if his word
waits over the water and he walks on to the end of the bridge of light, nothing brings the Gate (G-WAYBACK-3, in work,
not part of this landing); the far "ride" was not seen at 844x390; no other ride was run with the seat's new setting;
thumb input was not run.
