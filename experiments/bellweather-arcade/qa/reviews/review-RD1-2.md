# Readers over the way off a ride (RD1), second review

26 December 2026, written by the supervisor at 06:15. Three readers (Opus) went over RD1's change of 26 December, the one that lets a player get off a ride (ledger SK1226-01: an outside tester was carried off by a dragon and could not get down), each from one angle: can he still be stuck (TRAP), where does he come down and what is left behind (LAND), the key, the button and the tap (HANDS). A second reader then tried to refute each finding from the code (workflow `read-rd1-way-off-a-ride`, run `wf_9acb91b6-2fb`). Nine findings, nine confirmed; TRAP-2 and LAND-2 are the same thing found twice. All of it is by reading: nothing here was seen on the running game. The change itself was seen on the RTX by its builder (dragon, kite and boat at both sizes) and is landed as it stood; these rows go back to the builder, HANDS-1 and TRAP-1 first.

| id | severity | what a player meets | second reader |
|---|---|---|---|
| HANDS-1 | would notice | **A drag that steers the ride sets him down at once if it begins on or near the mark, and every other drag keeps the mark lit** | confirmed |
| TRAP-1 | would notice | **On the ride over the gap, E, the pad's button, a tap and the menu's way back all still do nothing, and no sign shows** | confirmed |
| HANDS-2 | might notice | **On the unsteered loop, a second impatient E puts him straight back on** | confirmed |
| HANDS-3 | might notice | **On the loop beside the pool or the seal's speakers, one E gets him off and also makes the nearest thing speak** | confirmed |
| HANDS-4 | might notice | **E under the pause card takes him off the ride** | confirmed |
| HANDS-5 | might notice | **On a pad, the buttons a player would try for getting off neither get him off nor bring up the mark** | confirmed |
| LAND-2 | might notice | **Taking the mount back in mid-air can still set him down in a closed pocket behind the planters** | confirmed |
| TRAP-2 | might notice | **Taking the mount back in the air can still drop him into the closed pocket behind the planters** | confirmed |
| LAND-1 | might notice | **A save made in mid-ride puts the mount back out in the open sky, where he cannot walk to it** | confirmed |

## HANDS-1: A drag that steers the ride sets him down at once if it begins on or near the mark, and every other drag keeps the mark lit

**Severity:** would notice. **Second reader:** confirmed.

**What the player does.** Say "dragon", get on. Steer by dragging across the picture with the mouse or the right thumb; this is a real way to steer a ride. (a) In the first 7 s, start a drag just right of Zip, near the middle of the picture. (b) Later, start one drag anywhere on the open picture, let go, then start the next one near the middle within 5 s.

**What he meets.** The moment the button or finger goes down within 46 px of the mark, before any movement, the ride is over: the dragon dives for the ground and the stick cannot call it back. He meant to turn. Each drag begun elsewhere is also treated as a press that "does nothing", so the mark is relit for 5 s each time. For someone who steers by dragging, the mark is up nearly all the time, close to where the next drag begins.

**Proof (first reader).** main.ts:1138, rideInput: `(dragging&&ridePos?T.MathUtils.clamp(flightDrag/60,-1,1):0)`. The pointermove at main.ts:1454 adds to flightDrag while ridePos is set, so a drag banks the mount. In ride-place.ts:287 the canvas branch acts on the bare pointerdown: `if (!stick) { if (touch()) { e.stopPropagation(); e.preventDefault(); } return; }`, and touch() is askDown() while he is carried. askDown calls bringDown (hurry), which no input cancels. Only the .stick-zone branch waits for a short, still release (350 ms, 12 px). For a press off the mark, the same line runs `if (R && !stick) nothing();`, which sets sign.left to at least RIDE_SIGN.asked (5 s) even when the press is the start of a steering drag. placeSign puts the mark at .55 m + .24 of the mount's width to the right of his seat, so near the middle of the picture. The same fault was mended for the ring on the waiting ride (src/run/waiting-mark.ts: "a drag begun here still turns the view", commit 57d7497).

**Where.** `src/city/ride-place.ts` line 287

**Smallest mend (first reader).** While he is carried, use the stick branch's rule on the canvas too: leave the pointerdown alone, and call askDown on a pointerup within 350 ms and 12 px. Call nothing() on that same short, still release, not on the pointerdown.

