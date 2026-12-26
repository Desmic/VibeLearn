# Readers over the landed lens owner and ride rows (502b437)

26 December 2026, written by the supervisor at 11:28. Three readers (Opus) went over commit `502b437` as landed, each from one angle: the story's shots and the owner (SHOTS), rides, the wall and the gap (RIDES), the camera on foot and at the edges of the game (FOOT). A second reader then tried to refute each finding from the landed code (workflow `read-lens-landing`, run `wf_37003f47-616`). 3 findings: 3 confirmed, 0 refuted, 0 cannot tell; SHOTS-1 and FOOT-1 are the same fault found twice. All by reading: nothing here was seen on the running game.

| id | severity | what a player meets | second reader |
|---|---|---|---|
| RIDES-1 | might notice | On a phone, a slightly slow press on the get-off sign does nothing, and nothing answers it. | confirmed |
| FOOT-1 | unlikely to notice | In the Warden's first picture a half-cut person can hang at the edge, or someone who should be in it is missing, if he was standing in a townsperson's close shot when the Warden came | confirmed |
| SHOTS-1 | unlikely to notice | In the Warden's first low picture a townsperson can stand cut by the picture's edge, because who is in the way is measured through the lens left over from before the cut. | confirmed |

## RIDES-1: On a phone, a slightly slow press on the get-off sign does nothing, and nothing answers it.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** During any ride where the get-off sign is up, on touch or mouse: he presses the sign itself and holds it for 350 ms or longer, or his finger slides 12 px or more before lifting.

**What the player meets.** He presses the sign that says it will take him down and the ride carries on, with no change to the sign. A press just beside the sign does get an answer (it lights the sign again). The game's own tap-to-walk accepts 600 ms and 14 px, so the same press works elsewhere. A quicker second tap brings him down, and a steered ride can still be landed, so he is not trapped. Found by reading only; not seen on a device.

**Proof (first reader).** All from 502b437. src/city/ride-place.ts:293: `if (u.type === 'pointerup' && performance.now() - t0 < 350 && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < 12) then();` (there is no else, so a longer press ends silently). src/city/ride-place.ts:295: `if (carried()) { onTap(e, () => { if (!writing()) touch(); }); return; }   // (task RD1, 26 Dec, HANDS-1) a drag that begins on the sign steers: only a short, still press takes him down`. Line 294 calls `nothing` only for a press off the sign: `if (R && !stick) onTap(e, nothing);`. For comparison, src/guide.ts:178: `if (!tapFrom || Math.hypot(e.clientX - tapFrom.x, e.clientY - tapFrom.y) > 14 || performance.now() - tapFrom.t > 600) return;`

**Where.** `src/city/ride-place.ts` line 293

**Smallest mend (first reader).** Give the sign the game's own tap limits and leave the thumb-stick corner (line 298) as it is. Line 293, start: `const onTap = (e: PointerEvent, then: () => unknown, ms = 350, px = 12) => {` and in its test: `if (u.type === 'pointerup' && performance.now() - t0 < ms && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < px) then();`. Line 295: `if (carried()) { onTap(e, () => { if (!writing()) touch(); }, 600, 14); return; }`. A drag that steers moves more than 14 px, so it still does not set him down.

**Second reader.** By reading 502b437; not seen on a device. While he is carried, a press within 46 px of a lit sign goes only to line 295 of src/city/ride-place.ts. That calls onTap (line 293), which acts only on a pointerup under 350 ms and under 12 px and has no else. nothing() is wired only to presses off the sign (line 294), so a press on the sign of 350 ms or more, or one that slides 12 px, ends with no effect and no answer. guide.ts:178 does accept 600 ms and 14 px for taps in the world. The severity is low: the sign stays lit, a quicker tap works, and E or landing the ride also gets him down. The 350 ms and 12 px came from the HANDS-1 mend in review-RD1-2.md, copied from the thumb-stick rule. What that mend protects is that a drag steers, and a longer limit on the open picture keeps it: under 14 px of drag is only a faint bank (flightDrag/60, per that review). The proposed mend has one slip. It says the thumb-stick corner stays as it is because line 298 is untouched, but line 295 returns first for stick presses too whenever he is carried. If the sign's 46 px circle overlaps the stick zone (left 46%, bottom 44%), a gentle stick push of under 14 px and under 600 ms would then set him down. The sign normally sits right of the middle, so overlap should be rare, but keeping the short limit there costs nothing.

