# Task OR1: The Gate's isle

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/briefs/WAVE3-20261223.md`, sections 2, 4 and 5 (his words of the day, the machine tonight, how to hand back; where it differs from this brief, this brief is newer), then `docs/START-HERE.md`.
Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-OR1-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade` unless they start with `docs/` or `_scratch_review/`; line numbers are of 23 December, evening, and move: find things by name.

## Why

Desmic, the evening of 23 December (`docs/DECISIONS-20261210.md`, near the end): "also we need to lock in for AAA level graphics, world, feel,
art design and gameplay first, little details we can add later", and "Gate: painted". The bar (`docs/START-HERE.md`, section 1): "Beauty, wonder and awe are the biggest aspect."

The gap this answers is on the lock-in board (`docs/reviews/AAA-BAR-20261223.md`, Art design 2, "The ending hangs on its plainest object"): the last
question and the game's name sit on a grey block arch between two flag poles, over noisy flower beds, with nobody there. GT2 is giving the Gate its face,
its arch and the last picture. Nobody has the isle they stand on. It is planted, but ordinary and busy, and it is in the picture people keep.

Open `quality/gt1/big-g6.jpg` (22 December: old arch, old body). The bottom row is that picture.

## What the player gets, most felt first

How it looks is yours; these lines are the aim, not a list to tick. The board's advice is a good one: compose the last picture, then build what it sees.

1. **A quiet place with one strong shape.** The white goes down and he is on a calm isle: one path, one Gate, one great mass of crimson. The eye goes to the
   Gate and then to him. The flag poles are gone, and so is the confetti of small flowers; planting lies in a few large, low, quiet shapes.
2. **A last picture worth keeping.** A dark, simple foreground where the game's name stands, the path leading on into light, the crimson gathered behind the
   Gate and to one side, and through the arch the town he came from, far and pale.
3. **Its own late light.** It has become late while he was away. Long shadows lie across the path and the edges of the leaves are lit.
4. **Something alive.** Leaves let go one at a time; bees or a bird have business in the tree that has nothing to do with him. And there are places
   where a person would plainly like to be (a warm ledge, a ladder in the branches, a wall wide enough for a cloth), ready for GT2's people.

## What exists to build on

**What draws the isle today**
- `buildGateIsle(parent)` in `src/city/way-dress.ts:145`, from the data `OA_GATE_PLACE` (`src/worlds/first-words-city.ts:850`): the path of setts and its band of light
  (`lightPath`), rings of paving, four long beds and eight round ones, lights in the air (`airLights`), and the two flag poles (`banners`, lines 181-188). It hands back
  `{ group, flowers, tick(t, cam) }`. `src/city/court-place.ts` calls it at line 75 and ticks it at 428. If yours has the same name and shape, the
  wiring is one import.
- The noise in the beds is `paintBeds` (`src/city/court-paint.ts:276`): leaf and blossom cards in many colours. `cardGeometry`, `ATLAS`, `paintAtlas` and `vine` are in the same
  file, and `airLights`, `lightPath` and `bedShadows` are in `way-dress.ts`; all can be called. `leafCards` there is the great tree's crown, the solid lump PT1 is replacing: not a pattern for yours.
- `island-dressing:blossom-isle` is the old game's planting, from `src/worlds/blossom-isle.ts` through `src/kit/dress.ts`: round trees at the rim, shrubs, grass, a spring, and the ground
  itself (`island-top`, `island-rock`). `court-place.ts:164-173` recolours it and hides its shrubs. Each tree is a group of its own directly under
  that root (`dress.ts:104-112`; it has `userData.fade`), without a name of its own: find it by where it stands (`landmarks` in the data) and set `visible`. Boulders, hedges, stones and small
  plants are instanced per model. It all loads after `buildGateIsle` has returned, so look again until it is there. Hide what you replace in the scene; the data belongs to the frozen old game.
- `oa-gate-body` (`OA_GATE_BODY`, `first-words-city.ts:890`) is the rock under the rim, with leaves over its lip.
- `clearIsle` in `src/first-run.ts:332` hides the old game's things under `blossom-isle-greybox` only. A group of yours outside it is left alone.