**Second reader.** A drag really steers the ride: main.ts:1454 adds to flightDrag while ridePos is set, and main.ts:1138 feeds flightDrag/60 into rideInput. The ride's listener (ride-place.ts:287) is a window capture listener. For a canvas press within 46 px of a lit mark it calls touch(), then askDown(), then bringDown() on the bare pointerdown, and stopPropagation keeps the drag from ever starting. mount-ride.ts:209 sets hurry, and nothing the player does cancels it. The mark is lit for the first 7 s (RIDE_SIGN.first), so path (a) works. For path (b), a canvas press off the mark, or with the mark hidden, runs `if (R && !stick) nothing()`. That sets sign.left to at least 5 s even when the press begins a steering drag, so the next drag begun near Zip can land on a lit mark. No guard between the two tells a drag from a tap.

**Mend after the second reading.** The proposed rule is right. Test the distance and sign.on at the pointerdown, because the mark moves with the mount. Leave that pointerdown alone. Call askDown(), or nothing() when the press was off the mark, on a pointerup within 350 ms and 12 px. Apply this only when carried(), so the ring for getting on stays as it is.

## TRAP-1: On the ride over the gap, E, the pad's button, a tap and the menu's way back all still do nothing, and no sign shows

**Severity:** would notice. **Second reader:** confirmed.

**What the player does.** After the Warden has taken his words, with the door open, the player stands at the gap and says a thing that carries ("boat"), or a long kite. About 1.2 s later it takes him up by itself. He holds W or pushes the stick to steer, as the court rides taught him, and wants to get off. He presses E or the pad's button, taps the mount, then opens the menu and chooses "Back to safe ground".

**What he meets.** E, the button and the tap do nothing, and no mark appears to answer them. The menu closes and he is still in the air. While he keeps steering, the ride never ends: it only turns him round at the edge of the gap's sky. This is the outside tester's case again, on a ride he did not board himself. Two unmarked ways do end it: let go of everything (after 1.5 s it goes across by itself and sets him down on the far side), or hold the stick back for up to 1.6 s (it also goes across). So he is not stuck for ever, but nothing tells him this.

**Proof (first reader).** play-rides.ts crossGap: `ridePlace().across(far); startRide(t, ...)` runs 1.2 s after the answer, with no touch of his. That sets goalNext, so R.goal is set in begin().
ride-place.ts mayAsk(): `!!R?.ride && R.step === 'fly' && !R.goal && ...` is false for the whole ride. So askDown() returns false (line 176), tickSign sets sign.on = false, nothing() does nothing, and the pointerdown listener returns at `!offered && !mayAsk() && !o.loop?.()`.
leave(): `if (!R || R.goal) return false`. resume.ts safeSpot then returns 'stay', and main.ts only does `pause(false)`.
mount-ride.ts tick(): `if (hand) { alone = 0; ... }` and the goal is taken only when `alone > o.alone` or `asked` (stick held back). With the stick held forward or sideways neither happens. The comment "on his way over the gap, which ends by itself" is true only with the hands off.

**Where.** `src/city/ride-place.ts` line 172

**Smallest mend (first reader).** Drop `!R.goal` from mayAsk(), and in askDown() use the far landing when R.goal is set: `const G = r.goal ? { x: r.goal.x, z: r.goal.z } : landingNear(...) ?? ...`. bringDown then takes him across at once, and the sign shows and tells the truth. The menu's 'stay' can remain, because E now works.

**Second reader.** Followed step by step in the working files; nothing stops it.
1. The gap's 'carry', 'flock' and 'kite' answers go through play-problems.ts solve() to crossGap(). With rides on, that runs `$.later(1.2, () => { ridePlace().across(far); startRide(t, ...) })`, with no touch from him. No path is passed and here() is true because goalNext is set, so the ride is steered. begin() then sets R.goal.
2. mayAsk() needs `!R.goal`, so it is false for the whole ride. o.loop() is also false, because riding.steered is true (and riding.then is set). So askDown() returns false for E and the pad's button, tickSign() keeps sign.on false, nothing() does nothing, and the pointerdown listener returns at its first test.
3. In the menu, leave() returns false on R.goal, so safeSpot() gives 'stay' and he remains in the air.
4. In mount-ride.ts tick(), any stick input sets alone = 0. A goal is only taken from `sent`, from a pull back (`asked`), or when alone > o.alone (1.5 s at the gap). Steering forward or sideways never ends the ride; near the edge it is only turned toward home. The `land` test (within 1.5 m of the far side) does not end it either.
This is deliberate but rests on a wrong belief: the code comment and TASK-RD1-NOTES line 230 say the ride 'ends by itself', which is true only with the hands off.
Limit: it is not a trap for good. Releasing the stick for 1.5 s, or holding it back, takes him across. A player who lets go of W to press E or use the menu will often be carried over soon after. The dead key and missing sign are real; 'would notice' is fair.

