# Readers over the opening film's sound level (MU1)

Written up by the supervisor on 26 December 2026 at 06:56 from the kept results of the readers' run of the night before (workflow `review-mu1-film-level`, run `wf_0df4218d-87f`; the change is commit `d14d397`: the film 14 LU under the morning brought to 5.2 under, the strike 6.3 dB over the stars after a held breath). Three readers; 2 findings in all. By reading only; nothing heard.

## Reader 1

**What it traced.** No findings on the score side. This was read from code only; nothing was run or listened to.

1. `grow`
- src/kit/score.ts:107: without `grow`, a play makes the same calls in the same order as HEAD: one setValueAtTime(v, t) on dry and wet, then the tone. No other line of the player changed.
- `grow` is passed in one place only, first-words-score.ts:401, and only when `film.playing` is true at the moment the morning starts. That is the real condition; no "after the film" flag is kept.
- The other three starts of the morning (after a page that was not caught, after the catch or the chase, and the town getting its voice back) never pass it.
- With no film (Continue into the morning, `title=0`), `film.playing` is false and `phase === 'play'`, so the music starts at its full level at once, as on HEAD. `run=warden`, `run=wall` and `run=gate` play no film either (story.ts:2060). It cannot stay 12 dB under, because the rise is scheduled on the audio clock in the same call as the start.

2. Re-entry
- The start is guarded by `on !== 'morning' && was.phase !== 'morning'`, and `was.phase` becomes 'morning' on that same tick. Later ticks only call intensity() and back().
- From the start (film 60.2) to control (63.4) the film stays `playing`. finish() then calls onDone, which calls run.start and sets phase 'play' in the same call. No tick falls between with neither true, so the piece is not stopped or restarted.
- Pause and a hidden page suspend the audio clock, and soundscape.tick returns before the chooser while the context is not running. The rise waits and goes on, and nothing is started again.
- A lost graphics context does not touch the score. A replaced sound context starts the morning again, with the rise only if the film is still playing, otherwise at full level.
- A caught page, a scene or Mira's theme never brings the 12 dB dip back.

3. The earlier start
- The last tonal film cues are over by then. 'whole' is at 53.9 and gone by about 57.7. The breath's one sung note runs from about 57.85 to 59.45, and its last noise ends about 60.25. Only the child's laugh is left (60.0, plus .05), and it has no chord under it, so no two tonal beds in different keys sound together.
- The morning's first chord (A C E G) lasts 4 beats, about 3.6 s, so its low F now comes at about film 63.9 instead of 64.9, half a second after control.
- Nothing else reads the score's start. The run's steps and its first line count from run.start, the outdoor bed from film.t (handover minus 2.2), and her page's chase from its own `looseAt`. forget() sets the score's clock to 0 at the start, which is harmless.

4. Skipping the film
- skip() sets t to 61.1, which is past 60.2, so the morning starts on the next sound tick (on HEAD about .1 s later). It starts from 12 dB under and rises over 2.4 s, while the film's sounds fade in .3 s. Control comes about 2.3 s after the skip, with the music within about .5 dB of full.
- There is no laugh on this path, so the first second or so after a skip is softer than on HEAD: about 7 dB under at 1 s, on top of the strings' own 1.8 s attack. The court's outdoor bed is already coming up under it (about .6 of its level). It is a soft entrance, not a hole or a stuck level, so I do not count it as a defect; worth one listen.
- Skipping between 60.2 and 61.1 does not start the music twice. After 61.1 a tap does nothing.

5. Kit rule
- The new option and its comment in src/kit/score.ts name no place, person, cue or word of the level.

6. Clicks and nodes
- The new gain sets happen on two gains just made, still at 0, with no notes on them yet (the first note is .06 s later). The start value is above 0, so the exponential ramp is valid.
- One possible fault was checked and cannot be reached: fade() during the rise would cancel the ramp's end and drop the level back to 12 dB under in one step. The only calls to fade() are chase, page, stop and reset, and none can happen in those 2.4 s. The rise ends about .8 s before control in a full film and about .1 s after it on a skip, and the Warden's leave() works on the buses, not on these gains.
- intensity() is not scheduled during the rise either: it is not called while the film plays, and the first call after has the same value (.3) and returns early.
- `grow` makes no nodes. Each piece's nodes are still released in tick(), as before.

No findings.

## Reader 2

**What it traced.** By reading, plus one small calculation of key peaks from the cue formulas. No browser was started and nothing was heard.

1. THE GAIN: sound. `bus()` makes one gain per `filmSound()` instance and per audio context, set to 3.76 before it is connected to `a.master`. The opening film keeps one instance for the page's life (`early` in opening-film.ts; roomNow fills it at the first typed line, and play() reuses it). A second film therefore goes through the same single gain: never two in a row, never multiplied again. It is not disconnected at the end, but it is one idle node. The lab's end scene makes its own instance, but only calls `room()` (empty) and `stop()`, so it makes no gain. When the sound device is replaced, `up.context !== a.ctx` builds a new gain on the new context. In `lab()` the old local `bus` was renamed `out`, and nothing there still needs the outer `out()`. Cue gains whose sources have ended pile up no more than before.

