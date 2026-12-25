# Review of the contest of made things at the seal (task ST3), 25 December 2026, night

Commit `8c181eb`. Three reviewers read the change (the level's path; logic and state; picture and words), and a second reader tried to refute each finding by tracing the code. Nobody built or ran anything: these are readings. Run `wf_4c804223-b20`.

Files read: `src/city/seal-contest.ts`, `src/kit/breaker.ts`, the lines marked (task ST3) in `src/city/play.ts` and `src/city/play-guesses.ts`, the bridge's fade in `src/city/inward-place.ts`.

## C1 (path; player-notices; second reader: confirmed)

`src/city/seal-contest.ts:284`

**Fault.** The up-to-25 s wait for a player who is still typing (or whose thing is still arriving) starts only when the water is within .35 m of Zip's feet, but line 288-289 judges the tide as soon as it reaches any older made thing standing nearer the seal, so the wait often never happens and the old thing is judged instead.

**How a player meets it.** On the usual way in the player says 'lily' and is swept; the thing now stands about 2.4 to 3.15 m from the seal's foot. He steps back into the water at about 3.6 m, which sets `ask`, and opens the say line. `stop` is 3.25 but `first` is 3.15 or less, so meet() fires at about 3.05 or earlier while `hold` is still false. He is swept with his word half typed and a loss is counted. The same happens after the first win: he stands in the water, so the high wave is asked for by itself, and the kite that just won is often still within the paving (clamped to 2.4). The wave reaches it at 2.3 after about 7 s of slowed run and he is swept while typing 'boat'. This is worst on a phone keyboard. It also hits a thing said late: standing() leaves it out until 1.1 s old, so the old wrong thing decides.

**Second reader.** Traced. foot is z -47.15. A 'carried' thing is left at d 3.15 (`edge`, line 178) and any deed thing is clamped to d 2.3-3. For Zip at d 3.6, `stop` is 3.25 (line 282), but `first` = min(reach, max(2.4, thing d)) is 3.15 or less (line 288), so meet() fires at front 3.05 while `hold` is still false, because hold only sets when front >= stop. The typing()/arriving check affects only `hold` and the slowdown, never meet(). `ask` lets the run start while he types (line 280 excludes only `arriving`). standing() leaves out a thing younger than 1.1 s, so the older one is judged. After a first win with a kite (reach 2.1) the high wave is 2.5 m; ask is set by line 228 because he is wet, and the kite is parked at about d 2.2-3.2, inside here()'s 1.6 slack, so it is met and topped. The pull shape is not affected: its hold starts at 9*k0 >= 2.4 (k about .27), before the meet at k > .35.

**Smallest mend seen.** Compute `first` before the hold test and hold when front >= Math.min(stop, first - .1) for the low and high shapes, so that the water waits short of whichever it would reach first.

## C2 (path; player-notices; second reader: confirmed)

`src/city/seal-contest.ts:255`

**Fault.** meet() checks whether Zip is in the water only when nothing stands on the paving (line 257); with any made thing there he is judged wherever he is within 7.2 m of the seal, so a player who has walked away is dragged into the scene and given a loss.

**How a player meets it.** The player says 'frog', sees the tide start, turns and runs back onto the bridge to about z -41, two metres past the farthest the water comes. When the front reaches the frog, begin() takes his controls. The 'swept' path (line 192) carries him spinning through the air from the bridge to the set-down spot at z -42.85, though no water touched him. `losses` goes up, which also counts toward the three-loss hint. With a winning thing standing there he is pulled off the bridge onto it instead. With nothing made, the same walk away correctly counts nothing.

**Second reader.** meet() returns at line 255 with begin() whenever standing() is not empty; the wet(o.zip()) check is only at line 257. `may` (line 275) needs only distance < SEAL.near = 7.2 from the seal at z -47.7. At z -41 Zip is 6.7 m away, so the run goes on, `reach` falls back to PLACE.out, and the front reaches the frog. begin() records z0 there, tickDeed 'swept' lerps him by o.ride from the bridge to dry() at z -42.85, and settle() adds a loss. Being judged from the set-down spot (d 4.3, also not wet) is intended, because making a thing calls the tide, so a plain wet() test would be wrong; but nothing limits the judgement to the paving, and a player on the bridge (d about 6.15, past PLACE.south 4.65) is pulled back.

**Smallest mend seen.** At the start of meet(), after setting judged and ask, return without a deed if Zip is off the paving (`!onStone(o.zip(), .3)`), which still allows the set-down spot at d 4.3; clear `letters` there too.

## C3 (path; small; second reader: confirmed)

`src/city/seal-contest.ts:246`

**Fault.** Only a new thing id (or fallen letters, or walking in) asks for the next tide, so changing a thing that already stands there with 'many', 'tiny' or another act word does not bring it, although a newly made thing does.

**How a player meets it.** The player met 'many' in the court. The low tide sweeps him past his single frog and sets him on the dry stone, where he says 'many'. play-making.ts act('many') adds members to the same Thing, whose id is already in `seen`, so `ask` stays false. Twelve frogs now stand there, which would win the low tide by the 'heap' rule, but the tide stays gathered at the seal's foot for as long as he waits. Nothing shows that he must step into the water, while every newly made thing before this brought the tide by itself.

**Second reader.** act('many') in play-making.ts (lines 314-333) pushes members onto the same Thing and updates facts.count; it makes no new id and drops no letters. listen() sets `ask` only for an unseen id through `fresh`, for new fallen letters, or for a dry-to-wet step. meet() has already set ask to false and the set-down spot (d 4.3) is not wet, so line 280 keeps the tide at gather k = 1 without end. Twelve frogs would win the low tide (heap: alive .7, count 3). The same holds for bigger and smaller. It depends on the act word being usable in the 'words' phase (`met` or `borrowed`), which I did not trace to the court. It is not a dead end: stepping into the water or making anything new brings the tide.

**Smallest mend seen.** In listen(), keep a small signature per thing on the stone (member count plus facts.big and facts.tiny) and set `ask = true` when it changes for a seen, non-still thing.

## C4 (logic; player-notices; second reader: confirmed)

`src/city/seal-contest.ts:276`

**Fault.** Leaving the seal while a tide is still in its 'run' part goes to 'away' without clearing `judged` and `result`, so the next tide is never judged and the old verdict is applied to it.

**How a player meets it.** Zip stands close to the seal (about 1.5 m or less from its foot) with nothing made. The tide meets him at the start of its 4 s run, and the 2.8 s sweep sets him down at z -42.85 with about 1.2 s of 'run' left (longer if the say line is open, since the run then goes at a quarter speed). He only has to go about 2.4 m back to be past SEAL.near (7.2 m), which is under a second at his walk of 3.15 m/s. `may` turns false, `deed` is null and part is 'run', so go('away') runs with judged = true and result = the lost verdict. When he returns with a kite and calls the tide, meet() is skipped because of `!judged`. The water passes through him and the kite with no scene. settle() then uses the stale result: another loss is counted and the old 'The tide takes you.' is written although he was not moved. Only settle() resets these; the change to 'away' should clear judged, result, heldFor and restFor too.

**Second reader.** Traced by reading. The platform is walkable to about z -47.6 (inward-place.ts:425), so he can stand under 1.9 m from the foot. With nothing made, first = dOf(z), and the front starts the run at 1.5 m, so meet() fires in the first moments of the 4 s run. t keeps advancing during the 2.8 s deed, so about 1.2 s of 'run' remain when endDeed sets result and leaves judged true. From setDown (z -42.85) the 7.2 m limit is at z -40.5, 2.35 m away, about 0.75 s at 3.15 m/s. Line 276 then runs go('away') and clears only ask. Nothing but settle() resets judged and result (line 223), and re-entry at line 277 does not. The next run skips meet() at line 289 (!judged), and settle() counts the stale loss and writes its line again. It needs a quick exit after being swept from close in, so it is not the common path. quiet() or a scene starting in the same window also triggers it.

**Smallest mend seen.** In the line 276 branch, where it calls go('away'), also set judged = false, result = null and heldFor = restFor = 0.

## C5 (logic; player-notices; second reader: confirmed)

`src/city/seal-contest.ts:208`

**Fault.** park() offsets each member of a parked thing by +0.5 m in x (`j * .5`), so a flock parked 'at the side' becomes a straight row right across the seal's face and its writing.

**How a player meets it.** The player says 'bird' and then 'many' ('many' is a word met on the way), which gives 12 members (PLAY_ACT_LOOK.manyCount), and the flock wins the low tide. While the seal writes its line, park() puts member j at x = midX - 3.9 + 0.5 j, y about 1.5, z = foot + 2.2. The twelve birds therefore hang in a line from x -3.9 to +1.6 round the seal's middle, in front of the lower half of the disc and the ink. The same happens in the last exchange: from -4.6 + 0.5 j the row reaches past the middle again. Keeping the face clear is what park() is for.

**Second reader.** act('many') adds members to the same Thing up to manyCount 12 (play-making.ts:315). A won flock is mode 'hover', and settle() writes ink for 3 s with deed null, so park() takes it. Line 208 puts member j at midX - 3.9 + 0.5j, which is -3.9 to +1.6 for 12 members, at y 1.5 and foot + 2.2. The seal's disc has a radius of about 2 m centred 2.4 m up, so the row crosses its lower half. In the last part the row runs from -4.6 to +0.9, also past the middle, but at z -37.6, well back by the bridge. The ink itself is drawn with depthTest off and renderOrder 33, so the letters are not hidden. The birds sit behind them and in front of the disc.

**Smallest mend seen.** Stack members in a tight cluster that grows away from the middle, for example x offset -(j % 3) * .4 on the left side (mirrored on the right) and y offset (j / 3 | 0) * .4, instead of + j * .5.

## C6 (logic; player-notices; second reader: confirmed)

`src/city/seal-contest.ts:205`

**Fault.** park() is meant for what flies, but tests `$.modeOf(x) !== 'ground'`, which also takes things of mode 'follow' (frog, turtle, snail), so walking creatures are lifted into the air.

**How a player meets it.** The player says 'frog' at the seal; the lexicon makes it kind 'follows', so modeOf returns 'follow'. The tide is lost and the seal writes 'The tide takes you. It leaves the frog.' for about 3.8 s. In that time the frog is set to 'owned' and drifts up to hang 1.5 m above the paving at x = midX - 3.9, bobbing, then drops when the ink goes. This repeats at every written line. After the contest it hovers behind him through the whole last exchange and then flies through the opened seal at 2.3 m. A frog said while the first line is still written is pulled up the same way as it arrives.

**Second reader.** modeOf returns 'follow' for kind 'follows' without flies or floats of .5 or more (play-rides.ts:143), and the lexicon lists frog, turtle and snail as 'follows'. Line 205 excludes only 'ground', so once a line is written with no deed running, a follower on the stone is set to 'owned' and lerped to y g + 1.5 at midX - 3.9. When the ink ends it is released as 'follow' and falls under gravity (thing-world.ts). The same branch holds it at 1.7 m through 'last' and 'done', and sends it through the opening at 2.3 m. here() has no arrival check, so a follower made while the first line is up is taken too. The comments at lines 200-201 say this is for 'what flies'.

**Smallest mend seen.** In line 205 require the mode to be 'hover' or 'float', i.e. also exclude 'follow'.

## C7 (logic; small; second reader: confirmed)

`src/city/seal-contest.ts:246`

**Fault.** listen() calls the tide only for a new thing id, so changing the thing already there ('many', 'bigger', 'smaller') never sets `ask` and the tide does not answer it.

**How a player meets it.** The player says 'bird'; one bird cannot lift him, so he is swept and set down on dry stone, and `ask` is false. The natural fix is 'many', which turns the same Thing into twelve birds and is a winning answer (flock). Its id is already in `seen`, so `ask` stays false. The tide gathers, reaches k = 1 and stands there with no response. To the player the right answer appears to do nothing until he happens to walk back into the water's reach or makes another thing.

**Second reader.** listen() sets fresh, and through it ask, only for ids not in `seen` (line 246). act('many'|'bigger'|'smaller') changes the existing Thing and keeps its id (play-making.ts:283-334), and typing such a word alone goes straight to act(lastMade) (play-making.ts:102). meet() cleared ask, and a loss sets him down at d 4.3, beyond PLACE.out 3.9, so he is dry and wasWet is false. After 'many', ask stays false and line 280 holds the gather at k = 1 until he walks in or makes something new. One bird loses ('above') and a flock of 3 or more wins, so this hits a natural right answer. The file's stated rule is that the tide waits until he walks in or makes something, but nothing tells the player that a changed thing does not count.

**Smallest mend seen.** In listen(), also remember each thing's members.length and facts.scale (for example a Map from id to a signature), and set fresh = x when the signature of a non-still thing on the stone changes.

## C8 (picture; player-notices; second reader: confirmed)

`src/city/inward-place.ts:191`

**Fault.** The bridge past the seal fades to nothing at z -59.2 (faint from about -57), but its walk regions still carry him to about z -60.7 (first-words-inward.ts:63), so he can stand on nothing.

**How a player meets it.** The seal is won. The player says a word, it goes out over the edge and waits (wall-way.ts state 'waits', so wallHolds is true). The Gate normally takes him at z -55.2 (first-words-run-return.ts:9), but first-run.ts:403 skips that while wallHolds is true. He pushes on along the bridge instead of toward the waiting thing. By z -58 the glass and its ribbons are at about 18 % of their opacity, and from -59.2 every pixel is discarded. He walks on for about 1.5 m more on empty air above the water. Before this change the deck was drawn to -63 and was under his feet all the way. Either end the fade past -60.7 or shorten the walk regions to match it.

**Second reader.** Traced, and it holds with one small correction. In inward-place.ts, uGone runs from z -54.74 to -59.22 (4 % to 56 % of -54.4 to -63). That gives about 18 % opacity at z -58 and a full discard from about -59. openBeyond() adds every INWARD_WAY.beyond walk region, the last at z -59.6 with radius 1.1. facade.ts walkable() takes off ZIP_R .34, so his centre can reach about z -60.36 (not -60.7), some 1.3 m past the last drawn pixel. Nothing else stops him. In wall-way.ts, state 'waits' keeps wallHolds true, so first-run.ts:403 never calls toGate at z < -55.2. The waiting thing hangs near z -47 to -52, so walking north is neither within `near` 5.7 nor pushed toward it, and comeFor() does not fire. After the Gate has given him back the city, sealOpenAt is -1, so by this reading he can walk out there freely too. If he says nothing, or has finished the ride, the Gate takes him at -55.2, so it needs a player who speaks and then walks on up the bridge.

**Smallest mend seen.** In first-words-inward.ts, drop the last two `beyond` walk regions (z -58 and -59.6), so his centre stops near z -57.2 where the deck is still about a third of its opacity; ending the fade past -60.4 instead would bring back more of the cut edge the fade was made to hide.

## C9 (picture; player-notices; second reader: confirmed)

`src/city/seal-contest.ts:270`

**Fault.** During the tides Mira's page is held flat on the seal and reads 'A kite only flies as long as somebody'. That names the kite, which wins the first tide. The contest quiets the seal's two speakers but leaves this page up.

**How a player meets it.** On the real way in, the player opens the pool. The page flies to the seal and stays there in state 'held' until it opens (mira-trace.ts:13 for the words, :43 for the hold). When the first low tide gathers, 'A kite only flies as long...' is readable just above the water, and 'kite' is also in the row of words he may say. It can be read in quality/st3/contest-1920-pool-way-words.jpg. The kite holds the low tide by the 'lift' rule in first-words-seal-contest.ts. So a sign in the world names a winning thing before any loss, although help is meant to start only after three losses. A start that skips the pool walk does not show the page flying in, so a scripted short start can miss this.

**Second reader.** The facts hold; how much it matters is a design call. mira-trace.ts draws 'A kite only / flies as long / as somebody'. The page goes to 'flies' when the pool is solved, then 'held' on the seal, and leaves 'held' only when api.opening is set, which seal-place.ts:177 does as the seal opens. The contest only sets inwardPlace.away, which quiets the two speakers and does not touch the trace, so the page is up through both tides. quality/st3/contest-1920-pool-way-words.jpg shows it readable above the low tide with 'kite' in the row of words. The task notes record the kite beating the low tide, and OFFER.page is 3 losses. Two things soften it: it is Mira's own unfinished line, already seen at the loss (play-loss.ts:34), not a hint written for the tide; and 'kite' is already in the row he may say. So it is a small leak, not a broken rule.

**Smallest mend seen.** Give the page a blank back and hold it with that side out in the 'held' state until the seal opens, so it still reads as her page without naming the kite during the tides.

## C10 (picture; small; second reader: unsure)

`src/kit/breaker.ts:35`

**Fault.** The wave costs the same on every quality tier. It has about 12,800 vertices with several noise lookups each, and a double-sided blended fragment shader with 10 value-noise lookups (40 sine hashes) per pixel. It also uses discard, so its overlapping back, lip and face are likely to be shaded more than once.

**How a player meets it.** A player on Low or Medium (a phone, or the laptop's Intel UHD) meets the high tide. The wave rises, comes toward the lens and breaks over him, filling much of the picture. The task notes measured about 1.6 ms more card time on the RTX at 1920 (8.3 to 9.9 ms median), with the wave held still at the seal. Medium and Low were not checked. The builder passes no tier or detail setting, so a much weaker card runs the full shader, and frames are likely to drop during the timed moment when he has to make something. I read this from the code; I did not measure it on a weak card.

**Second reader.** The code facts mostly hold. breaker.ts has 151 x 85 = 12,835 vertices, 10 n2 lookups (40 sine hashes) per fragment, DoubleSide, blending and discard. seal-contest.ts:58 calls breaker(PLACE.side + .25) with no tier or detail setting. But 'costs the same on every tier' is overstated: quality.ts caps the pixel ratio at .9 on Low and 1.5 on Medium against 2 on High, with floors of .5, .8 and 1.25, so the per-pixel cost drops with the tier. The extra shading of overlapping parts is also not certain: the material writes depth, and three's ShaderMaterial sets forceSinglePass, so there is no second pass for the two sides. The claimed result, dropped frames on a weak card at the timed moment, cannot be settled by reading. The only number is +1.6 ms on the RTX at 1920 on High, and the notes say Medium and Low were not checked. It needs one timed run on Medium on the Intel UHD or a phone with the wave at full height.
