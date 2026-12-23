# Critic: feel (23 December 2026, evening)

Read from code, notes, tables and ten contact sheets. Nothing was played, heard or watched moving. The sheets come from workers' copies, not one whole build of tonight.

**Score: 3.5 out of 10.**

**In one line:** The body acts well and the lens is careful, but the hand gets one walking speed, no jump, rides that drive themselves and long stretches with nothing to do.

## Why

1. The feet have no weight. `src/main.ts` 888 moves him 3.15 m/s times the frame time from the first frame of a push, and not at all on the first frame without one. No speeding up, no slowing down, no faster run. The body fakes the weight afterwards (`src/zip/zip-motion.ts` 109 to 199).
2. He cannot leave the ground. No jump or glide exists in the game; JG1 is only a brief.
3. The rides take the stick away. `src/city/play.ts` 919 (`tickRide`) reads a fixed path and a clock: 9 seconds round the court, 3.4 seconds over the player's own bridge.
4. The one ride that is steered, on the wall of water, looks like the best thing in the game (`quality/lw1/ride-1920x1080.jpg`) and is not in the story.
5. The first making is a real event, but the lens goes to several different views within about seven seconds (`quality/cm2/r2-hand-making-844-b-658883c60b16.jpg`, 19.0 to 26.7).
6. In the last whole run on record (early 23 December, scripted) the player had 90 seconds of free play, then 66 seconds without control. From first control to the end took about six and a half minutes (`quality/av5/c/whole-1920/timeline.txt`). The plan says twenty.
7. A player who waits in the shell, at the gap or by the pool got nothing for 120 seconds, the whole time watched (`TASK-BP1-NOTES.md`; build of 08:20, since worked on).
8. Big hitches are mostly gone after loading in that run: the worst was 120 ms at laptop size and 81 ms at phone size. But the laptop run drew only about 37 frames a second in the morning, with the recorder on. That is not a clean timing.

## Close to the bar: leave alone

- **How he stops and turns in the body:** feet planted, trunk sprung, head leading. `src/zip/zip-motion.ts` 143 to 203. Read in code, not seen moving.
- **The steered seat and the wall ride's shape:** climbing costs speed, dropping gives it back, nothing to lose. `src/kit/steered-seat.ts`, `quality/lw1/r2-kite-turn-and-rest-844x390.jpg`.
- **The strike that brings him:** silence, column, a ring of paving lifting, people bracing. `quality/ha1/f3-v5-844-strike.jpg`. Stills only.
- **The thumb stick's design:** it appears under the thumb and its base follows. `src/kit/joystick.ts`. Not felt on a phone.

## Gaps, heaviest first

### feel-1. His feet have no weight and only one pace (M, nobody)
- **Player sees:** He is at full speed the instant the stick moves and dead still the instant it is let go. Pushing harder never gives a run.
- **Evidence:** `src/main.ts` 888. Past .55 of the stick he jumps from 1.9 to 3.15 m/s. Position reverses at once while the turn eases in after it, so by the code he slides backwards for a moment. `src/city/living-sounds.ts` has his footsteps, and nothing imports it.
- **Why it separates:** In a top game crossing an empty square is already a pleasure.
- **Closed when:** One recording at both sizes: stand, walk, run, hard turn, reverse, stop. Speed rises and falls as a curve, no foot slides, each step is heard.
- **Build:** `src/kit/stride.ts`, pure motion: stick in, velocity out. Quick start (about .1 s), short slide to a stop, a planted reversal, a smooth stick curve, a real run on top. Tune it in plain node, then one marked line in `move()`. Wire the footsteps from SD1 with it. ZP1 brings the `Sprint` clip and proposes the top speed.

### feel-2. He cannot leave the ground (L, JG1)
- **Player sees:** A city that floats, and every edge is an invisible wall.
- **Evidence:** `docs/briefs/task-JG1.md`; `src/main.ts` 888 sets his height afresh each frame; no `src/kit/leap.ts` was found.
- **Why it separates:** Height is the promise of this place. A top game lets the player touch what it shows.
- **Closed when:** One unbroken recording: run, leap, hang, glide, land with weight; then a missed edge that brings him back soon.
- **Build:** JG1's first part: `src/kit/leap.ts` and `src/kit/leap-ask.ts`, tuned after feel-1's speeds so the run carries into the leap. Give it one place worth jumping from in the court.

### feel-3. The rides drive themselves, and the best one is not in the game (L, RD1)
- **Player sees:** She makes a dragon, gets on, pushes the stick, and nothing changes. The wall of water stands over the whole level and she never rides it.
- **Evidence:** `src/city/play.ts` 897 to 931; `rideSecs: 9` in `src/worlds/first-words-play.ts` 95; `quality/pl1/after2-03-the-ride-and-the-gate-844x390.jpg` (he stands upright on a cloud); `quality/lw1/ride-1920x1080.jpg` (only with `?wallride=1`).
- **Why it separates:** The reward for making something is to use it. Here the reward is to watch.
- **Closed when:** One recording with the stick shown: the dragon banks when the thumb moves. Then the wall ride reached from the seal without an address switch.
- **Build:** Put the wall ride into the story first; it is the nearest big win. Then `src/kit/mount-ride.ts` on the steered seat for dragon, kite and boat, and his own bridge walked on his own feet.

