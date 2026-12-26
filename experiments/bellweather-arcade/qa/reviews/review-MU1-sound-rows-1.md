# Readers over the sound after three measured rows (MU1)

26 December 2026, written by the supervisor at 06:42. Three readers (Opus) went over MU1's change of 26 December (commit `bfbe476`: the score written 6.5 s ahead with take-back, a low air under the hush, the seal's own opening sound), each from one angle: the score written ahead (AHEAD), the air under the hush (QUIET), the opening sound and the routing (OPENS). A second reader then tried to refute each finding from the code (workflow `read-mu1-sound-rows`, run `wf_58f320cb-5fc`). 4 findings; verdicts in the table. All by reading and by runs against a mock audio context: nothing here was heard, and nothing was measured in a browser. The change is landed as it stood; these rows go back to the builder.

| id | severity | what a player would hear or feel | second reader |
|---|---|---|---|
| QUIET-1 | might notice | **The low air is made all at once on the main thread, in the first two seconds of the Warden's scene, so the picture stops for about 0.14 s** | confirmed |
| AHEAD-1 | unlikely to notice | **Held notes that are taken back stay in Chrome's audio graph until the page closes** | confirmed |
| AHEAD-2 | unlikely to notice | **A bare chord can be laid a second time on itself when the last sounds finish being made** | confirmed |
| OPENS-1 | unlikely to notice | **Pausing just after the seal opens cuts the ringing chord off dead instead of fading it** | confirmed |

## QUIET-1: The low air is made all at once on the main thread, in the first two seconds of the Warden's scene, so the picture stops for about 0.14 s

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** Once per page load. The player plays the morning until the Warden comes. Step 'stop' sets quietTo = 1 at 1/5.5 per second (src/run/warden.ts:191). About 1.2 s later the quiet passes 0.219, the rounded level becomes 1/8, and setSus('air') calls sustained('air') for the first time. A game continued from after the scene does it at the restored quiet instead. It happens again only if the audio device is replaced (renew).

**What the player hears.** The sound itself probably does not break. The picture and controls freeze for roughly 8 frames at 60 fps, just as the Warden's coming begins. A phone should take longer (inferred, not measured).

**Proof (first reader).** soundscape.ts tick (about line 730): `if (Q.air) setSus('air', bedK > .05 ? Math.round(T01((qk - .2) / .3) * 8) / 8 : 0, 1.4)`. The first k > 0 reaches sustained('air') (about line 390), which calls `ring(ctx!, 17 + side, ...)` for side -.8 and .8. That is 16.2 s + 17.8 s = 34 s of noise, about 1.63 million samples at 48 kHz, each through a closure with Math.random and two filters, all synchronous inside scape.tick (main.ts:1423). I ran the same loop in Node on this PC: the first build cost 141 ms of processor time (144 ms elapsed), and repeated builds averaged 123 ms of processor time. The PC was busy, and elapsed times in that repeated run went up to 779 ms. It was not timed in the game or in Chrome. Nothing builds it earlier: the title, film and morning have quiet 0, and the title and early film also have the bed at 0. The other long sounds avoid this: wind, water and the lab room are made at the start, and the people's voices are made in small pieces (askFolk).

**Where.** `src/kit/soundscape.ts` line 390

**Smallest mend (first reader).** Make the 'air' node once in build(), beside the wind and water, with its gain at 0, so the cost falls at the start and not in the scene (renew calls build too, so its deletion of `sus` must come before that, as it already does). Using one shorter buffer (about 8 s) for both sides, started at different offsets, would cut the work to about a quarter.

**Second reader.** I found no guard and nothing that builds the air earlier.

The path:
- run/warden.ts step 'stop' sets quietTo = 1 and quietRate = 1/5.5.
- first-run.ts:403 raises state.quiet by dt * quietRate. main.ts:592 passes it to scape.quiet, and runSound also raises the floor from it.
- soundscape.ts:730 rounds T01((qk - .2)/.3) to eighths, so it first exceeds 0 at qk = .219, about 1.2 s after 'stop'.
- setSus (line 399) returns early while k is unchanged. While k is 0 and sus.air does not exist, it creates nothing. The first k above 0 calls sustained('air').
- Line 390 then runs ring() for 16.2 s and 17.8 s, one after the other in the same call. That is about 1.63 million samples at 48 kHz, through ring's plain synchronous loop (lines 164-170).
- All of this runs inside scape.tick, inside step(), before render() (main.ts:1423). No worker, slicing or prebuild is involved.

