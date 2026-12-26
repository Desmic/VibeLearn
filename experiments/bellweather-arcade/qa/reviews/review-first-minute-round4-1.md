# Reader over the first minute, round 4 (commit 875f527, builder FW1), 26 Dec 2026, written 17:05

One reader (Opus 5.6), by reading only, for the two kinds that count since 26 Dec: something that stops the level, or something a player would notice. **No findings**, so no second reader ran.

## The rest (not rows)

If another voice still has 2.6 to 5.2 s to run when a scary dragon is made, the child's "...Put him back." can come after the 4.2 s judging picture has let go. The line is still heard.

## Paths followed and found sound

Read only, at commit 875f527; nothing was run.
1. Making's shot to judging. When no nearer picture exists, detail.start is set past MAKING.judged. The next frameShots then clears `detail`, with no glide because detail.from is unset. makingShot goes false, `judges` frames the verdict, and answerWhen lets the child answer. If the player walks or drags, the shot is dropped and the answer still comes.
2. Letting go. 'made' always ends: at judge.secs after an answer, or at wait + silent with none (a word nobody replies to, a grave word). 'judged' then finishes once the want lapses or Mira takes the floor. `shot = null`, setLens(null) and drawn(false) all follow in the same tick, and end() clears the flag too.
3. seeBoth, hold and barred. A fallback plan always exists when no place is open. meshFirstHit returning undefined or null is handled. An empty box or missing body keeps the default size. The 'thing unknown' case uses the child's own place.
4. placeFor. A spanning, standing or flying first thing at both aspects always gets a best spot. The water cost is a weight, not a ban.
5. who-answers. A lapsed want reopens only for a reply that settles it, and it is closed as met in the same call, so no want is left open to hold 'judged'. Settled wants are not reopened. hush (Mira's floor) still blocks it. The lapsed kite, garden and note wants follow the same path, and their lines still make sense late.
6. town-life. tellsHim applies only while the child is staged and the lens is on them. shotSubject is read by occluders.ts on the same root.
7. Offered words. The first three words skip the new row code. The jump-and-regrow fires once per move, because S.y then equals S.to. His own line stays the heaviest cost.
8. hud-world. The child's line always gets a place, since these are costs only.
9. zip-notices. BackAway is in the files already fetched, and act() plays it once.
10. Continue and later starts. The changed code adds no new state that is saved or needed there.

## Not covered by reading

None of round 4 has been seen from the film's real end; the step back at "bigger" and the passer-by mend have not been seen in the running game (FW1 has these as its next step).
