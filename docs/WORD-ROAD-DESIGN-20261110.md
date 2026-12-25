# The Word Road: magic and majesty, with the lesson inside it (design, 10 Nov 2026)

**25 December 2026 · Historical.** The road from isle to isle and its final contest belong to the old game; read [the story](THE-STORY.md).

**Desmic (10 Nov, 00:37):** "I'm up for what best you can do, what we want is a magical experience, majestic,
how can we make player feel it? also pass info in the process." Claude decides (his standing call). Built on the
diagnosis in `MECHANICS-DIAGNOSIS-20261110.md`: the engine works; walking is empty, puzzles are answer panels, the
voice's return changes nothing you do, and Echo blurs memory with context.

## The idea

**In Bellweather, whatever the engine says becomes real in the sky.** Each word Zip's engine speaks is laid as a
stone of light, and the sentence becomes a road he travels. The player never reads how a language model works;
they ride one, word by word.

- **Majesty** comes from scale: a sentence unfurling across the cloud sea toward an isle, the Warden's vast
  net on the horizon drinking rivers of the town's words, and at the end your road against his.
- **Magic** comes from agency: your words make the way. A good sentence holds; "um" is a stone that flickers
  out; "sink" curls the road down into the clouds (and Zip pops back out, laughing).
- **The lesson is the mechanism, shown at world scale**, never a caption:
  - each new stone draws threads from *every* stone behind it (it reads everything so far);
  - the stone it says comes back as the next step of the road (the loop);
  - the other guesses are fainter branches that fade (brightness = probability);
  - later, the road behind darkens past a certain length: the engine can no longer see it (the context
    window); and at warmth, the road forks and wanders (sampling).
- **Music:** every word rings a note; a sentence that makes sense plays a melody, nonsense is dissonant.
  The ear learns "sense" before the eye does.

## Pillars

1. **Your sentence is your road.** Speaking is how you travel. Flights between isles are flown along the sentence
   that woke the skiff; later, Zip rides lines as a signal (his first shape, already built).
2. **The sky remembers; the road reads.** What the engine learned long ago hangs in the sky as faint
   constellations (word pairs it has heard, like "toward → Blossom"). The road is only what is in front of it now.
   Echo puts words on the *road*, never into the stars. (Fixes run 33's "it remembers what it heard"; sets up Stop 4,
   where teaching it a saying adds a new constellation.)
3. **Every repair is a power you use at once.** The net on Zip's chest grows a region and he gains a verb or a shape
   (signal at the relay, thread at the Loom, bells at the Chime), used straight away. No "coil" in the words.
4. **Commit, then witness.** No answer panels: lay words, cast, watch the road go where they lead. Wrong roads are
   spectacles worth seeing; stars reward finding the funny failures, not only first tries.
5. **Small places, big sky.** Each stop is a compact diorama with its words drifting in the air near the people who
   said them (no hunts across town); the far view is the reward.

## Where each stop goes

| Stop | Road | Lesson |
|---|---|---|
| Opening errand | "lantern" becomes the first stone; the lantern rises on it | words make things happen |
| Stop 1, the skiff | the cast sentence lays the road to Blossom Isle; you fly through your own sentence, word by word | next word from everything so far; the loop |
| Blossom Gate | the notes you hand in become the road's start; it bends wherever they point (the Warden's sign bends it into a cage) | it only knows what is on the road |
| The relay | Zip as a signal rides the line word by word; a planted word derails him | what it reads decides what it says |
| Loom Isle | words shatter into stones (pieces); past six stones the road behind goes dark | pieces; room |
| Chime Isle | the road forks; warmth chooses how it picks branches | sampling; temperature |
| Stop 4 | new constellations from an isle's sayings | learning from text |
| Finale | your road against the Warden's | all of it |

## Build order

1. **The first road** (this slice): the skiff's sentence becomes the flight to Blossom Isle. The rings carry the words
   in order; as the skiff lifts, they light one by one ahead with rising notes, threads joining each word to every word
   before it; flying through a word flares it. Kit: `kit/lane-flight.ts` (`words` option), so any game can use it.
2. **Built (10 Nov):** words on the wind. Near the outlook, the skiff's words lift off their speakers one after another and drift to circle Zip (radius 1.8 m, chest height), each keeping a thread back to who said it; "Skiff" stays on the hull. Data: `drift: true` on a word source (`first-words-echo.ts`); code: `echo.ts`. Tried first and dropped: gathering them at a fixed spot in front of the skiff (the bell gateway's beam hid them from the real follow camera, whatever the height).
3. The Gate's road; the relay as a signal ride.
4. The constellations (learned) in the sky, separate from the road.
5. Framed cameras per diorama on phones.
6. Loom and Chime roads; stars for discovered failures.

Each step: measured, checked (`npm run check`, flowcheck, flightprobe), and a blind run.
