# Task AS2: the Gate's face, the door of the way, the seal's lodge

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules). Notes: `experiments/bellweather-arcade/TASK-AS2-NOTES.md`. Paths below are from `experiments/bellweather-arcade`,
except `docs/`, which is at the root of the repo.

Models only: three GLBs, their Blender scripts and stills. No game source file is touched and no game window is needed, so
the shared page's type check, build and look run do not apply here: the stills are the evidence.

## Why

Desmic, 18 Dec: "Everything in that world has to show the abundance of material and technology and intelligence we have
in the world. Also beauty." (`docs/WORLD-BIBLE.md` section 3.) 21 Dec, his test for anything put in the world: "does it
look good?, does it makes sense in our 4000 year world?" (`docs/STATE.md`.) He turned down early studies because they
"scream medieval mixed with future" (`docs/DECISIONS-20261210.md`).

It answers two gaps in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` (search the titles):

- "The Gate, the character who asks the level's last question, is an empty arch": a voice asks, and Zip looks up at a
  blank plate.
- "The way's doors and buildings are medieval": an oak door with brass straps, and a stone tower with a red tiled roof,
  where the player stops longest.

## What the player gets, most felt first

1. **Someone asks the question.** Zip walks up to the arch and the stone over it is looking at him. The eyes follow him,
   a brow lifts, the mouth makes the words "What are you after?" After "I'll let you know." the face has an answer of
   its own, without a line. It is the last character of the level, so it should be one people remember.
2. **A door nobody has seen before,** beautiful enough to stop at, plainly shut, with a latch that a bird can lift. It
   opens like something grown, not like a barn.
3. **A small house by the seal** that belongs to this town, warm inside, its door standing open ("This door stays open.
   It stays open!").

Finish the face before the others; each is worth having alone.

## What exists to build on

**Look at first:** `quality/gt1/big-g6.jpg` (the Gate's shots, the lodge in close-up), `quality/av5/c/whole-1920/arch.jpg`
(the door in play) and `rest.jpg` (the lodge beside the seal). For the hand of the world, in `authoring/concepts/out/`:
Painting 34 (`34-wind-print-habitat-chatgpt-20261217.png`), sheet 10 (`10-year4000-kit-chatgpt-20261210.jpg`: an oval
door), 42 (`42-everyday-things-chatgpt-20261219.png`: a grown doorway with a nest in it) and 58
(`58-town-buildings-chatgpt-20261220.png`: the folded pale shell house). No picture of the Gate's face was ever made;
its prompt is `08-gate-sheet` in `authoring/concepts/prompts-v2.json`.

**The Gate.** `docs/WORLD-BIBLE.md`, "The Gate, Blossom Isle's talking door": a bellbrass face in low relief, "heavy
brows, two teal hard-light eyes that follow Zip, and a letterbox mouth". `docs/THE-STORY.md` adds: "No Stream in there.
Just rules." The bible also has it love to be given something to read. A face that is courteous, attentive and not quite inhabited is one way to play that; find yours.

- The arch is `public/props/gate-arch.glb`, built by `authoring/props/build_gate.py`: 4.2 m tall, not the bible's 9.
  Its blank plate is the stone box and brass frame at x -.86 to .86, y 2.53 to 3.57, front at z .26. Grow the face out of
  the keystone so that it covers the plate. If the plate spoils it, write a changed copy of the arch into your own folder
  (`public/props/way/gate-arch-face.glb`, its Blender scene still named `Prop_gate_arch`, which the game looks for);
  leave the original, which is also what Zip makes when someone says "arch" (`src/worlds/first-words-dream-words.ts:334`).
- `src/island.ts:93-111` is the old game's face (lenses, brows, a smile of light). It is cleared away in the first level now.
- How it is seen (worked out from `gate` in `src/worlds/first-words-run.ts:158`, not measured): while it
  asks, from about 6 m through a 48 degree lens (vertical) and then from about 9 m through 36 degrees, both from below. A
  face the size of the plate is then roughly 65 to 75 px high at 844x390 and 180 to 205 px at 1920x1080, so big, simple
  shapes will carry it. The plate is in cool shade while the Gate speaks. In the last picture (40 degrees, about 4.5 m) it is
  in warm low light, nearly twice as large, cut by the top of the frame, with the game's name coming up over it.

**The door.** The bible's door: "An oval opening 2.3 m tall with two leaves of grown alloy ... that heal their own scratches
overnight and part along a curved seam." `door()` in `tools/assets/build_kit.py:292` already builds a simple one
(`public/props/kit/kit.glb`, node `door`; its leaves are not separate). A start, not the finish.

- In play it is `doorMesh` (`src/city/play.ts:1215`) dressed by `restyleDoor` (`src/city/way-dress.ts:308`). It stands
  free on the paving. The blocked width is 2.6 m and the posts stand 2.2 m apart, so an oval of about 1.45 m needs a
  surround that fills the rest, or the way looks open beside it.
- What it must be able to show: a flying thing goes over the top (2.9 m) and the latch lifts; a tiny one slips under and
  the latch lifts; a ringing thing opens it; something heavy only shakes it (`src/worlds/first-words-play.ts:216`). (The gap list
  says it can be burnt or forced; the code does not.) A latch near the top of the seam, seen from the player's side,
  might show the bird's work best. That is a suggestion.

**The lodge.** `lodge()` in `src/city/inward-place.ts:87` and the open door beside it (line 150). It is one of the two
speakers in the seal's exchange, and its words hang about 2.6 m up, over the door. The house is about 3.4 m wide and 4.4 m
high, its doorway at the origin facing +z, its middle 1.1 m behind, low walls running out to about 2.8 m left and 2.4 m
right. Keep near that footprint: the lens passes close to its wall as the seal opens. A one-room cousin of sheet 58's shell
house is one idea (`public/props/place/place-shell.glb` is that house as the city uses it).

**How the game loads a model.** `loadProp('way/gate-face')` (`src/kit/kit.ts:107`) reads `/props/way/gate-face.glb` with
Draco. `authored()` (`src/worlds/bellweather-props.ts:289`) then runs `lambertize` (`src/painted.ts:459`), which drops metal and
roughness, so brass and alloy have to be carried by painted colour. A material with metalness above .2 also gets a faint
cold blue glow there; export with metalness 0 unless you want it, and your stills will be closer to the game too. Colour maps, vertex colours, normal maps and glow survive. The kit's painted tiles
(`public/props/kit/tex/`: bellbrass, alloy, saidstone) are the project's own, made by `tools/assets/kit_textures.py`.

## What the later tasks need from the files

Metres, +Y up, front to +Z, origin on the ground. Write the final list, with ranges, in your notes.

**`public/props/way/gate-face.glb`** (for GT2). Origin at the arch's own, so it drops into the arch's group with no offset.

- `GateFace`: the relief, one mesh with one material, with these shape keys. `createFace` (`src/kit/face-rig.ts:133`)
  can then drive it as it is: `blink`, `open`, `smile`, `browUp`, `browSad`, `eyeX`, `eyeY`. Include all seven: a missing
  one makes it move the wrong key. It also uses negative weights (`smile` to -.9, `blink` to -.4), so look at those too.
- For the words, the mouth shapes the lip-sync knows (`src/kit/lipsync.ts:24`): `wide`, `round`, `closed`, `teeth`, beside `open`.
  `createFace` itself plays only `open` and `smile`; GT2 will set the other four from the lip-sync.
- `GateEyeL`, `GateEyeR`: separate, each with its pivot at its own centre, so GT2 can turn them to Zip, who stands about 8
  to 25 degrees below. `eyeX` and `eyeY` on `GateFace` then only let the lids follow. The lit parts have their own
  material, `GateGlow`.
- Anything more you want (one brow alone, a face of its own for after his answer), named in the notes with a small table of
  weights for each expression.

**`public/props/way/way-door.glb`** (for WL2). `Frame`, `LeafL`, `LeafR` (pivots where each moves from), `Latch` (pivot
where it lifts), `Seam` (its light, own material). Say how far each part moves from shut to open. `src/city/play.ts` turns
its one leaf as the door opens; WL2 can hide that leaf, read its angle and move yours, as `restyleDoor` does today for the latch.

**`public/props/way/seal-lodge.glb`** (for IN1). `Lodge`, `LeafL` and `LeafR` (or one `Leaf`) resting open, `Glow` for
the lit window or room, and an empty `Speak` where its words should hang.

One export trap: Blender's "apply modifiers" (`export_apply=True`, used in `build_gate.py`) throws shape keys away. Apply
modifiers first, export the face without it, then import the GLB again and check the keys are there and move.

Desmic, 14 Dec: "don't sacrifice quality for this, we can scale down for phones". The 4,000 triangles in
`authoring/props/README.md` are an old phone budget, not a ceiling.

## What starts now, and what waits

**Now:** all three models, whole, with their scripts, stills and licence record. Stop and report there.

**Later, not yours:** the face in the game, its eyes and voice, is GT2 (after FS1, UI1, HA1 and SP1). The door is WL2 (after
WL1). The lodge is IN1 (after TS4, PL1, SB3 and SP1). Note for GT2: `src/city/court-place.ts:165-173` hides any mesh within
1.6 m of the old face when the court is dressed, unless it sits inside the arch's own `Prop_gate_arch`.

## Files

- **Yours, all new:** `authoring/props/way/`, `public/props/way/` (with `PROVENANCE.json`: for each file its script, tool,
  origin and licence, "project-owned" for what you made; if you reuse part of `place-shell.glb`, say so and name
  `public/kits/LICENSES/meshy.txt`), `quality/as2/`, `TASK-AS2-NOTES.md`.
- **Read only:** everything else. In other hands now: `src/city/play.ts` (CM2, PL1, SB3, TS4, WL1),
  `src/city/inward-place.ts`, `src/city/court-place.ts`, `src/kit/kit.ts` (WL1), `src/first-run.ts` (several). Not to be
  written over: `public/props/gate-arch.glb`, `public/props/kit/`, `public/props/place/`.

## Decided already, and not yours to decide

Decided by the supervisor: Blender only, as a separate background process
(`"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -t 4 --factory-startup --python <script> -- <args>`);
the door belongs to the year 4000 and keeps a latch a bird can lift, although the bible's house doors have none; the names
above, because later tasks call them. How all three look is yours. If a scripted face does not reach the bar, say so,
keep its still, and write in your notes the picture and model prompts you would want; the supervisor decides on a generation.

Desmic's: which of the Gate's two recorded voices stays (`src/worlds/first-words-voice.ts:22-24`). The models do not wait for it.

## What to show

JPEG sheets in `quality/as2/`, rendered from the exported GLB, not the .blend. `authoring/characters/look_glb.py` imports a
GLB and renders stills; copy it into your folder and change the views (its camera is orthographic; the shots at true size need a
perspective one). Look at every one.

- **The face:** front, side, three-quarter and from Zip's place below, on the arch, in cool shade and in warm low light. A
  strip of each key, of the eyes going left, right and down to him, and of the mouth through "What are you after?" Then
  the same shots at true size, in frames of 844x390 and 1920x1080 through the 48, 36 and 40 degree lenses above: does the expression still read?
- **The door:** both sides, a 1.7 m figure beside it, and a strip from shut, to latch lifted, to open.
- **The lodge:** the four sides, the view past the seal, and close to its wall.
- Each beside a crop of Painting 34 or sheet 58, with a sentence on where it falls short.
- A table of parts, triangles, materials, texture sizes and file sizes.

Say plainly that none of it was seen in the game: its light, haze and painted shading are not Blender's, and nothing was
judged in motion at true speed or with the voice.

If something in this brief cannot be done as written, stop and report instead of working around it.
