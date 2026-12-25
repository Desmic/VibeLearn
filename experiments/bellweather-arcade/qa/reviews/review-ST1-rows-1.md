# Review of ST1's five mends in the morning (the parapet in the arch, the look at a catch out of the picture, the lens after the catch, the far first view, his joy), 26 December 2026, about 03:53

Unlanded work in the checkout, lines marked (task ST1) in `src/city/way-door.ts`, `src/worlds/first-words-creatures.ts`, `src/city/mira-welcome.ts`, `src/main.ts`, `src/city/zip-notices.ts`, `src/city/play.ts`, `src/city/play-making.ts` and the new `src/city/door-rail.ts`. Two readers (the lens and the idle acts; the arch and the scene's states) and a second reader for each who tried to refute every finding. Nobody built or ran the game: these are readings. Run `wf_ddb3b238-f0e`. The supervisor had looked at the builder's contact sheet (`quality/st1/rows-1226-sheet.jpg`).

| Row | Weight | Second reader | What |
|---|---|---|---|
| C1 | a player would notice | confirmed | Mend 4 does not hold for an ordinary drag |
| C2 | a player would notice | confirmed | On a keyboard, a player who walks during the look at the catch is steered by a view he cannot see |
| C3 | might notice | refuted | If he is riding one of his things when another catches the page out of his picture, the lens leaves him in the air and drops to the court's floor for up to about 3.4 s. |
| C4 | small | confirmed | On a phone the walking stick counts as a drag that turns the view |
| A1 | might notice | confirmed | In the morning a leap (Space, or the thumb's flick) at the low parapet meets an invisible wall |

## C1 (a player would notice; second reader: confirmed)

`src/main.ts` 666 (firstViewTick), with 520 and 1454

**Fault.** Mend 4 does not hold for an ordinary drag. If the finger or mouse also moves a few pixels up or down, the first view is dropped with the lens still at 6.6 m, and it stays there. This is the fault the mend was meant to end. The early return was there before; the mend left it in.

**Trace.** At the start of the morning the player drags to look round, before walking far.

The drag handler (line 1454) changes pitch by .0035 rad per px. Three px of vertical movement between two frames is .0105 rad, over the .01 limit in firstViewTick. The tick then takes the early path, `firstView=null;return`, before the new turn blend runs. `zoom` keeps its last laid value: 6.6, or part-way if he had already moved or turned. Nothing brings it to `F.to`, the walk's own distance.

With firstView null, `lim=full` no longer applies either, so the lens comes in for people and goes back out to 6.6 m. Mira's shots save 6.6 in preShot.zoom and put it back afterwards, which is the reported symptom. It clears only by the wheel or a pinch, the menu's restart or recentre, or a shot that ends more than 3 m from where it began.

Only a nearly level turn (under 3 px of vertical per frame) reaches the new code. A slower tilt is overwritten each frame, so his tilt is ignored.

The same exit is taken on a glide in the first metres: cameraUpdate (line 520) adds the leap's lens distance to `zoom` before the tick runs, so the zoom test fails and 6.6 is left behind.

Sure of the path. Not run.

**First reader's mend.** Let only the player's own zoom drop the first view as it stands. On a tilt, leave pitch to the player from then on, and let F.k run to 1 over about a second so zoom still eases to F.to. For the glide, take the leap's added distance off before comparing zoom with F.laidZ.

**Second reader.** src/main.ts 666, 1454, 520. The first view starts with laidZ=6.6 and laidP=.12 (`start.lens` in worlds/first-words-run-morning.ts line 7).

Drag: the drag handler does `pitch += dy*.0035*lookK`, so 3 px of vertical between two frames is .0105, over the .01 test. firstViewTick then does `firstView=null;return` before it computes the turn blend. zoom keeps the last laid value, 6.6 if he has neither walked .6 m nor turned .25 rad.

Nothing pulls zoom to startZoom() afterwards. The only other writers are the wheel or pinch, the menu's restart/recentre, and a shot that ends more than 3 m from where it began (line 673, `moved`). A shot ending nearer puts back preShot.zoom, which is again 6.6.

With firstView null the `lim=full` exemption also goes, so the lens comes in for people and goes back out to 6.6 m. A slower tilt is overwritten each frame by `pitch=F.laidP=...`, so his tilt is lost.

Glide: cameraUpdate (line 520) does `zoom+=L.out` before cameraUpdateInner calls firstViewTick. An open glide raises lensOut above .01 (kit/leap.ts 190), so the zoom test fails, firstView is dropped, and 6.6 is left once L.out is taken off. A plain jump does not do this, because lensOut stays 0.

The early exit was in HEAD too. The mend leaves that hole in the very symptom it claims to end. Not run.

**Second reader's mend.** The reader's mend is right, with one trap: if firstViewTick writes zoom while L.out is added, the later `zoom-=L.out` leaves zoom too small. So:
1. Call firstViewTick(dt) in cameraUpdate before `zoom+=L.out`, and take it out of cameraUpdateInner. cameraUpdate is its only caller.
2. If |zoom-laidZ|>.01, set firstView=null (his own zoom).
3. If |pitch-laidP|>.01, set F.tilted=true. From then on do not write pitch, skip the pitch test, and add min(dt,.1) to F.k each tick, so zoom eases to F.to in about a second.
4. Keep the wasShot return as it is.

## C2 (a player would notice; second reader: confirmed)

`src/city/mira-welcome.ts` 194-196 (tickLook) and 228 (`lensOn = looks || ...`); effect in src/main.ts 673 and 901

**Fault.** On a keyboard, a player who walks during the look at the catch is steered by a view he cannot see. When the look ends, the picture cuts to behind him.

**Trace.** The player says 'bird' with the page out of the picture, then holds W while the lens turns to the page.

Her other shots let go as he walks (`still > .7`). `looks` skips that test, and tickLook does not end on walking; the comment says he may walk on meanwhile. While a shot has the lens, cameraUpdateInner returns before `facadeMoveYaw = yaw + roomSlip`, and `move` steers by facadeMoveYaw. W therefore still means the old view's forward. With the page behind the old view, W walks him toward the lens.

He goes 3.15 m/s and the look can last up to about 3.4 s, so he passes 3 m (SHOT_FRESH) in about a second. When the look ends, line 673 takes the `moved` branch: yaw = his facing, pitch and zoom reset, handOver.stop(), followSnap. That is a hard cut with no easing. Before ST1 a shot in play let go as he walked, so this branch was not reached this way.

Touch is spared, because the stick ends the look at once (C4).

Sure of the path. How often it is met depends on a catch that starts out of the picture followed by a walk.

**First reader's mend.** End the look when he walks: add `|| !still` to the ending test in tickLook (`still` is 0 above .6 m/s). The normal return then eases, and his view is the way the lens looked.

**Second reader.** src/city/mira-welcome.ts 190-196 and 229; src/main.ts 673, 674-679, 811, 901.

`lensOn = looks || (... still>.7 ...)`, and tickLook ends only on aloft, a drag, or the held page within 1.25 m of him. Walking does not end it. first-run's `frozen` is false in phase 'play', so move() runs.

While the shot is on, cameraUpdateInner returns inside `if(shot)`, before `facadeMoveYaw=yaw+roomSlip` (line 811). move() turns the keys by facadeMoveYaw, so W still means the view from before the look. With the page behind that view, he walks toward the lens.

The catch takes go 1.3 + hold .45 + bring 1.6 s before the page is at his side, about 3.4 s. At 3.15 m/s he passes SHOT_FRESH=3 in about a second. When the look ends, `moved` is true: yaw=zip.rotation.y, arrivalPitch, startZoom, camDist=0, followSnap, handOver.stop(). That is a cut.

In HEAD the chase shot needed still>.7, so it let go on the first walking frame. This is new with ST1.

Limits: the page must be out of the picture, and the look waits while `makingShot` shows his first making. The steering comes from the code. How strange it feels was not run.

**Second reader's mend.** End the look when he walks, and do not use up the one try while he is walking or dragging:
- start: `if (!asked && still && looked && !play.makingShot && flown) {...}`
- end: `if (looks && (api.aloft || !still || !looked || ...)) looks = false`

The reader's version (only `|| !still` at the end) would set asked=true and cancel in the same tick for anyone already walking as the catch begins. They would then never get the look, even if they stop.

With this version the look ends inside 3 m, so viewFromShot and handOver.start ease it out and W means the way the lens looked. `still` and `looked` are updated just before tickLook in tickLens, so the values are current.

## C3 (might notice; second reader: refuted)

`src/city/mira-welcome.ts` 194-195 (tickLook) and 219 (chase lens height)

**Fault.** If he is riding one of his things when another catches the page out of his picture, the lens leaves him in the air and drops to the court's floor for up to about 3.4 s.

**Trace.** The player rides one made thing, and another goes for the page. That can be a bird said from its back, or the morning clock's bringPage, which has no riding test (morning-clock.ts 102). play-page.ts allows a catch by anything except the thing he rides.

tickLook tests only `api.aloft`, which reads the leap's pose. I found nothing that sets it for a ride. `looks` goes true and the chase lens is placed at `m.position.y + 1.75`, Mira's ground, under or beside a rider who is higher. Before, `still > .7` kept this shot off a moving ride.

When the look ends he has usually gone more than 3 m, so the view also cuts, as in C2. A mouse or touch drag ends it; the riding keys do not.

Fairly sure of the path. It needs a ride during the chase, so it is uncommon.

**First reader's mend.** Do not start the look, and end it, while `play.riding` is true. The field is already in PlayApi.

**Second reader.** The first half is true: api.aloft does not know about rides, and tickLook would set looks=true while he rides. But the picture is not taken from him, because the ride has its own lens laid over the game's.

In the court every ride is steered: play-rides.ts 118, `ridesOn && !path && ridePlace().here()`, where here() is MOUNT_LAND x -8.4..8.4, z -11..9.4. begin() sets lensK.want=1 (ride-place.ts 142), and lensK.k reaches 1 in lensIn .9 s.

After cameraUpdate, tickMood runs skyMood.tick, which opening-film.ts `hook` wraps. When the film is not playing it calls `__vlPlay.frameMaking()` with no shot. That goes to frameShots() (play.ts 372), then ridePlace.lens(camera), which does `cam.position.lerp(L0.pos,e); cam.quaternion.slerp(L0.q,e)`. At k=1 the camera is wholly the ride's own lens, whatever Mira's shot wrote before it.

So in flight neither the drop to the court floor nor the cut in the `moved` branch is seen. Steering is the ride's own input, not facadeMoveYaw.

What is left is the .9 s of getting on or the 1.15 s of getting off falling inside the look, where the ride's lens blends from or to the chase lens instead of the walk's. The unsteered path needs `?rides=0`, which is not a player's setting.

**Second reader's mend.** None needed. If C2 is mended as above, a moving ride also ends the look through `!still`, which covers the getting-off blend.

## C4 (small; second reader: confirmed)

`src/city/mira-welcome.ts` 177-178 (onPress, onDrag) and 195 (`!looked`)

**Fault.** On a phone the walking stick counts as a drag that turns the view. The look at the catch is cancelled while a thumb is on the stick, and it is not tried again.

**Trace.** The player holds or pushes the stick as the catch begins out of the picture.

The pointer listeners are on window in the capture phase, so they hear the stick before kit/joystick.ts stops the event. After 8 px `drag` is true and `looked` is 0 for as long as the thumb is down. tickLook sets asked = true and looks = true, then clears looks in the same tick. `asked` stays true, so nothing tries again when the thumb lifts, and the regular shot waits 5 s more (TM.looks). The page is caught out of his picture, as before the mend.

A thumb that is off the stick, as when he has just typed, gets the look as meant. The builder lists touch as unchecked. Sure of the path.

**First reader's mend.** If C2 is mended by ending the look on walking, this is the same behaviour on touch and can be left. Otherwise, skip presses that start on the stick's zone in onPress.

**Second reader.** mira-welcome.ts 177-181 registers pointerdown/move/up on window with capture=true. kit/joystick.ts stops the event only in the zone's own listener, which runs after window capture. So the stick's pointer enters `downs`, and after 8 px its drag flag is true.

tickLens sets looked=0 for as long as any such pointer is down. In tickLook the first line sets asked=true and looks=true, and the next line sees !looked and sets looks=false in the same tick. `asked` is cleared only when there is no catch, so lifting the thumb during the catch does not bring the look back. The ordinary chase shot then needs looked>TM.looks (5 s).

The result is only that the page is caught out of the picture, as before the mend. Nothing sticks. It is small, but it means the mend for AG1226-02 does not act on a phone when the thumb is on the stick as the catch begins.

**Second reader's mend.** Use the C2 mend with `still && looked` in the start condition. `asked` is then not used up while the thumb is on the stick, and the look begins if he lets go before the page is at his side. No test for the stick's zone is needed. A thumb that walks should end the look anyway, as W does.

## A1 (might notice; second reader: confirmed)

`src/city/way-door.ts (the parapet's solid, in stand()); src/worlds/first-words-creatures.ts WAY_DOOR.rail.hold` way-door.ts: `railHold = o.solid?.add(...)`; creatures.ts: `hold: [-1.05, .45]`

**Fault.** In the morning a leap (Space, or the thumb's flick) at the low parapet meets an invisible wall. The hedge is .54 m high and his jump is 1.2 m. The higher court rail on both sides of the arch can be jumped and stood on. So the place that now looks easiest to hop over stops him in the air by something he cannot see.

**Trace.** The player walks to the arch, stops at z -10.16, and leaps forward. The parapet's solid is a plain box with no height, 1.6 m by 1.5 m (z -12.0..-10.5). kit/leap.ts height() treats a box as low only when LEAP_RAILS or the beds cover more than .6 of it. The north rail strip (z -12..-11.72) covers about .19, so height() returns null and the box goes into `tall`. free() then refuses any spot within .34 m of it, whatever `feet` is. He rises to 1.2 m, his forward speed is cut (vz to 0 or a slide along x), and he drops in front of the hedge. Before this mend the open arch was free in the air: he sailed out and the wind brought him home, as it still does over the rails. He is not trapped and cannot get past. Sure of the code path; how it feels was not seen, and the builder's notes do not mention a leap at it.

**First reader's mend.** Keep the solid, because it rightly keeps him out of the pocket where the door shuts. Let the air answer as the dark does: add a leap hold for the morning only, in leap-place.ts `holds`, for example x [1.7, 3.3], z [-12, -10.6], blow [0, 9], reach .8, while `__vlPlay.phase === 'all'` and the way door's state shows the parapet up. The wind then visibly sets him back into the court. If that is not wanted now, it can wait: nothing breaks.

**Second reader.** The code path holds. It is a small matter: he is not trapped, does not get past, and nothing is left set.

1. The solid: way-door.ts stand() adds railHold = solid.add(cx-.8, cx+.8, cz-1.05, cz+.45). With `at` [2.5,-10.95] that is x 1.7..3.3, z -12.0..-10.5. facade.addSolidBox stores only min/max x and z, no height. facade.solidsNear hands every such box to the leap (main.ts passes near:solidsNear).

2. The leap may start in the morning: leap-place.ts may() refuses only when o.free() fails (a pause, a card, a shot, a ride), or during the run phase 'scene', the film, an open line or the wheel. The morning's run phase is 'play'. Nothing refuses a leap near the arch.

3. Its height: kit/leap.ts height() samples 14x14 points. The whole box is inside LEAP_COURT (z from -12), so all points count. The only low top over it is the north rail strip z -12..-11.72, which covers 3 of 14 rows, about .21. No OA_BEDS entry lies over x 1.7..3.3 there. .21 is under .6, so height() is null and the box goes into `tall`.

4. free(): `for (const b of tall) if (inBox(b,x,z,G.body)) return false` never looks at `feet`. So z below -10.16 is refused at any height, though his feet rise 1.2 m (LEAP_FEEL.height) and the hedge's top is .54. along() then finds (x, nz) blocked and (nx, z) free, sets vz*=.2 each small step, and he comes down in front of the hedge. If Space is held he opens, hangs at the same plane and sinks. He lands on the paving at z about -10.16.

5. No guard elsewhere: LEAP_HOLDS holds only the 'dark', and only in phase 'words'. The rail pieces beside the arch are in LEAP_RAILS (top .975) and can be stood on. In HEAD the morning had no solid in the opening (`middle` is added only once the loss has come), so with his feet over about .955 he could cross the sill strip and the wind home took him.

Only how it feels needs a run: whether the stop in the air is noticed, given that the arch's jambs and leaves stand on both sides of him.

**Second reader's mend.** Leaving it for now is acceptable; keep the solid. Do NOT mend it by giving the hedge a low top in LEAP_RAILS: the solid is 1.5 m deep and the hedge is thin, so he would stand on air behind it, or be in the doorway when the loss shuts the door. That list is also permanent, so it would stay after the hedge has gone.

The first reader's hold is safe but does less than claimed. A hold also makes free() false in its area, and kit/leap.ts applies wind to him only in the state 'glide'. A plain hop would therefore still stop at the same plane; only the petals and streaks would show (blow() draws them whenever he is up and the wind there is over .5 m/s). A kept ask (glide) would really be blown back, and after about 1 s turned round. That turn is reported as 'edge' at this z, so no wrong line is said.

If it is wanted: in leap-place.ts, make `holds` return the present list plus { x:[1.7,3.3], z:[-12,-10.5], blow:[0,9], reach:.8 }, only while the way door's own rail solid is there. Expose that as a flag from way-door.ts (for example `railed: !!railHold` in `state`) and do not test __vlPlay.phase === 'all' alone, because regain() sets the phase back to 'all' later in the level, when the way must be open. For a plain hop to be visibly set back as well, the leap would need a small push back on touching a hold, which is a change to the kit and not worth it for this row.

## Traced and found sound

### Reader "lens"

All of this is from reading the code; nothing was run.

1. THE LOOK (tickLook in mira-welcome.ts)
- Start: stage 'chase', page not yet caught, `play.page.catching` set, no first-making shot on, and the page outside .86 of the picture. It is asked once per catch.
- End: page held and within 1.25 m of him; any pointer that has moved more than 8 px; a leap; `caught`; or `catching` gone.
- Longest hold: a catch runs on its own clock in play-page.ts. A bringer takes 1.3 + .45 + 1.6 + .7 = 4.05 s. A thing that catches where it stands takes about 2.25 s. A blocked bird, a catcher that is unmade or a player who walks off cannot lengthen it.
- When nothing catches the page and it falls into hands (`falls`), `catching` stays null, so no look starts.
- Pause stops it, because tick returns at dt <= 0.
- If the Warden comes in mid-catch, release() sets dead. api.lens is then null, because `held` needs her last line to be up.
- Walking is never taken away, but it goes wrong during the look (C2).
- Touch: the stick counts as a drag (C4). A drag on the open view is read rightly.

2. DIRECTION KEPT ONCE THE PAGE IS HELD
- The held flag is only `catcher.at`, read live. The kept direction (toPageDir) is zeroed on any tick when the shot is not 'chase'; the routine sets shot = null once the page is caught.
- Nothing carries over to Continue, the loss or later scenes. Continue enters through again(), with no catch under way.
- A drag gives the lens back at once in this shot, as in her others. The view then stays where the shot looked (viewFromShot).

3. FIRST VIEW
- It is set only on a fresh start (`!from`), so `title=0` has it and Continue and the later test starts do not.
- During a shot it waits, and its zoom and pitch are saved and put back unchanged.
- A shot that ends more than 3 m from where it began resets the zoom, which clears the first view.
- A player who only types keeps 6.6 m until he walks or turns, or until a shot leaves him looking more than .25 rad another way. That is the composed view and does not harm.
- A level turn or a walk of 5 m ends it properly. A tilt does not (C1).
- It does not come back after the loss or in later scenes.

4. IDLE ACTS
- `floor` is true from her line hanging to the wind, and from the catch to the page given. It is false in 'comes', the chase, 'near' and 'last', and after release().
- Every wait inside those stretches is bounded. If he walks off, she gives up after 10 s and floor goes false in stay().
- If the page is ignored, floor is false. Idle acts are then held only by the older pageLoose test, until the clock brings the page.
- After floor clears, the first idle act can come 6 s later (ZIP_IDLES.after), and the sit after 26 s standing.
- The idle morning's own reactions (idle-morning.ts) read other facts and are untouched by this line.

5. EVERY FRAME
- firstViewTick returns at once when there is no first view. The other two main.ts changes are a field test.
- The added line-of-sight test runs only in the chase shot, twice a second.
- I found no crash and no effect outside the morning.

### Reader "arch"

By code reading only. I looked at the builder's still sheet. Nothing was run.

1. PARAPET'S LIFE: sound in every way of entering.
- Built with the door, and shown when way-door.glb has loaded (stand()). Its solid is x 1.7..3.3, z -12.0..-10.5. He is .34 m half-wide, so he stops at z -10.16. Before, he stopped at the town's edge, z -11.66 (facade.ts walkable), so nothing he needs is lost and he cannot walk off.
- The loss: setupProblems builds `warden-door`. The next way-door tick sees it, sets met, removes the parapet's solid and draws it back over .9 s. `met` never clears, so it cannot return. The play's own door block (x 1.2..3.8, z -12.4..-10.8) goes up in the same call as the loss, so there is no open moment.
- He must go THROUGH the arch later, to the gap, the pool and the seal. The parapet's solid is gone by then in all of these:
  - Played through, and run=warden: the real loss runs.
  - Continue after the loss, and run=wall: putBack calls lose(). With the door solved, the old leaf turns past 1.2 rad and set(1) puts the parapet at 0 at once and releases the middle.
  - The court after the credits, in a played-through game: door, gap and `met` all persist.
- If the model loads after the loss, stand() sees `met` and adds no solid.
- run=gate only: the loss never happens, so after the credits the court has the morning's open arch with the parapet across it. There is no floor past z -12 in that start, so no way is blocked that was open before. It is a test start.
- The people's spots I could find in the data do not stand or walk inside the parapet's box. Mira's rail spot (5.0, -10.4) is clear of it.

2. MADE THINGS AND THE LEAP.
- Placement on the ground (spot, play-place.ts) and the ground animal ask `walkable`, so they keep off the parapet. What flies passes over it. A steered ride lands only where `walkable` says yes.
- The leap cannot get past it: the box is a wall at any height in kit/leap.ts (see A1). He also cannot come round behind it along the top of the north rail: he stops at x 3.64.

3. THE THINNING STONE.
- clearSight 'dither' is a per-pixel discard in the shader, worked out fresh each frame from the lens and his chest and head. No material is made transparent, so there is nothing to set back, nothing to sort wrongly and no state kept.
- It undoes itself when the lens moves. A lost graphics context recompiles it. It is the same on every tier (High uses sample coverage).
- It touches the stone, the leaves, the latch and charms, and the parapet. The light seam is left out.
- The shut door thins only where it is within 1.5 m of the lens or on the line to him. In a directed shot, anything within about 3 m of the lens goes, as piers and posts already do. A shot that frames the door from further off keeps it whole; the builder's shut-door still agrees.
- The parapet casts into the kept shadow map. The sun turns during the loss, which redraws the map, so I do not expect a left-over shadow.

4. first-words-creatures.ts: only a new `rail` entry inside WAY_DOOR, read only by way-door.ts and door-rail.ts. The swifts, the animal and every other creature are unchanged.

5. THE TWO TAG LINES (an import, and `away` = 99 for a word whose way is 'tag').
- Only `lantern` has that way, so every other made thing gets the same distance as before.
- The lantern's stroke still shows as it is made, rests after about 7 s, wakes when it is spoken to (made.wake) and shows as it leaves. What it loses is waking when he walks near, including after the loss. That is not worth a mend.

6. RULES.
- No src/kit file is touched by ST1's part of my side (kit changes in the tree are other tasks').
- Every changed code line in way-door.ts, creatures.ts and play-making.ts carries ST1's or ST4's mark. The only unmarked one is a stray blank line in way-door.ts after the seeHim line.
- door-rail.ts is in src/city and may name the game's things.
