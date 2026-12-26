# Where else: the first sweep by kind (26 Dec 2026, written 16:52)

Desmic, 26 Dec about 16:00: "a pass to generalize the improvements across all lanes", then "it is a suggestion, you have to think deeply and apply it if it makes sense".

Eight readers (Opus 5.6), one per KIND of improvement made today at a single spot, each went through the whole first level by reading for every other place the same kind of fault can occur. Two second readers then tried to refute every row. **66 rows: 48 confirmed, none refuted, 18 that cannot be told by reading.** All of it is BY READING: nothing was run. A row is a proposal until a builder has seen it in the running game.

Ids here carry the prefix G- (G-WORDS-1 is not the ledger row WORDS-1). "rank" is the second readers' order of how soon and how plainly a first-time player meets it (each ranked its own half, so two rows can share a rank).

## What the supervisor decided

- **Given to builders now, each to be seen running before it lands:** the rows a player meets in the first minutes or that can stall the level (ranks 1 to about 10), and the five small shared rules below.
- **Kept as a list, not started:** ranks beyond that, to be taken by each builder when it next works in that file.
- **Not done (over-engineering before a first playable level):** the second readers' list at the end.
- **The COST rows:** none can be told by reading. One timing first, with the game alone on the RTX on a quiet machine (after Desmic's restart): one tap on the ground, one word at the shell's seam, one ride start.

## Shared rules worth doing now (smallest first; the second readers' words)

Smallest first. All of this comes from reading the code; nothing was run.

1. The look during a held picture (LENS-2, 9, and 1). keeps: true on the two shot literals, one 'the play holds the picture' flag for the overlays main.ts cannot see (stones, loose letters), and the gap edge ends on a drag. The rule: a held picture either ends on a drag or gives his view back unturned.

2. Let go, then move (WAYBACK-1, 2). rides.letGo() already exists. Call it from the menu's way back and before the Warden's teleport. Pass one `aloft` fact (leap, climb, standing on a made thing) to the morning clock.

3. Every hold has his own feet as a way out (WAYBACK-3). One line in 'waits'. Do it early although it is met late, because it can stall the level. WAYBACK-4's one-liner can go with it.

4. A word that ends in nothing gets a small answer (ANSWER-2, 3, 8, 9, and the near half of 4). One helper in the talk path: the thing stirs and he looks at it, or he looks round if there is none, with no 90 s hush. The guard's lines, grave words and sorrow stay silent by design. ANSWER-7's head shake is the same idea in one line of inward-place.ts, not a call to the helper.

Not covered by a shared rule but worth doing now: ANSWER-1 ('ride a dragon'), ANSWER-5 (little words fall as letters), LENS-3 (follow yaw behind him as he gets off) and LENS-6 (one number).

Should wait:
- The common picture chooser.
- The general 'wish to speak' buffer.
- The firstHit rewrite in the kit.
- The shared scene lists.

Before any COST work, time one tap on the ground, one word at the shell's seam and one ride start, with the game alone on the RTX.

All of this is from reading; nothing was run. Smallest first.

1. Never measure a live made thing: use sizeAt(m, 1), or one whole(m) (scale 1 and visible) before thingShape. Covers GIVEWAY-4 and 5 and completes the bridge patch, which still misses the hidden case.
2. A drawn top is named once and read by the leap. Data only: bed soil +.065, OA_RAIL's bar 1.135, the seat and planter. Covers CONTACT-4 and 7, OLDNUMBERS-1, 6 and 8.
3. zipChest() from ZIP_FORM.chest everywhere in one landing, including hands.ts 239 and leap-place's press guard. Covers WORDS-1, OLDNUMBERS-3, 4 and 5. It is not the smallest, but it is the first a player meets, so land it first.
4. keepWhole(camera, at, hw, hh): move hand-signs' whole() to the kit and use it in jump and glide now; the seatless ride place and the waiting mark can take it when touched. Covers WORDS-4, and 5 and 9 if they prove real.
5. open(x, z) = walkable inside thing-world for followers and gusts, plus the back-off from the walker. Covers GIVEWAY-1 and 2.

Should wait: a ranked list of everything drawn in the picture (the re-check in hand-signs and one line in dimWords do most of it); one roomAt for all callers; a ground-spot kit with reach and takesShadow (short local mends cover CONTACT-1, 2 and 6); an overHead(person) helper; a tool that prints drawn tops against the leap table.

## Rows by owner

### ZP1

**G-WORDS-1** · confirmed · rank 1 · sure · would notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: Everywhere he can speak: the finger's mark on his chest, the tap that opens and sends his line (src/hand-signs.ts line 47 and src/dream/dream.ts line 82 (also src/city/pieces-place.ts line 47))
- Line: `const chest = () => at.copy(o.zip()).setY(o.zip().y + .85);`
- The player: On a phone, reads the tap mark on him, or taps the light on his chest to speak or send, most of all when the lens is close.
- Sees: The mark stands on his belly and hips, 0.37 m under his real chest. The body in use (public/characters/zip-v5.json) has its chest at 1.223 m and its head top at 1.58; .85 fits a shorter, older body. The tap counts only within 38 px of the .85 point, so in a close shot a tap on the lit chest itself does nothing.
- First reader's mend: One function for the figure as drawn, zipChest() and zipFaceBox(), read from ZIP_FORM.chest/head/headTop, which src/city/pieces-place.ts line 87 already does for the held word. Use it in hand-signs, dream, pieces-place, mira-welcome (1.35), waiting ring (1.1) and hud-world zipFace. Mark and tap must change together. The side offsets that start from chest() (-.35, -.2, +.95) need re-tuning with it.
- Second reader: The hand mark, the tap target and the tap test use .85 m for his chest (main.ts 1033, dream.ts 82/143, hand-signs.ts 47). The v5 body's own data says 1.2232, so the mark sits at his hips. Every player meets it in the first minute, on phones most plainly. **Better mend:** One zipChest() reading ZIP_FORM.chest, used in hand-signs 47, dream 82, main 1033, hands.ts 239 (which takes .85 off again) and pieces-place 47, all in one landing. Re-tune the offsets measured from chest() (-.35, -.2, and glide +.95 to about +.58). Also use it in leap-place.ts 80: that guard covers presses on him only at +.75 and +.3 within 52 px, so in a close shot a press on the corrected chest could be taken as a leap. The Mira, ring and head numbers can wait.

**G-OLDNUMBERS-3** · confirmed · rank 1 · sure · would notice · kind: Numbers in the data that outlived their model

- Where: Everywhere on touch: the finger mark that teaches tapping his chest to say or send (src/hand-signs.ts (lines 47, 73))
- Line: `const chest = () => at.copy(o.zip()).setY(o.zip().y + .85);`
- The player: Plays on a phone and is shown for the first time where to touch Zip to speak or send.
- Sees: The finger mark points below his hips. On the v5 body the hips are at .93 m and the chest at 1.22 m; .85 was the older, smaller body's chest.
- First reader's mend: Read ZIP_FORM.chest through one shared zipChest(), in the same change as OLDNUMBERS-4 and 5 so the mark and the place that answers stay together.
- Second reader: Same fault as WORDS-1: .85 against ZIP_FORM.chest 1.2232. **Better mend:** Land once with WORDS-1.

**G-OLDNUMBERS-4** · confirmed · rank 1 · likely · would notice · kind: Numbers in the data that outlived their model

- Where: Everywhere he speaks: the tap on his chest, and the thread of light from chest to line (src/dream/dream.ts (lines 82, 143); src/main.ts line 1033 passed to src/hands.ts (lines 184, 239))
- Line: `const chest = () => o.zip().clone().setY(o.zip().y + .85);`
- The player: Opens his line, or taps the chest he sees to open or send it, when the lens is close or on a large touch screen.
- Sees: The thread and the seeds of light come from his hips. The tap is accepted within 38 px of the hips: at the ordinary phone distance the real chest is about 27 px away and still works, but once he fills over half the picture it is about 54 px away and the tap does nothing. The offset is sure; the missed tap is estimated.
- First reader's mend: The same zipChest(). hands.ts takes .85 off again on line 239, so change both sides together.
- Second reader: Same fault as WORDS-1. The offset is certain; whether a tap on the drawn chest misses depends on how close the lens is (38 px radius). **Better mend:** Land once with WORDS-1, with hands.ts 239 in the same change.

**G-WORDS-2** · confirmed · rank 2 · likely · would notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: Any moment a walk, look, jump or say sign is up while someone speaks: first minute and court most of all (src/hud-world.ts ground(), about lines 330-369)
- Line: `const say = sayGround.box; if (say) pad(say, 4, .25);`
- The player: Stands or walks with a sign beside Zip while Mira's, the child's, a townsperson's or his own line begins.
- Sees: The line can be painted over the keys or the mouse mark. Speech keeps off heads, his line, offered words, things made and Mira's writing, but no hand mark or ride ring is in that list. The sign looks for speech only when it appears, and its half-second re-check covers walk and look against his open line only.
- First reader's mend: handMark, touchMark and handTouchMark publish their drawn box each frame in the shared ground. hud-world ground(), sayGround.crowd and pickSide read it. This also covers WORDS-3 to WORDS-5 for overlap with speech.
- Second reader: hud-world ground() weighs his line, made things, offered words and her writing, but no hand mark. The sign looks for speech only when it appears; its half-second re-check tests only sayGround.box. A line that comes later can lie on it. **Better mend:** In hand-signs.ts, at the half-second re-check (about line 127), test the sign's box against the speech boxes sayGround.rects() already gives, for all beside-signs, and run pickSide again. The sign steps aside, not the speech. No shared registry.

**G-WORDS-4** · confirmed · rank 7 · likely · would notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: Court rails and the stepping stone (Space for a jump), and on top of something he made (hold Space to glide) (src/hand-signs.ts line 69)
- Line: `if (id === 'jump') return { at: at.copy(spot), px: k }; if (id === 'glide') { const c = chest(); return { at: c.setY(c.y + .95 + k * .9 * s(c)), px: k }; }`
- The player: Walks to within 2.3 m of a rail, or stands high on a thing, with the lens close or tilted down.
- Sees: Walk, look and say are kept whole in the picture; these two are not, so the sign can be cut by the top or a side. The rail's sign is 2.15 m up at the point nearest him. With the lens low behind him it can stand on his head (his head top is 1.58 m); from a high lens it falls lower over him.
- First reader's mend: Return whole(cam, k * 1.3, k * .9) for both, as the other signs do. Then move the jump sign along the rail when its box meets his face box.
- Second reader: In hand-signs the jump and glide places return without whole(), so a sign can be cut by the picture's edge. The other half of the row, that it lies on his head, needs a look. **Better mend:** Wrap both returns in whole(). Two small edits.

**G-WORDS-8** · confirmed · rank 12 · likely · might notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: Court, near a thing with its word glowing on it, with his line open (src/hud-world.ts dimWords() about line 426 and sayGround.crowd line 410)
- Line: `const L = air.drawn.filter(...).map(d => d.paint); if (sayGround.box) L.push(sayGround.box);`
- The player: Opens his line beside the bud, ribbon, seed or another thing whose word is glowing.
- Sees: Offered words can lie on the glowing word, sometimes the same word twice. A glowing word goes out under speech and under his own line, but not under the offered words, and the offered words are not told where the glowing ones are.
- First reader's mend: Add the offered words' rects to the list in dimWords(), so the glowing word steps back. It is one line and does not touch the layout being worked on in play-guesses.ts.
- Second reader: dimWords() does not include the offered fan words in the list it checks, so the words behind them stay bright. **Better mend:** One line: add fanWords().map(f => f.r) to L.

**G-OLDNUMBERS-5** · confirmed · rank 18 · sure · might notice · kind: Numbers in the data that outlived their model

- Where: The arranging wheel round him, and the lights he gathers (src/city/pieces-place.ts (lines 47, 87, 295))
- Line: `the same y + .85 chest on line 47, while heart() on line 87 uses ZIP_FORM.chest and line 295 adds +.22 with the note that it lay on his hips`
- The player: Gathers words, or holds on his chest to open the wheel.
- Sees: The hoop centres on his hips, gathered lights fly there, and the hold is accepted there, while other marks in the same scene use his real chest.
- First reader's mend: Use heart() or zipChest() throughout the file and remove the +.22 patch.
- Second reader: pieces-place.ts builds on the old .85 chest and then adds .22 because 'it lay on his hips'. **Better mend:** Land with zipChest() and drop the +.22.

### ST1

**G-OLDNUMBERS-2** · confirmed · rank 3 · likely · would notice · kind: Numbers in the data that outlived their model

- Where: The court's bench, the first minute: the one who starts the morning seated (benchB, at -4.0, 8.12) (src/court-scene.ts (lines 139, 140, 146); body in src/people/town-people.ts line 98; hips in public/characters/gardener.json)
- Line: `if (!s.stand) s.stand = .74 * (a.d.scale ?? 1) * 1.08;`
- The player: Walks through the court in the morning past the bench.
- Sees: The seated person floats about 15 to 20 cm above the bench. The standing hip height is measured only for somebody who starts standing. benchB starts seated, so gets the old body's .80 m; the gardener body at size 1.05 has 1.085 m. Once set it is never measured again, even after they stand up. Worked out from the numbers, not seen running.
- First reader's mend: Take the standing hips from the body itself for everybody: hipsY (already read at rest, before any clip) times the root's and rig's scale. Drop the .74 fallback.
- Second reader: court-scene.ts 139-140: hips are measured only while standing. benchB starts seated, so he gets .74 x 1.08 = about .80, while the body's hips are 1.034 x 1.05 = about 1.085. By the numbers he sits about .15 to .2 m too high. COURT_SIT.clear (.09) may have been tuned by eye against this, so it needs one look. **Better mend:** Measure the hips' world height over the root once when the sitters are built (line 108, where hipsY is already read at rest) and drop the .74 fallback. Then look at both sitters and retune clear if needed.

**G-WAYBACK-2** · confirmed · rank 3 · sure · would notice · kind: He can always get down, get back and go on

- Where: The morning in the court: the Warden comes while the player is up on the high stone, a rail, a bed or a made thing, or in the air (src/run/morning.ts)
- Line: `wheel: !!(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy, riding: p.riding, still: speed < .4, shot: p.makingShot`
- The player: Climbs or leaps up on something while Mira's last line hangs, and types his next word from up there.
- Sees: The scene takes him at once, up there, and he is cut down to the stage. The rule against this is already written: morning-clock.ts remembers the call and waits until he stands on the paving (`owed`, held 'aloft'). But `aloft` is never passed in this tick call, and an untold fact counts as "he is on the paving", so only `riding` holds the Warden off. The worst case is hanging on a made wall. The scene's o.teleport does not clear the held seat (ridePos), so he can stay pinned to the wall while the Warden and Mira play to an empty stage. That last part needs a look at the running game; the missing fact is plain in the code.
- First reader's mend: Pass `aloft` in clockOf.tick: welcome.aloft (Mira's own test, mira-welcome.ts `get aloft()`) or rides.foot.state !== 'foot' or rides.foot.standing. Mira's test alone misses a climb, because it reads only the leap's pose. As a second lock, make the same "let go of everything" call as WAYBACK-1 at the scene's step 'come', before its teleport.
- Second reader: morning-clock.ts takes `aloft` and waits for his feet ('held aloft'), but nothing in src/run passes it, so only riding holds the Warden off. mira-welcome's `aloft` reads the leap's pose alone and misses a climb or standing on a made thing. That he stays pinned to a wall through the scene follows from the code but needs the game. The Warden's coming is the level's largest scene, hence the rank. **Better mend:** aloft: !!welcome?.aloft || foot.state !== 'foot' || foot.standing in the tick call, and rides.letGo() before the teleport in step 'come'.

