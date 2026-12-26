# Readers over two landings: the way back over the gap (05a6fa1) and the dark on Continue (cce3d48)

**Since then (26 Dec, 14:42).** BACK-1, BACK-2 and BACK-4 are mended, seen running by ST4 at both sizes and landed in `9a3a338`. BACK-3 is with RD1 (written, its look queued). JB1 mended CONTINUE-2 and proved CONTINUE-3 a different way (the thumb at the lifting of the dark); CONTINUE-1 stays as it is on JB1's advice: the mend left the way back dark for 4.5 to 6 s on the RTX.

26 December 2026, written by the supervisor at 11:45. One reader (Opus) per landing read the commit as landed; a second reader then tried to refute each finding from the landed code (workflow `read-two-landings-back-and-continue`, run `wf_b155287f-917`). 7 findings: 7 confirmed, 0 refuted, 0 cannot tell. All by reading: nothing here was seen on the running game. BACK is the way back over the gap, CONTINUE is the dark on Continue.

| id | severity | what a player meets | second reader |
|---|---|---|---|
| BACK-1 | would notice | "bigger", "smaller", "ride" (also "go", "up", "hop", "climb") said while his bridge lies over the gap swells it, shrinks it or takes it away, and he walks on air where it was. | confirmed |
| BACK-2 | might notice | Painting the bridge while it lies over the gap ("blue", "paint the bridge red", "make it gold") changes its shape, and his feet sink into it. | confirmed |
| BACK-3 | might notice | A paper or noodle bridge said from the far side gives way at his first step on it and throws him right over the gap to the court. | confirmed |
| BACK-4 | might notice | After closing the finished game and pressing Continue he wakes past the gap, and "bridge" said there again does nothing for the gap: he cannot walk home. | confirmed |
| CONTINUE-1 | might notice | After changing the graphics quality in play, the page comes back straight into the court with no dark, so the city beyond the gate can still show bare before its smoke. | confirmed |
| CONTINUE-2 | unlikely to notice | On the visit where the game measures a newly changed graphics card, Continue still has no dark, and the city beyond can show bare. | confirmed |
| CONTINUE-3 | unlikely to notice | On a phone, after a late Continue, a thumb put down to walk before or just as the court appears does not walk him; it turns the view instead until it is lifted and put down again. | confirmed |

## BACK-1: "bigger", "smaller", "ride" (also "go", "up", "hop", "climb") said while his bridge lies over the gap swells it, shrinks it or takes it away, and he walks on air where it was.

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** After the credits, whenever the bridge over the gap is the last thing he made, or he names it ("make the bridge bigger", "ride the bridge"). It is the last thing made on every crossing until he says something else, so "go" or "ride" said as he sets off is enough. By reading only.

**What the player meets.** "smaller": the bridge draws in to about a third of its length and hangs in the middle of the gap, and he can still walk the whole gap on nothing. "bigger": it grows to about 11 m, equally thick in every direction, over both banks, and he walks inside it, because the deck he stands on keeps its old height. "ride" or "go": the bridge jumps under his feet, carries him round and stays where the ride ends; the gap is then empty to look at and still solid to walk on. The "bigger" and "smaller" fault in play-making.ts is older than this landing, but the bridge now stays for good, so it can be met at any time.

**Proof (first reader).** 05a6fa1. src/city/play-making.ts line 304 on: `if (a === 'bigger' || a === 'smaller') { for (const m of t.members) { ...` and line 312 `m.grow = { from: now, to, t: 0, dur: ... }`, with no test for the thing that lies over the gap; the act ends in `$.startRide(t);`. src/city/play.ts line 808 then writes one size on all three axes: `m.holder.scale.setScalar((m.grow.from + ...) * e)`, over the three sizes layBridge gave it (src/city/ride-place.ts line 307: `ts = new T.Vector3(s.x * k, s.y * clamp(k, .8, 1.35), s.z * wide)`). tickBridge in state 'open' never writes place or size again. src/city/play-rides.ts startRide only refuses `riding || onStone.on || !courtHis()`; tickRide does `R.m.holder.position.set(p.x, p.y, p.z)`. src/city/gap-again.ts line 13: `const lies = () => { const B = $.ridePlace.bridge; return !!B && !B.t.gone && !B.weak; };` stays true all the while, so the ground of gapWay.lie and the deck's floor stay. The ride words: src/worlds/first-words-play-making.ts PLAY_ACTS `ride: 'ride', hop: 'ride', climb: 'ride', mount: 'ride', board: 'ride', go: 'ride'`.

