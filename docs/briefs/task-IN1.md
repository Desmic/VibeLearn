# Task IN1: his next word (the guesses, the pool, the seal)

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-IN1-NOTES.md`. Paths below are relative to `experiments/bellweather-arcade`.
Line numbers are from the afternoon of 23 December and will move: find things by name.

## Why

Desmic, 20 Dec, on attention (`docs/DECISIONS-20261210.md`; in `docs/PLAY-FIRST.md` as "see it, get it, use it"): "it can be presented as a puzzle to the user to be solved. And later it has to unlock some kind of
power some kind of ability that Zip can use. Otherwise the payoff would not be there." `docs/PLAY-FIRST.md`, which he accepted on 18 Dec, says of
Zip's guesses: "The likelier, the brighter." And `docs/THE-WHOLE-GAME.md` 2.4: "Wanting 'ring', the player goes and stands by the bell."

The gaps, each in full in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` (search for the words here):

- **The pool is peopled by stand-ins:** a songbird on two sticks for the heron, a toy boat, a stiff fisher. It should be the level's most inward
  place and is its least alive. Nothing plainly invites a touch, and a wrong word gets a weaker answer than a faint right one.
- **On the straight way through only one ghost ever shows,** so one word is never seen to overtake another.
- **His guesses:** the morning's come from a fixed text; standing beside something hardly changes them; between the loss and the pool the engine offers
  nothing; before the pool they are alphabetical; the end of a borrowed word is never seen.
- **The power** is used once, at the seal, then the fan goes back to the morning's fixed text.
- **The seal** says nothing to someone who skipped the pool, reads against a clock, gets no easier, and can be beaten by poking its two speakers.
- **From the gap to the Gate** nothing is there only for a curious player: whatever he can listen to belongs to one of the two puzzles.

## What the player gets

Most felt first; each part is worth having by itself.

1. **A quiet place that is alive.** A real heron stands in the water, strikes, misses, and turns its head to look at Zip. A small boat with a lamp rocks
   along the rim. The fisher faces the water with a rod in his hand, and rings spread from the float. By the seal stands a keeper's house with its door open
   and a lit room inside.
2. **A place that goes on without you.** Stand still at the pool and something happens, small, worth watching, perhaps funny. Today two minutes pass with
   nothing. Desmic said of the idle morning, 23 Dec: "maybe we could come up with interesting ways the world reacts". The same spirit fits here.
3. **Someone who comes to the seal too soon is answered,** and looks back toward the water.
4. **One word seen overtaking another,** on Zip's own ring, because of what the player let him hear. Things that ask to be touched; a wrong word that
   visibly bounces.
5. **Guesses that follow the player** from the morning on: what he stood beside, what he heard. After the seal they still remember the level.
6. **A seal that is patient** with a slow reader, shows why an exchange was lost, and is won by understanding it.
7. **One or two finds off the road** that belong to no puzzle.

## What exists to build on

**The place,** `src/city/inward-place.ts`. `madeOf()` (42) builds frog, lily, boat, heron, fisher and sleeper; `propOf()` (112) the reeds, the door and simple
fallbacks; `lodge()` (87) is the stand-in house. Each gives `{ obj, top, anim(t, poke), look? }`. `buildInward()` (165) places every source, `touch()` (221) speaks,
`tickPres()` (253) hangs the lines, `sayGhost()` (288) answers a word, `tick()` (366) draws the fishing line's rings. It is on the page as
`window.__vlPlay.inward` (`srcs`, `pool`, `open`, `opened`, `solved`, `active`, `words`, `ghosts`); the seal is `window.__vlPlay.seal` (`state`, `at`, `ready`).

**The words,** `src/worlds/first-words-inward.ts`: `INWARD`, `INWARD_WAY`, `SEAL` and their lines. The rules are `ghostsOf` in `src/kit/inward-rules.ts`.
`tools/probes/pl4-solve.mjs` replays the pool through the real engine with no window, and takes trial lines with `--lines file.json` (command at its top).

**The seal,** `src/city/seal-place.ts` (`tick`, `endExchange`, `lose`) and `src/kit/seal-duel.ts` (`say` accepts an answer whatever its brightness).

**The guesses,** `src/city/play.ts`: `allEngine` (1408, reads only `PLAY_ALL_TEXT`), `ghostsOn`, `fanItems()` (1417), `tickFan()` (1438).
Nearness counts a little there already: a word source within 5 m, or a made thing within 6 m, adds its words with weight .5, after the engine's own, and only four show.
`PLAY_TOWN_TEXT` in `src/worlds/first-words-play.ts` (200) is read by nothing today; the split puts it in PB1's data file, so ask before you change it.

**The models.** `TASK-AS3-NOTES.md`, "For IN1", and `TASK-AS2-NOTES.md`, "The lodge by the seal", have the measures. What matters most:

- **Loading.** All are Draco files: use `loaderFor()` or `loadProp()` in `src/kit/kit.ts`. `loadProp` returns a plain copy without clips, which will not do for the
  heron (bones, clips `Still`, `Look`, `Fish`): load that one with `loaderFor().loadAsync` and keep its `animations`. `lambertize` in `src/painted.ts` gives
  a model the game's shading. `madeOf()` answers at once while files load later: hand back a group that fills when its model is in. `top` is where a thing's
  line hangs and is read once, at the start: today's heron says 2.1, the new one stands about 1.2 m out of the water.
- **Heron** (`public/props/life/heron.glb`): root .14 m under the water, the ripple where the beak meets the surface (AS3-R4). Give it its own yaw, side-on or
  three-quarter to the way he comes; end-on it is a pale post on a phone (AS3-R14). Turn neck and beak by the notes' code with `poseBase` from
  `src/kit/pose-hold.ts`; a plain y turn rolls the head, and turns added without it pile up (AS3-R2, R16). Judge the neck in the game's light (AS3-D5).
- **Boat** (`boat.glb`): pool centre + (-1.6, -1.1), yaw -.60, bobbing under about 4 cm.
- **Rod** (`rod.glb`): the line's length is the height of `Tip` above the water, about 1.55 to 1.6 m as pictured (AS3-D9): `Line.scale.y = length / 1.3`, `Float` y = -length.
  Draw `Float` about twice as large, with a small ring on the water (AS3-R28). `tick()` looks up `fishing-line`: with this rod it has to follow `Float`'s
  place in the world, and the old stretch goes (AS3-R22).
- **Fisher:** today his limbs bend backward and he faces away from the pool. Turn `p.root` by `Math.PI` and flip the x and z signs of `sit()`, both together (AS3-R19).
  Right arm +.66 rad (upper) and +1.01 rad (lower) about x, hand closed with `p.curl(null, 1.2)` (AS3-R8); `curl` is on `RealPerson` in `src/people/real-people.ts`, not on the narrower
  `MadePerson` here. The sleeper shares `sit()`: judge that one by eye.
- **Lodge** (`public/props/way/seal-lodge.glb`): it replaces `lodge()` and the old door. Leaves rest open at 0. `LeafL` y +128 and `LeafR` y -128 degrees shut
  them (AS2-R1), but a slit stays, so a shut door would need a thin strip on one leaf (AS2-R29). The room has its side walls (AS2-R6). If it looks bare in
  place, say so (AS2-R30). `src/city/court-place.ts` (90) finds a group named `inward-door` and restyles it as the old door: give the new one another name.

**Seen in play.**

- BP1-D6: 40 s before the seal with the pool unsolved, and nothing happens. Read in the code: `seal.ready` is `ghostsOn` (`play.ts`, 1134), which only the solved pool
  turns on, and `tick()` in `seal-place.ts` has no other branch for somebody who arrives early.
- BP1-R16: at 844x390 the lily's hanging line touches the top edge and loses the tops of its letters. In `tickPres()`, `free()` lets a line's top reach .49,
  where the picture's edge is .5; keep a margin.
- PL1-D5: near (2.7, -35.9) plain orange and brown boxes hide Zip (`quality/bp1/silences.jpg`, third row). The supervisor takes them for stand-ins the lodge
  replaces, and PL1 is tracing them. From the code alone this is not certain: `lodge()` is a round cream house about 11 m further on, while the
  second bridge's edges drawn by `bridges()` in `src/city/city.ts` end near that spot. Look before you count on the lodge to cure it.

## What starts now and what waits

**Now, touching no file in other hands:**

1. `src/city/pool-life.ts`, with one entry, `buildPoolLife(...)`, and its data in `src/worlds/first-words-pool.ts`: the heron, the boat, the rod, the fisher with a sitting pose
   of its own, and the lodge. The heron's and the boat's new yaws can be
   turned inside their own groups, so they wait for nobody's data file (`buildInward()` turns the outer group by the source's `yaw`, or toward the pool). Giving each the shape `madeOf()` returns makes the later join a line apiece.
2. In the same file, what happens for somebody who waits at the pool, and, if it fits, for somebody at the seal too soon: both can be read from `__vlPlay`.
   The engine and his ribbon learn only through `touch()`; a thing that speaks by itself should not quietly change the puzzle.
3. `tools/probes/in1-wire.py` and `in1-build.sh` (patterns: `mi1-wire.py`, `mi1-build.sh`) join it to **your build copy only**. The wire script may also try your
   changes to `inward-place.ts` there: the rings (they stop with the new rod until `tick()` is changed), the hanging lines' margin, the answer to a wrong word.
4. No window needed: trial pool lines as a JSON file (its keys replace those of `INWARD` whole, so `sources` needs all six), and the table from `pl4-solve.mjs` before and after, so that the straight way shows two or three ghosts and one overtaking
   another. Some of these lines are already in the voice file; rewording a line that has a clip silences it, so list which you change.
   `PRIOR` in the probe holds what he has read by the pool, with Mira's old page; MI1 is changing that page to "a kite only flies as long as somebody". Try both, in a copy
   of the probe named `in1-solve.mjs`.