**Mend after the second reading.** Line 293, start: `const onTap = (e: PointerEvent, then: () => unknown, ms = 350, px = 12) => {` and its test: `if (u.type === 'pointerup' && performance.now() - t0 < ms && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < px) then();`. Line 295: `if (carried()) { onTap(e, () => { if (!writing()) touch(); }, stick ? 350 : 600, stick ? 12 : 14); return; }`. Leave the calls on lines 294 and 298 as they are.

## FOOT-1: In the Warden's first picture a half-cut person can hang at the edge, or someone who should be in it is missing, if he was standing in a townsperson's close shot when the Warden came

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** He stands still within 2.4 m of a townsperson, so the close shot is in (about 46 degrees). The Warden's scene starts and he does not move for its first 1.4 s. Step 'stop' has shot null and leaves state.still at 0 (it is set only at 'hush', 8.6 s), so nothing tells the close shot to let go. At 1.4 s story.tick places 'low'. 'low' names no lens, so setLens(null) writes nothing and the camera still has the last drawn 46. clearFolk then reads that 46 to decide who stands at the picture's edge. The picture itself is drawn at 56, because settle(true) puts the game's own field back later in the same step. The same happens with any other lens still laid on at that moment. A smaller case comes from the late change to shotFov(null): at 'refuse' the picture 'mira' (no lens) follows 'wide' (60), so its people are looked for at 60 instead of 56. That is about .1 m at its 1.3 m reach, which nobody would see.

**What the player meets.** The clearing works on the edges of a narrower picture than the one shown. At 844x390 the real edge at 4.5 m is about 5.2 m to the side, and the reckoned one about 4.1 m. A person cut by the real edge 3 to 5 m from the lens may stay in as a cut face, which is the fault `edge: 5` was added to remove. A person well inside the picture may be taken out instead. It lasts the 3.8 s of 'low'. When 'low' returns at 12.2 s the people are looked for again at 56, so someone may appear or go between the two. Found by reading only. It needs somebody standing in that band.

**Proof (first reader).** 502b437 src/run/warden.ts:130: `cam = o.camera as T.PerspectiveCamera, wide = Math.tan(cam.fov * Math.PI / 360) * cam.aspect`; :131: `(S?.edge && f > 0 && f < S.edge && Math.abs(side - f * wide) < 1.1 ...)`; :135: `const placeShot = (id: string) => { place(id); clearFolk(id); };`; :138: `$.setLens(s.lens ?? null);`. src/first-run.ts:77: `else if (lensMine) { shotFov(cam, null, lensMine); lensMine = 0; }` (does nothing when lensMine is 0). src/kit/own-lens.ts, shotFov: with null it only does `asked.delete(cam);`, so the camera is not written. src/worlds/first-words-run-warden.ts: `low: { pos: [-.7, .62, 1.3] as V3, look: [.5, 7.0, 17.5] as V3, clear: 2.4, edge: 5 /* (task ST2) a cut face hung at its edge */ }`, `{ at: 0, id: 'stop', shot: null }`, `{ at: 1.4, id: 'come', shot: 'low' }`. src/court-scene.ts:259: the close shot lets go only on `busy || stillK > .05 || yieldT > 0`, and busy comes from story.shot, a drag, an open card or the title. The 46 at 'low' was there before this landing. The landing mended the drawn field but not this reader of it.

**Where.** `src/run/warden.ts` line 130