**Where.** `src/city/play-making.ts` line 293

**Smallest mend (first reader).** In act(), directly after `let t = lastMade!;   // (task QM1, QM1-R2)`, add:
    if (a !== 'many' && $.ridesOn && $.ridePlace.spans(t)) {   // what lies over the gap holds its place and its size; "ride" is for an older thing by him that carries
      const z = o.zip(), u = a === 'ride' ? $.things.slice().reverse().find(q => q !== t && !q.gone && (q.props.carries ?? 0) >= .5 && Math.hypot(z.x - q.members[0].holder.position.x, z.z - q.members[0].holder.position.z) < 9) : undefined;
      if (!u) { for (const m of t.members) m.creature?.pulse(); sfx.hmm(); return; }
      t = u;
    }
"many", undo and every act on a thing that does not lie over the gap stay as they are.

**Second reader.** Read in 05a6fa1. act() has no test for the thing that lies over the gap. "bigger"/"smaller" set m.grow, and play.ts line 808 writes holder.scale.setScalar for every member whatever its body mode. tickBridge in state 'open' only bends the mesh and lifts his feet from the deck measured once, so it never puts size or place back. "ride"/"go"/"up" reach act() through said.ts line 202 and talk.change. startRide does not refuse the bridge, and begin()/tickRide move its holder. Meanwhile ridePlace.bridge stays set, t.gone is false, and gapAgain.lies() stays true, so gapWay's discs and the deck floor stay: he walks on air. One detail differs. While $.placed() holds, "bigger" also asks placeFor for a new spot and slides the bridge there (m.slide), so it may leave the gap altogether instead of swelling over both banks. That is the same fault or worse. The mend works: spans(t) is true only for the laid bridge in 'lies' or 'open', spans(null) is safe, sfx.hmm exists, and undo and "many" are untouched. It also applies inside the level after the crossing, because the bridge stays 'open' there. That costs nothing designed: "ride" still goes to an older thing that carries.

## BACK-2: Painting the bridge while it lies over the gap ("blue", "paint the bridge red", "make it gold") changes its shape, and his feet sink into it.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** After the credits, when a colour, a stuff or a glow is said to the painted bridge that lies there. New with this landing: talk.ts only hears such lines while every word is his, and in the level the gap is crossed before that. By reading only.

**What the player meets.** The bridge pops to a different shape: as thick and as wide as it was stretched long. The deck he walks on keeps the old height, so his feet and shins go into it. How much depends on how far the thing was stretched to reach over the gap; the short ones (log, plank) change most.

**Proof (first reader).** 05a6fa1. src/city/talk.ts change(): `const now = mm.grow?.to ?? mm.holder.scale.x; mm.grow = { from: now * .8, to: now, t: 0, dur: .45 };` takes the x size alone, and src/city/play.ts line 808 `m.holder.scale.setScalar(...)` writes it on all three axes. The laid bridge has three different ones (src/city/ride-place.ts line 307: `ts = new T.Vector3(s.x * k, s.y * clamp(k, .8, 1.35), s.z * wide)`), and its deck height was measured once, as it came down (ride-place.ts lines 316 to 320).

**Where.** `src/city/talk.ts`

**Smallest mend (first reader).** In change(), replace `const now = mm.grow?.to ?? mm.holder.scale.x; mm.grow = { from: now * .8, to: now, t: 0, dur: .45 };` with:
        const now = mm.grow?.to ?? mm.holder.scale.x, hs = mm.holder.scale; if (Math.abs(hs.x - hs.y) + Math.abs(hs.x - hs.z) < 1e-3) mm.grow = { from: now * .8, to: now, t: 0, dur: .45 };   // (what lies over the gap is drawn out one way: it takes the colour and keeps its shape)
