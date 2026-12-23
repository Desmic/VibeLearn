# Task TN1: One architect for the town

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/briefs/WAVE3-20261223.md`, sections 2, 4 and 5 (his words of the day, the machine tonight, how to hand back; where it differs from this brief, this brief is newer), then `docs/START-HERE.md`. Supervisor: Claude. Owner: Desmic.
Notes: `experiments/bellweather-arcade/TASK-TN1-NOTES.md`. Paths are relative to `experiments/bellweather-arcade` unless they start with `docs/` or
`_scratch_review/`. Line numbers are of the evening of 23 December: find things by name.

## Why

Desmic, the evening of 23 December (`docs/DECISIONS-20261210.md`, near the end): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay
first, little details we can add later". On Painting 34, 18 December (same page): "this was agreed upon". On its surfaces, the same day (`docs/skills/bellweather-look.md`):
"Painted and smooth like arcane."

The gap is Art design 1 on the lock-in board (`docs/reviews/AAA-BAR-20261223.md`), "The town has no single architect". A heavy square brown gate stands in the middle of
most court pictures. Round it are bowls, columns, a pagoda-like house and one beautiful folded red building. Painting 34 has one shape everywhere. Nobody owned this.

Look first at `quality/wl1/wide-against-painting-34.jpg` (painting left, game right), `quality/ct1/quiet-morning-1920x1080.jpg` (the gate from play height) and the painting,
`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`.

**The two shape guides, and where they disagree.** Agents wrote both; what Desmic agreed to is the painting.

| | The world page, 10 December: `docs/WORLD-BIBLE.md:114-121`, repeated at 764 and in `docs/skills/bellweather-look.md:74` | The painting's page: `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md:51` |
|---|---|---|
| The one form | "the town speaks in curves" | "Cut a triangle with one curling side", used "in a roof, a leaf, a cuff and a cast shadow" |
| Uprights | a bell's flare at every foot, 1.4 to 1.8 times the width | nothing said; the painting's supports are leaning folded planes |
| Long edges | a flat ribbon that curls at its ends | the painting's edges are creased planes that run out to a point |
| Openings | round-topped or oval, 1 to 1.6 | nothing said; the painting's openings are what a folded roof leaves open |

They meet in one place: the curling side. The world page also gives circle, square, straight line and equal steps to the Warden (lines 122-123); uneven folds, as in the painting, keep the town apart from him.
The painting's page adds "Give individual districts their own way of folding it", so one hand need not mean one repeated part. The board's second reader proposes the fold with one curling side as the
base for all six, replacing the older shape lines (`_scratch_review/sup/aaa/refute-art.md`, "Missed" 1). That is a proposal; the page is where you settle it.

## What the player gets

1. **A gate that belongs.** Where the brown box stood, folded stone and a sail-like roof rise out of the court and frame the way on. It is a landmark at first sight, lovely to
   walk under, with the bells still ringing overhead. When the dark fills it after the loss, it looks deep and wrong inside something beautiful.
2. **A town you would know from one doorway.** The same hand in the gateway, the wall's end, the roof, the rail, the planter and the lamp. In flat black it is still this town.
3. **Later, the rest of the court** follows: planters and rail, then the pagoda-like house and the columns.

## What exists to build on

**Today's gate is two things**, and neither is a model in `src/city/court-place.ts`; that file only calls and dresses them.
- *The brown box* is `buildArcade` (`src/city/way-dress.ts:204`), data `OA_ARCADE` (`src/worlds/first-words-city.ts:869`), called at `court-place.ts:79` and ticked at 93. By the numbers it
  spans x -1.32 to 4.92 and z -7.5 to -2.8, its roof at about y 4.25; the floor is y .13. The opening at each end is x -.42 to 4.02, about 3.5 m high in the middle; each side has three
  openings .95 m wide. It hands back `{ group, cards, tick(dark, t) }`. `dark` is 1 while the way is dark: the stone inside sinks into shade, and a warm light shows at the far end.
  Its stone thins out near the lens and between the lens and Zip (`clearSight`, `userData.noCameraBlock`).
- *The bells* stand just in front at (1.25, .13, -2.1). `src/story.ts:327` loads `public/props/bell-frame.glb` and rings `Bell0` to `Bell4` as he passes under; the film finds them by the same names.
  They hang at x .33, .79, 1.25, 1.71 and 2.17, from about y 3.2; the lowest reaches down to about 1.85. The beam and two posts are `BELL_FRAME_PLACES` (`src/worlds/first-words-court-kit.ts:106`).
  The vines on the posts are `court-place.ts:211`.
- *The hanging board* over the way (`saying-bell-frame`, at 1.25, 2.62, -2.0, 1.3 m wide; data `src/worlds/first-words-echo.ts:48`) is left from the old game. WL2 takes it off, so the new gate needs no place for it.
- *The dark* is `darkVeil` in `src/city/play.ts:1298`: a box of smoke, x -.6 to 4.2, z -6.3 to -3.4, 3.6 m high. The new stone needs to hold it without its flat sides showing.

**The solid parts**, read from the code and not tried in the game. Two boxes from an older arch whose stone was cut away (`src/facade.ts:325`): x -2.30 to -1.23 and 3.43 to 4.50, both z -5.28 to -3.52.
While the way is dark, the play also holds a solid the size of the dark's box (`setupProblems`, `play.ts:1288`); it is gone once the dark is.
Two posts at x -1.03 and 3.2, z -8.14. The bells' posts at x -.25 and 2.75, z -2.1, .26 m round. So the east box stands unseen inside today's opening, and the brown walls have no
solid of their own here. New legs could stand where the solids are and make both honest. List every place where stone and solid still differ.

**Models by script.** `authoring/props/way/` (AS2) is the pattern, and `TASK-AS2-NOTES.md` explains it. `way_lib.py` has `fold` (creased bands), `plate` (folded leaves), `spray` (creepers that lie on
stone), `paint_mat`, `bake` and `export`. It writes to AS2's folders: use `import way_lib`, then set `way_lib.OUT` and `way_lib.SCRATCH` to yours before you call it. `look_way.py` takes stills of any GLB
from a job file, with stand-in people and boxes, but at the file's own size only. `sheets.py` lays out sheets and crops the painting, but it runs on import and writes into `quality/as2/`: copy what you need from both
into your own folder rather than running `sheets.py`.
`build_gate_arch_grown.py` is a small folded arch for the last Gate, in this same language: this gate should be its elder cousin, not its copy (`quality/as2/f3-grown-arch-1920x1080.jpg`).
AS2 says its brushwork is still softer than the painting's; that is worth beating.

**Buildings already near it:** `public/props/place/place-hall.glb` (the red one) and `place-shell.glb`, made from sheet 58 (`authoring/concepts/out/58-town-buildings-chatgpt-20261220.png`).
The files are in their own units. `OA_PLACE` (`src/worlds/first-words-city.ts:735`) has each one's place and `size`; the red halls are 46 to 90 m and stand far off, so `look_way.py` needs a scale added in your copy.

**Crops of the painting to start from** (it is 1774 x 887; adjust by eye):
- roof: 585,140 to 1160,520
- wall end: 1250,480 to 1760,780
- rail: 335,330 to 560,380 and 335,480 to 700,560
- planter: 1465,480 to 1760,620
- gateway: the open workshop front, 0,150 to 430,660

The painting has no gateway standing alone and no lamp. The nearest to a lamp is the lit folded paper hanging in the workshop, 75,235 to 305,530. Say on the page that these two are your reading.

## What starts now and what waits

**Now, with no game window:**
1. **The page of six shapes.** `docs/TOWN-SHAPES.md` with one sheet, `quality/tn1/town-shapes.jpg`: gateway, wall end, roof, rail, planter, lamp. Each is a Blender still of a simple built model
   beside its crop of the painting, with two lines on why. Add a row of the six in flat black. Above them, a few plain sentences settle the two guides: what stays, what goes, where a curl
   still belongs. It is a sensibility for makers, not a fence. Write the exact replacement lines for the older pages (named under Files) in your notes; the supervisor puts them in.
   **Tell the supervisor as soon as this page is ready, then go on:** OR1, QI1, HP1 and PT1 are waiting for it. If you have no way to send a message while you work, hand back with a report that
   starts with PARTIAL and names the page and its sheet; the supervisor resumes you for the gate.
2. **The new gate**, `public/props/town/court-gate.glb`: the same ways through (both ends, and the sides open to the light), room for the five bells where they hang, legs that respect the solids, the dark held inside.
   Whether the bells hang from the gate's own brow or from a beam before it is yours, as long as their places stay. Give it a lighter copy for phones: the same look, drawn cheaper.
3. **`src/city/town-shapes.ts`**, entry `buildTownGate(parent, block)`, taking and handing back what `buildArcade` does, so that placing it is an exchange of one call. The model loads later than the call returns:
   let the caller know when it stands, so the old box can stay until then (`load` and `put` in GT2's `src/city/gate-face.ts` do this, with `loadProp` from `src/kit/kit.ts`). `court-place.ts` hides meshes whose material name begins with
   an entry of `OA_RETIRE.hide` (`first-words-city.ts:696`), so give yours other names. Clean type check. Then stop and report.

**Waits, each on the supervisor's word:**
- Seeing it in the game: your own copy, `_scratch_review/tn1/game-a`, through `tools/probes/tn1-build.sh` and `tn1-wire.py` (pattern: `gt2-build.sh`, `gt2-wire.py`). One look run per size.
- Placing it: WL1's round has to land. `court-place.ts` and `way-dress.ts` are then WL2's, who also takes the old boards off the gate. Write the exact lines in your notes, with those that retire the bells' old beam, posts and vines.
- Planters, rail, house and columns: after the gate has been seen in place.
- Sol's painted sheet of the same six comes as a numbered sheet in `authoring/concepts/out/`. Do not wait for it. If it arrives while you work, take what is better in it.

## Files

- **Yours, all new:** `docs/TOWN-SHAPES.md`, `authoring/props/town/`, `public/props/town/`, `src/city/town-shapes.ts`, `src/worlds/first-words-town-shapes.ts` (its numbers and colours), `tools/probes/tn1-*`,
  `quality/tn1/`, `TASK-TN1-NOTES.md`, `_scratch_review/tn1/`.
- **Read, not edited:** `src/city/court-place.ts`, `way-dress.ts`, `court-paint.ts`, `src/worlds/first-words-city.ts`, `src/facade.ts` (WL1, then WL2); `src/city/play.ts` and `src/worlds/first-words-play.ts` (QM1, then
  SP1; the dark is PB1's after that); `src/story.ts`, `src/court-kit.ts` and `src/worlds/first-words-court-kit.ts` (ask the supervisor who holds them when placing comes); `authoring/props/way/` and
  `public/props/way/` (AS2); `src/city/gate-face.ts` (GT2); `docs/WORLD-BIBLE.md`, `docs/skills/bellweather-look.md`, `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md` (the supervisor).
- **Neighbours:** plants are PT1's, the Gate's isle OR1's, the quiet islands QI1's, the ground GP1's, light LT1's. HP1 is weighing the gate's roof as a high place: give it the roof's height and shape.
  If the new gate's outline differs from `PLAY_LIMITS.gate` (`first-words-play.ts:86`), which keeps made things from standing before it, note the new numbers.

## Decided already, and not yours to decide

- The supervisor: the page comes first, then the gate; the gate keeps today's openings, bells and solid parts; it is built by script in Blender.
- Desmic: Painting 34 is the target, "Painted and smooth like arcane." The look page reads that as no dots, hatching or print effects on surfaces, though the picture has them.
- No Meshy credits. 194 are left, and below 200 Desmic is asked first. If a generated model or texture would clearly be better, say what you would ask for, and the supervisor asks him.
- How the six look, and how the gate stands, is yours.

## What to show

- The page and its sheet, readable without you.
- The gate as JPEG sheets of Blender stills at 844x390 and 1920x1080: from the court at play height with people beside it, from under the bells, from inside looking out, from behind, and with a dark stand-in for the smoke.
  One wide still with `place-hall.glb` and `place-shell.glb` in the same picture (at their real distance, or shrunk to compare shapes: say which), beside Painting 34, in colour and in flat black. The brown box at the same size next to it, for the before.
- A printed table of the exported file: names, triangles, bytes, the clear width and height of each opening, and the solids beside the stone.
- Say plainly what was not seen or heard: the game's own light, haze and paint, the lens passing through, the dark inside it, Medium and Low, true speed, the bells.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.

If something in this brief cannot be done as written, stop and report instead of working around it.