**Smallest mend (first reader).** In src/run/warden.ts add `import { ownFov } from '../kit/own-lens';`. In line 130 add `lens?: number;` to the shot type in the cast, and change `wide = Math.tan(cam.fov * Math.PI / 360) * cam.aspect` to `wide = Math.tan((S?.lens ?? ownFov(cam)) * Math.PI / 360) * cam.aspect`. This reckons with the field the picture will be drawn at, and covers 'mira' after 'wide' as well.

**Second reader.** I tried to break each link in 502b437 and could not.

1. The trigger is reachable. The Warden is called by letters typed or a thing growing (run/morning-clock.ts), and that can happen while he stands still by a court actor. In court-scene.ts:259 only a shot, a drag, a card, the title, stillK or yieldT makes the close shot let go. Step 'stop' has shot null, sets only state.hold, and calls no yieldLens. So the close shot can stay fully in for the whole 1.4 s.

2. The teleports do not rescue it. Step 'come' calls o.teleport, which runs cameraUpdate(1). But first-run.ts:367-369 runs doStep BEFORE it sets shotId, so story.shot is still null. settle(false) puts 56, then closeInBlend lays 46.09 on again, because court.k is unchanged until the next court tick.

3. placeShot('low') then calls setLens(null). That does nothing because lensMine is 0, so clearFolk (warden.ts:130) reads 46.09. The picture is drawn at 56, because settle(true) comes later in the same step. clearedFor === id stops any second look for the length of 'low'.

The effect is small. I worked it out for the court's standing places, with the lens at (-.7, 1.3):
- At 844x390 the same people are taken out at both fields (glass, woman, child and rider; rider only just, 1.09 against the 1.1 limit). The standing cast shows no difference there; only passing townspeople could.
- At 16:9 it does differ. The old man 'glass' (f 2.7, side 3.4) is .86 m from the real edge, so he should be taken out. Reckoned at 46 he is 1.37 m from it and stays. The rider is 1.01 against 1.58, also left in. Both stand just outside the real edge, inside the margin kept for someone who bends into the picture. So a sleeve or a leaning head at the edge is possible, not certain.

This is a leftover from before the landing, not something the landing caused. 'Unlikely to notice' is the right severity.

The mend is right. ownFov returns the owner's 56 (66 in portrait) and never the camera's value. Every shot with a `lens` gets that same number through setLens, so nothing changes for those, and 'mira' after 'wide' is mended too. warden.ts has no other `ownFov`. The added `lens?: number` matches the cast already used in place(). No designed feature is removed. Whether a cut figure really shows at 1920x1080 needs one look: stand in a close shot, type to call the Warden, and view the first 'low'.

## SHOTS-1: In the Warden's first low picture a townsperson can stand cut by the picture's edge, because who is in the way is measured through the lens left over from before the cut.

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** Zip stands still within about 2.4 m of a court person when the scene starts, so the court's close shot (about 46 degrees) is on or easing in during the first 1.4 s, which have no shot. Then step 'come' cuts to 'low', which names no lens. A ride's last fade can leave a wrong field at that moment in the same way. The same stale read happens on the cut from 'wide' (60) at 'drain' to 'mira' (no lens) at 'refuse', but there it only takes away someone already outside the picture, so nothing is seen.

**What the player meets.** The picture itself is drawn at the right 56 degrees. The list of people hidden for it is worked out for a narrower one. By the numbers, someone 4.5 to 5 m from the lens at 16:9 (from about 3.7 m at 844x390), standing right on the picture's side, is not taken out. A sliver of shoulder or face hangs at the edge for the 3.8 s of the shot, which is what `edge: 5` was added to stop. Someone a little further in may be missing instead. This is from reading and arithmetic; it has not been seen. The 'low' case is older than this landing. The landing only adds the harmless 'mira' case.

