# Check of the critic: Feel, what the hand and the eye get

23 December 2026, evening. Read only. Five pictures opened of eight. Nothing was played, heard or seen moving.
"I saw" means in a picture named here. "By the code" means read, not watched. Paths are under experiments/bellweather-arcade unless they start with docs/ or _scratch_review/.

## Score: 4 (the critic: 3.5)

Slightly higher, for two reasons. Making a thing is richer than the critic says. And part of the lens evidence is from an older game or an older round. The walk, the ground and the rides are as weak as the critic says, so it does not go above 4.

## Verdicts

| Gap | Verdict | Owner |
|---|---|---|
| feel-1 no weight, one pace | stands | nobody for the curves; ZP1 names the run speed; SD1 has the footsteps |
| feel-2 cannot leave the ground | in work | JG1 |
| feel-3 rides drive themselves | in work, order wrong | RD1 |
| feel-4 the lens takes the view | in work, make it much smaller | CM2 and QM1 |
| feel-5 making pops in | stands, but half of it is wrong | nobody for the look; SD1 for the sound |
| feel-6 too little for the hand | stands | nobody |
| feel-7 smoothness not proven | stands | nobody for High on the laptop; TQ1 is on something else |

### feel-1. Stands. The heaviest thing nobody has
- True by the code: src/main.ts:888. Full speed on the first frame, zero on the first frame without a push. Just under .55 of the stick he goes about 1.9 m/s, just over it 3.15. Shift only makes him slower.
- Correction: the run is not ownerless. ZP1 brings `Sprint` and writes down the speed (docs/briefs/task-ZP1.md:22 and 104), but only after ZM1 lands. Starting, stopping and turning round have no owner.
- Correction: the footsteps are written (src/city/living-sounds.ts:87-96) and nothing calls them. SD1 is held back as a detail.
- A trap for whoever builds it: the body's planted stop only fires when speed drops under .4 while his smoothed speed is still over 1.5 (src/zip/zip-motion.ts:107-110). A long, soft slowing down could switch off the best acting he has. Tune the two together.
- 3.15 is also written into the walking help and the test push (src/main.ts:864, 885, 888). Change them together.

### feel-2. In work: JG1
- Brief: docs/briefs/task-JG1.md:21-33 (what the player gets), 80-107 (the first part). I found no notes, no files and no work folder yet.
- The plan is good for the jump itself. It is not enough to put it in the player's hands: the first part stops at a trial copy (line 107), and src/main.ts comes to JG1 last, after SV1, HN1 and TQ1 (line 111).
- It asks for places worth jumping from (line 30) but nobody builds one. The world critic's "one place above the court" is the same thing. Make one package.

### feel-3. In work: RD1
- True by the code: src/city/play.ts:919-931 follows a path and a clock; nine seconds (src/worlds/first-words-play.ts:95).
- Brief: docs/briefs/task-RD1.md:25-32. Work has begun: src/kit/mount-ride.ts was written at 19:12 tonight, src/kit/thing-body.ts at 19:17. The critic did not know this.
- The plan covers the gap. The order does not suit the owner's new word: the wall ride is part four and waits for the split of play.ts and LW1's landing (line 111).
- "Built, so put it in first" is a bit too easy. The wiring touches five files and has never been compiled (TASK-LW1-NOTES.md:63), and there was no floor past z -53.5 on the way on (LW1-D8).
- I saw the newest ride sheet (quality/lw1/r2-kite-turn-and-rest-844x390.jpg). It is the best-looking movement in the game. Nobody has steered it by hand.
- "He stands upright on a cloud" is a little detail.

### feel-4. In work, and smaller than written
- What holds: the first making. I saw it at both sizes (quality/cm2/r2-hand-making-844-b-658883c60b16.jpg and quality/cm2/making-1920.jpg). The lens swings nearly to the opposite side of the court, moves in, and swings back. By the code that is three moves: in, closer at 3 s, back at 5.8 s (src/city/play.ts:381, 463-464, 455).
- It is worse in one way the critic missed: at 1920 the lens is swinging away (4.3 to 5.3 s) while the kite is still being drawn in light. The player's first miracle happens during a camera move.
- What does not hold:
  - It happens once in a game, at the first making only (play.ts:601). It is not how the lens behaves all the time.
  - "Cut at the right edge in talks" is an older round. CM2 mended it: 336 stops checked by calculation, none cut (TASK-CM2-NOTES.md:43). No newer picture of that same talk was found.
  - The testers who complained of a swinging camera played the old game. Today the lens does not turn away from the player's own direction except one slow turn behind him (src/main.ts:667-668 and 675-676).
- Who has it: CM2-R14 asks QM1 to prefer a side within about 90 degrees and to turn more slowly (_scratch_review/sup/followup-CM2.txt:49). In the code tonight the old numbers still stand (play.ts:476 and 381).
- Not quite enough: nobody has asked to drop the second move, or to let the thing finish arriving before the lens leaves.
- `lens-budget.ts` is not needed. Change the one shot.