The colour and the burst of light stay; only the pop in size is left out for the laid bridge.

**Second reader.** talk.change() takes holder.scale.x alone and sets a grow, and play.ts line 808 writes that one number on all three axes. layBridge gave the holder (s.x*k, s.y*clamp(k,.8,1.35), s.z*wide), so the shape changes for good while the deck's height profile stays as measured when it came down. How much he sinks depends on k, so a long bridge changes little and a short log or plank a lot. talk.hear only runs in phase 'all', so this could not be met in the level's own crossing. The mend is right: colour, stuff, glow and burst stay, and only the pop is skipped when the three sizes differ. A small leftover the mend does not cover: for a painted thing the body is rebuilt, and B.bend still holds the old meshes, so a repainted bridge no longer dips under him. That is about 0.13 m for wood and up to 0.42 m for rope.

## BACK-3: A paper or noodle bridge said from the far side gives way at his first step on it and throws him right over the gap to the court.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** After the credits, on the far side (on his way home from the water), with a span that is weak: noodle, paper bridge, candy bridge. By reading only.

**What the player meets.** He sets a foot on its far end, with nearly the whole bridge still before him, and it folds. He is flung about 7 m across to the court and says "It was a very good bridge until I was on it." From the court's side the same bridge holds to its middle and throws him back where he began, as designed. So the broken bridge carries him over. He is not stuck.

**Proof (first reader).** 05a6fa1. src/kit/thing-body.ts layDeck tick: `if (a > 0 && a < 1 && Math.abs(w) < o.half + .2) { on = true; u = a; ...` and `if (on && F.gives < 1 && u >= F.gives) { state = 'gave'; ...`, where u is counted from the court's end and weak has `gives: .47` (src/worlds/first-words-rides.ts line 80). From the far end u begins near 1. src/city/ride-place.ts line 310: `back: new T.Vector3(DECK_LAY.back[0], g(), DECK_LAY.back[1])` with DECK_LAY.back = [2.5, -10.2], the court's bank whichever side he came from. Before this landing nobody could lay a span from the far side; src/city/gap-again.ts line 34 now lays weak ones too.

**Where.** `src/kit/thing-body.ts`

**Smallest mend (first reader).** src/kit/thing-body.ts, layDeck. (1) beside `lastU = 0` add `side = 0, was = false`. (2) in api add `get side() { return side; },`. (3) first line of tick becomes `let load = 0, step = false; was = on; on = false;`. (4) inside the on-branch, before `on = true;`, add `if (!was && a > .9) side = 1; else if (!was && a < .1) side = 0;`. (5) after that branch add `const gone = side ? 1 - u : u;` and use it in both places: `ease(gone / F.gives)` and `if (on && F.gives < 1 && gone >= F.gives)`.
src/city/ride-place.ts, tickBridge, in `if (e === 'gave') {` add first: `if (D.side) B.back.z = DECK_LAY.far[1] - 1.2;`
From the court's end, on foot, nothing changes.

**Second reader.** The cause holds. gap-again.ts lays any span that meets the gap's answers from either bank, weak ones included. layDeck counts u from the court's end, so his first step from the far end has u near 1, which is >= gives .47, and it gives at once. B.back is always DECK_LAY.back, the court's bank, so he is flung over the whole gap. He is not stuck. The proposed mend works on foot but guesses the side from where he first touches the deck. If he leaps on from the far bank and lands at u .6 to .9, side stays 0 and the old fault returns. In the level, a leap from the court's part of a paper bridge that lands past u .9 sets side = 1, and the bridge then lets him off the far end without folding, which weakens the designed joke. The side is already known when the bridge is laid.

**Mend after the second reading.** Decide the side once, when it is laid.
src/city/ride-place.ts, layBridge, in the `bridge = {...}` line replace `back: new T.Vector3(DECK_LAY.back[0], g(), DECK_LAY.back[1])` with:
  back: new T.Vector3(DECK_LAY.back[0], g(), o.zip().z < (N[1] + F[1]) / 2 ? F[1] - 1.2 : DECK_LAY.back[1])   // (said from the far side, it throws him back there)
