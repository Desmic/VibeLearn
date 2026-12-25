# Task CT1: the town is people

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules), then `docs/RESPECT-THE-PLAYER.md`, `docs/DIRECTING.md` and `docs/THE-STORY.md` sections 0, 6 and 7.
Notes: `experiments/bellweather-arcade/TASK-CT1-NOTES.md`. Game paths below are from `experiments/bellweather-arcade`.

## Why

Desmic, 12 Dec: "imagine minecraft but with words, magical no limit, funny, fun, immersive, fun events, great
characters, good music" (`docs/THE-WHOLE-GAME.md` 2.8). 22 Dec: "some dialogues are patronizing, think of art and
think of poets, think of great movie, think of a great game" (`docs/RESPECT-THE-PLAYER.md`).

Two more of his lines steer this one. 21 Dec, on the arranging game: "using it exclusively for making someone cheerful or
having an effect on other NPCs is not what I want. What I want is kind of a puzzle that makes everything fun"
(`docs/DECISIONS-20261210.md`). And the story is that "you cannot really change a person unless you change yourself"
(`docs/THE-STORY.md` section 0, which adds that a kindness is real and does land). So these asks are meant as excuses to
play, not people to fix.

The gaps it answers (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the words):

- "Nothing kind that Zip does reaches a person": nobody takes what he makes.
- "only one open want" and "catching the page early": with every power he has, the player has only Mira's page to aim it at.
- "nothing to master": an absurd answer and the plain one get the same reply.
- "one general cheer": seven lines, drawn at random, for a fire, a dragon or a duck. (People do turn, laugh and clap.)
- "makes anything by speaking": the gardener waters with no can; nobody in the court says a thing into being.
- "straight back to their cheerful morning": seconds after the loss people stroll and wave.

## What the player gets, most felt first

Each part is worth having by itself. The people and examples are suggestions; better ones are welcome.

1. **Somebody wants something, for fun.** The child wants a dragon and has opinions about yours. The rider, back from
   the wall of water, dares you to a bigger kite. The two by the outlook cannot agree whose garden is stranger, and
   would take evidence. Ignoring them costs nothing; several answers work, wrong ones are funny, and the oddest gets
   the best reply: a cheer, arms up, and a word. The morning is 90 to 270 seconds long, so a few good asks beat many.
2. **Somebody keeps it.** The old woman (today the court's `woman`, until AS4's older woman comes) takes his absurd
   thing, laughs, "and means it" (`docs/FIRST-LEVEL-BUILD.md`), hand to her chest. She still has it when you walk past
   later, and what she does with her morning now has it in it.
3. **They can tell a fire from a duck.** Someone holds their hands out to the fire, someone ducks, someone asks the duck a
   question. Often a look or a step back says it with no line at all.
4. **They make things too.** The baker says "Bread!" and there is a loaf, and she is not surprised. The gardener wants
   a can and has one. It is ordinary to them, which is the wonder of it.
5. **After the loss, a court that has been hurt.** Nobody strolls, nobody waves. One sits on the ground. The child
   keeps hold of the old woman's sleeve. The rider's arms stay down. Someone begins a sentence and leaves it. The gift she
   kept may still be in her hand. It is quiet and seen in passing.

## What exists to build on

- **The gift is written and never reached.** `offer(at, obj, radius)` in `src/court-scene.ts:301` finds the nearest
  court actor within 3.2 m; they look and laugh, and a sitter may stand and clap. With an object and `radius < 1.3` they
  keep a small copy in the hand (`:315`). The run passes none: `offer(at, null, 9)`, `src/first-run.ts:672`.
- **What was made.** `play().things` (`src/city/play.ts`, `get things`) already gives word, kind, props, facts (`big`,
  `count`) and place, newest last, and the new thing is in it when `onMade` fires. It does not give the object, which
  the gift needs. Kinds and props are data in `src/worlds/first-words-play.ts` (`PLAY_KINDS`, `PLAY_PROPS`,
  `PLAY_KIND_PROPS`); `meets()` in `src/kit/word-kind.ts` tests a thing against a rule. The seven lines are `PLAY_TOWN`
  in the same data file, spoken by `town()` in `play.ts:95`.