**G-OLDNUMBERS-1** · confirmed · rank 8 · sure · would notice · kind: Numbers in the data that outlived their model

- Where: The court, east side: the wooden rail from z -3.5 to 6.4 (src/worlds/first-words-leap.ts (line 29); drawn from OA_RAIL in src/worlds/first-words-city.ts line 685, built in src/city/court-paint.ts buildRail)
- Line: `{ x: [8.72, 9], z: [-3.5, 10], top: .975 }`
- The player: Leaps up onto the east rail, where the leap mark invites him (LEAP_SPOTS rails, x 8.86, z -1 to 9).
- Sees: Zip stands about .16 m too low, on the old stone wall's top (.965), with the wooden bar (top about 1.135) through his ankles. Same fault as the rail already mended, on the next stretch.
- First reader's mend: Split the row. For z -3.5 to 6.4 build the top from the drawn rail (OA_RAIL.floor + OA_RAIL.top + half its bar, about 1.135) with its own bar line at x 8.95, since LEAP_BAR only eases him for the 1.285 rail. Keep about .965 for z 6.4 to 10, where only the wall stands.
- Second reader: Same fault as CONTACT-7. **Better mend:** Land once with CONTACT-7.

**G-CONTACT-7** · confirmed · rank 8 · sure · might notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: The court's east side, south half: the warm wooden rail toward the water (z -3.5 to 6.4) (src/worlds/first-words-leap.ts)
- Line: `{ x: [8.72, 9], z: [-3.5, 10], top: .975 },`
- The player: Leaps up on the rail where people lean and look at the wall of water, or walks on to it along the mended kit rail from the north.
- Sees: A wooden bar is drawn there at x 8.95 with its top at 1.135 (OA_RAIL: floor .13 + top .95 + rail .055), over the old cream parapet (.965). He stands at .975 on the parapet, so where he is over the bar it goes through his feet and shins, .16 m deep. It is the remaining half of today's rail fault.
- First reader's mend: Split the row: z -3.5 to 6.4 top 1.135, z 6.4 to 10 top .965. Let LEAP_BAR hold a line for each drawn bar (this one x 8.95), so the same easing on to the bar applies. The step from 1.285 to 1.135 is under LEAP_FEEL.step (.24), so he walks it.
- Second reader: first-words-leap.ts 29 gives the east rail .975 for z -3.5 to 10. OA_RAIL's drawn bar at x 8.95, z -3.5 to 6.4 has its top at 1.135, so his feet stand .16 m inside it. LEAP_SPOTS (x 8.86, z -1 to 9) invites him there. **Better mend:** Split the row at z 6.4 (1.135 before it, .965 after). Let the easing in leap-place.ts 122, which knows only LEAP_BAR.top 1.285, also know the bar at x 8.95.

**G-LENS-4** · confirmed · rank 10 · likely · would notice · kind: Every picture the game takes keeps its subject clear

- Where: Mira's welcome, when they stand near the market stall (src/city/mira-welcome.ts)
- Line: `walls ??= cameraSolids.map(c => ({ o: (c as T.Mesh).isMesh ? c as T.Mesh : null, b: new T.Box3().setFromObject(c) })).filter(w => !w.b.isEmpty());`
- The player: Meets Mira or lets her talk with the stall (at -3.55, -3.85) beside or behind them.
- Sees: The stall's awning or post fills the picture or covers her. Her lens tests the camera's solids, and the stall is not among them; first-ask.ts says so and adds it by hand for the child's verdict. Also, `takeIt` takes the least bad way even when all eight are shut.
- First reader's mend: General mend C: one shared list of what stands (cameraSolids plus the stalls), moved out of first-ask.ts `gather()` and used by both. If the best way still has her hidden, do not lean in and leave the player's view.
- Second reader: mira-welcome.ts tests cameraSolids, bodies and folk. first-ask.ts gather() adds the stalls by hand and says in its comment that the game's own lens goes through them, so Mira's lens cannot know of them. takeIt always takes the least bad way. It only shows when the two stand by the stall. **Better mend:** Export the few lines in first-ask.ts gather() that make the stall boxes and add them to Mira's `walls`. Leave out the 'no picture at all' rule until a look shows it is needed.

**G-CONTACT-6** · confirmed · rank 13 · likely · might notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: On a rail's bar, and on letters lying about the court (src/city/leap-place.ts)
- Line: `o.contact.position.set(p.x, u + .003, p.z); o.contact.scale.setScalar(Math.max(.45, 1 - (leap.pose.y - u) * .28));`
- The player: Stands on the north or east rail, passes over it in a leap, or steps up on a letter.
- Sees: A soft dark disc .82 m across lies on a bar .1 m wide, so most of it hangs in the open air at rail height, beside his feet. The same happens on a letter (.56 m wide, .24 m once it has settled). On a letter the disc is also set exactly at the letter's top (main.ts lift: contactY0 + groundLift = that top), so the two planes can flicker. Faint on High in the sun, plain on Medium and Low.
- First reader's mend: The surface that answers 'under' also says how far it reaches (rail bar .05, letter its half, bed or ground wide), and the disc is never wider than about twice that. Always set it .003 over the top, in lift too.
- Second reader: leap-place.ts 112 draws the disc at scale 1, about .82 m across, on a bar .1 m wide, so most of it hangs in the air. main.ts lift also puts the disc exactly at the top's height, where the two surfaces can flicker. **Better mend:** In leap-place shadow(), cap the scale at about .3 when the ground is a rail or letter top. Add .003 in main's lift. No 'reach' value passed between files.

**G-LENS-6** · confirmed · rank 14 · likely · might notice · kind: Every picture the game takes keeps its subject clear

- Where: The Warden comes: the low picture looking up past him (src/run/warden.ts)
- Line: `d = Math.max(3, z.z - p[2])`
- The player: Is standing in the north part of the court's middle (z about 2.6 to 4.3) when the scene begins. The staging box leaves him there.
- Sees: The low lens is fixed at z 1.3, so he is 1.3 to 3 m from it: very large, and possibly across the Warden. The sideways step meant to prevent that assumes he is at least 3 m away, so it moves the lens by the wrong amount.
- First reader's mend: Start the staging box's near edge at about z 4.4, so the assumption is true. It is one number in worlds/first-words-run-warden.ts (`box`). Watch the staging once, since he would be set to his mark a little more often.
- Second reader: The numbers agree: the low lens is at z 1.3 (`low.pos`), the staging box begins at z 2.6, and warden.ts uses d = Math.max(3, z.z - p[2]). Between z 2.6 and 4.3 the true distance is 1.3 to 3 m, so the sidestep is worked out for the wrong distance. How large he looks needs a look. **Better mend:** One number, as proposed: box near edge from 2.6 to about 4.4. Watch the staging once.

**G-OLDNUMBERS-6** · confirmed · rank 15 · likely · would notice · kind: Numbers in the data that outlived their model

- Where: The court's long planter seat, west side (x about -9 to -3.9, z 4.2 to 6.1) (src/facade.ts (lines 391-394); drawn seat in src/worlds/first-words-court-bed.ts (COURT_SEAT_STONE); src/kit/leap.ts height())
- Line: `box(-6.45,.69,5.67,4.85,.16,.68,porcelain,true,.055);`
- The player: Runs at the waist-high seat and leaps to get up on it.
- Sees: He stops in the air against nothing. The solids are still the old planter's and seat's, no low top covers them, and the leap treats a solid with no low top as a wall to the sky. The new stone lip also reaches about .1 to .15 m past the old solid, so on foot his toes go into it. Read from code, not traced on every path.
- First reader's mend: Give the solids and two low tops (seat about .85, planter about 1.2) from COURT_SEAT_STONE, the outline that draws it.
- Second reader: facade.ts 391-394 still pushes solid boxes for the old bench (x -8.9 to -4, z 4.17 to about 6). kit/leap.ts height() returns null unless low tops cover over .6 of a box, and null counts as a wall however high he is. No LEAP_RAILS or OA_BEDS row covers this area, so he cannot leap onto the seat or the planter. **Better mend:** Data only: two low tops, about .82 for the drawn seat (COURT_SEAT_STONE, z about 5.3 to 6.1) and the planter's top of about 1.17 to 1.21 behind it. Check the bush still looks right with him on it; if not, give only the seat a top.

**G-GIVEWAY-8** · confirmed · rank 16 · likely · might notice · kind: Things he made and people give way

