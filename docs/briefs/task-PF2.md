# Task PF2: the play of the first level ("all his powers, then none")

20 December 2026. Written by Claude (supervisor) for one Opus worker. City level. You work in your own copy of the
repository (a git worktree) so that the court-scene worker (brief SC1) can build at the same time.

## Why

- Desmic, 20 December: "at the starting of the game, Zip can have many of its powers, so he can say anything into
  existence ... After that, the warden comes in ... takes away all his powers. So now the Zip starts afresh. He
  doesn't have any words after that. So he needs to take up the words from the surroundings as he goes along in
  that level or world. He picks up words he understands things and based out of that he creates things to help
  find Mira or Warden."
- On what Zip can make: "it only produces what he knows so far and what is in his context".
- On the plan below: "So let's build it." And: "The gameplay should be fun, or else we fail."
- A fresh reviewer the same night (`docs/reviews/GAMEPLAY-REVIEW-GR1-20261220.md`) found the earlier play a guided
  tour, and said what the powerful minutes and the empty minutes must contain. Read it.

## Read first

`docs/PLAY-FIRST.md` (all; the three sections dated 20 December are your specification), `docs/DUEL-OF-WORDS.md`
(thing cards, properties, "clever beats big"), `docs/DIRECTING.md`, `docs/briefs/ENVIRONMENT.md` (only the
20 December block at its top), `docs/WORKFLOWS.md` section 4 (build, don't test; keep, reuse, discard), and in the
game folder `TASK-D1-NOTES.md` and `TASK-PF1-NOTES.md` if present. Then the code you will build on: `src/dream/`
(the say line and the crossing), `src/kit/utter.ts`, `made-things.ts`, `say-line.ts`, `word-space.ts`, `ngram.ts`,
`likely.ts`, `beads.ts`, `glyphs.ts`, `air-letters.ts`, `src/city/word-duel.ts`, `src/echo.ts`, and how
`src/main.ts` starts the city level (`level=city`). Say in your report what you did not read.

## What to build, in this order. Each part must be playable before you start the next.

### 1. Everything (the powerful minutes)

In the court of the city level, with no switch:

- **Say anything, and no word is refused.** The player speaks (the browser's speech recognition where it exists),
  types on a keyboard, or taps. The line is drawn in the world as Zip's own lettering, never as a web form.
  A thing the game has a painted form for appears as itself. Anything else appears as **a creature made of its own
  letters in light**: alive, charming, and behaving as the kind of thing the word is (map the word to the nearest
  kind with the word-vector table that exists; kinds at least: carries, floats, lights, bridges, follows, blocks,
  flies). Nothing is ever answered with "I don't understand".
- **A made thing does something, for a reason.** Give every thing properties as data (weight, floats, burns,
  reflects, holds, carries, sticks, grows, and what the duel page lists) and let the world answer them: a heavy
  thing sinks a light one, a floating thing lifts what holds it, wind moves what is light.
- **Three acts:** *bigger* (a word or gesture that scales a thing up to the size of the court), *many* (a flock of
  it), *ride it* (Zip stands on what he made and it carries him).
- **One open problem:** Mira's page gets loose (built before in six ways; reuse it). Anything that fits by its
  properties catches it.
- Limits exist and are far away: a great ring of beads, a long ribbon. Nothing runs out in this part.

### 2. The hook for the loss

Another worker is staging the Warden's scene. You provide, and call from a test key and a URL switch so you can
play it: one function that (a) freezes and whitens whatever the player is making at that moment, (b) takes every
word Zip has, (c) leaves Mira's page on the ground at his feet. Document it in your notes for the scene worker.

### 3. Nothing, and then word by word

- With no words, anything said comes out as loose letters that fall and scatter: a toy, never a thing.
- **The first word is back within twenty seconds:** reading Mira's page gives him its first word.
- **Words are met by doing:** read from a sign or glyph, heard from a person, caught as they come loose from a
  thing he touches. A met word is his for good and is fed to the real next-word engine (`ngram.read`), so the
  ghosts of likely words come from what he has actually heard. A word only heard can be used while its bead is on
  the ribbon, in another colour, and then it is gone.
- **Met words sit on his ribbon to be tapped.** Two words together must be possible inside the first two minutes
  (a quality and a thing: "long kite").
- **Three open problems after Mira**, each with at least three working answers from the words available by then,
  none a fetch quest: a gap to cross, a dark way, a door that will not open to force. Put them on a route out of
  the court using places that exist in the city level. What counts as solved is decided by properties, as data.

### 4. If time remains

Unknown words upgrading from letters to their painted form once the real thing has been met; the first two-word
fusions ("bridge of bells").

## Rules

- **Reuse before you build** and say what you reused. The say line, the word space, the made things, the crossing,
  the borrowing of words and the duel's reader exist in some form.
- **Your checks are only these:** `npx tsc --noEmit` clean, the build succeeds, the game starts, and you have
  played each part yourself on the RTX (844x390, High, muted). No flow test, no `npm run check`, no benchmark.
  Read the frame time once with a court full of made things and report it.
- **One game window at a time on this PC, shared with another worker.** Before you open a game or browser window:
  `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (if it fails, the other worker is looking; wait a minute
  and try again). When your window is closed: `mv` that folder to
  `E:/Projects/VibeLearn/_scratch_review/gamelock-done-<time>`. Never hold it longer than about three minutes.
  Never close a Chrome you did not start.
- Rules, words, things, properties and problems are data in `src/worlds/`; reusable code is kit in `src/kit/`.
  Keep your changes to `src/main.ts` and `src/story.ts` to a few clearly marked lines: another worker is editing
  those files in the main copy and the supervisor will merge.
- Speech and lettering live in the world; no cards, no bottom panels, no permanent buttons. Landscape only.
- Keep every file's line endings. No new dependencies. No git commands that change anything. No downloads, no
  publishing, no voice generation, no subagents. Deleting is not permitted on this PC: move, never delete.
- If something cannot be done, write it in your notes and carry on with the rest.

## Hand back

- Pictures of each part at 844x390 in `experiments/bellweather-arcade/quality/pf2/` and one true-speed recording
  of parts 1 to 3 played through in `quality/pf2/video/`.
- Notes in `experiments/bellweather-arcade/TASK-PF2-NOTES.md`, kept current so the work can be resumed.
- A final report of fifteen lines at most: what can be played, what you reused, the frame time, what is rough,
  what you could not do, and which of a new player's first ten words you expect to disappoint.
