# AS3: review for landing (24 December 2026)

**Verdict: land-with-notes.** Six rebuilt models, their record and the scripts that made them. All are this task's own. Nothing else must land first.

By reading only: no program was started.

## What I read and looked at

- `TASK-AS3-NOTES.md`; in `authoring/props/life/`: the five changed build scripts, `arms.py`, `fit_hands.py`, `jobs.py`, `sheets.py`, `run_fit.sh`, `can-grip.json`, `rod-grip.json`, and the unchanged `look_life.py` and `provenance.py`; `public/props/life/PROVENANCE.json`.
- The logs `_scratch_review/as3/fit-can.log` and `fit-rod.log`. Their stored numbers equal the two JSON files.
- The code that names these models: `town-life.ts` (parts), `first-words-town.ts` (`TOWN_HOLD`), `pool-life.ts` (the rod lines), `swifts.ts`, `ground-animal.ts`, `first-words-creatures.ts`.
- Thirteen sheets in `quality/as3/` (below). Not opened: `heron-1920.jpg`, `boat-1920.jpg` (those models did not change).
- `INDEX.txt` has no AS3 line, and there are no diffs for `authoring/`. I read those scripts as they stand now, not what changed in them.

## Which models does the committed game load today?

**None of the six. Landing does not change the picture.**

| Model | Who names it | State |
|---|---|---|
| `loaf.glb`, `watering-can.glb` | `src/city/town-life.ts:35-36, 47`; `loaf` also `src/city/idle-morning.ts:126` | Both files are committed, but nothing in `src/` calls `buildTownLife` or `buildIdleMorning`. They wait for CT1's and IM1's wiring |
| `rod.glb` | `src/city/pool-life.ts:170` | IN1's new file, not landed. The committed pool (`inward-place.ts:76-77`) builds its own pole |
| `swift.glb`, `swift-far.glb` | `src/worlds/first-words-creatures.ts:28`, `src/city/swifts.ts` | WL2's new files, not landed |
| `ground-animal.glb` | `src/worlds/first-words-creatures.ts:56`, `src/city/ground-animal.ts` | WL2's new files, not landed |

A reason to land now: the committed `TOWN_HOLD` (`first-words-town.ts:279-283`) already holds this round's can and loaf numbers, digit for digit. The notes say those numbers go with the new can. Until this lands, the committed numbers and the committed can do not belong together.

WL2's code asks for the clips `Fly`, `Glide`, `Perch`, `Idle`, `Hop`, `Startle` and the shapes `WingsUp`, `WingsDown` in that order. The scripts and the record have them. `swifts.ts` turns the bird's +z to the wall, as `Perch` expects. IN1's code asks for `Tip`, `Line`, `Float`; `build_rod.py` makes them.

## Do the things sit in the hand?

These are Blender's pictures. Nobody has seen them in the game.

- **Can:** yes. The hand closes round the wrapped handle in all frames shown, and the can clearly tips. The wrist is sharply bent and the knuckles are angular. The back of the hoop meets the underside of her bracelet (AS3-N1).
- **Rod:** yes. Fingers come over it from ahead and from below. A sharp point of skin sticks out under the hand; the notes say so and blame `cloud.glb`'s skin weights.
- **Loaf:** yes. It rests across both palms from below and in front. In "close" there is an open gap over the heel of her right hand; the notes give about 1 cm.

## The sheets

- `grip.jpg`: her closed hand on the can from both sides, the can tipping, the skirt side. Bears out the grip, the tipping and the clear skirt.
- `watering-can.jpg`: the can alone and eight moments of the clip; it levels while carried and dips while her arm is out.
- `hands-1920.jpg`: gardener and baker at 1920x1080; both things read as held.
- `loaf.jpg`: a low dome with clean crossed cuts, held and held out; bears out the notes, gap included.
- `rod.jpg`: the rod, its reel and float; purple shows through the coral cord, the "cord gaps" the notes keep.
- `pool-in-place.jpg`: the fisher on `cloud.glb` holds the rod over the pool; the float is not visible in any view, as the notes admit.
- `swift.jpg`: clean front edge, small teeth on the inner back edge, a gap between the folded wings; as described.
- `nest-in-place.jpg`: five perched swifts all hang the same way, as the notes say.
- `ground-animal.jpg`: whole round eyes from both sides, three toes, feet at the ground; bears out the mend.
- `ground-animal-1920.jpg`: the animal small but readable at 1920x1080.
- `beside-painting-39.jpg`: the models beside crops of the paintings; the loaf and the animal are near, the swift is much bluer than the painted black and white birds (the notes record that as decided).
- `heron.jpg`, `boat.jpg`, `far-walker.jpg`: earlier models, not part of this change.

## Files

No file mixes tasks. All may be staged whole. Paths start with `experiments/bellweather-arcade/`.

| File | Why |
|---|---|
| `public/props/life/ground-animal.glb`, `loaf.glb`, `rod.glb`, `swift.glb`, `swift-far.glb`, `watering-can.glb` | the six rebuilt models |
| `public/props/life/PROVENANCE.json` | their record: made in code for this game, project-owned; no outside licence needed |
| `authoring/props/life/build_ground-animal.py`, `build_loaf.py`, `build_rod.py`, `build_swift.py`, `build_watering-can.py` | what builds them |
| `authoring/props/life/arms.py`, `can-grip.json`, `rod-grip.json` (new) | arm turns and measured grips; `jobs.py` stops at line 22 without `rod-grip.json`, so it must be staged too |
| `authoring/props/life/fit_hands.py`, `run_fit.sh`, `jobs.py`, `sheets.py` | measuring and picture tools |
| `TASK-AS3-NOTES.md` | the notes; the status lists do not cover this path, so I cannot say whether it differs from git |