- **The people.** `COURT_ACTORS` (`src/worlds/first-words-court-acting.ts:129`): `glass`, `friendA`, `friendB`, `rider`,
  `child`, `woman`, `benchA`, `benchB`. The town's folk: `TOWN_FOLK`, and `MORNING_LIFE` (`:424`: `floorA`, `floorB`,
  `bed` the gardener, `stall`, `rail2`). `REPERTOIRES` (`:346`) is what each does when nothing is asked. The baker is
  `MORNING_FOLK` in `src/worlds/first-words-opening.ts`, placed and ticked by `src/story.ts` (TS4's), which hands her
  out through its getter `morningPeople` (`:1987`). `court-scene.ts` and `painted-life.ts` do not have her. Who plays
  whom is `COURT_CAST` and `FOLK_CAST` in `src/people/town-people.ts`.
- **Clips already loaded in the court**, by name (`src/people/clip-library.ts`): joy `JoyArms`, `CheerHands`,
  `HappyJump`, `LaughBig`, `LaughSmall`, `ClapSit`; asking `AskHands`, `ReachOut`, `PointFwd`; hurt `SadIdle`, `Crying`,
  `KneelIdle`, `SadTurn`, `NervousLook`, `HandChest`, `ShadeEyes`. `RealPerson.play`, `idle` and `over` act them.
- **Saying a thing into being.** `compileObject` (`src/kit/compile.ts:109`) and the loaf in `MAKERS`
  (`src/kit/made-things.ts:26`). The old game's baker did this (`firstMake`, `src/story.ts:496`); this run never calls it.
- **An aftermath that is never switched on.** `src/painted-life.ts:285` reads `root.userData.after`: strollers stop, faces
  worry, nobody waves, and greeters say `TOWN_AFTER`. Only the old game sets it. Three things need care first: `TOWN_AFTER`
  is the old story ("That Eye took Mira!", "Bring her home"), everyone would stare at the sky where the old ship went
  (`GONE`, `:60`), and `court-scene.ts` does not read the flag, so its actors go back to their morning clips.
- **Where they are after the loss.** The shell is 6.2 m in radius round (0.3, 2.6) (`PIECE_TRAP`). By where the data stands
  them, these are shut inside with Zip: the woman, the child, the rider and the baker, all within 3.4 m of the middle; the man
  of the glass flowers (pale, at ease); and further out `floorA` on the ground by the tree, the one at the `stall`, and the
  gardener (`bed`, just inside). `stroll1` and `stroll2` cross its edge; `friendB` stands on it. The first four are the
  faces to direct first.

## What starts now, and what waits

**Now, touching no file in other hands:**

- `src/worlds/first-words-town.ts`: all of it as data. The asks and dares (who, where, what they want, what counts, the
  odd answers they love, the reply); what each person does with each kind of made thing (clip, look, step, or a line);
  who keeps a gift and what they do with it; what the neighbours say into being; and the aftermath, person by person,
  morning clip to hurt clip. Every line carries a speaker and a direction. Few and good; silence is a line.
  For VZ1, export them also as one flat list, `VOICE_LINES: { speaker, text, direction }[]`; WK1, LW1, MI1 and JN1 use the same
  name and shape.
  Import only types and other data here, not `real-people.ts` or `town-people.ts` (they need a browser), so that the table
  can load it in node.
- `src/kit/who-answers.ts`: the small pure chooser. Given a made thing and the people near, who answers and how, not the
  same reply twice running, the odd answer noticed. It names no game content.
- `src/worlds/bellweather-lines.ts`: rewrite `TOWN_AFTER` to the story as it stands: a tall pale figure, no ship; Mira went by
  her own choice, so the town keeps its voices. Keep it a non-empty list: `painted-life.ts` and `tools/voice-lines.mjs`
  read it, and the latter lists every line once per town voice, so a short list is kinder. The run does not show these
  lines until the aftermath is switched on.
- `src/people/town-people.ts`: cast entries for anyone new you want. A child given a `FOLK_CAST` key takes `size` near
  1; the `under` scaling in `CHILD_CAST` is for roots a scene has already shrunk. An entry with no standing place shows
  nothing yet. Changing an entry that exists re-casts the film's crowd too (`FILM_CROWD` is worked out from it).
- `tools/ct1-table.mjs`: prints, for about forty words a newcomer would say, the kind, who answers, and what they do or
  say. After it, two mornings told line by line as a player would meet them, one who says a lot and one who says little,
  then the first minute after the loss. Load the compiled modules from your build copy, as `tools/voice-lines.mjs` does
  with `--root`. WK1 is changing which kind many words are, so choose answers by kind and property more than by word, and print the
  table again before you report. For `tools/probes/ct1-build.sh` copy `ts4-build.sh`, which builds over one copy; `zn1-build.sh` refuses to.

A person added to `TOWN_FOLK` appears in the running level at once, and in the Warden's scene, whose frights
(`ARRIVAL.roles`) are in MF2's file. So `bellweather-folk.ts` is yours but better left alone for now: keep new standing
places in your own data file until MF2 lands.

**Stop and report here.** Nothing in the running game has changed for a player yet; what can be judged is the writing and
the table. The supervisor reads them before any scene is built on them.

**Later, morning first, then the aftermath:**

- `src/city/town-life.ts`, entry `buildTownLife(o)` returning `{ made(at), tick(dt), after() }`: it plays the data above. Its
  staging needs MF2 (people, faces, `first-words-court-acting.ts`), CM2 (`src/court-scene.ts`, the near shots), and SB3 and
  TS4 (both have marked lines in `src/painted-life.ts`).
- The wiring waits for SP1: where `onMade` calls `offer` it calls `town.made(at)`, and at the run's `after` step
  `town.after()`. The made object also has to reach it from the play. Write these in your notes for whoever holds
  the run and the play then.
- MI1's scene with Mira has a `busy`: while it is true the town holds its remarks. Give `buildTownLife` a way to be told.
- Things for hands come from AS3: the **watering can** (`public/props/life/watering-can.glb`, origin at the grip, an empty `Spout`)
  and the **bread** (`public/props/life/loaf.glb`, origin at its underside). New faces come from AS4: **two more children**, **an
  older woman**, and **someone plainly not of human birth**. Write their parts now under the names AS4 puts at the top of
  `TASK-AS4-NOTES.md` as its first act. Until they come, the
  old loaf and today's people stand in. Giving the new people a place is yours (AS4's brief says so too): each model name joins
  `TownWho` and the lists beside it in `src/people/real-people.ts` once MF2 has landed.

