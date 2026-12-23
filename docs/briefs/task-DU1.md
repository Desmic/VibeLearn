# Task DU1: the seal answers back

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/briefs/WAVE3-20261223.md`, sections 2, 4 and 5 (his words of the day, the machine tonight, how to hand back; where it differs from this brief, this brief is newer), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-DU1-NOTES.md`. Paths below are relative to `experiments/bellweather-arcade`.
Line numbers are from the evening of 23 December and will move: find things by name.

## Why

Desmic, typed, 23 December: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later"
(`docs/DECISIONS-20261210.md`). 18 December: "The gameplay should be fun, or else we fail." (`docs/PLAY-FIRST.md`). On boss fights, 12 December:
"a magical battle based on current progression and skills unlocked, you speak into mic or type, create objects even spells and fight the boss, boss also has
these abilities" (`docs/DUEL-OF-WORDS.md`; read it whole). That page records his verdict the same evening, after playing two prototypes, in its own words: "Say
anything" is more fun, and leads; "Make him say it" is more of a puzzle, and stays; the final design is a mixture of the two.

On the Warden's puzzles, by voice, 21 December (`docs/DECISIONS-20261210.md`): "He purposefully gives an opening in that puzzle so that it can be solved."
And: "He desperately wants to be corrected. He is in state of confusion, but he doesn't show that."

The gap is Gameplay 2 of `docs/reviews/AAA-BAR-20261223.md`, "The Warden's test is not a contest": a pale disc says a sentence word by word; the player
touches the right speaker, says the lit word, and it is over. In the recorded run one round fell to a single touch. It never answers what the player did,
and nothing he makes counts. The seal is built on the puzzle; the kind that leads is missing.

## What the player gets

1. **One round where what he makes decides.** The seal shows what it is about to do, and it can be read before it lands. Time slows while the player types or
   speaks. He makes something with the few words he has by then, and WHAT THE THING IS settles it. Two players win it in two ways, and each feels it was their own idea.
2. **A wrong thing fails in a way worth seeing.** It is squashed, swept off, or comes back changed, for a reason the eye can follow. The player laughs, knows a little
   more, and wants to try another.
3. **It answers him.** What it does next follows from what he just did, so the same thing twice is not the same moment twice.
4. **The present kind as the last round.** After things thrown at each other, the quiet one: his next word against its next word, where the pool's lesson pays off.

One way in, to use or drop: its own sentences are already deeds. "The tide takes everything" could be a pale tide across the paving: a kite goes over it, a bell
stands in it, a leaf is carried off, a boat is glad of it. If everything he could bring wins, or only one thing does, the attack is the wrong one.
The one place where the attack is weak would be the Warden's own doing. That is acted, never said.

## What exists to build on

**The seal,** `src/city/seal-place.ts`, `buildSeal`. In `tick`, when he is within 7.2 m (`SEAL.near`) and `api.ready()` is true, it says its first line, sets
`inward.forceOpen` and starts the duel. Three things follow from that:

- While `forceOpen` is on, his ring is open: `say` in `src/city/play.ts` (126) sends every line to `inwardPlace.sayTyped`, which takes only an offered
  word; the say line is shut each tick (1688); the wheel is busy (1600). **So nothing can be made during today's duel. Your round has to run before it.**
- `seal.ready` is a property set from outside (`play.ts`, 1159: `() => ghostsOn`). Wrapped so that it also waits for your round, it holds the duel back with no edit to the
  seal's file. Keep the `ghostsOn` half: a player can walk past the unsolved pool, and today the seal waits for him to have solved it. 7.2 m reaches back onto the
  bridge; the paving begins at about z -41. After a lost duel `ready` is asked again: decide whether your round comes round again too.
- `SEAL.exchanges` (`src/worlds/first-words-inward.ts`) is read as the duel runs, so your copy can shorten it to the last exchange ("the way stays shut"). One of the three
  pale bands goes out per exchange won: look at what a shorter duel leaves lit, and at
  whether the last exchange can be understood by somebody who has not had the first two. What a lost duel does is in `takeWord` and `lose`.

The seal's writing on its own face is private to that file. `litWord(word, 'ink')` and `viewAt` in `src/kit/inward-ring.ts` are what it is made with, and you may call them.

