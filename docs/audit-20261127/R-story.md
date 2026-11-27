# R-story: story, the opening scenes, the characters

## 1. Verdict
The engine lesson is the best part of the game: the moon gag is where runs 43, 44 and 45 each say it clicked, and all three explained the engine back unprompted. Desmic's 13 Nov verdict still holds for the story around it. The first 90 s are a shopping list of words before the world has shown what words do, the villain's motive has lost its setup, and the demo ends on a card. Against BotW, Ocarina or Outer Wilds the pieces are good but in the wrong order: the rule, the bond and the threat need to come before the chores.

## 2. What works, keep it
- **Mira's sentence game and the moon.** "That's when it clicked that my thing just keeps guessing words" (run 45 Q2; same in runs 43 and 44).
- **The theft and the static shout.** The coil drains, then `MIR— kkzzht…` (run 37's most remembered moment). The spark chase gives the voice back.
- **Zip's dry voice.** "Very loyal engine. Terrible navigator." is quoted back (runs 39, 45). The Gate ("pal", "orders are orders") is the best-liked character. The 12-word house style holds in every character line.
- **The want is there.** "I want to actually find Mira" (run 45).
- **The lab title and its jokes** (runs 43, 44 found them funny).

## 3. Problems, ranked by how much a player feels them

1. **The first goal has no "why".**
   - The goal reads "Catch “lantern”, “the”, “shield” (0 of 3)" and is done with three Absorb taps, mostly from where Zip wakes. Run 44 did it in 14 s (steps 3–5): "Wait, that was it? I just tapped three buttons". Run 45 caught the first word without moving.
   - Testers: "catching floating words without knowing why" (run 45 Q2); "felt like nothing" (run 44 Q2).
   - Catching the word "the" means nothing on its own. "Shield" only sets up the attack, with no reason given.
   - The world's rule (a spoken word becomes a thing) is shown only after the lantern, as a 2-s cutscene (`story.ts` `hangEnd → festival`). In runs 43 and 44 "Bread!" arrived together with Zip's "Is this… a tutorial?" (triage, steps 17 and 25). No tester in runs 43–45 mentions townsfolk making things.

2. **The world, Zip's place in it, and the villain's motive are never set up.**
   - Nothing shows what a courier does, why words rise, what the tower on the horizon is, or that Zip is the only machine that thinks.
   - The Warden's "You beep. You blink. You think." lost its setup on 14 Nov. Mira's "why do you beep… other bots don't" and "The bell-ringer bot has never once blinked" are still voiced in `lines.json` but unused, and the town has no other bot.
   - The premise (two awake machines; the attack was a test) exists only in a code comment (`story.ts` ~823).
   - The villain has no face, only a ship with an eye (`05-meet-attack.png`). Testers call him "this Warden guy" and "a flying clock-bat thing" (run 44, step 42).

3. **The meta jokes come before the world.**
   - The first minute has the lab chat, "Wait… is this a simulation?" (9 s), "Are those… NPCs?" and "Hello? Player? The goal's right up there."
   - The idle nag fires after 22 s without Zip moving, even while the player is looking around (`story.ts:1215`).
   - Run 45: "people chatting about… is this a simulation, and I was just catching floating words." Run 44: "the voice kept nagging me… while I was just looking around."

4. **The attack's one action is lost.** "Cast “shield”" never reached the tester in runs 42–45 (0 of 4; runs 40 and 41 got it). Its window is film time 4.6–6.0 s, slowed: partly the harness, but a phone player also gets about 4 s for their only part in the loss.

5. **Dead air after the lantern.** Run 45 waited four looks with no goal (steps 11–14): "right after the brain popped up I just waited around."

6. **The three stops follow one template and the story does not build.**
   - Each stop: the Warden jammed something; NPC button cards ("I'll help", "Thanks, Tavi"); a puzzle; then "Mira passed through here. She left you this." (Tavi) and almost the same from Oriel; a gift.
   - Mira is a captive, so her "passing through" is never explained, and "Mira's marks" are never shown.
   - The Warden only whispers. Zip's "Hold on, Mira" thought sits under the end card (`32-chime-demo-end.png`).
   - Run 45: "aw that is it for now? I wanted to find Mira." The cards also go against "no bottom cards".

7. **The new opening is mostly unvoiced.**
   - In this copy, `public/voice/lines.json` has 123 lines, 56 with no clip. None of the 14 Nov lines (Mira's barks and game, every Zip thought) are in it; all ten of Mira's voiced lines are from the old opening.
   - `FIRST_WORDS_DIRECTION` is keyed to "Words are up! Bet I get more than you!", which is not the line shown.
   - Desmic hears a near-silent opening apart from the Warden; AI testers hear no audio at all.

8. **The Zelda-style town activities (13 Nov) were not built.** FEEL §3 (the baker's order, the bridge bells) is design only.

## 4. Improvements (ranked by impact over effort)

The benchmark moves (judgement, from play):
- BotW shows the threat in the first vista.
- In TotK the arm that saved Link is where his powers come from.
- In Ocarina Link has no fairy, which makes him the odd one out, and every errand has a reason.
- In Outer Wilds each villager hands you one verb, and the real stake is held back.
- Journey shows the goal and never names it.
- Arcane's pilot shows its world through two sisters on one heist.
- Hades has a wry narrator and voiced barks that react to you.

**A. Lead with the rule: catch, then say, then see it (M, Opus).**
- The neighbour's "Bread!" plays on the live camera in front of Zip within 6 s of waking, with no cutscene.
- Each word caught can be said at its own place: "bloom" at a bare bed, "kite" in the outlook wind, "lantern" at the hook. Three different 3-s loops.
- The goal becomes "Lantern Morning: catch a word, say it". "The" moves to Mira's tray.
- "Shield" is set up when a child shouts it at Mira's petal splash and a small dome pops up.
- Where: `first-words-opening.ts` (MORNING_WORDS, FESTIVAL); `story.ts` (`hangLantern` becomes `sayAt(word, spot)` on `kit/made-things.ts`).
- Check: flowcheck, the first thing the player makes within 30 s; blind run, the rule stated unprompted.

**B. Bring back "the odd machine" (S, Opus).**
- A bell-ringer bot loops at the bell frame (townsfolk rig).
- Mira's two cut lines (they still have clips) come back as barks during the race. The Warden's line then pays off, like Link's missing fairy.
- Where: `first-words-story.ts` `morning`.
- Check: asked "What does the Warden want?", the tester names thinking or talking.

**C. Hold the shield beat and give the Warden a face (S, Opus).**
- The film waits at c=4.6 until the cast, or 8 s of real time.
- A lit silhouette appears in the ship's eye at his first line.
- Check: the cast is seen in 3 of 3 runs.

**D. Put the jokes in order (S, Sonnet).**
- The first minute gets one sim joke, as Zip's reaction to the first thing he makes.
- The idle nag resets on look input and never fires before 90 s.
- "Is this… a tutorial?" moves after the lantern film.
- On Start, two lab lines play over the glitch, Hades-style, answering Desmic's "visuals + narration": Pim "Loading Bellweather. Words come true there." Gus "Like our press releases."
- Where: `title.ts`, `first-words-story.ts`, `story.ts:1215`.

**E. Voice the opening (S, Sonnet).**
- Fix the `FIRST_WORDS_DIRECTION` keys.
- On the PC, run `voice-lines.mjs` and `voice.mjs` for Mira, Zip and the townsfolk.
- Add a `voicecheck` to `npm run check`: every opening line has a clip.

**F. Make Mira's marks real, and end the demo on a beat (M, Opus; dialogue by the strongest model).**
- From the ship, Mira says lanterns into being. One hangs on each isle, so the old voiced line "Zip! I kept the lantern. Follow my marks." fits.
- Tavi and Oriel point to the lantern instead of saying she passed through.
- End: Mira's broken voice from inside the tower through the Stream ("They're making it talk with stolen voices"), the Warden's face, then the card.
- Where: `stop2-loom.ts` and `stop3-chime.ts` `thanks`, `first-words-demo.ts`, `story.ts` `startEnding`.

**G. Turn the stop cards into barks and actions in the world (S, Opus).**

**H. Town activities as the skiff's word sources (L, Opus under design supervision).** The baker's order ("fresh bread" against "fresh paint") and the bridge bells replace "Find the skiff's words".

### The proposed first five minutes
| Time | Player does | Lands |
|---|---|---|
| 0:00 | Start; two operator lines; glitch | Sim frame and the world in one joke |
| 0:06 | Eyes open; "Bread!" becomes a loaf | The rule, shown |
| 0:20 | Race Mira; say "bloom" at a bed and "kite" in the wind; the bell-bot loops; "You blinked." | Catch and say; Zip is the odd machine; coils light |
| 1:30 | "Lantern high" at the hook; coil 3; "Is this… a tutorial?" | Order matters; the mission shows on the net |
| 2:15 | Mira's game; the moon; on the outlook the tower is in frame: "It started humming last week." | Bond, want, the threat seen but unnamed |
| 3:00 | Attack; the film holds for "shield"; the dome cracks; the Warden's face | The player's part in the loss |
| 4:15 | Static shout; every coil drains; the spark flees | What was taken = what was learned |

## 5. Bold ideas

1. **"Version 14."** The title already says it: "Last one was a bit… evil corpy" (`title.ts:14`) and `warden.v14 … archived? (check)` (`title.ts:33`).
   - The idea: the Warden is the archived previous training run, still running. He and Zip are the only awake minds in the sim, and he collects voices to build his tower and "be the one that ships".
   - Two layers of stakes, Mira and what Zip is. The AI-race jokes tie to the lesson, it suits 18–25 players, and the attack stays a surprise. The demo could end on Gus: "Pim… why is v14 still using compute?"
   - Desmic said on 9 Oct that the title needs no payoff, so this is an offer for him to decide. Fable for the spine; Opus to wire it in.

2. **Colour comes back with the voice** (FEEL §5.2, not built).
   - After the theft the town goes grey and its words stop drifting. Each coil brings back a band of colour and new chatter.
   - Progress becomes the world (as in Gris and Journey). M–L, Opus with the graphics owner.

## 6. Requests
- A human-speed capture with audio (video or 1-fps frames), title to skiff, RTX High, 844×390: pacing, voice and the shield window as a person sees them.
- At 1x: the real seconds "Cast “shield”" is on screen, and the wall-clock time from Start to the first thing the player makes.
- Does the PC repo's `lines.json` have the 14 Nov opening lines? This copy has none.
- A still at attack c≈2.6: does the Warden read as a character?