Keep out: nothing. The shell and Python files have no Windows line endings. There is no `.blend`, sound file or key among them. AS3 has no wire script.

## Defects

None blocks landing.

1. **AS3-N1, fix next round.** `authoring/props/life/fit_hands.py:99`. The check of can against body leaves out `LowerArmR` as well as the hand, so it never tests her forearm or bracelet. In `grip.jpg`, "from her left" frames 28 to 96, the back of the hoop runs into the lower edge of the bracelet. "The can never cuts her clothes" holds for the skirt only. Whether it cuts or just passes behind cannot be told from the still.
2. **AS3-N2, nit.** `fit_hands.py:95-105`. If every tried arm angle cuts her clothes, the loop ends at 32 degrees and line 105 stores that as a good grip, without a warning. It did not happen this time: the log stops at 24 degrees, clear by 3.3 cm.
3. **AS3-N3, nit.** `run_fit.sh` with plain `can` searches 14 finger pairs again and overwrites `can-grip.json`. The final numbers came from `can pairs=1.19,1.33`. A plain rerun may therefore store numbers that no longer match `TOWN_HOLD`. The notes give the right command; the script does not.

## For IN1 (not a fault of these files)

`src/city/pool-life.ts:176-178` places the rod by its own offset (`first-words-pool.ts:14`, `grip: [0, -.075, -.024]`) and its own aimed arms. It does not use the measured hand turn or offset in `rod-grip.json`. The good grip in `pool-in-place.jpg` is therefore not evidence for how the game will look. IN1's own stills must show it.

## Not verified

- Anything in the game: light, haze, motion at speed, the loop seams, phone speed.
- That each GLB is what its script makes, or that its size matches the record. I cannot open the models by reading.
- What changed line by line in `authoring/`, and what is different in `swift-far.glb`.
- The grips on the people as they are now. AS4 changed `gardener.glb`, `cloud.glb` and `baker.glb` after these fits (24 December, 01:49 to 01:51). Its notes say cloth paint, lids, the baker's mouth and one loose scrap, with bones as before, so the grips should hold.
- Whether the sheets in `quality/as3/` differ from git; the status lists do not cover them.

## Second reader

By reading only; no program was started. Paths start with `experiments/bellweather-arcade/`.

1. **AS3-N1 holds** (fix next round). `authoring/props/life/fit_hands.py:99` leaves out every face that belongs to `LowerArmR` or `UpperArmR`, so forearm and bracelet are never measured. In `quality/as3/grip.jpg`, frames 28 to 96, the back of the hoop meets the bracelet in both views, from her left and from her right. That makes real contact likely; it is still not measured. The line in the notes "the can never cuts her clothes" is true for the skirt only.
2. **AS3-N2 holds** (nit). `fit_hands.py:95-105`: only line 103 leaves the loop early. If no angle passes, `out` stays 32 and line 105 stores it, without a warning. It did not happen: `fit-can.log` stops at 24 degrees, 3.3 cm clear.
3. **AS3-N3 holds** (nit). `run_fit.sh:5` passes its arguments on, and `fit_hands.py:45` tries 14 pairs when none are given; line 105 then overwrites `can-grip.json`. The pair used (1.19, 1.33) is one of the 14, so a plain rerun may choose the same one. Whether another would win cannot be told by reading: the log kept is of the one-pair run.

## Staging risks

- `authoring/props/life/rod-grip.json` is new and must be staged: `jobs.py:22` opens it and stops without it.
- `can-grip.json`, `watering-can.glb` and the committed `TOWN_HOLD` (`src/worlds/first-words-town.ts:279-283`) belong together. I compared the numbers: they agree. Do not leave the can out.
- Stage the six GLBs and `PROVENANCE.json` by name. `public/props/way`, `public/props/town` and `public/characters` hold other tasks' changed files beside them.
- No diffs were made for these files, so I cannot say which lines changed. The text I read is all AS3's own. No Windows line endings in `authoring/props/life`.
- No TypeScript is in this landing, so it cannot break the type check. The Python names used from `life_lib.py` and the job keys used from `look_life.py` exist there; neither file is changed.

## Missed

- `TASK-AS3-NOTES.md:137` and `:163` are out of date (nit). They say the deed `make-can` lasts 8 s and that `across()` puts the loaf .012 below the middle. The code now has 3.6 s (`first-words-town.ts:250`) and .018 above (`town-life.ts:132`, `TOWN_HOLD.loaf.up`). A later worker could "mend" what is already mended.

Checked and agreed: none of the six models is loaded by the running game. Nothing in `src` imports `town-life.ts`, `idle-morning.ts`, `pool-life.ts`, `swifts.ts` or `ground-animal.ts`. The picture does not change.

The hands, on the sheets: the can is held in a closed fist with a sharply bent wrist; the loaf lies on both palms with a small gap at the right heel; the rod is held, with a point of skin under the hand and no float to be seen in the pool pictures.

Not verified: anything in the game; the insides of the GLBs; that the grips hold on AS4's changed people.

**Final verdict: land-with-notes.**
