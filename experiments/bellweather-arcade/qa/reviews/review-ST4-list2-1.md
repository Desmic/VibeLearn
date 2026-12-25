# Review of ST4's second list (the bare isle, the kite as a board, both hands on the line, the hanging isles put away), 26 December 2026, about 01:41

Unlanded work in the checkout: marked lines in `src/city/play.ts`, `src/story.ts`, `src/run/run-ctx.ts`, `src/run/wall-way.ts`, `src/kit/thing-world.ts`, `src/city/leap-place.ts`, `src/worlds/first-words-light-plan.ts`, `src/city/wall-ride.ts`, `src/worlds/first-words-wall-ride.ts`, and the new `src/city/bare-isle.ts`, `src/worlds/first-words-bare-isle.ts`, `tools/probes/st4-isle.mjs`. Three readers, each with one side (the stone as a state machine; the things made there and the ground under them; rides that already worked), and a second reader for each who tried to refute every finding. Nobody built or ran the game: these are readings (one second reader ran the fit test on the real parts outside the game). Run `wf_0b82f604-b71`. The supervisor had looked at the builder's three new stills.

**Sixteen findings, all confirmed; eleven after joining the ones two readers both found. Not landed:** L2 changes the first ride (things that rode upright are laid on their sides), L1 gives one landing a session, L3 says the kite mend does not do what it was for. Back with ST4 the same hour.

| Row | What | Weight | Found by |
|---|---|---|---|
| L1 | After he has left a stone once, no stone stops him again | a player would notice | isle I1, ride R1 |
| L2 | Things ridden upright are now laid down as boards (umbrella, stool, pillar, bench, a small boat): reaches the first ride | a player would notice | ride R3 |
| L3 | The kite mend does not make a kite a board every time | a player would notice | ride R2 |
| L4 | Towed to a stone: arms stay on the line, the bird hangs over the stone, walking to it does not take him | a player would notice | isle I2, ride R4 |
| L5 | Several things said at once on a stone: the outer ones go to the court or the sky | a player would notice | things I1 |
| L6 | An umbrella made on a stone shoots up to the court's height when he rides away | a player would notice | things I2 |
| L7 | "ride" or "bigger" said on the stone acts on the moored thing | a player would notice | isle I3, things I3 |
| L8 | What he makes on a stone cannot be climbed, and shows no ring to get on | might notice | isle I4, things I4 |
| L9 | Brushing a stone at speed stops him dead and sets him on it | might notice | isle I6 |
| L10 | On the stone his head keeps turning to one point over the water | might notice | isle I5, ride R5 |
| L11 | A loop from near the rim lets the court's things fall to the lake's level (out of sight) | small | things I5 |

## L1. After he has left a stone once, no stone stops him again

### Reader "isle", I1 (a player would notice; second reader: confirmed)

`src/city/wall-ride.ts` 557-558 (also mount(), 606)

**Fault.** He lands on a stone, gets on again, and steers back to it or on to the second stone. Nothing stops him: he rides straight through the rock. This lasts for the rest of the ride and every later ride until the game is reloaded. He gets one landing per session, and cannot go back to what he made there.

**Trace.** mount() sets onT = 0. In 'ride', line 557 is `if (onT < BARE_ISLE.back) { onT += dt; }` with back = .5, so onT stops at the first value of .5 or more (.507 at 144 Hz, .517 at 60 Hz, .55 at a .05 step). Line 558 is `const I = onT < 1 ? null : isles.touch(...)`, and .5x < 1 is always true, so touch() is never asked again. onT is written only in its declaration (1e9), on line 557 and in mount(); begin() does not reset it. wallBuild makes the ride object once (`if (ride || ...) return`), so later rides inherit the value. The builder's probe lands once and goes home, so it could not show this. Certain.

**First reader's mend.** Line 557: `if (onT < 1) onT += dt;`. The other uses compare with BARE_ISLE.back and stay right. In the first second he goes about 9 m outward from r + 1.6, so he is clear of the stone when touch() wakes.

**Second reader.** src/city/wall-ride.ts. onT is written in only three places: its declaration (396, 1e9), mount() (606, onT = 0) and line 557, `if (onT < BARE_ISLE.back) { onT += dt; }`. BARE_ISLE.back is .5 (first-words-bare-isle.ts:9), so onT freezes at the first value of .5 or more, at most about .55. Line 558, `const I = onT < 1 ? null : isles.touch(...)`, is then null for good. begin() (519-528) and leave() (608-611) do not reset it, and wallBuild (wall-way.ts:56) returns if `ride` exists, so one ride object serves every later ride. touch() is the only thing that halts him at a stone. The seat has no other collision, and S.lee only calms the water. After one landing and mount he rides through both stones until reload.

**Second reader's mend.** Line 557: `if (onT < 1) onT += dt;`. It breaks nothing. Line 599 compares with BARE_ISLE.back itself, so the hop back on still ends at .5 s. In that second he goes outward from r + 1.6 at 6 m/s and rising, and the reach is only r + wide*.5 + .7, so he is clear when touch() wakes.

### Reader "ride", R1 (a player would notice; second reader: confirmed)

`src/city/wall-ride.ts` 557-558 (also `mount()` and `begin()`)

**Fault.** After he has left a stone once, no stone ever stops him again: not later in that ride, and not on any later ride until the page is reloaded. He steers into the stone and goes straight through it. He cannot get back to what he made there, and cannot try the second stone after the first. Certain from the code. It fits the builder's note that the second stone was never landed on.

**Trace.** `onT` starts at 1e9, so the first touch works. `mount()` sets onT = 0. In the ride phase, `if (onT < BARE_ISLE.back) onT += dt` with back = .5 stops counting at the first value of .5 or more, about .50 to .55. The next line is `const I = onT < 1 ? null : isles.touch(...)`. onT never reaches 1, so I is always null. `begin()` and `leave()` do not reset onT, so later rides start with the same .5.

**First reader's mend.** Let it count on: `if (onT < 1) onT += dt;`. The hop-back blend at line 599 has its own `onT < BARE_ISLE.back` test and is not affected. Also set `onT = 1e9` in `begin()`.

**Second reader.** wall-ride.ts 396: onT = 1e9. mount() (606) sets onT = 0. In the ride/calm branch, line 557 `if (onT < BARE_ISLE.back) { onT += dt; }` with back = .5 stops at the first value >= .5 (about .50 to .55). Line 558 `const I = onT < 1 ? null : isles.touch(...)` is then null every frame. onT is written nowhere else: begin() (519-528), leave() (608-611) and openIsles() (604) do not touch it, and wall-way.ts builds the ride once and reuses it. So after one mount no stone stops him, in that ride or later ones, until a reload. No other code collides him with a stone, so he goes through it.

**Second reader's mend.** Line 557: `if (onT < 1) onT += dt;`, and in begin() add `onT = 1e9`. Line 599's hop-back blend has its own `onT < BARE_ISLE.back` test and still ends at .5 s; the mount pushes him off at 6 m/s heading straight away from the stone, so 1 s is clear of it. One thing to watch in a run: with the stick let go near a stone, the self-steering way back to the lanterns can now touch it again and set him down unasked, as it already can on the first approach.

## L2. Things ridden upright are now laid down as boards (umbrella, stool, pillar, bench, a small boat): reaches the first ride

### Reader "ride", R3 (a player would notice; second reader: confirmed)

`src/city/wall-ride.ts` 346-352 (fitThing, `sheet`, `up`)

