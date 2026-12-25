# Check of the seal's mends (task ST3), 26 December 2026, about 01:00

The mends in the checkout after the contest's first review (`review-ST3-contest-1.md`, rows C1 to C8) and JB1's rehearsals (J1 to J6): `src/city/seal-contest.ts`, `src/city/seal-place.ts`, `src/worlds/first-words-inward.ts`. Two readers checked each mend against its row and traced players through the new states; a second reader tried to refute each finding. Nobody built or ran anything: these are readings. Run `wf_85a29eea-a0a`. The supervisor had looked at the builder's final sheet (`quality/st3/mends/fT.jpg`, both sizes).

Eight findings, all confirmed. The mends were landed as they stood (they are better than `8c181eb`, which has J2b on every play); the eight went back to ST3 the same hour.

## N1 (row J2b; a player would notice; second reader: confirmed)

`src/city/seal-contest.ts:207`

**Fault.** After a lost duel, whatever flying or floating thing he says on the bridge is taken away at once and flies off behind the keeper's house for good, before the seal has given.

**Trace.** The contest ends (`done = true`, line 286) before the closing exchange of words begins. From then on `over` is always true, and line 206 no longer asks how near Zip is: HEAD had `openT < 6 && near + 1`. Three lost exchanges run lose() in seal-place.ts, which sets him back at z -38.4 facing the seal with the ring shut, so his say line is free. He says 'bird' or 'boat'. spot() in play-making.ts:121-124 puts it 1.7 to 3.3 m ahead, at z -40.1 to -41.7, which is dOf 7.05 to 5.5. by() at line 139 counts anything hovering or floating up to PLACE.south + 3 = 7.65, with no wait for its arrival. openT is still 0, so line 207 marks it 'owned' and line 211 carries it to (-6.1, -53.2). Nothing brings it back. In HEAD this could not happen, because at z -38.4 he was 9.3 m from the seal and the limit was 8.2. The contest has just taught him to say such things here.

**Second reader.** The path is real. The contest sets done=true (seal-contest.ts:286) before the duel can start, since seal.ready needs done (129). So `over` is true for good in park() (206), with no test of how near Zip is; HEAD had openT<6 and hypot<SEAL.near+1=8.2. Three lost exchanges run lose() (seal-place.ts:165-174): forceOpen off, state 'waiting', setBack to z -38.4 facing north. That is 9.3 m from the seal, so the duel does not restart (near is 7.2). The pool is solved, so the inward ring closes and his line makes things in phase 'words'. spot() (play-making.ts:122-124) puts a kite or boat at least 1.7 m ahead, z -40.1 or nearer the seal. foot = -47.15, so dOf <= 7.05, under the 7.65 limit for what hovers or floats in by() (139). openT is still 0, so line 207 marks it 'owned' at once and 211 lerps it to about (-6.1, -53.2) over the house. While `over` holds, nothing gives it back. HEAD could only take it with Zip within 8.2 m; here it goes while he stands at the set-down place.

**Smallest mend.** On line 207 add `&& (!done || seen.has(x.id))` to the take. listen() still runs through part 'last' and stops once done is set, so `seen` holds exactly the contest's own things. A thing said after a lost duel then stays with him, also past the opening, which is right: it is not one of the contest's.

## N2 (row J6; a player might notice; second reader: confirmed)

`src/city/seal-contest.ts:206`

**Fault.** The first time he rides anything he made after the opening, all the parked contest things are let go for good. They drift back to the seal's stone and can follow him again, which is J6.

**Trace.** `on = !$.riding && (over || ...)`. When $.riding is set, `on` is false, and line 209 gives every parked thing back its own mode and deletes it from `parked`. When the ride ends, line 207 cannot take it again, because it needs `!openT` and the seal is open. Line 209 sets body.home but not m.place. For a thing that won, m.place is still the spot beside the seal where endDeed left it (line 219, about x -0.8, z -43.95). tickPlaces in play.ts pulls home back to m.place, and tickSight then moves whatever is in the way of the lens to a place ahead of him. How he gets there: his voice is back and he says 'boat'. From 1.6 s on it can be ridden (ride-place.ts tickOffer: E or a tap), and it only goes out over the edge after 6.2 s (WALL_WAY.settled). Saying 'ride' does the same. On that word alone, act() rides lastMade, which is the parked boat itself.