- Where: The court: townspeople who go up to what he made (child, baker, friend, rider) (experiments/bellweather-arcade/src/city/town-life.ts)
- Line: `const far = v.length(), go = step > 0 ? Math.min(step, far - .9) : step;`
- The player: Makes a house, a bridge or a long table near somebody, or stands between them and the thing.
- Sees: They stop .9 m from its middle whatever its size, so with a wide thing already near them they end up inside its wall. The step is a straight line that asks nothing about Zip, others or beds. The steps are short (1 to 2 m), so it shows only with things over about a metre in radius that are close to them.
- First reader's mend: Let TownThing carry its radius and stop at radius + .5. If the shared room rule says the end of the step is shut, take a shorter step or none: they still act from where they stand.
- Second reader: The walker stops at far - .9 whatever the thing's size. setOff and its step are a straight line to that point with no check of what stands between, so they end inside a large thing. **Better mend:** Carry the thing's radius and stop at radius + .5. Leave routes round things for later.

**G-OLDNUMBERS-8** · confirmed · rank 17 · sure · might notice · kind: Numbers in the data that outlived their model

- Where: The court's flower beds, when he leaps up on them (src/city/leap-place.ts (line 40); drawn in src/city/court-place.ts (about lines 276-287); same box in src/city/play.ts line 182)
- Line: `top: LEAP_FLOOR + b.h`
- The player: Leaps onto a bed and stands there.
- Sees: His feet are about 6 cm down in the soil: the stone's bevel and the soil plane are drawn at h + .065. Flowers hide part of it.
- First reader's mend: One exported bed top (floor + h + .065), used by the drawing, the leap and play.ts.
- Second reader: Same fault as CONTACT-4. play.ts 182 uses the beds only as boxes in front of the lens and needs no change. **Better mend:** Land once with CONTACT-4.

**G-CONTACT-4** · confirmed · rank 17 · sure · might notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: The court's eight flower beds, the tree and stall dais included (src/city/leap-place.ts)
- Line: `z: [b.z[0], b.z[1]] as [number, number], top: LEAP_FLOOR + b.h }))],`
- The player: Hops up on to the low dais under the great tree (.3 m) or on to a bed (.5 m), and stands or walks there.
- Sees: The bed is drawn with a .06 bevel on top and its soil at .13 + h + .065 (court-place.ts: 'sg.translate(cx, .13 + h + .065, cz)'). He stands 6.5 cm down in the soil, and the soft disc, set .003 over the data's top, is hidden under the soil. It is the court rail's fault again: the data has the collider's height, not the drawn one.
- First reader's mend: top: LEAP_FLOOR + b.h + .065, with that .065 as one named number next to OA_BEDS, read by both court-place.ts (the soil) and leap-place.ts.
- Second reader: The leap's bed top is LEAP_FLOOR + h; court-place 276-283 draws the soil .065 higher, so his feet go 6.5 cm into it. Flowers hide part of it. **Better mend:** One line in leap-place.ts 40: + .065, as a named number beside OA_BEDS that court-place reads too.

**G-OLDNUMBERS-9** · confirmed · rank 25 · likely · might notice · kind: Numbers in the data that outlived their model

- Where: Lines spoken by townspeople through the play's own anchor, including on the way out (src/city/play.ts (line 743) and src/city/play-problems.ts (line 157); called from src/city/way-out.ts (lines 199, 254))
- Line: `o.guide.anchor(who, () => p.clone().setY(p.y < g() + .5 ? g() + 1.9 : p.y))`
- The player: Is spoken to by whoever stands nearest, which can be the child (1.15 m).
- Sees: The line hangs about .75 m over the child's head and seems to belong to somebody taller. For the tallest (1.85 m) it nearly touches the hair.
- First reader's mend: One overHead(person) from the body's headTop plus .2, as src/town-life.ts line 221 already does.
- Second reader: The person anchor is a fixed ground + 1.9 (play.ts 743) for bodies of different heights. Speech is also placed by face boxes, so the visible harm may be small. **Better mend:** Use that person's headTop + .2 when this line is next touched.

**G-OLDNUMBERS-7** · cannot tell by reading · sure · might notice · kind: Numbers in the data that outlived their model

- Where: The arch in the morning: the flowering branch grown across the opening (src/worlds/first-words-creatures.ts (lines 23-26); src/city/door-rail.ts)
- Line: `rail: { half: .8, past: .16, z: .2, top: .54, thick: .034,`
- The player: Walks to the arch in the morning and is stopped by the branch.
- Sees: A knee-high branch stops him dead. The data says it is low enough to lean on because he is 1.05 m tall; he is now 1.60 m with knees at .50.
- First reader's mend: Give top as a share of ZIP_FORM.height (about .51, so about .82 m). door-rail.ts, way-door.ts and the leap already read this one value. Look at it once: it hides more of the way beyond.
- Second reader: The 1.05 m reason in the data is out of date, but the parapet was grown low as a place to look out from. Raising it hides that view. This is a matter of taste and a look, not a plain defect.

### RD1

**G-ANSWER-1** · confirmed · rank 2 · sure · would notice · kind: A word he says always does something he can see

- Where: The court, before the loss: 'ride' and the thing said in one line (src/city/said.ts (the 'make' answer) and src/city/talk.ts (case make))
- Line: `return { do: 'make', things, lastOn, moved, /* (task SY1, B1-03) */ instead, name: null, sky: P.sky, …   and, in play-making.ts: if (a && a !== 'ride' && lastMade && !lastMade.gone) act(a);`
- The player: Says 'ride a dragon' or 'I want to ride a dragon' with no dragon standing.
- Sees: A dragon is made and hangs there. The 'ride' half of the line is dropped; he never gets on.
- First reader's mend: Let the 'make' answer carry then: 'ride' when the line's verb is ride, and once the thing has landed call o.act('ride') after its arrival, the same wait that 'ride' said too early already uses (482b677).
- Second reader: In readSaid 'ride' goes to acts and 'dragon' to rest, so the line becomes 'make' with no act. The later act in play-making.ts runs only when talk.hear returned false, and it excludes 'ride' besides. Softened by the get-on mark that appears beside a rideable thing about 1.6 s later. 'Ride a dragon' is one of the most natural lines in the game. **Better mend:** Carry then: 'ride' on the 'make' answer and hand it to the wait that an early 'ride' already uses (482b677).

**G-LENS-3** · confirmed · rank 6 · likely · would notice · kind: Every picture the game takes keeps its subject clear

- Where: Getting off any ride in the court (boat, dragon, bird) (src/city/ride-place.ts)
- Line: `const e = ease(lensK.k); cam.position.lerp(L0.pos, e); cam.quaternion.slerp(L0.q, e);`
- The player: Gets on facing one way, steers round, and gets off facing roughly the other way.
- Sees: For 1.15 s the lens goes in a straight line from behind the ride to the follow camera at the yaw he had before he got on. When the two face opposite ways, that line passes over or through him, so he balloons or vanishes and the view flips. This is the fault already mended for the start home on the water. Nothing puts the follow yaw behind him: `lastYaw` is set and exposed as `yaw`, but I found no reader.
- First reader's mend: General mend B: between two lenses always go round the subject. Either set the follow yaw behind the ride's heading as he gets off, or pass the last ride picture to kit/lens-glide.ts `start(...)`, which already arcs round. The first is smaller.
- Second reader: ride-place.ts lens() eases out by a straight lerp from the last ride picture. main.ts's ride(null, yaw) sets only Zip's rotation, never the follow yaw, and I found no reader of the exposed `yaw`. While riding, a drag banks and does not turn the yaw, so the view goes back to the direction he had before he got on. How ugly the pass over him is needs one look. **Better mend:** Set the follow yaw (and facadeMoveYaw) to the ride's heading as he gets off. Smaller than routing it through lens-glide.