**Fault.** Things that were ridden upright are now laid down as boards. Say 'umbrella' at the water's edge: it used to float upright with him on top. Now it is turned on its side, handle level, the canopy standing up like a wheel, and he surfs on that. A stool and a pillar are tipped over in the same way, and a bench lies on its back. A 'small boat' or 'tiny boat' loses its stern place and its depth in the water; he surfs on the middle of it, held above the water. Sure of the class and the axis; not seen in the game.

**Trace.** I ran the old and new tests on the real parts and props. Umbrella: canopy 1.82 x .42 x 1.82, thinness .23, now passes .24; afloat becomes board. Stool: seat .58 x .08 x .60, thinness .14; heavy becomes board. Pillar: 1 x .2 x 1; heavy becomes board. Bench (thinness .18) and harp (.18) also become boards. For a board, `up` is the thinnest axis of the WHOLE box, not of the thin piece. Umbrella 1.820 x 1.918 x 1.820 gives up = x, along = y. Stool .585 x .620 x .600 gives up = x. Pillar 1 x 2 x 1 gives up = x. So the thing lies on its side. Boat at scale .5 or less: radius about 1.06 is under waits.most 1.5, so its holder is not shrunk. The thin 'Light' piece of the hull (3.60 x 1.23 x .06) covers .27 to .31 of the whole. The old limit of .3 made it a board in about 10 % of moments, the new .25 in all of them. Board kind then skips the `Stand` node and the heavy lift.

**First reader's mend.** Take the limits back to .12 and .3, since they do not help the kite (R2). If a wider limit is kept, accept a sheet only when its own thin axis is the box's thinnest axis, and never when the thing has a `Stand` node or carries without flying.

**Second reader.** I ran the old and new tests and the real fitThing on the real parts. Umbrella (first-words-said-looks.ts): canopy thinness .23, share .95, box 1.82 x 1.918 x 1.82; old test false, new true, kind 'board'. Stool: seat .14, share .94, box .585 x .62 x .60. Pillar: slab .20, share .50, box 1 x 2 x 1. Bench: .18, share .50. Harp: .18, share .92. All go from not flat to 'board'. Line 350 takes `up` from order[0], the thinnest axis of the whole box. For umbrella, stool and pillar that is x, with y as the long axis, and the returned turn is (.5,.5,-.5,-.5): the thing lies on its side. For the bench it is z, so it lies on its back. Boat: the Hull's 'Light' piece is thinness .05, share .27 to .31. A normal boat is saved because its holder is shrunk by waits.most 1.5 against radius 2.16, which cuts the share to about .14. At half size the radius is 1.08, nothing is shrunk, and it passes in 600 of 600 samples under the new .25, against 62 of 600 under the old .3. A board skips the `Stand` branch (369) and the heavy lift (385). The newest thing of any kind is taken at the wall, so these words reach the ride. How it looks on screen was not seen.

**Second reader's mend.** Put the limits back to .12 and .3 for everything that is not a flying carrier (the split given in R2), and skip the sheet test when `o.getObjectByName('Stand')` exists. The boat has a Stand and the kite has none, so this also ends the old one-in-ten board for a small boat.

## L3. The kite mend does not make a kite a board every time

### Reader "ride", R2 (a player would notice; second reader: confirmed)

`src/city/wall-ride.ts` 346 (fitThing, `sheet`)

**Fault.** The kite mend does nothing for a kite. 'Red kite' is still a board on most rides and tows him on some, by chance of how its ribbons hang at that moment. My estimate is about one ride in eight. This is the fault the change was meant to end, and it is on the word most players will use. Sure that the new test is skipped; the one in eight is a simulation, not seen in the game.

**Trace.** The sheet test runs only `if ((P.alive ?? 0) < .5)`. A kite is `of('carry', 3, 'fly')`, so makePainted gives it kind 'flies' (PLAY_MOVES_KIND.fly), and PLAY_KIND_PROPS.flies has alive .8. Running the game's own propsOf on 'kite' gives alive .8, flies 1. So `sheet` stays false whatever the limits are (.12/.3 or .24/.25). What is left is the old box test, dims[0] < dims[1] * .4. With the ribbons at their moving sway (MADE_MOVES.kite, speed 4 in 'comes') that held in 88 % of 600 sampled moments, the same before and after the change. In the other 12 %, `wings` is true and the kind is 'towed'.

**First reader's mend.** Tell living things from things that merely fly by something other than `alive`, which every flying thing gets. For example, let the sheet test run when `(P.alive ?? 0) < .5 || (P.carries ?? 0) >= .5`: kite has carries 1, bird has 0. The dragon and the skiff also carry; the dragon has no piece that passes the sheet test, but check the skiff. Then log `ride.kind` over a few kite rides.

**Second reader.** play-making.ts 204-207: 'kite' is archetype carry, moves 'fly', so PLAY_MOVES_KIND gives 'flies'. first-words-play.ts PLAY_KIND_PROPS.flies has alive .8, and word-kind.ts propsOf takes the maximum, so alive is .8. play-making also sets carries = 1. takeThing passes t.props unchanged. wall-ride.ts 346 runs the sheet test only when alive < .5, so it is skipped for every kite. Line 347 is left with dims[0] < dims[1] * .4, and wings is true (flies 1), so a miss means 'towed'. I ran the real stirMade and MADE_MOVES.kite on made/kite.glb's part bounds (speed 4, 600 samples, in a scratch copy outside the repo): the box is flat in 525 and not flat in 75, so 12.5 % would be towed. The sail itself has thinness .20 and covers .47 to .50 of the box in all of them, so the new limits would have caught it had the test run.

**Second reader's mend.** The first reader's mend (`|| carries >= .5` with .24/.25) would break the skiff: it flies and carries, and its mast (thinness .07, share .40) passes, so it would turn from towed into a board. A small boat is also still caught (R3). Use two sets of limits: `const sail = (P.flies ?? 0) >= .5 && (P.carries ?? 0) >= .5; if (sail || (P.alive ?? 0) < .5)`, with thinness .24 and share .45 when `sail`, else the old .12 and .3. Measured, only the kite passes: skiff .40 at most, dragon .11, and the bird does not carry. Also divide each piece's size by the thing's own scale (keep.s.x). dims are in the thing's own space but getWorldScale is not, so a kite whose holder was shrunk ('big kite', by waits.most 1.5) has its share cut by the square of that and would miss. That correction must apply to the `sail` case only, or a normal boat (now saved by its shrinking) would pass. The box's thinnest axis was the sail's own (z) in every sample, so `up` stays right.

## L4. Towed to a stone: arms stay on the line, the bird hangs over the stone, walking to it does not take him

### Reader "isle", I2 (a player would notice; second reader: confirmed)

`src/city/wall-ride.ts` 475-479, 487, 582-584 (with run/wall-way.ts moored branch in wallTick)

**Fault.** He comes to the stone towed by a bird. While he walks about on it, both his arms stay stretched up to the line, which runs from his hands to the bird wherever he goes. The bird first hangs over the stone itself, then swings out to one side. Nothing waits at the edge. If he walks to the bird, as he would to a boat, he is mostly not taken; he has to walk toward the empty water where he came in.

**Trace.** In 'moored' the tick still calls pose(dt). For kind 'towed' that sets holds toward 1, pulls = true and thread.visible = true (setAside is 0). At render, thread.updateMatrixWorld calls takeLine(), which bends both arms toward homeAt every frame. Only root position and quaternion are restored, not the arms or the line. The bird is placed at seat.pos + fwd*5.2 + up*3.3, and at the halt fwd points into the stone. The seat is ticked with speed 0, but ends() still turns it (at b -55, d = 17 of 46 gives about 1.1 of a stick; 1.25*1.1*.25 = .34 rad/s) until it is about 100 degrees off the lake's end. After about 5 s the bird is some 5 m to the side of the mooring.

