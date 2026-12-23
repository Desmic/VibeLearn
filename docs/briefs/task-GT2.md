# Task GT2: The Gate has a face, and the level ends

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then `docs/START-HERE.md`.
Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-GT2-NOTES.md`. Paths below are relative to
`experiments/bellweather-arcade`; line numbers are of 23 December, about 17:00, and move: find things by name.

## Why

Desmic on how the story is told (20 December, `docs/DIRECTING.md`): "It is meant to be an experience. To be experienced. ... How
would you direct a movie? ... Acting of actors." And on the stake (`docs/THE-STORY.md`, section 1): "Needs to surpass Warden in all areas.
So that it can survive." The level's last question, "What are you after?", is asked today by an empty arch.

The gaps this answers (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; each is a heading there, shortened here: Grep the words in brackets):

- **The Gate is an empty arch with no face** ("is an empty arch"). The closing exchange has one actor.
- **Nobody lives on the isle where the level ends** ("nobody lives on the isle").
- **The stake is said once over black** ("The stake (surpass").
- **The lab never names what the player did** ("The lab never names"): its monitor shows two run names beside a ring.
- **The level stops on a title** ("stops on a title"); the ending shows neither Mira, the Warden nor the town.
- **After the last picture nothing follows** ("After the last picture"; and the ending half of "nothing to stay for"): the player is held for good.
- **Credits is a one-line joke** ("one-line joke"); nobody whose work ships is named.

## What the player gets, most felt first

Parts 1 to 3 are what you build now; nothing reaches the player until the wiring after the split. Parts 4 to 6 are where it is going.
How any of it is acted is yours: these lines are a picture of the aim, not a list of beats.

1. **Somebody is there.** Zip comes up the path in the light and a very old face, asleep in the stone, opens its eyes and watches
   him come. It reads him. One brow goes up: "What are you after?" He says "I'll let you know.", and it is puzzled, looks aside, riffles
   the pages at its temples, blinks slowly, and lets him through with a shut smile. It has no line for that; the face says it.
2. **Face and arch are one being:** folded stone, one line of light, crimson planting.
3. **A last picture worth keeping:** he goes on, the Gate looks past him to the way, and the game's name has its own place.
4. **An isle where people live:** two or three who love the orchard, busy with it, one perhaps noticing him.
5. **A lab moment that lands:** the monitor shows something the player knows from the water, and perhaps the two runs side by
   side (Zip's stake, not a score for the person playing). A look at a screen by two tired people, not an explanation.
6. **A last thread of Mira, then the name, the credits, and a way on.**

## What exists to build on

**Who the Gate is.** `docs/WORLD-BIBLE.md`, "The Gate, Blossom Isle's talking door": "a being made of the isle's wall whose pursuit is reading", who
opens "because it loves to be given something to read". (Its 9 m arch and brass doors there are not what is built.) `docs/THE-STORY.md` says of it "No Stream in
there. Just rules.", and also that it is not a dull machine. Read both before you act it: an answer it has nothing written for is
the scene. If the two pages pull apart for you, say so in your notes and act it so that either can be true.

**The models** (AS2; `public/props/way/`, never yet loaded by the game). `TASK-AS2-NOTES.md`, "The Gate's face" and "GT2: the face
and the arch", has every node, shape key, eye range, eight expressions with weights, and a suggested acting of the answer.
- `gate-face.glb`: `GateFace` (16 keys), `GateEyeL`, `GateEyeR` with an iris in each, `GateCowl`, `GateGrown`. `gate-arch-grown.glb`: the arch.
  Both have their origin where the old arch has its own: put them in `gateGrp` at 0, 0, 0.
- The first round's plainer face is kept at `E:/Projects/VibeLearn/_scratch_review/as2/before/gate-face.glb` (same nodes, same 16 keys; 5.5 MB, not packed).

**The Gate in the code**
- `src/island.ts:81-83`: the group `gateGrp` at (0, 0, 46) and the old arch in it. It has no name: it is the child of
  `blossom-isle-greybox` whose `userData.fade.halfW` is 1.9. `clearIsle` leaves what is inside it alone. Lines 92-108: the old face board. Line 94: the anchor
  of the Gate's words. Lines 566-579: how the old face followed Zip and moved its mouth, with a timed flap for a line without a clip.
- `src/city/court-place.ts:165-173` hides any mesh within 1.6 m of the old face unless it is inside an object named
  `Prop_gate_arch` (AS2-R17, R23). The new arch's scene has that name too; the face's
  is `Prop_gate_face`, so the face goes inside the new arch's object. An "arch" the player makes uses the old model
  (`first-words-dream-words.ts:342`), so look for yours under `blossom-isle-greybox`.
- `loadProp('way/gate-face')` (`src/kit/kit.ts:107`) reads Draco. `lambertize` (`src/painted.ts:459`) turns its materials into the game's;
  `authored()` (`src/worlds/bellweather-props.ts:289`) shows both steps, with shadows. Load while the level plays, not in the first wait (AS2-R5); if a file is
  late or missing, leave the old arch standing.
- `faceCue('Gate')` (`src/kit/face-rig.ts:18`) gives loudness and mouth shapes of a playing line; `open wide round closed teeth` take them one to one.
- `createFace` (same file) can drive the face, but knows 7 of the 16 keys, and its blink adds to what is there, so over "puzzled"
  (blink -.2) the lids would stop short. A small driver of your own may be simpler.

**The scene** (GT1; `src/first-run.ts:276-346`, data `gate` in `src/worlds/first-words-run.ts:167`): `toGate`, `gateNow` (the lens), `ask`,
`lastPicture`, `clearIsle`. He walks from z 57.2 to 49.7; the shots are `behind`, `face`, `two` (48 degrees), then `wide` (36) about a second after his answer
begins; then the lab, then `gate.last`. `?run=gate` starts here. `tools/probes/gt1-end.mjs --gate` takes stills to the end and `gt1-sheet.py` lays them out;
copy both under your own name (their folders are GT1's).

**What the reviews found**
- **Lids:** set `eyeY` = -a / 25 when the eyes turn `a` degrees down, or the lower lid cuts the pupil (AS2-R7). AS2's notes say the deeper blink is in the
  file and needs no fading; if one eye still stays open by a slit with a brow raised, multiply `browR` and `eyeY` by (1 - blink) (AS2-R21). "Reading" comes from moving eyes (AS2-R27).
- By arithmetic, his face is about 9 degrees below the eyes when he sets out and about 27 where he stops; the eyes reach 26. Look at that end first.
- **The answer and the pages** play in the nearer picture, before the wide one (AS2-R4, R15).
- **The Gate's words** hang on the new forehead (`src/island.ts:94`, y 3.6). AS2 suggests about 4.9 m or beside it (AS2-R3). By arithmetic 4.9 m is at or over the
  top edge of the `two` shot, so beside may be better. `drop` and `r` there keep the words off the face: they change too.
  `guide.anchor('Gate', ...)` (`src/guide.ts:358`) can be called again later and replaces the place and, if given, `drop` and `r`; the run's own `o.anchor` passes the place only.
- **The arch's fade box** ends at 3.5 m (`src/island.ts:81`); the face reaches 4.87 m (AS2-R3). Leave its `halfW` at 1.9: `clearIsle` knows the group by it.
  The fader copies the box and the materials once, when it scans (`src/occluders.ts:13`), so changing `userData.fade` afterwards does nothing and a face that loads later does not fade
  with the arch. In the Gate's shots nothing fades (`shotSubject`); it matters only if a player ever walks there.
- **The last picture** opens below the eyes. Raise the look point about 1 m at the start, easing to about .5 m, or pull back (AS2-R2). The name comes
  up at 4.2 s, top centre, across eyes and mouth: keep it off the face (AS2-R13).
- **PL1-R13** (small, optional): after a ride, his boat stands beside him, taller than he is, for the first two or three seconds of the Gate's coming. It could drift
  aside or fade before the shot.

**The lab and the credits:** `src/lab-scene.ts` (`screenPainter`, `words`, `finish`), `LAB_END` in `src/worlds/first-words-film.ts`; `act === 'credits'` in
`src/title.ts:180`; the licences to name are in `public/kits/LICENSES/`.

## What starts now and what waits

**Now, with nobody else's file touched:**

- `src/city/gate-face.ts`, entry `buildGateFace(...)`: loads the face and the grown arch, places them, hides the old arch, and drives eyes, lids, brows,
  mouth and pages, with calls for the moments (he comes, it asks, he answers, he goes through). The face's file, its expressions and
  the timing of the acting are data in `src/worlds/first-words-gate-face.ts`, so another face with the same names goes in by one line.
- Try it in your copy through `tools/probes/gt2-wire.py` and `gt2-build.sh` (pattern: `jn1-wire.py`, `jn1-build.sh`). The wiring may change the copy's
  `first-run.ts`, `first-words-run.ts` and `island.ts:81, 94`, so that the whole of parts 1 to 3 is seen, last picture included.
- Show both faces in the game's own light, because Desmic has to choose. The copy's `public` is a link to the game's: put the first-round
  file into the copy's built `out/props/way/` under another name, never through the link. `tools/build.sh` empties `out/`, so let `gt2-build.sh` do it after each build.
  Load both and switch between them inside one run, so the comparison costs no extra window.
- In your notes, a page of proposals for parts 4 to 6, a few sentences each: who is on the isle, what the monitor shows, where Mira is felt.

The Gate's question has no voice clip yet, so its mouth moves on the timed flap for now. Then stop and report.

**Waits:**

- **For the split (SP1), on the supervisor's word:** `src/run/gate.ts` and `src/worlds/first-words-run-gate.ts`: the wiring, the framing, PL1-R13, and
  `src/island.ts` lines 81 and 94. The announcements `gate`, `gateAsks`, `gateAnswered`, `labOver` can carry the calls. LW1 decides when `toGate()` is called; what
  follows is yours. SV1 needs an end that a player who has seen the Gate and the lab can jump to.
- **For AS2's third round:** the newest models (blink, lids, pages, vines).
- **For Desmic's choice of face:** the mouth and the paint (AS2-R25, R26). They are AS2's files; leave them as they are.
- **For CT1:** people on the isle, in a new `src/city/gate-folk.ts`, with `buildFolkPerson` (`src/people/town-people.ts:259`).
- **For SB3, HA1 and FM1's turn:** `src/lab-scene.ts`, and `LAB_END` only in `first-words-film.ts`.
- **For UI1 and Desmic's answers:** the credits in `src/title.ts`, and what follows the name.

## Files

- **Yours now, all new:** `src/city/gate-face.ts`, `src/worlds/first-words-gate-face.ts`, `tools/probes/gt2-*`, `quality/gt2/`, `TASK-GT2-NOTES.md`; the build
  copy `_scratch_review/gt2/game-a`, and `_scratch_review/gt2/` for its logs and temporary files.
- **Yours later, on the supervisor's word:** `src/run/gate.ts`, `src/worlds/first-words-run-gate.ts`, `src/island.ts` (lines 81 and 94), `src/city/gate-folk.ts` (new),
  `src/lab-scene.ts`, `LAB_END` in `src/worlds/first-words-film.ts`, the credits in `src/title.ts`.
- **Read, not edited:** `src/kit/kit.ts`, `face-rig.ts`, `lipsync.ts`, `src/painted.ts`, `src/worlds/bellweather-props.ts`, `blossom-isle.ts`, `first-words-city.ts`, and
  `first-words-gate.ts` (the old game's puzzle).
- **Others':** `src/first-run.ts`, `src/worlds/first-words-run.ts` (QM2, then SP1); `src/city/court-place.ts` (WL1); `public/props/way/`, `authoring/props/way/` (AS2);
  `src/main.ts` (CM2, UI1; then SV1, HN1, TQ1 in turn); until their tasks land, `src/lab-scene.ts` (SB3), `first-words-film.ts` (HA1), `src/title.ts` (UI1); `src/worlds/first-words-sound.ts` (MU1, who also has the theme at the Gate); `src/zip/` (ZM1: note where he should react, and to
  what); `src/worlds/first-words-voice.ts` (VZ1).

## Decided already, and not yours to decide

- Supervisor: the grown arch goes under the face; the face's file can be swapped; the old arch's model stays in the game.
- Desmic's, and open: which face the Gate gets (the second paint, the first round's plainer one, or one drawn by an image model); which of its two
  voices stays; the names and wording of the credits (suggested: his joke stays the first line); what follows the name (suggested: free play in the city with the words back).
- The supervisor's, before you build it: whether the lab's monitor names what the player did, and with which word. `docs/DIRECTING.md`, point 8, allows it.
- The Gate's question, Zip's answer and the lab's two lines are written. A new line, or a new story fact about Mira, is a proposal first.

## What to show

- One look run at each size (844x390, 1920x1080; `?run=gate`), a sheet each, for instance: asleep, waking, watching him at three places on the path, asking, puzzled, the pages, letting
  him through, the wide, the last picture with the name on. From the same runs, one sheet with both faces at the same moments.
- On the logic lane (`VL_CHIP=intel`): both files load, the nodes and keys are found, the old arch is hidden, the calls come in order to the end.
- Say plainly what was not seen or heard: motion at true speed, the mouth with a voice, the walk to the Gate from the seal, the cost of the face.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Gus's and Pim's closing lines.** VO1 writes the line that would play each clip; GT2 puts it into `src/lab-scene.ts` and
  `src/run/gate.ts` when those are its own. Whether they are heard at all is the supervisor's.
- **A jump and a glide at each place.** JG1 prints a table (`tools/leap-table.mjs`) of what a jump and a glide do at every place of
  the first level, with a proposal for each. The supervisor passes each row to the place's owner, who builds the answer in
  their own file: PB1 the dark, the door and the gap; AF1 the shell; IN1 the pool and the seal; WL2 the court and its rails;
  RD1 made things; GT2 the Gate's isle. Until then the owner only notes what a jump would do there. JG1 tries answers in its own copy only.

If something in this brief cannot be done as written, stop and report instead of working around it.
