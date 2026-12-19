# Task PF3: the first look inward, and the seal

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (note its 20 December block: build, don't
test), then `docs/THE-WHOLE-GAME.md` sections 1, 2.3 to 2.7 and row 1 of section 3, then
`docs/FIRST-LEVEL-BUILD.md`, then `experiments/bellweather-arcade/TASK-PF2-NOTES.md` (the play you build on). You work in
the worktree `E:\Projects\VibeLearn\_scratch_review\wt-play` (branch `play-pf2`), where PF2's work is committed; the
docs named here are in that worktree too.

## Why

Desmic, 20 December: "we can visually show how attention works. And it can be presented as a puzzle to the user to
be solved. And later it has to unlock some kind of power some kind of ability that Zip can use. Otherwise the payoff
would not be there." And: "there are two different things. How is it works internally? That we are trying to show
visually through game and fun. And the deeper story behind it." This task builds the first "see it, get it, use it"
for the first level's idea: **the likely next word; what he knows against what is in front of him.** A reviewer
found that a toy is not a puzzle and that a power must not be usable without its idea; both are answered here.

## What to build, in order; finish and watch each part before the next

0. **First, what the supervisor saw in PF2's own pictures** (`quality/pf2/`), to put right before new work:
   - **No lanterns.** Desmic: "why do you think we would use a lantern in that era?" The play data says "lantern"
     in a dozen places (the lamp-post's word, the gardener's line, the town's text, the staples). The thing that
     gives light is a **star**: say it and a small star hangs by him. Replace the word everywhere in the play's data,
     and the lamp-post with something of that world that teaches "star" (a bud of light on a stem will do).
   - **People do not tell the answer.** The gardener says "A lantern would see you through, or a bell. Birds know
     the way over." That names all three solutions. A person may say what is wrong and may use words in passing that
     the player can catch; never the list of answers.
   - **Words in the world are not signboards.** "long" and "bird" stand on little posts like labels on a website.
     A word to be read is a glyph of light on the thing it belongs to, or drifting off it (reuse `glyphs`,
     `air-letters`); a word heard lifts off the speaker as they speak.
   - **Letter blocks must read at play distance.** In `p23-d-blocks.png` they are small grey tiles one can hardly
     see. Make each about knee-high to Zip, bright, in his own light, with the letter clear from the default camera;
     check that he can step onto one again after your shove-then-step change.
   - **The failure mark** ("x too few") is a text tag. Make it a mark of light on the thing itself, no words.
   - The "Say anything…" hint must not show after the loss; his lines must not lag behind fast play (drop a stale
     line rather than queue it); fix the odd kinds you listed (pizza as a wall, net follows, nonsense flies): food
     is carried and eaten, a net catches, and nonsense is a small creature that looks confused.
   - Not done in PF2 and wanted now: borrowed words shown as beads in another colour with their fading; the cost
     lighting on the ring before it is paid.

1. **The place.** A quiet spot by the water on the way after Mira. When Zip stands in it, the world dims and his
   ring opens around him at arm's length: his words as beads on a ring of light. Reuse `src/kit/engine-holo.ts`,
   `beads`, `glyphs` and the ngram; do not build a second engine view. No cards, no panels: everything is light in
   the world.
2. **See it.** Beads that are his glow from inside, brighter the more often he has met them. A word he has only
   just heard is lit from outside and fades as the ribbon moves on. Over the ring, the ghosts: the three or four
   likeliest next words from the real `ngram` given what is on the ribbon, brightest first.
   **The puzzle:** three locks of light in turn, each wanting one word. He cannot pick a word; he can only say one
   that is offered as a ghost. Around the place are things and people that say short lines when touched (data). The
   player chooses what he hears, and in what order, until the wanted word becomes the brightest ghost, then says it.
   Lock 1 needs one hearing. Lock 2 needs the right two in the right order. Lock 3 needs a borrowed word used before
   it fades. Every lock has more than one way through. The ghosts must come from the real counts, never from a
   table of answers.
3. **Get it.** Solving the third lock gives him **Ghosts** for good: from now on, everywhere, the likely next words
   show over his ribbon before he speaks, and tapping one says it. (PF2 may already show a ghost row; if so this is
   the moment it switches on, and before it the fan shows words without their order of likelihood.)
4. **Use it: the seal.** Further on, the way is closed by a seal the Warden left. It is a small duel of words in
   three exchanges, reusing the duel that is built (`docs/DUEL-OF-WORDS.md`, and the kit behind `duel`). Over the
   seal hang *its* ghosts: what it is about to say. In each exchange the player gets through by arranging what is
   heard so that her answer is on offer in time, or so that the seal's own next word comes out wrong. Losing an
   exchange costs one word off the ribbon until the duel ends; losing the duel sets Zip back a few steps with those
   words lying nearby. No health bars. Never won by force. Time slows while she builds her answer.
   The seal speaks in the Warden's voice, tired and kind; three short lines are enough (write them in the world's
   data; they will be silent until the voice session).

## Rules

- Files: new work in `src/kit/` (game-agnostic) and `src/worlds/first-words-inward.ts` (data), wired through the
  play module PF2 made. Do not edit `src/city/` scene files that task SC1 owns; if you need a hook there, write the
  exact change in your notes.
- The two threads have their own looks: beads, ghosts and fine bright lines are yours. Do not draw lines between
  Zip and people, and do not touch the camera's close-up on people.
- Phone first: 844x390, landscape, touch. Everything must be doable with a thumb. Keyboard also works.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch it on
  the RTX (muted, one window, the shared lock: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`, release by
  `mv` to `gamelock-done-<time>`). Read the frame time once in the inward view.
- No git changes. No voice generation. No subagents. Never delete files on this PC. Keep line endings.
- Pictures to `quality/pf3/`; notes in `TASK-PF3-NOTES.md` (done, next, what you saw).
- If the puzzle is not fun when you play it yourself, say so plainly and say what you would change. Do not report
  it as done.

## Report

At most 30 lines: what is built, what you saw playing it (be hard on it), what was reused, the frame time, what is
next.