Nothing makes it sooner in a normal run. In the title and film runSound returns before any floor is set. The morning's quiet and floor are 0, and the seal's floor comes after the Warden. build() makes only the wind (9 s) and water (7 s), and roomAhead makes only the room tone. After the first build sus.air is kept, so it happens once per page load, or again after renew().

I timed the same loops in Node on this PC, in three fresh processes. The first build took 151, 121 and 78 ms; repeats took 70 to 121 ms. That is roughly 5 to 9 frames at 60 fps, so the reported 0.14 s is at the upper end of my range. I did not time it in Chrome or on a phone. The picture and movement freeze for that long. The score should not break, because it is written 6.5 s ahead and the audio thread is separate. To get the real figure, record a performance trace over the 2 s after 'stop' and look for the long task in scape.tick.

**Mend after the second reading.** Moving the build into build() is right, but moving all 34 s of noise there only shifts the hitch. build() runs in the first tick with audio, where wind and water already cost 36 to 70 ms in the same Node test, so the title or film start would take the extra 80 to 150 ms.

The smallest mend is to make no new noise. Keep the wind's 9 s buffer (nb in build(), line 232) in a variable. In the 'air' branch, start two looping sources from it at different offsets, for example s.start(0, 0) and s.start(0, 4.3). Its recipe is almost the air's main part (.985/.015, times 6 against times 5). Only the small brighter part (b * .5) is lost, and the 900 Hz lowpass already trims that. The node can then still be made on demand at almost no cost, and renew() needs no change beyond build() refreshing that variable. Re-measure the level under the Warden afterwards (it was -52) and adjust air.level if it moved.

If the exact colour must stay, make one 8 s buffer of the present recipe in build() and share it between both sides at different offsets. That is about a quarter of the work.

## AHEAD-1: Held notes that are taken back stay in Chrome's audio graph until the page closes

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** Whenever the piece's fullness moves while bars are written far ahead: the run after Mira's page (chase), each thing made in the morning, each seal exchange, and most of all the ride up the wall of water, where fullness follows his height every frame. Bars past 1.1 s are then thrown away and rewritten as often as every 0.4 s.

**What the player hears.** Nothing wrong in the music. The page keeps thousands of dead sound nodes, more with each long wall ride. On a weak phone this could add memory use and small hitches late in a session. I have no measurement from a browser.

**Proof (first reader).** score.ts:153 takes back stale bars every .4 s when the intensity has moved .05, and score.ts:99 calls every `off`. instruments.ts, end of playMade: `off.push(() => { for (const s of srcs) s.stop(); g.disconnect(); })`. The nodes are only released in `srcs[0].onended`. Because g is disconnected in the same call, the audio thread never pulls these sources again, so `ended` does not come. From my knowledge of Chromium's source (not tested here), it cleans up unconnected AudioBufferSourceNodes only if they never looped, and all held sounds set `s.loop = true`. The vibrato oscillator, and the looping touch noise whose `off` does `n.stop(); p.disconnect()`, are in the same position. I ran the real score.ts against a mock context for 60 s of 'wall' with the height rising and falling. With 1.1 s ahead: 818 sources, 0 cancelled. With 6.5 s ahead: 5457 sources, 4583 cancelled, of which 3148 were looping, and 18541 nodes made against 2793. A 40 s climb gave 1335 looping sources cancelled, and a 40 s chase gave 351.

**Where.** `src/kit/instruments.ts` line 290

**Smallest mend (first reader).** In the two `off` functions only stop, and do not disconnect: a source stopped before its start time ends silently at the next audio block, and its own onended then disconnects everything. To cut the churn as well, raise the .4 s wait in score.ts:153 to about 1.5 s.

**Second reader.** The code path is real, but the leak itself rests on my knowledge of Chromium, not on a test, and no audible or felt effect is shown.