wallTick measures distance and push to moorAt = seat.pos, not to the bird. With the stone's middle at (0,0), the mooring is at about (0,6.7) and the bird at about (5.1,7.6). Walking from the middle to the bird, he meets the rim at about (2.35,3.5). That is 4.0 m from the mooring, but his push has only about .34 toward it, and .55 is needed. Sure of the arms and the line. Fairly sure of the numbers for the way back; they depend on the side he came from.

**First reader's mend.** In 'moored' (and once the hop is past halfway), for a tow: set holds = 0, pulls = false and thread.visible = false after pose(dt), and hold the bird low over seat.pos instead of 5.2 m ahead (use lead 0 in that phase). Then what he walks to is what takes him.

**Second reader.** wall-ride.ts 582-585: in 'moored' the tick still runs pose(dt), then restores only root position and quaternion. In pose() for 'towed', setAside is 0 (phase is not 'ashore'), so line 479 raises holds to 1 and sets pulls = true, and line 487 sets thread.visible = true. The group stays visible. At render the patched thread.updateMatrixWorld (468) calls takeLine(), which bends both arms toward homeAt and draws the line. Nothing on the way asks the phase, so his arms stay up all the time he is on the stone.

The bird: line 476 puts it at seat.pos + fwd*5.2 + up*3.3. At the halt fwd points into the stone, so with a mooring about 6.7 m from the middle it hangs over the stone. seat.tick at speed 0 still turns the nose: steered-seat.ts ends() (94-101) at b about -55 gives d = 17 of soft 46, about 1.1 of a stick. The rate at line 165 has a floor of .25, giving about .34 rad/s until the nose is .56 pi off the lake's end, about 5 s. The bird then stands to one side. If he came in from the side, it turns less and stays over the stone.

Boarding: wall-way.ts:117 uses moorAt = seat.pos, with near 4.2 and toward .55. Middle at (0,0), mooring (0,6.7), bird (5.1,7.6). His walk region is .885r - .75 + .35, about 4.55, so walking straight at the bird he stops at about (2.5,3.8). That is 3.9 m from the mooring, with a share toward it of about .26, so he does not board. He is not stuck: a push toward the empty water at the mooring works. The exact numbers depend on the side he came from; the arms and line do not.

**Second reader's mend.** On line 476 use lead 0 and a low height (about 1.2 instead of 3.3) when phase === 'moored'; homeAt already eases there. After pose(dt) on line 584, add for a tow in 'moored': `holds = 0; pulls = false; thread.visible = false;`. In the second half of the hop, fade holds down (pose adds dt*2.5 a frame, so subtract more than that) so the arms do not snap. Do not end the pose call itself: the thing must still rock at the edge. On mount(), phase 'ride' raises holds from 0 and homeAt eases back ahead, so the ride is unharmed.

### Reader "ride", R4 (a player would notice; second reader: confirmed)

`src/city/wall-ride.ts` pose(), towed branch, called from the 'moored' phase

**Fault.** He rides out on a bird and stops at a stone. The bird does not wait at the edge: it hangs over the stone itself. Both his arms stay stretched out to it, with the line drawn, all the time he walks about and speaks, even when it is behind him. To leave, the player walks to the bird and nothing happens, because the place that takes him off is the empty water where he came in. Traced, not seen: the stone run I checked (isle34) used 'red kite'.

**Trace.** In 'moored' the tick calls pose(dt) and restores only his place and turn. The towed branch puts the bird at seat.pos + fwd * 5.2 + up * 3.3. On contact the seat faces the stone, and lies r + wide * .5 + .7, about 6.6 m, from its middle (r 5.6). So the bird hangs about 1.5 m from the middle, 3.3 m up. The same branch sets holds toward 1 and pulls = true each frame, and thread.visible = towed && setAside < 1 is true. So takeLine lays both arms and the line on every drawn frame. In wall-way.ts, wallTick tests nearness (< 4.2 m) and push toward `ride.moorAt`, which is seat.pos on the water and not the bird.

**First reader's mend.** In the towed branch, when phase is 'hop' or 'moored', use a lead of about 0 (over seat.pos, lower, say 1.6 m up). While 'moored', leave `pulls` false, set `holds` to 0 and hide the thread.

**Second reader.** wall-way.ts wallTick calls ride.tick(dt) while moored. wall-ride.ts 584 runs pose(dt) and 585 restores only his root place and turn. The towed branch (474-479) eases homeAt to seat.pos + fwd * 5.2 + up * 3.3, sets holds toward 1 and pulls = true. Line 487 leaves the thread visible, as setAside is 0 outside 'ashore'. The patched thread.updateMatrixWorld (468) then runs takeLine each drawn frame, and that turns both arms toward homeAt whichever way he faces and draws the line. The seat is put at r 5.6 + wide * .5 + .7, at least 6.5 m from the stone's middle, with its nose toward the stone (exactly so only on a head-on touch), so the bird hangs about 1.4 m from the middle on the seat's side, about 2.5 m over the stone's top. Leaving is tested against moorAt = seat.pos (near 4.2, toward .55). He lands 3.9 m from the middle, about 2.7 m from moorAt, facing inward: walking to the bird is walking away from moorAt, so toward is negative and nothing happens. One softening: from the far side, walking to the bird and on past it does bring him within 4.2 m of moorAt and takes him off. So he is misled, not stuck.

**Second reader's mend.** In pose's towed branch: `const off = phase === 'hop' || phase === 'moored'`. When off, aim homeAt at seat.pos + up * 1.6 (lead 0, no turning term). Set `holds = off ? Math.max(0, holds - dt * 2.5) : (the present line)` and `pulls = holds > 0 || !off`. At 487: `thread.visible = F.kind === 'towed' && setAside < 1 && (!off || holds > 0)`. Easing holds down in the hop (.4 s of its 1.05 s) keeps the arms from snapping. The thread must be hidden together with pulls, or its last shape stays drawn. After mount the present code takes hold again by itself.

## L5. Several things said at once on a stone: the outer ones go to the court or the sky

### Reader "things", I1 (a player would notice; second reader: confirmed)

`src/kit/thing-world.ts` 61 (with src/city/bare-isle.ts BARE_GROUNDS, w = r * .7)

**Fault.** On the stone he says "three trees", "five houses" or "twelve birds". Only the ones near the middle appear. The outer ones on the ground vanish at once and end up heaped in one corner of the court. The outer birds shoot up about 55 m into the sky, and outer floating things drift off to the court. A single thing said near the rim of the first stone can go the same way, about 1 time in 16. Sure of the path by reading; not run.

**Trace.** After the credits placed() is false (`regained`), so makePainted and makeCreature use spot() and then lay a row along world x: offset (i - (n-1)/2) * max(1, radius * 2.2), or 1.1 m apart for creatures. Nothing holds that row to the stone. `on` is set only if the thing's middle is inside the inner square on its first tick: half 3.92 m on the first stone, 2.94 m on the second. Three trees of radius 1 stand at -2.2, 0 and +2.2 m from a spot that is itself up to 4.2 m from the middle. For one outside, `on` is undefined, so g = courtY = .125 while p.y is about -55. For a thing on the ground, clampXZ(p, 0, undefined) moves it to the court's bounds, x 8.6 and z 9.4, the same corner for all of them. Then p.y <= g sets p.y = .125. For a flying thing ty = .125 + hoverH, so it climbs 55 m at 1.2 per second. For a floating thing its home is clamped to the court. I ran the spot() list and the row offsets as arithmetic over random standing places and headings on the first stone. Share lost: three things of radius 1, 21 %; five, 36 %; twelve, 71 %; twelve of radius .5, 44 %; a single thing, 6 % (he can walk to 4.22 m but the square ends at 3.92). The builder's mend for the house that slid to the court covers only a thing whose middle began inside.