**Second reader.** Line 206: `on = !$.riding && (over || ...)`. The first frame $.riding is set, `on` is false, and 209 gives every parked thing its own mode back and deletes it from `parked`. After the opening openT>0, so 207 never takes it again. endDeed (219) left m.place of a winner at the side of the seal (about x -0.8, z -43.95). tickPlaces (play.ts:256) pulls home to m.place, and tickSight (play.ts:263 on) then settles whatever is in the lens's way somewhere in his view. That is the same letting go HEAD did at openT 6, which J6 saw. Reachable: with his voice back he says 'boat'. tickOffer (ride-place.ts:218) offers it from 1.6 s; it needs phase 'all', and wall-way.ts:122 only sends it out after 6.2 s and not during the near shot. E or a tap starts startRide. Saying 'ride' alone rides lastMade, the parked boat, with the same effect. In that case 209 also resets the mode of the very thing he is getting on from 'owned' to hover or float. How often the let-go things end up over him depends on the lens; that they leave the parking place for good is certain.

**Smallest mend.** Line 206: `on = over || !$.riding && !!ink && !deed && near`. Line 207: take only if `!$.riding`. Line 208: `if (x.gone || deed?.thing === x || $.riding?.t === x) { parked.delete(x); continue; }`, so a ridden one is dropped from the list without its mode being touched.

## N3 (row J2b; a player might notice; second reader: confirmed)

`src/city/seal-contest.ts:211`

**Fault.** If his first words after his voice comes back are 'many', 'bigger' or 'smaller', they act on the contest's boat or kite behind the keeper's house. He sees nothing happen.

**Trace.** play-making.ts:102 sends a line made only of act words to act(lastMade). lastMade is still the last contest thing, now parked at about (-6.1, -53.2), up over the house and more than 8 m from him. 'bigger' grows it there: placed() is false once his words are regained (play.ts:163), so it is not moved into view. 'many' makes eleven more around its place there (`c0` in act), and park() holds them there. No new thing exists, so newestThing() gives only ones older than his voice (wall-way.ts, state 'armed'), and nothing goes out over the edge either. In HEAD the thing was let go after 6 s and hung near him, so the change was seen. The builder's note (3) has just taught that these words do something here.

**Second reader.** The result is real, but the route differs from the one reported. In phase 'all' the line goes first to $.talk.hear (play-making.ts:89), not to line 102. 'bigger' and 'smaller' read as a change to `last` = lastMade (said.ts, talk.ts change()) and call act() on it. lastMade is still the last contest thing, parked at about (-6.1, -53.2). placed() is false once regained (play.ts:163), so no place in view is found for it: it swells or shrinks behind the house, with only the sound and Zip's bark near him. 'many' reads as 'more' (talk.ts more()), which calls another(). With placed() false each new one is made by spot() beside HIM, but as a member of the parked thing, so park() lines 210-213 pull it away toward the house every frame. So for 'many' he sees up to eleven come up and drift off, not nothing. newestThing() gives only ones older than voiceAt, so nothing goes out over the edge either. He is not stuck: a named thing works, and walking on brings the Gate. The guesses round him offer these words only for a thing within 6 m (play-guesses.ts:81), so he must type one himself as his first word. Low weight.

**Smallest mend.** In park(), keep `[x.members.length, x.facts.scale ?? 1].join()` per parked thing. If it changes while openT > 0, let that one thing go beside him: for each member set m.place and body.home to a spot about 2.5 m ahead and to the side of o.zip(), vel 0, mode = $.modeOf(x), then parked.delete(x). It can wait if N1 and N2 go in first.

## M1 (row C2; a player might notice; second reader: confirmed)

`src/city/seal-contest.ts:256`

**Fault.** The mark 'his last word was said from off the paving' (fromFar) is not cleared when he calls the next tide by walking into the water. A player who spoke once from the bridge and later flees the wave onto the bridge is still pulled back off it and given a loss, which is the original C2 fault.

**Trace.** The contest wakes at SEAL.near 7.2, z -40.5. From there to z -41.5 he is off the paving (onStone(...,1) means d < 5.65), so a player who stops at the seal's first line and speaks there sets fromFar = true in far() (lines 249, 253). An older thing first noticed as he arrives does the same. fromFar changes only in far(), which is called for made, changed and letters (252-254). The 'walks in' branch at line 256 sets ask but does not call it. Example: he says 'kite' at z -41 and it wins the low tide. He is set down dry and steps into the water without a new word, so ask = true and fromFar is still true. He sees the 2.5 m wave start and runs back to z -41. In meet() (261), !onStone is true but !fromFar is false, so it does not return. The kite is judged and topped (reach 2.1 against 2.5), begin() takes him, 'swept' (193) carries him from the bridge to the set-down spot, and settle() counts a loss.