**G-CONTACT-5** · confirmed · rank 6 · likely · would notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: Riding what he made: dragon, boat, kite, over and on the court (and the play's own loop outside it) (src/main.ts)
- Line: `if(ridePos){followSeat();contact.visible=false;moveAmount=0;return}`
- The player: Gets on a thing and rides low over the paving, takes off, comes down.
- Sees: On Medium and Low there is no shadow under him at all while he rides: the disc is switched off and the live shadow exists only on High. So nothing tells how high he is or where he will land. On High only his own small figure is laid into the kept shadow map each frame; I found nothing that does the same for the mount, so the shadow is probably a sitting boy without his dragon (that half needs a look).
- First reader's mend: While something carries him over ground, keep the disc: put it on the surface under him, as wide as the mount and fainter with height, using the shared function below. ride-place.ts already knows the mount's size. Off over open sky (no surface found): hidden. On High, add the mount to zipShadow as a second live figure when it is boarded, if a look shows it is missing.
- Second reader: main.ts 911 sets contact.visible = false whenever ridePos is set. That leaves no ground mark on Medium and Low. Whether the mount's shadow is also missing on High is not settled by reading. **Better mend:** While riding, keep the disc on walkable ground under him, wider and fainter with height, and hidden elsewhere. Look at High before anything more.

**G-GIVEWAY-5** · confirmed · rank 9 · likely · would notice · kind: Things he made and people give way

- Where: Getting on a ground mount, and standing on or bumping into a made thing, just after it was drawn in (experiments/bellweather-arcade/src/city/ride-place.ts)
- Line: `m.grow = null; m.slide = null; m.inner.rotation.z = 0; h.rotation.set(0, yaw0, 0); const S = thingShape(h) ?? { hx: .5, hz: .5, h: 1, cx: 0, cz: 0, n: 1, m: 1, top: new Float32Array([1]), at: h.position, yaw: yaw0 };`
- The player: Gets on a small boat, car or horse that stands between the lens and him, or walks into a small thing that was first measured while drawn in.
- Sees: The ride measures it shrunk or hidden, so the seat height and ride size are wrong: he sits in the air or sunk in it. In tickStands a hidden thing gives no shape and `S.shove = true` is kept. The key does not know `inner`'s scale, so he can walk through that thing until it is moved.
- First reader's mend: Put it in one place: a `whole(m, fn)` helper that sets inner to scale 1 and visible, calls thingShape, then restores it. Use it in begin(), tickStands, layBridge and tickBridge. It replaces both lines of the bridge's spot patch.
- Second reader: Worse than stated. (a) begin() can measure the thing while tickLow has it shrunk; riding turns tickLow off, it returns to full size, and the mount is far too big. (b) In tickStands shove = true is never reset, even when the thing moves. (c) layBridge now sets scale 1 but not inner.visible = true, so a bridge that is fully drawn in still gives a null shape. **Better mend:** One whole(m) (scale 1 and visible) before each thingShape call in begin, layBridge and tickBridge. In tickStands do not measure while inner is hidden or under scale 1, and reset shove when the key changes.

**G-WAYBACK-1** · confirmed · rank 9 · sure · would notice · kind: He can always get down, get back and go on

- Where: The pause menu's "Back to safe ground" while he hangs on the side of a made thing he is climbing (a house, a tree, a tower), in the court or on the way (src/run/resume.ts)
- Line: `if (p?.riding && (G === 'stay' || !p.rides?.leave?.(G.at[0], G.at[1]))) return 'stay';`
- The player: Makes something tall, pushes at it until he takes hold, does not see how to get down, opens the menu and presses "Back to safe ground".
- Sees: The menu closes, "Back to safe ground." is announced, and he is still on the wall. main.ts only sets zip.position. The climber keeps its own place while its state is 'up' or 'over' (kit/thing-body.ts returns `held: at` and ignores where his feet are), and followSeat copies that back over him in the next frame. Pulling away from the wall still brings him down, so the level is not lost, but the one button meant for this does nothing. Standing on top of a thing is milder: he is moved and then drops from that height.
- First reader's mend: General mend shared with WAYBACK-2: one "let go of everything" call made before anybody moves him. It calls ridePlace.letGo() (it exists: "he is taken from here", and today only wall-way.ts calls it), __vlLeap.release(), and the ride's leave or abort. Call it in resume.ts safeSpot() once the ground is known and it is not 'stay'.
- Second reader: The menu sets zip.position only. safeSpot() handles p.riding and not a climb. The climber keeps foot.on and returns `held: at` in the state 'up' or 'over', and ride-place then calls o.ride(held), which puts him back. letGo() exists and only wall-way.ts calls it. Pulling away still gets him down. **Better mend:** One line in safeSpot(), once the ground is known: p?.rides?.letGo?.().

**G-GIVEWAY-4** · confirmed · rank 10 · likely · would notice · kind: Things he made and people give way

- Where: Anywhere on foot: 'bigger' or 'smaller' said to a thing that has just drawn in before the lens (experiments/bellweather-arcade/src/city/play-making.ts)
- Line: `const box = new T.Box3().setFromObject(m.inner), s = box.getSize(new T.Vector3()), now = m.holder.scale.x, size = Math.max(.3, Math.max(s.x, s.y, s.z) / Math.max(.01, now)), was = m.grow?.to ?? now;`
- The player: Makes a cake, chair or cat, stands with it between the lens and Zip so that it has drawn in to nothing, and says 'bigger'.
- Sees: This is the bridge's fault again: the box is taken while tickLow holds `inner` near .001, so the size reads as the floor of .3 and the target comes out at 11 / .3, about 36 times. In the morning the fitting loop brings a standing thing back down. For a follower, or for anything after the loss or once his words are back, nothing bounds it.
- First reader's mend: Use the size kept from its making: `const q = $.sizeAt(m, 1); size = Math.max(.3, q.r * 2, q.hi - q.lo)`. No act should read a live box.
- Second reader: The act reads the live box, which is near 0 while tickLow has the thing drawn in. The floor of .3 then lets it grow about 36 times. Nothing bounds this for followers or after the loss. **Better mend:** One line: take the size from $.sizeAt(m, 1).

**G-GIVEWAY-6** · confirmed · rank 14 · likely · would notice · kind: Things he made and people give way

- Where: The court: coming down from a ride (experiments/bellweather-arcade/src/city/ride-place.ts)
- Line: `const x = M.pos.x - Math.sin(y) * f * d + Math.cos(y) * s * d, z = M.pos.z - Math.cos(y) * f * d - Math.sin(y) * s * d, c = o.camera.position, b = (standing(x, z) ? 0 : 9) + Math.hypot(x - c.x, z - c.z) * .1;`
- The player: Rides a dragon or boat and brings it down where people or his own things are standing.
- Sees: Setting out was mended to clear the hull (AP1-21), but coming down was not. `landable` and the spot he steps off to ask only for walkable ground, which knows people only where they were first stood. The hull can settle over somebody who has moved, or over a thing he made. stepBack moves only the people who were near at take-off.
- First reader's mend: In `landable` add the test `met` already uses, inHull over o.people() and standing things. Add the same penalty to the step-off spots. Refresh r.folk once as it begins to come down, so stepBack works for whoever is under it.
- Second reader: landable and standing ask only walkable, and r.folk is filled only at take-off, so people who have moved since are not known when he comes down. **Better mend:** Refresh r.folk once when the mount is sent down or nears the ground, so stepBack works, and add the inHull penalty to the step-off places.

**G-ANSWER-4** · confirmed · rank 17 · sure · would notice · kind: A word he says always does something he can see

- Where: In the air on a ride over the court (src/city/play-rides.ts (startRide, shoreRide))
- Line: `if (riding || onStone.on /* … */ || !courtHis() …) return;   (ride-place.ts lets the line open up there: mayTalk() { return !!R && R.step === 'fly' && !R.goal && !R.sent; })`
- The player: Riding the kite, opens the line, makes a dragon and says 'ride' (or says 'ride' again to what he is on).
- Sees: The dragon comes, then 'ride' does nothing at all.
- First reader's mend: Another thing meant: set him down the way his own sign does and then get on the new one, startRide(t) as the first ride ends. The same thing: it answers with its swoop or a stir.
- Second reader: startRide returns at once while riding, though mayTalk lets the line open up there. It takes a player who opens his line in the air, makes a second mount and says 'ride'. **Better mend:** For now the named thing, or the one he is on, stirs. Changing mounts in the air can wait.

**G-CONTACT-2** · confirmed · rank 19 · sure · would notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: The gap, crossed on the letters of his own word (the stepping stones) (src/city/play-rides.ts)
- Line: `const places = chars.map((_, i) => edge.clone().addScaledVector(dir, .7 + i * step).setY($.g() - $.blocks.size / 2 + .04));`
- The player: Says a long enough word at the gap and walks over its letters (WAY_OUT.gap.hop is false, so he walks them himself).
- Sees: The letters' tops are .04 m over the ground height, but the play only lifts him for a top more than .05 over it (play.ts 831: 'top > g() + .05'). So he walks 4 cm inside every letter. The soft disc, at ground height, is buried in the solid letter, and the letters are unlit (MeshBasicMaterial), so they take no real shadow either: he crosses with no shadow at all.
- First reader's mend: Lay the tops just under his soles: '- $.blocks.size / 2 - .004' in place of '+ .04' (soles .130, disc .131). With the shared rule below, the disc also stays at full strength on unlit letters.
- Second reader: The letters' tops are at ground + .04 (play-rides.ts 54), but play.ts 831 lifts him only over .05, so the disc and soles are 4 cm under the top. Few will notice. **Better mend:** One number: lay the tops at -.004 instead of +.04.

**G-LENS-9** · confirmed · rank 19 · likely · might notice · kind: Every picture the game takes keeps its subject clear

- Where: A word laid as stones over the gap (src/city/play-rides.ts)
- Line: `if (out <= 0) { cam.position.copy(p); cam.lookAt(C.mid.x, $.g() + S.look, C.mid.z); }`
- The player: Drags while the side picture of the stones is held, before he is carried across.
- Sees: The drag shows nothing. When the picture eases out after 0.9 s, the view comes back turned by the whole hidden drag. This picture is laid over the camera after main.ts, so neither its clamp nor `keeps` applies.
- First reader's mend: General mend A: let main.ts ask the play whether it holds the picture (one flag, true for the stones and the loose letters) and keep yaw and pitch while it does, as for a held shot. The rides already do this: a drag there does not turn the yaw.
- Second reader: frameCrossing is an overlay from frameShots, so neither the clamp nor `keeps` applies. Narrower than written: while he is carried (ridePos is set) a drag does not turn the yaw, so only the short time before, or a crossing on his own feet, is affected. **Better mend:** One flag from the play, 'I hold the picture' (stones, loose letters), which main.ts reads to keep yaw and pitch.

**G-ANSWER-8** · cannot tell by reading · likely · might notice · kind: A word he says always does something he can see

- Where: The gap: a word said to the bridge that already lies over it (src/city/play-making.ts (act))
- Line: `if (!u) { for (const m of t.members) m.creature?.pulse(); sfx.hmm(); return; }`
- The player: Says 'bigger', 'smaller' or 'ride' to his painted bridge.
- Sees: A hum. The stir is written for letter creatures only, and 'bridge' is a painted thing, so it does not move. Its paint mark may wake; how visible that is needs a look.
- First reader's mend: The shared stir moves painted things too; for a laid bridge a short ripple that does not move its floor or its place (BACK-1 and BACK-2 must stay true).
- Second reader: A painted bridge has no creature to pulse, but its maker's mark is woken first and there is a hum. Whether the mark is seen on a bridge lying over the gap needs a look. It is also next door to today's BACK-1 mend. **Better mend:** If a look shows nothing, wake the mark brighter. Do not move the span: its deck and his feet follow its shape.

**G-CONTACT-8** · cannot tell by reading · guess · might notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: A bridge he made, laid over the gap: its first and last .7 m (src/city/ride-place.ts)
- Line: `const ends = (u: number) => clamp(Math.min(u, 1 - u) * 9, 0, 1);   // (its two ends meet the ground)`
- The player: Says a bridge at the gap and walks on to it, and off it.
- Sees: His height is brought down to the bank's over the last ninth of the deck at each end, but the drawn deck is not. With a model whose deck is thick or high at its ends he wades into it at the first steps. In the middle he stands on the measured deck. How deep depends on the model, which I could not see.
- First reader's mend: Bend the drawn deck by the same 'ends' curve (the bender already bends it for his weight), so data and picture share one line. Measure first: note rise(0) and rise(1) for the usual bridge words; under .05 leave it.
- Second reader: The bend that is drawn does not include the end curve in the data, and how deep the ends sit depends on the model. Measure once in the running game before changing anything.

**G-WORDS-9** · cannot tell by reading · guess · might notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: The short made-thing loop outside the court: the get-off mark (src/city/ride-place.ts line 199)
- Line: `function seatless() { tmp.set(1, 0, 0).applyQuaternion(o.camera.quaternion); markAt.copy(o.zip()).addScaledVector(tmp, 1.1);`
- The player: Rides something away from the court, where the play's own short loop carries him.
- Sees: The mark is 1.1 m to his right at the height of his feet. It has no clamp, unlike the same mark on a court ride six lines above, so with a close or turning lens it can leave the picture just as he looks for the way off.
- First reader's mend: Take line 195's clamp out into one helper and call it in placeSign, seatless and waiting-mark.
- Second reader: The waiting mark has no clamp, but the case that would push it out of the picture is rare and depends on the lens. **Better mend:** Take the shared clamp when WORDS-4 lands, if it costs one line.

**G-COST-5** · cannot tell by reading · likely · might notice · kind: Work every frame that grows with heavy or moving meshes

- Where: Getting on a made thing: the wall ride's start, climbing a thing, laying a bridge over the gap (src/city/wall-ride.ts)
- Line: `const h = r.intersectObjects(solid, false); return (first ? h.slice(0, 1) : h)`
- The player: Takes a kite, a boat or any made thing on to the wave; or walks up to a thing and climbs it, or says a bridge at the gap.
- Sees: A hitch on the frame he sets off. By reading: `fitThing` sends 169 rays through a flat thing (13 x 13), or 49 and up to 28 more through one that carries, each against every triangle under it, all in one frame. The cost grows with the made model's triangles. `thingShape` (src/kit/thing-body.ts) sends up to 26 x 26 = 676 rays; plain meshes there use the tree, but any instanced or morphing part falls back to three's test for every ray.
- First reader's mend: Both use the shared firstHit, in the thing's own space. Keep the answer per model and word, since the shape of a kite does not change between rides.
- Second reader: thingShape casts up to 26 x 26 rays, by the tree for plain meshes and by three's test for instanced or morphing parts. I did not open wall-ride.ts's fitThing. One-off, at the start of a ride or climb. **Better mend:** Time one ride start. If it is felt, keep the result per word and model.

### ST4

**G-WAYBACK-3** · confirmed · rank 8 · sure · would notice · kind: He can always get down, get back and go on

- Where: After the seal opens: what he said waits over the water, and he walks on north to the end of the way (src/run/wall-way.ts)
- Line: `if (!again && !his && z.z < $.F.end.onto) { note('he has walked on'); drop(); }`
- The player: Says a word after the seal gives, sees it go out over the water, does not realise it is there to be ridden, and walks on along the bridge of light to its end.
- Sees: Nothing happens at the end of the way. The quoted way out exists only in state 'armed' (he has said nothing). In 'waits' there is none, `wallHolds` stays true, and first-run.ts brings the Gate only with `phase === 'after' && !$.wallHolds`. The walk ends near z -57 and the Gate's line is z -55.2. The thing hangs at z -47.2 to -45, about 8 m or more behind him, so the 5.7 m that would take him never applies there. He is left at the end of a fading bridge until he turns back to it. The ring and the thing's restlessness are the only hints, so for a player who misses them the level has stopped.
- First reader's mend: Give 'waits' the same rule as 'armed': not `again`, k >= 1, not writing and not riding, and z.z < F.end.onto, then note and drop(). His own feet still bring the Gate, so no clock is added. The thing is given back to him as drop() already does.
- Second reader: 'he has walked on' exists only in 'armed'. In 'waits' wallHolds stays true, and first-run.ts line 412 needs it false for both his feet and his word, so neither brings the Gate. The ring can be asked from within 15 m and the thing is restless, so it is a stall and not a lock. Met late, but ranked up because it can stop the level. I did not check that the walk reaches past z -55.2; the 'armed' rule already relies on it. **Better mend:** The same rule in 'waits': !again && k >= 1 && !p?.riding && !writing() && z.z < $.F.end.onto, then note and drop(). Put it before the `k < 1 || ...` return.

**G-WAYBACK-4** · confirmed · rank 20 · sure · would notice · kind: He can always get down, get back and go on

- Where: "Back to safe ground" in a finished game he came back to by Continue (the sibling of LEVEL_GROUND, 9a3a338) (src/run/keeping.ts)
- Line: `safe(): Ground | 'stay' { const n = read(), p = n && placeOf(n); return n && p ? groundOf(p, n.zip) /* (task ST4) */ : 'stay'; }`
- The player: Finishes the level, comes back another time with Continue, wanders about the court, and presses "Back to safe ground".
- Sees: He is put about 40 m away on the seal's platform, beyond the gap and the pool, not near where he stood. placeOf says 'end' only when `labDone` is true, and that is set only in the sitting in which he finished. After Continue the place reads as 'seal', whose only ground is [2.5, -41.4]. LEVEL_GROUND.end has the court first and says "to the nearest", but it is not reached. Without Continue, in the same sitting, it works.
- First reader's mend: In safe(), never use a place below the kept one: `const q = at && rank(at) > rank(p) ? at : p; return groundOf(q, n.zip)`. `at` is already 'end' here (keepFrom passes it).
- Second reader: After Continue labDone is false, so placeOf gives 'seal', whose only ground is [2.5, -41.4], and LEVEL_GROUND.end (court first, 'to the nearest') is not reached. Only for somebody who finished and came back. **Better mend:** As proposed: in safe(), use `at` when it ranks above the place just read.

**G-CONTACT-3** · confirmed · rank 24 · sure · would notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: The Gate's isle: the path of open books he walks to the Gate and through it (src/city/gate-isle.ts)
- Line: `([[.006, .012], [W * .3, .034], [W * .75, .046], [W, .10]] as [number, number][]).map(([x, h]) => [sd * x, Y + .016 + h, zz + sk * sd * x / w]);`
- The player: Watches Zip walk up the path at x -.3 (first-words-run-gate.ts, walk), then through the Gate at x 0.
- Sees: The pages are drawn .03 to .12 m over Y (.13), while he stands at .13. His soles are about 4 to 5 cm inside the page on his line, and up to 11 cm near a page's outer edge. The soft disc (.131) lies under the paper everywhere on the path, so on Medium and Low, phones included, he has no shadow in this whole scene. On High his real shadow does fall on the path.
- First reader's mend: Draw the path down to him, not him up to it: change 'Y + .016 + h' to about 'Y - .03 + h' and let only the outer corners curl up, with the isle's ground pressed a little lower under the path. Or keep the path and give the walk a height by |x| with the same four numbers. The first is smaller and also covers the last picture.
- Second reader: Pages lie .02 to .12 m over the ground, while he and his disc stay near the drawn ground, so pages cover his soles and disc. **Better mend:** The proposed mend would put pages under the drawn ground. Flatten the three nearest heights (about .002, .006, .015), keep only the outer curl, and raise his ground about .02 in that scene.

**G-WORDS-5** · cannot tell by reading · likely · would notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: The ride that waits over the water after the seal, before the wall ride (src/run/waiting-mark.ts line 24)
- Line: `k = Math.min(.6, (thing.radius + L.toward) / d); at.set(p.x + (him.x - p.x) * k, p.y - .15, p.z + (him.z - p.z) * k);`
- The player: Turns the view so that the waiting kite or boat is straight ahead of Zip, or is only partly in the picture.
- Sees: The gold E or ring sits on the straight line from the thing to him and is drawn over everything, so seen from behind him it lies on his back or head. With the thing near an edge the ring is cut, though E still works.
- First reader's mend: Place it in the lens's own plane: beside the thing, on the side away from Zip's box, then clamp it as src/city/ride-place.ts line 195 does. Share that clamp.
- Second reader: The missing clamp in the seatless place (ride-place.ts 199) is plain. Whether the sign then lies on him or leaves the picture needs the running game. **Better mend:** If seen, use the same keep-whole clamp as line 195.

### FW1

**G-LENS-2** · confirmed · rank 1 · sure · would notice · kind: Every picture the game takes keeps its subject clear

- Where: First making's picture, the near shot on his first word aloud and the quiet drift shot (all use faceV); also the wall-way picture as his word goes out over the water (src/first-run.ts)
- Line: `faceV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 }`
- The player: Drags to look at the thing he has just made, or at the thing waiting over the water, while the picture is held.
- Sees: Nothing moves. When the picture lets go, the view turns by up to about 57 degrees (the clamp in main.ts line 683), often off the very thing just shown. The same shot literal without `keeps` is in src/run/wall-way.ts line 45. Only the ring's lean and the seal's opening have the flag.
- First reader's mend: General mend A in one line of main.ts: treat every held shot as `keeps` unless it says `looks: true`. Before switching it on, check any shot that deliberately hands a look back (Mira's and first-ask's already end on a drag). This covers both files with no per-shot edits.
- Second reader: faceV in first-run.ts and `shot` in run/wall-way.ts have no `keeps`. main.ts then adds the unseen drag, up to 1 rad, when the shot lets go. It can happen at his first making, in the first minutes. **Better mend:** Add keeps: true to those two literals. Do not turn the default round in main.ts: the clamped hand-back was a deliberate mend today (ST1, W1226-ST1-01), and Mira's and first-ask's shots end on a drag and rely on it.

**G-ANSWER-2** · confirmed · rank 4 · sure · would notice · kind: A word he says always does something he can see

- Where: The court: 'many' said again, or said to a kite waiting out over the water (src/city/talk.ts (more) and src/city/play-making.ts (act))
- Line: `n = Math.min(s.n ?? Math.max(0, 12 - t.members.length), MORE.most - t.members.length)   and   if (a === 'many' && !$.things.includes(t)) return;`
- The player: Takes the offered word 'many' a second time (12 already stand), says 'more' at the most there can be, or says 'many' to a ride waiting past the edge.
- Sees: Nothing: n is 0 so nothing is added, or the function returns. An offered word does nothing.
- First reader's mend: When n is 0 or less, or the thing is out over the water, all of them hop once (talk's own 'doing' map, 'jump'). See shared_rule.
- Second reader: talk.more() gets n of 0 or less at the most there can be, and loops over nothing. The act('many') path at 12 does still play its scatter and a bark; there only the early return for a thing out over the water is silent. I did not trace whether an offered word goes by the first or the second path, so the certain case is a typed or said line. play-guesses.ts offers 'many' with no test of how many there are. **Better mend:** Two small lines: do not offer 'many' when the thing is at its most (play-guesses.ts line 84), and let them all hop once when n <= 0.