Same file, tickBridge, in the layDeck({ ... }) call add: `fromEnd: B.back.z < F[1],`
src/kit/thing-body.ts, layDeck: add to the options type `/** he comes from its far end */ fromEnd?: boolean;`. In tick, before `const weak`, add `const gone = o.fromEnd ? 1 - u : u;`, then use `ease(gone / F.gives)` and `if (on && F.gives < 1 && gone >= F.gives)`.
From the court's side, on foot or by leap, nothing changes.

## BACK-4: After closing the finished game and pressing Continue he wakes past the gap, and "bridge" said there again does nothing for the gap: he cannot walk home.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** A player who has seen the credits, leaves, and comes back by Continue. A finished save is put back at the seal, on the far side, and the switch this landing adds is only set by the return to the court after the credits in the same sitting.

**What the player meets.** He walks back from the seal to the gap and says "bridge". It comes down beside him and does not lie over the gap, although the evening before it did. The court is out of reach until he has gone down the wall, through the Gate, the lab and the credits once more. The level can go on, so he is not locked.

**Proof (first reader).** 05a6fa1. src/worlds/first-words-progress.ts line 30: `export const AFTER_END: LevelPlace = 'seal';` and line 46: `seal: [{ at: [2.5, -41.4], yaw: 0 }]`. src/city/play-return.ts line 49 adds only the far bank's ground: `if (s.pool.active) { $.ensureLanding(); addWalkRegion(PLAY_GAP_FAR[0], PLAY_GAP_FAR[2], 2.4); $.crossed(); }`. src/city/gap-again.ts: `if (!his || !$.ridesOn) return;` and `open() { his = true; }`; the only caller of open is wallAgain (src/run/wall-way.ts line 163), and the only caller of wallAgain is goHome (src/run/gate.ts line 105). src/run/resume.ts comeBack never calls it, though it has `s.finished`.

**Where.** `src/run/resume.ts`

**Smallest mend (first reader).** In comeBack, as the first line inside `if (s.seal === 'open') {`:
        if (s.finished) (p as unknown as { gapAgain?: { open(): void } } | null)?.gapAgain?.open();   // the credits have been seen: the gap may be laid over from here too
Where he wakes, the ride over the edge and the Gate stay as they are, and a save that is not finished is not touched.

**Second reader.** The cause holds. whatStands turns 'end' into place 'seal' (AFTER_END) and his ground is [2.5, -41.4]. comeBack never calls wallAgain or gapAgain.open, and open() has no caller but wallAgain, which goHome calls. The 'gap' problem is already put back as solved, so nothing else lays a span. He is not locked, because the wall and the Gate still go on. One correction to what he meets: the bridge does not just stay beside him. The wall is 'armed' with again = false, so about 6.2 s after it is made wallTick sends it out over the edge as his ride. With the gap opened this stops, because gapAgain lays it at .35 s and canGo then refuses it. The proposed line opens the gap correctly, but alone it has a side effect. It gives him the court while the wall is still in its first-time mode, where every new thing he makes, anywhere, is taken after 6.2 s, flies to the edge some 40 m north and turns the lens after it. In the court his kite or dragon would leave him each time. The after-credits mode avoids that with edgeSince, which this path does not set. The wall must be told not to take things while he is on the court's side.

**Mend after the second reading.** Keep the proposed line in src/run/resume.ts, first inside `if (s.seal === 'open') {`:
        if (s.finished) (p as unknown as { gapAgain?: { open(): void } } | null)?.gapAgain?.open();   // the credits have been seen: the gap may be laid over from here too
And in src/run/wall-way.ts, wallTick, both places that send out, add `&& z.z < -17.6` (north of the gap):
  armed: `if (n && his && n.age > W.settled && !$.near.on && z.z < -17.6 /* what he makes in the court stays there */) { sendOut(n.id); return; }`
  waits: add the same `&& z.z < -17.6` to the condition before `{ sendOut(n.id); return; }`.
