# Fifteen ledger rows without an owner, traced by reading; and the seal's second round read

26 December 2026, written by the supervisor at 09:36. Four readers (Opus), each followed by a second reader who tried to refute every trace and mend from the code (workflow `trace-unowned-rows`, run `wf_4f67b1da-d8a`): three groups of five ledger rows that nobody was working on, and the seal builder's second round (`20f68fc`). 21 items: 15 traced, 6 not; second readers confirmed 16 and could not tell on 5. Everything here is by reading: nothing was seen on the running game, and each mend is a proposal for the builder named.

| id | traced | severity | what a player meets | second reader | where it goes |
|---|---|---|---|---|---|
| W1226-ST4-01 | no | might notice | The last stretch (lab, name and credits, court) runs at 20.8 ms median where the ride before it holds 13.9. | confirmed | the probe's one label covers lab, credits and court: JB1 labels them apart on the next walk |
| W1226-ST4-02 | yes | might notice | On a stone in the lake, Space (or the flick, or the pad's button) does nothing. | confirmed | with ST1 after the lens (leap-place.ts) |
| W1226-ST4-03 | yes | would notice | After the credits, Continue puts him at the opened seal as before the first ride, and the way on leads to the Gate, the lab and the credits again. | confirmed | with SV1 once the first minute has landed (first-run.ts is in work) |
| W1226-ST4-04 | yes | might notice | As he steps on to the stone from a boat, the boat's wing lies across the foot of the picture until he walks or turns the view. | confirmed | after the lens |
| W1226-JB1-12 | yes | would notice | Once a tapped W, A, S or D has left a letter in his open line, no later press of those keys walks him, however long it is held. | confirmed | with FW1 after its rows (dream.ts) |
| AS1226-06 | yes | might notice | As the Warden leaves, the pale arcs of the shell he raises are drawn across his body and past the edge of his hood, so his face has little to stand out against. | confirmed | with SB3 |
| AS1226-13 | yes | would notice | Two broad bearded men with the same face, topknot and green waistcoat stand on opposite sides of the court at the same time. | confirmed | with FW1 (one line) |
| AG1226-03 | no | might notice | Walking back from the arch and turning the view, the player finds a thick tan post and a rail filling the right half of the picture, with Zip not to be seen in it. | cannot tell | to look for on the next walk; not traced by reading |
| W1226-ST1-01 | yes | might notice | A look-round made while the close shot after a saying holds the picture is lost: when the shot lets go, the view is not where the player turned it. | confirmed | with ST1 after the lens |
| AS1226-05 | yes | might notice | On a big screen the pause button is a tiny green square in the corner that looks like a debug light left in the picture. | confirmed | with SB3 |
| SEAL2-1 | yes | might notice | When the tide turns to the pull, the whole paving goes dark under a sheet of water and white streaks in a single frame. | confirmed | with SB3 |
| SEAL2-2 | yes | might notice | The high wave's dark shadow is on the stone before any water is there, and it goes out in one frame while the wave still stands at full height. | confirmed | with SB3 |
| SEAL2-3 | yes | might notice | If he walks back toward the bridge while the wave stands gathered at the seal, the wave and all its water vanish in a single frame. | confirmed | with SB3 |
| SEAL2-4 | yes | might notice | At the seal, the words the door says fly to an empty spot beside him, and then appear on his ring somewhere higher. | confirmed | with SB3 (came with this round) |
| SEAL2-5 | yes | might notice | If he touched the door in one try and lost it, then in the next try the big first word is "shut", which loses, and "open" is the small one under it, although both are equally likely and he can say both. | confirmed | with SB3 |
| SEAL2-6 | no | would notice | Once, the boat he had made did not count against the high wave and he was swept, though the same words won in other rounds. | cannot tell | not traced: SB3 keeps the contest log of every round from now on |
| GW1225-01 | no | unlikely to notice | In the recording of the film, the whole picture (not only the crowd behind the laughing man) stands still for about three and a half seconds, then cuts to the next shot. | cannot tell | by reading it is the whole picture standing still in the recording, not the crowd; a stall of the page or of the recorder, not settled |
| GW1225-02 | no | unlikely to notice | A townsperson in blue and purple stands in the running water at the head of the court's channel. | cannot tell | small; by the numbers three places of the film's ring of onlookers lie in the channel's water |
| GW1225-08 | yes | might notice | A goose made bigger walks straight through townspeople who stand between it and Zip. | confirmed | with ST4 after the bridge (the kit part) and one line in FW1's play.ts |
| W1226-JB1-14 | yes | might notice | On Continue into the quiet court, the city beyond the gate shows in full colour for under half a second before the dark smoke covers it. | confirmed | with JB1 |
| AS1226-16 | no | might notice | From a distance Zip's body breaks into small highlights and his thin legs are lost against the busy paving. | cannot tell | a look task with stills for Desmic (Zip's pattern is his design); the trial is the highlight only |

## W1226-ST4-01: The last stretch (lab, name and credits, court) runs at 20.8 ms median where the ride before it holds 13.9.

