# The opening and the tutorial mission (redesign, 8 Nov 2026)

**25 December 2026 · Historical.** Zip is not a courier and does not know he is in a simulation; read [the story](THE-STORY.md).

**Status:** design, decided by Claude on Desmic's direction (8 Nov, 16:45–16:51): keep the sim frame (Zip and the
player both know it is a simulation), the jokes and the setting; the opening gave the attack away before it happened;
it should introduce the player to the world; and the tutorial mission, tied to the engine-powers progression
(`GAME-REDESIGN-ECHO.md`), did not exist (the old tutorial was "hang the lantern", which teaches nothing the game uses).

## What was wrong

1. The dusk prologue told that Mira was taken and that a courier goes after her, then the morning showed her calm.
   (Fixed first, same day: the prologue now says only that something far off has begun to listen, then loads the morning.)
2. The first minutes taught walking and tapping, not the game: the Echo (pull a word out of the world) and the
   engine (say it) only arrived after the attack, so the player had never felt what was stolen.
3. The mission (what the game is, what each stop repairs) first appeared in the Warden's lines and Zip's thoughts,
   minutes in. There was no visible link between "my voice is gone" and "the engine lights up coil by coil".

## The opening, in four acts (about 3 minutes before the attack)

1. **The load (12 s, done).** Dusk. The engine drinks rivers of letters. Narrator: a world made of words; every
   morning the sky filled with them; far away an engine had begun to listen; today one small courier had an errand.
   Lab log: `SIM-LAB // run v15 · begin`, `objective: hang a lantern. everything else is unscripted.`, `load 06:40 · the outlook`.
2. **The morning (the crane, exists).** Over the cloud sea, past the outlook, the town waking, the engine small on the
   horizon. Letters drift off people's talk like pollen: this is how the world shows that words are real things here.
   Zip wakes at the outlook. Control hints one at a time (existing).
3. **The calibration errand (the tutorial mission, new).** Mira is the town's engine-tinkerer and Zip's friend; she is
   getting the skiff ready for tonight's lantern festival and uses the morning to check Zip's speech engine.
   Three verbs, each done in the world, each once, none of them explained:
   - **Echo:** Mira says "Hang the **lantern** on the **skiff**." The two words glow in her speech. Zip pulls
     "lantern" out of it (the same absorb as the skiff stop; first success guaranteed).
   - **Say:** at the skiff's hook Zip's chest opens: a one-slot ring and the small lit net. He says the word; the
     lantern rises and hangs; the engine's first coil lights. Mira: "Good. Your engine's tiny, but it's all yours."
   - **Notice:** Mira asks why he beeps before he answers and blinks (existing lines, kept; the jokes stay).
   Zip's thoughts (kept): "Wait… is this a simulation?"; and a new one at the hook: "Is this a tutorial?" with the
   lab's reply on the log: `tutorial: calibrate courier · complete (+1 verb)`.
4. **The attack, now a theft (existing choreography, new meaning).** The noise Mira hears is the engine drinking:
   letters stream off the townsfolk's talk up into the sky. The ship comes down; the Warden takes Mira and strips
   Zip's voice: the one coil just lit goes dark. The player lost something they had used a minute before.

Then the old flow, unchanged: the spark chase gives back the first coil (Echo), the skiff gives Ring and Loop, the
flight, Blossom Isle, and so on, each stop relighting more of the net.

## The mission as the progression, visible

- **The net is the progress bar.** Zip's engine is a neural net that opens from his chest. Before the attack: one coil
  lit. After: all dark. Every stop lights more of it (skiff, Gate, Loom, Chime, ...). It is the same object in every
  stop, so the player always sees "how much of Zip is back".
- **The goal reads as one sentence from the start of the chase:** "Follow the ship" (the engine on the horizon is
  where Mira was taken); the stops repair Zip's engine on the way. The goal text of each beat stays small and in the world.
- **Powers are verbs, one per stop** (`GAME-REDESIGN-ECHO.md`), and with 8 Nov's direction each is also a shape Zip
  can take (signal at the relay, thread at the Loom, bells and warmth at the Chime), always returning to his one home form.

## Build order

1. Prologue words (done, 8 Nov) and its voice clips.
2. Mira's lines for the errand (data: `first-words-story.ts`), the goal texts, the lab log lines.
3. The Echo on Mira's sentence and the one-slot ring at the skiff's hook (reuses the skiff stop's absorb and ring).
4. The theft: the lit coil goes dark in the attack (reuses the engine view).
5. Checks: `flowcheck`, the speedrun, then a blind run; log it in `tools/AI-PLAYTEST.md`.

## Open

- Whether the lantern should be a word Zip finds himself (a hung lantern is a good first "I made that happen") or
  one Mira hands him (clearer). Start with Mira's sentence; test with a blind run.

## Built 9 Nov (first slice of acts 3 and 4)

- Hanging the lantern now lights his first coil in a directed shot (`voiceMoment.play(0, ZIP_AWAKE.start)`), the lab
  toast `tutorial: calibrate courier · complete (+1 verb)`, his thought `tutorial` ("Is this… a tutorial?"), then Mira's
  new line "Good. Your engine's tiny, but it's all yours." (needs a voice clip) before the beep question.
- In the attack, at the Warden's "Thinking, I allow. Talking, I don't.", a glimpse of his net over his head puts the lit coil out
  (`kit/neural-net.ts` `drainTo`, `voice-moment.ts` plays downward).
- Checked: `npm run check` clean; `flowcheck --only title,meet` 15/15 (harness `talkMira` waits for the new film and card);
  the lighting shot looked at on screen. NOT yet: the drain seen clearly on screen (the small net is dim), the speedrun/breaker, a blind run,
  the voice clip for Mira's new line, feel on a real GPU.
- Still design only: the Echo on Mira's sentence (the words glowing in her speech) and the one-slot ring at the skiff hook;
  the lantern is still hung by a button.
