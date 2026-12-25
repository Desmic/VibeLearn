# Review of ST4's mended second list (the bare stones, the kite as a board, the ring on the waiting ride), 26 December 2026, about 04:21

Unlanded work in the checkout, lines marked (task ST4). Three readers (the eleven rows of `review-ST4-list2-1.md`; the waiting ride and its ring; the shared code) and a second reader for each who tried to refute every finding. Nobody built or ran the game: these are readings. Run `wf_fab4dbf9-8e8`. The supervisor had looked at the builder's stills (`quality/st4/list3/`). The rows are renumbered here: R the eleven rows' reader, Q the ring's, S the shared code's (two readers had both used P).

| Row | Weight | Second reader | What |
|---|---|---|---|
| R1 | might notice | confirmed | L1 leftover |
| R2 | small | refuted | L7 leftover, named by the builder and not mended |
| R3 | small | confirmed | L7 leftover |
| S1 | might notice | confirmed | The mend for the sinking tree is half a mend |
| S2 | might notice | confirmed | On his stone the leap does nothing |
| S3 | small | confirmed | Once he is home, the two stones are not drawn any more, but the house or trees he made on one are |
| S4 | might notice | confirmed | A player who has seen the credits, is free in his city, closes the page and presses Continue does not come back to that |
| Q1 | a player would notice | confirmed | On a phone, a tap on Zip's chest (the way to open his say line) also takes him onto the thing that waits, whenever it stands behind him in the picture |
| Q2 | a player would notice | confirmed | A drag that turns the view, begun on the waiting thing or its ring, boards him at once |
| Q3 | might notice | confirmed | E pressed while he is climbing something he made near the seal: the ride sets off without him |
| Q4 | a player would notice | confirmed | After the credits: he says a word at the water's edge, does not board, and walks back to the court |
| Q5 | small | confirmed | E pressed while the pause card is up boards him: when he resumes he is already being carried off |
| Q6 | small | confirmed | With the thing waiting, he walks back to the pool and presses E at the reeds, the heron, the boat, the lily or the fisher |
| Q7 | might notice | confirmed | If he said the word while standing at the east rim of the seal's platform and then stands still, the thing hangs over him and every 13 s comes 1.3 m farther in, on top of him or past him. |
| Q8 | might notice | confirmed | A thing he has asked to be bigger shrinks as it goes out to wait, to less than its ordinary size, though the code means to allow it up to 1.9 m |

## R1 (might notice; second reader: confirmed)

`src/city/wall-ride.ts` 561-562, 612 (mount); touch() in src/city/bare-isle.ts 68

**Fault.** L1 leftover. For the first second after he gets on again, neither stone stops him, although only the one he leaves needs to be ignored. If he moored on the side facing the other stone, he rides straight into that stone's rock. When the second is up he jumps several metres in one frame to its edge and is set down on it, or slid past it. It works both ways: first stone to second, and second to first. Riding straight across from one stone to the other makes him land on exactly the side that leads back through the first one.

**Trace.** mount() puts him at stone.r + 1.6 on the side where he moored, heading outward at 6 m/s, and sets onT = 0. Line 562 is `const I = onT < 1 ? null : isles.touch(...)`, so BOTH stones are ignored for 1 s. The stones' middles are 16.0 m apart ([-2,-28] r 5.6; [13.5,-32] r 4.2). I ran the seat's own speed rule in a straight line (hold .42, cruise 22, or 29 with the stick forward). Leaving either stone within about 10 degrees of the other, he is inside the other's rock at .53 to .67 s. At 1 s he is 0 to 3.3 m from its middle, while the ring he is then snapped to is 5.4 to 6.8 m out: a jump of 2 to 7 m. At 20 degrees he misses the second stone from the first, but still enters the first from the second. If he is already past the middle and faster than 9 m/s, the glancing branch moves him to the far side instead. He can steer away in that second, and the lake's end turns him a little (the script leaves both out), so it needs a mooring on the facing side. Sure of the code; how often a player leaves that way is a guess. The builder's runs landed on one stone at a time.

**First reader's mend.** Ignore only the stone he leaves. In mount(), before `stone = null`, keep `left = stone`. On 562: `let I = isles.touch(...); if (I === left && onT < 1) I = null;`. Set `left = null` in begin().

**Second reader.** Lines in E:\Projects\VibeLearn\experiments\bellweather-arcade\src\city\wall-ride.ts. mount() (612) sets the seat at stone.r + 1.6 along w (the bearing where he moored), nose at w, 6 m/s, then stone = null, onT = 0, phase 'ride', coolCalm 7, so no calm pace interferes. Line 561 counts onT; line 562 is `onT < 1 ? null : isles.touch(...)`, so both stones are ignored for 1 s. Nothing else stops him: the surface ends are far off and there is no other collision with a stone.

The middles are 16.0 m apart ([-2,-28] r 5.6; [13.5,-32] r 4.2). I re-ran the seat's own turn, grip and speed rules for a board (cruise 22, hold .42, hull 1.6 m wide). Leaving the first stone straight at the second, at 1 s he is 0.4 m from its middle at 11.6 m/s, while the ring he is snapped to is 5.7 m out. He is past the middle, so `at` is -1 and the glancing branch puts him on the far side: he has ridden through the rock. Second to first: 1.0 m from the middle, headed at it, so he is snapped 6 m back to the ring and landed. Leaving within about 10 degrees of the other stone (20 with the stick let go), the full stick does not avoid it.

Reachable: he moors on the side he came from, so a direct crossing from one stone to the other leaves him on the facing side. How often players do that is a guess.

THE PROPOSED MEND IS NOT ENOUGH AND MAKES A NEW FAULT. With only the left stone ignored, a facing-side start reaches the other stone's ring at about .42 s, at 8.7 m/s, headed at it (`at` about 1), so he LANDS. That holds even with the stick hard over (.42 s, at .99). He is then on that stone's facing side, and getting on sends him straight back. He would hop between the two stones and could hardly get home.

**Second reader's mend.** Do both parts.
(1) Ignore only the stone he leaves: `let left: typeof stone = null;`. In mount(), set `left = stone` before `stone = null`. On 562: `let I = isles.touch(s.a, s.b, fit.wide * .5 + BARE_ISLE.moor); if (I === left && onT < 1) I = null;`.
(2) In mount(), do not start him at the other stone. Keep his place (a, b at bearing w), but turn the heading passed to seat.set. For the other isle O: to = atan2(O.b - b, O.a - a); d = the distance; half = asin(min(1, (O.r + fit.wide * .5 + BARE_ISLE.moor) / d)) + .2; x = wrap(w - to). If |x| < half, head = to + (x < 0 ? -half : half); otherwise head = w.
In my script this turns him at most about 56 degrees from straight out, so he still clears the stone he leaves. Of the starts tried, every one is clear of the other stone except when he steers back at it, and that only slides him round it (at .27). It changes nothing for starts more than about 35 degrees off. Check on a run with a wide thing (a boat): the turn is larger there.