**Proof (first reader).** src/run/warden.ts:138 `$.setLens(s.lens ?? null);` runs in place(), then placeShot calls clearFolk(id) in the same step. clearFolk reads the camera: `cam = o.camera as T.PerspectiveCamera, wide = Math.tan(cam.fov * Math.PI / 360) * cam.aspect`, and hides by `(S?.edge && f > 0 && f < S.edge && Math.abs(side - f * wide) < 1.1)`. src/first-run.ts:77 writes nothing for a shot with no lens: `else if (lensMine) { shotFov(cam, null, lensMine); lensMine = 0; }`. src/kit/own-lens.ts shotFov(null) only does `asked.delete(cam);`. The camera gets 56 only at the next settle in cameraUpdate, after story.tick (main.ts:1423, then 1425). clearFolk is not run again for the same shot: `if (id === clearedFor) return;`. Data, src/worlds/first-words-run-warden.ts: `low: { pos: [-.7, .62, 1.3] as V3, look: [.5, 7.0, 17.5] as V3, clear: 2.4, edge: 5 ...}` has no lens, and `{ at: 0, id: 'stop', shot: null }` comes before it. The teleports in step 'come' do call cameraUpdate(1), but closeInBlend lays the close shot's field on again inside that call.

**Where.** `src/run/warden.ts` line 130

**Smallest mend (first reader).** In src/run/warden.ts add `import { ownFov } from '../kit/own-lens';`. In clearFolk add `lens?: number;` to the cast type of S, and replace `wide = Math.tan(cam.fov * Math.PI / 360) * cam.aspect` with `wide = Math.tan((S?.lens ?? ownFov(cam)) * Math.PI / 360) * cam.aspect`. The width then comes from the field the shot will be drawn at, whatever the camera holds at that moment.

**Second reader.** Read at 502b437; the chain holds, by reading and arithmetic only (not seen in a run).

CAUSE. During 'stop' (0 to 1.4 s) shotId is null, so story.shot is null. The court's `busy` is therefore false. `stillK` is still 0, because warden.ts:216 sets state.still = 1 only at 'hush'. Nothing yields the court's lens before the scene ends (warden.ts:267). The close shot can therefore stand, or ease in, through that 1.4 s if Zip is still within 2.4 m of a court actor. The clock that calls the Warden does not wait for a close shot either: `townLens` there only stops the idle count.

At 'come', doStep teleports Zip, which runs cameraUpdate(1). settle puts 56 on, then closeInBlend writes the narrow field again, because court.k has not ticked since. first-run.ts:369 then runs placeShot('low'). setLens(null) writes nothing: lensMine is 0, and shotFov(null) only deletes anyway. clearFolk reads cam.fov at about 46. The next settle draws the shot at 56, and `if (id === clearedFor) return` means the folk are never asked again for 'low'.

WHO IS MISSED. The reporter's example (someone 4.5 to 5 m off, just past the edge) is a thin case, but a real person fits better. 'glass' stands at (-3.9, 4.25). From the 'low' lens she is f = 2.71 m ahead and 3.41 m aside. At 16:9 and 56 degrees the picture's half width there is 2.56, so she is .85 outside it: under 1.1, and hidden. At 46.09 degrees the half width is 2.05, so she is 1.36 outside: over 1.1, and not hidden. She kneels and bends toward her flowers at (-3.35, 4.3), toward the picture. The code's own note on the 1.1 says '(task ST2) she bends into it', which appears to be this very case. Standing near her is also one way to get the close shot. It needs the lens under about 51 degrees at the cut, so the close shot more than about half in. At 844x390 she is hidden either way (.93 off at the narrow field).

LIMITS. It is a small fault at the picture's edge for 3.8 s. It is older than this landing: the old closeInBlend also had the narrow field on the camera at that moment. The 'mira' case after 'wide' (60) is harmless, as reported. I did not trace the ride-fade variant; the finding does not need it.

MEND. It works. S comes from the same shots table and the same `lens` that place() passes to setLens, so `S?.lens ?? ownFov(cam)` is exactly the field the shot is drawn at. Shots with a lens get the same number as now. ownFov is 56 in landscape and 66 in portrait, and is never read from the camera here. `cam` is still used for aspect. No designed feature is removed.

