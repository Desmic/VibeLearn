# Task AF1: the Warden's scene leaves a mark

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/DIRECTING.md`, `docs/THE-STORY.md` sections 3, 4 and 7, and `docs/THE-WHOLE-GAME.md` 2.11.
Notes: `experiments/bellweather-arcade/TASK-AF1-NOTES.md`. Game paths are from `experiments/bellweather-arcade`; line numbers
are of 23 December, so find things by name.

## Why

Desmic, 21 Dec, by voice: "He purposefully gives an opening in that puzzle so that it can be solved." "He desperately wants to be
corrected. He is in state of confusion, but he doesn't show that." (`docs/DECISIONS-20261210.md`). The same day: Zip "can still think
out loud in his mind". And `docs/THE-STORY.md` section 7: "Zip goes after a friend and after an answer he did not have."

Today the scene ends and the friend is hardly thought of again. The gaps (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the words):

- "going after Mira", "what she wants now": no look, picture or line ties the way north to her; she was last seen walking south.
- "he never reaches for her": from her offer until she is gone he only looks, then bows.
- "never get a shot": the old man and a friend follow the Warden by choice while the lens is elsewhere.
- "shut Zip in", "never seen arriving or leaving": he is switched off first; then a shell closes, by nobody.
- "never deliberately framed together": the ring of light he and Zip share.
- "hold on to Mira's page": stepping on it takes its word, with no pose, and he never picks it up.
- "exactly as his speech did": his thoughts after the loss are lettered like speech.
- "one short line": in the court the Warden gives no sign that he hears him still thinking.
- "a wrong thing that is not heavy": at the shell's thin place it gets no answer.

## What the player gets, most felt first

Each part is worth having by itself. The staging is a suggestion; a better one is welcome.

1. **He picks up her page and keeps it.** He goes down to it, reads it, and does not put it back. It is on him from then on, seen
   from behind in play. Now and then, when he has stopped, he looks at it. When a loose page lifts ahead of him on the way, he
   looks after it as you look after a person. Nobody has to say he is going to find her.
2. **The Warden is seen going, and the shell is his.** One slow picture: he passes, and it closes from the ground up behind his hand.
   One place he leaves thin, and the page comes to rest there. The hand waits a moment too long; that is all he gives away.
   The gardener already says "It went dark when he passed", so if he goes north over the court, the way on is the way he and Mira
   went. The way he goes is not settled (see "Not yours to decide"), so keep it as one value in your data.
   Water, light and sound can carry it; he stays quiet and tired.
3. **Zip reaches for her.** Too late, and his mouth opens on nothing.
4. **The old man chooses.** One shot of a man the player knows from the morning, walking toward the rest he was offered. His hand,
   which hung in the air all morning, comes down.
5. **The two rings in one picture**, once, where it falls naturally.
6. **His silent lines look like thoughts** until his voice comes back at the seal, so that hearing him aloud there is an event.
7. **A wrong thing at the thin place is answered** by the shell itself: a kite, a star and a flower each get something the
   player can read as "not this, and why", without words.

The scene already holds the player for at least 62.6 s (its step times; a line that runs long adds to them). New pictures are best
found inside that time, or paid for with others. The silence after the loss has been praised; keep it.

## What exists to build on

- **The scene.** `FIRST_RUN.steps` and `.shots` (`src/worlds/first-words-run.ts`); `doStep` and `placeShot` in `src/first-run.ts`.
  At `fall` Mira walks out and `state.follow` starts the old man (`glass`) and `friendB`; `follow()` in `src/court-scene.ts:334` moves
  them. At `after` comes `W.show(0)`, then `trap.close()`; at `free` control returns.
- **The Warden.** `buildCourtWarden()` in `src/warden-figure.ts`: `act(open, bow)`, `show(k)`, `heart` (between his hands),
  `ring`, `head`, a wrist that sinks after each pose. He is 14 m tall and nothing makes him travel yet. His ring stands behind him,
  not in his chest. The scene in the checkout and `src/story.ts` use this same figure, so add to it: until your wiring lands, what `act`
  and `show` do today is what everybody else's build shows.
- **The page.** In `src/city/play.ts`: `pageMesh()`, `groundPage`, and the first block of `tickSources`, where it is read at .75 m.
  `src/city/trap-place.ts` moves it too: `close()` lays it at the thin place, `carryPage(1)` brings it to him unread, and 2.4 s
  after it has come `carryPage(-1)` draws it back, read or not (`wait_`). A page he keeps has to win over that last one. It finds the page
  by its name, `mira-page-ground`; the loose pages along the way (`wayPages`, PB1's after the split) are made by the same `pageMesh()`
  and carry the same name, and no announcement tells when one lifts: if you need that, write the line for PB1.
  MI1's wiring makes the sheet show Mira's unfinished line, so take the sheet as `pageMesh()` draws it and do not redraw its words.
- **Zip's body**, through `window.__vlZipV3`: `act(clip, opts)`, `express(name, secs)`, `react(name)`. `PickUp` is in the core clips,
  `KneelFix` and `CrouchIdle` in the acting file, `ReachOut` in `mixamoStory` (`useClipFiles`, `src/people/clip-library.ts`); all are
  baked on one skeleton, but nobody has seen these on him. He makes things with his right hand, so the left is freer.
- **His mouth.** While he is mute, `src/zip/zip-v3.ts:418` presses it shut unless the expression has `ownMouth`. `loss` and `dread`
  have it, and barely open. A wider one is a new expression, in ZM1's files: write down what you need.
- **Thoughts.** `src/kit/air-letters.ts` already draws a line marked `thought` in its own style, and `src/hud-world.ts:153` marks
  whatever `guide.onScreen()` calls a `thought`. His lines after the loss go through `bark` in `play.ts` as `guide.bark('Zip', ...)`. A
  tone in `BarkOpts` (`src/guide.ts:45`) that `onScreen()` reports as a thought may be nearly all it takes. `air-letters.ts` does
  treat a thought differently from a spoken line (smaller, kept out of the middle of the picture, not `spoken` in its placing), so look at how a voiced one sits; what must change there goes to SB3.
- **The shell's answers.** `PIECE_TRAP.answers` and `.refuse` (`src/worlds/first-words-pieces.ts`); the end of `tick()` in
  `trap-place.ts`, where anything neither right nor heavy falls through. It can already bow, stir and ring. `PLAY_MISS_MARK` says
  what a thing lacks and `src/kit/marks.ts` draws it.
- **The closing sound.** `close()` calls `sfx.swell`, and the router in `src/worlds/first-words-sound.ts` drops it during the scene.
  Whether it closes in silence is yours to direct; a sound is a request to MU1.
- **Never called in this run:** `reachMira` (`src/story.ts:1650`), the old game's reach. Read it for timing.
- **Watching it:** `title=0&run=warden`; `ag1=trap` starts at the loss and the closing shell without the scene (the run's `phase` then
  stays `play`), and `tools/probes/ts3-early.mjs` shows how to say words at the thin place. `tools/probes/mf2-scene.mjs`
  takes stills at given seconds of the scene. MF2's newest sheets are
  `quality/mf2/round2-scene-1920.jpg` and `-844.jpg`; its third round changes them.

## What starts now, and what waits

**Now, in new files, tried in your own build copy:**

- `src/worlds/first-words-aftermath.ts`: the data. His path, the shots, times, Zip's looks, what the shell does with each kind of wrong thing.
  If a line is truly needed, it goes in `VOICE_LINES: { speaker, text, direction }[]`.
- `src/run/warden-leaves.ts`, entry `buildWardenLeaves(o)`: his going, the closing led by his hand, the old man's shot, the two rings.
- `src/city/page-kept.ts`, entry `buildPageKept(o)`: picking it up, wearing it, looking at it.
- `src/city/shell-says-no.ts`, entry `buildShellSaysNo(o)`: the answer to a wrong thing.
- `src/warden-figure.ts`: free today; whatever he needs in order to travel and to close with a hand. TQ1 waits for this file: say in
  your report when you are done with it.
- `tools/probes/af1-build.sh` (from `mf2-build.sh`), `af1-wire.py` (exact, marked edits to the copy only; pattern `mi1-wire.py`) and
  `af1-look.mjs`. The wire script can try the reach, the thought tone and the calls from `doStep` in the copy too.

**Stop and report here.** The supervisor judges the stills; nothing of the wiring is in the checkout.

**Later, on the supervisor's word for each:**

- `src/city/play-loss.ts` (the ground page being picked up; `settle`, `lose`): after SP1. MI1's wiring needs a few lines of the
  settling there (`TASK-MI1-NOTES.md`, "Wiring"); agree them with MI1. After SP1 your files can listen with `LEVEL.on`: `lost`,
  `pageRead`, `step`, `sceneOver`, `stopped`, `voiceBack`.
- `src/run/warden.ts` and `src/worlds/first-words-run-warden.ts`: after SP1 **and** MF2's landing (faces, Mira's walk, the lenses).
- `src/city/trap-place.ts` and `src/worlds/first-words-pieces.ts`: after TS4.
- `src/guide.ts` (the thought tone): after SB3. The one marked line in `bark`, in the play's core, after SP1.

## Files

- **Yours now:** `src/warden-figure.ts`; the new files above; `quality/af1/`; `_scratch_review/af1/game-a`; `TASK-AF1-NOTES.md`.
- **Yours later:** the files under "Later" (in `src/city/play.ts` only the one line).
- **Read, do not edit:** `src/city/play.ts`, `src/worlds/first-words-play.ts` (QM1, then SP1); `src/first-run.ts`,
  `src/worlds/first-words-run.ts` (QM2 and MF2, then SP1); `src/court-scene.ts`, `src/people/` (MF2, CM2); `src/zip/`,
  `src/worlds/zip-v3-feelings.ts` (ZM1, then ZP1); `src/hud-world.ts`, `src/kit/air-letters.ts`, `src/kit/marks.ts`,
  `src/city/quiet-signs.ts` (SB3);
  `src/worlds/first-words-sound.ts` (MU1); `src/sfx.ts` (FS1); `src/main.ts`.
- **Neighbours.** The town after the loss is CT1's: its people look to where she went (`gone` in
  `src/worlds/first-words-town.ts`), so tell CT1 where you send him. Mira's pages on the way, the dark, and help in the closed shell are PB1's
  (`play-problems.ts`, `early.ts`). How Zip stands and walks while hurt is ZP1's: note where he should react, and to what. ZP1 stays silent
  from `pageRead` until he is up again, and leaves you a hold call for his later looks at the page.
- **Asked of you, for your notes now and `warden.ts` later:** SV1 needs the world as the scene leaves it (faces, colour, Mira gone, the
  page on him) as something it can put back after a reload, and an end of the scene that somebody who has seen it can jump to. WL2 will
  hand you a line about the old traffic, which comes back after the scene.

## Decided already

- The Warden's work in `warden.ts` waits for MF2 as well as for the split.
- When he interrupts, the first 14 characters of a half-typed line are shown in white without asking the guard (`lose()`). QM1 has it on
  its list: do not mend it again, but see that it is still mended in `play-loss.ts`.
- **TS4-R6 is yours to settle.** At the shell only a ringing word said early is kept and comes true once lent. A flying or floating
  one gets the shell's light and the page, then is dropped; a running one gets no sign. The cause is the shell rows of `EARLY.asks`
  (`first-words-run.ts`), one with an empty `from`. The bird on its perch (`bird-perch`) stands inside the shell and could lend. Note
  that one bird does not open it: `answers` wants three that fly, or a thing that floats and is tall. Decide which guesses are kept and
  who lends, and write the exact rows for PB1, who will own that data.

## Not yours to decide (Desmic's)

- Which way the Warden goes, if it changes where he and Mira are seen to have gone: the gap list calls a changed exit the owner's
  decision. Show it in stills, with what it would be if he went back over the lake; the supervisor takes it from there.
- Whether loved things keep their colour after the loss. Leave today's behaviour.
- Mira's face as she looks back (MF2-R18).
- Whether two minutes of near silence for somebody who only waits in the shell is meant (BP1-D5). Build nothing for it.

## What to show

- One look run at 844x390 and one at 1920x1080, muted, as JPEG sheets in `quality/af1/`: the reach; the old man; the two rings; the
  Warden going, as a strip until the shell is shut; the page picked up; the page on him from the play's own lens; the same silent line
  before and after; three wrong things at the thin place. Mark what is only wired in your copy.
- On the logic lane (`VL_CHIP=intel`): the page stays with him once read and when the shell opens, the shell still opens to each
  of its answers, and control returns.
- The scene's length before and after, from its step times.
- Say plainly what was not seen or heard: motion at true speed, sound, and anything stills cannot show.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Keeping Zip's reactions out of the way.** ZP1 puts `window.__vlZipNotices` on the page with `notice(what, at)` and
  `hold(who)`, which returns the function that lets go. AF1's `page-kept.ts` holds as `'page'` while Zip reads or looks at
  the page, IM1's `idle-morning.ts` as `'idle'` while a turn uses his body. Both call it with `?.`, so they work before ZP1
  is in.
- **A loose page lifting on the way.** PB1 tells it from `play-problems.ts` as `LEVEL.tell('pageLifts', { at })`, with the
  name added to `LevelTells` in `src/level.ts` (no owner; one marked line, PB1's). AF1's `page-kept.ts` listens.
- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.

If something in this brief cannot be done as written, stop and report instead of working around it.
