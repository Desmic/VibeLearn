# One reader over the rides landing (482b677)

26 December 2026, written by the supervisor at 15:42. Read by one reader, only for what stops the level or what a player would notice (`docs/WORKFLOWS.md` section 5; workflow `read-rides-landing`, run `wf_4b263787-7f4`). Code only; nothing was run.

**Findings: none.** With no finding there was nothing for a second reader to refute.

**The rest (passed to the builders as notes, not as rows: the first and third to ST4, the second to RD1):** (1) After the credits, a thing made between z -41 and -47 is not one that goes out (edgeSince begins at -47), so "ride" there is still the short loop; one made at the edge goes. This was so before the commit. (2) A finger held on the get-off sign until the ride has ended by itself could ask him on again when it lifts. (3) With a kite waiting over the water and a thing that only stands there made after it, the word "ride" does nothing; the ring, E and walking to the kite still take him. This was also so before.

## What the reader followed and found sound

Read from the commit's own files, by reading only: nothing was run.

"RIDE" AT THE WATER
- Said early, first time through: act() -> startRide -> early.goes -> early.id is kept -> wallTick 'armed' -> sendAsked -> sendOut -> asked -> comeFor -> begin. The word waits, and is not lost, while his first word aloud plays (aloudUntil), while his line is open, during the first 1.6 s, and while he stands on something he made. If another thing becomes the newest, or the thing is taken back, early.id is cleared and the ordinary 6.2 s sending still runs.
- One thing already waiting, a new one made, then "ride" at once: the 'waits' branch asks sendAsked first. The old thing is given back, and `lent` belongs to the new loan because takeThing runs before giveBack. The new one comes for him.
- Many of a thing: the first member is taken. The others stay in $.things, and "ride" said at the water then goes to the lent one.
- "bigger" said just before "ride": takeThing ends the growth, so its size is right when it goes out.
- Safe ground from the menu while it waits, comes or carries him: wallLeave gives the thing back and arms again, or ends the ride and gives back his line and feet.
- Continue on a finished game: phase 'after', voiceAt and `again` are set, so a word said at the edge is still one that goes out.
- E at the edge (goesOut) is held back for at most about 10 s after a making, and comes back by itself.

WATER RIDE
- The 6 s without the still place only delays 'calm'. It counts down in both 'ride' and 'calm', and is set to 0 once a player who has steered lets go for 12 s. The way home, the rest and the landing are still reached.
- The way home's lens starts from bPos and bLook, which are set at the only place 'ashore' begins. round() writes to its own vector. The lens ends where it did before.
- The lens rising with a throw applies only while he is off the water (s.off), and eases back after.

MADE BRIDGE
- The width he is held to (keep) is never more than the walkable half width, and opens by .5 m at both banks. He is moved toward the middle line, never off it, so he can step on from either end.
- A shape with no flat still gets .05 m to stand on and a floor .3 m to each side.
- Weak span: from the near side it throws him to z -10.2, from the far side to z -18.7. Both are the banks gap-again.ts uses. A span laid from one side and stepped on from the other gives at once and throws him to the other bank, on ground he can stand on.
- A new bridge replaces a limp one. A repainted bridge gets a new bender in every state after it has opened.
- After the credits the extra .36 m floor limit in gap-again.ts agrees with the .37 m hold.

COURT RIDES
- A still press on the sign of any length takes him down on release. A drag past 14 px steers. Over the stick's corner the old short press stays.
- The roof lens is bounded below by his own middle, and its lift eases to 0 once the roof is past. The ride's lens still fades out by lensK, which this commit does not touch.