In the level his voice comes back only at the seal, far north of that line, so the first ride is unchanged. Left over: the newest rideable thing he made in the court can still go out once he has crossed north again.

## CONTINUE-1: After changing the graphics quality in play, the page comes back straight into the court with no dark, so the city beyond the gate can still show bare before its smoke.

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** The player is past the Warden with the dark still beyond the gate, opens the pause menu, Settings, and picks another quality (or Auto). The page reloads and goes straight back into play, with no title and no Continue row. This path existed before cce3d48; the landing mends the same fault only for the title's Continue. Traced by reading, not seen running.

**What the player meets.** The picture from W1226-JB1-14: the court appears at once with the far city in full colour, then the smoke comes in when its programs have linked. JB1 measured about half a second for the same materials on a late Continue.

**Proof (first reader).** src/main.ts:1318 (cce3d48): `if(!title?.active&&story?.keepNow())straightBack.ask();` and then the page is replaced. src/title-first.ts:14: `!straightBack.asked /* (task SV1) a change of quality goes straight back into play */`, so title-first builds no title and nothing calls lab.lifted. src/main.ts:1591: `render();drawn=true/* (task UI1) */;get('loading').hidden=true;gate?.open();`, so the loading page is gone and the gate is holding new things. src/main.ts:1595, at its end: `else if(story&&straightBack.asked){straightBack.done();story.resumeLevel()}/* (task SV1) */`, so the saved game (putBack, the smoke) is put up with no dark over it.

**Where.** `src/main.ts` line 1595

**Smallest mend (first reader).** In src/main.ts line 3 change `import './film/lab-first';` (it is on line 5) to `import { lab as labDark } from './film/lab-first';`, and at the end of line 1595 change `straightBack.done();story.resumeLevel()` to `straightBack.done();labDark.lifted(()=>story.resumeLevel())`. The new 'stood' branch then does the rest: titleLeadsToFilm is true on this address, nothing is lit, so the dark goes up, the game is put back at once, and the dark waits for the gate. With film=0 or run= in the address, lifted calls it at once, as today.

**Second reader.** The cause holds in the landed code. In play, title.active is false and keepNow() writes the save, so straightBack.ask() is set before the reload (main.ts:1318). After the reload, straightBack.asked makes title-first's `wanted` false (title-first.ts:14). main.ts:1595 then hides #loading, calls gate.open(), and in the same task runs straightBack.done(); story.resumeLevel() with no lab call. resumeLevel is the same run.start('back') that JB1 measured with about 100 new things held, including the three smoke parts, so the court's first frames have no smoke. It was there before cce3d48. I have not seen it running, and the half second is carried over from the late Continue.

The proposed mend starts and ends correctly: lifted -> light() -> begin() -> dark, all in the same task, so the bare court is never painted. It respects film=0 and run= through titleLeadsToFilm.

It picks the wrong branch, though. 'stood' skips the first wait because 'a city that stands already has no slow first frames'. Here the city has only just been built, so its slow first frames are still to come. The level would run on behind the dark during them (the FS1-R13 fault), and they would use up the 1.5 s cap on waiting for the gate. This address should take the early-press branch: light first, then lifted.

**Mend after the second reading.** In src/main.ts line 5, `import { lab as labDark, titleLeadsToFilm } from './film/lab-first';import './first-paint';`. At the end of line 1595: `else if(story&&straightBack.asked){straightBack.done();if(titleLeadsToFilm){story.titleView(true);labDark.light()}labDark.lifted(()=>{story.titleView(false);story.resumeLevel()})}`. With the light already lit, `lifted` takes the early-press path: it waits for the city's own slow frames, puts the game back, then waits for the gate. titleView holds the story still meanwhile, as on an early Continue. With film=0 or run= in the address it begins at once, as today.