**G-GIVEWAY-1** · confirmed · rank 4 · sure · would notice · kind: Things he made and people give way

- Where: The morning, any time: 'bigger' said to a dog, cat, goose or anything else that follows him (experiments/bellweather-arcade/src/city/play-making.ts)
- Line: `if (a === 'bigger' && $.placed() && $.riding?.m !== m && m.body.mode !== 'follow') {`
- The player: Says 'dog' (or cat, goose), lets it come to his side, then says 'bigger'.
- Sees: The one kind of thing that stands right at his side is the one kind that skips the fitting search. Its target is PLAY_ACT_LOOK.biggerTo (11) over its own size, so it can grow to about 11 m where it stands, round Zip and the lens. The follow step only comes nearer (`if (d > want)`), so it does not back off until he walks away. tickLow leaves anything with r over 2 alone, so it does not thin out either.
- First reader's mend: Run the same shrink-until-it-fits loop for followers, using placeAsk and placeFor, and slide it to that place in the 1.6 s it grows. In kit/thing-world.ts, ease a follower out of the walker as it is already eased out of people: add the walker to `near` for the easing loop, with room = radius + .35 and no 1.6 cap for a big one.
- Second reader: The 'bigger' step's fitting is skipped for a body in follow mode, so only the overall size limit applies. The follow step only ever comes nearer, and tickLow skips anything over 2 m in radius, so a big follower can stand over him and the lens. **Better mend:** Cap a follower's growth at about 2.5 to 3 m, and in kit/thing-world.ts back it off while its distance is under radius + .6 from the walker. A few lines, instead of the full fitting search.

**G-ANSWER-3** · confirmed · rank 5 · sure · would notice · kind: A word he says always does something he can see

- Where: The court: 'bigger', 'smaller' or 'ride' with nothing standing (the pizza was eaten, or after 'undo') (src/city/said.ts and src/city/talk.ts (case company))
- Line: `if (!rest.length && !about && !target && acts.length && !ms.length) return quiet('a change, and nothing to change');   case 'company': keepCompany(); speak(s.line, .9); return true;`
- The player: Makes food, he eats it, then says 'bigger'. Or undoes a thing and says 'ride'.
- Sees: He only turns to the lens, with no line. The same path is the one for sorrow, so he makes no bright remark and the town stays quiet for 90 s: the next good things he makes get no remark either.
- First reader's mend: Answer it like 'more' of nothing: a short look round for the thing and one short line in NOTHING_THERE.change (now empty), with no hush. Keep the 90 s hush for sorrow and first-person lines, which is Desmic's design.
- Second reader: quiet('a change, and nothing to change') becomes 'company', which looks at the lens and calls the hush meant for sorrow. NOTHING_THERE.change is empty. The silence after it also takes the remarks from what he makes next. **Better mend:** Return the 'answer' that 'more' of nothing returns, with a line in NOTHING_THERE.change, and no hush. The line's words are for whoever owns Zip's lines.

**G-GIVEWAY-2** · confirmed · rank 5 · sure · would notice · kind: Things he made and people give way

- Where: The whole court: anything that follows him, and light things in a gust (experiments/bellweather-arcade/src/kit/thing-world.ts)
- Line: `p.x += ux * sp * dt; p.z += uz * sp * dt; b.obj.rotation.y = Math.atan2(ux, uz) - Math.PI / 2; }`
- The player: Walks round a flower bed, the stream or a stall, or past a house he made, with a dog or goose behind him.
- Sees: It goes straight through the bed, the water, the stall and his other made things. The 9a3a338 mend taught it people only. Its own record (GW1225-08) says it still walks through planters, and through Zip when he runs at it. A gust slides light ground things the same way; only the court's outer bounds stop them.
- First reader's mend: Give WorldOpts one question, `open(x, z, r)`, answered by the shared room rule (see shared_rule). Ask it before each ground or follow step and slide along what is shut, reusing the `way`/`along` turn already there for people. Do the same for the gust's step. city/ground-animal.ts already walks by walkable, so the pattern exists.
- Second reader: In thing-world the follow, ground and gust steps ask only about people and the outer bounds. Nothing asks about beds, the stream or stalls, so a follower goes through them. **Better mend:** One option open(x,z) = o.walkable: try the step, then x alone, then z alone. Other made things can wait.

**G-GIVEWAY-9** · confirmed · rank 11 · sure · might notice · kind: Things he made and people give way

- Where: The morning: food said in numbers (experiments/bellweather-arcade/src/city/play-making.ts)
- Line: `const hand = z.clone().addScaledVector(right, .55 + i * .3).setY(z.y + .8 + (i % 3) * .12 + Math.sin($.clock * 3 + i) * .03);`
- The player: Says 'twelve cakes', or 'cake' and quickly 'many', and walks about.
- Sees: All twelve hang in one straight line from his right hand out to about 3.85 m, sweeping through people, stalls and walls as he turns, until they are eaten at 7.8 s.
- First reader's mend: Carry the first two or three by his hand. The rest stay where they were set down and are bitten there at the same moments.
- Second reader: .55 + i x .3 puts the twelfth thing 3.85 m out, far beyond a hand. **Better mend:** Only the first three go to the hand; the rest stay and are eaten where they stand.

**G-ANSWER-5** · confirmed · rank 11 · likely · would notice · kind: A word he says always does something he can see

- Where: After the loss, among the fallen letters: a line made only of little words (src/city/play-making.ts (sayLine, phase 'words'))
- Line: `if (!usable.length) { lostLine = $.clock; return; }`
- The player: Writes 'what is this' or 'who are you' and sends it.
- Sees: The first time Zip has one line for it. Every later time the line closes and nothing falls or sounds. Just before, in phase 'lost', the same words fell as letters.
- First reader's mend: When no content word is left in the line, let the whole line fall as letters here too: if (!content.length) $.dropLetters(text). Not read: the exact list of words counted as little.
- Second reader: In phase 'words', a line with no usable word sets lostLine and returns. The one line about it is said once only. In phase 'lost' the same text falls as letters, so the game stops answering in a way it has just taught. I did not read the list of little words. **Better mend:** As proposed: if (!content.length) $.dropLetters(text).

**G-ANSWER-6** · confirmed · rank 16 · likely · would notice · kind: A word he says always does something he can see