**First reader's mend.** In the kit, take the nearest of `others` whose bounds, widened by a margin, hold the thing (about 12 m; the court is over 35 m away and the nearest stone wins between the two). The existing clamp then draws ground and floating things on to the stone, and flying ones keep the stone's height.

**Second reader.** I looked for a guard and found none. The things are not laid by the placer: play.ts 165 has placed() = phase 'all' && !regained && viewed. regain() (play.ts 783) set `regained`, and resume.ts 49 calls it too, so after the credits placed() is false and A = null in both makers.

play-making.ts makePainted then does at = spot(b.radius) and lays a row at (i-(n-1)/2)*max(1, radius*2.2) along world x. makeCreature uses 1.1 m apart. The offset places are never tested with walkable. arrive() puts a ground thing at g() at once, with landed = true.

The stone: r 5.6, walk = 5.6*.885-.75 = 4.21. The walk region is walk+.35 = 4.56 less ZIP_R. The square's half is 5.6*.7 = 3.92. spot() can therefore return a place just outside the square on an axis, and a row easily goes outside it.

thing-world.ts tick: b.on = others.find(inside). For a member outside the square it is undefined, so g = o.ground() = courtY. groundAt(zip) is true, so courtY is held at .125.
- Ground mode: clampXZ(p, 0, undefined) uses the court's bounds. The stone lies near x 45, z 28 (wall foot x 66 + bend 41 - 62; z = -120 + 148), so p goes to x 8.6, z 9.4. Then p.y (about -55) <= .125 sets p.y = .125. Every outer member lands in that same corner, on the first tick.
- Float: the home is clamped to the court's bounds with slack 2, and it drifts there.
- Hover: ty = .125 + hoverH, so it climbs about 55 m.

One softening: inside() tests x and z only and `??=` tries again each tick. A bird whose circle (1.6 to 2.1 m) crosses the square later gets the stone's ground and comes down again. Birds well outside do not.

**Second reader's mend.** The first reader's mend holds: in the kit, choose the nearest of `others` whose bounds, widened by a margin, hold the thing. With a margin of 12 m it cannot catch court things. The nearer stone's square starts about 32 m east of the court's bounds. The two stones' squares are about 8.7 m apart, so it must be the nearest and not the first found. Keep the `frozen || owned` exception as it is. The clamp then puts the outer members of a long row on the square's edge, two or more in one place. If that looks bad, also shorten the row's step in play-making.ts when groundAt(zip) is set.

## L6. An umbrella made on a stone shoots up to the court's height when he rides away

### Reader "things", I2 (a player would notice; second reader: confirmed)

`src/city/play.ts` company(root, { ground: g }) and tickCompany (about 236 to 242); src/kit/company.ts, the shelter branch, want.y = g + w.lift

**Fault.** He says "umbrella" on the stone, then rides away. The moment he leaves, the umbrella shoots up about 55 m and hangs in the empty air at the court's height, off the court's edge. It should stay on the stone with the other things. It comes down again if he returns. Sure by reading.

**Trace.** SAID_WAYS.umbrella is a 'shelter'. After .5 s tickCompany sets its body to 'owned', so the kit's new ground (`on`) no longer moves it. company.tick sets its height from o.ground() = g() = the ground under Zip, not under the umbrella. On the stone that is about -55.2, and it is right. On leaving, mount() is followed by offIsle(), which calls setGround(0), so g() becomes .125. Then want.y = .125 + .78 while p.y is about -54.4, and p.y closes the gap at dt * 2.4, most of it within a second, while x and z stay over the stone. An umbrella made in the court does the opposite: it sinks to the stone's height while he stands there and is back before he lands, so that one is not seen.

**First reader's mend.** Let a Kept thing carry an optional ground height, used for a 'shelter' in place of o.ground(). tickCompany passes m.body.on?.y ?? courtY. Lanterns ('tag') keep the ground under him.

**Second reader.** first-words-said-looks.ts 101: umbrella is a 'shelter', lift .78, after .5. play.ts tickCompany: once k.t >= .5 the body's mode becomes 'owned'. In thing-world.ts tick an owned body is skipped after `g` is worked out, so `on` no longer has any effect on it.

company.ts tick: g = o.ground(), which is play's g() = o.groundY() = contactY0 + groundLift, the ground under Zip. In the shelter branch want.y = g + w.lift, and p.y += (want.y - p.y) * min(1, dt*2.4) * m.k. m.k has reached 1 after about 1.3 s.

Leaving: wall-way.ts 'rides'/moored calls ride.mount(), then offIsle(), then o.setGround(courtFloor = 0). g() goes from about -55.2 to .125 in that tick. The umbrella's x and z stay at m.home and it rises about 55 m, nine tenths of it within a second. play.tick goes on during the ride (dream.tick runs in main.ts whatever the ride does), and nothing skips a shelter while the ride is on. Only m.body.height < 1.2 leaves one out.

So it is missing from the stone when he passes it again on the water. That breaks 'what he makes stays there and can be seen from the water'.

**Second reader's mend.** The first reader's mend is right. Kept gets an optional `ground?: number`. company.ts uses `k.ground ?? g` for the shelter's want.y (and for the pool's height if a shelter ever has one). tickCompany passes, for way 'shelter' only, m.body.on?.y ?? courtY. world.tick runs just before tickCompany, so `on` is set on the first tick and courtY is current. It needs I1's mend as well, or an umbrella said near the rim has no `on`. Do not pass it for 'tag': lanterns must keep the ground under him.

## L7. "ride" or "bigger" said on the stone acts on the moored thing

### Reader "isle", I3 (might notice; second reader: confirmed)

`src/run/wall-way.ts` moored() and wallLeave(); cause in src/city/play-making.ts 283-335 and play-rides.ts startRide

**Fault.** On the stone, before making anything else, he says "ride" to get back on. The waiting boat jumps from the edge to him, carries him once round in a 3 m circle for 9 s, sets him down where he stood and jumps back to its mooring. "Bigger" gets its line but the boat does not change until he is home. If he opens the menu in those 9 s and presses "Back to safe ground", he ends up standing in open air at the court's height over the lake, unable to walk, until he presses it a second time.

**Trace.** The thing lent by takeThing leaves $.things, but play-making's lastMade is still that thing and it is not `gone`. say 'ride' runs act('ride') and then $.startRide(lastMade). courtHis() is true, because wall.riding is now false when moored. here() is false at the stone (z far outside MOUNT_LAND), so the unsteered loop runs: c = from, r = 3, 9 s. The dream ticks after the story, so tickRide's holder.position wins over the ride's pose for those frames. At the end the pose takes the thing back. While p.riding is true the mount test is off. For 'bigger', m.grow is set, but members of a thing outside $.things are not ticked and pose() writes the scale each frame.

Menu case: story.interrupt runs wallLeave (offIsle puts the ground at 0; the ride is over) but does not end the play's own ride. safeSpot() returns 'stay' because p.riding, so he is only unpaused. The loop ends at the stone's x,z with $.g() at the court's height, and walkable() is false for more than 2.5 m around. A second press works.

**First reader's mend.** In the moored branch of wallTick, when the play starts riding the lent thing (p.riding with that id), cut it off and call ride.mount() and offIsle() instead: "ride" is then the way back on. At the least, have startRide refuse a thing that is not in $.things. In wallLeave, end the play's ride before offIsle.