## CONTINUE-2: On the visit where the game measures a newly changed graphics card, Continue still has no dark, and the city beyond can show bare.

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** There is a save, the quality is not High, and the graphics card differs from the last visit (for example the laptop moved between the Intel chip and the RTX). The page reopens with auto=measure. If the measurement ends on the level already in use (Medium), there is no second reload. The title is then built by main.ts, not by title-first.ts, and its own Continue never goes through lab.lifted. Rare, and there before cce3d48. Traced by reading, not seen running.

**What the player meets.** Continue cuts from the black of the monitor going out straight to the court, with the far city in colour until the smoke's programs have linked. Every other visit now has the dark and the gathering light.

**Proof (first reader).** src/title-first.ts:17: `(quality().choice !== 'auto' || autoWasMeasured());`, so titleFirst is null here. src/quality.ts:102: `autoMeasured = measured === 'high' || measured === 'medium';`, which is false for 'measure'. src/main.ts:1566 sends the page there: `saveChoice('auto');try{localStorage.removeItem('bellweather.graphics.auto2')}` ... `u.searchParams.set('auto','measure')`. src/main.ts:1574 reloads only `if(bench.tier!==gfx.tier)`. src/main.ts:1595, the other branch: `onContinue:()=>{story.titleView(false);if(saved?.at)story.start(saved.at);else if(saved)story.resumeLevel()/* (task SV1) */}`.

**Where.** `src/main.ts` line 1595

**Smallest mend (first reader).** With the import from CONTINUE-1, in the else branch of src/main.ts line 1595: `onContinue:()=>labDark.lifted(()=>{story.titleView(false);if(saved?.at)story.start(saved.at);else if(saved)story.resumeLevel()/* (task SV1) */})`.

**Second reader.** The path is real but narrow. A changed card with choice not 'high' (and no early press waiting) reopens the page with quality=auto&auto=measure (main.ts:1566). quality() then leaves autoMeasured false for 'measure' (quality.ts:102), so titleFirst is null (title-first.ts:17). If the measurement gives medium, which is the tier already in use, there is no second reload (main.ts:1574). main.ts builds its own title, whose onContinue calls story.resumeLevel() directly, with no lab.lifted.

The same happens when the player picks Auto in Settings from the title and the device measures Medium, because that click also adds auto=measure while the title is active. So a changed card is not the only trigger. In both cases a save must exist. It was there before cce3d48, and I have not seen it running.

The mend works. title.ts calls onContinue only after stop(), 2.1 s after the press, so the title's own glitch is untouched. The city has stood for a while by then, so the 'stood' branch is the right one here. `saved` is always set when the Continue row exists. With film=0 or run= in the address it begins at once, as today. It needs `labDark` imported from './film/lab-first'.

## CONTINUE-3: On a phone, after a late Continue, a thumb put down to walk before or just as the court appears does not walk him; it turns the view instead until it is lifted and put down again.

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** Touch, Continue pressed on a city that already stands: from the press's black until 0.7 s after the dark has begun to lift, when the court is already more than half visible. Before cce3d48 the late press had no dark and the stick worked from the first frame. The early press has always had this 0.7 s. Traced by reading, not tried on a phone.

**What the player meets.** The court is there and the thumb is down at the lower left, but Zip stands still and the camera turns. The stick listens for a pointerdown on its own zone, and the zone was hidden when the thumb landed, so that touch never becomes a push. Lifting and pressing again works. Keyboard is not affected.

**Proof (first reader).** src/film/lab-first.ts:57: `#app.vl-film > :not(#world):not(.vl-film-layer):not(#loading){visibility:hidden!important}`, and the stick's zone is a direct child of #app (src/kit/joystick.ts: `zone.appendChild(base); host.appendChild(zone);`, and it takes a touch only by `zone.addEventListener('pointerdown', ...)`). lab-first.ts:181, new: `if (stood) lab.light();`, which adds vl-film. lab-first.ts:189: `lifting() { setTimeout(() => document.getElementById('app')?.classList.remove('vl-film'), 700); ... black.style.transition = 'opacity 1.1s'`.

**Where.** `src/film/lab-first.ts` line 189

