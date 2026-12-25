# Stop 6, the Truth lantern: "the engine paints what it cannot see" (design note, 22 Nov 2026)

**25 December 2026 · Historical for story; not waiting to be built.** The Warden argues and does not hunt; the idea of a made-up thing that shines like a true one may still be used in [the whole game](THE-WHOLE-GAME.md).

Status: design only, not built. Stop 6 in `GAME-REDESIGN-ECHO.md` ("Confident isn't correct (hallucination); bring real
sources into the ring (grounding, retrieval, tools)"; "The engine glows bright about a bridge that isn't there"). This
note gives it a learning design in the five-rung ladder (`PROGRESSION-DESIGN-20261113.md`) before anything is built.

## Where the idea came from
Desmic shared a post (22 Nov) about a car display that shows a smooth 360° view from above and behind the car, made by
one neural network from the car's cameras, with the route drawn into the scene. Its replies are the lesson: several
people did not believe it, because it shows places no camera can see ("physically impossible … from 40 feet above").
It is not a photograph: the network fills in what it cannot see, smoothly and with confidence, and the result looks
just as real as what it did see. That is the feeling we want the player to have about Zip's engine: a fluent answer
looks the same whether it was seen or made up. (Inspiration only. The game names no real company, product or
person, and makes nothing depend on knowing the post.)

## The truth to teach (honest mapping)
| In the game | In a real language model |
| --- | --- |
| Fog hides part of the way; the engine paints the hidden part as words and then as light | The model continues past what its context supports, with the same fluency |
| The painted part glows as bright as the seen part | Confidence and fluency are not evidence of truth |
| A page carried into the ring (a map, a sign, a note) changes what is painted | Grounding: putting a real source into the context (retrieval, tools) |
| The lantern shows which glow came from the ring and which from habit | Citations and checking against sources; the model itself cannot see the difference |

What we must not teach: that the model "knows it is lying", or that a source makes it always right. A stale or false
page in the ring still paints a wrong bridge (this rhymes with Blossom Isle's Warden note, by design).

## The ladder
1. **See it.** Mist Isle (working name): a bridge runs into fog. Zip's engine, asked "what's past the fog?", paints a
   lovely bridge into the mist, plank by plank, as bright as the real planks. The player walks it and it holds, this
   time (it read about the bridge in the town's sayings). No caption.
2. **Touch it.** A second fog: the engine paints a bridge again, just as bright. A plank gives way under a test stone
   (no fall for Zip: the skiff catches him, with a joke). The player can compare: the light was the same.
3. **Call it before it happens.** Several fogs at once; the player calls, for each painted way, "seen" or "made up",
   before stepping. The Truth lantern shows the answer after the call: threads from each painted plank back to the ring
   words that fed it, or to nothing but the engine's habit. Rings the Peal on right calls (it is a call before the
   outcome).
4. **Use it under pressure.** The Warden's drones chase; to cross, the player must put a real source into the ring
   (the ferryman's map, a fresh sign) so the engine paints the true way. A wrong or old page paints a wrong way just as
   brightly.
5. **Make something with it.** The player writes the note that helps the next traveller: chooses which source to
   carry so the engine paints a safe crossing for Tavi or Mira. Graded by the deterministic rules (GameRulesSpec): the
   painted way follows the ring.

## Look and awe
The painted part should be beautiful, and that is the point: the same warm light as the real planks, the same
paint strokes, with only the lantern able to tell them apart. Fog as soft layered cards (cheap on every tier); the
painted planks drawn from the engine's light, not from geometry, until stepped on. High: volumetric fog shafts;
Low: the same design with fewer layers.

## Evidence to record
Each call is a learning event (decision `seen-or-made-up`, choice, correct, first try, rules version). Mastery needs a
right call on a new fog after the lantern was put away, not just the stars.

## Open
- Whether this replaces or follows the Stop 6 "bridge" moment already sketched; the order says Stop 6 comes after
  training (Stop 4) and attention (Stop 5), so the player knows guesses come from what was read.
- The fall must stay funny and safe; check with a blind run that no tester reads it as a punishment.