**Mend after the second reading.** The proposed mend is right and small. Drop `!R.goal` from mayAsk() only; mayTalk has its own test and should keep it. In askDown() use `r.goal ? { x: r.goal.x, z: r.goal.z } : landingNear(...) ?? ...`. The goal branch is essential, because landingNear() only knows the court (MOUNT_LAND) and would bring him back to the near side with the gap marked solved. bringDown() then glides him to the far side, and setOut() already lifts the path over what stands in the way. Correct the comments on leave() and in the notes that say this ride ends by itself.

## HANDS-2: On the unsteered loop, a second impatient E puts him straight back on

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** Win the seal so his voice is back (the play's phase is 'all' again) and stay out there, away from the court. Say "dragon" and press E at the ring: the loop begins. Press E to get off. The glide down takes 0.5 to 1.5 s, so press E again as he lands or just after.

**What he meets.** The second press boards him again and the loop of about 9 s starts over. Someone who taps E until he is off goes round again. After a steered ride the game ignores this for 1.5 s; after the loop it does not.

**Proof (first reader).** ride-place.ts tickOffer skips the mount he just left only with `m === setDownBy && clock - setDownAt < 1.5`. setDownBy and setDownAt are written at the end of tickRide's 'off' step and in leave() after its early return for the loop. They are not written by loopDown, by the loop's own end (play-rides.ts tickRide, `if (R.k >= 1)`), or by loopCut. When the loop ends the mount is at his feet in 'hover' mode, with its home about 3.05 m away (2.6 m to the side, 1.6 m away from the lens). The 'on its way' test (over 3 m from home) therefore stops hiding it after about 5 cm of drift, and it is then well inside OFFER.reach (2.8 m). getOn needs only `offered && !R && o.open()`, and open() is true again once `riding` is null. The phase is 'all' out there because regain() (play.ts:783) sets it when his voice returns.

**Where.** `src/city/ride-place.ts` line 272

**Smallest mend (first reader).** In tickOffer, while o.loop?.() is true or the loop's glide down is running, keep `setDownAt = clock` and set `setDownBy` to the mount carrying him. The same 1.5 s then holds after the loop, however it ends.

**Second reader.** tickOffer's 1.5 s guard needs setDownBy and setDownAt. These are written only at the end of the steered 'off' step and in leave() after its early return for the loop. loopDown (endRide) and the unsteered end in play-rides.ts tickRide write only the play's own setDown, which tickOffer does not read. When the loop ends the mount is at his feet in hover mode, 3.05 m from its new home, so the 'over 3 m from home' skip ends after a few cm of drift. It is then inside OFFER.reach. open() is true again (phase 'all', riding null), so the next E calls getOn and the loop restarts. A press during the glide itself does nothing.

The named place works only in part. Just after the seal opens, wall-way.ts wallTick (state 'armed') sends the newest thing out over the water once it is older than 6.2 s and he is not riding. There the second E boards again only if he got off before that age. The plain path is after the Gate: walk back over the gap to the pool, say "dragon", press E, press E to get off, and press E again just after landing. Things made there are not sent out, because edgeSince is Infinity while z >= -47.

**Mend after the second reading.** The proposed mend is awkward: loop() is already false during the glide down (riding.down), and ride-place does not know which mount the loop uses. It is smaller in play-rides.ts, which already records setDown = R.m at the loop's end and in loopCut. Store the time beside it, and have the host's `free:` refuse that member for 1.5 s: `&& !(t.members[0] === setDown && $.clock - setDownT < 1.5)`.

## HANDS-3: On the loop beside the pool or the seal's speakers, one E gets him off and also makes the nearest thing speak

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** After the gap, stand by one of the things that speak at the pool or before the seal, for example the lodge door, which can be touched from 4.2 m. With a dragon made there, say "ride". While the loop carries him past the speaker, press E to get off.

**What he meets.** One press does two things. He is sent down, and the speaker also says its line and its words fly to him. At the pool this counts as listening and can open his ring of words while he is still landing. Two E marks can be up at once: the get-off sign beside him and the speaker's own mark.

**Proof (first reader).** inward-place.ts:392: `if (e.key === 'e' || e.key === 'E') { const S = near(); if (S) { touch(S); e.preventDefault(); } }`. It is gated only by api.active, with no test for being carried, and near() measures from o.zip(), which the loop moves. tickMark (inward-place.ts:330) shows that mark under the same conditions. The ride's E listener (ride-place.ts:286) is another window keydown listener. It checks neither e.defaultPrevented nor the speaker, and neither listener stops the other. Away from the court the loop stays within about 3 m of where he got on (play-rides.ts startRide: r0 is 0 and the radius is Math.min(R, 3 + r0)), so he stays near the speaker. Before this change E did nothing for the ride there.

**Where.** `src/city/ride-place.ts` line 286

**Smallest mend (first reader).** While he is carried, let the ride have E alone: in inward-place.ts, have onKey and tickMark return early when `window.__vlPlay?.riding` is set.

**Second reader.** The core is right, but the place and some of the effects are wrong. inward-place.ts:392 calls touch(near()) on any E while api.active, with no test for being carried, and api.active is never set back to false. The ride's own listener (ride-place.ts:286) also acts, and neither stops the other. The loop stays within about 3 m of where he got on, so a pool speaker can be within keyReach (2.6 m).

The route needs phase 'all': after the seal, or after the Gate, walk to the pool, make a dragon beside the lily or the boat, get on, and press E near the speaker to get off. He is sent down and the speaker also says its line, with its words flying to him.

Three parts do not hold:
1. The lodge door cannot do it then. It is one of SEAL.sources, and touch() returns at line 245 once the seal is won.
2. Before the seal is won he is in phase 'words'. Met words are cleared at the loss, and I found no pool line that gives him 'ride' or another ride word, so the loop there is all but out of reach.
3. With the pool solved its lines no longer hang (line 304, `!solved`), so the speaker's own E mark is not up beside the get-off sign, and his ring does not open.

This is a small nuisance: one extra spoken line.

**Mend after the second reading.** One condition in onKey is enough: `const S = (window as any).__vlPlay?.riding ? null : near()`. tickMark needs no change, because its mark is not shown in the states where this can happen.

## HANDS-4: E under the pause card takes him off the ride

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** On a dragon, press Escape to look in the menu for a way off. With the pause card open, press E (the sign has just shown him that letter). Then choose Resume.

**What he meets.** Nothing seems to happen on the card, though a whoosh may sound. When play resumes the dragon is already diving for the ground and cannot be called back, even if he had decided to go on flying.

**Proof (first reader).** The keydown test at ride-place.ts:286 covers repeat, modifier keys, a focused field and writing(), but not a paused game. mayAsk() and askDown() do not test it either. Boarding is safe because getOn asks o.open(), and courtHis() returns false for 'is-paused'. The new way off skips that test. main.ts:1451 returns on `if(paused)return` before its own E, and waiting-mark.ts tests '#app.is-paused' for the same reason. The request is stored in the ride (sent, hurry) and runs on the first tick after Resume.

**Where.** `src/city/ride-place.ts` line 286

**Smallest mend (first reader).** Add `|| document.querySelector('#app.is-paused')` to the early return of the E listener, and to the listener that calls nothing().

**Second reader.** On Escape, main.ts:1442 sets is-paused, cancels the frame loop and focuses the Resume button. The E listener at ride-place.ts:286 refuses only a focused input or textarea, and Resume is a button. While he is carried its last test is writing(), which is false. No menu key handler stops E: menu-tabs handles only arrows, and main.ts's own listener just returns when paused. So touch() calls askDown(), mayAsk() has no pause test, and r.sent and M.bringDown() are set. After Resume the first ticks run the hurried descent, which nothing cancels. On the unsteered loop, loopDown does the same through endRide. Boarding is safe only because open() asks courtHis(), which tests is-paused. A pad cannot cause this, since A in the menu clicks the lit row and sends no KeyE.

**Mend after the second reading.** One test at the top of askDown() covers the key and the loop: `if (document.querySelector('#app.is-paused')) return false;`. The nothing() listener can be left as it is, because relighting the mark under the card does no harm.

## HANDS-5: On a pad, the buttons a player would try for getting off neither get him off nor bring up the mark

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** With a pad, get on a dragon and keep steering past the first 7 s, until the mark has gone. Press B (back) or Y (the leap) to get off.

**What he meets.** Nothing happens and no mark answers. On a keyboard, Space brings the mark up at once. On the pad the mark stays hidden until he rests the stick for 2.5 s or the 22 s reminder comes round.

**Proof (first reader).** nothing() is called only from the window keydown listener and the canvas pointerdown (ride-place.ts:285 and 287). In hands.ts pad.on.press, B.back does something only when where() is 'line' or 'ring'. On a ride where() is 'walk', so no key is sent. Y is not sent as a key either: leap-place.ts reads it through __vlHands.held(3), and may() refuses while he is carried. Only A (KeyE) and X (a made Space) reach ride-place.ts.

**Where.** `src/city/ride-place.ts` line 285

**Smallest mend (first reader).** In tickSign, call nothing() when the pad's button 1 or 3 has just gone down (window.__vlHands?.held(1) or held(3) rising from 0).

**Second reader.** nothing() is called only from the window keydown listener (ride-place.ts:285) and the canvas pointerdown (line 287). In hands.ts pad.on.press, where() is 'walk' on a ride, and the B.back branch acts only for 'line' and 'ring', so B sends nothing. Y (button 3) has no branch there and no key is sent; the leap reads it through held(3), and main.ts move() releases the leap while ridePos is set. After the first 7 s, a player who keeps the stick pushed (so ride.alone stays near 0) gets no answer to B or Y until the 22 s reminder. A does take him down, X (a made Space) does light the mark, and resting the stick for 2.5 s shows it, so this is a missing hint and not a stuck state.

**Mend after the second reading.** The proposed mend works. In tickSign keep last frame's `held(1) || held(3)` from window.__vlHands, and call nothing() when it goes from 0 to more than 0. nothing() already checks mayAsk() and writing(), so B used to take back a word in the say line stays silent.

## LAND-2: Taking the mount back in mid-air can still set him down in a closed pocket behind the planters

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** Say "red kite", press E, fly over the court's south-west corner (about x -7.8 to -6.6, z 7 to 8.2, behind the planters). Open the say line there and say "undo" (or "kite go away") while the kite is over that ground. It needs him over a small patch at that moment, so it is rare.

**What he meets.** The kite is gone and he stands in the pocket with no way out on foot. This is the same closed pocket RD1 set out to rule out. The menu's "Back to safe ground" or a newly made mount gets him out. Read from the code, not run.

**Proof (first reader).** ride-place.ts:196: when `r.t.gone`, `free = o.walkable(P.x, P.z)` and offTo is set to P. It asks only `walkable`, never `isLinked` (line 117), while `landable` and `standing` (line 121) now do. He may speak while riding (`mayTalk`, used by main.ts:1167), and talk.ts undo -> takeBack -> unmake sets t.gone with no exception for the ridden thing. The builder's own LINK map (_scratch_review/rd1/down-1920d/kite/log.txt) shows cells marked P (walkable, not joined) in that corner, and TASK-RD1-NOTES.md says the pocket at about (-7, 7.5) has no way out on foot.

**Where.** `src/city/ride-place.ts` line 196

**Smallest mend (first reader).** In the `r.t.gone` line use `free = standing(P.x, P.z)`, and when it is false use `nearestGround(P.x, P.z, standing)` before falling back to r.to.

**Second reader.** The code path is as described. mayTalk is true in the 'fly' step, and dream.ts canOpen lets him open the line there. While it is open the mount glides with HANDS_OFF. talk.ts 'undo' goes to takeBack and then o.unmake, which sets t.gone with no exception for the ridden thing. The next tickRide takes the `r.t.gone` line: `free = o.walkable(P.x, P.z)`, offTo = P, k = 1. He is put down at that spot at once, without isLinked or standing being asked. The builder's own LINK map shows walkable cells that are not joined ('P') at about x -7.8, z 7.0; x -7.8 to -6.6, z 7.6; and x -7.8 to -7.2, z 8.2. RD1 added the linked test to `landable` and `standing` but not to this line. It is very rare: the patch is about 1.2 m across, and the glide must be over it at the moment the word lands. 'No way out on foot' is the builder's note and holds for walking. The finding overstates it by naming only the menu or a new mount as ways out. The leap (Space) can put him on the west rail (.84 m over the paving against a 1.2 m leap), and he may get out along or round it. Only the running game shows that: watch whether a leap from (-7.2, 7.6) on to the rail and north gets him back to the court.

**Mend after the second reading.** Smaller: in the `r.t.gone` line change only the test, `free = standing(P.x, P.z)`. When it is false the line already falls back to r.to, the spot by where he got on. The nearestGround step is not needed. If it is wanted, use it only when o.walkable(P.x, P.z) is true but standing is false, so that a mount taken back out over the sky still returns him to where he got on, as now.

## TRAP-2: Taking the mount back in the air can still drop him into the closed pocket behind the planters

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** In the morning court he rides a kite or dragon low or high over the planters near (-7, 7.5). From its back he opens his say line and says "undo" (or "no kite", "make it go away") while the mount is over the pocket. It glides on by itself while he types, so this needs some luck with where it is when the word lands.

**What he meets.** The mount vanishes and he is put on the ground straight below, inside the pocket RD1 found has no way out on foot. The other landings now refuse that pocket; this one does not. He can still get out by the menu's "Back to safe ground" or by saying and riding another mount, but walking does nothing useful.

**Proof (first reader).** ride-place.ts tickRide: `if (r.t.gone && r.step !== 'off') { ... free = o.walkable(P.x, P.z); ... r.offTo.set(free ? P.x : r.to.x, g(), free ? P.z : r.to.z); r.step = 'off'; r.k = 1; }` asks only walkable(), not isLinked().
The pocket is walkable ground: TASK-RD1-NOTES.md line 232 (b), "a pocket behind the planters at about (-7, 7.5) with no way out on foot".
He may speak up there: dream.ts canOpen allows it when `play.rides.mayTalk`, which is true for a steered court ride. talk.ts undo() calls takeBack(), then unmake(), which sets t.gone = true, with no exception for the thing that carries him.
Found by reading; not played.

**Where.** `src/city/ride-place.ts` line 196

**Smallest mend (first reader).** In that line make it `free = o.walkable(P.x, P.z) && (!!r.goal || isLinked(P.x, P.z))`, and when not free use `landingNear(P.x, P.z) ?? r.to`. The same isLinked test could go into abort().

**Second reader.** The path exists in the code; how often it is met depends on luck with position.
1. While he flies a court ride, mayTalk is true (step 'fly', no goal, not sent), so dream.ts canOpen lets him open the say line.
2. While he writes, the mount gets HANDS_OFF and glides. It starts for home only after 13 s (MOUNT_STEPS.alone), so there is time to type 'undo'.
3. talk.ts undo() finds the target through byName() and calls takeBack(), then o.unmake(t, false). unmake() sets t.gone = true, with no exception for the thing that carries him.
4. The next tickRide() enters `if (r.t.gone && r.step !== 'off')`. There `free = o.walkable(P.x, P.z)` alone decides that he comes down straight below, with r.k = 1 so it is immediate. isLinked() is not asked, and the later 'off' code does not correct offTo.
5. The pocket is walkable by that same test: the builder's note (b) says he was set down there and could not walk out, and isLinked() was added to landable() and standing() for that reason. This line was missed. The line itself is older (RD1-R3), but the change leaves it open.
Not settled by reading: the size of the pocket, and whether his leap (Space) clears what closes it. No low bed is listed at that spot in OA_BEDS, so the leap may not help. The menu's way back does work on foot. 'Might notice' is right, at the low end.

**Mend after the second reading.** In that line use `free = o.walkable(P.x, P.z) && (!!r.goal || isLinked(P.x, P.z))`, and when not free take `(r.goal ? null : landingNear(P.x, P.z)) ?? r.to`. The added guard on landingNear matters because it only knows the court, and link() is not run for a ride over the gap. Leave abort() alone: the menu's way back moves him straight after it, and R is already null there, so a copied `R.goal` test would not work.

## LAND-1: A save made in mid-ride puts the mount back out in the open sky, where he cannot walk to it

**Severity:** might notice. **Second reader:** confirmed.

**What the player does.** In the morning: say "dragon", press E, fly out past the court's edge (the ride may go to x -21..30, z -30..21). While still riding, reload or close the page, switch away on a phone and have the page dropped, or open the menu and change the graphics quality (which reloads). Then come back or continue.

**What he meets.** He stands safely at the court's start, but the dragon he was riding hangs beyond the rail at the spot in the sky where the page was left, up to about 20 m from any ground he can walk on. No boarding mark can appear for it. He has to say "ride" (if it was the last thing put back) or make another one. Read from the code, not run. The fault is older than RD1; RD1 now keeps mounts within his call after E and after the menu, but not on this path.

**Proof (first reader).** keeping.ts:133 stores every thing with `at: t.at`, which play.ts:758 reads from `members[0].holder.position`, the ridden mount's place in the air. keeping.ts:171 writes on hidden and pagehide with look(true); the quality buttons call keepNow (main.ts:1318). play-return.ts:73 restores with `m.holder.position.add(d); m.place = m.holder.position.clone(); m.body.home.copy(m.place)`, with no check that he can reach it. The hover mode in thing-world.ts circles `b.home` and does not clamp it to the court (only float and ground things are clamped). tickOffer offers a mount only within OFFER.reach 2.8 m plus half its radius. RD1's `rest`/`perch`/`beside` are not called on restore.

**Where.** `src/city/play-return.ts` line 73

**Smallest mend (first reader).** In putBackThings, for a thing that carries and flies or floats, if no walkable ground lies within about 2.5 m of k.at, skip the move (`d`) and leave it where `say` has just placed it beside him.

**Second reader.** Followed step by step in the working files; no guard stops it for a thing that flies (dragon, kite). (1) While he rides, ride-place.ts tickRide calls putNose, which writes the mount's holder.position each frame from the ride's position. That may lie anywhere in MOUNT_SKY.ends (x -21..30, z -30..21). (2) play.ts:758 gives `at` from members[0].holder.position, and keeping.ts factsOf stores it for the 'morning' place. placeOf and look(true) never ask whether he is riding, so hidden, pagehide and the quality button (main.ts:1318, keepNow) all write it. (3) On return, resume.ts comeBack puts him at the morning ground (-1.2, 5.6). putBackThings (play-return.ts:72-73) then moves the new mount by `d` to the saved spot and sets both m.place and body.home there. (4) Nothing brings it back. thing-world.ts hover circles b.home with no clamp, and play.ts tickPlaces pulls home toward m.place, which is the same far spot. tickSight moves a thing only when it stands between the lens and him. (5) tickOffer needs it within 2.8 m plus half its radius, so there is no mark. Two limits. A thing that floats (boat, balloon, cloud) is not left far out: thing-world.ts clamps b.home to the court's bounds plus 2 m every tick. So this is about flying mounts only. Saying 'ride' does fetch it, because hersMakes leaves lastMade on the last thing put back when nothing was made before, and begin() makes it come to him. It is not a stuck state. The fault is older than RD1, which leaves it open.

**Mend after the second reading.** The proposed mend is right in kind and place. In putBackThings, for a thing with carries >= .5 and flies >= .5, skip the `holder.position.add(d)` move when no $.o.walkable point lies within about 2.5 m of (k.at[0], k.at[2]). Leave it where `say` settled it, but still finish its grow. Floating things do not need it. Do not change `at` in play.ts:758, because the leap's tap test reads it too.

## Read and found sound

Read the whole diff and followed each way off in the working files. Nothing was run; the builder's logs were read as supporting evidence.

- Spot chosen by askDown: landingNear uses `landable`, which needs five walkable points and ground joined to the open court. If none is found it falls back to where he got on. If the open middle is blocked, `link` drops its test instead of refusing every landing. The step off the mount uses `standing`, which has the same joined-ground test.
- Arrival: bringDown always ends. It sets out on its last curve when near, when turned to the goal, or after 2.2 s (6 s for a ground mount). That curve lasts at most 5 s, ends exactly on the spot, and the stick cannot call it back. Height is set by lift(g()), and the riding pose is cleared.
- Asking during take-off, or while it is already coming down by itself, still ends on good ground. If the story wants him down after he has asked, it still sets him down.
- Mount afterwards: `rest` gives a flying one a place within his call (`perch` for large, `beside` for small), and tickSight leaves it there. The 1.5 s wait before it is offered again is set on E and on the menu. The builder's PERCH check covers 214 places.
- Menu's way back: `leave` clears the ride, pose, lens and seat, and main.ts then places him. `riding` in play-rides.ts clears on the next tick, because tickRide returns false with no ride; that tick also sets setDown and runs any waiting `then`. On the way over the gap it answers 'stay', and that ride ends by itself.
- Play's own loop: loopDown returns him to where he got on and then hides its sign, because `then` is set. loopCut clears riding, mode, home and place. A second press on the way down does nothing harmful.
- `lent` is not touched by the RD1 lines.
- Lens and mark: the lens eases out from its last place and gives the field of view back; the down arrow fades once he is off.
- Save: his own position saved in mid-ride is only used to pick the nearest listed clear ground, so he never comes back in the air. Only the mount does (LAND-1).

By reading only; nothing was run. The whole diff was read, with the working ride-place.ts (ride, sign, input parts), play-rides.ts, mount-ride.ts, resume.ts, and the parts of hands.ts, main.ts, play.ts, keeping.ts and talk.ts they reach.

- Boarding (come, on; about 1 to 2 s): E and the pad do nothing yet, but the state ends by its own timer. The menu's way back works there (leave() calls abort()).
- Flying in the court or past its edge, steered: E, the pad's button (hands.ts sends a real KeyE), a tap on the shown mark, the stick held back and the menu all end it. After bringDown the stick cannot call it back, and setOut is forced after at most 2.2 s in the air (6 s for a ground mount), so it always arrives. If no landing is found it falls back to where he got on.
- Hands off: after 13 s it goes to the nearest linked ground and sets him down. With the say line open the input is hands-off too, so it also lands.
- Coming down by itself: E during the glide makes it final. An ask already under way, or the story's own end(), always finishes.
- The play's own loop (by the seal, outside the court): E, the pad, a tap and the menu all end it. The way down takes at most 1.5 s, and untouched it ends after its own time. loopCut clears `riding`.
- Set down: R and `riding` are cleared, the lens eases back, and the mount gets its mode, home and waiting place again. After leave() the next tick clears the play's `riding`.
- link(): says nothing if it finds under 30 square metres, so a blocked middle cannot refuse every landing.
- The wall of water's ride and the bare isle's stone are not reached by this code (courtHis and onStone refuse a ride there).

Read from source only; nothing was run. I read the whole diff, plus the relevant parts of ride-place, play-rides, mount-ride, resume, hands, input-mode, leap-ask, joystick, waiting-mark, inward-place, pieces-place, play-guesses, dream and main.

Found correct:
- One press or one tap cannot take him off and put him back on. Key repeat is refused. The pad sends one down and one up per press. The tap acts on either pointerdown or pointerup, never both. After a steered ride the same mount is not offered for 1.5 s.
- A double press or double tap while getting on a steered ride does nothing: mayAsk() needs the 'fly' step.
- A second E on the way down does nothing (`sent`, `hurry`).
- With the say line open, E is a letter, the mark is hidden, and a tap where it was does nothing.
- A tap on the mark does not reach the canvas behind it (no view drag, no world tap). The wheel and the words round him refuse while he rides. If his chest and the mark both claim a tap, only the way off happens, because his line cannot open once `sent` is set.
- The boarding E still gives way to a shown action button.
- The mark's glyph follows the hand in use: E for keys, A for a pad, the spreading ring for a finger. The arrow shows only for getting off. The mark is kept inside the picture on a steered ride and goes out when he has asked, while he lands and on the way over the gap.
- Space on a keyboard, and the pad's X, bring the mark up. The F key reaches it as a made Space.
- A player with only the walking thumb gets the mark for the first 7 s, after 2.5 s of rest and every 22 s. In the stick's corner a short tap on it counts and a push still steers.

Not settled: on a small phone in a fast dive the lens widens, and the mark's 46 px reach may come close to his chest. A tap meant to open his line could then set him down. I estimated this from the lens numbers and did not see it, so it is not listed as a finding.

## 26 December, 11:06: seen running and landing (supervisor's note)

RD1 mended the rows in its own files and saw them on the RTX at 1920x1080 and 844x390, muted (the pad's reading was put in by the probe): HANDS-1 (a drag that begins on the sign steers; only a short, still press takes him down), TRAP-1 (he can get off on the way over the gap, and lands on the far side), HANDS-2 (E pressed again as the court's loop sets him down does not put him back up), HANDS-4 (E under the menu does nothing to the ride), HANDS-5 (the pad's B or Y brings the sign), TRAP-2 = LAND-2 (a ride taken away over the closed pocket sets him on ground he can leave). With them LENS-HOLD: the ride's lean on the Warden's scene, 817 of 817 held pictures leaning to 3 of 373. Not in this landing, because the lines belong in other owners' files: HANDS-3 (`src/city/inward-place.ts`, with SB3) and LAND-1 (`src/city/play-return.ts`, the save's owner). Not seen: a real finger, a real pad, sound.