The moment: on the wall, first-words-score.ts:448 calls S.intensity(height, 1.2) every tick. score.ts:153 takes back all bars past 1.1 s whenever a written bar's k differs from the current one by more than .05, at most every .4 s. score.ts:154 then writes them again, one per tick. The chase does the same through its ramp (first-words-score.ts:408), and so does each seal exchange (:433).

takeBack (score.ts:99) runs every `off`. instruments.ts:304 stops the sources and calls g.disconnect() in the same stroke. The only clean-up is srcs[0].onended (:303). No other guard releases them: the clean-up of `old` pieces disconnects only the buses.

The sources have not started yet, because takeBack only takes bars with r.at > from. Chromium renders only what is reachable from the destination, so a source behind a disconnected gain never gets to its stop time and never ends. Its separate sweep for sources that can be stopped skips looping ones, and every held sound sets loop = true (:286). The touch noise (:300) is in the same position. The nodes would therefore stay for the life of the AudioContext.

To settle it in Chrome: count created sources against `ended` events, or take a heap snapshot, over a 60 s ride going up and down. This is low priority; nothing is heard.

**Mend after the second reading.** The proposed mend is right for the sources and the touch noise but leaves one hole: the vibrato oscillator. It is only pulled through s.detune. Once its source ends at once without rendering, that param is probably never read again, so the oscillator would still never end.

In instruments.ts, make the three `off` functions:
1. Oscillator: `l.disconnect(); l.connect(lp); l.stop();`. It is pulled once through the note's own path, where g is still 0, and it ends silently.
2. Touch noise: `n.stop()` only, without p.disconnect().
3. Sources: `s.stop()` only, without g.disconnect(). onended then disconnects everything.

Raising the .4 s wait is optional. It only lessens the churn.

## AHEAD-2: A bare chord can be laid a second time on itself when the last sounds finish being made

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** Slow or busy PC, Continue into the shut place after the Warden. The bare notes begin about 4 s later, before all of their own sounds are worked out, so a note of the first long chord is missing. The next chord (about 18 s on) sounds normally. Then the last of the level's sounds finishes while that chord is still lying there.

**What the player hears.** The chord that is already sounding swells up by roughly 3 dB over a couple of seconds (two equal copies) and drops back at the next chord. It happens once per start.

**Proof (first reader).** score.ts:90 adds a bed line to `L.missed` when one of its notes had no sound yet, and nothing removes it when a later chord of that line does sound. score.ts:151, once `bank.left === 0`, calls `again(L, L.missed)`. `again` (lines 104-112) replays every note of the line's current chord without checking `L.last.get(l).end` or which notes were missing. I ran the real files in real time on a mock context, with the Continue list prepared and 'bare' begun at 4 s. One slow run, which also included a 4 s jump of the clock at 8 s, had the same held note sounding 21.9 to 41.5 and again 30.1 to 42.6. In two other runs the sounds were ready in time and nothing doubled, so it depends on a slow machine.

**Where.** `src/kit/score.ts` line 151

**Smallest mend (first reader).** In bar(), when a bed note does get its players, call `L.missed.delete(l)` at the start of that chord, so only a line whose latest chord failed is laid in again.

**Second reader.** It happens in the code, but only on a slow or busy machine.

The moment: on Continue, first-words-score.ts:394 asks for ten pieces' sounds with BARE first. 'bare' starts after C.bare.first = 4 s (:359, :444) with no check that its sounds are ready. The sounds are worked out about 3 ms at a time by a timer (instruments.ts, step/later), so long frames stretch the work.

If a strings or halo note of the first chord is not made yet, score.ts:90 adds that line to L.missed. Nothing in bar() ever removes it. The only clear is at score.ts:151, when bank.left === 0, which waits for all ten pieces, not just BARE.

The second chord comes 16 beats at tempo 54 (about 18 s) later and sounds normally, because its sounds are there by then. When the last job finishes, line 151 calls again(L, L.missed). again() (104-112) looks up the latest chord written before L.bar and plays all its notes until the next chord. It never checks whether that chord is already sounding, so the chord is doubled, with an attack of at least .8 s.

