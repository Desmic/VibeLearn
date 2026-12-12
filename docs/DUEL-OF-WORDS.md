# The duel of words: boss fights (first note, 12 December 2026)

Desmic, 12 Dec, 13:30: "I have incredible idea about boss fights we can do, think Harry Potter but with words and no
limit, a magical battle based on current progression and skills unlocked, you speak into mic or type, create objects
even spells and fight the boss, boss also has these abilities".

Status: an idea written down with a first design. Nothing is built. The order of work does not change.
The reference is a feeling (a wizard's duel), never a source: no names, spells, creatures or looks are borrowed.

## Why it belongs in this world
- The world's rule is already "matter is held up by being said". A duel is two speakers saying things into being
  against each other. It needs no new fiction.
- The Warden is the previous courier: the same engine as Zip, grown silent. "The boss also has these abilities" is
  the story's own twist, and the fight is where the player sees it.
- Zip remembers his abilities as the player goes. A duel is where everything remembered so far is used at once.
- The story plan already ends in a duel; this gives every stop a smaller one.

## The fight, in one paragraph
The player says something (by voice, by typing, or by picking from words she has caught). It compiles in front of
Zip in the world's usual 1.6 seconds: a wall, a flock, a storm, a net, a mirror, a key. The boss answers the same way.
What each side says changes what the other can say next, because both are finishing sentences from what has been
said in the arena so far. The player wins by reading what the boss is about to say and making that word misfire.

## Free words in, fair rules underneath
"No limit" is true for what she may say, and false for how strong it is. Two layers:
1. **A reader** (a small language model) turns any sentence into a few fields: what kind of thing (barrier,
   creature, weather, tool, trap, light, change to something already there), its element, its size, where it goes,
   what it does. It never decides who wins.
2. **The rules** (ordinary code) decide its force, from things the game has taught:
   - **Context.** A thing that follows from what is already said in the arena compiles whole; one that comes from
     nowhere compiles thin and frays fast.
   - **Common and rare.** Common words compile plain and reliable; rare words compile strange and strong, and may
     misfire.
   - **Repetition.** A word said again has less force each time. The Warden's one safe word is the far end of this.
   - **Warmth.** Turned up, her words surprise the boss and sometimes her; turned down, they are steady and he can
     read them.
   - **What Zip has remembered.** Each ability opens a kind of thing she can make or a way to use it.
   So the lesson is the strategy: the player who understands how the engine chooses wins sooner.

## The boss plays by the same rules, in the open
- Before the boss speaks, his likeliest next words gather in the air above him with their weights. The player can see
  what he is about to say, as she can for Zip's own engine.
- Each boss is one idea turned into a temper. First thoughts:

| Boss | Its habit | What beats it |
| --- | --- | --- |
| The Gate (a gentle first duel) | Does exactly what the last note says | Give it a better note than the planted one |
| A Loom boss | One enormous word | Cut it into pieces and answer the pieces |
| A Chime boss | Always the single safest word | Change what is safe: set up a context where his word is the wrong one |
| The Warden | All of these, and he takes words away | Keep saying; make things he has no word for |

## Seeing anything she says
- A library of about forty shapes (wall, bridge, bird, storm, net, mirror, lantern, key and so on) that the reader
  picks from, coloured and sized by the words, wearing the sentence that made them as their grain of glyphs.
- Anything the library cannot show compiles as a creature made of its own letters in hard light, which behaves as
  its verb says. Nothing she says is refused.
- Later, as Desmic said for the rest of the dream: shapes made ahead of time by 3D and image models, then sound.

## Voice, typing, and neither
- Voice: the browser's own speech recognition where it exists; a small open recogniser otherwise. The words she said
  appear as lettering in the air before they compile, so a mishearing can be seen and said again.
- Typing: always there.
- Picking from caught words: always there, for a phone on a bus, for anyone who would rather not talk, and so the
  duel can be played and tested with no model at all (a plain word matcher stands in for the reader).

## What it needs, and what it costs
- The reader is the "live writer under a strict director" of the speech-engine note, used the other way round. A
  cheap hosted open model answers in well under the 1.6 seconds the compile already takes; at today's prices a cast
  costs a few thousandths of a cent. A relay is needed to hold the key.
- Nothing runs on the player's device beyond the game, so the frame rate is not touched.
- The model's output is fields from a fixed list, checked by code. The only free text on screen is the player's own.
- Risks: the reader misjudging a sentence (show what it understood, let her re-say); players finding one sentence
  that always wins (repetition and context rules are the defence; needs play-testing); words that should not be
  said (a filter before the reader; the arena simply does not compile them); spoken input in a noisy room.

## Where it sits in the order
After the interface rework and the remembered-abilities task, because the duel uses both. A first test can be small:
one arena, twelve shapes, typed input, the Gate as a gentle opponent, the rules above in code, and a blind tester.
