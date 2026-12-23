# Task IM1: the idle morning. 23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first.

Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-IM1-NOTES.md`. Game paths are relative to
`experiments/bellweather-arcade`; line numbers are those of 23 December, afternoon: find things by name.

## Why

Desmic, 23 Dec (`docs/DECISIONS-20261210.md`, "The morning waits for the player"): "If the player sits idle, maybe we could
come up with interesting ways the world reacts. But I think losing Mira is going too far. We cannot proceed without the
player's input. Having a humorous interaction, like some NPCs coming into the picture and saying stuff, and Zip reacting to its
own idle nature, can be pretty funny, and entertaining even to watch."

MI1 built the first half: only the player's own making brings the Warden, and Mira's last line ("one very patient…") hangs for as long as he
likes. So a player can now sit there for ten minutes in a nearly still picture. You make those minutes worth watching.
No gap in the gap list covers this; it was born from his words.

## What the player gets, most felt first

They put the phone on the table, look up, and something is going on around Zip. The humour is the point, and Desmic's taste
judges it, so write **several small turns that differ in kind**, for him and the supervisor to pick from. These are seeds to beat:

1. **Somebody walks into the picture** and says something to him, or about him, and goes back to their morning.
2. **Zip notices his own stillness.** He is a newly made mind who has never stood still before. Is this a thing he is doing? Is he good at it?
3. **Two of them discuss him** as if he could not hear. They have opinions on how it is done. He can hear.
4. **A child tries to wake him,** by methods.
5. **An animal decides he is furniture.** He would like to move now, and cannot, out of politeness.
6. **Mira, too, has been standing there all this time.** She is the nearest person in the picture and she writes. (MI1's scene moves her: see below.)
7. **It adds up.** Later turns remember earlier ones. Somebody who stays ten minutes sees a small story, with long quiet
   stretches in it, and not a loop.

The moment the player stirs, it lets go gracefully: whoever is there finishes or steps back, the animal leaves, and the player has control
at once. Zip caught in the middle of it may be the best joke of all.

It is company, not a reminder. The supervisor asks that nothing in it pushes, nags or counts down: the morning waits as long as the player likes. A hint at what
to type, or a joke at the player for being away, would turn it back into a reminder.
`docs/RESPECT-THE-PLAYER.md` is a sensibility to write with, not a list to pass.

## What exists to build on

**When he is idle.** `src/run/morning-clock.ts`, `facts` (line 73), read in the game as `window.__vlRun.clock`; reading changes nothing. It is wired only in MI1's build copy.
- `idle`: seconds he has truly done nothing. It pauses while a townsperson's close lens is on. Asks, townspeople's turns and Mira's
  makings do not reset it. `floor`: Mira has the floor. `hanging`: seconds her last line has stood whole, or `null`.
- `window.__vlMira.hush` is wider than `floor`: while it is true, start no new voice.
- By the clock's sums (`docs/briefs/MORNING-CLOCK-20261223.md`), a player who does nothing sees Mira set out at about 0:56 and her last line
  at about 2:45 to 3:00. That is with the town's asks wired. MI1's copy, and so yours, has none: there it is about 0:45 and 2:34 (`quality/mi1/clock-table.txt`). The long stretch, and your main stage, is after that. A townsperson's turn told to the clock as `turnAt` counts as
  stirring and delays Mira's setting out; yours need not be told to it.

**The picture you play in.** While her line hangs and he stands still, the lens is behind Zip's shoulder toward her (`tickLens` in `src/city/mira-welcome.ts:171`, the shot `hang`; stills: `quality/mi1/silent-waits-844-1.jpg`, `silent-waits-1920.jpg`),
and the open ground is behind her to the left. His face is mostly turned away, so his part has to read from behind: head, shoulders, hands, what sits on
him. Her line floats above her; bubbles should leave it readable.
The lens lets go when he moves faster than .6 m/s, and any move of his body at .4 m/s or more puts `idle` back to 0 (`still`). So a turn that shifts Zip himself ends its own stage: keep him on his spot, or say what you would need.

**Mira.** MI1's scene sets her look, face and body every frame (`stay()` and `tickHer` in `src/city/mira-welcome.ts`), and nothing lets another file borrow her. A turn that wants her (a glance, a
shrug) is written now and its hook asked for in your notes under "For the owner of `src/city/mira-welcome.ts`"; in your copy `im1-wire.py` may open it.

**Making things.** Wrap anything a turn makes in `window.__vlPlay.hers(() => ...)` (from MI1's wiring). An unmarked making counts as the
player's and would call the Warden.

**The people.** `src/city/town-life.ts` (CT1's, `buildTownLife`) borrows a body from its owner and gives it back with its clip and place.
- `begin(id, deed, target, delay)` acts a `Deed` (`src/worlds/first-words-town.ts:25`: clip, arms, face, look, step, seconds) and `speak(say)` puts the lines
  over their heads one voice at a time. Neither is exposed on its api, so reuse needs a small hook.
- `step` moves them only when there is a `target`: something with an `at()`, stopping .9 m short of it, in a straight line. An object whose `at` is Zip's place would serve; `step` is the most metres they go, so give it enough.
- `tick(dt, now, { hush, ask: false })` keeps CT1's own unasked turns out while still acting whatever has begun. `quiet` and `busy` tell you when somebody has the air.
- Who stands near: `rider` (3.35, 4.0), `child` (2.48, 4.34), `woman` (2.13, 3.91), `glass` (-3.9, 4.25), the friends and the two on the
  bench (`COURT_ACTORS`, `src/worlds/first-words-court-acting.ts:129`). Who they are and how they talk is in `first-words-town.ts`:
  read their lines before you write new ones. The baker and the child with the net reach the town only through `more`,
  which CT1's wiring of `src/story.ts` hands over. The strollers and the garden pair (`chatA`, `chatB`) are also moved by `src/painted-life.ts`, and leave off for `userData.town` only with CT1's lines there. AS4's new people are not in the game yet.

**Zip's body,** through `window.__vlZipV3` (`ZipV3Extra`, `src/zip/zip-v3.ts:129`): `feel(name, secs)` repaints his whole body, so it shows from behind;
`express(name, secs)` holds until the next call or `null`; `look(x, y)`; `act(clip, options)` plays a library clip (names: `src/people/clip-library.ts`); `react(name)`. `window.__vlZipLook(point)` turns his head.
His line: `window.__vlGuide.bark('Zip', text, secs)`.

**An animal.** `public/props/life/ground-animal.glb` (`Idle`, `Hop` at 1.6 m/s, `Startle`) and `swift.glb` (`Fly`, `Glide`, `Perch`, which expects a wall).
`loadProp` returns no clips and its clone breaks a skinned model: use `loaderFor()` from `src/kit/kit.ts` and three's `SkeletonUtils.clone`. Until AS3's next export, no close
shot of the animal's face (AS3-R25), and swifts look wrong nearer than about 4 m (AS3-D1). WL2 is putting the animal and the swifts into the world in its own files; yours is a guest of the turn.

## What starts now, and what waits

**Now, with no file in other hands:**
- `src/worlds/first-words-idle-morning.ts`: the turns as data (who, what is seen, lines with speaker and direction, what each needs before it, how long the quiet after it is), and `VOICE_LINES: { speaker, text, direction }[]`.
- `src/city/idle-morning.ts`, one small entry, `buildIdleMorning(o)`, returning `{ tick(dt), stop(), state }`. It reads the clock, picks the next turn, plays it and lets go when he stirs. `stop()` gives
  everybody back at once; it is for the Warden's coming. A way to start one turn by its id lets a probe reach it without minutes of waiting.
- `tools/im1-table.mjs`: ten idle minutes told line by line as a player would meet them, and the same with him stirring halfway through a turn. No window.
- `tools/probes/im1-build.sh` and `im1-wire.py`. Copy `mi1-build.sh`: it copies the tree, runs `mi1-wire.py`, then your `im1-wire.py`, on the copy only. Yours builds your file and the town's life
  in the copy, exposes the town hook there, and calls `stop()` where the Warden comes. `ct1-wire.py` cannot simply run after MI1's: both change the same lines of
  `first-run.ts`. If a turn wants the baker or a stroller, copy those few lines (`more`; `painted-life.ts`) from `ct1-wire.py` into yours. The town's asks and its answers to what he makes will be missing in your copy: say so. If `mi1-wire.py` stops because its text has moved, report which line; it is MI1's to mend.

None of that waits for anybody. **Then stop and report.** The turns are picked before anything is wired for real.

**Waits:**
- For MI1's landing and the split (SP1): the real wiring. In `src/run/morning.ts` (MI1's) one line builds you; ticks and the scene's start can come from `LEVEL.on('playTick')` and `LEVEL.on('step')` (`src/level.ts`). Write that line in your notes.
- For MI1: Mira's hook, if a turn wants her.
- For CT1's landing: the hook in `town-life.ts`. Write the exact change under "For the owner of `src/city/town-life.ts`": act this deed, with these lines, walking to here; give them all back now.
- For ZM1: Zip's own idle clips. Ask by name, each with its length and what is seen from behind. Suggestions: `IdleNod` (asleep on his feet, and catches himself), `IdleHands` (checks that his
  hands still work), `IdleStatue` (tries to be good at it), `IdleSit`. Until they come, use library clips and his face and skin, and name the stand-in.
- For AS4's people in the game: any turn written for the made person or the new children.
- For VO1: the voices. New lines show as text and are silent until then.

## Files

- **Yours, all new:** `src/worlds/first-words-idle-morning.ts`, `src/city/idle-morning.ts`, `tools/im1-table.mjs`, `tools/probes/im1-build.sh`, `im1-wire.py`,
  `im1-logic.mjs`, `im1-look.mjs`, `quality/im1/`, `TASK-IM1-NOTES.md`, and the build copy `_scratch_review/im1/game-a`.
- **Read, not edited:** `src/run/morning-clock.ts`, `src/city/mira-welcome.ts`, `src/worlds/first-words-mira.ts`, `first-words-morning-clock.ts`, `tools/probes/mi1-*` (MI1);
  `src/city/town-life.ts`, `src/kit/who-answers.ts`, `src/worlds/first-words-town.ts`, `bellweather-lines.ts`, `tools/probes/ct1-*` (CT1); `src/zip/` (ZM1); `src/city/play.ts` (QM1);
  `src/first-run.ts`, `src/painted-life.ts` (QM2); `src/main.ts` (UI1 and CM2, then SV1); `src/court-scene.ts`, `src/people/` (MF2); `src/worlds/first-words-voice.ts` (VZ1); `public/props/life/` (AS3).

## Decided already, and not yours to decide

From the supervisor:
- You have everything that happens because the player does nothing in the morning, Zip's own idleness included. ZP1 has his reactions to things that happen, and where his eyes rest in an ordinary pause. While Mira's page is loose his eyes are PL1's.
- The clock is MI1's. None of your turns takes a step of the story for the player. Mira still walks over by herself to a player who has done nothing: company, not a step taken for him.
- How long he is still before the first turn, and the quiet between turns, are timing data and yours to set. Be generous with the quiet.

Desmic's, open:
- Which turns are funny, and which stay.
- How far Zip may know that the player is there (the plan, section 3: "looks and gestures only; or one day a word"). Until he says more, Zip's spoken jokes are about himself; a look toward the lens is fine.
- What Zip answers to words of self-harm. Not here: today's behaviour stays as it is.

## What to show

- **First, the writing:** every turn on one page in `quality/im1/` (what is seen, the lines, who says them and how, what is left if the lines are cut), your three favourites marked and why, and the ten minutes from the table.
- **One logic run** (`VL_CHIP=intel`), from the `silent` case of `tools/probes/mi1-logic.mjs`: over five idle minutes under her line, turns play, the Warden does not come, her line stays whole,
  nothing is counted as the player's. Then he stirs in the middle of a turn, and everyone is given back.
- **Looks** (RTX, muted, JPEG sheets) at 844x390 and 1920x1080, in as few full runs as you can: a strip of closely spaced stills for each turn, started by its id, and one of him stirring in the middle.
  Look at whether the walker is seen coming in, whether Zip reads from behind, and whether Mira's line stays readable.
- Say plainly what was not seen or heard: whether a joke lands in time, the voices, the clips ZM1 has not made, and the town's own turns running beside yours.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Keeping Zip's reactions out of the way.** ZP1 puts `window.__vlZipNotices` on the page with `notice(what, at)` and
  `hold(who)`, which returns the function that lets go. AF1's `page-kept.ts` holds as `'page'` while Zip reads or looks at
  the page, IM1's `idle-morning.ts` as `'idle'` while a turn uses his body. Both call it with `?.`, so they work before ZP1
  is in.
- **One animal in the court.** WL2 makes `src/city/ground-animal.ts`, entry `buildGroundAnimal(...)`, which hands back
  `visit(at)` (it goes there and stays) and `home()`. IM1 uses a stand-in of its own in its copy now, and calls those two
  when WL2's animal is in the game, so that there are never two.
- **Knowing that he is in the air.** JG1 puts `window.__vlLeap` on the page with `up` (true from leaving the ground to landing),
  `from` (the last ground he stood on) and `down()` (sets him down). Others read it with `?.`, so they work before it is in. SV1 saves
  `from` and not a place in the air; for IM1 `up` counts as the player stirring, a jump on the spot too.

If something in this brief cannot be done as written, stop and report instead of working around it.