**Stop and report here.**

**Later, each on the supervisor's word:**

| Part | Waits for |
|---|---|
| The fisher's final grip on the rod | AS3's third round (it is fitting `cloud.glb`); until then place the rod by eye and say so |
| Joining the new file in `src/city/inward-place.ts`; rings, margin, bounce, side finds | WL1's third round (SB3 also has lines there) |
| The new pool lines in `src/worlds/first-words-inward.ts` | TS4 |
| A patient seal, the too-soon answer from the seal itself, answers weighed by brightness | TS4, and the supervisor handing you the seal's files |
| Guesses (part 5), in `src/city/play-guesses.ts` and its data | the split (SP1) |

After the split, `LEVEL.on('heard' | 'said' | 'made' | 'met' | 'regained', ...)` in `src/level.ts` tells you what happened without editing anybody's file. SD1 will give the heron
its voice and HN1 may ask about the words round him: a small named call for each (the strike, the look) is enough.

## Files

- **Yours now (new):** `src/city/pool-life.ts`, `src/worlds/first-words-pool.ts`, `tools/probes/in1-build.sh`, `in1-wire.py`, `in1-look.mjs`, `in1-solve.mjs`, `quality/in1/`,
  `TASK-IN1-NOTES.md`, and the copy `_scratch_review/in1/game-a`.
- **Yours later:** `src/city/inward-place.ts`; `src/city/play-guesses.ts` and `src/worlds/first-words-play-guesses.ts` (SP1 creates both).
- **Read, do not edit:** `src/city/seal-place.ts`, `src/kit/seal-duel.ts`, `src/worlds/first-words-inward.ts` (TS4); `src/kit/inward-ring.ts` (SB3); `src/city/city.ts`,
  `court-place.ts` (WL1); `src/city/play.ts`, `src/worlds/first-words-play.ts` (QM1, then SP1); `src/people/` (MF2); `src/zip/` (ZM1);
  `src/worlds/first-words-voice.ts` (VZ1); the models and their scripts (AS2, AS3).
- New spoken lines go in `first-words-pool.ts` as `VOICE_LINES`. Where Zip should react, and to what, goes in your notes.

## Decided already, and not yours to decide

Decided by the supervisor:

- The lodge is IN1's, not WL2's.
- The fisher stays the person the game puts there today (`cloud.glb`, seed 4107).
- Hiding the brightness before the pool was a choice (task PF3), so that Ghosts arrives as a power. Weigh it and say what you think; do not simply undo it.

Open, and settled on no page: whether made things and gathered pieces count in the seal's duel in this level. Leave the duel as it is there and ask the supervisor. If a player types words of self-harm, today's behaviour stays as it is
(nothing is made, Zip is silent); the wording of his answer and the place of the help link are Desmic's. The gap list also leaves to him whether the seal may be timed at all:
bring him a patient seal to judge, and say in your report what is still on a clock.

## What to show

One look run, planned to take everything, at 844x390 and 1920x1080, from your wired copy. `?pf3=inward` starts before the pool and `?pf3=seal` just past it with the pool's power already given, so somebody
too soon at the seal is seen only from `?pf3=inward`, walking past the pool (`tools/probes/pf3-inward.mjs` shows the walk). As JPEG sheets in `quality/in1/`: the pool as he arrives; the heron from the usual approach, close, striking, and looking at him; the fisher from the side with hand,
line and float; the boat; the lodge from the seal's approach and through its door; the place where the boxes of PL1-D5 stood; a strip of what happens while he waits.
Whether the waiting moment comes at all can be checked on the logic lane (`VL_CHIP=intel`). Beside the sheets, the before and after table from `pl4-solve.mjs`.

Say plainly what you did not see or hear: motion at true speed, sound, the final grip, anything seen only in the wired copy.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **The creatures' sounds.** SD1 makes `creatureSound(who, what, at)` in `src/city/living-sounds.ts`: heron `strike`,
  `look`; swift `pass`, `land`, `scatter`; animal `hop`, `startle`. IN1's `pool-life.ts` (heron) and WL2's `swifts.ts` and
  `ground-animal.ts` each take an optional `onSound(who, what, at)` and call it at those moments, so nobody waits; the two
  are joined when both have landed.
- **Putting the pool back.** When `src/city/inward-place.ts` is IN1's, IN1 adds `restore(saved)`, which puts back what
  `opened` and `solved` gave when the level was saved, without playing the opening again. SV1 calls it from
  `play-resume.ts`.
- **The whole run's route.** RD1 is the one holder of `tools/wholerun.mjs` after the split. PB1 (dark, door, gap) and IN1
  (pool, seal) write the line they need for it, and it lands with their change.
- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.

If something in this brief cannot be done as written, stop and report instead of working around it.