**Making.** `say` leads to `makePainted` or `makeCreature`, which put the thing about 2 m ahead of where he faces (`spot`). Each thing has a card: `props`
(weight, floats, flies, lights, rings, spans, carries, alive and so on, 0 to 1) and `facts` (count, long, tiny, big). `kinds.propsOf` and `meets` in `src/kit/word-kind.ts` read
it; `PLAY_PROPS` and `PLAY_KIND_PROPS` are in `src/worlds/first-words-play.ts`. The dark, the door and the gap are judged this way already (`PLAY_PROBLEMS`).
`window.__vlPlay` shows `things`, `met`, `borrowed`, `blocks` and `world.bodies`. The bodies are the real ones (`src/kit/thing-world.ts`): set `mode = 'owned'` and you can carry
them off or knock them over. `things` and `blocks` are printed copies: a body has its `props` and `kind`, not its word or facts. In your copy, let `du1-wire.py` hand your round
the play's own `things` and its letter blocks. After the split `$.things` is promised (SP1's brief); the blocks are not: ask for them as `$.blocks` (last section). `world.blow` is a gust; one also comes by
itself every 8 to 13 s and moves whatever floats, in the middle of your round too. Nothing slows time for the whole game; slow your own round while the say line is open.

**The words he has.** The loss clears all of them (`lose`, 1085). Then, for good: `kite` (Mira's page, always); `long star bell leaf bright bird many tiny` (`PLAY_SOURCES`, each only if he
found it); `frog lily boat heron reed` (the pool, each only if touched). `dark` and `bell` from the gardener are borrowed, and gone after four more said words (`BORROW_LIFE`). At the seal the
lodge's door gives him `door` for good, if he touches it. A round that needs a word he may have walked past is a dead end; the floor is `kite` and what the pool makes him touch.
`tools/probes/pl4-solve.mjs`, run today: its one shortest way touches lily, boat, reed and frog (and hears the fisher). The heron can be missed.

Cards worked out in node today, strongest first. Some will surprise you:

| Word | Card |
|---|---|
| kite | flies 1, carries 1, floats .85, alive .80 |
| star | lights 1, floats .59, flies .48, reflects .40 |
| bell | rings 1, weight .70 |
| leaf | floats 1, carries 1, grows .72 |
| boat | floats 1, carries 1 |
| bird, heron | flies 1, alive about 1, floats about .6 |
| frog | alive 1, flies .45, weight .32 |
| lily | grows 1, alive .47, sticks .40 |
| long, bright | alone he guesses a thing: a noodle (spans 1, sticks .50, weight .42); a star (as above) |
| door | weight .91, tall .60 |
| reed, dark | the puzzled creature (alive .50, weight .44); something that flies (flies 1, alive .80) |