**Mend after the second reading.** The reported mend is right as it stands. In src/run/warden.ts add `import { ownFov } from '../kit/own-lens';`, add `lens?: number;` to the Record type of S in clearFolk, and use `wide = Math.tan((S?.lens ?? ownFov(cam)) * Math.PI / 360) * cam.aspect`. To check it, start the scene with Zip standing still by 'glass' (-3.9, 4.25) at 1920x1080 with the close shot fully in, and look at the side of the 'low' picture where she kneels.

## Read and found sound

All of this is by reading commit 502b437; nothing was run. I found one small fault. The owner itself holds for every story shot I followed.

THE FRAME ORDER (main.ts step 1423-1425, cameraUpdate 521)
- The order in a step is: court.tick (reads story.shot), story.tick (steps and cuts), dream.tick, hud, cameraUpdate, sky tick, draw.
- Inside cameraUpdate, handOver.back() runs first, then story.shot is evaluated as settle's argument, then settle. A lens set or let go inside the getter itself (commitNear, gateNow, the near shot running out) is therefore seen by that same settle.
- handOver.back() can put an old field on the camera, but settle overwrites it from its two numbers in the same call.
- A cut made in story.tick is drawn at its own field on its first frame. A release in story.tick or in the getter is drawn at 56, or eased from the drawn field where the hand-over glide runs.
- If a shot is let go after cameraUpdate, the frame finishes at the shot's place and field together, so there is no mixed frame. This is what the late change to shotFov(null) gives.
- commitNear calls teleport, which calls cameraUpdate again from inside. The inner call settles with near.on already true and the outer one repeats it, so the first frame is right.

A SCENE THAT IS ON BUT WHOSE SHOT HAS NO LENS
- settle(true) finds nothing asked for and puts 56. The earlier fault, where it guessed 46 from a close shot under 'low', 'him', 'faces', 'joke' and 'either', is gone.

THE WARDEN COMING AND LEAVING
- Every step with a shot passes place(), which always calls setLens(s.lens ?? null). 'old' (28) and 'leaves' (54) have entries in F.shots, so they do not inherit from 'loss'.
- After 'wide' (60) the 'mira' shot is drawn at 56. The per-frame placeShot('mira') does no harm.
- 'crown' is worked out from the shot's own lens number, not from the camera.
- At 'free' the shot id is null, setLens(null) is called, and the next settle gives 56.

NEAR AND QUIET SHOTS OF HIS FACE
- Every way out (time, a step, a key, the Gate, the wall ride) calls setLens(null) before a shot without a lens can follow. The wide picture of the open seal cannot inherit 30 or 32.
- faceShot is not called anywhere.
- When he speaks in the quiet shot, the 32 stays and the distance is worked out for it.

THE GATE, LAB, LAST PICTURE, CREDITS AND HOME
- gateNow tells its lens again at every read, so each cut corrects itself. The white covers the arrival.
- During the lab the owner keeps the Gate's lens, and the lab writes its own after cameraUpdate on every frame.
- When the lab ends, lastPicture sets endT = 0 and teleports. That runs cameraUpdate(1), which sets 40 before the draw. The missing restore in the lab's finish() therefore shows nothing.
- goHome sets every Gate clock to -1 before its teleport, so settle(false) gives 56 under the white. The later setLens(null) finds nothing left to clear.

MIRA'S SHOTS AND THE LEAN AT HIS RING
- They set no lens and are drawn at 56. A close shot easing in under them no longer leaks into them.

THE COURT'S MORNING
- The close shot is worked out from ownLens.own. While a story shot is on, cameraUpdateInner returns before the close shot is laid.

THE WALL RIDE AS IT MEETS THE STORY'S LENS
- comeFor clears the near shot and its lens. The ride tells its field each step. Mooring and leave clear exactly what was told. Mounting again starts from 56.