**Traced:** no. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** JB1 (the probe's home part); the scenes measured are ST1's (src/lab-scene.ts) and ST4's lines in src/run/gate.ts. **Where it goes:** the probe's one label covers lab, credits and court: JB1 labels them apart on the next walk.

**Cause.** Not traced. The number is a mix. The probe sets the label 'the lab' once and never changes it, so one figure covers about 11 s of lab shot, 36 s of name and credits, and 34 s in the court. feel.json keeps only the totals, so nobody can say which part is slow.

Ruled out by reading:
(1) The city drawn behind the lab shot: lab-scene hides every other child of the scene each frame.
(2) The Gate's face animating on after the credits: it is ticked only in the phases 'gate' and 'end'.

The five long frames do fall in the court or on the way back to it. 168.4 s falls about where goHome runs. That one step brings back the town and everything put away, settles the Gate's face through 40 pose steps in one call, and opens the stones. 181.8 to 184.9 s fall after 'watermelon' is said, while the script turns the view toward the Gate (180.2 to 187.8 s).

Still possible:
- the lab's own screen: a 1024x640 canvas with shadowBlur, repainted and uploaded every frame of the shot;
- the picture of the name and credits;
- the court looking toward the Gate, with town and Gate's isle both drawn;
- other load on the processor (37 to 57 % busy in this one run).

**Proof.** tools/probes/feel-frames.mjs:237 `if (!(await until('the lab', ...))) return false; await label('the lab');` and home() (line 254 on) sets no label. quality/st4/feel-wall-home/log.txt: lab 123.1 to 133.7, home in the court 170.1, end 204.0. src/lab-scene.ts frame(): `for (const ch of g.scene.children) if (ch !== room) { ... ch.visible = false; }` then `painter?.paint(t);`, and the painter ends in `tex.needsUpdate = true`. src/first-run.ts:413 `else if (phase === 'gate' || phase === 'end') $.gateFace?.tick(dt);`. src/run/gate.ts:104 `giveBack(); o.leaveIsland?.(); gateFace?.rest(); ... $.wallAgain();`. src/city/gate-face.ts:145 `const settle = () => { for (let i = 0; i < 40; i++) step(.1); };`

**Mend proposed.** No mend to the game: the cause is not known. To split the number, two lines in tools/probes/feel-frames.mjs, home(). First line of the part: `await label('the name and credits');`. Right after the 'home in the court' check succeeds: `await label('the court after');`.

**To look at on the running game.** One timed run alone on the RTX, --from wall --to home, with the two labels. Compare 'the court after' with a court stretch before the Gate in the same run, once looking toward the Gate and once away.

**Second reader.** Confirmed as stated: the slow part is not known and the figure is a mix. In tools/probes/feel-frames.mjs the last label() call on this route is 'the lab' at line 237, and home() (from line 254) sets none. The saved log gives lab 123.1 to 133.7, name and credits to 170.1, court to 204. The long frames at page seconds 168.4, 181.8, 181.9, 184.9 and 188.6 fall at the return to the court or after it (page seconds run about 1 s behind the log). Both exclusions hold: lab-scene frame() hides every other child of the scene each frame, and the Gate's face is ticked only in the phases 'gate' and 'end'. goHome does call gateFace.rest(), which runs 40 settle steps in one call. The two labels touch only the probe, not the game. The probe file has unlanded edits in the working tree, so whoever holds it (JB1 by the task marks) should put them in. One limit: home() polls every 400 ms, so goHome's own long frame may be counted under 'the name and credits', not 'the court after'. The list of longest frames with their page seconds still shows it.

## W1226-ST4-02: On a stone in the lake, Space (or the flick, or the pad's button) does nothing.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** ST4 on the line; the file is ST1's now. **Where it goes:** with ST1 after the lens (leap-place.ts).

**Cause.** The leap knows one ground only, the court's, with its floor at LEAP_FLOOR. On ground more than 1 m below that floor it stands aside on purpose. The stones lie far below the court, so begin() reads the press and returns before the leap is ticked, and end() returns too. The press is used up and nothing is shown. Without that line the leap would lift him to the court's height.

**Proof.** src/city/leap-place.ts: `const away = () => o.standY() + o.feetOff < LEAP_FLOOR - 1;   // (task ST4) ... the leap leaves him to it, or it lifts him to the court's height`. begin(): `asked = (said ?? ask.read)(dt)` then `if (away()) { release(); wasUp = false; return false; }`. end(): `if (took || dt <= 0 || away()) return;`. The ground is built once: `buildGround({ floor: LEAP_FLOOR, rects: [LEAP_COURT], ... home: LEAP_HOME`. src/run/wall-way.ts moored(): `o.setGround?.(isle.top - .13)`.

**Mend proposed.** None proposed as exact lines. Taking away() out brings the lift to the court's height back, and a hop written straight to his y would fight the ground lift in main.ts. The honest mend is a second leap ground for the stone: its top as the floor, its walk circle as the rim, its middle as the way home, chosen while onStone.on. That is a small build of its own. The row is accepted for this landing, so leave it parked.

**To look at on the running game.** nothing

**Second reader.** leap-place.ts away() is `standY + feetOff < LEAP_FLOOR - 1`, with LEAP_FLOOR .13. begin() reads the ask, then returns false on away(); end() returns too. wall-way moored() sets the ground to the stone's top, and his logged height on the ride's water is about -44 m, so away() is always true there. The leap's ground is built once, with the court's floor, rects and home, so taking the line out would bring him up to the court. No exact mend is offered, and parking it is right: the ledger already accepts it for this landing. The file is ST1's now.

## W1226-ST4-03: After the credits, Continue puts him at the opened seal as before the first ride, and the way on leads to the Gate, the lab and the credits again.

**Traced:** yes. **Severity:** would notice. **Second reader:** confirmed. **Whose file:** SV1 on the nearest lines (JB1 wrote the comment there); nobody working on it now, no unlanded edits. **Where it goes:** with SV1 once the first minute has landed (first-run.ts is in work).

**Cause.** The row's 'the save keeps no mark for a finished level' is not right. The save does say 'end', and whatStands turns that into finished: true. comeBack never reads it. AFTER_END sends a finished game to the place 'seal', and the open-seal branch does what it does for a first-timer: it sets sealOpenAt (which calls the Gate) and builds the wall, but never calls wallAgain. Only goHome after the credits calls that, and it is what opens the stones, lets things go out over the water again and lets the gap be bridged. The comment on AFTER_END says it stood only until it was decided what follows the game's name. The free city has since been built.

**Proof.** src/run/keeping.ts:66 `finished = saved.at === 'end', place = finished ? AFTER_END : saved.at`. src/worlds/first-words-progress.ts:30 `export const AFTER_END: LevelPlace = 'seal';`. src/run/resume.ts:47-48 `if (s.seal === 'open') { $.sealOpenAt = $.t; $.later(.4, $.wallBuild);`, with no use of s.finished in comeBack. src/run/gate.ts:104 (goHome) `$.sealOpenAt = -1; ... $.wallAgain();`, its only caller. src/first-run.ts:409 calls `$.toGate()` only while `$.sealOpenAt >= 0`.

**Mend proposed.** src/run/resume.ts:48, replace `$.sealOpenAt = $.t; $.later(.4, $.wallBuild);` with `$.sealOpenAt = s.finished ? -1 : $.t; $.later(.4, () => { $.wallBuild(); if (s.finished) $.wallAgain(); });`. The order matters: wallAgain opens the stones on the ride that wallBuild makes. The review's extra entry to mark the Gate as passed is not needed: a search of src found nothing that reads `$.passed`.

**To look at on the running game.** Finish, reload, Continue. Walk on past the seal: no Gate comes. Say a thing at the edge: it waits, and the stones stand in the lake. Say 'bridge' at the gap from the court. Also look at what stands on the Gate's isle: its sleeping face is put there by the Gate's own scene, so after a reload the old arch may stand there instead.

**Second reader.** The cause holds. whatStands() sets finished for a save at 'end' and maps the place to AFTER_END = 'seal'. comeBack() never reads s.finished; it sets sealOpenAt = $.t and builds the wall. first-run.ts:409 then calls toGate once the wall no longer holds and he walks past F.end.onto or speaks. wallAgain has one caller, goHome in gate.ts. The mend works by the code. sealOpenAt = -1 is the value goHome leaves, and its other readers (the drift shot in first-run, wall-way's refreshes, onSaid) all test >= 0. wallBuild makes the ride synchronously, so wallAgain straight after it opens the stones, sets `again` and opens the gap's bridging; if the ride cannot be built, `ride?.` is safe. Nothing in src reads $.passed. keepFrom keeps such a save at 'end', so later Continues stay finished. src/run/resume.ts has no unlanded edits and is on no working builder's list. He still comes back at the seal's ground (2.5, -41.4), not in the court where the credits leave him, which is acceptable. Not settled by reading: what stands on the Gate's isle after a reload.

## W1226-ST4-04: As he steps on to the stone from a boat, the boat's wing lies across the foot of the picture until he walks or turns the view.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** ST4 on the lines; the file is ST1's now, so ST1 puts it in. **Where it goes:** after the lens.

**Cause.** The boat, his landing spot and the lens all lie on one line out from the middle of the stone. He lands 1.7 m inside the edge, facing the middle, and the lens ends 4.6 m behind him, about 2.9 m outside the edge. The boat waits there, its place .7 m plus half its fitted width out from the edge. The lens therefore hangs over the boat. This was mended only for things that tow him: asideOf() moves those 3.3 m round the edge, and the other branch, for things he stands on, never uses it.

**Proof.** src/city/wall-ride.ts:566 `s.a = I.a + da / l * (I.r + fit.wide * .5 + BARE_ISLE.moor)` and :568 `sur.at(I.a + da / l * (I.r - BARE_ISLE.land), ...)`, the same bearing. The hop's lens: `v2.copy(land).addScaledVector(v, -H.lens.back).addScaledVector(worldUp, H.lens.up)`. src/worlds/first-words-bare-isle.ts: `land: 1.7, moor: .7`, `aside: 3.3`, `lens: { back: 4.6, up: 2.0, ahead: 3.5 }`. wall-ride.ts:399 `what towed him waits a little way round the edge: the lens stands behind him, where it would fill the picture`; :483, inside `if (F.kind === 'towed')`, `if (off) v.add(asideOf());`; :613 moorAt adds it only for `fit?.kind === 'towed'`.

**Mend proposed.** Let the boat drift round the edge while he hops, by moving the seat itself, so its waiting place, the ring and getting on again all follow. src/city/wall-ride.ts, first line inside the branch `else if (phase === 'hop' || phase === 'moored') {`, before `seat.tick`: `if (phase === 'hop' && fit!.kind !== 'towed') { const w = Math.atan2(s.b - stone!.b, s.a - stone!.a) + dt / BARE_ISLE.hop * BARE_ISLE.aside / stone!.r, r = Math.hypot(s.a - stone!.a, s.b - stone!.b); s.a = stone!.a + Math.cos(w) * r; s.b = stone!.b + Math.sin(w) * r; }`. Not run.

**To look at on the running game.** Land on both stones on a boat, at 1920x1080 and 844x390. Check that the foot of the picture is clear, that the sideways drift reads as a boat swinging to rest, that 3.3 m is enough for its wings, and that walking to it and E both take him on again.

**Second reader.** The cause holds. On touch the seat is put at I.r + fit.wide*.5 + .7 on the bearing from the stone's middle, and `land` is on the same bearing 1.7 m inside. The hop's lens ends 4.6 m behind him, so 2.9 m outside the edge and 2 m up, over the boat. asideOf() is added only for 'towed' (pose, moorAt). ST4's own notes report the same picture. The mend is sound by the code: seat.tick with pace 0 rebuilds seat.pos from s.a and s.b, so moorAt, onStone.at, the ring and mount() all follow the moved seat. hopFrom, land and the lens are fixed before the drift, so his jump does not change. The turn is aside/r, about 34 degrees on the large stone and 45 on the small, which puts the boat's middle roughly 4.4 m to the side of the lens line. That it clears the wings, and looks like a boat swinging to rest, has to be seen on the running game. The boat keeps its old heading while it drifts; adding the same angle to s.nose and s.way would keep its nose to the stone if the drift looks odd. No feature is removed. wall-ride.ts is ST1's now.

## W1226-JB1-12: Once a tapped W, A, S or D has left a letter in his open line, no later press of those keys walks him, however long it is held.

**Traced:** yes. **Severity:** would notice. **Second reader:** confirmed. **Whose file:** SB3 on the nearest lines; FW1 has unlanded edits in the same file, so FW1 puts it in. **Where it goes:** with FW1 after its rows (dream.ts).

**Cause.** The run's flood of letters came from the script. Its walk pushes a key for 260 ms, or 130 ms when near, and the line needs 260 ms of holding before it takes a key as a step, so every push was typed. JB1's later walk (build b-43a60de5106c) found that held keys do walk him while the line is empty.

A real fault is left behind it. The hold counts only when the line is empty. One quick tap types a 'w', and after that a held W is just one more letter. The stills show it: later presses of 1.5 s and 2.5 s added letters and moved him nowhere. The way out is the arrow keys, Escape, or rubbing the letters out.

**Proof.** tools/probes/lib/player.mjs steer: `await sleep(d > 2 ? 260 : 130); for (const k of ks) await page.keyboard.up(k)`. src/kit/say-line.ts maybeStep: `if (/^Key[WASD]$/.test(e.code) && !input.value && !e.repeat ...) { ... step = window.setTimeout(() => toStep(key, code), 260); }`. toStep: `if (!open || down !== code || input.value.toLowerCase() !== key.toLowerCase()) return;`. tools/probes/jb1-arch.mjs:11 `await key('w', 1500); ... await key('w', 2500);`. quality/jb1/reh-f7c7e7e/3-wasd-typed.jpg: stills 02 to 04, same place, more letters. TASK-JB1-NOTES.md:174 `W, A, S, D at the morning's start walk him, also while his empty line is open (... not tried with letters already in the line)`.

**Mend proposed.** src/kit/say-line.ts, three small changes, so that a line holding nothing but walking letters still gives way to a held one. (1) Before toStep add `const onlySteps = () => /^[wasd]+$/i.test(input.value);`. (2) In toStep replace `input.value.toLowerCase() !== key.toLowerCase()` with `input.value.toLowerCase() !== key.toLowerCase() && !onlySteps()`. (3) In maybeStep replace `!input.value` with `(!input.value || onlySteps())`. In the keydown handler's e.repeat line, replace `input.value.toLowerCase() === e.key.toLowerCase()` with `(input.value.toLowerCase() === e.key.toLowerCase() || onlySteps())`. The stray letters are rubbed out and he walks; words with any other letter are untouched. The price: someone typing 'was' or 'sad' who holds one of its letters for a quarter of a second loses those letters.

**To look at on the running game.** At the morning's start with the line open: tap W twice, then hold W for a second. The letters should go and he should walk. Then type 'was' and 'sad' at an ordinary pace: they should stay.

**Second reader.** The cause holds. maybeStep starts its 260 ms clock only when `!input.value`, and toStep and the repeat branch both need the line to equal the one key. So with any letter already in the line, a held W, A, S or D is only typed. The probe's steer pushes keys for 260 or 130 ms, which explains the script's flood of letters, and its later 1.5 s and 2.5 s holds then met a line that was not empty. The mend works: onlySteps() in all three places lets a held key clear the line, set walking, blur the input and send the key on to the game; later taps then go to the game, because again() refuses letters while walking is true. Ordinary short presses are cleared by keyup or by the next key. The price is larger than stated: it covers the opening letters of any word that begins with these letters, not only 'was' and 'sad'. A slow typist who holds the 'a' of 'water', 'sand' or 'dawn' for 260 ms loses what is typed so far and starts walking. That is the same kind of price the first letter already pays today. FW1 has unlanded edits in this file, so FW1 puts it in.

## AS1226-06: As the Warden leaves, the pale arcs of the shell he raises are drawn across his body and past the edge of his hood, so his face has little to stand out against.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** nobody working on it now (nearest marks TS4, ST2 and AF1 in trap-place.ts and warden-leaves.ts). **Where it goes:** with SB3.

**Cause.** The arches are not the court's. They are the white arcs of the Warden's own shell, closing between Zip and him in the last shot of his scene ('leaves'). That is designed (the shell comes up behind his hand). The lens stands behind Zip, inside the shell, and the Warden stands well outside it, so every look at him goes through the shell. The shader fades its arcs in three cases only: when the lens is close to them, when the lens is past the shell, and when the shell opens. Nothing keeps them off his head. The lens is placed from wherever Zip stands, so which arc falls on the head changes from run to run and no fixed lens number can clear it. In Astra's opening sheet he is clear at 8 s, the bright closing edge crosses his chest and shoulder at 10 and 12 s, and arcs run beside and over the hood's edge at 14 and 16 s. The second half of the row (pale robe, pale halo, pale sky) is a matter of light. I did not trace it and the mend does not touch it.

**Proof.** src/worlds/first-words-aftermath.ts, exits.lake: `lens: { from: [-1.7, 1.25, -3.3], look: [.5, 3.2, 4], lookEnd: [.4, 3, 4], fov: 54 }`, `way: [{ at: 0, to: [.9, -3.2, 17] } ... { at: 5.9, to: [1.7, -3.4, 22.6] }`, `shell: { from: 2.34, start: .5, shut: 4.9 }`. src/worlds/first-words-pieces.ts:59: `centre: [.3, 2.6], radius: 6.2`, so the shell's lake side is at about z 8.8 and he is at z 17 to 22.6. src/run/warden-leaves.ts, leave(): `trap?.close(() => k, X.shell.from)`. src/city/trap-place.ts:82-84: `float past = dot(normalize(vW - uC), uCam - vW); al *= 1. - smoothstep(0., .5, past);` / `float near = smoothstep(.8, 3.2, distance(uCam, vW));` / `gl_FragColor = vec4(col, min(al, 1.) * near * (1. - uOpen));`. Picture: quality/listening/astra-20261226/opening-sheet.jpg, 8 to 18 s.

**Mend proposed.** Keep the shell and thin its arcs softly only on the line from the lens to his head, only in this shot.
(1) src/city/trap-place.ts, in the uniforms, after `uCam: { value: new T.Vector3() },` add: `uFace: { value: new T.Vector4(0, 0, 0, 0) },`
(2) same file, in the fragment shader's declarations add: `uniform vec4 uFace;`
(3) same file, replace the last shader line with:
`float aside = mix(1., smoothstep(.09, .15, length(cross(V, normalize(uFace.xyz - uCam)))), uFace.w);   // his face stays clear as it closes
 gl_FragColor = vec4(col, min(al, 1.) * near * aside * (1. - uOpen)); }`
(4) src/run/warden-leaves.ts, tick(), just before `if (trap && uT) {`: `if (W && m) { W.head.getWorldPosition(c); ((m.material as T.ShaderMaterial).uniforms.uFace.value as T.Vector4).set(c.x, c.y, c.z, 1 - sm(goT, X.fade, X.fade + 1.2)); }`
(5) same file, first thing in end(): `if (shell) ((shell.material as T.ShaderMaterial).uniforms.uFace.value as T.Vector4).w = 0;`
The two angles (.09 and .15 rad) are reckoned from the size of his hood in the sheet and are to be set by eye.

**To look at on the running game.** The 'leaves' shot at 1920x1080 and 844x390, with Zip at two different places. Look whether the soft gap in the arcs reads as natural or as a hole, whether .09/.15 fit the hood, and whether his face then stands out enough or the pale-on-pale light still needs its own work.

**Second reader.** Cause holds. first-words-aftermath.ts exits.lake puts the lens about 3.3 m from Zip, inside the shell, with the Warden at z 17 to 22.6, outside it. trap-place.ts lines 82-84 fade the arcs only for a lens past the shell, for wall close to the lens, or when it opens; nothing knows about his head. opening-sheet.jpg (looked at) shows him clear at 8 s, the bright closing edge over his shoulder at 10 and 12 s, and arcs beside the hood at 14 and 16 s. The ribs crowd and touch the hood rather than run across the face itself.

The mend works on paper. V is the reversed line from lens to wall, so length(cross) is the sine of the angle to his head. uFace.w = 0 leaves the shader exactly as now, for play and for the other exit after end(). W.head exists (warden-figure.ts:194) and follows the head bone. `c`, `m`, `sm` and `X.fade` are all in scope at that line. warden.ts:268 calls leaves.end(), so the weight is cleared. Sheet scale: at fov 54, .09 rad is about 24 px in a 480 px tile and the hood is about 20 px in radius, so the angles are sensible.

The shell, its closing and its red line all stay. The one cost is a soft gap in the bright closing edge as it passes the hood, to be judged by eye. The pale-on-pale half of the row stays open. No working builder has either file.

**Mend after the second reading.** As proposed. If the gap reads as a hole, thin instead of clearing: use mix(.25, 1., smoothstep(.09, .15, ...)) in place of the bare smoothstep.

## AS1226-13: Two broad bearded men with the same face, topknot and green waistcoat stand on opposite sides of the court at the same time.

**Traced:** yes. **Severity:** would notice. **Second reader:** confirmed. **Whose file:** FW1 (src/people/town-people.ts; the two lines themselves carry AN4 and CT1). **Where it goes:** with FW1 (one line).

**Cause.** They are the same model, 'topknot' (the broad bearded man in an open vest over a cream shirt). The court's morning uses him twice: chatB, arguing about roses on the east side, and floorB, on the seat round the great tree on the west side. floorB was meant to be set apart by tint 12, but that tint does not take his waistcoat out of green. The model's vest is a dull teal-green (I read the colour map from public/characters/topknot.glb: about #3f625c). Turned by tint 12 it lands in the palette's green band, where the shader greys it, and comes out near #5a5e55, still a dull green. The casting check cannot see this, because CLOTH_HUES.topknot leaves the vest's own hue (about .42 to .50) out of its list. The rule that two of one model must differ also applies only within 4 m, and these two stand about 12 m apart. I did not see big-05.jpg itself (it is not in the repo folder the row names); the pair is identified from the cast and the model.

**Proof.** src/people/town-people.ts, FOLK_CAST: `chatB: { who: 'topknot', tint: 0, size: 1, idle: 'ConvB', ...TOWN_MOVES.chatB }` and `floorB: { who: 'topknot', tint: 12, size: 1.05 }`; TOWN_TINTS[12] is `[-.22, .9, .93]`; `topknot: [[.125, .34], [.208, .3], [.042, .3], [.792, .26]]` has no entry near .45; CASTING `apart: 4`. Places: src/worlds/first-words-town.ts:135 `chatB: { at: [6.0, -1.6], face: 1.8 }`; src/worlds/first-words-court-acting.ts `{ key: 'floorB', seed: 152, at: [-5.92, .88], ... rep: 'seat' }`. Green greyed, not turned away: src/people/real-people.ts:145 `hsv.y = mix(hsv.y, min(hsv.y, GS), gk)`, with PEOPLE_PALETTE.green `[.19, .43]` in people-acting.ts:53. The model's look: authoring/concepts/out/57-younger-townspeople-chatgpt-20261220.txt, no. 3.

**Mend proposed.** src/people/town-people.ts, FOLK_CAST: change `floorB: { who: 'topknot', tint: 12, size: 1.05 }` to `floorB: { who: 'topknot', tint: 3, size: 1.05 }`. Tint 3 (`[.5, .7, .9]`) turns the vest to a muted wine (about #5d484d) and the cream shirt to pale blue (about #b7cfda). By my reckoning it passes tintFits and `differ` (hue half a circle apart, size .05 apart). The face, beard and topknot stay the same; if that still reads as a twin, the next step is another model for floorB.

**To look at on the running game.** One still of the court with both men in view, to see that the wine waistcoat and blue shirt read as another man and suit the painting.

**Second reader.** Cause holds. A search of src finds 'topknot' cast in the court only as chatB (tint 0, at 6.0, -1.6) and floorB (tint 12, at -5.92, .88), about 12 m apart, so CASTING.apart (4 m) never compares them. I read the colour map in topknot.glb myself: the cloth has a large teal-green share at hue .40 to .50, which CLOTH_HUES.topknot leaves out. Run through the shader's own sums, tint 12 turns #3f625c into #5a5f55, still a dull green. The still big-05.jpg is not in the report's folder, so the pair is identified by casting, not by picture. floorB is seated, not standing.

The mend holds. Tint 3 gives #5d484d (muted wine) for the vest and about #c3cfe0 (pale blue) for the cream shirt. It passes tintFits: the only hue landing in the green band is .292, at saturation .18, under .2. It also passes differ (hue .5 apart, size .05 apart). Tint 3 is also worn by 'stall', 'stroll3' and 'friendA', but on other models. No feature is lost. FW1 has unlanded edits in this file (the child's row, not this line), so FW1 should make the change.

## AG1226-03: Walking back from the arch and turning the view, the player finds a thick tan post and a rail filling the right half of the picture, with Zip not to be seen in it.

**Traced:** no. **Severity:** might notice. **Second reader:** cannot tell. **Whose file:** src/main.ts is ST1's; src/city/town-shapes.ts and its data (mark TN1): nobody working on it now. **Where it goes:** to look for on the next walk; not traced by reading.

**Cause.** Not traced: I could not say which object the post is. In step-019.png the post, a horizontal bar and a smooth teal-green pane fill the right half. Zip cannot be seen in the frame, although the ledger says he stayed in view when JB1 looked. The trace puts Zip at (4.25, -5.72), and the picture came after a drag of 180 px with him standing still.

Ruled out: a directed shot (none was on; it was the follow view after a drag).

Still possible: (a) The town gate's east wall. Zip stood right beside it (x 3.22 to 4.34, z -5.45 to -3.35), and this stone is deliberately not solid for the lens. It should thin only within 1.0 to 1.5 m of the lens or close to the line to Zip, so a wall beside that line stays whole. The bar and the teal pane are not explained by it. (b) Some other piece near the gate that is not solid for the lens. (c) The lens was brought in to his head, which would explain why he is missing: he is faded out when the lens is within .85 m. No later commit touches the gate, way-dress.ts or camera-class.ts; the two later commits to main.ts are about other things.

**Proof.** quality/agy1-20261226/trace.md: `step 18 ... at 4.25,-5.72`, `dragged to look (180, 0)`, `step 19 ... at 4.25,-5.72`. src/worlds/first-words-town-shapes.ts: `piers: [..., { x: [3.22, 4.34], z: [-5.45, -3.35], h: 3 }]` with the comment `Never among the camera's solids: the lens passes through this stone, which thins for it` and `near: [1.0, 1.5], side: [.25, .8]`. src/city/town-shapes.ts: `m.userData.noCameraBlock = true` and `clearSight(m, 'dither', { near: G.near, side: G.side })`. src/main.ts:511, fadeZipNear: `k=T.MathUtils.smoothstep(d,.85,1.45)`.

**Mend proposed.** none proposed: the object and the lens's distance are not known, and changing the gate's thinning or the lens's collision on a guess could spoil the walk through the gate.

**To look at on the running game.** Put Zip at (4.25, -5.72) in the morning at 844x390 and turn the view all the way round. Where the post fills the picture, read `__vlDebug.camState` (dist, slip, shoulder) and `__vlDebug.camHit()`, and cast a ray through the post to get the object's name. If dist is under about 1.5 the lens was pushed in to him; if it is about 3 to 5 the post is something the lens is allowed to pass that does not thin out.

**Second reader.** The still step-019.png does show the fault: a thick ochre post, a rail at right angles to it and teal panes fill the right half, and Zip is not in the picture. Nothing in the code names the object.

The first reader's candidate (a), the gate's east wall, looks unlikely. authoring/props/town/build_shapes.py paints that stone lilac, slate, blush, cream and ember, with plum bars about 4.9 m up. It has no teal panes and no level rail at head height. So the post is probably another piece. Proposing no mend is right.

What would settle it: Zip at (4.25, -5.72) at 844x390, turn the view all the way round, cast a ray through the post for the mesh's name and its noCameraBlock flag, and read __vlDebug.camState.dist to see whether the lens was pushed in to his head (he fades out under .85 m).

## W1226-ST1-01: A look-round made while the close shot after a saying holds the picture is lost: when the shot lets go, the view is not where the player turned it.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** ST1 (src/main.ts). **Where it goes:** with ST1 after the lens.

**Cause.** A drag still changes the player's yaw and pitch while a shot is on, but the shot draws its own picture, so nothing is seen. When the shot ends, main.ts overwrites yaw and pitch with the values saved as the shot began. If the shot eased in, it then takes the yaw from the shot's picture instead. The turn made in between is dropped either way. It happens on the ordinary path, because Zip has not moved 3 m: the shot after a saying ends by itself while he stands still.

**Proof.** src/main.ts:1455, pointermove: `yaw-=(e.clientX-dragging.x)*.004*lookK;pitch=...` with no check for a shot. main.ts:675 as a shot begins: `preShot.yaw=yaw;preShot.pitch=pitch;`. main.ts:674 as it ends: `else{yaw=preShot.yaw;pitch=preShot.pitch;zoom=preShot.zoom;if(!shotWasCut){const D=...;viewFromShot(D?.pos??camera.position,D?.look??look)}`, and viewFromShot (main.ts:613-615) sets `yaw=a` from the picture. The saying's shot comes this way: src/first-run.ts, faceNow: `return maker?.frameMaking?.(faceV) ? faceV : null;`, and src/city/play.ts frameShots ends it on `z.distanceToSquared(origin) > .16 || elapsed > ... MAKING.end`.

**Mend proposed.** src/main.ts:674, in the else branch, carry the player's own turn over. Replace `else{yaw=preShot.yaw;pitch=preShot.pitch;zoom=preShot.zoom;if(!shotWasCut){` with `else{const his=yaw-preShot.yaw;/* what he turned while the shot held the picture */yaw=preShot.yaw;zoom=preShot.zoom;if(!shotWasCut){`, and just after that inner block closes (after the CM2 comment `a shot that eased in leaves him the way it looks */`, before the else's own `}`) add `yaw+=his`. Leaving out `pitch=preShot.pitch;` keeps his tilt. A scene that names its own view at the end (viewBack) still wins, because it is applied afterwards.

**To look at on the running game.** One saying at 1920x1080 with a slow drag during its shot: the turn and tilt should be there when the shot lets go, with no jump. Then the same during Mira's look at the page, whose shot lets go in the eased way.

**Second reader.** Cause holds. main.ts:1455 (and the hands' look at 1025) changes yaw and pitch during a shot. Line 675 saves them as the shot begins and then returns before the follow camera is drawn. Line 674 puts the saved values back if Zip is within 3 m, and viewFromShot then replaces yaw for an eased shot. Either way the turn is lost. ST1's notes (line 143) saw a turn of .11 rad go back.

The mend works as far as it goes: the saved yaw is still there to subtract, viewBack is applied later and still wins, and the viewFromShot behaviour stays when nobody dragged.

Two cautions. First, yaw - preShot.yaw carries every change made during the shot, not only his drag: glanceAtGoal runs before the shot branch, and walking up to 3 m can turn yaw at line 902. Second, dropping `pitch=preShot.pitch` likewise keeps a tilt from the arrow's own turn. Both are small, but a test on a drag made since the shot began keeps the mend to its purpose. The file is ST1's.

**Mend after the second reading.** For ST1, in src/main.ts. In line 675's `if(fresh){...}` also save the time: `preShot.t=elapsed` (add `t:0` to preShot at line 538). In line 674's else branch: `const mine=lastDragT>preShot.t,his=mine?yaw-preShot.yaw:0;yaw=preShot.yaw;if(!mine)pitch=preShot.pitch;zoom=preShot.zoom;if(!shotWasCut){...as now...}yaw+=his`. With no drag, everything stays exactly as today.

## AS1226-05: On a big screen the pause button is a tiny green square in the corner that looks like a debug light left in the picture.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** nobody working on it now (src/style.css; the rule is from task P1-H1). **Where it goes:** with SB3.

**Cause.** It is the pause button in its designed look, a mark of the lab's console. Its size is written in fixed pixels, 30 by 24 with an 11 px sign. That suits a phone 390 px high (about 6 % of the height), but at 1080 it is about 2 % of the height, and in the 960x540 recording only about 15 by 12 px. No other rule makes it larger on a big screen.

**Proof.** src/style.css:641: `.hud-world #pause{width:30px;height:24px;padding:0;border-radius:3px;border:1px solid #1fdc6a88;background:#021a0cc8;color:#b8ffd4;font:700 11px/22px ui-monospace,...`, with the comment above it `pause stays, small, as a mark of the lab's console (the title's look) in the corner`. Place: `.top{top:12px;right:12px}`. Picture: opening-sheet.jpg at 20 s, top right corner.

**Mend proposed.** Keep the mark and size it by the screen's height, as the pause card already is; a phone keeps exactly today's size. src/style.css:641: change `width:30px;height:24px;` to `width:max(30px,4.6vh);height:max(24px,3.7vh);` and `font:700 11px/22px ui-monospace` to `font:700 max(11px,1.7vh)/max(22px,3.5vh) ui-monospace`. At 1080 that is about 50 by 40 px with an 18 px sign. So that the Skip mark still sits under it, src/style.css:647: change `top:44px;` to `top:max(44px,5.2vh);`.

**To look at on the running game.** One still at 1920x1080 and one at 844x390: at 1080 it should read as a pause button, and on the phone nothing should change.

**Second reader.** Cause holds. style.css:641 fixes the mark at 30x24 px with an 11 px sign, and I found no rule that enlarges it on a big screen. It is the designed lab-console mark, and the mend keeps that.

The sums work. At 844x390, 4.6vh is 18 px, 3.7vh is 14 px and 1.7vh is 6.6 px, so max() leaves the phone exactly as it is. At 1080 CSS px high it becomes about 50x40 with an 18 px sign.

Two small points. The Skip mark at 5.2vh (56 px) leaves only 4 px under a pause mark that ends at 52 px, against 8 px today. And vh counts CSS pixels: a 1920x1080 laptop set to 125 or 150 % scaling has a page of only about 700 to 860 px, so there the mark grows only slightly. No working builder has style.css.

**Mend after the second reading.** As proposed, but give the Skip mark `top:max(44px,calc(20px + 3.7vh))` so the 8 px gap stays at every size (60 px at 1080; 44 px on the phone).

## SEAL2-1: When the tide turns to the pull, the whole paving goes dark under a sheet of water and white streaks in a single frame.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** SB3 / DU1 lines; not in the list of files being worked on now. **Where it goes:** with SB3.

**Cause.** This is the same kind of jump TIDE-1 mended for the high tide, but in the pull. The pull's gather starts with the water already at its full 4.5 m and the wet stone at full strength, straight after the boat's low tide has drawn home to nothing. It also happens when the pull follows a lost pull. It is older than this round, whose ramp covers only `lead`, and `lead` is not drawn for the pull. It meets everyone who says "boat" first.

**Proof.** src/city/seal-contest.ts:101 `if (id === 'pull') { film = part === 'gather' ? mix(PLACE.out + .6, 0, e) : 0; wet = part === 'gather' ? 1 : part === 'run' ? 1 : 1 - k; ...`. At k=0 this gives film = 4.5 and wet = 1. Line 98: the low tide's home ends at F = 0. Line 112 writes both values straight to the stone (`S.film.value = film; S.wet.value = wet`). settle() at 248-250 goes to 'gather' at once.

**Mend proposed.** src/city/seal-contest.ts:101, the two gather values only: `film = part === 'gather' ? mix(PLACE.out + .6, 0, e) * ease(Math.min(1, k * 8)) : 0; wet = part === 'gather' ? ease(Math.min(1, k * 8)) : part === 'run' ? 1 : 1 - k;`. The water then runs out over the stone in about half a second and draws back as now. The rules do not read the front during the pull's gather.

**To look at on the running game.** One look at the first half second of the pull after a boat. The builder's look at the pull reported no fault, so how strong the jump reads is open. That it is one frame is certain from the code.

**Second reader.** Followed in src/city/seal-contest.ts. The low tide's home ends with the sheet at 0. settle() then calls go('gather') directly, with no fade. The next frame draws the pull's gather at k near 0, where line 101 gives film = 4.5 and wet = 1. Line 112 writes both straight to the shader, which paints the whole wet paving and its white lanes (lines 73, 78-79). `lead` is hidden for the pull (line 104), so TIDE-1's ramp does not reach it. A lost pull ends its home at wet 0 and jumps the same way. One softening: after the low tide the stone is already damp and dark (damp = 1), so the jump shows mostly as the thin film plus the white streaks, not bare stone going dark. The mend holds: k*8 is about 0.6 s at the usual 5 s gather, and the shader cross-fades damp to wet through (1 - wet). front = film is read during the pull's gather only by Zip's look; the page flies and the run uses its own 9*k0. No designed picture is removed. The file has no unlanded edits and is not on the builders' list.

## SEAL2-2: The high wave's dark shadow is on the stone before any water is there, and it goes out in one frame while the wave still stands at full height.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** SB3 / ST3 lines; not in the list of files being worked on now. **Where it goes:** with SB3.

**Cause.** The shadow is simply on or off. At the first frame of the gather it covers 1.5 m at full strength. Before this round the sheet (1.6 m at once) covered it. Now the sheet starts at 0 and runs out over about 0.6 s, so a bare dark patch shows first. If he is typing, the gather runs at a quarter speed and the patch leads by up to about 2.5 s. At the first frame of the way home the shadow drops from 4.5 m to nothing, while the wave is still at full height and takes a third of the way home to fall.

**Proof.** src/city/seal-contest.ts:100 `shade = part === 'gather' ? mix(1.5, PLACE.out + .6, e) : part === 'run' ? PLACE.out + .6 : 0;`. Line 112 `S.shade.value = shade; S.shadeK.value = shade ? 1 : 0`. Line 104 `lead = ... * (part === 'gather' ? ease(Math.min(1, k * 8)) ...`. Line 99 gives the wave's height on the way home as `Math.max(0, 1 - k * 3)`.

**Mend proposed.** Line 100: `shade = part === 'gather' ? mix(1.5, PLACE.out + .6, e) : PLACE.out + .6; }`. Line 112: `S.shadeK.value = shade ? (part === 'gather' ? ease(Math.min(1, k * 8)) : part === 'home' ? Math.max(0, 1 - k * 3) : 1) : 0;`. The shadow then comes with the sheet and goes with the wave.

**To look at on the running game.** Stills about 0.05 s apart at the first half second of the high tide and at the moment it turns home.

**Second reader.** Line 100 gives shade = 1.5 at the first frame of the gather and 0 on the first frame of home, and line 112 makes shadeK a plain 1 or 0. The sheet now starts at 0 through ease(k*8), so the shadow leads it. The wave's height on the way home is 1 - k*3 over TIDE.home 3.2 s, so it stands for about 1.1 s after its shadow has gone. At quarter speed the lead is about 2.5 s, as said. The mend is sound: shade is still 0 for the low tide and the pull, so shadeK stays 0 there; at home it reaches 0 at k = 1/3, together with the wave. The rules read neither value. The shadow falling ahead of the wave is a designed tell (header, line 13), and the mend keeps it. The file is not a working builder's.

## SEAL2-3: If he walks back toward the bridge while the wave stands gathered at the seal, the wave and all its water vanish in a single frame.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** DU1 / ST3 lines; not in the list of files being worked on now. **Where it goes:** with SB3.

**Cause.** When the round is called off, the water is switched off instead of laid down. That happens when he is more than 7.2 m from the seal, when a scene takes the lens, or when a grave word is said. The wave stands waiting at the end of its gather until he does something, so a player who steps back to think meets this easily: the limit is about z -40.5, on the bridge's end. It is older than this round.

**Proof.** src/city/seal-contest.ts:310 `if (!may && !deed && !result && part !== 'last' && part !== 'home') { if (part !== 'away') { go('away'); ... tide.set(null); ...`. Line 91 set(null): `wave.set(0, 0, 0); sheet.visible = crumbs.visible = false; ... shadeK ... film ... wet.value = 0`. Line 309 `near` is `< SEAL.near` (7.2, worlds/first-words-inward.ts:120).

**Mend proposed.** At the start of line 310's block, before `if (part !== 'away')`: `if (part === 'gather' && t > 0) { t = Math.max(0, Math.min(t, gatherSecs()) - dt * 4); tide.set({ id: shape, part: 'gather', k: t / gatherSecs(), height }); tide.tick(dt); return; }`. The gather runs backward in at most about 1.3 s at the usual length (2.5 s after several losses), using this round's own ramp, and then it is away as now. SEAL2-1 and SEAL2-2 make the pull and the shadow fold the same way. A tide already running would still be cut.

**To look at on the running game.** Whether the seal is in the picture as he crosses 7.2 m. It is when he walks toward the lens or has turned the view.

**Second reader.** The cause holds. Line 310 goes to 'away' and calls tide.set(null), which zeroes wave, sheet, film, wet and shade at once (line 91). The gather waits at k = 1 until he acts, and the limit is z about -40.5 (-47.7 + 7.2), only about 2.3 m behind the dry spot where a tide sets him down. The mend works for walking away: k runs back to 0 and it resumes if he returns. As written it has a side effect. It also folds when a scene or film takes the lens, so the water stays in the shot for 1.3 to 2.5 s. __vlZipLook(null) is then called that much later, inside the scene, where it can clear a look the scene has set. Until then Zip keeps looking at the seal while he walks off. For the pull, running back draws the film out over the stone again and then snaps it in within about 0.15 s: better than one frame, but it needs a look.

**Mend after the second reading.** Fold only when no scene has the lens, and let go of his look when the fold starts. At the start of line 310's block: `if (part === 'gather' && t > 0 && !scene) { win().__vlZipLook?.(null); t = Math.max(0, Math.min(t, gatherSecs()) - dt * 4); tide.set({ id: shape, part: 'gather', k: t / gatherSecs(), height }); tide.tick(dt); return; }`. Scenes keep today's cut. Land it after SEAL2-1 and SEAL2-2.

## SEAL2-4: At the seal, the words the door says fly to an empty spot beside him, and then appear on his ring somewhere higher.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** SB3 for the changed angle; inward-ring.ts is not in the list of files being worked on now. **Where it goes:** with SB3 (came with this round).

**Cause.** This round moved his newest word on the ring from angle .1 to .5 while the seal argues. The place that words fly to is still written as angle .1. The gap is about .15 of the picture's height: roughly 55 px at 844x390 and 160 px at 1920x1080. All seven of the door's words do it, at the moment the scene turns on.

**Proof.** src/kit/inward-ring.ts:133 `a0 = lead ? .5 : .1`. Line 210 `frontAt() { return beads.has(newest) && board.visible ? world(Math.cos(.1) * .3, 0) : null; }`. src/city/inward-place.ts:251 `flyGlyph(w, ..., () => ring.frontAt() ?? ...)`.

**Mend proposed.** src/kit/inward-ring.ts:210: `frontAt() { const e = beads.get(newest); return e && board.visible ? e.p.getWorldPosition(new T.Vector3()) : null; },`. It is then right at the pool and at the seal, whatever the ring's size.

**To look at on the running game.** Nothing for the cause. One look at the door being touched, to confirm the words now land on the ring.

**Second reader.** The cause holds. inward-ring.ts:133 puts the newest word at angle .5 while `lead` is on, but frontAt (line 210) still returns a fixed (cos .1 * .3, 0). The newest pearl is at about R * sin(.5) = .12 to .16 of the view's height, so the gap is as stated. It shows for lines touched while the seal's argument is on; before that the ring is closed, frontAt is null and the words go to his chest. The proposed mend would bring a new fault. inward-place.ts reads the target every frame (`to = f.to()`), and each landed word becomes the newest bead, which is born at angle a0 - .22 and eases up. The door's words land every .16 s, so the target of every word still in the air would jump back by about .06 of the view's height each time, and most visibly near the end of the flight. The file is not a working builder's.

**Mend after the second reading.** Keep a steady target and only use the right angle. src/kit/inward-ring.ts:210: `frontAt() { const a = api.lead ? .5 : .1; return beads.has(newest) && board.visible ? world(Math.cos(a) * .3, Math.sin(a) * .3) : null; },`. At the pool this moves the target by only .03.

## SEAL2-5: If he touched the door in one try and lost it, then in the next try the big first word is "shut", which loses, and "open" is the small one under it, although both are equally likely and he can say both.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** SB3; inward-place.ts is not in the list of files being worked on now. **Where it goes:** with SB3.

**Cause.** WORDS-1 was mended for a "shut" he cannot say. Here he can say it. The first sayable word leads by its place in the list, and a tie goes to the pair read first, "stays shut". I ran the game's own word rules (ngram, seal-duel, inward-rules; no game). One try was lost, then the door was touched in the second try and nothing said. In the third try, after "stays", the offer is `shut2 open2`, both sayable. At the pool, tied words are all given the large size; at the seal only the first is. It can still be won by a tap, the key or typing, or by touching the door again.

**Proof.** src/city/inward-place.ts:464 `firstOwn = api.offers ? ghosts.findIndex(x => x.usable) : -1`. Line 465 `rank: firstOwn >= 0 ? (i === firstOwn ? 0 : Math.max(1, x.rank)) : !api.forceOpen && first(x) ? 0 : x.rank`. src/kit/inward-ring.ts:186 `const f = gh.rank === 0 ? first0 : L.other` (.094 against .062).

**Mend proposed.** src/city/inward-place.ts:465, treat ties as the pool does: `rank: firstOwn >= 0 ? (x.usable && x.count === ghosts[firstOwn].count ? 0 : Math.max(1, x.rank)) : ...`. Both words are then large, one under the other. The rows are .122 apart, so they do not touch. Order and key numbers stay.

**To look at on the running game.** The two large words at 844x390: whether the lower one now lies on the woman on the seat.

**Second reader.** Followed by hand through seal-duel.ts, ngram.ts and seal-place.ts. A lost first try teaches his engine 'stays shut' once. In the second try, a door touched before the seal says 'stays' teaches 'stays open' twice. The seal then goes on from its own 'stays' to 'shut' (3 against 2) and teaches 'stays shut' a second time. In the third try, after 'stays', his offer is shut 2, open 2, and ngram.ts:66 puts the pair read first ahead, which is shut. Both words are still among the ribbon's last 8, so both are sayable, and inward-place.ts:465 makes only the first one large. If the door is touched after 'stays' instead, open leads 2 to 1, so this is one timing, not every such try. The mend does what the pool's `first` already does with ties, and `topmost` still finds one first row. The .122 row step clears two words of .094. It changes no counts and gives away no answer. One cost is real: SB3's notes say his small second word already touches the seated woman's face at 844, and at .094 it will cover more of her. Look at that still before landing. inward-place.ts is not a working builder's.

## SEAL2-6: Once, the boat he had made did not count against the high wave and he was swept, though the same words won in other rounds.

**Traced:** no. **Severity:** would notice. **Second reader:** cannot tell. **Whose file:** ST3 / DU1 lines; not in the list of files being worked on now. **Where it goes:** not traced: SB3 keeps the contest log of every round from now on.

**Cause.** Not traced: that run's log was not kept.

Ruled out by reading:
- The verdict on a boat is fixed. Its rule has no height, so a high wave never comes over it, and any winning thing on the stone is chosen before a losing one. A lost tide therefore means the boat was not among the things counted.
- The lost frog and the kite cannot outvote it.
- "boat" does not run out as a word in that test start.
- The boat exists in the same frame the line is sent, so the wave does not slip past while it is on its way.

Still possible: where it had drifted. A floating thing counts only within 6.5 m to a side. Gusts come at random every 8 to 13 s, and each moves its resting place 1.77 m in a direction that depends on the clock. After every lost try the seal writes for 3.8 s. A boat made in that time is moved aside, up to 4.9 m left of the middle, and let go there. 4.9 + 1.77 = 6.67 m, just past the limit. It needs the boat to be moved nearly all the way and a gust to the left, which is why the same words could differ. In the script's timing it would seldom get that far, so this is a candidate and not the answer. ST3 saw the same kind of loss once, past the seal's foot, and widened the limits.

**Proof.** src/city/seal-contest.ts:152 `by = ... ['hover', 'float'].includes($.modeOf(x)) ? d > -4 && d < PLACE.south + 3 && Math.abs(h.x - midX) < 6.5 : onStone(h, 1.6)`. Line 219 `on = over || !$.riding && !!ink && !deed && ...`. Line 228 `midX - Math.min(4.9, 3.9 + .5 * i + ...)`. Line 225 `m.body.home.copy(m.holder.position)` as it is let go. Line 249: a loss writes for 3.4 s. src/kit/thing-world.ts:59 `gustT = 8 + Math.random() * 5`. Line 76 `b.home.addScaledVector(gustDir, wind * dt * .5)`. worlds/first-words-seal-contest.ts:96 (`ride` has no `reach`), 142 and 152.

**Mend proposed.** None proposed as the cure until a log shows it. If the log names the frog or the kite at the lost tide, the smallest change is the side limit on line 152, `< 6.5` to `< 8.5`, so that what he made beside the stone still counts after a gust.

**To look at on the running game.** The contest's own log from a lost round (`__vlPlay.contest.log`). Its 'swept' entry names the thing the tide was judged on; also note the boat's x and z at that moment. To provoke it, say "boat" within a second of the seal starting to write after a loss, then wait for a gust before the wave runs.

**Second reader.** The code rules out the simple causes, as the reader says. The boat's `ride` rule for the high tide has no reach, so it is never topped, and judgeAll takes any winning thing before a losing one. A loss therefore means the boat was not in standing() when meet() ran. The drift sums are right: a gust moves a floating thing's home by about 1.77 m, parking puts it at most 4.9 m left of the middle, and the side limit in `by` is 6.5, giving 6.67. That needs the largest parking offset and a gust almost straight to the left, so it is possible but not shown to be what happened. Another opening the item does not rule out: the wave judges once (judged = true). A boat that arrives after that moment, or whose x.t is still under its arrival time, is not counted, though the hold while typing makes this unlikely. To settle it: __vlPlay.contest.log from a lost round (the order and times of 'made', 'comes' and 'swept', and the thing named there), plus the boat's x, z and age at the 'swept' entry. Do not land the wider limit as the cure before that.

## GW1225-01: In the recording of the film, the whole picture (not only the crowd behind the laughing man) stands still for about three and a half seconds, then cuts to the next shot.

**Traced:** no. **Severity:** unlikely to notice. **Second reader:** cannot tell. **Whose file:** ST1 (src/opening-film.ts); FW1 (src/film/cast.ts). **Where it goes:** by reading it is the whole picture standing still in the recording, not the crowd; a stall of the page or of the recorder, not settled.

**Cause.** Not a fault of the crowd's acting. I compared the recording frame by frame: from 43.67 to 47.33 s of piece 1 every pixel is the same (difference 0.000 to 0.008), including the lens and the laughing man, and then it cuts straight to the next shot. In the code the lens is still moving in that shot until film second 44.0, and the crowd's walk is a separate thing, so nothing in the film can hold only the crowd. The film clock takes at most .25 s per frame, so one long stall in the game would have carried on where it stopped (about 40.65). Instead the clock had run on about 3.6 s while the picture stood. That points to frames lost by the recorder or never shown on the screen. The same file has about ten other still stretches (for example 56.5 to 58.7 and 53.1 to 54.3), and JB1's notes say older frames came back after newer ones in it. Still possible: the game kept stepping while its pictures were not reaching the screen on a loaded PC. Reading cannot separate that from the recorder.

**Proof.** src/opening-film.ts:95 `const dt = lastE < 0 ? 0 : Math.min(.25, Math.max(0, elapsed - lastE)); lastE = elapsed; t += dt;`. src/worlds/first-words-film.ts:161 `{ id: 'glass', from: 34.0, keys: [` and :171 `{ id: 'wait', from: 44.0, keys: [` (the glass shot's last lens key is at 44.0). Measured on quality/jb1/tonight-a4d7ab4/bellweather-a4d7ab4-1-game-0-to-120.mp4 (15 frames a second): no change from 43.67 to 47.33 s. The cut there is film 44.0, so the recording runs 3.3 s behind the film and the frozen frame is about film 40.4.

**Mend proposed.** none proposed: nothing in the game's code is shown to be at fault. The row can close if film seconds 40 to 44 are seen moving once on the RTX.

**To look at on the running game.** Watch film seconds 38 to 45 once on the RTX without a recorder: the lens and the crowd should both move throughout.

**Second reader.** The code part holds. opening-film.ts:95 caps the film clock at .25 s a frame, so one long stall would carry on where it stopped. The glass shot's lens keys run to 44.0, so nothing in the film can hold the crowd alone. I did not re-measure the recording (no ffmpeg here). Lost recorder frames fit, but so does a game that kept stepping while its picture was not drawn or not shown, and reading cannot separate the two. What settles it: film seconds 38 to 45 watched once on the RTX without a recorder, with the console open for errors. Proposing no mend is right.

## GW1225-02: A townsperson in blue and purple stands in the running water at the head of the court's channel.

**Traced:** no. **Severity:** unlikely to notice. **Second reader:** cannot tell. **Whose file:** nobody working on it now (first-words-film.ts, marks FM1); the walk-off is FW1's (src/city/play.ts). **Where it goes:** small; by the numbers three places of the film's ring of onlookers lie in the channel's water.

**Cause.** Who it was is not settled. By data nobody of the court's own scene stands in the channel at 1:11: rider 1.6 m from its middle line, child .8, old woman .9, glass man .87 (the water is .95 wide, so .48 to each side). Two places in the film's ring of onlookers do lie in the water: number 6 at (1.54, 4.37), .18 m from the middle line, and number 7 at (2.29, 5.35), .10 m. Number 3 at (-3.59, 3.04) is .38 m from it. The film's people are not removed at the hand-over: they walk off until they are out of sight (createTillUnseen), over any ground the game calls walkable. If the recording's 3.3 s lag still held, 1:11 is about 4 s into play, so the likeliest person is one of those onlookers on the way out, but I did not identify them. Walking on the channel is intended (its bed file says everybody here walks on the water). Its surface is only 2 cm above the people's floor, so 'sunk to the lower legs' is not explained by the heights alone; the raised edge in front of the feet may add to it. A made person's place at (-6.6, 3.1) is also in the channel, but at its far end, and that person is not in the town yet.

**Proof.** src/worlds/first-words-court-garden.ts:27 `path: [[4.75, 7.35], ... [3.72, 6.95], [2.7, 5.55], [1.1, 4.25], [-.6, 4.15], ...` (y .15, width .95). src/worlds/first-words-film.ts:107 `ring: [... [6, 1.15, 3.0], [7, 1.5, 3.5], ...` placed round (-1.2, 5.6) by src/film/cast.ts, with cast.ts:37 `const GROUND = .13;`. src/city/play.ts:311 `const crowd = createTillUnseen({ pace: 2.1 ... open: (x, z) => o.walkable(x, z)`. src/worlds/first-words-court-bed.ts:47 `Everybody here walks on the water; the children do it for the rounds`.

**Mend proposed.** none proposed: the person is not identified. If the look shows a film onlooker standing there, the data move is `[6, 1.5, 2.4], [7, 1.7, 3.0]` in `ring` (worked out: .86 m and .92 m from the channel's middle line, at least 1.6 m from the child, rider, old woman and onlookers 8 and 12). It changes two people in the film's framed shots, so those must be looked at first.

**To look at on the running game.** In the first 6 s after the hand-over, the name and position of whoever is within .5 m of the channel's line, above all near x 1 to 4.7, z 4 to 7.4, and a still of their feet.

**Second reader.** I recomputed the ring round (-1.2, 5.6). Number 6 stands at (1.54, 4.37), .18 m from the channel's middle line; number 7 at (2.29, 5.35), .10 m; number 3 is .38 m from it. All three are inside the .95 m wide water. After the hand-over they walk off over walkable ground (till-unseen.ts). So film onlookers do stand in the water, but nothing shows that the person at 1:11 is one of them. Walking on the water is designed (first-words-court-bed.ts, COURT_WATER_STEPS), so standing there is not a fault in itself; only the 'sunk' look would be. What settles it: the name, position and a still of the feet in the first 6 s after the hand-over. The parked data move does clear the channel (.86 and .92 m) but changes framed film shots, so it should stay parked.

## GW1225-08: A goose made bigger walks straight through townspeople who stand between it and Zip.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** nobody working on it now (src/kit/thing-world.ts, marks ST4); the caller's line is FW1's (src/city/play.ts). **Where it goes:** with ST4 after the bridge (the kit part) and one line in FW1's play.ts.

**Cause.** A made thing of the kind that follows (the goose is one) walks in a straight line toward Zip each frame until 1.3 m from him. That step looks at no person and no other thing, and its stopping distance does not grow with the thing's size, so a goose made 1.8 times bigger or more overlaps whoever is on the line, or beside Zip. People are looked at only when a thing is first placed, and 'bigger' skips the search for a clear place for things that follow. The code shows that nothing prevents it; that it happened to this woman at 2:16 rests on JB1's stills.

**Proof.** src/kit/thing-world.ts:80-82 `if (b.mode === 'follow') { const off = b.offset ?? zero, dx = walker.x + off.x - p.x, dz = walker.z + off.z - p.z, d = Math.hypot(dx, dz), want = 1.3 + (b.offset ? 0 : 0); if (d > want) { const sp = Math.min(3.4, (d - want) * 2.2); p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; ...`. src/city/play-making.ts:311 `if (a === 'bigger' && $.placed() && $.riding?.m !== m && m.body.mode !== 'follow') {`. src/worlds/first-words-lexicon.ts:18 lists goose under 'follows'. src/city/play.ts:140 thingWorld({...}) is given no people.

**Mend proposed.** Three small lines, not run. (1) src/kit/thing-world.ts, in WorldOpts: `/** people a following thing walks round */ people?: () => { x: number; z: number }[];`. (2) After line 82, inside the follow block: `for (const q of o.people?.() ?? []) { const ex = p.x - q.x, ez = p.z - q.z, e = Math.hypot(ex, ez), room = Math.min(1.6, b.radius) + .3; if (e < room && e > .01) { const k = Math.min(1, dt * 6) * (room - e) / e; p.x += ex * k; p.z += ez * k; } }`. (3) src/city/play.ts:141, in the thingWorld options: `people: () => [...folkGo.values()],` (the positions tickFolk already keeps twice a second; it holds hidden people too, so filter by `shown` if a goose is seen shying from nobody). The goose keeps following and is not stopped. If a person stands exactly on its line it may stall behind them until Zip moves.

**To look at on the running game.** Say 'goose', then 'bigger', walk past the people in the court and see that it goes round them, does not jitter, and still reaches him.

**Second reader.** The cause holds. In thing-world.ts the follow step is a straight line to 1.3 m from him, with no test of people and no use of the body's radius. play-making.ts:311 leaves following things out of the clear-place search, and thingWorld in play.ts:140 is given no people. The mend works in principle: Zip is not in the people list and made things carry no userData.person, so the goose is not pushed off him or off itself. One part is wrong as written. folkGo is filled from every object with userData.person, hidden ones included (film cast who have walked off, people waiting for their scene), and keeps their last places, so the goose would shy from nobody. The filter for shown people belongs in from the start, not only if it is noticed. Positions refresh twice a second, so a walking person is dodged a little late; the smoothing covers that. thing-world.ts is free; the line in play.ts is FW1's.

**Mend after the second reading.** Keep parts (1) and (2). Part (3), for FW1 in src/city/play.ts, in the thingWorld options: `people: () => (folkAll ?? []).filter(shown).flatMap(f => folkGo.get(f) ?? []),` (`shown` is at play.ts:177; both are only read at tick time, so declaration order is no problem).

## W1226-JB1-14: On Continue into the quiet court, the city beyond the gate shows in full colour for under half a second before the dark smoke covers it.

**Traced:** yes. **Severity:** might notice. **Second reader:** confirmed. **Whose file:** nobody working on it now (way-out.ts, resume.ts marks SV1); src/main.ts is ST1's, src/first-run.ts FW1's. **Where it goes:** with JB1.

**Cause.** The smoke curtain that hides the city beyond the gate is not there in the first frames. Continue puts the saved state back as the title's dark lifts, and only then builds the dark's smoke and its two wings as new materials with new programs. The game keeps anything added after its first picture undrawn until its program has linked, on purpose, so as not to stall. For those frames the far city is open to view and still coloured, because the draining of colour leaves the far ground alone. In JB1's frames k-21 to k-23 the court is already grey and the shell is up while the roofs beyond are coloured; from k-24 the smoke stands there. I found no fade-in on the smoke that could explain it instead. In ordinary play the same building happens during the Warden's scene. That it was not seen at 1920x1080 is probably timing; the code has no size condition. The holding itself was read, not measured on the running game.

**Proof.** src/title-first.ts:32 `act(g => lab.lifted(() => { if (saved) g.resume(saved.at); })); /* ... the saved game begins as the dark lifts, not behind it */`. src/run/resume.ts comeBack `p?.putBack?.(s)`, leading to src/city/play-loss.ts:75 `$.setupProblems(); $.setupSources();`. src/city/play-problems.ts:207 `if (p.id === 'dark') vis = darkVeil(p);`. src/city/way-out.ts:258 `if (m && m !== dressed) dressDark(m);`, :70 `m.needsUpdate = true; spreadDark(m);`, :80 `q.name = 'dark-over-the-beds'; ... root.add(q)`. src/main.ts:1248 `default 'adds': only things added after the first picture are held until linked`. src/kit/program-gate.ts:22 `const HOLD = 1 << 30; // a layer no camera sees` and :108 `d.layers.mask = HOLD`.

**Mend proposed.** none proposed as exact lines: the right place is a choice between builders' files. The smallest direction is to let the dark finish lifting on Continue only when the gate holds nothing (`window.__vlGate.stats.heldNow === 0 && stats.queue === 0`), with a short upper limit. FS1-R13 deliberately starts the saved game as the dark lifts, so that must stay; only the last part of the lift would wait. Do not turn the gate off: that swaps the flash for a stall.

**To look at on the running game.** Continue into the quiet court at 844x390 and 1920x1080, a still every frame for the first second, with `__vlGate.stats.heldNow` beside each. Once with `gate=0`: if this trace is right the flash goes and a short stall comes instead.

**Second reader.** The cause holds by the code and by JB1's sheet (1-title-844-continue.jpg): in k-21 to k-23 the court is already grey and the shell is up, while red roofs show through the gate; in k-24 the smoke stands there whole, with no fade. The smoke and its wings are new ShaderMaterials added after the first picture, and program-gate.ts holds such things on layer 30 until linked, compiling one program a frame. It was read, not measured with heldNow. One correction: the saved state is put back while the screen is still black, not as it lifts. src/film/lab-first.ts:184-185 (`lifted`) calls begin(), then waits for quick frames, eight at most, and only then fades the black over 1.1 s. Eight frames are too few for the gate. So the mend has one clear place, in a file no working builder holds, and needs nothing in main.ts, first-run.ts or way-out.ts.

**Mend after the second reading.** src/film/lab-first.ts, not run. In `lifted`, let only the second wait (after begin()) also last while the gate holds something, 1.5 s at most. Add `const held = () => { const s = (window as any).__vlGate?.stats; return !!s && (s.heldNow > 0 || s.queue > 0); };`. Give `calm` a last parameter `more = () => false` and make its test `if ((quick < 3 && now - t0 < ms && ++n < most) || (more() && now - t0 < 1500)) requestAnimationFrame(look); else then();`. Call the second one as `calm(2500, 8, () => lab.lifting(), held)`. The saved game still begins where it does now (FS1-R13); only the lift waits. Check that the black does not feel long at 844x390 and 1920x1080.

## AS1226-16: From a distance Zip's body breaks into small highlights and his thin legs are lost against the busy paving.

**Traced:** no. **Severity:** might notice. **Second reader:** cannot tell. **Whose file:** nobody working on it now (marks ZM1). **Where it goes:** a look task with stills for Desmic (Zip's pattern is his design); the trial is the highlight only.

**Cause.** Partly traced. The ledger's note that the fine pattern keeps its full contrast at every distance is not right: the fine cells first grow (up to four times) and then fade out with distance. What does not ease with distance is the rest: the sun's sharp highlight on the bumpy surface, the moving glint, and the two-tone of light and dark plates. The surface bumps are calmed only as far as the cells are visible, so when the cells fade far off, the older plates' bumps return at full strength and the highlight catches them. That is a good candidate for the small highlights, but reading cannot show how much each part contributes, or whether the picture's own smoothing already evens the bumps out. The legs being lost is a matter of light and dark against the paving, which code cannot settle. Related open rows: ZM1-R21, ZM1-R24, ZM1-D4.

**Proof.** src/kit/cell-skin.ts:71 `float sz = clamp(log2(max(px * 3.4 / .0026, 1.)), 0., 2.)`. :72 `float cellK = (1. - smoothstep(.24, .62, px / SC)) * ...` (the cells fade). :74 `float calm = vCellF.x * cellK; normal = normalize(mix(normal, nonPerturbedNormal, calm * .75));` (calming goes to nothing with them). :151 `float sp = pow(max(dot(normal, ...), 0.), 46.); totalEmissiveRadiance += directionalLights[0].color * sp * (.10 + .34 * up) * ... * .32 * cShim;` (no distance in it). :149 `float glint = crest * cShim * ...` (none either).

**Mend proposed.** A trial, not run; it leaves the pattern as it is near by. After line 68 add `float farK = smoothstep(.0035, .010, px);`. In line 74 change `calm * .75));` to `max(calm * .75, farK * .7)));`. In line 151 change `* .32 * cShim; }` to `* .32 * cShim * (1. - .8 * farK); }`. The two thresholds are guesses to be judged by eye. It does nothing for the legs.

**To look at on the running game.** Stills of Zip at 1.5, 4 and 8 m on the court's paving, 844x390 and 1920x1080 on the RTX, before and after, plus one with only the highlight line off, to see which part makes the specks. Desmic should see the pair, since the fine pattern is his wish.

**Second reader.** The code reading holds: cellK fades the cells with px, calm goes with it at line 74, and the highlight (line 151) and glint have no distance term. Whether these make the specks Astra saw needs stills; so do the legs. The trial mend has a real fault. Its farK term in line 74 flattens the plates' relief exactly where the cells are gone, which works against open rows ZM1-R24 and ZM1-R21 ('his back goes pale and flat at the play's distance'); calm was tied to cellK to cure that. By my arithmetic px at about 4 m passes the upper threshold on a 390-line screen at pixel ratio 1, so phones would get the full flattening at normal play distance. Line 74 also runs on Low, which has no cells. The per-plate tilt added to the normal later in the shader (the `tilt` block) is another source of specks that the mend does not reach. What settles it: stills at 1.5, 4 and 8 m with the highlight line off, then with the tilt off.

**Mend after the second reading.** Leave line 74 alone. Try only the highlight: after line 68 `float farK = smoothstep(.0035, .010, px);` and in line 151 `* .32 * cShim * (1. - .8 * farK); }`. Stills before and after for Desmic. It keeps the plates and the fine pattern, and does nothing for the legs.

## Read and found sound

Read and found sound: the save itself (src/run/keeping.ts) records a finished level as 'end' and never goes back to an earlier place. The empty line does give a held W, A, S or D to the walk, and the arrow keys always walk. The leap's stand-aside on low ground does what it was written for. The lab shot hides the rest of the world, and the Gate's face is not animated after the credits. For ST4-01 to ST4-04 and JB1-12, no commit or unlanded edit seen in the files named had already mended the fault. Nothing was run; every mend here is by reading only.

All by reading; nothing was run. I looked at two pictures, Astra's opening sheet and step-019.png.

- The shell: the timing, direction and closing edge of its rise are as designed. It already fades close to the lens and beyond it.
- The lens hand-over (kit/lens-glide.ts): sound for these rows. It only lays a move over the game's own lens and does not touch the player's yaw. The loss in W1226-ST1-01 is in main.ts alone.
- A shot that ends after Zip has moved more than 3 m, or that names its own view at the end, gives the view back as intended.
- The cloth tint: each person gets their own colour value, and the shader turns and greys the cloth as written. The fault in AS1226-13 is the tint chosen and the vest hue missing from the table, not the drawing.
- The other people cast twice from one model in the court are given different tints. I did not check their colours one by one.
- The pause mark is hidden during letterboxed shots and comes back on a touch, as designed.

By reading. The word rules were also run in a scratch script; no game was started.

1. **The painter: no fault found.**
- The new fade applies only while a line is leaving, so a line that stays is drawn as before.
- New words under the same speaker make a new line, so nothing is rewritten mid-fade.
- All rows and choices fade together. The stroke is at about 23% as the words reach nothing and is gone at .55 s; the choices' words go by .5 s.
- A line cut short with its shot draws nothing.
- A line asked for again while it leaves comes back whole in one frame. It did so before this change too.

2. **Lines stepping back, and `api.offers`: no fault found.**
- In six runs of the rules, the door's line stepped back only when its words were on his ribbon, and "open" was then always still sayable when "stays" came.
- When its words have fallen off the ribbon, the line and its E mark come back.
- The value is worked out afresh every frame with the same test the ring uses to show words, so the seal leans when words are shown and not otherwise. It is false between tries, after a win and after a set-back.

3. **Key numbers: no fault found.** The number drawn, the key and the tap all use the word's place in the list. Only the row it is drawn in changed, so a key picks the word it is shown beside. The numbers can now read 2 above 1, and a word he cannot say carries none.

4. **The ring's sizes: no fault found.** `lead` holds until the ring has closed. Leftover offered words are gone in about .25 s and the ring takes about .45 s, so nothing large reaches the next round or the pool.

5. **The tide's ramp: `lead` itself is sound.**
- It meets 0 at both ends for low to high, high to high and the closing line, and joins the run smoothly.
- The rules still read the unchanged front.
- The faults left beside it are SEAL2-1, -2 and -3.

6. **The odd loss: not traced.** See SEAL2-6.

Read and found sound: the film clock and the glass and wait shots; the crowd's walk-off in the film; the places of the court's own people (none in the channel); the colour drain on Continue (it is immediate, not eased); the smoke's visibility rule (no fade-in); the program gate, which does what it says; the placing of made things, which does look at people; the near-to-far fading of Zip's fine cells. No file was changed and no game was run. None of the five rows was found already mended by a later commit in the files I read.

## 26 December 12:12: the seal's rows of the second reading, built (supervisor, from SB3's third report)

Landing with this note, seen on the RTX at High, muted: SEAL2-4 as proposed (the flying words end at his newest word on the ring; seen at 1920x1080 only); SEAL2-5 as proposed, with an addition of SB3's: the reader's worry was right, the lower large word lay on the seated woman's face at both sizes, so when two or more words are on offer at the seal they stand .075 of the frame's height higher (`src/kit/inward-ring.ts`); her face is clear at both sizes; SEAL2-1 and SEAL2-2 as proposed (the pull's water spreads in over about half a second; both sizes; the shadow's fading on the way home was not studied separately); SEAL2-3 as proposed (when he walks off, the high tide and the pull lie down in about 1.1 s and go; when he comes back they gather afresh; both sizes). **SEAL2-6 stays open:** the odd boat loss did not come back in four contests (boat then lily, kite then boat, both sizes); the contest's log now writes a `met` line at each tide (every thing standing, its place, its distance from the seal's foot, its age, how long it needs, what was counted), so the next time it happens it can be traced. HANDS-3 of the ride's reading (E at the pool while he is carried) is in `near()` of `src/city/inward-place.ts`, so neither the key nor the E mark answers while he rides; seen twice at 844x390 on a kite's loop (the word "ride" came from the play's own hook there; the E presses were real); not seen at the seal or at 1920x1080.
