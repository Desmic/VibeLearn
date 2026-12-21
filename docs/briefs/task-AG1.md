# Task AG1: the arranging game, one small slice in the first level (the Warden's trap and the way out)

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
This brief is also the design note for the slice.

## Why (Desmic, by voice, 21 December; all of it is in `docs/DECISIONS-20261210.md`, newest entries)

- "We can have set of emojis that we have to arrange in certain order. To produce a certain word or produce a
  certain effect ... we can use objects, we can use any other thing. So the parallel is Zip pays attention to that
  figures it out and then the effect happens."
- "What I want is kind of a puzzle that makes everything fun ... you will use a set of emojis, a set of words, to
  produce a certain effect, that let's say open a door let's say hit something produce missile that destroys
  something".
- "not only words ... a screenshot ... a picture"; and "It is not really that open-ended. So everything the player
  can use in game. So we will provide those things in game, they can do some things in game to produce words or
  images or any screenshots of even scenes or screenshot of somebody, let's say crying or ... a person running".
- "Zip would have this set of words and abilities and effects that it has gathered throughout the story"; the
  microphone "to bring up certain words and certain abilities"; "if they can't use a microphone, we will have a
  wheel ... Which would be visually attractive".
- The Warden "traps it ... takes away Zip's speech engine so that he can no longer create as he did before. Then he
  had to solve a puzzle to get out of that space"; "He would use words and other things in his context ... What he
  loses is his ability to speak"; "he doesn't trap someone in a puzzle which cannot be solved. He purposefully
  gives an opening"; "He desperately wants to be corrected. He is in state of confusion, but he doesn't show that."
- "we have to build a gameplay mechanic and loop such that ... they want to play".

Read first: `docs/THE-WHOLE-GAME.md` sections 2.4 and 2.9 to 2.11, `docs/THE-STORY.md` sections 3, 4 and 6,
`docs/DIRECTING.md` (rule 1 above all), `docs/IN-WORLD-INTERFACE.md`, then `src/city/play.ts` (its header comment
is the map of the play), `src/worlds/first-words-play.ts`, `src/kit/inward-ring.ts`, `src/kit/say-line.ts`.

## The slice, as the player meets it

**In the morning (he has all his words).** Pieces come to him from the game, by what the player does:

- **A picture of a thing**: stand by a thing and look at it for about a second (the bell, the bird, a kite, the
  great tree, the glass flowers, the pool): a small light lifts off it and goes to the ring in his chest.
- **A captured moment**: be near when something happens and hold (one hold, the same on touch, mouse and keys;
  the ring brightens while a moment can be held): the child running to the old woman, the old man raising a glass
  flower, a clap, the bells ringing. The piece is a real small capture of the game's picture at that instant
  (render the scene once to a small target), so "a screenshot of a person running" is literally what it is.
- **Words** as now (his ribbon).

Gathering is never asked for, counted or rewarded. A piece simply is his from then on.

**The trap.** At the end of the Warden's scene the pale dome does not go: it closes over the court with Zip inside,
and the way north is shut by its wall. He cannot speak: a word tried aloud falls as letters (built). Sound and
colour inside are thin (built: the quiet after).

**The wheel.** The ring in his chest opens as a wheel in the world, not a menu over it: his pieces as small lights
around him by kind (words, pictures, moments), drawn in the town's painted style, turning under the thumb or the
mouse wheel. Pick two or three into a row in front of him. Threads of light run between the pieces in the row.
Before anything is made, a ghost of what he reads the row as stands where it will land (the game's own ghosts).
Let go and it is made.

**What a row is.** Each piece carries a word of the game's own (the picture of the bell is "bell"; the moment of
the child running is "running"). A row is read in order by the machinery the game already has (things with
properties answering the five questions; "bigger", "many"); a moment gives the thing a motion or a state (running:
it goes along the ground where he faces; ringing: it sounds; raised: it lifts). Order matters: the same pieces in
another order read as another thing. A row that makes sense always does something, and the likeliest reading may
be the funny one.