## R2 (small; second reader: refuted)

`src/city/play-rows.ts` 70 (makeRow)

**Fault.** L7 leftover, named by the builder and not mended. On a stone, before he has made anything there, "ride" laid on the arranging wheel does nothing at all: no ride, no line. Typed, or tapped among the words round him, the same word takes him home. Before this list the wheel's "ride" acted on the thing that waits.

**Trace.** moored() calls thing.rest(), which sets $.lastMade = null. makeRow() for a row that is only "ride" has no head, so nothing is made. `const t = $.lastMade; if (!t || t.gone) { ...return null; }` then leaves before the line that runs `$.act(a)`, which is where askBack() would be reached. Once he has made something on the stone, lastMade is set and the wheel's "ride" does reach askBack(). He is not stuck: E, the ring, walking to the thing and the typed word all work. Certain by the code.

**First reader's mend.** In makeRow, after `const r = readRow(row)`: if `r.acts.includes('ride') && !r.head && askBack()`, return null (import askBack from ./bare-isle; it is false when he is not on a stone).

**Second reader.** The code after the row is made is as described: rest() nulls lastMade, and makeRow in play-rows.ts returns null at `if (!t || t.gone)` before $.act. But the player cannot lay "ride" on the wheel there.

The wheel's pieces come from list() in src/city/pieces-place.ts 134-138: `o.phase() === 'all' ? PIECE_WORDS : o.words()`, plus gather.pieces. The play's phase is 'all' at the end of the level: regain() in play.ts 783 sets it, and the say() branch for "ride" on a stone requires it too. PIECE_WORDS (src/worlds/first-words-pieces.ts 52) is kite, bell, bird, many, big, long, cloud, star. The gathered pictures are bell, kite, tree, flower, bird, fountain. The moments are running, raised, clapping, ringing. None of these is in PLAY_ACTS as 'ride' (ride, hop, climb, mount, board, go, fly, sail, away). The words he has said (met, borrowed) are on the wheel only in phase 'words', after the loss and before the seal. So `r.acts` can never hold 'ride' on a stone. The only other caller of makeRow is `rowOf` in play.ts 772, on the play's own object; I found no caller of it in src.

The claim "no line" is also wrong: when makeRow returns null, pieces-place.ts 168 says PIECE_LINES.none and plays a hum. The builder's note that the wheel's "ride" row says nothing there describes a row the wheel does not offer.

**Second reader's mend.** None needed.

## R3 (small; second reader: confirmed)

`src/city/play-making.ts` 286 (unmake), with src/city/play-rides.ts rest()

**Fault.** L7 leftover. On a stone he makes one thing and takes it back ("undo"), or says a food and it is eaten after 7.8 s. From then on "it" is a thing standing in the court. A second "undo" removes that court thing out of his sight, and he finds it gone when he is home. "Bigger" or a colour gives his line on the stone, but nothing there changes.

**Trace.** rest() sets lastMade = null when he lands on the stone. Making a tree there sets lastMade = tree. unmake(tree) runs `if (lastMade === t) lastMade = $.things.filter(x => !x.gone).slice(-1)[0] ?? null`, and $.things still holds everything he made in the court, so the newest of those becomes lastMade. talk.ts byName(null) and act() then use it. This is the case the first review's second reader warned of when he turned down 'the newest other thing' as the mend. It needs a thing of his in the court and two takings-back, or one and an act. Certain by the code; seldom met.

**First reader's mend.** In unmake's fallback, while `onStone.on`, take only things whose first member's body has `on` set (made on a stone), else null: `$.things.filter(x => !x.gone && (!onStone.on || x.members[0]?.body.on)).slice(-1)[0] ?? null`.

**Second reader.** moored() in src/run/wall-way.ts 107 calls thing.rest(), so lastMade = null (play-rides.ts 191). takeThing took only the ridden thing out of $.things; the other things he made in the court stay there. I found no code that clears them for the ride: unmakeAll and clearAll have no caller in src.

He says "tree" on the stone: addThing sets lastMade = tree. He says "undo": said.ts 184 gives target 'last', talk.ts undo() takes byName(null) = lastMade, and takeBack calls unmake(tree). play-making.ts 286 then sets lastMade to the last of $.things that is not gone. With nothing else made on the stone, that is a court thing. Food reaches the same line: tickKinds unmakes it at 7.8 s.

From then on `last` in talk.hear is the court thing. A second "undo" takes it back out of his sight, and it is missing when he is home. "bigger" goes to act() on it, and nothing changes on the stone. No guard on onStone sits on this path: act() only diverts 'ride'.

Condition: at least one other thing of his still stands in the court. After the loss that means something he made once his words were back. Seldom met and small.

**Second reader's mend.** The proposed mend is right and breaks nothing I could find. In unmake (play-making.ts 286): `if (lastMade === t) lastMade = $.things.filter(x => !x.gone && (!onStone.on || x.members[0]?.body.on)).slice(-1)[0] ?? null;`.
`body.on` is set by kit/thing-world.ts 65 on a body's first free tick (`??=`) and stays set when the body is later held or climbed, so things made on the stone keep it. Court things are out of reach of the stones' grounds and have none. With null, "undo" gives his own 'nothing there to take back' line. The morning is untouched, since onStone.on is false there. When he rides home, giveBack() sets lastMade to the thing he rode (`rested`), so nothing is left null.
Leave line 78 (`take`, a thing she keeps) as it is: I saw nothing on the stone that would call it.

## S1 (might notice; second reader: confirmed)

`src/kit/thing-world.ts` 69 (the `if (b.liftedBy) { const L = ...` branch)

**Fault.** The mend for the sinking tree is half a mend. While the umbrella is new, the tree beside it still plunges about 2 m down through the paving, then stands at full height again in one frame and slides back to its place. With a star, moon or boat said beside a tree after the seal is open (so also on his stone), the tree stays about 1 m sunk for good.

**Trace.** The lifted branch has no floor: p.y goes toward L.y - 1.1 - b.height at 2.5 a second, while the lifter starts at the ground (y about .1) and rises only at .9 a second.

Umbrella beside a tree (2.7 to 2.9 m high). For the first .5 s (SAID_WAYS umbrella `after: .5`) the target is about -3.5 m. Stepping the kit's own numbers at 60 frames a second gives the tree at y -2.07 when the umbrella becomes 'owned' (-2.30 where `placed()` is false). On the next tick ST4's line releases it, the ground branch finds p.y <= g and sets p.y = g. That is a 2 m jump up in one frame, followed by the slide back to `stood`.

In the morning this happens whenever settleAt (play.ts:220) keeps the lift, that is when the pair hangs whole in the picture and clear of him, so it is in view by definition.

Star, moon or boat: they never become 'owned'. After the seal `$.placed()` is false, settleAt is not called, and the lifter rests at g + 3. The tree's target is then 3 - 1.1 - 2.85 = -.97, and it stays there. In the morning settleAt lifts the pair high enough, so the tree dips about 2 m for a second or two and then comes up.