- Where: Anywhere a shot holds the lens: his near shot after the first word aloud, a crossing shot, the seal opening, and while he is getting on a ride (src/dream/dream.ts (openLine) and src/run/return.ts)
- Line: `if (!canOpen()) return false;   and in return.ts: if (e.key === 'Enter' && !e.repeat && $.phase === 'after' && !released && !aloudArmed) askedAt = $.t;`
- The player: Presses Enter or taps his chest to speak a moment before the picture lets go.
- Sees: Nothing, and the press is forgotten; he has to press again. Only the seal remembers it, and only for the Enter key, so a phone's chest tap is lost there too.
- First reader's mend: One general mend: openLine keeps a refused wish (key, tap or pad) for about 2 s and opens as soon as canOpen() is true; at the seal keep its longer 8 s and feed it from the same wish. return.ts's own key listener then goes. The refusal is plain in main.ts (free: a story shot, or ridePos without mayTalk); how often a player meets it needs a look.
- Second reader: openLine returns false and forgets the press. return.ts remembers only the Enter key, so a phone's chest tap at the seal's opening is lost. The rest is smaller than written: the making shot, the quiet near shot, first-ask's lens, Mira's lens and the wall picture already give way to his key. How often the remaining refusals are met needs play. **Better mend:** Now: let the chest tap set the seal's askedAt too. The chest's own handler drops the tap when canOpen() is false, so it needs one line there. The general wish buffer waits.

**G-ANSWER-9** · confirmed · rank 18 · sure · might notice · kind: A word he says always does something he can see

- Where: The court: 'undo' with nothing left, or 'stop the rain' with no rain (src/city/talk.ts)
- Line: `if (s.target === null) { speak(s.line); return; }   and   case 'nothing': if (s.why.startsWith('the guard')) api.quiet(); return true;`
- The player: Says 'undo' a second time after everything is gone, or asks a sky to stop that is not there.
- Sees: Nothing when the line is empty or he is hushed; 'no such sky' never has an answer.
- First reader's mend: The same short look an empty answer already gets (companyT = 1.6), with no hush. The guard's lines stay silent on purpose.
- Second reader: undo with nothing left speaks a line that comes to nothing once it has been heard or he is hushed, and 'no such sky' ends as 'nothing'. Minor. **Better mend:** The short look (companyT = 1.6), no hush, for both.

**G-GIVEWAY-3** · confirmed · rank 22 · sure · would notice · kind: Things he made and people give way

- Where: After the loss, and from the seal on when his words are back: 'many', 'three dogs', or a second thing (experiments/bellweather-arcade/src/city/play-making.ts)
- Line: `const ang = i / n * Math.PI * 2 + Math.random() * .3, r = 1.6 + Math.random() * 2.4, at = new T.Vector3(c0.x + Math.cos(ang) * r, $.g(), c0.z + Math.sin(ang) * r);`
- The player: Makes something in the words phase, at the seal or back in the court, and says 'many', or asks for several at once.
- Sees: Eleven more drop from 2.5 to 5.5 m onto a random ring 1.6 to 4 m round the first, which itself stands about 1.7 m before him. Nothing asks about Zip, people, beds, walls, water or other things. Some land on him, in a bed, in each other or between him and the lens. Several asked for at once stand in one world-axis row, checked only at its middle, except on the bare isle, where layOn does it.
- First reader's mend: The good placement is switched off by `placed = () => phase === 'all' && !regained && viewed`. Let placeAsk/placeFor also run when `regained`, and in the words phase where the view is known. Where it cannot run, draw each ring or row place from the shared room rule and try the next angle when shut. spot()'s last unchecked return should use it too.
- Second reader: placed() is false after the loss is mended and before the first view, and then the ring and row layouts ask nothing about the ground. **Better mend:** Do not simply drop '!regained': placeAsk's bounds are the court's, so on the pool isles things would be put in the court. In 'many', retry the angle until o.walkable holds and it is over 1 m from Zip and people.

### SB3

**G-LENS-5** · confirmed · rank 12 · likely · would notice · kind: Every picture the game takes keeps its subject clear

- Where: After the loss: a word said falls apart and its letters drop (src/city/play.ts)
- Line: `cam.position.copy(z).addScaledVector(axis, -d).addScaledVector(right, off).setY(z.y + h);`
- The player: Says a word with his back near a wall, planter, stall or something standing.
- Sees: The lens is set 2.4 to 6 m behind him at 2.5 m with nothing tested but whether the row fits, so it can stand inside or behind a wall, and he and the letters are hidden. Only word places and drifts are hidden for it. The first making's picture in the same file is well guarded; this one is not.
- First reader's mend: General mend C: offer this place plus two or three nearer or sideways ones to the shared chooser, with him and the row's two ends as the points to be seen. If none is clear, leave the player's own view.
- Second reader: The letters branch of frameShots (play.ts about 488-505) picks a distance only by whether he and the row fit. No walkable, barred or wall test. The picture is taken once (framedLetters), for the first word dropped in phase 'lost'. So the harm is one shot, though it is the first thing seen of the loss. Whether something stands behind him there depends on the place. **Better mend:** Reuse what is in the same file: try the d/off candidates against barred() and walkable, and if none is clear skip the shot (detail = null). No new chooser is needed.

**G-LENS-1** · confirmed · rank 13 · sure · would notice · kind: Every picture the game takes keeps its subject clear

- Where: The gap behind the door: standing at the broken edge, before he has crossed (src/city/gap-edge.ts)
- Line: `stood = sp < .12 ? stood + dt : sp > E.lens.walk ? 0 : stood; on = open && !n.busy() && atEdge(z) && stood > E.lens.still;`
- The player: Stops at the edge to think, then drags to look around. This is the ordinary thing to do at an open problem.
- Sees: The edge picture comes in after 0.45 s and fully replaces the view. A drag does nothing at all on screen, because only a step ends it. The turn is stored in the yaw underneath with no limit and is paid out on the first step, so the view swings to somewhere he never chose.
- First reader's mend: General mend A: a held picture either ends on a drag or keeps his look unchanged, never neither. Here it should end on a drag: main.ts already stamps window.__vlLooked for the turn keys, and city/mira-welcome.ts shows the pattern for reading a drag. Do not let the picture return until he has moved.
- Second reader: gap-edge.ts frame() is laid over the camera after main.ts and its weight reaches 1. `on` depends only on standing still at the edge, and no drag is read, while main.ts goes on turning the yaw underneath with no clamp. The gap comes after the loss, so it is met late, but dragging there is ordinary. **Better mend:** In gap-edge.ts only: when window.__vlLooked is fresh or a drag is on, set stood = 0 and keep it off until he has walked. Check first that a pointer drag in main.ts also stamps __vlLooked; I saw it stamped for the turn keys and pad only.

**G-ANSWER-7** · confirmed · rank 15 · sure · would notice · kind: A word he says always does something he can see

- Where: The pool and the seal: a dim guessed word round him that is not his to say (src/city/inward-place.ts (sayGhost))
- Line: `if (!gh || !gh.usable) { if (gh && L0()) help.miss(); sfx.hmm(); return false; }`
- The player: Taps, types or presses the number of a dim word in the ring.
- Sees: A hum and nothing on screen; with the sound off, nothing at all. A typed word that is not in the ring gets his head shake.
- First reader's mend: Put the same head shake, mind('loss', 'HeadShake', 1.3), in sayGhost's refusal: one place for tap, number and typed word.
- Second reader: sayGhost's refusal is help.miss() and a hum, while sayTyped gives the head shake for a word not in the ring. **Better mend:** mind('loss','HeadShake',1.3) in that one branch. When api.duelSay is on, check that it does not interrupt the duel's acting.

**G-CONTACT-1** · confirmed · rank 20 · sure · would notice · kind: His feet stand on what is drawn, and a shadow lies under him