**Smallest mend (first reader).** Let only the stick's zone take touches as the dark begins to lift. The place's words stay hidden for the 0.7 s, as FS1-D4 wants. In lab-first.ts, at the start of `lifting() {`: `const stick = document.querySelector<HTMLElement>('#app > .stick-zone'); stick?.style.setProperty('visibility', 'visible', 'important'); setTimeout(() => stick?.style.removeProperty('visibility'), 750);`. The film never calls `lifting`, so the film is untouched. A thumb set down in full black still has to be lifted once.

**Second reader.** The cause holds. In the new 'stood' branch lab.light() adds vl-film, and lab-first.ts:57 then hides .stick-zone, a direct child of #app. A hidden element takes no pointerdown, and the film layer has pointer-events:none, so the thumb lands on the canvas. main.ts:1453 takes it as a look drag with pointer capture. The joystick only ever starts from a pointerdown on its own zone, so that touch turns the view until it is lifted. vl-film goes 700 ms after the 1.1 s fade begins, when most of the black is already gone. The late press had none of this before cce3d48; the early press already did. Keyboard is unaffected.

The proposed mend would take the touch: inline !important beats the stylesheet, and visibility is handed back after vl-film has gone. But it draws the resting stick ring over a picture that is still nearly black. .stick-zone has z-index 3 and .vl-film-layer has none, so the ring sits above the dark. That is the kind of fault FS1-D4 removed for the place's words. Keep the zone unseen while it takes touches.

**Mend after the second reading.** In lab-first.ts, at the start of `lifting() {`: `const stick = document.querySelector<HTMLElement>('#app > .stick-zone'); if (stick) { stick.style.setProperty('visibility', 'visible', 'important'); stick.style.opacity = '0'; setTimeout(() => { stick.style.removeProperty('visibility'); stick.style.opacity = ''; }, 710); }`. An element at opacity 0 still takes touches, so the thumb becomes a push from the moment the dark begins to lift, and the ring appears with the rest of the interface at 0.7 s as now. A thumb put down in the full black before that still has to be lifted once.

## Read and found sound

Everything here comes from reading the landed code at cce3d48. Nothing was run, watched or heard. Files read (the relevant parts of the larger ones): film/lab-first.ts, title-first.ts, title.ts, main.ts (load, title, keys, pause), opening-film.ts, film/film-sound.ts, kit/program-gate.ts, kit/soundscape.ts (the room), run/resume.ts, run/return.ts, run/keeping.ts, run/wall-way.ts (wallBuild), first-run.ts (start), save.ts, quality.ts, kit/joystick.ts, worlds/first-words-sound.ts and the title's CSS.

**Who reaches `lifted`:** one caller only, title-first.ts:32 (Continue).
- **New game:** Start uses lab.ahead or story.start and then film.play, never `lifted`. A new game cannot fall into the 'stood' branch, with the film played or skipped, pressed early or late.
- **titleLeadsToFilm:** it only says that this address opens a new game on the film (level=city, no run=, no beat=, film not 0, title not 0). Here it serves as 'the lab title of the first level', which is right for Continue.
- **Later starts by address:** title=0 with run=warden, wall or gate, with or without pf3=, has no title and never calls `lifted`. With a title and run= or film=0, titleLeadsToFilm is false and `begin` runs at once, as before.

**`begin` runs exactly once on every branch.**
- Early Continue: lit is already true, so 'stood' is false; first wait, then begin, then second wait.
- Late Continue: light() lights, then begin runs in the same task.
- If light() refused because the lab had already started, lit stays false and begin runs at once.
- A second press is impossible: the title sets `starting` and removes itself before calling onContinue.

**The dark always lifts.**
- The wait for the gate is tied to `now - t0 < 1500`, counted from just after begin. The older part is bounded by 2.5 s or eight frames. The first wait on the early path is bounded by 2.5 s.
- Without the program gate, `held` is false.
- In a hidden tab requestAnimationFrame stops, so the dark stands and the game's own loop stands with it. On return the caps have passed, and the next frame or two go on.
- Escape is refused under vl-film, so the game cannot be paused under the dark.