**Second reader.** seal-contest.ts. The seal is at z -47.7, so foot is -47.15. The contest is live up to z -40.5 (SEAL.near 7.2, line 280). onStone(.,1) ends at z -41.5 (d < 5.65, line 134). fromFar is written only by far() (249), which is called for changed, made and letters (252-254). The 'walks in' branch at 256 sets ask and leaves fromFar as it was. A word said from the 1 m strip, or a kite already hovering there when he arrives (by() at 139 accepts flyers to d 7.65, about z -39.5), sets it true. After a kite win he is set down dry (195) and steps in, so ask is true and fromFar is still true. The high front starts at 1.45 and meets the parked kite at first = 2.4, about 1.9 s into the run (90, 290, 296). That is enough time to run from the water's edge at z -43.25 to z -41.5. In meet() (261) the early return is skipped. The kite is topped (reach 2.1 against 2.5), 'swept' (193) lerps him from the bridge to dry(), and settle() (233) counts a loss. Limit: at the moment of meeting he must be in the strip z -41.5 to -40.5. If he runs on past -40.5, line 283 resets the tide and nothing happens. So he has to stop just off the paving to meet it, and his last word (or first-noticed thing) must have come from there. It is real but narrow.

**Smallest mend.** Line 256, walks-in branch: `{ ask = true; fromFar = false; note('walks in'); }`. A later word from the bridge sets it true again through far(), so the wanted case still works.

## M2 (row J1; a player might notice; second reader: confirmed)

`src/city/seal-contest.ts:232`

**Fault.** If he wins the low tide by standing on fallen letters, he is not set down dry but left in the water's reach. The high wave then rears and never comes, however much he walks about in the water, until he says something or goes all the way out and in again.

**Trace.** The letters win ('stones', words file line 109) has him: 'stay' (DEEDS line 118). The J1 mend at line 195 leaves out 'stay', and so does endDeed (218), so he stays on the letters at d < 3.9. endDeed then sets wasWet = wet(zip) = true (221). settle() no longer has `ask = ask || wet(zip)` (232), and meet() had cleared ask (261). In listen() 'walks in' needs w && !wasWet (256), which cannot fire while he stays in the reach. Line 287 therefore holds the gather at k = 1. He can walk up to the standing wave and through it with no result. Before the mend it came by itself.

**Second reader.** A fallen word of 3 or more letters that he stands on wins the low tide ('stones', words file line 126). DEEDS.stones is 'stay' (118), so line 195 (J1) and the ride in endDeed (218) both skip him. begin() also keeps standY for 'stay' (172). wet() tests x and z only (134), so on letters at d < 3.9 endDeed sets wasWet = true (221). meet() had cleared ask (261), and settle() no longer sets it from wet() (232 in the diff). In listen(), 'walks in' needs !wasWet (256), so stepping off the letters and walking about in the reach never asks. Line 287 then holds the high wave at k = 1. Nothing else sets ask except a new or changed thing, new letters, or leaving the reach and coming back. So he can walk around in and through the standing wave with no result. It is not a dead end, because the next word he says brings the wave, and he needs a word to beat it anyway. It does break the stated rule that stepping into the water calls it.

**Smallest mend.** Count standing on letters as not in the water for this one test, so stepping off them is walking in. Line 256: `const w = wet(o.zip()) && $.standY === null;`. Line 221: `wasWet = D.him !== 'stay' && wet(o.zip());`. This needs no new state, and the wave still never comes by itself while he stays on the word.

## M3 (row C4; small; second reader: confirmed)

`src/city/seal-contest.ts:283`

**Fault.** The C4 reset also throws away a win. If he wins the first tide close to the seal and then runs off before the water has turned back, the band does not go out and the low tide starts again.

**Trace.** settle() is the only place that counts a win, and it runs at the end of 'home' (298). With him at d about 1.8 or less, the run starts at front 1.5 (89) and meet() fires within about .4 s (first = min(reach, ...), 290 and 296). The deed takes 2.8 s of the 4 s run, so .8 to 1.2 s of 'run' are left when endDeed sets result = won (221). That is up to four times longer if the say line is open (slow, 285). J1 has just set him at z -42.85, 2.35 m from the 7.2 m limit at z -40.5: about .75 s at 3.15 m/s. When near turns false, line 283 sees !may, no deed and part 'run'. It calls go('away') and now sets result = null. bands stays 0, nothing is written, and on return the low tide gathers again. Before the mend the stale win was counted late; now it is lost. It needs a quick exit, so it is rare.