**Second reader.** play-making.ts:102: a line that is only acts calls act() on lastMade if it is not `gone`. takeThing (play-rides.ts:186) splices the thing from $.things but touches neither `gone` nor lastMade. So 'ride' on the stone reaches $.startRide(boat) (335). startRide's guard (104) is `riding || !courtHis()`; courtHis reads wall.riding, which is now false while moored (wall-way.ts:151), so it passes. here() (ride-place.ts:298) is false out there, so it is the unsteered loop: `away` is true, c = from, r0 = 0, r up to 3. main.ts:1422 ticks story before dream, so tickRide's holder.position (133) wins over pose()'s for those frames. At the end pose() puts the thing back at the mooring. While p.riding, the mount test on wall-way.ts:117 is off.

'bigger': act sets m.grow, but grow is only advanced in the `for (const t of things)` loop in play.ts, and pose() writes the scale each frame. So he gets the line and no change until giveBack.

Menu: main.ts:1445 calls story.interrupt() (wallLeave: offIsle, ride.leave, giveBack, z to the shore) and then safeSpot(). resume.ts:65 returns 'stay' on p.riding, so main only unpauses. The play's ride still holds him (ridePos) and its loop is round the stone's x,z with $.g() now the court's height. It ends there, the walk region already dropped. A second press gives a real spot, since riding is null by then. I did not trace whether any other rescue catches him first.

Added: the menu case does not need the lent boat. Any thing he makes on the stone and rides by word opens it too.

**Second reader's mend.** Two parts.
(1) startRide in play-rides.ts: a thing that is lent (not in $.things) starts no loop; set a flag on the lent handle instead, e.g. `asked = true`. In wallTick's moored branch, treat `thing.asked` like the push: the same sayCanvas(false), mount(), offIsle(). 'ride' is then the way back on. Avoid the first reader's version of letting the loop start and cutting it: endRide() called from wallTick every frame resets R.k to 0 each time and would never finish.
(2) wallLeave, 'rides' branch: if the play is riding, also call `play()?.endRide?.(() => o.teleport(ashore x, z, W.ashore.yaw))`. endRide only glides him back to where he got on (the stone), so without the callback he is still stranded. tickRide calls the callback last, after o.ride(null), so the teleport stands. (1) alone does not cover things made on the stone.

### Reader "things", I3 (a player would notice; second reader: confirmed)

`src/city/play-rides.ts` takeThing (does not touch $.lastMade); reached through src/run/wall-way.ts moored(), which opens the say line on the stone

**Fault.** He rides out on a boat, steps on to the stone, and the first thing he says is an act and not a new thing. "ride" (or "sail"): the moored boat jumps from the edge to under him, flies him in a circle about 3.4 m up for 9 s, sets him down where he stood, and snaps back to its mooring. It does not take him off the stone. "bigger": nothing changes on the stone, and then the boat swells up beside him after he is home. Sure that the act reaches the boat; how it looks was not seen.

**Trace.** The ridden thing is out of $.things, but $.lastMade still points at it and t.gone is false. talk.hear reads byName(null) = o.last() = the boat. said.ts returns { do: 'change', target: null, act: 'ride' }, so act('ride') calls startRide(boat). courtHis() is true because wallRiding is now false while moored. ridePlace.here() is false on the stone, so the ride is the old loop: H 3.4, radius 3, 9 s. The order in main.ts is story.tick then dream.tick, so tickRide writes the boat's place after the wall ride's pose() has put it at the mooring, and it is drawn under him. When the loop ends only pose() writes it again. For "bigger", m.grow is set, but play.tick grows only what is in $.things. giveBack() pushes the boat back and restores its size, and the waiting grow then runs at the court, to at least 1.8 times its size. Before this change he could not speak during a ride, so this is new.

**First reader's mend.** In takeThing, if lastMade is the taken thing, set $.lastMade to the newest other thing not gone, or null, and in giveBack set it back if nothing newer was made. For "ride" said while moored with nothing of his on the stone, wall-way.ts could call the same mount() his feet do.

**Second reader.** takeThing (play-rides.ts 182) splices the thing out of $.things and never touches lastMade, and t.gone stays false. talk.ts byName(null) returns o.last() when it is not gone, so on the stone `last` is the moored boat until he makes something else.

"ride": said.ts has no rest words, about = last, acts = ['ride'], so it returns {do:'change', act:'ride'}. change() calls o.act('ride'), then act() with t = lastMade, then startRide(boat).
- courtHis(): __vlRun.wall.riding is $.wallRiding = state 'rides' && !ride.moored, which is false. The phase is 'after'. So it passes.
- ridePlace().here() is false (the stone is at x about 45; MOUNT_LAND ends at 8.4), so it is the old loop: `away` is true, centre = where he stands, radius min(4.2, 3+0) = 3, height 3.4, 9 s.
- Order: main.ts 1422 runs story.tick, then dream.tick. The wall ride's pose() sets the boat at the mooring, then play's tickRide sets it under him, and that is what is drawn. wall-way.ts tests !p.riding, so he does not mount meanwhile. At the end he is back at `from`, and the next pose() puts the boat back at the edge.

"bigger": act() sets m.grow and multiplies m.body.radius and height. play.tick grows only members of $.things, so nothing is seen. On landing giveBack() sets the old size and pushes the thing back into $.things, and the waiting m.grow then runs beside him.

A worse case by the same path, not in the finding: "take it back" or "undo" said first on the stone. said.ts gives target 'last', takeBack(boat), then unmake(): gone = true, holder.removeFromParent(). The boat disappears from the edge. He can still walk to the empty place and mount, and he rides on nothing. giveBack() then pushes a gone thing back into $.things.

**Second reader's mend.** Not the first reader's 'newest other thing'. That would be a thing standing in the court: "ride" on the stone would pull the court's kite 55 m down to him, "take it back" would unmake a thing he cannot see. Not inside takeThing either: it also runs when the thing first goes out to wait at the court's edge, where "make it red" for the waiting thing works today. Do it on mooring. Give TakenThing a `rest()` that sets $.lastMade = null if it is this thing, and call it in wall-way.ts moored(). In giveBack(), if $.lastMade is null or gone, set it to this thing. With null every path is safe: said.ts gives 'a change, and nothing to change' or 'nothing there to take back', byName(null) is null, and act() is not reached. "ride" calling mount() is an extra and is not needed for the fault.

## L8. What he makes on a stone cannot be climbed, and shows no ring to get on

### Reader "isle", I4 (might notice; second reader: confirmed)

`src/city/ride-place.ts` 95 (`const g = () => floor0`), 218-228 (tickOffer), 284 (climber)

**Fault.** On the stone he makes a boat or a house as in the court. The E ring by the boat never shows, and E or a tap on it does nothing. The house is a plain wall: pushing at it never makes him climb. In the court both work.

**Trace.** buildRidePlace keeps floor0 = the ground height when it was built in the court (about .13) and uses it for everything. On the stone things stand near y -55. tickOffer sets markAt.y = clamp(p.y - .2, g()+1.2, g()+2.4), about 1.3, which is some 56 m over his head. With the lens level or looking down that point is behind the view plane, so `markV.z > -.8` sets offered = null and getOn() returns false. In climber.tick, ground = .13, so y = .13; the house's top at about -52 fails `t <= y + L.step -> continue`, so no hold ever begins. He is not thrown to the court's height, because the result is {} and his feet are left alone. Sure from the code; not seen running.

**First reader's mend.** Pass the ride place the height he stands at when he is on another ground, in the ST4 way: let the host's `ground` answer per call and use, for g(), the BARE_GROUNDS y when he is inside one and floor0 otherwise. If the stone is only a taste, say in the notes that E and climbing are not there.

**Second reader.** ride-place.ts:95: floor0 = o.ground() once, when first built in the court (about .13); g() returns floor0 always. OA_LAKE.y is -56, so the stone's top is near -55.