**The way out, and the Warden's opening.** Mira's page lies inside the dome where the Warden let it stay, and
where it lies the shell is thin: that seam is his opening. Nobody says so; it is only seen (the shell breathes
there). The seam gives way to a thing with the right properties, by the game's existing problem machinery, and at
least three different rows must open it, for example a bell that rings (sound gets through where he took the
sound), a kite that runs at it, many birds. Rows that do not open it still do something inside the dome. When it
opens, the dome lifts off the court and the way north is as built.

**Voice (last, only if the rest is whole).** Where the browser can listen (`listen` in `src/kit/say-line.ts`),
saying a piece's word aloud while the wheel is open brings that piece into the row. It adds nothing the wheel
cannot do.

## What to build, in order; finish and watch each part before the next

1. **Pieces as data and a kit.** Data in `src/worlds/first-words-pieces.ts` (which things give a picture, which
   happenings give a moment and for how long they can be held, each piece's word and what a moment adds). The
   gathering, the capture and the store in game-agnostic kit code (`src/kit/pieces.ts`): the kit names no game
   content.
2. **The wheel and the row** (`src/kit/piece-wheel.ts`): in the world at his chest, both input kinds, the ghost
   before making. It must read at 844x390 with a thumb and at 1920x1080 with a mouse.
3. **A row makes a thing** through the play's existing making, in the morning too (so the player has used it
   before she needs it).
4. **The trap and the seam**, with three or more ways out. This part needs `src/first-run.ts`: do not open that
   file until the supervisor tells you the worker in it has finished.
5. Voice, if there is time.

## Constraints

- Others are in this folder. A worker has `src/first-run.ts`, `src/worlds/first-words-run.ts` and `src/people/**`;
  another has `src/main.ts` and the city's drawing code; from about 10:00 an outside agent (task AV3) edits
  `src/kit/inward-ring.ts`, `src/city/inward-place.ts`, `src/city/seal-place.ts`, `src/guide.ts` and the camera
  lines of `src/city/play.ts`. So: your own work goes in new files; import from `inward-ring.ts`, never edit it;
  in `src/city/play.ts` and `src/main.ts` add only the few lines that hook your kit in, re-reading the file
  immediately before each edit, never reformatting.
- `docs/DIRECTING.md` rule 1: the inner story is never a mechanic. A person's moment is a piece read as plainly as
  a word (a person running makes a thing run). A person's feeling never opens anything, is never counted, and
  capturing it changes nothing in them. No score, meter, reward or unlock for gathering.
- Everything is in the world as paint and light (`docs/IN-WORLD-INTERFACE.md`); no cards, no permanent HUD button.
  Nothing in it looks like today's phone emojis: the town's own glyph style. Landscape only.
- The wheel and the captures must not cost frames that show: say the main-thread cost per frame with the wheel
  open and shut, and the cost of one capture, measured with the same script before and after.
- No git changes, no deleting (move aside), no subagents, no downloads, no voice generation, no calls to outside
  services. Keep each file's line endings. Temp files under `_scratch_review/ag1/` on drive E.
- One game window at a time: take `_scratch_review/gamelock` (mkdir) before any run, release it by moving it to
  `gamelock-done-<time>-ag1`; never move a lock you did not take; wait if it is held. Runs are muted, on the RTX,
  High, at **both 844x390 and 1920x1080**.
- Checked by: `npx tsc --noEmit` clean, `bash tools/build.sh` succeeds, the game starts, and you have watched each
  part in the running game. Not run: flow test, check suite, benchmark. If a constraint cannot be met, stop and
  report; do not work round it.

## Report

Keep `experiments/bellweather-arcade/TASK-AG1-NOTES.md` as you go (done, next, measurements), so a restart can
resume. At the end: what the player can now do, part by part; stills at both sizes in
`experiments/bellweather-arcade/quality/ag1/` (the gathering, the wheel open, a row with its ghost, each way out);
the costs; every row you tried and what it made; what is weak; what you did not see running.