2. SKIPPING: sound. A tap or key after 2.5 s calls `stop(.3)`. It cancels the breath still to come, fades and stops every entry in `live` (a source due later is stopped before it starts, and its gain is held at 0), and fades the lab's typing and light through `labOff`. `cast.jump` puts the clock at 61.1, and the cast's `once` fires only cues less than .5 s old. So the strike (50.4), `whole` (53.9) and the child's laugh (60.0) do not play after a skip. A skip at the strike fades blow, stones and plates in .3 s, because all of them are kept in `live`. In the last second (60.2 to 61.1) the laugh fades in .3 s. After 61.1 a tap does nothing, and `finish()` fades over 1.2 s. The old `rising` list can only be faded again, which is harmless.

3. PAUSE, HIDDEN PAGE, MUTE: sound. `audio().master` is sfx.ts's `world` bus, which goes into the real master and then `LOUD`. The new gain sits before `world`, so pause, mute, master volume and the suspended clock all still act on it. Every cue goes through `out()` or the lab's `out`, and both connect to `bus()`. None went elsewhere before, and none bypasses it now. The lab's re-laying after a hidden page fades the old bus in .05 s and builds the new one on the same gain.

4. WHAT ELSE IS CAUGHT: nothing foreign. The room's hum (`roomAhead`, kit/soundscape.ts), the UI's effects, the town, the score and the unused town saying are all outside it. On Continue with a late city, the singing light is lifted too (no typing, no key). It ends through `lab.lift` -> `roomEnd(1.1)`, so it does not ring on into the saved place. The keys: see F2.

5. LOUDEST OVERLAP: the strike. The last stage's limiter begins near -6.6 dBFS at the output. The blow's sine is .3 x HIT x 3.76 = .42 at the bus, about -6 dBFS out. With its low noise, the lifted wind and two or three stones (about -12 dBFS each), I estimate a sum near 0 dBFS before the limiter, for about .2 to .3 s. The limiter holds it, which agrees with the builder's measured film peak of -6.1 to -6.4. The seven voices before it reach only about -21 dBFS RMS (peaks near -10). The child's laugh is one cue at .1. Nothing stays on the ceiling longer than a moment.

6. CLICKS: none from the change. The lift is never changed while sounding. The strike's `setValueAtTime(.3 * HIT)` steps a gain whose inner gain is at 0 at that instant, as before. Fades hold the current value first.

RULES: the kit code in the change names no game content. No other task's behaviour was changed without a mark on my side.

### F1 The moment he lands loses most of its contrast. The blow in the paving was about 13 dB above the falling stars before it and is now about 3 dB above them. Its own ring of stones and plates came up by the full lift while the blow did not. The builder's notes state this cost; it is a trade-off and not a coding fault.

**File.** src\worlds\first-words-film.ts

**Line.** 14 (sound: { lift: 11.5, strike: 3 }); used in src/film/film-sound.ts, strike(), the lines with HIT

**Weight.** might notice

**What.** The moment he lands loses most of its contrast. The blow in the paving was about 13 dB above the falling stars before it and is now about 3 dB above them. Its own ring of stones and plates came up by the full lift while the blow did not. The builder's notes state this cost; it is a trade-off and not a coding fault.

**Trace.** The player watches the film to 50.4 s without skipping. HIT = 10^((3 - 11.5)/20) = .376, so the blow's sine goes from .3 to .42 at the bus (+3 dB), while the stones go from .055 to .207, and the wind, the voices and the plates also rise 11.5 dB. The blow stood 14.7 dB over the first stone and now stands 6.2 dB over it. The builder's offline render: stars -34.7 to -23.2, blow -21.3 to -20.2. The .14 s of silence before the blow is still there and helps. On a phone speaker the sine (92 falling to 38 Hz) is hardly heard either way, so this concerns headphones and the laptop. Certain about the numbers; whether it feels weak needs a listener.

**Mend.** Do not simply raise `strike`: the blow already peaks at about -6 dBFS, where the last stage's limiter begins, so more would mostly be held down. Take the things around it down instead: in `arrival()` lower the voices (.036) and the two beds (.05) by about 3 to 4 dB, and in `strike()` the stones (.055) by about 3 dB. Then listen once. If the listener is content with the blow as it is, leave it.

### F2 When the city loads late, the single key pressed before the light is now as loud as the film's loudest moment, the blow. It is about 6 dB louder than the key pressed when the city is on time, and about 9 dB above a UI tap.

**File.** src\film\film-sound.ts

**Line.** 148 (the `enter` key in lab(), v .3), against key() -> click(.3, 1150)

**Weight.** small

**What.** When the city loads late, the single key pressed before the light is now as loud as the film's loudest moment, the blow. It is about 6 dB louder than the key pressed when the city is on time, and about 9 dB above a UI tap.

**Trace.** Press Start on a slow machine or first load. The lines are typed, then at `waitAt` the key sounds through the lab's bus and the new gain. My calculation of peaks at the output before the limiter: this key -16.1 to -4.6 dBFS (the builder measured -6.0 after the limiter), the typing -27.0 to -15.5, the on-time key -22.0 to -10.5. sfx.tap is about -13.4 and does not go through the gain. The 6 dB between the two film keys and the 11 dB over the typing were there before the change. Only the absolute level is new: a short knock in a near-silent room. It is one .1 s sound, does not clip, and plays only in the late-load path. Fairly sure of the levels; unsure anyone would mind.

**Mend.** In lab(), change the enter key's levels from [.3, .1] to about [.16, .055]. That matches it to the on-time key, still about 5 dB over the typing.

## Reader 3

**What it traced.** 

No findings.