**Second reader.** A win is counted only in settle(), which runs only at the end of 'home' (298). In the low tide the front starts the run at 1.5 and moves 2.4 m in 4 s (89). With him at d 1.8, first = 1.8 and meet() fires at front 1.7, about .33 s in. The 2.8 s deed (120) ends at about 3.15 s, leaving about .85 s of 'run'. At d 1.6 or less it is about 1.2 s. He is set down at z -42.85, and z -40.5 is 2.35 m away, about .75 s at 3.15 m/s (the speed given in the review). may then turns false with no deed and part 'run', so line 283 calls go('away') with result = null. bands stays 0 and the low tide starts again on his return. Before the mend the stale result was counted later by settle(). Bounds: from about d 2.3 outward the deed outlasts the run, part is 'home' and the win is safe. The final high win is not at risk by walking off, since he is not set down at the edge. The player must therefore win from within about 1.9 m of the seal's foot and sprint straight away the moment he is let go, with a margin of only .1 to .45 s. A scene, a hush or a still word (quiet()) beginning in the same second would also do it. The path is real but very rare, and it costs one repeated tide, so the weight is small.

**Smallest mend.** Line 283: add `&& !result` to the condition: `if (!may && !deed && !result && part !== 'last' && part !== 'home')`. judged is still true, so nothing is met twice. The run goes home, settle() counts it once and clears result, and the next tick goes 'away'. Undecided tides still reset as C4 asked.

## N4 (row J5; a player might notice; second reader: confirmed)

`src/city/seal-place.ts:177`

**Fault.** The sooner opening exists only for the Enter key. A touch player who taps Zip to speak still waits the full 7.3 s, and his tap is not remembered.

**Trace.** The only listener is `keydown` with key 'Enter'. A tap on his chest goes to dream.ts onDown/onUp, where canOpen() refuses it while the seal holds the lens, and no key is sent. giveWay therefore runs from the unchanged later(7.3) at line 147. The kept wish in run/return.ts:31 (`askedAt`) also listens for Enter only, so his line does not open by itself when his voice returns. The builder's notes say touch stays at 7.3 s. The row asked for sooner without limiting it to keys.

**Second reader.** The only thing that shortens the wait is the keydown listener for 'Enter' (seal-place.ts:177); otherwise giveWay runs from later(7.3) at 146. A finger's tap on Zip goes through dream.ts onDown/onUp (143-157) as pointer events and sends no Enter key. return.ts:31 also keeps the wish (`askedAt`) for Enter only. So by touch the opening still comes at 7.3 s, his voice .5 s later (A.back), and the line does not open by itself. The builder's notes state this as known ('Only for a key; ... by touch, it is 7.3 s as before'). It is not a new fault: J5 is mended for keyboard and pad only, while phones are one of the two ways the owner plays. I did not trace which test inside o.free refuses the tap in that time; the 7.3 s does not depend on it.

**Smallest mend.** Line 146: `o.inward.later(6, giveWay)` in place of 7.3. The last word is whole at about 3.9 s, so about 2 s are left to read it. Listening for any touch would not do, since the thumb on the stick is one too.

## N5 (row J5; small; second reader: confirmed)

`src/city/seal-place.ts:177`

**Fault.** With an early Enter, the seal's last line is wiped about 0.7 s after its last word appears, so a slower reader does not finish it.

**Trace.** The line 'Then go. I hope it goes differently for you.' is said at 2.6 s (line 147). write() brings up a word every .13 s with a .25 s fade, so the ninth word is whole at about 3.9 s. An Enter pressed at any time from .5 s opens at 4.6 s, and win() calls unwrite() and guide.quiet('inward-seal') at once. That is 2.0 s from the first word and 0.7 s from the last, for nine words. No clip for this line is in public/voice/lines.json, so reading it is the only way to get it.

**Second reader.** say(SEAL_LINES.broken) comes at 2.6 s (146). tickWriting (107) brings word i up from W.t = i*.13 over .25 s, so the ninth word is whole at 2.6 + 1.04 + .25 = 3.9 s. An Enter between .5 and 4.6 s runs giveWay at 4.6 (177), and win() calls unwrite() and guide.quiet('inward-seal') in the same frame (179). That gives 2.0 s from the first word and 0.7 s after the last. public/voice/lines.json has no entry with this text, so the ink is all there is. Only a player who pressed Enter meets it, and the row did ask for sooner, so it is small.