NOT FOLLOWED IN FULL
- The film's hand-over, a resize in the middle of a scene, and the ride rows of this commit were only read where they touch a story shot.

All by reading commit 502b437; nothing was run.

READ: own-lens.ts, lens-glide.ts and the lens-owner map (its findings, pairs and "what the owner must cover" parts, not every row). In main.ts: cameraUpdate, cameraUpdateInner (the shot branches and the end of the follow branch), closeInBlend, firstView, followZoom/startZoom, applyLens, the resize handler, the menu buttons, tick/step/simulate, the test hooks and boot. The frame, skip and finish parts of opening-film.ts, frame/finish of lab-scene.ts, last-look.ts, kit/close-in.ts, and the lens parts of ride-place, wall-ride, wall-way, first-run, gate, warden and play.ts. I also searched the landed src for every use of `.fov`.

CLOSE SHOT: it rests at 46.09 and cannot go lower. court.zoom = 1-.2k, so z = 1-(1-zoom)/k is .8 at every k, and it is taken from ownLens.own, never from the camera. settle runs in every cameraUpdate before anything is laid on, so nothing adds up. If one close shot begins while another ends, or a glide is in, the glide only blends from the last drawn field to the one beneath it. handOver.back's skip test no longer matters because settle follows it. After letting go, the field eases back over the 1 s glide and then stands at 56. It is not 56 on the very next frame, and that is by design. Recentre, restart and resize call cameraUpdate(1), which stops the glide and settles.

FOLLOW DISTANCE: followZoom uses the owner's 56, which is what the camera had before on foot with nothing laid on. It differs only where it used to be wrong: after the film (48), or when recentre was pressed in a close shot or a ride. Shots put back preShot.zoom, so there is no jump when one ends.

RESIZE AND TURNING THE DEVICE: applyLens changes only `own`. cameraUpdate(1) follows and puts back the shot's asked field during a story shot, or the new own value otherwise. A close shot is worked out again from the new own value, and a ride's lens is laid again on the next step. As before the landing, the follow distance is not reckoned again on a turn to portrait. The non-painted path keeps the value the camera was built with and is not the level.

FILM: gameFov is ownFov. finish() puts 56 on the camera, then the run starts its glide from the film's last key (48) and lays it at once with G.after(0). So the first picture after the film matches the film's last one and eases to 56 over `arrive`. The first view's `to` is worked out from 56. A tap skips to just before the hand-over and takes the same road. If the film has no hand-over yet, finish() uses gameFov, which starts at 56.

LATER STARTS AND CONTINUE: the owner is made at main.ts:401. applyLens, startZoom and cameraUpdate(1) run at 1560-1561, before the first drawn frame at 1592. Teleports go through cameraUpdate, which settles.