The ring: tickOffer (226) clamps markAt.y to between g()+1.2 and g()+2.4, about 1.3, over 50 m above his head. Line 227 cancels the offer when markV.z > -.8. With the lens level or tilted down, a point that far up is behind the view plane, so offered = null and getOn() (230) returns false. With the lens tilted up the offer can survive, so E could work with the ring far out of the picture. So 'never' is slightly too strong, but the ring is never where he can see it.

Climbing: walk() (284) passes g() to climber.tick. On foot y = ground = .13 (thing-body.ts:101). The house's top is near -52, so line 106, `t <= y + L.step`, skips it and no hold begins. tickStands still adds its solid strips, so it is a plain wall. The result is {} (110) and feetY stays null, so his height is not harmed. Both work in the court and not on the stone, where the builder says he makes things as in the court.

**Second reader's mend.** Give RideHost an optional `level?: () => number | null`, answered in play.ts/play-rides.ts by the bare ground's y when groundAt(o.zip()) finds one (with its 1.5 m slack), and make line 95 `const g = () => o.level?.() ?? floor0`. Leave skyRoom(floor0) as it is. Two cautions. E on the stone then starts the unsteered 3 m loop, so land this together with I3's mend of wallLeave. And if he is standing on a made thing when he boards, walk() runs once with the court's g() while the ride holds him: call the ride place's `foot.reset()` at mount, or look at that frame in a run. If the stone is only a taste, noting that E and climbing are absent is an acceptable smaller choice.

### Reader "things", I4 (might notice; second reader: confirmed)

`src/city/ride-place.ts` floor0 = o.ground() in buildRidePlace; used by walk(), tickStands and tickOffer

**Fault.** What he makes on the stone is solid but cannot be climbed or stood on, and a boat or bird made there never shows the ring to get on. In the court both work. He is not lifted, dropped or stuck by it. Sure for climbing; for the ring, sure unless the lens looks steeply up.

**Trace.** ridePlace is built in the court, so its ground is .125 for good. On the stone walk() calls foot.tick(dt, z, push, live, .125). A house's top is near y -52. The climber looks for a top above the ground, and -52 is not above .125. It also skips what is lower than y + step, so it never takes hold. It returns {} and his height is left alone, which is why standing there works. In tickOffer the mark's height is clamped to g() + 1.2 up to g() + 2.4, about 56 m over his head. With the lens level or tipped down that point is behind it (markV.z > -.8), so `offered` is set to null and the key does nothing. The word "ride" for a thing made there still works, as the loop.

**First reader's mend.** Let ride-place's g() be the stone's height while he stands on one of BARE_GROUNDS (the host's ground at that moment), and floor0 otherwise.

**Second reader.** ride-place.ts 95: floor0 = o.ground() once, g = () => floor0. play.tick calls $.ridePlace.tick every frame from the start, so it is built in the court and floor0 is about .125 for good.

Climbing: tickStands measures a house on the stone in world metres, so its top is about -55.2 + 3.6 = -51.6. Its strips go into o.solid by x and z only, so it does stop him. walk() calls foot.tick(..., g() = .125). In climber.tick `under` starts at .125 and a top counts only if t > under, so never; y = ground = .125. In the push test `t <= y + L.step` is true for -51.6, so it goes on to the next body and never takes hold. It returns {} (not stood, y not above ground), and with feetY null his height is not touched. So it is solid, cannot be climbed, and he is not lifted or dropped.

Ring: open() is true on the stone. tickOffer clamps the mark's height to between g()+1.2 and g()+2.4, about 1.3 to 2.5, some 56 m over him. With the lens level or tipped down that point is not in front (markV.z > -.8), so `offered` = null. With the lens tipped up it is offered, but far off the screen. A second effect: p.y - g() < OFFER.over (2.3) always holds there, so a floating or flying mount within about 1.6 m of him is always sent up to 2.6 m. That is harmless.

The word "ride" still works through startRide, as the finding says.

**Second reader's mend.** Make g() answer by place, but with the fixed height in BARE_GROUNDS and not 'the host's ground at that moment'. When he stands on a house, walk() calls o.lift(r.stand), which changes o.groundY(). A g() read from the host would then be the house's own top: the climber would take that for the ground, and stepping off would leave him in the air at that height. So: const g = () => (the BARE_GROUNDS entry whose bounds, widened as in play.ts groundAt, hold o.zip())?.y ?? floor0. Keep floor0 for skyRoom and remap. A steered ride and his bridge never run on the stone (here() is false), so they keep the court's height. Once climbing works there, wall-way.ts must not mount while he holds a face: add a test that ridePlace.foot.state is 'foot' beside !p?.riding, because pushing up a wall that faces the moored thing also meets the mount rule (within 4.2 m).

## L9. Brushing a stone at speed stops him dead and sets him on it

### Reader "isle", I6 (might notice; second reader: confirmed)

`src/city/wall-ride.ts` 558-559

**Fault.** He is carving fast along the lanterns and passes beside a stone without meaning to stop. He is stopped dead from any speed and hopped on to it. He can get off again in about two seconds by pulling back toward the thing. With I1 as it stands, that accident has also used up his only landing.

**Trace.** touch() is a plain distance test: hypot(a - I.a, b - I.b) < I.r + wide*.5 + .7, so the reach is about 1 to 1.75 m outside the stone's nominal waterline. No speed or heading is asked. The hit sets s.speed = 0 and phase = 'hop' in the same frame. After the 1.05 s hop he is about 3 m from the mooring (near 4.2), so one push toward it takes him off. Certain by the code; how often a player brushes it is a guess.

**First reader's mend.** Ask that he is headed at it: only halt when the share of his way toward the stone's middle, -(cos(s.way)*da + sin(s.way)*db)/l, is over about .5 or his speed is under about 9. Otherwise only keep him outside: put s.a and s.b back on the ring, with no hop.

**Second reader.** bare-isle.ts:53: touch() is `hypot(a - I.a, b - I.b) < I.r + wide`, called on wall-ride.ts:558 with fit.wide*.5 + .7. The only other conditions are phase 'ride' or 'calm', onT, and !s.off. No speed or heading is asked. Line 559 in that same frame sets s.speed = 0, phase = 'hop' and returns. So a glancing pass at speed is a dead stop and a hop on to the stone.

Getting off: he lands at r - 1.7, about 2.8 m from the mooring, inside near 4.2, so one push toward the thing boards him.

What softens it: the stones' middles are at b -62 and -66, where ends() already pushes back with about 1.1 of a stick, so he rarely passes there without steering for it. The design is also 'steer into a stone', so any touch halting him may be meant. The behaviour is certain; how often it is unwanted needs hands on it.

**Second reader's mend.** Keep the ring clamp for every touch (s.a and s.b back on to the ring), and do the halt and hop only when he is headed at it: with da, db and l as on line 559, `-(Math.cos(s.way)*da + Math.sin(s.way)*db)/l > .5`, or s.speed < 9. A glancing touch then slides him round the edge and keeps his speed. This does not re-catch him after boarding, provided I1's mend is in: his way is outward (share negative), and after the 1 s wait he is several metres clear, so the slow-speed clause cannot fire either. Lower priority than I1; with I1 mended an accidental stop costs him about two seconds.

## L10. On the stone his head keeps turning to one point over the water

### Reader "isle", I5 (might notice; second reader: confirmed)

`src/city/wall-ride.ts` 498 (end of pose), called at 582

**Fault.** All the while he walks on the stone, Zip's head is turned to one fixed point out over the water. It is wrenched to his shoulder when he walks away from that point, and it flips from one side to the other as he turns. He no longer looks at what he has just made.