- Where: The landing isle after the gap, the pool's isle and the seal's court (src/city/city.ts)
- Line: `im = new T.InstancedMesh(own ? levelled(geo, own, g.top) : geo, mat, ps.length);`
- The player: Walks or leaps on the three isles past the gap: round the pool, up to the seal.
- Sees: No shadow of his own on the ground there, on any tier. The three walked isles never get receiveShadow (three's default is false; there is no receiveShadow anywhere in city.ts), and the city's own shadow map does not hold him. On High it is worse: the soft disc under him is thinned to .38 wherever the sun reaches (main.ts 1228), because the code assumes his real shadow is on the ground. So only a very faint spot is left under him.
- First reader's mend: One line after that constructor: im.receiveShadow = !!own (only the three walked isles; the far ones stay as they are). Look once at High and at Medium, since these materials also carry the city-shadow hook. Tell SB3: this is separate from the deck heights now in work.
- Second reader: Narrower than stated. In city.ts 486-509 the walked isles set no receiveShadow, and live-shadow spot() thins the disc to .38 on High without asking whether the ground can take a shadow. On Medium and Low the full disc remains, so 'on any tier' is overstated. **Better mend:** One line, im.receiveShadow = !!own, then one look at High.

**G-WORDS-3** · confirmed · rank 21 · sure · would notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: Pool and seal: the E or ring mark at the head of a speaker's hanging line (src/city/inward-place.ts lines 317 and 333)
- Line: `mark.root.position.copy(S!.pre.position).addScaledVector(lockR.setFromMatrixColumn(o.camera.matrixWorld, 0), (S!.box!.x0 - S!.box!.x1) / 2 * V.w - f * .95)`
- The player: Walks up to a speaker who stands toward the left of the picture.
- Sees: The line itself may hang right up to the left edge (b.x0 > -.495). Its mark is set about one letter-height further left, so it is half or wholly outside the picture. The box tested for free room leaves the mark out, so it can also lie on his ring's words or on Zip.
- First reader's mend: Widen the tested box on the left by the mark's width (about f * 1.7 / V.w) when the speaker is the one in reach. If only the left is short, put the mark at the line's other end.
- Second reader: The mark is set f x .95 to the left of a text box that is itself allowed to reach x0 = -.495, so the mark can fall outside the picture. **Better mend:** Always require x0 > -.495 + 1.7f / V.w.

**G-WORDS-7** · confirmed · rank 23 · likely · might notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: The seal, after a lost exchange (src/city/seal-place.ts line 208 (made at line 132))
- Line: `t.m.position.set(at.x + Math.cos(a) * 2.7, g() + 2.4 + Math.sin(a) * 1.2, at.z + .5)`
- The player: Loses an exchange, then reads the seal's next line.
- Sees: The violet word it took goes round an oval that passes over the top and bottom of its face, in front of its writing. When the writing is three or four rows deep it is crossed about every four seconds; short lines are clear. The word is a bare glow without the dark edge other words have, so it reads poorly on a phone.
- First reader's mend: Hold the taken words on two short arcs at the left and right of the disc (never within 1.8 m of its middle), or widen the oval upward to 2 m. Pass the glyph through inked().
- Second reader: The words' oval passes x = 0 at +/-1.2 while the writing reaches about +1.5, and it draws in front (order 34 over 33). It recurs about every 3.9 s, but only after a lost exchange. **Better mend:** Swing each word in a short arc at left and right (a = i x PI + .45 x sin(...)). Widening the oval would lay it over Zip.

**G-WORDS-6** · cannot tell by reading · likely · would notice · kind: Painted words and marks never lie over him, over each other, or off the picture

- Where: Pieces wheel: the reading of the row over the ghost of what it would make (src/city/pieces-place.ts line 378 (built at line 152))
- Line: `ghost.label.position.copy(ghost.at).setY(ghost.at.y + ghost.lift + Math.sin(ghost.t * 2) * .04);`
- The player: Arranges a row for something tall (tower, tree) or a long phrase, on a phone.
- Sees: The words hang over the ghost's top, up to several metres high, and are only ever pushed upward to clear Zip's head. Nothing keeps them inside the top or the sides, so the answer to what he has arranged can be cut or missing.
- First reader's mend: After the lift, keep the label whole in the picture with its measured width and height (gw, gh are already there). If the top is short, bring it down beside the ghost, not over Zip's face.
- Second reader: No clamp in the lines read, but it needs a tall or long row at 844x390 to show.

**G-ANSWER-10** · cannot tell by reading · guess · might notice · kind: A word he says always does something he can see

- Where: Phone, at the pool or the seal, with his ring of words open (src/city/play.ts (about line 845) and src/city/inward-place.ts (mayType))
- Line: `if ($.inwardPlace.open && !$.inwardPlace.mayType(o.line.isOpen) … && o.line.isOpen) o.line.close(false);`
- The player: Taps his chest to speak while the ring is open, or is still writing as the ring opens.
- Sees: The line would open and shut in the same moment; what he was writing is lost without a word.
- First reader's mend: With the ring open, a chest tap goes to the ring: its brightest word swells once. A half-written line drops its letters as paint when it closes. From reading only; try it once on a phone-sized screen first.
- Second reader: play.ts line 845 does close any line that was not asked for with the Enter key while the ring is open, and touch never sets that. But main.ts's free() refuses the line while a story shot is held, and the ring's own lean may be such a shot, so the chest tap may never open anything. The other half, a line being written as the ring opens, is closed with its text by the same code. **Better mend:** Try both on the running game at 844x390. If the text is lost, dropLetters(line.text) before the close.

**G-LENS-7** · cannot tell by reading · guess · would notice · kind: Every picture the game takes keeps its subject clear

- Where: The picture as the seal opens (src/run/return.ts)
- Line: `openV.pos.copy(openFrom).addScaledVector(to, -O.back + O.drift * u).addScaledVector(r, O.right).setY(z.y + O.up)`
- The player: Opens the seal with something he made standing or following close behind him, or stands where a post is behind him.
- Sees: One of the level's biggest moments is taken from a fixed place 4.2 m behind him with nothing tested. A made thing or a post can cover him or the way on.
- First reader's mend: General mend C, with two or three alternates (other side, nearer, higher) and the way on as a second point. Hide his own made things near the lens with the existing `clearOf`.
- Second reader: openNow indeed tests nothing. Whether anything stands 4.2 m behind him on the seal's platform needs the running game. **Better mend:** Look at two recordings of the seal opening before building anything. If a made thing covers him, call the existing clearOf for that shot.

**G-LENS-8** · cannot tell by reading · guess · might notice · kind: Every picture the game takes keeps its subject clear

- Where: The ring open by the pool or at the seal (src/first-run.ts)
- Line: `leanV.pos.copy(z).addScaledVector(toW, L.back).addScaledVector(side, L.side).setY(z.y + L.up);`
- The player: Opens his ring from an unusual side of the pool, or with a made thing or a person beside him.
- Sees: The lens leans to a fixed side and distance with nothing tested, so a trunk, a person or his own thing can stand before him for as long as the ring is open.
- First reader's mend: General mend C with the other side as the alternate. Look at it on the running game before building anything.
- Second reader: The lean's place is fixed and untested, as said. At the seal it uses its own place straight behind him. Whether a trunk or person covers him needs a look. **Better mend:** None until seen.

**G-COST-2** · cannot tell by reading · likely · would notice · kind: Work every frame that grows with heavy or moving meshes

- Where: Inside the Warden's shell, when something is said near the thin place (src/city/trap-place.ts)
- Line: `rc.set(eyeAt, pic.normalize()); return !rc.intersectObjects(screens, false).length;`
- The player: Stands by the seam and says a word that can open it (a bell, a door), as the scene asks. If the thing stands near but off the picture or behind a post, the question is put again on later half-second checks.
- Sees: A freeze at the moment the word comes true, the shell's main beat. By reading: `screens` is every visible opaque mesh of the scene that is not skinned, with no size or distance filter, so it includes instanced planting and any morphing mesh. `clearLine` sends up to 2 rays per place; `drawIn` tries up to 8 places in one frame, so up to 16 whole-scene rays at once. The seam check asks again every .5 s for a thing that is near and not yet drawn in. first-run.ts records the same shape of test standing still for 8 s at the court's isle, before it was cut into slices.
- First reader's mend: Use the shared firstHit and stop at the first thing in the way (a yes or no is all that is asked). Gather `screens` once when the shell shuts, leaving out what lies outside it. Or reuse play.ts `barred`, which already asks the same question with trees and a time budget.
- Second reader: The path is right: clearLine casts up to 2 rays per place against every opaque mesh and drawIn weighs up to 8 places in one frame. The hitch must be timed. It would fall on the shell's main beat, so time it second. **Better mend:** Filter `screens` by distance when gathering (the shell is small), and stop at the first thing hit. No kit work.

### JB1 (timing first, on a quiet machine)

**G-COST-1** · cannot tell by reading · rank 7 · likely · would notice · kind: Work every frame that grows with heavy or moving meshes

- Where: Everywhere he walks by tapping the ground: the court, the pool's edge, the way to the Gate (src/main.ts)
- Line: `const hit=tapRay.intersectObjects(scene.children,true).find(h=>{const m=h.object as T.Mesh;if(!m.isMesh`
- The player: Taps or clicks the ground, a board or a wall to walk there. This is the path in use: `steady` is on unless ?steady=0.
- Sees: The picture can stop for a moment on each tap, longer where people, the Gate's leaves or dense planting lie under the finger. By reading: one ray, 40 m long, against the whole scene through three's own test. That covers every triangle of any mesh whose sphere it crosses, skinned people with each vertex skinned on the CPU, morphing leaves blended, and a loop over every instance. Hidden things, Zip, glow and sprites are thrown out only after they have been paid for. All hits are found and sorted to use the first.
- First reader's mend: Cast it with the shared firstHit (see shared_rule) over a list that is filtered before the ray: shown, not Zip, not additive or see-through. People answer by their standing cylinder (figureGap's shape). If that is not ready, use the walk plane plus cameraSolids, both of which already have trees.
- Second reader: The path is plain: tapGround casts at the whole scene, all hits, and filters after paying. Whether it is felt needs a timing. If it is, it comes in the first minutes at every tap to walk, so it is ranked as if real; time it first. **Better mend:** Time one tap on the RTX and on a phone. Smallest mend: build the list with the same filter before the ray and leave skinned people out. A tap on a person would then walk to the ground behind them, so check that.

**G-COST-3** · cannot tell by reading · likely · might notice · kind: Work every frame that grows with heavy or moving meshes

- Where: The court as it first comes up: the two who sit by the planter (src/court-scene.ts)
- Line: `all = ray.intersectObjects(scene.children.filter(c => c !== root && c.visible), true);`
- The player: Nothing: it runs by itself when the court's people start to tick.
- Sees: A stutter as the court opens. By reading: `sitTick` calls `findSeat` in each frame until a seat is found, up to 40 frames for each sitter (`s.tries < 40`), and each call is a whole-scene ray that also tests Zip and other skinned people and drops them by name afterwards. If the seat is there on the first try it is one hitch per sitter; if the planter is still loading it is a run of them. It may fall under the film or the load, where nobody would see it.
- First reader's mend: Put the seat's height in the actor's data, or ask once when the bench or planter arrives (`onArrivals` in kit/program-gate.ts), with the shared firstHit against the court's bed only. At the least try every .5 s and not every frame.
- Second reader: findSeat casts at the whole scene once a frame, up to 40 tries for each sitter, as said. It may be wholly under the film or the load. **Better mend:** Put the seat height in the data (the fallback .46 is already there). Smaller than any ray.

**G-COST-4** · cannot tell by reading · likely · might notice · kind: Work every frame that grows with heavy or moving meshes

- Where: The outlook's railing, the arrival canopy's posts and the west bench (src/main.ts)
- Line: `if(d===undefined){ray.set(from,sD);ray.near=.3;ray.far=far;const h=ray.intersectObject(o,false)[0]`
- The player: Walks or stands with a railing, canopy post or bench between the lens and him.
- Sees: Frames drop while the lens looks for a way round, the Gate's fault in a smaller form. By reading: today's mend covers morphing meshes only. `meshFirstHit` gives undefined for an InstancedMesh and `morphStand` gives null, so these still go to three's own test. The court kit is laid as InstancedMesh (kit-pieces.ts `placeKit`), and its brass and alloy are given the dither that puts them on the slender list (court-kit.ts, COURT_KIT_FADE). One box holds all instances of a piece, so the box test seldom turns a ray away. It is 8 rays per lens place, for several places, 10 times a second. Lamps and the bell frame are hidden and cost nothing. The size depends on the kit's triangle counts, which I did not measure.
- First reader's mend: Answer instanced meshes in kit/tri-bvh.ts: for each instance a sphere test, then the geometry's one tree with the ray taken into that instance's space. The fallback line can then go, and `firstCameraHit` and `thingShape`, which have the same fallback, are covered too.
- Second reader: main.ts line 582 does fall back to three's own test for instanced meshes. The cost depends on the kit's triangle counts, which nobody measured. **Better mend:** Time it at the outlook before touching tri-bvh.ts.

**G-COST-6** · cannot tell by reading · likely · might notice · kind: Work every frame that grows with heavy or moving meshes

- Where: The court once he has made many flying things (src/city/play.ts)
- Line: `const b = new T.Box3().setFromObject(c)`
- The player: Says kites, dragons and lanterns, several at a time, then walks or turns the view among them.
- Sees: Small uneven stutters that grow with how much he has made. By reading: `tickSight` looks every .12 s, and each flying thing in the way (at most once in .55 s each) starts a fresh `placeAsk`. That measures the box of every camera solid again, gathers the people and takes in every made thing, then sends 5 rays per place tried. The work is things in the way x (solids + things).
- First reader's mend: Read the solids' boxes from the camera's own kept list (main.ts `cameraQueryBounds`, renewed only when the solids change). Make one `placeAsk` per tick and share it between all the things moved in it, and move one or two things a tick. run/first-ask.ts `gather` can read the same boxes.
- Second reader: placeAsk calls hidden(), which measures a box for every camera solid each time, and tickSight can call it once per flying thing in the way. The path is real; the cost is unmeasured and grows only with many flying things. **Better mend:** Keep the solids' boxes for a few seconds inside play.ts, as `steps` is kept for 6 s. No shared list.

**G-COST-7** · cannot tell by reading · guess · might notice · kind: Work every frame that grows with heavy or moving meshes

- Where: Everywhere in play, every few seconds (src/main.ts)
- Line: `function gatherSlender(){slender=[];people.length=0;scene.traverse(o=>{`
- The player: Simply walks; worse while somebody is speaking.
- Sees: A small regular tick in an otherwise smooth walk, most likely on the phones. By reading, each of these walks the whole scene on its own clock: `gatherSlender` every 4 s (with a pattern test on every mesh and a box for each match), `adoptFaders` (from `sweepFaders`) every second, hud-world.ts `findBodies` every 2 s while anyone speaks (2 or 3 walks), city/water-steps.ts `find` every 3 s. When clocks meet, the walks land in one frame. The scene grows with all he makes.
- First reader's mend: One shared list of people, slender things, faders and sign faces, kept up by `onArrivals` (kit/program-gate.ts) and by removals, which these modules read. Until then, slice the walk as play.ts `tickPlacing` does (40 objects at a time, .6 ms a frame).
- Second reader: gatherSlender walks the whole scene on its own clock, as quoted. Whether it shows as a tick needs a frame-time trace. **Better mend:** If a trace shows it, set the clocks apart so that no two walks share a frame.

**G-GIVEWAY-7** · cannot tell by reading · guess · would notice · kind: Things he made and people give way

- Where: The court: a house, tree or anything made bigger stands between the lens and him (experiments/bellweather-arcade/src/city/play.ts)
- Line: `if (!h && (!own || airy(t.props) || r > 2 || m.body.squashed)) continue;`
- The player: Makes a house, or makes something bigger, then walks round behind it or turns the view so that it stands before him.
- Sees: tickSight moves only what flies or floats. tickLow draws in only things up to 2 m in radius that are right by the lens. A large standing thing does neither, so it fills the picture and Zip is behind it until the player turns the view. By reading only: whether the game's own lens pulls in past made things was not checked.
- First reader's mend: For r over 2, do not draw it in to nothing. Either put it among the solids the lens keeps in front of while it covers him, or thin it as near things are thinned. Try it on the running game before choosing.
- Second reader: tickLow and tickSight both skip this thing, but I did not check what the game's own lens does about it, and the player can turn the view.

**G-OLDNUMBERS-10** · cannot tell by reading · guess · might notice · kind: Numbers in the data that outlived their model