### feel-4. The lens still takes the view away (M, CM2)
- **Player sees:** She says her first word and the picture goes to several places in seven seconds. She stops near people and Zip is cut by the edge.
- **Evidence:** `quality/cm2/r2-hand-making-844-b-658883c60b16.jpg` (19.0 to 26.7; he is at the left edge at 22 to 24); `quality/cm2/r1-talks-1920-b-ee53862123d5.jpg` (20.0 to 22.6 cut at the right; an older round, since worked on); `src/main.ts` 654 to 800, many rules on one lens. Old-game testers complained of a camera swinging by itself again and again (`tools/AI-PLAYTEST.md`).
- **Why it separates:** A top game's lens feels like the player's own eyes. She never has to find herself again.
- **Closed when:** A recording of the first word at both sizes: one move in, one move back to the same view, Zip whole throughout. A log shows no turn over 30 degrees that she did not ask for on the walk to the door.
- **Build:** `src/kit/lens-budget.ts`: one place that counts every turn the game makes by itself and refuses a second one within a few seconds. Making gets a single slow push from where the lens already is. Add a look-ahead when he runs.

### feel-5. Making a thing is light: it pops in (M, nobody for the feel)
- **Player sees:** A word is sent and a thing swells up in half a second with the same small burst, whether it is a feather or a house.
- **Evidence:** `src/city/play.ts` 307 (grows in .55 s), 598 (same 22 sparks for all), 1662 (one curve for all). `src/kit/hitstop.ts` is not used by the play. The town answers the first making 1.8 s later (608). The sound does differ by material (`src/sfx.ts` 205) and a phone gives a short buzz.
- **Why it separates:** This is the game's main verb. A top game makes its main verb the best second in it, every time.
- **Closed when:** Three recordings with sound, feather, dragon, house. With the picture hidden one can tell which is which; with the sound off, too.
- **Build:** `src/kit/arrive.ts`: four beats, gather, held breath, arrival, answer, with time and force set by size and weight. The ground, water, cloth and nearest people react at once. It reads the thing's existing `weight` and `size`. The first part is a bench page with six things; then one line in `made()`.

### feel-6. The first ten minutes give the hand too little (L, nobody for the whole)
- **Player sees:** About a minute of film, a minute and a half of play, a minute of watching again, then small locks answered by standing still and choosing words.
- **Evidence:** `quality/av5/c/whole-1920/timeline.txt`: control at 64 s, the Warden at 154 s, control back at 220 s, the Gate at 431 s, the end at 450 s. `quality/bp1/silences.jpg`. MI1, CT1 and PB1 each hold a part of this; no one holds the rhythm.
- **Why it separates:** A top game alternates tension and release, and the hand always has something it wants to do next.
- **Closed when:** A chart of one whole run, second by second: in control, watching, waiting. No stretch over 20 s without either control or a scene worth watching, and at least one high point of movement before the Warden and one after.
- **Build:** `tools/pace-chart.mjs`, which draws that chart from the timelines that already exist. Then one owner for the rhythm: a play peak in the morning (leap or ride), the wall ride after the seal, and an answer from the place itself when she waits.

### feel-7. Smoothness is not proven, and it may be poor on the laptop (M, TQ1)
- **Player sees:** Possibly a picture that drags at laptop size. Nobody can say, because no clean measurement of today's game exists.
- **Evidence:** The same timelines: 2,210 frames in 59.8 s of the morning at 1920, about 37 a second; about 51 a second at 844. The recorder was running, so this is a warning and not a result. The game's clock also slows when a frame passes 50 ms (`src/main.ts` 1392). One frame of 974 ms was found at the first making (`TASK-QM1-NOTES.md` 26); a mend is written.
- **Why it separates:** Weight, timing and a sure lens are all lost if frames are uneven.
- **Closed when:** One timed table with the game alone on the card: steady 60 on High at 1920x1080 through morning, Warden and wall ride, no frame over 50 ms after loading, and the delay from press to first movement.
- **Build:** `tools/probes/feel-frames.mjs`: the fixed route, no recorder, frame times and press-to-move delay per place. Then TQ1 spends its time on the worst place only.

## What I could not judge

- **How steering feels in the hand.** Two minutes of a real thumb on a real phone, screen and hand filmed together; the same on keys.
- **A gamepad.** Its files exist (`src/hands.ts`, `src/kit/gamepad.ts`) but `main.ts` does not call them. One run once HN1 is wired.
- **Whether his run, turn and stop look right moving.** One 60-frames-a-second recording of feel-1's six moves, body v5.
- **How the wall ride steers.** Silent films exist in `_scratch_review/lw1/films/`; I did not watch them. A person steering it for three minutes settles it.
- **Sound with action.** One recording with sound of the first ten minutes.
- **Whether it is fun.** One fresh player on one frozen whole build. No fresh player has played this level.
- **True speed and loading on a phone.** One timed run on the Galaxy F15.

## Pictures opened (10 of 10)

All under `E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/`:
- cm2/r2-hand-making-1920-b-658883c60b16.jpg
- cm2/r2-hand-making-844-b-658883c60b16.jpg
- cm2/r2-way-844-b-658883c60b16.jpg
- cm2/r1-talks-1920-b-ee53862123d5.jpg
- lw1/ride-1920x1080.jpg
- lw1/r2-kite-turn-and-rest-844x390.jpg
- zm1/06-acts-v5.jpg
- pl1/after2-03-the-ride-and-the-gate-844x390.jpg
- bp1/silences.jpg
- ha1/f3-v5-844-strike.jpg