### feel-5. Stands, but half of it is wrong
- Wrong: "a thing swells up in half a second" and "it pops in". A painted thing is drawn into being for 1.6 s: a lattice of light climbs it, its surfaces fill behind a bright edge, and its letters run along it (src/kit/compile.ts:4-9; 1.6 s in src/worlds/first-words-era.ts:19; called at src/city/play.ts:362). I saw the light at 4.3 and 4.7 s in quality/cm2/making-1920.jpg. The four beats the critic asks for are partly there.
- Right: it is the same 1.6 s, the same .55 s growth and the same 22 sparks for a feather and a house (play.ts:307, 598, 1662). Only things with a painted model get the light drawing by the code; a thing made of letters just grows. Most words are made of letters. Nothing shakes, bends or gives way when a big thing arrives, except a thud for a heavy thing that falls fast (play.ts:101).
- The sound half is written: SD1's `madeSound` gathers first and is larger and lower with size (TASK-SD1-NOTES.md:23). Not wired, not heard.
- So: no new `arrive.ts` from nothing. Give the drawing that exists a length and a force by size and weight, give it to letter things too, and add the ground's and the people's answer.

### feel-6. Stands. Nobody holds the rhythm
- The times are right: control at 64 s, the Warden at 154, control back at 220, the end at 450 (quality/av5/c/whole-1920/timeline.txt, lines 711, 1608, 1956, 4998).
- But it was a script giving right answers fast, on an early build. The 90 seconds of morning is already being replaced: the Warden will come only when the player is making something (docs/DECISIONS-20261210.md:690). MI1 builds that; it is not wired.
- The 120-second silences are only for a player who stands still and does nothing. BP1 calls the pool's "probably right" (TASK-BP1-NOTES.md:101). They are weak proof. Whether the shell's silence is meant is still with Desmic (docs/briefs/task-PB1.md:127).
- Better proof, which I saw: quality/cm2/r2-way-844-b-658883c60b16.jpg. From 164 to 273 s, almost two minutes, he stands at two spots, the pool and the seal, while words are chosen.
- RD1, JG1, MI1 and PB1 each fill a piece. Nobody decides where the high points of movement go.
- Do not start with a chart tool. The timelines already give the numbers. Start with one page that places the peaks, then hold the four packages to it.

### feel-7. Stands. And the worst place is not the morning
- The morning figure is right: about 37 pictures a second at 1920 (3,323 frames in 90 s).
- The critic missed the lower one. In the same run, from 240 to 300 s, after the loss, it is about 29 a second (1,767 frames in 60 s). At phone size the same stretch is about 54.
- The recorder was running, so none of this is a clean result. It says where to time first.
- TQ1 will not close it. Its brief is about Medium and Low matching High, and a lighter load. Its timing list (docs/briefs/task-TQ1.md:57-63) has the court with lighter people, the new body, twelve dragons and the wall ride. It has no whole-level route on High and no delay from press to movement. "High does not get worse" is decided, so High needs its own cost work.
- The 974 ms frame has a mend in the code; the look at it was still waiting (TASK-QM1-NOTES.md:26-29).

## Doubts about what the critic calls locked

- **How his body stops and turns.** It is tuned to a sudden stop. If feel-1 is built it must be tuned again. Do not lock it. ZM1 looked at it only frame by frame.
- **The thumb stick.** The way it appears and follows is fine. How the push turns into speed is not: there is a jump in speed at .55 (src/main.ts:888).
- **The seat and the wall ride.** Good in stills. In the newest sheet he comes to rest standing stiffly upright. No hand has steered it. Lock the shape, not the numbers.
- **The strike.** The column, the lifted ring and the people leaning away are all there, and strong. Black dashes run along the paving seams at phone size in the same picture. That is a little detail.

## Missed

1. **The three things the hand needs most stand in line behind a package that is on hold.** src/main.ts goes to SV1, then HN1, then TQ1, then JG1 (docs/briefs/WAVE3-20261223.md:80; docs/briefs/task-JG1.md:111). SV1 is coming back to a saved game, held as a detail (docs/DECISIONS-20261210.md:728). The walk, the stick for the rides and the jump all need lines in that file. Give the file to movement first.
2. **On a phone the main verb is not free.** After the first line closes, a tap on Zip opens a line that says "say anything" but calls up no keyboard (src/dream/dream.ts:120, 151; gap list line 1245). What is left is the microphone, one phrase at a time, or a short list of words to tap. HN1 has it (docs/briefs/task-HN1.md:29-35), but its lines wait for files in other hands. Nobody has tried it on a real phone.

## Not seen
Motion, sound, steering, any phone, and one whole build of tonight.

## Pictures opened (5 of 8)
quality/cm2/r2-hand-making-844-b-658883c60b16.jpg, quality/cm2/making-1920.jpg (older, 23 Dec morning), quality/cm2/r2-way-844-b-658883c60b16.jpg, quality/lw1/r2-kite-turn-and-rest-844x390.jpg, quality/ha1/f3-v5-844-strike.jpg.