Two smaller forms of the same fault: if only one of a chord's two notes was missing, the present one is doubled too. If the bar just written already holds the next chord, again() brings that chord in about a second early.

It happens once per start, because missed is then cleared. The rise of roughly 3 dB is an estimate; the two copies start at different places in the loop, so they add like separate sounds.

**Mend after the second reading.** Put `L.missed.delete(l)` on score.ts:87, where a new bed chord sets L.last, before the loop over its notes: `if (l.role === 'bed') { L.missed.delete(l); L.last.set(...) }`. A note that fails then adds the line again.

Do not put it in the branch where a note gets its players, as the finding's wording could be read. In a chord whose first note is missing and second is present, that would delete the line and the missing note would never be filled in.

To cure the half-missing chord as well, make `missed` a Map from line to the missing pitches and have again() play only those.

## OPENS-1: Pausing just after the seal opens cuts the ringing chord off dead instead of fading it

**Severity:** unlikely to notice. **Second reader:** confirmed.

**When it happens.** The player wins the third exchange at the seal, the circle starts to open (sfx.opens fires about 0.75 s after it gives way), and he presses Escape or the pause button within roughly the next 2 to 3 s.

**What the player hears.** Wind, music and voices fade as the pause card comes up. The opening's low D chord and air go on at full level under the card for a third of a second, then stop mid-wave, possibly with a small click. On resume the chord starts again at once from where it stopped, while the rest swells in over 0.4 s. By about 3 s after the opening the chord is low enough that nobody would notice. This is worked out from the code and gains; it was not heard or measured.

**Proof (first reader).** src/sfx.ts: holdSound(v) calls worldTo(0, .28), which ramps only the `world` gain, then rest(340), which calls ctx.suspend(). osc() and shaped() connect to `into ?? fxBus ?? master`. fxBus goes straight to master, not through world, so effects are never faded before the suspend. sfx.opens() (line 366) leaves `into` null and starts tones of 3.8 to 5.5 s (`[38, .11, 5.5], [50, .08, 5.5] ...`) plus 3.4 s of air from .9 s. sfx.lift(), which it replaces, was over in 1.15 s. main.ts line 1442: pause(v) calls holdSound(v). The mechanism is older than this change: setback and dome, which ring 2 to 3.5 s, share it. The new sound is the longest and loudest to meet it.

**Where.** `src/sfx.ts`

**Smallest mend (first reader).** In holdSound, also bring fxBus down over about the last 80 ms before the suspend and back up to vFx on release. The menu's own ticks are over by then. This mends every long effect at once. It can wait; it is no reason to hold the landing.

**Second reader.** I followed it step by step in src/sfx.ts and found no guard. (1) At the seal, city/seal-place.ts:213 calls sfx.lift() once as the circle starts to open. first-words-sound.ts:247 turns that into opens() while sealGives is set. (2) opens() calls letGo() first and leaves `into` null, so every osc() and shaped() connects to fxBus (lines 138 and 149), and fxBus connects straight to master, not to `world`. Its chord tones last 3.8 to 5.5 s, and the air runs from 0.9 to 4.3 s. (3) Pausing is allowed at that moment. The Escape handler (main.ts:1451) refuses only for the film, the lab, the title going out, the loading cover, or before the first draw. None of those hold at the seal. pause(true) then calls holdSound(true). (4) holdSound runs worldTo(0, .28), which ramps only world.gain, then rest(340), which calls ctx.suspend(). Nothing lowers fxBus or master, so the chord plays on at its own level for about 0.34 s and stops wherever the wave is. On release the clock resumes and the tones carry on at the same point of their decay, with fxBus still at full, while world takes 0.4 s to come back. The time window is also right: the D tone falls from .11 to .0005 over 5.5 s, about 8.5 dB a second, so it is roughly 25 dB down after 3 s. The code proves the hard stop and the hard return. Whether a click is heard on top depends on the browser and the device; to settle that, record the output while pausing about 1 s after the opening. The fault is older than MU1: setback(), fracture() and dome() ring for 2 to 3.6 s on the same path. MU1 only makes it easier to meet, because lift() lasted about 1.15 s. It is minor and no reason to hold the landing.