**The room there is.** The isle's middle is world (0, 48), radius 10; the ground is at y .13; the Gate stands at (0, 46), and he comes from +z. Today he walks x -.3 from z 57.2 to 49.7, and
goes on under the arch to z 43.7. The shots are `gate` in `src/worlds/first-words-run.ts:167`. GT2's trial changes them (`tools/probes/gt2-wire.py`, its data part): he stops at z 50.3, the lens goes as
near the Gate as z 49.55, and it draws back in the last picture from (.85, 1.45, 51.7) to (.3, 1.75, 55.6), looking at the Gate, 40 degrees high. One shot looks the other way: `face`
stands between him and the Gate (about z 48) and has the landing side, the rim and the sky behind him, so that half of the isle is seen too. Compose for these,
and keep planting out of the lens's way and his.

**What GT2 asks of the isle for the last picture** (`TASK-GT2-NOTES.md`, "The isle's own look is OR1's"; asks with reasons, so answer them if a still shows something better):
the paving from z 51 to 56 quiet and darkish, because the name now stands low in the picture, over it; nothing bright or busy within 3 m of the face on either side; the crimson behind and beside
the arch, not in front of it; the light from the lens's left or right, never from behind the Gate, or its folds go flat.

**After the name the player walks here.** Desmic, 23 December: "I think free play would be good." So the isle is also a place to stroll and make things in, with some open ground. Today's solid parts
stay whatever you draw: the two old hedges beside the arch (x 1.7 to 9.7 on each side, z 45.7 to 46.3), and the trees' feet, the spring, the old boards, pedestal and relay
(`opts.solid` and `opts.addBox` in `src/island.ts:69-185`). With the beds gone some would be walls nobody can see. Let something of yours stand there (a low wall beside the arch would do), or list
the ones to take out in your notes for GT2, whose file it is.

**Behind the arch** stands the court, about 46 m off, with its crimson great tree and Mira's glass house. That echo is worth using. `OA_FAR` (`first-words-city.ts:845`) leaves out the court's small things from there.

**The Gate's own models** are `public/props/way/gate-arch-grown.glb` and `gate-face.glb` (origin at the Gate's foot: (0, 0, 46) in the world). The arch has crimson planting of its own: let yours grow from the same hand.

**Alive.** `public/props/life/swift.glb` and `swift-far.glb` (`TASK-AS3-NOTES.md` has their clips). Whose isle it is: `docs/WORLD-BIBLE.md`, "Blossom Isle (the orchard and the Gate)": people "who love the
orchard and grow blossom by saying it", bees, the birds of the falls. The look: painting 34, `authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`, with its dark
foreground, quiet distance, open branches, sharp leaves and sky between them.

**The light.** `src/worlds/first-words-moods.ts:67` gives Blossom Isle its own mood by place, `morning` today. `mood=afternoon` or `mood=dusk` in the address shows another now. He arrives through a
white picture, so the hour can change there without being seen to. In the last picture the lens looks toward -z; by their `sunDir`, morning and afternoon light it from the left and a little
behind the lens, and dusk mostly from behind the lens, which would lay the shadows away from it, not across the path. So today's dusk may not be the late light you want: say where the sun should stand.

## What starts now and what waits

**Now, touching nobody's file, with no game window:**
- The plan as data in `src/worlds/first-words-gate-isle.ts`: path, crimson, planting, ledges, places for people, and which old things go.
- `src/city/gate-isle.ts`, entry `buildGateIsle(parent)`: draws it and ticks what moves. It also hands back the footprints a walking player should not pass
  through and the places for people, so GT2 can use both.
- Stills of it without the level. Blender is the simplest: `authoring/props/way/look_way.py` (AS2) takes stills of any GLB from a job file, in the game's axes, with a lens and a light like the
  game's. If the crimson, the planting and the ledges are modelled by script and exported, what the still shows is what the game loads; cards drawn on a canvas in the game cannot be seen there. Put
  them round the two Gate files, from the lens positions above, at 844x390 and 1920x1080, in colour and as small grey pictures. A few arrangements of the crimson side by side are worth more than
  one finished one.
- A type check. Then stop and report, so the supervisor can choose from the stills before a game window is spent.