**Smallest mend.** Use 5.4 in place of 4.6 on line 177: 1.5 s after the last word, still about 2 s sooner than without the key. If N4's 6 s goes in, 5.2 to 5.4 still leaves the key a little quicker.

## Row by row, and the players traced

### The tide

All of this is from reading the code; nothing was run.

ROWS
C1: done. The water waits at min(stop, first - .2), short of the meeting point at first - .1, for the low and high tides, while he types or a thing is arriving, 25 s at most.
C2: mostly done. Off the paving nobody is found. It comes back when an earlier word was said from the bridge and the next tide was called by a step (M1). By the builder's choice, a wrong thing said from the bridge still sweeps him off it.
C3: done. A change in member count, scale, big or tiny on a thing that stands there calls the tide.
C4: done for the stale verdict, but the reset can also drop a win (M3).
C7: done, same mend as C3.
J1: done for every way of winning except standing on letters (M2). He is set at d 4.3, past the water's 3.9, and nothing calls the wave by itself.

THE PLAYERS
Says nothing after arriving: the low tide laps at the seal's foot and waits for ever; his first step past z -43.25 brings it. Not stuck.
Says nothing after the first win: the contest does wait for ever. What tells him is the 2.5 m wave standing at the seal's foot, Zip looking at it, a band gone out and 'The tide takes...' for 3 s. There is no later nudge. A step in or any word brings it.
Stays north of z -41.5: silent, never touched. A word from there is met.
Speaks from the bridge and walks back: past z -40.5 the tide is dropped. On return the thing still counts, but the tide waits for a step or a word.
Types slowly, or types and deletes: held 25 s in all per tide, then judged on what stands there. The hold is fresh for the next tide, and the open line is not lost.
Says a 'still' thing: the tide goes away until he makes something else. That is the old rule, unchanged.
Only letters: judged as letters; standing on 3 or more wins the low tide and loses the high one.
'many' or 'bigger' with nothing on the stone: it acts on the last thing he made, even far away at the gap, so nothing happens at the seal. That is how act() behaves in this phase, not something the mends brought.
Right thing too early: noticed as he arrives or as soon as the scene ends, and it calls the tide once the gather is full. Not lost.
Boat or kite drifting: counted to 6.5 m either side, 4 m behind the seal's foot and 7.65 m toward the bridge. A thing 6 m off can win and is brought to him in the scene. Gusts can push a floating thing past 6.5 m after several blows, and then it is plainly far away. No case found of an on-stone thing being missed.
Leaves mid-tide and returns: a new tide, except for M3.

Losing is still possible (wrong thing, nothing made while in the water, kite against the high wave), and a loss is earned except for M1.

### The things and the way out

All by reading only; nothing was run.
C5: done. A flock stacks in threes away from the middle (line 210), and in the left waiting place it is clamped to 4.9 m from the middle. The seal's face stays clear for twelve and for a very large thing.
C6: done. park() takes only 'hover' and 'float'. Frog, turtle, snail and ground things are never taken by it.
C8: done. INWARD_WAY.beyond has two users: city.ts:487 (flattening circles, spread) and inward-place.ts:428 (walk regions, for..of). Neither indexes by number or expects eight entries. The bridge is drawn from beyondBridge, not from this list. His centre now stops near z -57.2, where the deck still has roughly 40 % of its opacity. The Gate's line (z -55.2), the wall ride's edge (z -54) and its set-down place (z -53.2) are all still reachable, and he cannot step off into nothing.
J2b: done for a new thing said once the seal opens (openT > 0 before the take). Nothing can be made while it gives, because the ring is still held open. Not done after a lost duel (N1), nor for act words (N3). The wall ride picks the newest thing younger than his voice, so a parked contest thing cannot be picked in its place and the new one is not refused.
J3: done by reading. The boat ends its deed 3.3 m left of the middle, then goes up and over to the left. Whether it clears the lodge's roof and the lens cannot be told by reading.
J4: the sheet's sides are now cut by noise and edged in foam. How it looks cannot be told by reading.
J5: done for Enter: 4.6 s, or at once if pressed later. It cannot fire twice (`given`), nor in another state or on a restored open seal (wonT stays -1), and the opening's camera move starts from win() as before. Not done for touch (N4); the last line is cut close (N5).
J6: done as long as he rides nothing he made; undone by the first such ride (N2). The wall ride itself does not set $.riding, so it does not trigger this.
Things left 'owned': a parked thing stays owned until a ride frees it. It is behind the house and is not offered as a mount, but the word 'ride' still works on the last one made.
