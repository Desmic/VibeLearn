# Bellweather · From Zip waking to Mira leaving

**25 December 2026 · Historical: notes of 17 December on an opening that has been replaced.** There is no delivery and no trail of lights; Mira going by her own act still holds ([the first level, whole](FIRST-LEVEL-BUILD.md)).

The [floating city build](FLOATING-CITY.md) now starts with a loose letter and carries its shape and sound through to Blossom. The notes below describe the previous opening pass.

17 December 2026 · Local director’s review and implementation notes · The First Words

**The best part is when a sentence gets away from two friends.** Mira sets up the trip, the engine sends the skiff toward the moon, and she deadpans that they’ll need a longer rope. The player sees a rule, an accident and a relationship in one action. Keep that. The opening needs more of that intimacy. At present the player can learn what to tap long before learning why this particular person matters.

## What the player sees

| Moment | Judgment | Change in this build | What still needs work |
| --- | --- | --- | --- |
| Waking | The arch has a strong silhouette. The glowing word and target compete with the baker. A voice from the far outlook is easy to attribute to her. | A folded paper swallow flies in from Mira’s direction. Her first call follows it while it is nearby. Zip drops the delayed tap hint if he has already caught a word. | Give the bakery a human activity with a consequence. Let the breeze carry the smell of the first loaf to someone who wants it. Show the sky city through the arch in layers of light. |
| Bloom, kite, lantern | The first successful word is satisfying. Three errands in a prescribed order underuse the freedom of the premise. | Kept the progression and the child’s shield setup. Moved the festival poster and harbour log away from the main exchange. | Prototype a shared delivery with several solutions. Make a word the player chose resurface in Mira’s behavior. Preserve quick play and the option to wander. |
| Mira’s game | The blink observation and moon joke do more for their friendship than instructions can. Her body previously waited for a dialogue card while she spoke without one. | Mira can talk and look toward Zip during nearby spoken exchanges. | Have her notice what the player tried. The current town character rig still needs a distinctive face, hands and weight shifts for close views. |
| The bargain | Her shield holding is essential. Players should see what they protected before she leaves it. The signpost, beam and overlaid prompt obscured the offer. | She walks along the rail, turns, opens a hand and sends the swallow across. Speech holds the next action. The final line gets its own view. The push prompt yields here. | Let a recognizable neighbour recover their voice on camera. Check if a first-time player understands her choice with sound muted. |
| The threshold | The old ring sat beyond the rail. A lamp split the Warden in two and the dome covered her feet. | Ring and walk now lie inside the rail. The lamp moved. The shield recedes as voices return. If Zip reaches, Mira returns his gesture on the far side. She leaves either way. | Check silhouettes and the look back at full speed. Judge whether the witness shot and the Warden’s next line both earn their duration. |
| The empty space | A game reference interrupted the loss. The painted interface hid the way back to the bell garden. | Zip thinks “But we were going together.” The thought is silent. After his failed call the swallow leads toward the spark. An offscreen folded-letter control turns the view. Walking stays with the player. | Test if a newcomer follows it without being told. The old light trail remains. Remove redundant visual signals only after seeing what players actually follow. |

## Direction for the next playable pass

**Make the first delivery theirs.** One possible opening has a festival letter escape Mira just as Zip opens his eyes. He can use bloom to catch it in a flower, lift a kite to snag it, improvise with the words he knows or follow it on foot. Mira can help a player who hangs back. She remembers the solution and folds the recovered paper into the bird she sends back across the shield. That way the player has a history with the object before it points anywhere. This is a proposal. The current game still follows bloom, kite and lantern.

I would prototype that shared delivery before expanding the skyline. Keep the challenge inside the situation. Prediction is visible in the moon mistake. A player can discover it without a lecture. The future creator tools could capture the sequence of a world action, another character noticing, and a later response once it works here.

## Craft and evidence

- **Art and performance.** Compare the live court with [the city arrival painting](../experiments/bellweather-arcade/authoring/concepts/out/22-city-arrival-chatgpt-20261214.jpg). The build has strong colour and scale cues, a busy middle distance, a flat shopfront and repeated town silhouettes. Give the first foreground a material and lighting pass. The swallow is animated geometry with two hinged folds. The hand pose layers over the existing body animation.
- **Sound and pacing.** The earlier browser run logged the ship music cue, the shield action and the static sequence. No new voice was generated. Listen to the final mix at real speed, especially the gap between the bargain, the return of voices and the static. Accelerated simulation cannot answer that question.
- **Play and accessibility.** Listen to a newcomer describe who spoke, why the shield mattered, whether they could have done anything and where they want to go. Watch before asking. Include players who skip, explore, miss the cast or decline to reach. Check standing, seated and small-screen play, reduced motion and controls with speech closed.
- **Performance and engineering.** A clean Vite build and TypeScript checks passed. No frame-rate claim follows from stepping a simulation. Profile the real transfer and shader warmup in the full city on the intended GPU. Keep [the December review](review-20261210/README.md) as historical evidence.
- **Verification boundary.** An intermediate 844×390 touch run reported an NVIDIA RTX 3060 Laptop GPU and 48 passing checks. Image review still caught a fading actor and an overlapping speech hit target. Automated review stopped subsequent browser runs over incidental Visual Studio telemetry. The final local build b-78c9358a6108 passed [the scene checks](../experiments/bellweather-arcade/tools/mira-check.mjs) at 20, 60 and 120 simulation steps per second with and without Reach. The input check uses a simulated DOM. Final live framing, sign readability, audio timing and a blind playthrough remain open. The public build is unchanged.

## Try it

Use [play-dream.cmd](../experiments/bellweather-arcade/play-dream.cmd) for the city, choose a fresh run and play through Mira’s sentence. During the bargain, use Reach for Mira before she passes through the ring. Watch her hand when she looks back, then call her. Tap the folded letter to turn toward the lost voice. The separate Crossing preview opens in a different part of the game.