The dip and the sunk tree are in HEAD too. The jump back up is new with this mend, and in HEAD the tree stayed under. I am sure of the code path. The numbers come from a calculation, not from seeing it.

**First reader's mend.** Never let the lifted thing go under its ground. At the end of that branch add `p.y = Math.max(g, p.y)`. For the star, moon and boat case, also raise the lifter by what it carries: in the float branch use `(b.lifting ? Math.max(1.4, b.lifting.height - .4) : 0)` where 1.4 stands now. In the court settleAt has already added the height, so keep the 1.4 there, or let settleAt subtract the same amount.

**Second reader.** src/kit/thing-world.ts tick(). The lifted branch sets p.y += (L.y - 1.1 - b.height - p.y) * min(1, dt*2.5) with no floor.

Umbrella in the morning:
- play-making.ts makePainted starts an airy thing at g + .1, not at its hanging place.
- play.ts settleAt either drops the lift (liftedBy = null, tree untouched, no fault) or keeps it when both hang whole in the picture and clear of him. When kept, the target height is y = max(p.y, g + h + 1.4), about g + 4.2.
- The float branch rises at only .9 a second, so at .5 s the umbrella is near g + 1.6. The tree's target runs from about -3.7 to -2.2, and at 2.5 a second it has reached about g - 2.1.
- SAID_WAYS.umbrella has after: .5. tickCompany (play.ts) then sets mode = 'owned'.
- On the next world.tick ST4's line releases the tree. The ground branch runs in the same tick, finds p.y <= g and sets p.y = g. That is a jump of about 2 m in one frame, followed by the slide to `stood`. No other guard sits between.

Star, moon or boat after the seal:
- placed() is `phase === 'all' && !regained && viewed`, so it is false once his speech is back. settleAt is not called and offset is unset.
- ty = g + 1.6 + 1.4 = g + 3, so a 2.85 m tree rests at about g - .95.
- These have no SAID_WAYS entry that would make them 'owned', so it lasts while the lifter floats there.
- Limit to the first reader's 'for good': in the court at the edge, the newest thing is soon taken out as the waiting ride. takeThing calls world.remove, which frees the tree and it pops up. On his stone nothing takes it, so there it does stay sunk.

The dip and the sinking are in HEAD. The jump back up comes with this round's mend. Not seen running, but the code path is complete.

**Second reader's mend.** Two lines in src/kit/thing-world.ts, and settleAt needs no change.
1. At the end of the lifted branch: `p.y = Math.max(g, p.y)`. g is already the body's own ground, so this is right on the stone too.
2. In the float branch, instead of changing the 1.4, put a least height under the result: `const ty = Math.max(<as now>, b.lifting ? g + 1.2 + b.lifting.height : -1e9)`. In the court settleAt already gives at least g + h + 1.4 (bob .18), so nothing changes there. On the stone and after the seal the tree then hangs just clear of the ground.

The first reader's version (raising the 1.4 itself) would lift every court pair about 1 m above the place settleAt checked, unless settleAt were changed with it.

Optional: remove() should also set `b.lifting.back = !!b.lifting.stood`, so a tree whose lifter is taken away goes back to its place as well.

## S2 (might notice; second reader: confirmed)

`src/city/leap-place.ts` 101, 107 and 118 (`away()`)

**Fault.** On his stone the leap does nothing. Space, the thumb's flick or the pad's button is taken and he does not move, though he has been able to leap everywhere on foot until then.

**Trace.** The stone's top is near y -55, so `o.standY() + o.feetOff < LEAP_FLOOR - 1` is always true there. `begin` reads the press (`asked = ask.read(dt)`), then hits `if (away()) { release(); wasUp = false; return false; }`, and `end` returns too. No step, hop or sign of a refusal follows. It is safe: he cannot land in the water and cannot be lifted to the court's height. The builder's notes give this as the mend for being lifted, not as a choice about the leap. I am sure of the code. Whether it bothers a player is a judgement.

**First reader's mend.** Accept it for this landing and write it down as a known limit. The real mend is a second leap ground for the stone (its own floor height, the walk disc as its rim, the wind home at its edge). The smallest thing that would be felt is a plain hop in place on the press while `away()`, with no travel.

**Second reader.** src/city/leap-place.ts. `away()` is `o.standY() + o.feetOff < LEAP_FLOOR - 1`, with LEAP_FLOOR = .13 (worlds/first-words-leap.ts). main.ts passes standY as standingY0 + groundLift and feetOff as .13 - standingY0, so the sum is his ground's height. On the stone run/wall-way.ts moored() sets that ground to isle.top - .13, near -55, so away() is always true there.

begin() reads the ask first (`asked = ask.read(dt)`), then returns false at the away() line. end() returns early too, so leap.tick is never called. The press is consumed and nothing is shown.

The same Space, flick or pad button leaps in the court, so the player does meet the difference. He is not stuck or harmed: walking, the ring and E all still work. This is a known limit of the landing, not a breakage. Without away() the leap would lift him to the court's height, which is why the line is there.

**Second reader's mend.** Accept it for this landing and write it in the notes as an open item. Do not take away() out. The real mend is a second leap ground for the stone: its top as the floor, its walk disc as the rim, and `home` on the stone. A plain hop would have to write zip.position.y itself against followers of groundLift (the `lift` in main.ts), so it is not the smaller job it looks like.

## S3 (small; second reader: confirmed)

`src/city/wall-ride.ts` 615 (`leave()`: group.visible = false), with src/city/bare-isle.ts buildBareIsles (`parent.add(group)`)

**Fault.** Once he is home, the two stones are not drawn any more, but the house or trees he made on one are. From the air over the court they stand on open water with nothing under them, and the isles he found are gone from the lake.

**Trace.** The stones are children of the ride's group ('wall-ride'). `openIsles()` sets only their own group visible. `leave()` hides the ride's group at every landing and on 'Back to safe ground', and it is shown again only when the next ride begins. What he makes hangs in the play's own root and keeps `body.on` (the stone's square, y near -55), so it stays drawn at about x 45, z 28.

From the paving the court's floor hides that place: it lies about 50 degrees down, and the lens sits behind him. It can come into view while he rides a bird or a kite over the court, or glides out past the east rail. I am sure they are drawn without the stone. I did not check how often the view reaches there.

**First reader's mend.** Hang the stones beside the ride's group (parent `o.scene`), so that `openIsles()` alone decides when they are drawn. If the ride's water must be there for their foam, hide only the foam with the ride.

**Second reader.** src/city/wall-ride.ts:
- The ride's group is made with visible = false, and `buildBareIsles(sur, group, ...)` adds the 'bare-isles' group as its child (bare-isle.ts `parent.add(group)`).
- openIsles() only calls isles.show(), which sets the inner group visible.
- The ride's group is made visible only in begin(). leave() sets it to false, and leave() runs at every landing (gK >= 1) and from wallLeave ('Back to safe ground').
- So whenever he is not riding, the stones are not drawn.