**The skipped first wait never meets an unbuilt city.** 'stood' needs lit to be false, and on an early Continue title-first.ts lights the dark at the press, so that path keeps the wait. main.ts calls `ready` only after the first render.

**Light and sound start once and end.**
- light() returns if already started, and its listeners are spliced out.
- lifting() clears the stage timer, opens the light, hides the layer after 2.5 s and calls roomEnd(1.1), which ends the light's voice even if it was only scheduled.
- `score.talk` turns true once lit is cleared, but by then every typed key and the Enter lie in the past and are skipped, so no typing can sound over a Continue.
- The room tone is the soundscape's own; roomAhead does nothing once that has been taken.

**What changed in the picture, late Continue only:** the monitor goes out to black (title.ts, `leaving`, black by CSS). Before, a hard cut from that black to the court followed. Now the black goes on, the light may just begin to gather, and the court fades in over 1.1 s. The owner's glitch-through-to-the-world plays earlier, inside the title, on its own canvases (`through`, `glitch`, the two strong glitches after the press) and is not touched. No comment in the code read claims the old cut as a design.

**The longer dark and input:** a held walking key is kept and he walks from `begin`, so he can take a few steps, up to about 1.5 s, before the picture comes. This is the same kind of thing as on the early path, only longer, and I do not count it as a fault. A drag on the world turns the view. The touch stick is CONTINUE-3.

**A limit, not a finding:** the gate starts at most one new program a frame, and the wait ends at 1.5 s. On a much slower card than the RTX the smoke could still arrive after the dark. JB1 saw it in time in 8 of 8 runs on the RTX; I have no evidence for a phone.

All by reading at commit 05a6fa1; nothing was run. I read gap-again.ts, gap-way.ts and wall-way.ts whole or nearly, and the parts that touch this of play.ts, play-rides.ts, ride-place.ts, thing-body.ts, leap.ts, leap-place.ts, facade.ts, main.ts, play-making.ts, talk.ts, said.ts, play-problems.ts, play-return.ts, play-resume.ts, resume.ts, keeping.ts and gate.ts.

(1) BEFORE THE CREDITS: the same as before.
- gapAgain.tick returns at once while `his` is false. Only open() sets it, only wallAgain calls open(), and only goHome calls wallAgain, after the credits. No save, Continue, start by address (run=, pf2, pf3, stand) or menu reaches it.
- In the level lie() is called without `keep`, so the number of discs, their .8 m width and the moment they are taken away are as they were. lift() has no caller before the credits.
- Riding over the gap and getting off there do not go through the new code.

(2) BRIDGE GONE UNDER HIM: he cannot fall for ever or stay over nothing.
- On foot, the ground stays until the same play tick in which the spring takes him, and the spring ends on a bank that can be stood on.
- In mid-leap, or on a weak span taken away, the leap finds nothing under him. If the spot he left has gone, goBack takes the nearest shore.
- On a ride, no spring starts and the ride goes on. If it ends over the gap, the leap brings him to the shore.
- A second span said while one lies is only placed. "undo" then takes the newest, and a second "undo" takes the one that lies.
- The limit on how many things stand skips the laid one (`!$.ridePlace.spans(x)` in play-making.ts).
- A good span said while a weak one lies replaces it, and the ground is joined at once.

(3) THE .36 m KEEP: it does not hold or drag him.
- It narrows only the extra floor, which can add ground and never take any away. On the banks the court's and the far side's own ground decides.
- If a leap lands him on the strip between .36 and .66 m from the middle, the walk's own way off unwalkable ground takes him in at the next push.
- A leap or a ride does not ask the extra floor to stay on its way.

(4) THE FAR SIDE: "bridge" said there works after the credits, and the pause menu's safe ground and the ride over the edge stay open, so he is never locked. The one gap I found is Continue on a finished save (BACK-4).

(5) THE JOINED GROUND: lift() drops exactly the discs lie() added, and the deck's floor goes with the bridge. No ground is left over once the bridge is gone. Walking on air needs the bridge to be moved or resized while it still counts as lying there, which is BACK-1.