**Trace.** At the end of the hop the code calls o.zip.lookAt?.(null), and wall-way moored() calls o.zipLook?.(null). On the next tick 'moored' calls pose(dt), whose last line is `else if (phase !== 'ashore') o.zip.lookAt?.(seat.pos + seat.way*14 + ...)`. So the look target is set again every frame, over anything else that asks for his eyes. zip-rig.ts lines 890-898 limits head yaw to +-1.0 rad, so a target behind him pins his head at that limit. Certain that the target is set each frame; how strong it looks was not seen.

**First reader's mend.** In that last line of pose(): `else if (phase !== 'ashore' && phase !== 'moored') o.zip.lookAt?.(...)`.

**Second reader.** wall-ride.ts:589 clears the look at the end of the hop, and moored() (wall-way.ts:102) clears it again. From the next tick, line 584 calls pose(dt) in 'moored', and pose's last line (498) is `else if (phase !== 'ashore') o.zip.lookAt?.(seat.pos + seat.way*14 + ...)`; joy is false in 'moored'. So the target is set every frame. zip-rig.ts:890-898 turns the head to it with yaw clamped to +-1.0 rad and eased at dt*5, so a target behind him pins the head to one side and it swings across as he turns past it. zip-notices.ts:61 records it as somebody else's look, renewed each frame, so looked() (72) stays true and eyesTo() (76) gives up his own glances at what he has made. seat.way turns slowly with the ends() turn, so the point drifts for the first seconds and then holds; 'one fixed point' is nearly right. How strong it looks needs a run.

**Second reader's mend.** Line 498: `else if (phase !== 'ashore' && phase !== 'moored') o.zip.lookAt?.(...)`. The clears at the end of the hop then stand, and the look comes back by itself when mount() sets phase 'ride'. Nothing else depends on it.

### Reader "ride", R5 (might notice; second reader: confirmed)

`src/city/wall-ride.ts` last line of pose(), called from the 'moored' phase

**Fault.** While he stands on the stone his eyes and head keep turning to one fixed point out over the water, whichever way he walks and whatever he has just made. This is so for every kind of thing he rode. Sure that the call is made each frame. How strongly the head shows it was not seen, and another writer later in the frame could override it.

**Trace.** On landing, lookAt(null) is called and onMoor calls zipLook(null). On the next tick phase is 'moored' and pose(dt) runs. It ends with `else if (phase !== 'ashore') o.zip.lookAt?.(seat.pos + seat.way * 14 + ...)`. zip-motion keeps that point as his look target, so it is set again every frame until he leaves.

**First reader's mend.** Change the condition to `else if (phase !== 'ashore' && phase !== 'moored')`.

**Second reader.** On landing (589) lookAt(null) is called after that tick's pose, and moored() calls zipLook(null). From the next tick phase is 'moored', pose(dt) runs, and its last line (498) meets `phase !== 'ashore'` with joy false, so it calls o.zip.lookAt(seat.pos + seat.way * 14 + up * 1.2 ...). Speed is 0 and the stick is fed as 0, so that is one fixed point along the heading he docked with, beyond the stone. zip-motion.ts 241 and zip-rig.ts 989 keep the target, and the head follows it within a limit (about 1 rad a side in zip-rig). No other writer wins: zip-notices.ts wraps rig.lookAt and marks an outside look as `theirs`, refreshed every frame, so looked() is true and eyesTo() (72-73) returns at once. So his own glances at what he has just made and at the lens while he speaks are also switched off on the stone. How strongly it shows was not seen.

**Second reader's mend.** Line 498: `else if (phase !== 'ashore' && phase !== 'moored') ...`. Safe: the hop still looks ahead, lookAt(null) at 589 comes after the last hop pose, and after mount the phase is 'ride', so the look returns.

## L11. A loop from near the rim lets the court's things fall to the lake's level (out of sight)

### Reader "things", I5 (small; second reader: confirmed)

`src/city/play.ts` 138 to 140 (groundAt, courtY)

**Fault.** On the stone he says "bird" and then "ride", from a place toward the rim. As the loop carries him out over the water, what he made in the court falls 55 m to the level of the lake. He may hear a thud for each heavy thing. They are back in place when he leaves the stone, so he finds the court as it was. Sure by reading; it is mostly out of his sight.

**Trace.** world.ground is groundAt(zip) ? courtY : courtY = g(). groundAt holds to 5.42 m from the first stone's middle on each axis (3.92 + 1.5). The loop has radius 3 round where he stood, so from 2.5 m out or more it can pass 5.42. The height the game holds is still the stone's, so courtY becomes about -55.2 and stays so once he is back over the stone. Court things then fall, and onLand plays sfx.thud for a weight over .6. On leaving, g() is .125 again and p.y <= g sets them back up at once; flying things rise back over a few seconds.

**First reader's mend.** Take courtY from g() only when g() is not a stone's height, for example: if g() is more than 5 m under the last courtY and BARE_GROUNDS has a ground within 1 m of it, keep courtY.

**Second reader.** play.ts 138 to 140: ground() = groundAt(zip) ? courtY : courtY = g(). groundAt holds to 3.92 + 1.5 = 5.42 m from the first stone's middle on each axis.

"bird", then "ride" on the stone: here() is false, so it is the loop round where he stands. r0 = 0, r rises to 3, a runs from 0 through the full circle. Because r is still rising near a = 0, it reaches about 1.5 m toward +x and the full 3 m toward -x and both ways in z. He can walk out to about 4.2 m, so from more than about 2.4 m out on those sides the loop passes 5.42. o.ride moves zip, so o.zip() is outside.

Then courtY = g() = o.groundY(), still the stone's (about -55.2), since only offIsle() resets it. Back within 5.42 m courtY is held at -55.2. Every court body without `on` now has g = -55.2. Ground things fall, and on landing onLand plays the thud for speed > 3 and weight > .6. Floating and flying things sink.

On leaving, offIsle() sets the ground to 0 lift and g() = .125, and zip is soon outside the margin (or already is), so courtY = .125. `p.y <= g` puts the ground things up again at once with x and z kept; the others rise over some seconds. The court is as it was when he lands. The harm is a thud or two from nowhere. An umbrella in the court is not affected by this path.

**Second reader's mend.** Smaller than the first reader's: widen the margin in groundAt from 1.5 to 4.5. He stands at most 4.2 m out and the loop adds 3, which is 7.2, and 3.92 + 4.5 = 8.42 covers it. The second stone: 2.97 + 3 = 5.97 against 2.94 + 4.5 = 7.44. The court is more than 30 m away, so nothing there is touched. groundAt's other use (the placer's bounds) reads it only where he stands: standing on the second stone he is at least 12 m from the first one's middle in z, so the first is not found by mistake. If I4's mend uses the same function the margin suits it too.

## Traced and found sound

### Reader "isle"

All of this is traced by reading the code. Nothing was run, except a three-line check of the onT counter in finding I1.

1. Walks off the far edge: sound. The only ground there is the region from addWalkRegion(r*.885 - .75 + .35). walkable() takes off ZIP_R .34, so he is held about 4.2 m from the middle on stone one and 3.0 m on stone two, and slides along the rim (contactAt finds the region). leap-place away() stops a leap. Nothing drops him.

2. Says "boat" on the stone: sound. wallTick is in state 'rides' and returns from the moored branch, so sendOut is never reached. The new boat neither replaces the waiting thing nor starts a second ride. After he lands, `armed` only takes things younger than `since`, so a thing left on the stone is not sent out later. He cannot get on the new boat with E (I4).