What he makes is added to the play's own root (play.ts, group 'play'), which nothing hides after the ride. ST4's `b.on` keeps it on the stone's bounds and height. A house or tree made there is therefore still drawn on bare water while he is in the court.

Whether it is seen: the place is about 45 to 55 m out and 55 m down, so roughly 45 to 50 degrees below level. The ride lens pitches to .62 rad with a 50 degree field, which reaches about 60 degrees down, so it can come into view from a court ride near the east edge. From the paving the floor mostly hides it. How often a player notices needs a run: say a house on the stone, ride home, take a bird over the east rail and look down.

**Second reader's mend.** Hang the stones beside the ride's group: `buildBareIsles(sur, o.scene, D.calm.at)`. The type of `parent` must widen from T.Group to T.Object3D. openIsles() alone then decides when they are drawn. dispose() already removes the group from its parent, so it still cleans up.

Two things to check with it:
- isles.tick runs only during a ride, so the foam stands still from the court. That is harmless at that distance.
- wallBuild warms only `ride.group.name`, so the stones' own group name ('bare-isles') must be added to that o.warm call, or their shader compiles when they are first shown.

Look once from the air to see that the resting wall's water does not cover the stones when the ride is off.

## S4 (might notice; second reader: confirmed)

`src/run/resume.ts` 44 to 50 (comeBack, `s.seal === 'open'`)

**Fault.** A player who has seen the credits, is free in his city, closes the page and presses Continue does not come back to that. He is at the seal again as before the first ride, the stones are not there, and his next ride ends at the Gate, the lab and the credits once more.

**Trace.** After the lab the save says 'end'. whatStands() sets `finished` and uses AFTER_END = 'seal'. comeBack() runs `wallBuild` but never `wallAgain`, so `again` stays false, `openIsles()` is not called and `touch()` returns null. The landing then goes to 'over' and the Gate comes by its own rule.

AFTER_END's comment says this holds only 'until it is decided what follows the game's name (free play)'. ST4's free play is now what follows. The behaviour is in HEAD and neither file is changed here, but the bare isle can only be reached again after a second full ending. I am sure of the path.

**First reader's mend.** This is outside ST4's lines, so ask the owner of the save (SV1). In comeBack, when `s.finished`, build the wall and call `$.wallAgain()` after it, set `$.sealOpenAt = -1`, and mark the Gate as passed, as goHome in run/gate.ts does.

**Second reader.** - run/keeping.ts placeOf() returns 'end' once labDone, and look() never goes back to a lower rank, so the save stays 'end' while he plays freely.
- On Continue, whatStands() gives finished = true and place = AFTER_END = 'seal' (worlds/first-words-progress.ts), hence seal: 'open'.
- run/resume.ts comeBack() then sets $.sealOpenAt = $.t and schedules $.wallBuild. Nothing in it reads s.finished, and the only caller of wallAgain in the source is goHome in run/gate.ts.
- So in wall-way.ts `again` stays false and openIsles() is never called. bare-isle.ts touch() returns null while its group is hidden, so there is no stone to stop at.
- After the ride, landed() goes to 'over' and, because sealOpenAt >= 0, sets it again. first-run.ts then calls $.toGate() once z < F.end.onto or he has said a word, so the Gate, the lab and the credits play again.

The player is not stuck, and a second full ending gives the free city back. goHome with wallAgain is already in HEAD, and gate.ts, resume.ts and first-words-progress.ts have no changes in the checkout. This is therefore an existing gap and not a fault of this round. The comment at AFTER_END says it was left open until free play was decided.

**Second reader's mend.** Outside ST4's lines, so it belongs to the owner of the save (SV1), and it need not hold this landing. In comeBack's open-seal branch, when s.finished:
- Let the build run first and then open the city: `$.later(.4, () => { $.wallBuild(); if (s.finished) $.wallAgain(); })`. The order matters, because wallAgain calls ride?.openIsles() and does nothing for the stones before the ride exists.
- Set `$.sealOpenAt = -1` in place of `$.t`, so neither his feet nor a word brings the Gate.

`passed` is a private variable of gate.ts with only a getter, so marking it needs a small entry there (for example `passedBefore()`). It cannot be set from resume.ts as the first reader's mend suggests.

## Q1 (a player would notice; second reader: confirmed)

`src/run/waiting-mark.ts` 11-15

**Fault.** On a phone, a tap on Zip's chest (the way to open his say line) also takes him onto the thing that waits, whenever it stands behind him in the picture. On the bare stone that is the usual view once he turns toward it, so trying to say something there rides him off the stone. A tap on a picture of the open wheel does the same.

**Trace.** dream.ts onDown, pieces-place.ts onDown and this one are all capture listeners on window. The first two call stopPropagation, not stopImmediatePropagation, so this one still runs. It never looks at e.defaultPrevented, and tickMark (wall-way.ts 81) knows only the say line, not the wheel. Chest target 38 px, this target 52 px round both the ring and the thing. Worked by hand for 844x390 on the stone (lens 56 degrees, 3.4 m back, pitch .20): his chest is about 14 degrees below level, a boat 3.5 m past him at the waterline about 16.5 degrees, so roughly 17 px apart. Result: go() -> askBack() -> onStone.asked -> wallTick closes the line and calls ride.mount(). At the seal the thing hangs higher and the two overlap only with the view tilted low. Sure of the code path; the overlap is calculated, not seen.

**First reader's mend.** In the pointerdown listener return if `e.defaultPrevented`. The chest, the wheel and the spoken words all call preventDefault, and their listeners are registered earlier. Also add `!(window as any).__vlWheel?.busy` to `on` in tickMark.

**Second reader.** dream.ts onDown (window, capture) sets downChest when canOpen() and the press is within 38 px of the chest, then calls stopPropagation and preventDefault. stopPropagation does not stop other listeners on the same window. waiting-mark.ts 11 is also a window capture listener, added later (in wallBuild), and never reads defaultPrevented, so it runs for the same press. With the line still closed, tickMark's `on` is true (writing() is false; the line opens only on pointerup). go() -> askBack() -> onStone.asked -> next wallTick, moored branch: closes the line, ride.mount(). At the seal go() -> comeFor().

The open wheel is the same: pieces-place onDown calls stopPropagation and preventDefault only, and `on` does not ask __vlWheel.

Overlap on the stone, by my own sums (lens about 1.9 m over his feet and 3.4 m back, boat 3.5 m beyond him and about .6 m below his feet, 844x390, 56 degrees, about 367 px focal): chest about 17 degrees down, boat about 20 degrees, so about 20 px apart. The thing's circle is at least 52 px and wider for a boat. It covers the chest whenever he faces the thing. The lens numbers are estimates; the code path is certain. No guard found elsewhere.

**Second reader's mend.** As proposed: `if (e.defaultPrevented) return;` first in the pointerdown listener, and `!(window as any).__vlWheel?.busy` in `on` in tickMark. The chest, wheel, fan and pool listeners are all registered before wallBuild, so the flag is already set when this one runs. Breaks nothing I could find.

## Q2 (a player would notice; second reader: confirmed)

