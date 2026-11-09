# Where the confusion and friction come from (diagnosis, 10 Nov 2026)

**Asked by Desmic (10 Nov, 00:29):** "now is the time to rethink game mechanics, if we have this much confusion
and friction, then check what it is, is it the mechanics itself or game tutorial etc."

**Evidence:** every main-game blind run from run 14 (8 Oct, v79) to run 33 (9 Nov), 18 runs with a play log
(`experiments/bellweather-arcade/tools/AI-PLAYTEST.md`), and the design in `GAME-REDESIGN-ECHO.md`. AI testers,
not people: they are slow (anything timed reads worse), see in snapshots and forget early screens; Desmic's
own play is the final word. What follows counts only what recurs across runs.

## The short answer

**The core learning mechanic works. The game around it is what fails, and most of that is structural, not
tutorial and not bugs.**

- The score has sat at **6–7 for a month** (runs 14–33) through ~25 rounds of measured fixes. When that many
  real fixes don't move the number, the remaining friction is in the design, not in the details.
- The **engine (ring, loop, literal machines)** lands in nearly every run, unprompted: "it's basically
  autocomplete… each guess becomes part of what it reads next" (runs 14, 15, 17, 19, 21–25, 27–33). The
  puzzles players remember best are the ones where they **committed, were wrong, and watched the machine
  do it** (relay with the Warden's word, run 32: "it stuck because I actually made the mistake myself";
  the Gate's new orders, run 25; the Loom's "enchanted", run 27: "confidently wrong").
- Four things keep it at 6–7. One is controls; three are mechanics. Only the first minutes are a tutorial
  problem.

## The four sources, by cause

| # | What players say | Runs | Cause | Mechanic, tutorial or tech? |
|---|---|---|---|---|
| 1 | Getting about: camera, hunting words and notes, "walking fiddly and kind of pointless" | 17 of 18 (the top reason the score isn't higher in almost all) | Walking has **no verb**. Between puzzles the only play is finding the next glowing thing; a free third-person camera on a phone taxes every step | **Mechanic** (empty traversal) made worse by **tech** (camera). A month of camera fixes cut the bugs, not the complaint |
| 2 | Puzzles "a tap or two, one obvious answer", "picking from 3 or 4 buttons", "a guided tour", "pressing the button the game wanted" | 17, 27, 28, 29, 32, 33 | The answer surface is a **panel of options** laid over the world. Where the player builds (the Loom's call) or is caught out (relay, new orders) it works | **Mechanic** (interaction format), plus first-try stars that punish the experimenting the engine invites (23, 30, 31) |
| 3 | The voice coming back "coil by coil" read as flavour; "when did I lose my voice?" | 22, 23, 24, 25, 28, 29, 30, 32, 33 (9 of 18) | Getting the voice back **changes nothing you can do**. Ring and loop come with the stop; a coil is a word in a line with nothing on screen to point at. Lines, net glimpses and "that net was my voice" were all added; it still doesn't land | **Mechanic** (progression is narrated, not played) |
| 4 | Context misread: the engine "remembers what it heard around town", "pick the trustworthy notes" | 15, 23, 33 (and 24's play) | **Echo takes words out of people's speech**, which looks like learning, while the ring is meant to be the context; and the engine's 72% for "Blossom" comes right after the player heard "the wind blows toward Blossom Isle". Training and context share one metaphor | **Mechanic** (the metaphor teaches two things at once; it will clash harder at Stop 4, "Echo memory" = training) |
| 5 | First minutes: "mostly watching and tapping Next", lost after the cold open, sim frame "muddied" it | 31, 32, 33 | Long passive stretch, then a free walk with no direction | **Tutorial**: partly fixed (the errand: run 33 got Echo unprompted); the cold-open-to-Mira hand-off is still lost |

Smaller, mostly fixed or tech: stacked text, the shield that felt fake, timers too short for AI testers,
the arrow.

## What to keep

- **Ring + loop + a literal machine that acts out what the engine says.** This is the game. Every lesson
  that stuck was this.
- **Commit, then see** (predict or build, then watch the consequence play out in the world).
- The world, Zip's humour, the Warden's engine on the horizon (beauty and awe land: runs 30–33).

## What to rethink (proposals, for Desmic's call)

1. **Give traversal a verb, or shrink it.**
   - Zip's shapes as movement, from the capabilities direction (8 Nov): ride a relay line as a signal,
     thread across a gap at the Loom, ring from bell to bell at the Chime. Moving *is* using the engine.
   - Put each puzzle's words **in the puzzle's own space** (a "diorama" per stop) instead of across a town:
     no fetch hunts.
   - Consider a **framed camera per scene** (fixed or rail, like a diorama game) instead of a free orbit
     camera; on phones this removes the friction class rather than patching it.
2. **No answer panels: every puzzle is built or predicted, and the machine acts it out.**
   - Keep the Loom's "build the call" pattern; the relay and the Gate become "load the ring, cast, watch".
   - Wrong answers are spectacles worth seeing (the old pillar 2: "sink" sinks the skiff). Replace first-try
     stars with stars for *finding* the funny failures, so experimenting is rewarded.
3. **Make getting the voice back a power you use.** Each repair adds a region to the net *and* a shape or
   verb Zip didn't have (the capability ladder), used straight away in the stop. Drop "coil" as a word;
   show the net's new region light, and the new thing he can do.
4. **Separate "what the engine learned" from "what's on the ring".**
   - The engine's knowledge is old and fixed (its glow, "learned from years of Bellweather talk"); the ring
     is now. Echo should feed the **ring** only, visibly.
   - Don't put the line that names a word just before the engine favours it (the "Blossom" case), or show
     the same ring with and without that line giving the same guess.
   - Decide this before building Stop 4 (Echo memory = training), or the metaphor collides.
5. **Tutorial:** after the cold open, start the player looking at Mira (or let her walk to Zip); keep the
   errand.

## What this is not

- Not a learning-design failure: the intended ideas land more often than not, unprompted.
- Not mainly a bug list: the camera bugs are real and mostly fixed; the complaint survived the fixes because
  walking itself is empty.

## Decisions needed

1. Traversal: verbs (shapes), smaller per-stop spaces, a framed camera, or some mix?
2. Replace answer panels with build/predict-and-cast everywhere (relay, Gate) — and drop first-try stars?
3. Tie the voice's return to new shapes/verbs (the capability ladder) and drop "coil"?
4. Echo feeds the ring only; the engine's knowledge shown as learned-before, separately?