**Waits, each on the supervisor's word:**
- **For GT2's face and arch seen in the game:** your own build copy, `_scratch_review/or1/game-a`, with `tools/probes/or1-build.sh` and `or1-wire.py` (pattern: `gt2-build.sh`,
  `gt2-wire.py`; run GT2's wiring first, then yours). `?run=gate` starts at the Gate. One look run at each size.
- **For TN1's page of six shapes** (`docs/TOWN-SHAPES.md`, being made now; if it is there when you start, use it): the final edge of path, wall and ledge. Until then keep those plain and easy to swap.
- **For LT1:** the light in the game. Until then try the moods by address and write down what you want: where the sun stands, how dark the foreground is, the one bright spot.
- **For WL1's landing, and then WL2's hand:** the import in `src/city/court-place.ts`. Write the exact lines in your notes.
- **For CT1's people:** the isle with somebody on it.

## Files

- **Yours, all new:** `src/city/gate-isle.ts`, `src/worlds/first-words-gate-isle.ts`, `authoring/props/gate-isle/` and `public/props/gate-isle/` if you model anything, `tools/probes/or1-*`,
  `quality/or1/`, `TASK-OR1-NOTES.md`, `_scratch_review/or1/`. AS2's scripts are called, not edited: set `way_lib.OUT` and `way_lib.SCRATCH` to your own folders first, or it writes into AS2's.
- **Read, not edited:** `src/worlds/blossom-isle.ts`, `src/kit/dress.ts`, `src/kit/kit.ts` (`loadProp`), `src/painted.ts` (`lambertize`; TQ1's).
- **Others':** `src/island.ts`, `src/city/gate-face.ts`, `src/worlds/first-words-gate-face.ts` and `src/city/gate-folk.ts` (GT2); `src/city/court-place.ts`, `way-dress.ts`, `court-paint.ts` and
  `src/worlds/first-words-city.ts` (WL1, then WL2); `src/worlds/first-words-moods.ts` and `src/kit/sky-mood.ts` (LT1); `src/first-run.ts` and `src/worlds/first-words-run.ts` (QM2, then
  SP1; the Gate's part is GT2's after that); `src/main.ts` (one package at a time); `public/props/way/` (AS2); `public/props/life/` (AS3); `src/zip/` (note where he should react, and to what).

## The borders

- **Shapes follow TN1's page.** TN1 settles gateway, wall end, roof, rail, planter and lamp in one page; the isle's stone uses them.
- **Light follows LT1.** LT1 owns the light of the whole level, the isle's hour included; OR1 asks for what the last picture needs.
- **People come from CT1.** GT2 places them in `src/city/gate-folk.ts` with `buildFolkPerson` (`src/people/town-people.ts:259`); OR1 makes the places they are in.
  GT2's notes propose an old man on a ladder in the crimson trees, two at a game on a cloth on the wall, and a child asleep against the Gate's foot, the only one in the Gate's own shots.
- **The Gate is GT2's.** Its face, arch, words, shots and last picture stay there. If the picture would be better from another place, tell GT2 and the supervisor.
- **Plants.** PT1 makes one family of plants, the great tree first (`src/kit/painted-foliage.ts`). Build the crimson so its leaf can be exchanged for PT1's.
- **Ground.** GP1 paints the court's ground. The isle's is OR1's.

## Decided already, and not yours to decide

- Desmic: the Gate's face is the painted one. `docs/briefs/task-GT2.md` still calls that open; it was written before his answer.
- The supervisor: the direction (calmer planting, no flag poles, one path, one mass of crimson, its own late light), and that `src/island.ts` stays GT2's. The composition is yours.
- The supervisor's, if you want it: a new story fact or a spoken line on the isle. Propose it in your notes.
- Nothing here waits for Desmic.

## What to show

- **First part:** one JPEG sheet of Blender stills at both sizes (his arrival, the two of them, the last picture opening and drawn back), in colour and small in grey, beside the bottom row of
  `quality/gt1/big-g6.jpg` and painting 34; and a plan from above with his walk and the lens drawn on it.
- **Second part:** the same moments from the game at both sizes, before and after, the game's name on the last one. From the same runs, the light you ask LT1 for.
- Say plainly what was not seen or heard: movement at true speed, the cost of the planting, Medium and Low, the isle with people, sound.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.

If something in this brief cannot be done as written, stop and report instead of working around it.