`src/run/waiting-mark.ts` 15

**Fault.** A drag that turns the view, begun on the waiting thing or its ring, boards him at once. It happens with a thumb on the phone and with the mouse on the desktop, at the seal's edge and on the stone while he is still looking about or building.

**Trace.** On the canvas (`!stick`) go() is called on pointerdown with stopPropagation, so the drag never begins. Only the stick's corner waits for a short, still release (350 ms, 12 px). The area is a circle of 52 px round the ring and another round the thing at 844x390, near the middle of the picture where the view is dragged. At 1920x1080 it is up to about 140 px round the thing (half its drawn radius). The court's ring also fires on the press, but only within 46 px of the ring and only from about 3 m; this one answers from 15 m and on the thing's body. Sure.

**First reader's mend.** Use the release branch for both cases: drop the `if (!stick) {...}` line, so a press released within 350 ms and 12 px boards him and a drag stays a look.

**Second reader.** waiting-mark.ts 15: when the target is the canvas (`!stick`), go() runs on pointerdown with stopPropagation. The canvas pointerdown listener in main.ts 1453 that starts `dragging` is therefore never reached: no look, and he boards. The hit area is 52 px round the ring, or max(52, half the drawn size) round the thing, from up to 15 m. The release test (350 ms, 12 px) is used only over .stick-zone. The court's ring (ride-place.ts 234) also fires on the press, but only within 46 px of the ring and at about 3 m.

**Second reader's mend.** As proposed: use the release branch for the canvas too. I checked what the unstopped press then does. main.ts starts a drag that stopDrag ends on release. guide.ts tapAt may set a walkTarget on the short tap, but move() clears it as soon as wallRiding is true, one frame later. Harmless. Keep it together with P1's defaultPrevented test, or a chest tap would still board on release.

## Q3 (might notice; second reader: confirmed)

`src/run/wall-way.ts` 94-98 (comeFor), 81 (tickMark)

**Fault.** E pressed while he is climbing something he made near the seal: the ride sets off without him. He stays pinned to the wall he was holding while the lens follows the empty thing. If he was standing on top, he drops through the start of the carry.

**Trace.** He makes a house, it goes out; he makes a boat, the boat goes out and the house is given back and can be climbed. He climbs it and presses E. tickMark and comeFor do not ask rides.foot.state (the moored branch does) and comeFor never calls rides.letGo (offIsle does). Each frame story.tick (wallTick, ride.tick) places him; then dream.tick -> play.tick -> ridePlace.walk(dt) runs, since $.riding is null. While foot.state is 'up' it returns `held`, o.ride(held) runs, and followSeat puts him back on the wall. It ends only when the stick, now also steering the ride, climbs him up or down. HEAD could reach this only by pushing toward the thing within 5.7 m; E from 15 m makes it easy. Fairly sure; not run.

**First reader's mend.** In tickMark require `(p?.rides?.foot?.state ?? 'foot') === 'foot'`, as the moored branch does. For the one who stands on top, call `p?.rides?.letGo?.()` and `o.setGround?.(courtFloor)` in comeFor before `at.copy(o.zip())`.

**Second reader.** tickMark (81) and the 'waits' branch (136-137) never ask rides.foot.state, and comeFor (94-99) never lets go. Reachable: he says a house, then a boat. The house stays or is given back with mode 'ground', lands, and ride-place tickStands makes it climbable.

While he is 'up', E -> state 'comes'. Each frame story.tick places zip; then dream.tick -> play.tick (main.ts 1422 order) reaches `$.ridesOn && !$.riding && !$.hop && $.ridePlace.walk(dt)` (play.ts 819). $.riding is null for the wall ride. climber.tick in state 'up' returns `held: at` from its own stored place, not from his feet, so o.ride(held) -> followSeat puts him back on the wall after the ride has placed him. walk() keeps foot.on in `near`, so nothing breaks the hold. Only the stick changes y, down to the ground or over the top.

Standing on top (state 'foot', stood true): once carried away, `under` is the ground, so state becomes 'fall' and o.lift(y) writes his height until it lands. Not seen running.

**Second reader's mend.** Better than the proposed two-part mend, whose setGround before at.copy would snap him from the roof to the ground in one frame. While state is 'waits', treat him as not free to board when `foot.state !== 'foot' || foot.standing`. Use that both in tickMark's `on` (waits only) and in line 136's early return, so a push toward the thing cannot do it either. Add `standing` to the PlayHere type. The ring then shows once he is down. Leave the moored case alone: offIsle already calls letGo and setGround.

## Q4 (a player would notice; second reader: confirmed)

`src/run/wall-way.ts` 133

**Fault.** After the credits: he says a word at the water's edge, does not board, and walks back to the court. From then on everything he makes in the court leaves by itself after about 6 s and flies some 45 m to the edge, and the lens turns to follow it. This does not stop until he goes back and rides.

**Trace.** In 'armed' the second-ride rule asks `!again || z.z < W.edge[2] + 7`, so only words said at the edge go out. In 'waits' there is no such test: `n.age > W.settled && n.age < $.t - since` -> sendOut(n.id) wherever he stands. sendOut calls chooseLens and sets `cut = false`, so wallShot takes the lens for up to 4.6 s or until he has gone .8 m. Nothing leaves 'waits' when he walks away: the phase stays 'after' and the ring only hides past 15 m. HEAD has the same line, so it is older than this round, but it is ST4's `again`. Sure of the code.

**First reader's mend.** At the head of the 'waits' branch: `if (again && z.z > W.edge[2] + 14) { drop(); return; }`. drop gives the thing back where it was made, and 1.5 s later the state is 'armed' again, which asks for the edge.

**Second reader.** goHome (gate.ts 104-105) sets phase 'after' and calls wallAgain, so again = true and state goes 'over' -> 'armed' after 1.5 s. A word said at z < -47 goes out -> 'waits'. Line 133 then has only `n.age > W.settled && n.age < $.t - since && !riding && !writing()`, with no place test, while 'armed' (127) has `!again || z.z < W.edge[2] + 7`.

Back in the court (z about 0), each new thing is 'newest' at 6.2 s -> sendOut. takeThing removes it from the court, `from` is its court place and `spot` is clamped to z -47.2..-45. chooseLens runs, cut = false, and wallShot returns a shot until 4.6 s or .8 m of walking. Nothing leaves 'waits' except boarding, wallLeave or a phase change. HEAD has the same line 133.

Also, lines 134-135 have no distance test, so standing still in the court he makes the 'wonder' face every 13 s at a thing 45 m away.

**Second reader's mend.** The proposed drop() works, but it gives the waiting thing back to the play. On his return nothing waits, and he must say a word again. Smaller, and it keeps his ride: add the test 'armed' already has to line 133, `&& (!again || z.z < W.edge[2] + 7)`. Also count `idle` only while he is within W.mark.far of the thing. A thing made in the court then stays there, and the one at the edge still waits when he comes back. As in 'armed' today, the newest court thing would go out once he is at the edge again.

## Q5 (small; second reader: confirmed)