3. Says "ride", presses E or pushes toward the waiting thing.
- A push from near works for a board, boat or ball. The mooring is r + wide/2 + .7 from the middle, at most about r + 1.75 for the biggest boat. That leaves 2.4 to 3.1 m from the rim, against `near` 4.2, on both stones.
- A push from far does nothing until he is within 4.2 m, and he can always get there.
- He lands facing inward with the lens behind him, so a stick still held forward does not throw him straight back on.
- E does nothing for the waiting thing, because it is not in the play's list.
- The word "ride" has a fault (I3). A tow has a fault (I2).

4. Two minutes of nothing: sound. No clock runs in 'moored', the seat is ticked with speed 0, wallShot is null and the lens is his own. His head does not rest, though (I5).

5. The second stone: sound by the numbers.
- Landing place, middle, walk radius, top height, swell shelter (two uLee entries), made-thing ground (two BARE_GROUNDS) and mount() all come from the stone that was touched. Nothing is indexed to the first.
- It lies at b -66 and the lake's end is at -72. The seat's turning-back reaches about 1.3 of a stick there, so he must hold the stick against it for the last metres. With the stick held he still gets there. I did not simulate that approach.

6. Brushes the edge: he is taken off at any speed and any angle (I6). One pull of the stick away from the stone puts him back on, but no stone will stop him again (I1).

7. Towed by a bird: the halt, the hop and mount() run. What he sees on the stone, and the way back on, are wrong (I2).

8. Lands, leaves, rides home.
- Put back: the walk region is dropped in offIsle at mount; the ground goes back to 0; camera up and fov are set at the hop's end and again in leave(); wasSeen, the hanging isles, act and lookAt are restored in leave(). wallMusic returns to the ride's own.
- Not put back: `onT` (I1).
- "Back to safe ground" from the stone: story.interrupt calls wallLeave, which runs offIsle first and then leaves the ride, so his height is right. The exception is during a "ride" (I3).

9. Pause, a hidden page or a lens cut in the hop: sound. No steps run while paused. The hop is a function of its own clock `t`, clamped at 1, and its end sets place, turn, fov and camera up outright. shot.cut is not touched in the hop. wallRiding stays true until 'moored', so his feet cannot move early.

No game word or place was found in the kit hunks I read (thing-world.ts).

### Reader "things"

All by reading; nothing was run. World numbers used: the court floor is y .125. The first stone's middle is about (45, 28) with its top near y -55.2; the second is about (41, 43.5). So the stones are 35 to 45 m out from the court and about 55 m under it.

1. Kit rule: sound. The new lines in thing-world.ts name no place, person or word of the level and import nothing from src/worlds or src/city. `others` is optional data.

2. A "tree" said in the court: unchanged. `others.find` misses (stones at x 37 to 49, court bounds x -8.2 to 8.6), so `on` stays undefined, ground() returns g() as before, and clampXZ uses o.bounds as before. On the first ride the same holds: BARE_GROUNDS is filled when the ride is built, but nothing stands there. The taken thing is out of world.bodies for the whole ride and is given back at the court after setGround(0), so its height is right. `courtFloor` is never assigned and stays 0, which is the court's own lift, so that is right too.

3. One thing on the stone: `on` is taken on the first world tick. It stands on the stone's top, its middle is held inside the inner square, and it stays when he rides off.
- A bird circles its home at stone height plus 1.7 to 2.4 m and stays.
- A boat's home is held to the square plus 2 m and it floats there.
- A creature that follows walks to the edge of the square and stops; it goes neither into the water nor after the ride.
- The exceptions are I1 and I2.
- After the credits `regained` is true, so placed() is false and things go through spot(). The new bounds in placeAsk are then only used when something is moved out of his view.

4. Acts and letter blocks: after the credits the play's phase is 'all', so every word makes a thing and no letter blocks fall. There is no wrong height to meet. "bigger" and "smaller" on a thing made on the stone keep its ground. "many" goes through spot(), one place at a time, so mostly lands on the stone. The acts said before he has made anything there are I3.

5. A lantern: sound at home. Company takes it over after .9 s (mode 'owned', never given back), and the kit's ground and bounds no longer apply to it. Its height is read from the ground under Zip, so in the court it hangs at court height and is not held to the stone. While he is on the water it climbs toward court height, as a court-made lantern already did. The umbrella, the other company thing, is I2.

6. Saving: nothing worse than the builder says. After the lab the place is 'end'. factsOf() writes `things` only for 'morning', so nothing from the stone is written. `stood` is written as about (45, 28), but whatStands() uses it only to choose the nearest of the place's own clear grounds, and 'seal' has one, (2.5, -41.4). No restored thing and no crash on load.

7. Other tasks' lines: in the nine files every changed line carries (task ST4), except the block marked (task ST3) in play.ts and its comment. No other task's line is changed without a mark. play-making.ts and pieces-place.ts also differ from HEAD, marked ST1 and ST2, and are not part of this work.

Also sound: stepping on and off. The ground is set before the teleport, and on leaving it goes back to 0 in the same call as mount(). wallLeave() from the stone puts the ground back before it gives the thing back, so the thing's hover height is right.

### Reader "ride"

I read the code. I also ran the flat test, old and new, outside the game on the game's own models and part lists. Nothing was changed, built or run in a browser. I looked at three stills from your runs all30 and new9-1920.

1. FIRST RIDE: sound. `openIsles` is only called from `wallAgain` (gate.ts:105, after the credits). Until then the group is hidden, so `isles.touch` returns null, `lee` is all zeros and the swell factor is exactly 1 in both the code and the shader. No invisible stop and no still patch. onT is 1e9, so the hop-back blend is skipped. He could steer over the spot and meet only water.

2. FLAT TEST: the class is decided once, in `begin` (fitThing), and cannot flip in mid-ride. It can differ between two rides on the same word.
- The kite is not reached by the change (R2).
- Classed as board now and not before: umbrella, stool, pillar, harp, bench, and a small boat (R3).
- Unchanged: carpet, leaf, book, door, flag (flat by their box already), star, moon and bird. Bird, cat, dog, fish, dragon and skiff count as alive, so the sheet test skips them.
- A plain or big boat stays 'heavy'. Its holder is shrunk to about .7 while it waits, which takes its thin piece to about .15 of the whole. The all30 stills agree.
- No former board became a tow.

3. TWO HANDS: worked out in world space from the shoulders toward `homeAt`, after his pose, so screen shape does not matter. `pulls` is only set in the towed branch, so standing on a board or in a boat is untouched. Taking hold and letting go at the landing are eased. The one fault is on the stone (R4).

4. HANGING ISLES: hidden from the touchdown (first frame after 'leap') on every ride, the first included. Shown again at gK > .86, about the last 1.4 s of the glide, and put back by `leave()`. Every way out goes through `leave()`: landing, 'Back to safe ground' in mid-air or on the stone, and dispose. The Gate and credits cannot begin while a ride is on, because wallHolds is true and the phase stays 'after'. So they are never missing in the ending. By their positions, the last landing picture does not have the near ones in frame as they return.

5. LEAP `away()`: not a flag. It is worked out each time from his standing height. The height goes back to the court's in `offIsle`, which both `mount()` and `wallLeave` reach. A new game or Continue reloads with height 0. It cannot be left switched off in the court.

6. DATA LINES: in first-words-wall-ride.ts only a comment changed. In first-words-light-plan.ts, 'isle' in the ride's log now also means evening light. That matters only while he stands on the stone, or if he leaves it by the menu without ever having landed from a ride. Nothing else read the old value.

7. SECOND RIDE, NO STONE TOUCHED: same as before, apart from the hidden isles and calmer swell within 16 m of the stones. The touchdown (near a 100, b -50, heading up the wall) and the self-steered way home from above do not cross a stone. The glide home passes about 38 m from the nearer one.