shotFov(cam, null) NO LONGER WRITING AT ONCE: every place I followed that lets a shot go does so in story.tick, in the shot getter (evaluated before settle's body), or from a key between steps. The next settle therefore comes before the next draw. goHome teleports before setLens(null), but by then the Gate's shot is already null, so settle(false) gives 56. After the lab, its layer is fully black while the field waits for the next step. The one reader that can catch a stale field is FOOT-1.

STILL WRITING camera.fov OUTSIDE THE OWNER, all reachable by a player and all wiped by the next settle: closeInBlend (main.ts:621), both lens glides (lens-glide.ts:41 and 74), the ride's lens (ride-place.ts:244), the film (opening-film.ts:140, 148, 229), the lab (lab-scene.ts:185), and settleFolk (main.ts:1194-1196), which borrows the camera and gives it back within one call. None of them reads a base back from the camera to keep. wall-ride's begin() reads the drawn field only as the start of its ease.

TEST HOOKS: simulate, pose, probeCamera and frame all go through cameraUpdate and write no field themselves. The last-look picture uses the camera override, which also settles. None can leave the owner and the camera apart in a player's game. I did not read kit/bench.ts or autoBenchmark line by line; the search shows no write to .fov in either.

Everything here is by reading commit 502b437; nothing was built or run. Read: the changed parts of city/ride-place.ts, city/play-rides.ts and city/wall-ride.ts, and what they lean on (kit/own-lens.ts, kit/lens-glide.ts, kit/mount-ride.ts, the camera and step parts of main.ts, run/wall-way.ts, run/waiting-mark.ts, run/morning-clock.ts, and parts of city/play.ts, city/play-loss.ts, run/resume.ts, first-run.ts, opening-film.ts, guide.ts, hands.ts and dream/dream.ts).

1. Can the ride's lens leave the view narrowed or widened for good? No. Every cameraUpdate first puts the field back to the game's own value, or the shot's, before anything is laid on. lens() only eases from that value and stores nothing. A removed ride, abort() and leave() all set lensK.want to 0.

2. Can the real-clock fade jump when play resumes? No. Each step is capped at .05 s, so a pause or a hidden tab cannot make it leap. It runs only when the play's own clock did not step. frameMaking() is called every frame from the mood hook (opening-film.ts:171), whatever the run's phase, so the fade also finishes during the Warden's scene while the play's clock is held.

3. The wall and the bare stone, line by line: begin() starts from the field on screen and eases. The hop to a stone asks for a field easing to the game's own. At the end the phase becomes 'moored' first, then the ask is dropped and fovNow is set to the own value. wallShot() is null while moored, so the same frame settles to the own field. mount() starts from the own field again. leave() (menu, ashore, moored) drops the ask, and settle(false) would forget it anyway.

4. Getting off over the gap: askDown sends him on to the far goal, over anything in the way, and arrive() follows. He cannot be set down in the gap. The menu's leave() refuses there, and E or hands off takes him across.

5. E as the loop sets him down: loop() is already false, open() needs him not to be riding, and the thing he has just left is refused for 1.5 s. A second E does not put him back on.

6. E at the edge when the waiting thing was undone in that instant: comeFor returns if the thing is gone, open() checks the same, and the wall's tick goes back to 'armed'.

7. window.__vlFirstAsk: when it is absent the test reads as 'not judging', so rides are offered.

8. Drag or press on the sign: a drag that begins on the sign steers and does not set him down. A tap on the sign does not also send him walking, because the guide's tap handler stands aside while he rides. The one fault is RIDES-1.

Looked at and left out: abort() (ride-place.ts:374) checks only that the ground is walkable, not that he can walk out of it, so in principle a ride cut short over the closed pocket behind the planters could leave him there. I found no way for a player to reach it: the morning clock (run/morning-clock.ts:126-127) holds the Warden back while he rides and until he has stood on the paving, and the loss comes inside that scene.

Not certain, not reported: with the widest mounts at 844x390, the sign's touch circle and the one on his chest that opens the say line seem to overlap by a few pixels. A tap exactly there would open the line instead of bringing him down.

One slip of mine: my first command wrote copies of eight landed files (ride-place.ts, play-rides.ts, wall-ride.ts, own-lens.ts, lens-glide.ts, main.ts, first-run.ts, play.ts) straight into the shared scratchpad (user folder)\AppData\Local\Temp\claude\s\216376768082\scratchpad, where other agents also keep files. I did not check first whether files with those names were there; if any were, they were overwritten. After that I used my own subfolder, rides-reader. Nothing in the repo was changed.

## 26 December 12:31: what was done (supervisor)

SHOTS-1 = FOOT-1 is mended by ST1 as proposed (`src/run/warden.ts`: the picture's width is reckoned from the shot's own lens or the game's own field, not from the camera at the cut) and lands with this note; seen at 1920x1080 only: "glass" is out of the Warden's low picture (the lens before the cut was another picture's 42 degrees, not a townsperson's close shot; no still of the old build). Mooring at a stone, which was by code only when the owner landed, was seen by ST1 at both sizes on both stones: the field is 56. RIDES-1 is with RD1.