`src/run/waiting-mark.ts` 9-10

**Fault.** E pressed while the pause card is up boards him: when he resumes he is already being carried off. The court's ring refuses this.

**Trace.** While paused nothing ticks, so `on` keeps its last value, true. The keydown listener checks only typing() and the context button, so go() -> comeFor() sets state 'comes'. The court's getOn asks o.open(), which goes through courtHis() and is false under `is-paused`. Sure.

**First reader's mend.** Add `|| !!document.querySelector('#app.is-paused')` to typing().

**Second reader.** While paused, main.ts does not tick the story, so waiting-mark's `on` keeps its last value, true. The keydown listener tests only `on`, KeyE, repeat, modifiers and typing() (input/textarea focus, or a visible .context-act). The pause menu's focus is on a button or tab, and no menu key handler (menu-tabs.ts, hands.ts, main.ts) stops KeyE. go() -> comeFor() sets state 'comes', or askBack() sets asked on the stone. On resume wallTick carries him. The court's getOn asks o.open() -> courtHis(), which is false under is-paused.

**Second reader's mend.** As proposed: `|| !!document.querySelector('#app.is-paused')` in typing(). It affects only this listener.

## Q6 (small; second reader: confirmed)

`src/worlds/first-words-wall-way.ts` mark.far 15 (used in src/run/wall-way.ts 81)

**Fault.** With the thing waiting, he walks back to the pool and presses E at the reeds, the heron, the boat, the lily or the fisher. The speaker says its line and he is also carried off, 10 to 14 m along the bridge, to the ride.

**Trace.** inward-place.ts onKey (391) is a keydown listener on window with `api.active` still true after the seal; touch() is blocked only for the seal's own speakers. The waiting ring's listener then runs too and does not look at defaultPrevented. With the thing at (6.5, -45), the reed (-.6, -35) is 12.3 m away, the heron 11.9, the boat 13.6 and the fisher 14, all under 15. Sure of the code; few players go back there.

**First reader's mend.** In tickMark ask that he is past the second bridge (`z.z < -41`) unless moored. Do not test defaultPrevented for the key: the lodge's door beside the seal prevents the default within 4.2 m though it no longer answers, and E would go dead there.

**Second reader.** inward-place onKey is a plain window keydown listener. api.active is set true in enable() and nothing sets it false. touch() returns early only for SEAL.sources when sealed, so pool speakers still speak. It calls preventDefault but does not stop the event, and waiting-mark's keydown listener, added later, does not look at it.

Distances from the thing at (6.5, -45): reed (-.6, -35) 12.3 m, heron (3.45, -33.45) 11.9 m, boat (.9, -32.6) 13.6 m, fisher (5.4, -31) 14.0 m. All are under mark.far 15. With the thing at z -47.2 the reed is still 14.1 m. So one E speaks and also runs comeFor().

**Second reader's mend.** As proposed: in the 'waits' case only, require z.z < -41 (the seal platform's walkable north rim is at -44.3 + 3.3 = -41.0, so the whole platform keeps the ring). Put the number in WALL_WAY.mark. It must not apply when moored. Lowering `far` alone is not enough: he can touch the reed from under 10 m away.

## Q7 (might notice; second reader: confirmed)

`src/run/wall-way.ts` 87-88 (restless), 66 (spot)

**Fault.** If he said the word while standing at the east rim of the seal's platform and then stands still, the thing hangs over him and every 13 s comes 1.3 m farther in, on top of him or past him.

**Trace.** From the platform the spot is now z -45, x 6.5 (HEAD: z -47.2). The platform (centre 2.5,-44.3, r 3.5) reaches x of about 5.8 there. A thing is drawn at a radius of 1.45 to 1.9 m, about 2 m up. Standing at x 5 he is 1.5 m from its middle. After 9 s `p.addScaledVector(v, r)` with reach 1.3 takes the middle to about .2 m from him, and it can go beyond him, because the reach is not limited by the distance. Nothing pushes him (it has no collision), so it is a look matter. From the duel's own end place (.6, -44.6) it stops well short. Sure of the sums, not seen.

**First reader's mend.** Limit the step: `r = Math.min(r, Math.max(0, Math.hypot(z.x - p.x, z.z - p.z) - q.radius - .8))`, taken before v is normalised.

**Second reader.** toward is [1, 0], edge x 3.6 and out 2.9, so spot x is 6.5. Said from the platform, z = min(-45, his z + .8) = -45. The platform's walk region is r 3.3 round (2.5, -44.3), so x reaches about 5.7 at z -45. (5, -45) is clear of the sleeper's solid (.95 round 5.3, -43.8).

After 9 s still, hang() adds up to 1.3 m along the unit vector toward him with no limit by distance. From x 5 the middle ends about .2 m from him; from x 5.7 (.8 m off) it passes him by about .5 m.

The thing's origin is about 2.1 m up, over his head, and it has no collision there, so this is only how it looks. Its drawn radius (1.45 to 1.9) already reaches over him at rest from there. How bad it looks needs a frame from a run.

**Second reader's mend.** Limit the reach by the distance, as proposed, but use the drawn radius: `Math.min(r, Math.max(0, Math.hypot(z.x - p.x, z.z - p.z) - q.radius * q.obj.scale.x / own - .8))`, taken before v is normalised. Close to it the thing then does not come in, but he still wonders at it. From the duel's end place (about 5.9 m off) the full 1.3 m remains.

## Q8 (might notice; second reader: confirmed)

`src/run/wall-way.ts` 89 (size), 81 (ring)

**Fault.** A thing he has asked to be bigger shrinks as it goes out to wait, to less than its ordinary size, though the code means to allow it up to 1.9 m. A smaller one is judged smaller than it is.

**Trace.** `q.radius` is the body's radius, which already holds the holder's scale (play-making.ts member: `size.radius * base`; 'bigger' multiplies m.body.radius too, line 312). `own` is that same scale, and the line uses `q.radius * own`, so scale counts twice. Example: a boat of 1.3 m made 1.8 times bigger has radius 2.34 and own 1.8. The code gets 4.2, shrinks it by .45, and it is drawn at 1.06 m where 1.9 was meant. Things at scale 1 are not affected. The ring's `radius: q.radius * scale` is out the same way, so its touch size and place are a little wrong for such things. HEAD's shrink had the same fault.

**First reader's mend.** Use `q.radius` alone for `least` and `most` in line 89, and `q.radius * q.obj.scale.x / own` in tickMark.

**Second reader.** play-making.ts member() makes the body with `radius: size.radius * base` and the holder with scale `base`. 'bigger'/'smaller' multiplies m.body.radius by to / was as the holder grows to `to`. So body.radius is already the drawn radius at the holder's scale. takeThing returns `radius: b.radius` and leaves the holder at that scale, which sendOut stores as `own`.

Line 89 then uses `q.radius * own`, so scale counts twice. A boat of 1.3 m at 1.8: radius 2.34, times own is 4.21, 1.9 / 4.21 = .45, scale .81, drawn radius 1.06 instead of 1.9.