**Mend after the second reading.** The proposed mend is right in kind but needs no separate 80 ms timing. Fade fxBus with the same call and the same curve as `world`: in holdSound, on hold, fxBus.gain.cancelScheduledValues(now) then setTargetAtTime(0, now, .07); on release, setTargetAtTime(vFx, now, .1). The existing 340 ms wait already covers that fade. The code says the pause menu makes no sound of its own, and ensure() will not wake the clock while held, so I expect nothing useful to be lost. Two details: leave fxBus down in showWorld (a volume slider moved while paused), or the chord comes back and is cut again by rest(460). Also, the 'volume.effects' setting writes fxBus.gain.value directly, so while held it should only store vFx and let the release bring the level up.

## Read and found sound

Read from the code only; nothing was run or heard.

EVENT AND REPEATS: the opening is asked for in one place, seal-place.ts tick, `if (k > 0 && !burst) { burst = true; sfx.lift(); ... }`, once per built seal. giveWay is guarded by `given`, so the Enter shortcut and the 6 s timer cannot both open it. Losing an exchange or the whole duel never sets 'won'. The three breaks use sfx.fracture, not lift.

LATER STARTS: restoreOpen() (Continue past the seal, and run=wall) sets burst = true and goes from 'waiting' to 'won', so sealGives is not armed and nothing sounds. run=gate never touches the seal's state. The contest of made things (?contest=1) runs before the duel and calls no lift.

ROUTING: arming needs 'exchange' or 'between' followed by 'won'. That is at least 5.4 s before the opening, so runSound has seen it whatever the tick order. The route replaces lift with opens, so the two never sound together, and the flag is cleared on use. No other lift can take it first: until the seal gives way his ring is forced open, which holds riding and climbing still (heldStill), and the dark problem is long solved. Whoosh routed to lift does not pass through the route again. Later lifts are ordinary ones.

LEVEL: opens goes through fxBus, master (.5), then +7.5 dB, the compressor (-5 dB, 20:1), the soft shaper and the -1.6 dBFS ceiling. By my sum the onset only just reaches the limiter, for a fraction of a second. It cannot clip digitally, and its sum is close to that of the existing setback and fracture sounds.

MUSIC AND SPEECH: the 'gives' piece starts when the last exchange is won and is in D, so the opening's D chord agrees with what is still ringing. SEAL_ZIP.won is an empty line, so nothing is spoken over the onset. His voice comes back .5 s after it gives way, before the onset, and the hush then takes 2.2 s. The chord decays exponentially and by my estimate is about 25 dB down after 3 s, so it does not fill the hush or cover his first word.

COST AND COLD STARTS: opens uses only plain oscillators and the shared white-noise buffer, about 14 short-lived sources that disconnect when they end. It needs none of the score's prepared notes, so a start that skips the film does not leave it silent, and I see nothing in it heavy enough to hitch the opening. letGo() there is harmless.

OTHER LINES TOUCHED IN first-words-sound.ts: the air level is data only. The air follows bedK, so it is 0 in the lab and at the film's start, and it goes through the world bus, so pause and mute take it. The hmm, whisper, bell, chime, cadence and whoosh routes are unchanged in order and effect; no event is routed twice or dropped.

All of this is from reading the code, plus one Node timing of the noise loop. I did not run or hear the game.