## Files

- **Yours now:** `src/worlds/bellweather-lines.ts`, `src/worlds/bellweather-folk.ts`, `src/people/town-people.ts` (none
  carries a running task's mark); new `src/worlds/first-words-town.ts`, `src/kit/who-answers.ts`, `tools/ct1-table.mjs`,
  `tools/probes/ct1-build.sh`, `quality/ct1/`, `TASK-CT1-NOTES.md`.
- **Yours later:** new `src/city/town-life.ts`; `src/court-scene.ts` after CM2; `src/worlds/first-words-court-acting.ts` after
  MF2; the new names in `src/people/real-people.ts` after MF2; `src/painted-life.ts` after SB3 and TS4.
- **Read, do not edit:** `src/city/play.ts`, `src/first-run.ts`, `src/main.ts` (several hands, then SP1);
  `src/worlds/first-words-play.ts` (PL1, WL1); `src/story.ts` (TS4); `src/people/real-people.ts` (until MF2 lands),
  `src/people/people-acting.ts` (MF2); `src/people/clip-library.ts`, `src/zip/` (ZM1);
  `src/worlds/first-words-voice.ts`, `tools/voice-lines.mjs` (VZ1).
- **Neighbours:** Mira, her lines and her scene are MI1's. You make its small hook in `src/painted-life.ts` once SB3 and TS4
  have landed: while Mira's root has `userData.welcoming`, the solid circle at her old place goes and her automatic first wave
  stays out. It is needed before your own staging there. The old
  man choosing to go is AF1's. The gardener's clue about the bell (`PLAY_SOURCES`) is PB1's. The town's murmur is MU1's.
  What Zip himself says is SY1's, and how his body answers is ZP1's: note where he should react, and to what.

## Settled for this task, and what is open

- From the supervisor: morning first, aftermath second, both by you. A cheer and a word are enough reward to begin with.
- After the loss the court has been hurt: people do not stroll and wave seconds later. `glass` and `friendB` followed the
  Warden by choice and stay pale and at ease (`follow` in `src/worlds/first-words-run.ts:66`); today they hardly stand out,
  so it helps if the others look different from them.
- Voices are not made here. A speaker with no voice yet (the rider, the old woman) goes in your notes for VZ1.
- Ranks stay as loud as they are (supervisor's choice on Desmic's leave, 23 December; his to overrule when he plays). The pages ask for them; this task leaves room and builds none.

## What to show

- **Now,** as files in `quality/ct1/`: the table and the two mornings from `tools/ct1-table.mjs`; every line on one page
  with speaker, direction and what is seen if it is cut; the aftermath as one line per person; `npx tsc --noEmit` and
  the build. No window is needed.
- **Later,** in one or two full look runs, at 844x390 and 1920x1080, muted: an ask and its best answer, the old woman with
  the gift and again a minute after, a fire and a duck met differently, the baker's loaf, and the court as control returns,
  with a strip of the ten seconds after it. That an ask is heard and a gift is kept can be checked with `VL_CHIP=intel`.
- Say plainly what you did not see or hear: at the end of the first part that is all acting, timing and voices.

If something in this brief cannot be done as written, stop and report instead of working around it.