Things fitted smaller at making (w.k below 1) are judged too small. The ring's `q.radius * q.obj.scale.x` is wrong the same way. HEAD's line 84 had the same double count in its shrink; the enlarging is new. The size is put back on boarding or giving back only through own/size, so nothing stays wrong afterwards.

**Second reader's mend.** As proposed: use `q.radius` alone in both parts of line 89, and `q.radius * q.obj.scale.x / own` for the ring in tickMark. When moored, `own` is still the value set at sendOut, so the formula holds there too.

## Traced and found sound

### Reader "rows"

Reading only: nothing was built or run, apart from one small arithmetic script for P1. Line numbers are from the present checkout.

L1: MENDED as asked for one stone after another and for later rides; ONE PATH STILL FAILS (P1). wall-ride.ts 561 counts onT on to 1, and begin() sets it to 1e9, so every ride and either stone stops him as often as he likes. mount() still blinds him to BOTH stones for 1 s, not only the one he leaves. Continue: a finished save comes back at the seal (AFTER_END), and resume.ts never calls wallAgain. So the stones are not there until the credits have run again. That is the known open choice noted in first-words-progress.ts, not a fault of this list.

L2: MENDED, nothing else changed. fitThing uses HEAD's limits (.12 and .3) and own = 1 for everything that does not both fly and carry. The one added condition is that a thing with a 'Stand' node skips the sheet test.
- umbrella: afloat, as HEAD
- stool: heavy, as HEAD
- boat: heavy, as HEAD
- small boat: heavy. HEAD laid it down as a board in about 1 moment in 10 (the old review's sampling); now never.
- house, tree: heavy, as HEAD
- lantern: odd, as HEAD
- cloud: towed, as HEAD (it flies)
- bird: flies but does not carry, and is alive, so the test is skipped: towed, as HEAD
- dragon: flies and carries, so it now takes the new test. Its broadest piece is .11 of the box, under .3, so nothing changes: towed 165, board 35, as HEAD.
The enlarging while it waits is taken off before begin() (scale set to `own`), so the fit sees the size HEAD saw. A thing shrunk by waits.most is still shrunk, as in HEAD.

L3: MENDED another way that holds. Of a thing that flies and carries, only the broadest piece counts, measured in the thing's own scale. A kite's sail (.196 thin, .37 to .51 of the box) passes .24 and .3. A skiff's rigging (.38 thin) does not. A big kite shrunk while it waits is corrected by `own`. The up axis was the sail's own in every sample of the first review. The 200 of 200 is the builder's table; I did not rerun it.

L4: MENDED. In 'hop' and 'moored' the hold eases to 0, and the line is hidden with it. The bird goes to seat.pos plus 3.3 m round the edge, and moorAt is that same place. From the rim it is about 3.3 to 3.7 m away, inside near 4.2, on both stones. On mount the arms take hold again by themselves.

L5: MENDED. thing-world picks the nearest stone within 12 m and keeps it (`on`), and layOn sets a row wholly inside the square. Worked through for 3 and 12 things on both stones: they fit, and the loop always ends. A thing said toward the water is drawn back onto the square. They stay when he rides home and are there when he comes back in the same session; they are not saved (the builder's notes say so). The limit of 28 things clears the oldest. "Many" does not use layOn, so its outer members share the square's edge: untidy, harmless. The stones are hidden when he is home but the things on them are not. By angle and distance (about 55 m down, 70 to 110 m off) I do not think he can make that out from the court; not checked in the picture.

L6: MENDED. A kept shelter hangs over body.on.y, or the court's height. `on` is set on the first world tick, before the umbrella becomes 'owned' at .5 s. In the court this is the same height as before.

L7: MENDED for typed and tapped words. "ride", "ride the boat", and "ride" after he has made another boat or a dragon there all take him on the thing that waits. startRide is refused on a stone; "bigger" and "undo" find nothing (lastMade null) and do not crash. wallLeave ends any ride and lets go of a climb. Two leftovers: P2 (the wheel) and P3 (what "it" means after an undo).

L8: MENDED. ride-place's ground is the stone's own fixed height while he stands there. Offers are shut on a stone, so there is no second ring and E does one thing. Walking off a roof he falls to the stone: his feet cannot leave the walk circle (4.56 m less his own width), which lies inside the 5.6 m waterline, so he never lands in the water. If he shuffles sideways along a wall that overhangs the rim and climbs down there, he can stand just outside the circle; any push brings him to the nearest walkable spot within 2.5 m, and E still works. While he climbs, the walk-on mount is off (foot.state).

L9: MENDED. He is put on the stone's ring at every touch. Under .5 headed and over 9 m/s he keeps his speed and his way turns along the edge.
- At exactly 9 m/s he stops (the test is > 9).
- Two rings need about 12.4 m and the stones are 16 m apart, so the slide cannot push him into the other stone.
- The ring's far side is at b -71.5 at the most, and the seat is held at -72, so he is not put off the water.
- He cannot slide round for ever: following the ring at 9 m/s needs about 1.4 rad/s and more at speed, a full stick gives about that or less, so he leaves on the tangent.
- Towed, only his own place on the water is moved; the bird follows as usual.

L10: MENDED (code only). pose() asks for no look in 'moored', the hop clears it, and mount() brings it back.

L11: MENDED (code only). The margin is 4.5 m, so the hold reaches 8.4 m from the middle; and no loop can start on a stone any more. In the frame he mounts he is still over the stone, so the court's height stays held.

### Reader "shared"

Read by code only. I also ran one small arithmetic check of the lift outside the game. Nothing was built and no browser was started.

1. UMBRELLA AND TREE, in the morning.
- `member()` calls `world.add`, and the umbrella's mode is 'float'. The nearest light thing standing on the ground (weight under .72, within 3.2 m plus its radius) becomes `liftedBy` it, and `stood` is recorded.
- In the court `settleAt` (play.ts:220) drops that link at once if the hung pair would not be whole in the picture or would cover him. Then nothing moves.
- Otherwise the tree follows the umbrella for .5 s (SAID_WAYS `after`). Then `tickCompany` makes the umbrella 'owned'. On the next tick the kit releases the tree, sets `back`, and slides it to `stood` at 5 a second, so 3 m takes about .9 s.
- It cannot be doubled or left in the air.
- What is still wrong is in S1: it goes down through the paving first.
- Umbrella unmade or taken away in that half second: `remove()` clears the link and the tree drops where it is, as in HEAD. Loss scene: both are frozen.
- Zip under it or on it: ride-place.ts `tickStands` drops the tree's solids as soon as it moves. They come back only when he is over .345 m off; closer than that he is nudged out. He cannot be shut in.
- Other lifters (star, moon, boat) never become 'owned' by themselves, so they keep the tree. If such a boat is ridden, catches the page or is talked to, the tree now goes back to its place. In HEAD it was dragged along under it. That is an improvement.
- A thing built meanwhile on the tree's old place would be overlapped. This is rare.

2. THE WIDER LANE is in bare-isle.ts `layOn`, used from play-making.ts makeCreature and makePainted.
- It returns null unless `onStone.on`, which only wall-way.ts `moored` sets and `offIsle` clears.
- It is also only reached when `$.placed()` is false. In the morning the rows still go through placeWhole, and otherwise by the old formula. No row in the court moved.
- Its size loop always ends.
- With very many trees the lane cannot be kept free, but E, a touch and "ride" still take him.

3. LANTERNS NEAR THE LENS: only the 13 of the ride's own ring, inside buildLanternRing.
- The size is worked out new each frame from the distance (nothing at 2.5 m, whole at 7 m), so they come back.
- It does not touch the court's lanterns (kit/company.ts), nor those he makes.
- At the ride's rest the lens is about 6.7 m or more from the side lanterns, so they stay near full size. One he steers right up to does vanish, as the two rows on the water already did.

4. KIT.
- thingWorld() has two callers: play.ts:139 (updated) and tools/probes/sy1-dry.mjs (the new options are optional, so it is unaffected). company() has one caller, play.ts:236; `Kept.ground` is optional and is given for shelters only.
- In the court `nearest()` finds nothing: the court ends at x 8.6, and the stones' squares begin near x 37 with a reach of 12. So bounds and ground are as in HEAD, and `courtY` equals g() there.
- `on` is set in world.tick before tickCompany makes an umbrella 'owned', so L6 holds.
- Neither kit file names a level, a place, a stone or a character. No line to quote.

5. LEAP: `away()` is true while his standing height is under -.87. The stones are near y -55, so it holds on top of anything he makes there too.
- On a stone the leap does nothing at all. He cannot come down in the water or be lifted to the court's height. See S2.
- In the court `away()` is never true. It is worked out each time from his height, which offIsle puts back both on mount and on the menu's way out.
- Climbing onto a thing he made is ride-place.ts's work and uses the stone's height.

6. THE STONES' LIFE: built once in buildWallRide (`wallBuild`, .4 s after the seal gives or on Continue), as a hidden group inside the ride's own group.
- Shown only by `wallAgain`, after the credits (gate.ts goHome). Until then `touch()` returns null and `lee` is zero, so the first ride is unchanged. In the morning and the Warden's scenes they do not exist.
- Unseen cost: four hidden meshes and two short bounds checks per made thing per frame. That is negligible.
- After the credits they are drawn only while a ride is on, because leave() hides the whole ride group. See S3.
- After Continue they are not there. See S4.

7. LEAVING ON A STONE by "Back to safe ground": story.interrupt calls wallLeave, then offIsle (height, walk region and climb let go), then ride.leave, the thing is given back where it was made, he is put ashore, and safeSpot sets him on the seal's clear ground. What he made stays out on the stone.
- Reload: keeping.ts writes things only for the morning, so nothing from the stone is saved, and nothing breaks on load.

8. EVERY FRAME OUTSIDE THE ENDING: only `groundAt` and `nearest` (loops over an empty list before the seal opens, two entries after) and `away()` (one comparison). Nothing that costs.
- In the shared files I read (play.ts, play-making.ts, leap-place.ts, play-rides.ts, ride-place.ts, story.ts, run-ctx.ts and the two kit files) I found no other task's line changed without ST4's mark. The remaining changed lines carry ST1's mark or are ST1's.
- `rest()` sets lastMade to null. The callers I checked (say, makeRow, and actOn in play-rows) guard for null or set it first, so there is no crash.

### Reader "ring"

All by reading; nothing run.

1. RING'S LIFE.
- Built once per run in wallBuild (`if (ride || state !== 'off') return`), so there is one set of listeners and one ring from it.
- tickMark runs first in every wallTick. The ring is on only in 'waits' with k >= 1, or while moored on the stone. It also needs: no court ride, no court ring offered, the say line shut, and him within 15 m.
- It goes out by itself on boarding ('comes'), on the ride, after landing, at the Gate and after the credits, because state and thing are then neither. Before the seal opens it does not exist. On Continue after the seal it is built again by resume.ts, and only a word said after that lights it.
- Two rings at once: no. The wait ring yields to the court's `offered`, and the court's ring is shut on the stone (`open: !onStone.on`).
- It is NOT put out by the open picture wheel (P1), the pause card (P5) or a climb (P3).

2. E.
- Listeners found: guide's context-act (guarded), the open wheel's "set" (captured and stopped before the ring), the court's ring (excluded), the seal's and pool's speakers (inward-place.ts, NOT excluded: P6), and the pad's A, which sends the same key.
- Typing an "e" with the say line open does not board: `writing()` turns the ring off on the tick and `typing()` guards the field.
- Mid-leap is safe: move() releases the leap as soon as wallRiding is true.
- With a letter block under him the block's own lift is put back on the next frame.
- The seal's speakers are spent (`sealed`), so E beside the lodge only boards.

3. TOUCH.
- The stick's corner is right: a quick press boards, a push still walks.
- On the canvas it fires on the press, not the release: P1 and P2.
- The target is the larger of 52 px and half the drawn radius, so it is not larger than the thing.

4. THE CARRY.
- A straight line to (3.6, z between -52.6 and -49.6), with a bow of at most 1.55 m, taking .95 to 1.8 s. The end point is on the walk regions; it is never under the paving or in the water, because begin() takes him from there.
- From the seal's platform and the way beyond, the line misses the lodge at (-1.3, -46.6). A tall thing he made himself in the line is passed through for under a second (look only).
- Pause and a hidden page freeze the same clock and it goes on after. "Back to safe ground" during 'comes' gives the thing back and frees him.
- A lost graphics context was not followed to its end.

5. SIZE AND COMING IN.
- The size is eased back during the carry and set exact before begin(); giveBack restores it for a thing never boarded. No pop, nothing left enlarged.
- It has no collision while it waits.
- Coming in is reset by any push, step or open say line, so it does not nag someone who is writing. It is not limited by how near he already is: P7.
- The size sum counts the scale twice: P8.

6. WHERE IT WAITS.
- x 6.5, z between -47.2 and -45, about 2 m up, decided by his z when it leaves.
- From the duel's end or `run=wall` (z -44.6) it is z -45, half a metre outside the platform's rim (centre 2.5,-44.3, r 3.5). It is not in the lodge, a wall or the bridge.
- It is the same on Continue after the seal; before the seal nothing waits.
- From the pool it is over 15 m or just under: no ring until he comes nearer.

7. THE MORNING.
- handTouchMark is only exported and unchanged. The 15 m reach, the enlargement and the 9 s coming-in all live in wall-way.ts and cannot run in the morning (state 'off').
- In ride-place.ts the ground is `level() ?? floor0`, and level() is null unless onStone.on, so it is as before. `open` and startRide gained only the onStone test, which is false in the morning.
- giveBack's lastMade change is reached only through takeThing, which only the wall uses.
- I found no morning regression in play-rides.ts, ride-place.ts, run-ctx.ts or story.ts. No kit rule is broken in the files I read.