- **No stacking:** the air is made once and kept in `sus.air`. Every later hush (the Warden, the seal, the breath before his first word, the Gate's end, a second visit) only moves the gain of that one node. After an audio device change the record is cleared and the next tick makes one new one. `renew` leaves 'air' out of its restore list, but the tick asks for it again by itself.
- **No click:** the gain starts at 0 and always moves by setTargetAtTime with a 1.4 s constant. The level moves in eighths, each smoothed. The loop is seamless (`ring`).
- **Start and stop:** it rises as the quiet goes from .2 to .5 and falls the same way. In the title, the first part of the film and the lab the bed is 0, so it is off. After the lab the run sets the quiet back to 0, so it is not left on under the credits or the court.
- **Under music:** it stays on low in the shut place (quiet .55 falling to .3, so full level down to 3/8) and at half level inside the seal. By the builder's figure of about -52 dBFS at full level, it is far under the music there. It has no pitch, so it cannot clash.
- **Pause, mute, hidden tab:** it goes through the shared master, so mute silences it. Pause and a hidden tab suspend the audio clock.
- **Hush still a hush:** its level is fixed and separate from the place's wind and water. It comes in as they leave and does not raise them.
- **What keeps running:** two looped sources and two slow oscillators for the rest of the visit. That is constant and does not grow.
- **The morning's 'air' section:** all the lines I counted add up to 20 beats. The new G3+B3+D4 chord enters at beat 15 with a 1.4 s attack, overlapping the old E3+C4+D4 chord by one beat (only at intensity above .55) as a soft crossfade. It ends at the bar line with a 1 s release.
- **What follows it:** 'people' starts on A minor and 'play' on F and A minor chords, so the added G chord leads there and doubles none of their first bass or chord notes beyond a short release tail. The added felt notes G3 and B3 are in that chord. It is the same each time round.

I read all of score.ts, the made-sound half of instruments.ts, the score's routing in first-words-score.ts and first-words-sound.ts, and the pause, mute and hidden-tab code in sfx.ts and soundscape.ts. I also ran score.ts and the real pieces against a mock audio context in Node. No browser, no game, nothing heard.

- Take-back: each bar's record holds the state from before it was written (time, section, bar, chance rolls, last chords, end). A take-back therefore removes whole bars, and writing resumes from the same bar. I found no path that writes a bar twice or leaves a hole. At least 1.1 s always stays written, and the next bar is written in the same tick when it is needed.
- Section change (go): what stays is the 1.1 s that was already sent before this change, plus chords already begun, as before.
- Another piece, stop, the seal breaking him off or giving way, the end, and the film shown again: all go through fade(), which takes back past 1.1 s and fades the rest on its own gain. Nothing of the old piece plays on.
- The Warden (leave): the chords held on are the ones from before the first bar taken back, not chords that were cancelled.
- Pieces that end by themselves are marked done earlier but stay current until their last note has rung, so what follows them still starts at the right time.
- Cancel: only bars starting more than 1.1 s ahead are cancelled, so no note is cut after its attack. Each handle is called once, and its record is dropped once past.
- Stall: at most the near 1.1 s plus one bar is written in a tick. The piece goes on from where it stopped, and the level comes in from zero. In the mock, 'bare' carried stalls of 3 to 10 s without being held up; at 12 s it was held up 2.2 s, with no doubled chord.
- Pause fades the world and suspends the audio clock after 0.34 s. A hidden tab suspends the clock. Sound off sets the master gain to 0. The 6.5 s of written music waits with the clock or is silent, and resumes in place.

## 26 December, 08:08: what became of the four rows (written by the supervisor from MU1's report)

All four are mended; measured with the same script before and after; heard by nobody.

| row | before | after |
|---|---|---|
| QUIET-1, time spent making the hush's sounds (processor profile in the game, two runs each) | 129 and 122 ms | 1.6 and 1.6 ms |
| AHEAD-1, sources still held 16 s after 60 s of the wall going up and down (real sound modules, headless Chrome) | 0 of 7067 | 0 of 7205 |
| AHEAD-2, held sounds laid on themselves when the sounds come late | 16, for 7 to 9 s | none |
| OPENS-1, paused 1 s after the opening, level until the clock stops | stays at -26 to -29 dB | falls from -27 to -70 dB, back in about 0.1 s |

- QUIET-1: the low air makes no new noise; it plays the wind's own noise as two slower copies from two places in it. About 1 dB from the level that landed, 1 to 3 dB darker above 600 Hz.
- AHEAD-1: the leak the readers counted came from a mock; in real Chrome the old code let go of everything too. The mend was made as asked and does no harm.
- The longest frames round the Warden's coming on look runs (236 and 299 ms before, 264 and 181 ms after) show nothing either way on a full PC; the profile time is the evidence.
- Not checked: the pause fade by pressing pause in the game (measured on the sound module alone); a full take from the morning on this build; a phone; what stalls the page.