`many` and `tiny` alone act on the last thing made. Pairs count: "long kite", "tiny bell", "many birds". The wheel adds rows (`makeRow`). A word he lacks falls as
letter blocks: those are things on the paving as well, and may be the best surprise of the round. (Putting their letters in another order is LH1's idea, and waits for Desmic.)

**The place** (`INWARD_WAY.seal`): the paving is a circle of 3.5 m round (2.5, -44.3), the seal stands at (2.5, -47.7), and a lost duel sets him back at (2.5, -38.4). QI1 is told to leave the
middle of the paving open for you. The close view behind him belongs to his open ring (`lean` in `src/first-run.ts`), so your round has the ordinary camera: note the shot you want for CM2.

`?pf3=seal` starts just past the pool with only `kite frog lily boat heron reed`; for another player's words, add a switch in your copy. The run does not go on to the Gate from there.

## What starts now and what waits

**Now, touching no file in other hands:**

1. **The round on paper.** Its rules and data in `src/worlds/first-words-seal-contest.ts`, plain enough to run in node. `tools/probes/du1-table.mjs` first prints the words he can
   have at the seal and where each comes from, then every thing he can make there, pairs and a fallen word included, and what each does to the round: what is seen, who wins, why. Run it with
   `node --experimental-strip-types --import ./tools/probes/ts-hook.mjs` (importing the word tables took minutes on the busy PC), or on a built copy's `out/src/*.js`, as
   `tools/probes/jn1-joins.mjs` does; its `alone` already copies how the play makes a card. A word that names no painted thing is read by `makeCreature`, by itself. Read the table as a
   player: is there a choice worth making with only `kite` and the pool's words? Which rows are funny? Change the attack until there are.
2. **The round itself.** `src/city/seal-contest.ts`, one entry, `buildSealContest(...)`, which does nothing without `?contest=1`.
3. **Your own copy.** `tools/probes/du1-wire.py` and `du1-build.sh` (patterns: `jn1-wire.py`, `jn1-build.sh`) join it to the build copy only. Try the rules on the logic lane
   (`VL_CHIP=intel`), and when they hold, ask for one look run at each size.

**Stop and report here.**

| Later, on the supervisor's word | Waits for |
|---|---|
| The hook in `src/city/seal-place.ts`: its face writing your round's words, its bands counting it | TS4's round, then IN1, who holds the file: write the lines for them |
| Building and ticking it in the checkout | The split (SP1). Then `LEVEL.on('made' ...)`, `LEVEL.on('playTick' ...)` and `LIVE.play` in `src/level.ts` may be all it needs. The line that builds it goes to `src/city/play-guesses.ts` (IN1) |
| A second made round, joined things (JN1) counting | The first round having been played |

## Files

- **Yours, all new:** `src/city/seal-contest.ts`, `src/worlds/first-words-seal-contest.ts`, `tools/probes/du1-*`, `quality/du1/`, `TASK-DU1-NOTES.md`, `_scratch_review/du1/` (one build
  copy, `game-a`).
- **Read and call, do not edit:** `src/city/seal-place.ts`, `src/kit/seal-duel.ts`, `src/worlds/first-words-inward.ts` (TS4, then IN1); `src/city/inward-place.ts` (WL1, then IN1);
  `src/city/play.ts`, `src/worlds/first-words-play.ts` (QM1, then SP1); `src/first-run.ts` (QM2, then SP1); `src/kit/inward-ring.ts` (SB3); `src/main.ts` and the lens (CM2);
  `src/sfx.ts` (FS1); `src/zip/` (ZM1, then ZP1); the voice files (VZ1). `src/kit/thing-world.ts` and `word-kind.ts` are shared: call them.
- New spoken lines go in your data file as `VOICE_LINES`, with speaker and direction (the seal speaks in the Warden's voice: tired and kind). Where Zip should react, and to what, goes in your notes.

## Decided already, and not yours to decide

The supervisor's: one round first, behind the switch until it has been played; the present kind stays as the last round.

**The border with IN1,** in the words of its brief. IN1 has "a seal that is patient with a slow reader, shows why an exchange was lost, and is won by understanding it". On "whether made things and gathered
pieces count in the seal's duel", IN1 is told: "Leave the duel as it is there and ask the supervisor." The answer is this task: DU1 has the contest, where they count. IN1 has the duel.

The story's inner side stays out of it. Desmic, 20 December, of empathy: "It is not meant to be a mechanic." (`docs/DIRECTING.md`). The round is play: no thing wins because it is kind, and nobody says what the Warden wants.

If a player types words of self-harm, today's behaviour stays as it is: nothing is made, Zip is silent.

Desmic's, still open: slowed time or turn by turn, and whether there is any count of damage (`docs/DUEL-OF-WORDS.md`, "Open decisions"). Build the slowed one, with no health bar, for him to try, and
say how it would go turn by turn. Whether the seal may be timed at all is his too: say what in your round is on a clock.

Yours: the attack, what each thing does to it, what a lost round costs, the light, the jokes.

## What to show

- The table from `du1-table.mjs`, with the three rows you like best and the three weakest.
- From the logic lane, a printed run of three players: only `kite` and the pool's words; everything found; and one who brings the wrong thing twice. Each reaches the last round, or say where not.
- One JPEG sheet per size (844x390 and 1920x1080, RTX, muted) in `quality/du1/`: the seal showing what it will do; the moment before it lands; two different wins; one good failure; the last round beginning.
- Say plainly what was not seen or heard: true speed, sound, voices, how it feels in the hand, and whether somebody who does not know the answer can read the attack.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The letter blocks after the split.** DU1 and LH1 both need the play's own `letterBlocks` object. Both ask for it under "Lines for the core" in their notes as `$.blocks`, put on `PlayCtx` in `src/city/play-ctx.ts` by QM1.
- **When a made thing has arrived.** MW1 makes `arrivalOf(size, weight)` in `src/kit/made-look.ts`, which gives how long a thing takes to arrive: a big one will take longer than today's. DU1's round judges a thing by its card from the moment it is made,
  and takes how long it needs to arrive as a number from outside, so that a heavy answer is not beaten by its own arrival.
- **The seal's face.** QI1 makes a new surface for the face, rim and back (the materials `satin` and `bandM`). The three pale bands round it (`lights`) stay as they are, because the duel counts by them and DU1's round will too. The words stay the clearest
  thing on the face. Both packages write their lines for `src/city/seal-place.ts`; IN1 puts them in after TS4's round. QI1 keeps the middle of the paving open for DU1's round.

If something in this brief cannot be done as written, stop and report instead of working around it.