- Where: The ordinary follow view, all through the level (src/main.ts (lines 316-317))
- Line: `CAM_BASE=zipRig&&!ZIP_OLD?.85:1.3`
- The player: Walks with the lens level.
- Sees: The lens may stand at his hips, so he covers more of the way ahead and low flowers fill the foot of the picture. The value was chosen for the 1.05 m body; the 1.75 m body used 1.3. The view has been judged by eye since, so it may be wanted as it is.
- First reader's mend: Do not change it blind. Compare .85 with about 1.2 (the same share of his height) on the RTX at both sizes, then store the chosen one as a share of ZIP_FORM.height.
- Second reader: The number is old, but the result has been judged by eye since. Leave it unless a look shows a fault.

## What the first readers found already sound

- **Painted words and marks never lie over him, over each other, or off the picture:** Speech lettered by hud-world stays inside the picture and off faces, his line, the offered words and Mira's writing. His own line is held inside the picture and above a phone's keyboard. The walk, look and keyed say signs use whole(). The get-off mark on court rides is clamped (ride-place line 195). Mira's line holds at the sides and top. The pool's ring words, hanging lines and circle keep off faces, Zip, the seal, speech and the frame's edge. The seal contest's writing is fitted to the seal's face. The Warden's lifted words are turned to the lens, sized for a phone and put out where they would cross (src/run/warden.ts lines 103-109). The name and credits are centred page text sized to the picture's height and set under him; read in code, not seen. Not opened: guide.ts bubbles and prompts, the pause mark and town-life.ts.
- **A word he says always does something he can see:** Right after the loss the whole line falls as letters. Unknown words make a puzzled letter creature. Words he lacks after the loss fall as letters. A word whose thing only stands there: he turns his head to it. 'Bigger' with no room still grows it a little. A colour said twice pops again. 'Hello cat' makes it hop. An empty answer: he looks at you. Blocked and empty lines get a line of his. An unknown word typed at the pool gets a head shake. An empty wheel held: his chest flickers. A row that makes nothing has a line. 'Ride' on the bare stone is answered. Enter during the first making's shot and in quiet pictures opens the line. A key or tap that does nothing on a ride brings back the sign for getting off.
- **Things he made and people give way:** Checked by reading: first placing in the morning (placeInView knows people, beds, gate, stream, canopy, other things); 'bigger' on standing and flying things in the morning; makeWay sliding small things aside; several followers each given a side place by the lens (placeFollowers); followers against people (9a3a338); ride set-out (met, wayOut, stepBack); where a flying mount rests; ground-animal paths; rows on the bare isle (layOn); Mira's place by him and her lenses (placeBy, shut, pastHim); the first request's lens and where the child runs to (seeBoth, goAndSee); made things in the Warden's pictures (settle, clearWay); a thing lent to the wall ride (takeThing sets inner whole).
- **Work every frame that grows with heavy or moving meshes:** play.ts `barred` and `gatherStanding` (trees and a time budget); first-run.ts near-shot look round (sliced, instances as spheres, skinned left out); play.ts `tickPlacing` people sweep (sliced); `widerSide` and `pierAt` (trees only; they skip instanced and morphing things); first-ask `barred` (boxes, then trees); the gap's tip and the town gate (morph stand-in); painted trees (wood is a plain mesh, leaves are not on the slender list); camera-grid (built once); occluders `fadeOccluders` (arithmetic per fader); program-gate (works from arrivals); mira-welcome (walls and people kept). Lantern lights: a search for `new T.PointLight` in src found only the lab scene, lightwell.ts and utter-lab.ts, so made lanterns do not each add one that way. Shadows: autoUpdate is off and redraws are asked for.
- **Every picture the game takes keeps its subject clear:** By reading: the first making's lens choice (walls, people, both subjects), the near shot on his face (16 bearings tried), the wall-way's lens choice (lensRoom), the wall ride's leap, rest, ashore and mount (go round him), getting on a ride (starts from the lens's own bearing), a drag during a ride (does not turn the hidden yaw), the talk close-in (does not come in when no way holds both), `keeps` on the ring's lean and the seal's opening, and the Gate and credits. Not checked: whether the talk close-in's wall test knows the stall.
- **His feet stand on what is drawn, and a shadow lies under him:** By reading only; nothing was run. Data and drawing agree at: the court's paving; the west rail and the north rail's west part (.965 both); the south curb (.45); the kit rails as mended today; the high stone's steps and floor (flat tops made from the same numbers); the walked isles' tops, pressed level at .118 under his soles; the water stones (I.top is both the drawn top and the ground); the Gate isle's bare ground off the path (.13). Shadow: the court, the beds' soil, the rails, the high stone, the water stones and the Gate's ground and path all take the sun's shadow, so on High his real one falls there. The wall ride paints its own shade of the rider into the water.
- **He can always get down, get back and go on:** By reading only. Rides: a steered ride lands only on ground linked to the court's middle; a loop ride outside the court returns him to where he got on; the Gate and the wall ride set him down from a ride first; the menu ends a steered ride, a loop ride and the wall ride, also from the bare stone. Leaps: a missed edge brings him back from the court, banks and stone; the closed arch rail carries him back over; a push that is blocked on a rail top hops him down; a leap or a rail top lets go once he is moved more than half a metre. Walking: standing on ground he cannot walk, any push takes him to the nearest spot he can. Waits: Mira's waits all have a limit except her last line, which waits for him on purpose; an open wheel left alone is shut; if he walks away from her she lets him be; the loose page is brought to him by the clock. The pool gives help when he is stuck. The seal's duel runs on its own beats; a lost duel sets him back and the taken words lie within reach. Gap: a weak bridge throws him back to the bank. Bare stone: the waiting thing cannot be undone from there, and \"ride\" or a push toward it takes him. Continue: in the Warden's scene it keeps the place before it, during the Gate it stands at the seal, and mid-duel at the pool.
- **Numbers in the data that outlived their model:** Zip's bubbles in guide.ts and his box and face in hud-world; the loaf on his head; the Warden, Gate and first-run eye heights; the follow zoom and in-shot tests (all ZIP_FORM or measured). Lines in town-life.ts (headTop). Court sitters who start standing, and the pool's and painted-life's sitters (hips measured or read from the body). The kit rail's 1.285 top with its bar line, and short hops onto it (the lip in kit/leap.ts). Lamp and bench feet from kit.json. The wall ride's standing place and the ride seats, measured from the model. Looks at Zip typed as 1.35 are within 7 cm of his eyes (1.42).

## Left out on purpose (the second readers: over-engineering before a first playable level)

Before a first playable level these would cost more than they give:
- One takePicture(points, places) for every lens. Mira, first-ask and play each have a tuned chooser. Only the stall boxes need sharing now, and LENS-5 can use barred() in its own file. LENS-7 and 8 have not been seen to fail.
- Making `keeps` the default in main.ts. It undoes a deliberate mend of today and touches every shot.
- A 2 s memory for refused presses in openLine. Most pictures already give way to his key, and a late opening could surprise him.
- firstHit answering instanced, skinned and morphing meshes, moving morphStand into the kit, and a static check against three's raycast. No hitch has been measured for any COST row.
- One shared list of people, faders and boxes kept by onArrivals and removals. It would touch many modules for a tick nobody has reported.
- Changing mounts in mid-air (ANSWER-4), and a ripple for a laid bridge (ANSWER-8), which risks the deck his feet stand on.

Before a first playable level, leave out: a registry of marks with ranks; pathfinding or crowd avoidance for followers and townspeople; a second live shadow for mounts before anyone has looked at High; ray tools that compare drawn and stated heights; a registry of body measurements beyond the one chest value; bending the bridge ends before measuring them; changing CAM_BASE or the arch branch without a look.

Duplicates, to land once each: CONTACT-4 = OLDNUMBERS-8; CONTACT-7 = OLDNUMBERS-1; WORDS-1 = OLDNUMBERS-3 and 4, with 5 following from it. No row was refuted outright, but CONTACT-1 is narrower than stated, and the first readers' mends for GIVEWAY-3 and CONTACT-3 would each cause a new fault.

## The first readers' own "not worth it"

- **WORDS:** Words flying from a speaker or thing to him: they last under a second and are meant to reach him. The question mark over a nonsense thing (play-making.ts 367) and a frayed thing's name or a failed phrase (dream.ts 240, 351): unclamped but brief, and part 1 of the rule can take them in passing. Mira's own box is measured as if centred while her line has an open gap (mira-welcome.ts 356): small; use air.span when that file is next open. The labels in dream/limits.ts: I did not confirm that mode is on in the first level. Any change to the offered words' layout, the Tab mark or the carried lantern: already in work.
- **ANSWER:** A word spoken into the wheel's microphone that is not on the wheel is ignored (voice only, rare). 'Smaller' said four or five times makes a speck: a floor is one number, but it is another kind of fault. Number keys at the pool while letters are flying. Words during the film, the Warden's scene and the Gate: the player is held there by design. A general panel or message for refused words: against the world's language. Any answer to grave or guarded lines: the silence is Desmic's design.
- **GIVEWAY:** Full pathfinding or crowd avoidance for townspeople: their steps are 1 to 2 m. Collisions between flying things in the air. The 35 cm spacing of several things made beside Mira under her last line: the Warden comes at that moment. The play's own loop ride (play-rides.ts) leaving its mount 2.6 m to the side without asking the ground: it is used only outside the steered area. Corner cases of a balloon lifting something in a gust.
- **COST:** Small or rare by reading: cloth strips, sashes and the town saying's cloth (few vertices, normals recomputed each frame); `tickLow` (arithmetic); per-frame vector clones in the camera's people loops; town-life `shown` walking one person's body while they hold a prop; `bender` rewriting a bridge's vertices only while it sags; first-ask's `others()` scene walks (when a shot is chosen or an answer comes, not every frame); warden.ts scene walks (on a change of shot); court-place `tidy` (when something it concerns arrives). city/wall-ride-try.ts walks the scene every 5 frames but loads only with ?wallride=1. main.ts `shotHit` serves the old game's ship; lines 1535 to 1549 looked like probe code. Not read closely: the wave's per-frame attribute uploads in wall-ride.ts, the pool's water, the cloud sea, live shadows, real-people.ts updates and people avoidance; I make no claim about their cost.
- **LENS:** Turning main.ts's `clearShotLens` and `seeSubject` on for every raw shot: they would push composed scene pictures about. Choosing the lens again every frame. Adding tests to every Warden shot: his own things are already set about 5 m to the side and made small, so `things` on every shot is not needed yet. Moving Mira, first-ask and play onto one function before the level is whole: share only the list of what stands now, and use the chooser where there is no test today (LENS-5, then LENS-7 if a look shows it). A rule for screen shapes: the vertical field is the same at every shape. The Gate's shots, and the short hop's straight lens on the wall ride.
- **CONTACT:** - A tool that casts rays at every surface and compares it with the data: the places are few and are listed here.
- Tilting his feet or the disc to a slope, or inverse kinematics for the feet: every walked place is level or nearly so.
- Moving the sun's shadow box with his height in general (the high stone at 5.95, rides over the court). By the numbers a 6 m rise shifts him about 5 m inside a box 34 by 38 m, so he stays in it; only the drop to the water stones needed SB3's mend.
- Drawing the whole shadow map every frame for rides: two figures laid in live are enough.
- The corner posts between rails (top 1.09) and the unmeasured nest wall behind the west rail: small or out of the way.
- Seen in passing, not this kind of fault: main.ts defines __vlShadowRedraw for 'when a standing thing is made', but nothing in src calls it. A made thing that casts gets its kept shadow only at the next redraw (he moves 8 m, the sun turns, somebody walks off). Worth one call from the play, in the making lane.
- **WAYBACK:** A general watchdog that decides he is stuck. A flood fill of all walkable ground at run time. Saving the exact middle of a ride or a duel. Making \"Back to safe ground\" work during the seal's duel (it closes the menu and does nothing there, on purpose by SV1-R6; he can walk, and the duel ends on its own beats). Clearing the leftover \"next ride goes over the gap\" mark when he is already riding as something is sent across (it clears itself with the next ride). A guard for Mira's model never loading beyond the lost-screen that exists.
- **OLDNUMBERS:** The face shot in first-run.ts line 106 (old heights; I found no caller: delete it or leave it). The rider height 1.25 in ride-place.ts, which only gives the lens room. The lens's many body test points, the people's default fade box and the child's 1.35 box, which are margins. Glyphs that fly to 1.05 to 1.1 m, close enough in motion. The Warden and Gate shots, tuned by eye since v5. A full body registry or automatic measuring of every prop: too much for ten numbers.
